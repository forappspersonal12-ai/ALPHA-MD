/**
 * Multi-Session Manager
 * Unlimited WhatsApp numbers ek saath pair ho saktay hain
 * Har session apna alag folder mein — koi conflict nahi
 */
import makeWASocket, {
    useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion,
    Browsers, jidDecode, makeCacheableSignalKeyStore, delay
} from '@whiskeysockets/baileys';
import pino from 'pino';
import fs from 'fs';
import path from 'path';
import NodeCache from 'node-cache';
import { handleMessages, handleGroupParticipantUpdate, handleStatus, handleCall } from './messageHandler.js';
import { msgQueue } from './queue.js';
import { trackUser } from './userTracker.js';
import { printLog } from './print.js';
import store from './lightweight_store.js';

export const SESSIONS_DIR = './sessions';
// phone (string) → { socket, phone, connectedAt }
const activeSessions = new Map();

export function getAllSessions() { return activeSessions; }
export function getSession(phone) { return activeSessions.get(phone); }
export function getSessionCount() { return activeSessions.size; }

// ── Build a socket for a phone number ────────────────────────────────────────
async function buildSocket(phone) {
    const sessionDir = path.join(SESSIONS_DIR, phone);
    fs.mkdirSync(sessionDir, { recursive: true });

    const { version } = await fetchLatestBaileysVersion();
    const { state, saveCreds } = await useMultiFileAuthState(sessionDir);
    const msgRetryCache = new NodeCache({ stdTTL: 0, checkperiod: 0 });

    const sock = makeWASocket({
        version,
        logger: pino({ level: 'silent' }),
        browser: Browsers.macOS('Chrome'),
        auth: {
            creds: state.creds,
            keys: makeCacheableSignalKeyStore(state.keys, pino({ level: 'fatal' }).child({ level: 'fatal' }))
        },
        markOnlineOnConnect: true,
        generateHighQualityLinkPreview: false,
        syncFullHistory: false,
        getMessage: async (key) => {
            const msg = await store.loadMessage(key.remoteJid, key.id);
            return msg?.message || '';
        },
        msgRetryCounterCache: msgRetryCache,
        defaultQueryTimeoutMs: 30000,
        connectTimeoutMs: 30000,
        keepAliveIntervalMs: 8000,
        retryRequestDelayMs: 500,
    });

    sock.store = store;
    sock.public = true;

    sock.decodeJid = (jid) => {
        if (!jid) return jid;
        if (/:\d+@/gi.test(jid)) {
            const d = jidDecode(jid) || {};
            return (d.user && d.server) ? `${d.user}@${d.server}` : jid;
        }
        return jid;
    };

    sock.ev.on('creds.update', saveCreds);
    store.bind(sock.ev);

    return { sock, saveCreds };
}

// ── Attach all event listeners to a socket ───────────────────────────────────
function attachListeners(sock, phone, onEvent) {
    sock.ev.on('messages.upsert', async (chatUpdate) => {
        try {
            const mek = chatUpdate.messages[0];
            if (!mek?.message) return;
            mek.message = (Object.keys(mek.message)[0] === 'ephemeralMessage')
                ? mek.message.ephemeralMessage.message : mek.message;
            if (mek.key?.remoteJid === 'status@broadcast') {
                handleStatus(sock, chatUpdate).catch(() => {});
                return;
            }
            if (mek.key.id.startsWith('BAE5') && mek.key.id.length === 16) return;
            try { trackUser(mek.key.remoteJid, mek.pushName || ''); } catch {}
            msgQueue.push(() => handleMessages(sock, chatUpdate))
                .catch(err => printLog('error', `Queue[${phone}]: ${err.message}`));
        } catch (err) { printLog('error', `upsert[${phone}]: ${err.message}`); }
    });

    sock.ev.on('group-participants.update', async (u) => {
        try { await handleGroupParticipantUpdate(sock, u); } catch {}
    });

    sock.ev.on('call', async (calls) => {
        try { await handleCall(sock, calls); } catch {}
    });

    sock.ev.on('contacts.update', (update) => {
        for (const c of update) {
            const id = sock.decodeJid(c.id);
            if (store?.contacts) store.contacts[id] = { id, name: c.notify };
        }
    });

    let reconnectCount = 0;
    sock.ev.on('connection.update', async (s) => {
        const { connection, lastDisconnect } = s;

        if (connection === 'open') {
            reconnectCount = 0;
            activeSessions.set(phone, { socket: sock, phone, connectedAt: Date.now() });
            printLog('success', `✅ Session connected: +${phone}`);
            onEvent?.('connected', phone, sock);
        }

        if (connection === 'close') {
            const code = lastDisconnect?.error?.output?.statusCode;
            const loggedOut = code === DisconnectReason.loggedOut || code === 401;

            activeSessions.delete(phone);

            if (loggedOut) {
                printLog('warning', `Session logged out: +${phone}`);
                onEvent?.('logout', phone, null);
                // Remove session folder on logout
                try { fs.rmSync(path.join(SESSIONS_DIR, phone), { recursive: true, force: true }); } catch {}
            } else {
                reconnectCount++;
                const backoff = Math.min(2000 * reconnectCount, 20000);
                printLog('warning', `Session disconnected: +${phone} — reconnecting in ${backoff/1000}s`);
                onEvent?.('reconnecting', phone, null);
                await delay(backoff);
                createSession(phone, onEvent).catch(() => {});
            }
        }
    });
}

// ── Create a new session (pair a number) ─────────────────────────────────────
export async function createSession(phone, onEvent) {
    try {
        const { sock } = await buildSocket(phone);
        attachListeners(sock, phone, onEvent);
        return sock;
    } catch (err) {
        printLog('error', `createSession(${phone}): ${err.message}`);
        throw err;
    }
}

// ── Request pairing code for a new number ────────────────────────────────────
export async function requestPairingCode(phone, onEvent) {
    const sock = await createSession(phone, onEvent);
    // Wait briefly for socket to initialize
    await delay(1500);
    const code = await sock.requestPairingCode(phone);
    return { sock, code: code?.match(/.{1,4}/g)?.join('-') || code };
}

// ── Remove / logout a session ────────────────────────────────────────────────
export async function removeSession(phone) {
    const sess = activeSessions.get(phone);
    if (sess?.socket) {
        try { await sess.socket.logout(); } catch {}
        try { sess.socket.ev.removeAllListeners(); } catch {}
    }
    activeSessions.delete(phone);
    try { fs.rmSync(path.join(SESSIONS_DIR, phone), { recursive: true, force: true }); } catch {}
    printLog('info', `Session removed: +${phone}`);
}

// ── Load all saved sessions on startup ───────────────────────────────────────
export async function loadAllSessions(onEvent) {
    if (!fs.existsSync(SESSIONS_DIR)) {
        fs.mkdirSync(SESSIONS_DIR, { recursive: true });
        return 0;
    }
    const phones = fs.readdirSync(SESSIONS_DIR)
        .filter(d => fs.statSync(path.join(SESSIONS_DIR, d)).isDirectory()
            && fs.existsSync(path.join(SESSIONS_DIR, d, 'creds.json')));

    if (phones.length === 0) return 0;
    printLog('info', `📱 Loading ${phones.length} saved session(s)...`);

    // Load all sessions in parallel
    const results = await Promise.allSettled(
        phones.map(phone => createSession(phone, onEvent))
    );

    const ok = results.filter(r => r.status === 'fulfilled').length;
    printLog('success', `✅ Loaded ${ok}/${phones.length} sessions`);
    return ok;
}

export default {
    createSession, requestPairingCode, removeSession,
    loadAllSessions, getAllSessions, getSession, getSessionCount
};
