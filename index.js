import 'dotenv/config';
import fs, { existsSync, mkdirSync, rmSync } from 'fs';
import path, { dirname } from 'path';
import chalk from 'chalk';
import syntaxerror from 'syntax-error';
import { parsePhoneNumber as PhoneNumber } from 'awesome-phonenumber';
import { fileURLToPath } from 'url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
import { smsg } from './lib/myfunc.js';
import { compileAll } from './lib/compile.js';
import makeWASocket, {
    useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion,
    Browsers, jidDecode, jidNormalizedUser, makeCacheableSignalKeyStore, delay
} from '@whiskeysockets/baileys';
import NodeCache from 'node-cache';
import pino from 'pino';
import config from './config.js';
import store from './lib/lightweight_store.js';
import { server, PORT } from './lib/server.js';
import { printLog, printMessage } from './lib/print.js';
import { writeErrorLog } from './lib/logger.js';
import { handleMessages, handleGroupParticipantUpdate, handleStatus, handleCall } from './lib/messageHandler.js';
import commandHandler from './lib/commandHandler.js';
import { initTelegramPair, updateSocket, setCmdCount } from './lib/telegram-pair.js';
import { trackUser, setTrackerSocket } from './lib/userTracker.js';
import { msgQueue } from './lib/queue.js';
import { settingsCache } from './lib/cache.js';
import { startKeepAlive } from './lib/keepalive.js';
import { scanAndRepairPlugins, handlePluginError } from './lib/selfRepair.js';
import { loadAllSessions, getSessionCount } from './lib/sessionManager.js';

// ── Store ─────────────────────────────────────────────────────────────────────
store.readFromFile();
setInterval(() => store.writeToFile(), config.storeWriteInterval || 10000);

// ── GC every 2 min ────────────────────────────────────────────────────────────
setInterval(() => { if (global.gc) global.gc(); }, 2 * 60 * 1000);

// ── RAM guard: 700MB (was 400) ────────────────────────────────────────────────
setInterval(() => {
    const mb = process.memoryUsage().rss / 1024 / 1024;
    if (mb > 700) {
        printLog('warning', `RAM ${Math.round(mb)}MB — saving & restarting...`);
        store.writeToFile();
        process.exit(1);
    }
}, 30000);

global.botname = config.botName;
global.ALONE_KING_themeemoji = '•';

// ── Data defaults ─────────────────────────────────────────────────────────────
const DATA_DEFAULTS = {
    'owner.json': [], 'banned.json': [], 'premium.json': [], 'warnings.json': {}, 'notes.json': {},
    'autoAi.json': {}, 'messageCount.json': { isPublic: true, messageCount: {} },
    'userGroupData.json': { users: [], groups: [], antilink: {}, antibadword: {}, warnings: {}, sudo: [], welcome: {}, goodbye: {}, chatbot: {}, autoReaction: false },
    'autoStatus.json': { enabled: false }, 'autoread.json': { enabled: false }, 'autotyping.json': { enabled: false },
    'pmblocker.json': { enabled: false }, 'anticall.json': { enabled: false }, 'stealthMode.json': { enabled: false },
    'autoBio.json': { enabled: false, customBio: null }, 'autoReaction.json': { enabled: false },
    'antidelete.json': { enabled: false }, 'antilink.json': {}, 'antibadword.json': {}, 'botUsers.json': { users: {}, groups: {}, totalMessages: 0 }
};
fs.mkdirSync('./data', { recursive: true });
for (const [file, def] of Object.entries(DATA_DEFAULTS)) {
    const fp = `./data/${file}`;
    if (!fs.existsSync(fp)) fs.writeFileSync(fp, JSON.stringify(def, null, 2));
}
let owner = [];
try { owner = JSON.parse(fs.readFileSync('./data/owner.json', 'utf-8')); } catch { owner = []; }

// ── Cached getSetting — reduces DB/disk hits per message ─────────────────────
async function getCachedSetting(chatId, key) {
    const k = `${chatId}:${key}`;
    const hit = settingsCache.get(k);
    if (hit !== undefined) return hit;
    const val = await store.getSetting(chatId, key);
    settingsCache.set(k, val);
    return val;
}

function ensureSessionDirectory() {
    const p = path.join(__dirname, 'session');
    if (!existsSync(p)) mkdirSync(p, { recursive: true });
    return p;
}

function hasValidSession() {
    try {
        const creds = path.join(__dirname, 'session', 'creds.json');
        if (!existsSync(creds)) return false;
        const c = JSON.parse(fs.readFileSync(creds, 'utf8'));
        if (!c.noiseKey || !c.signedIdentityKey || !c.signedPreKey) return false;
        if (c.registered === false) {
            try { rmSync(path.join(__dirname, 'session'), { recursive: true, force: true }); } catch {}
            return false;
        }
        return true;
    } catch { return false; }
}

server.listen(PORT, () => printLog('success', `Server on port ${PORT}`));
server.on('error', err => {
    if (err.code === 'EADDRINUSE') { printLog('error', `Port ${PORT} in use`); server.close(); }
    else printLog('error', `Server: ${err.message}`);
});

// ── Exponential backoff reconnect counter ─────────────────────────────────────
let reconnectAttempts = 0;

async function startAloneKingBot() {
    try {
        const { version } = await fetchLatestBaileysVersion();
        ensureSessionDirectory();
        const { state, saveCreds } = await useMultiFileAuthState('./session');
        const _saveCreds = async () => { ensureSessionDirectory(); await saveCreds(); };
        const msgRetryCounterCache = new NodeCache({ stdTTL: 0, checkperiod: 0 });

        // Use cached ghost mode check
        const ghostMode = await getCachedSetting('ALONE_KING', 'stealthMode');
        const isGhostActive = ghostMode?.enabled;

        // Group metadata cache — avoids a network round-trip on every admin check / group send
        const groupCache = new NodeCache({ stdTTL: 30, checkperiod: 60, useClones: false });

        const AloneKingBot = makeWASocket({
            version,
            logger: pino({ level: 'silent' }),
            browser: Browsers.macOS('Chrome'),
            auth: {
                creds: state.creds,
                keys: makeCacheableSignalKeyStore(state.keys, pino({ level: 'fatal' }).child({ level: 'fatal' }))
            },
            markOnlineOnConnect: !isGhostActive,
            generateHighQualityLinkPreview: false,   // faster
            syncFullHistory: false,
            getMessage: async (key) => {
                const msg = await store.loadMessage(jidNormalizedUser(key.remoteJid), key.id);
                return msg?.message || '';
            },
            msgRetryCounterCache,
            cachedGroupMetadata: async (jid) => groupCache.get(jid),
            defaultQueryTimeoutMs: 30000,   // was 60000
            connectTimeoutMs: 30000,         // was 60000
            keepAliveIntervalMs: 8000,
            retryRequestDelayMs: 500,
        });

        AloneKingBot.store = store;

        {
            const _gm = AloneKingBot.groupMetadata.bind(AloneKingBot);
            AloneKingBot.groupMetadata = async (jid) => {
                const hit = groupCache.get(jid);
                if (hit) return hit;
                const meta = await _gm(jid);
                if (meta) groupCache.set(jid, meta);
                return meta;
            };
            AloneKingBot.ev.on('groups.update', (u) => { for (const g of u) if (g?.id) groupCache.del(g.id); });
            AloneKingBot.ev.on('group-participants.update', (u) => { if (u?.id) groupCache.del(u.id); });
        }

        // ── Ghost mode — cached, updated every 10s ─────────────────────────
        let _ghostCache = isGhostActive, _ghostTs = Date.now();
        const isGhost = async () => {
            if (Date.now() - _ghostTs > 10000) {
                _ghostCache = (await getCachedSetting('ALONE_KING', 'stealthMode'))?.enabled;
                _ghostTs = Date.now();
            }
            return _ghostCache;
        };

        const _sp = AloneKingBot.sendPresenceUpdate.bind(AloneKingBot);
        const _rm = AloneKingBot.readMessages.bind(AloneKingBot);
        const _sr = AloneKingBot.sendReceipt?.bind(AloneKingBot);
        const _q  = AloneKingBot.query.bind(AloneKingBot);

        AloneKingBot.sendPresenceUpdate = async (...a) => { if (await isGhost()) return; return _sp(...a); };
        AloneKingBot.readMessages       = async (...a) => { if (await isGhost()) return; return _rm(...a); };
        if (_sr) AloneKingBot.sendReceipt = async (...a) => { if (await isGhost()) return; return _sr(...a); };
        AloneKingBot.query = async (node, ...a) => {
            if (await isGhost()) {
                if (node?.tag === 'receipt') return;
                if (node?.attrs?.type === 'read' || node?.attrs?.type === 'read-self') return;
            }
            return _q(node, ...a);
        };
        AloneKingBot.isGhostMode = isGhost;

        AloneKingBot.ev.on('creds.update', _saveCreds);
        store.bind(AloneKingBot.ev);
        updateSocket(AloneKingBot);

        if (!state.creds?.registered) {
            printLog('info', '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
            printLog('info', '📱 Telegram Bot se pair karein:');
            printLog('info', '   /pair <apna_whatsapp_number>');
            printLog('info', '   Example: /pair 923001234567');
            printLog('info', '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        }

        // ── Queue-based message handling — unlimited users, ~2s response ──────
        AloneKingBot.ev.on('messages.upsert', async (chatUpdate) => {
            try {
                const mek = chatUpdate.messages[0];
                if (!mek?.message) return;
                mek.message = (Object.keys(mek.message)[0] === 'ephemeralMessage')
                    ? mek.message.ephemeralMessage.message : mek.message;
                if (mek.key?.remoteJid === 'status@broadcast') {
                    handleStatus(AloneKingBot, chatUpdate).catch(() => {});
                    return;
                }
                if (!AloneKingBot.public && !mek.key.fromMe && chatUpdate.type === 'notify'
                    && !mek.key?.remoteJid?.endsWith('@g.us')) return;
                if (mek.key.id.startsWith('BAE5') && mek.key.id.length === 16) return;
                try { trackUser(mek.key.remoteJid, mek.pushName || ''); } catch {}
                // Push to queue — 8 parallel workers, never blocks
                msgQueue.push(() => handleMessages(AloneKingBot, chatUpdate))
                    .catch(err => printLog('error', `Queue: ${err.message}`));
            } catch (err) { printLog('error', `messages.upsert: ${err.message}`); }
        });

        AloneKingBot.decodeJid = (jid) => {
            if (!jid) return jid;
            if (/:\d+@/gi.test(jid)) {
                const d = jidDecode(jid) || {};
                return (d.user && d.server) ? `${d.user}@${d.server}` : jid;
            }
            return jid;
        };

        AloneKingBot.ev.on('contacts.update', (update) => {
            for (const c of update) {
                const id = AloneKingBot.decodeJid(c.id);
                if (store?.contacts) store.contacts[id] = { id, name: c.notify };
            }
        });

        AloneKingBot.getName = (jid, withoutContact = false) => {
            const id = AloneKingBot.decodeJid(jid);
            withoutContact = AloneKingBot.withoutContact || withoutContact;
            let v;
            if (id.endsWith('@g.us')) return new Promise(async (resolve) => {
                v = store.contacts[id] || {};
                if (!(v.name || v.subject)) v = AloneKingBot.groupMetadata(id) || {};
                resolve(v.name || v.subject || PhoneNumber(`+${id.replace('@s.whatsapp.net', '')}`).number?.international);
            });
            else v = id === '0@s.whatsapp.net' ? { id, name: 'WhatsApp' }
                : id === AloneKingBot.decodeJid(AloneKingBot.user?.id) ? AloneKingBot.user
                : (store.contacts[id] || {});
            return (withoutContact ? '' : v.name) || v.subject || v.verifiedName
                || PhoneNumber(`+${jid.replace('@s.whatsapp.net', '')}`).number?.international;
        };

        AloneKingBot.public = true;
        AloneKingBot.serializeM = (m) => smsg(AloneKingBot, m, store);

        // ── Connection: never stays offline ───────────────────────────────────
        AloneKingBot.ev.on('connection.update', async (s) => {
            const { connection, lastDisconnect } = s;
            if (connection === 'open') {
                reconnectAttempts = 0;
                updateSocket(AloneKingBot);
                setTrackerSocket(AloneKingBot);
                setCmdCount(commandHandler.commands?.size || 0);
                startKeepAlive();
                printLog('success', '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
                printLog('success', '✅ WhatsApp Connected!');
                printLog('info',    `👑 ${config.botName}`);
                printLog('info',    `👤 ${config.botOwner}`);
                printLog('info',    `🔌 Commands: ${commandHandler.commands?.size || 0}`);
                printLog('info',    '⚡ TURBO: Queue + Cache + KeepAlive ON');
                printLog('success', '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
                try { owner = JSON.parse(fs.readFileSync('./data/owner.json', 'utf-8')); } catch {}
                try {
                    const m = await import('./plugins/setbio.js');
                    const fn = m.startAutoBio || m.default?.startAutoBio;
                    if (typeof fn === 'function') fn(AloneKingBot);
                } catch {}
                // No auto-message on connect — bot sirf command pe reply karta hai
            }
            if (connection === 'close') {
                const code = lastDisconnect?.error?.output?.statusCode;
                if (code === DisconnectReason.loggedOut || code === 401) {
                    printLog('warning', 'Logged out — clearing session...');
                    try { rmSync('./session', { recursive: true, force: true }); } catch {}
                    settingsCache.clear();
                    await delay(2000);
                    return startAloneKingBot();
                }
                reconnectAttempts++;
                const backoff = Math.min(1000 * Math.pow(2, reconnectAttempts - 1), 15000);
                printLog('warning', `Disconnected. Reconnecting in ${backoff / 1000}s... [#${reconnectAttempts}]`);
                await delay(backoff);
                startAloneKingBot();
            }
        });

        AloneKingBot.ev.on('call', async (calls) => handleCall(AloneKingBot, calls));
        AloneKingBot.ev.on('group-participants.update', async (u) => handleGroupParticipantUpdate(AloneKingBot, u));
        AloneKingBot.ev.on('status.update', async (s) => handleStatus(AloneKingBot, s));
        AloneKingBot.ev.on('messages.reaction', async (r) => handleStatus(AloneKingBot, r));
        return AloneKingBot;

    } catch (error) {
        printLog('error', `startAloneKingBot: ${error.message}`);
        reconnectAttempts++;
        const backoff = Math.min(1000 * Math.pow(2, reconnectAttempts - 1), 15000);
        await delay(backoff);
        startAloneKingBot();
    }
}

// ── Session file cleanup (every 3 min) ───────────────────────────────────────
const sessionDir = path.join(process.cwd(), 'session');
setInterval(() => {
    if (!fs.existsSync(sessionDir)) return;
    fs.readdir(sessionDir, (err, files) => {
        if (err) return;
        for (const f of files) {
            if (f === 'creds.json' || f.startsWith('app-state-sync-key-')) continue;
            fs.unlink(path.join(sessionDir, f), () => {});
        }
    });
}, 3 * 60 * 1000);

// ── Temp folder cleanup (every 1 hour, files >3h old) ────────────────────────
const customTemp = path.join(process.cwd(), 'temp');
if (!fs.existsSync(customTemp)) fs.mkdirSync(customTemp, { recursive: true });
process.env.TMPDIR = customTemp; process.env.TEMP = customTemp; process.env.TMP = customTemp;
setInterval(() => {
    fs.readdir(customTemp, (err, files) => {
        if (err) return;
        for (const f of files) {
            const fp = path.join(customTemp, f);
            fs.stat(fp, (e, st) => {
                if (!e && Date.now() - st.mtimeMs > 3 * 60 * 60 * 1000) fs.unlink(fp, () => {});
            });
        }
    });
}, 60 * 60 * 1000);

// ── Syntax check all plugins on boot ─────────────────────────────────────────
[path.join(__dirname, './lib'), path.join(__dirname, './plugins')].forEach(folder => {
    if (!fs.existsSync(folder)) return;
    fs.readdirSync(folder).filter(f => f.endsWith('.js')).forEach(file => {
        try {
            const code = fs.readFileSync(path.join(folder, file), 'utf-8');
            const err = syntaxerror(code, file, { sourceType: 'module', allowAwaitOutsideFunction: true });
            if (err) console.error(chalk.red(`❌ Syntax: ${file}: ${err}`));
        } catch (e) { console.error(chalk.yellow(`⚠️ ${file}: ${e}`)); }
    });
});

// ── Global crash guards — bot kabhi bhi nahi marega ──────────────────────────
process.on('uncaughtException', (err) => {
    printLog('error', `Uncaught: ${err.message}`);
    writeErrorLog({ type: 'uncaughtException', error: err.message, stack: err.stack, timestamp: new Date().toISOString() });
    // DO NOT exit — bot stays alive
});
process.on('unhandledRejection', (err) => {
    if (!err) return;
    printLog('error', `Unhandled: ${err?.message || err}`);
    writeErrorLog({ type: 'unhandledRejection', error: err?.message || String(err), stack: err?.stack, timestamp: new Date().toISOString() });
    // DO NOT exit — bot stays alive
});
process.on('SIGTERM', () => { store.writeToFile(); process.exit(0); });
process.on('SIGINT',  () => { store.writeToFile(); process.exit(0); });

// ── Boot ──────────────────────────────────────────────────────────────────────
async function main() {
    await compileAll();

    // 🔧 Self-repair: scan all plugins before loading
    printLog('info', '🔧 Scanning plugins for errors...');
    try {
        const { scanned, repaired, broken } = await scanAndRepairPlugins();
        printLog('info', `🔧 Scanned: ${scanned} | Repaired: ${repaired} | Broken: ${broken}`);
    } catch {}

    await commandHandler.loadCommands();
    setCmdCount(commandHandler.commands?.size || 0);

    printLog('info', '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    printLog('info', '👑 ALPHA MD BOT');
    printLog('info', `👑 Owner: +923008891580`);
    printLog('info', `🔌 Commands: ${commandHandler.commands?.size || 0}`);
    printLog('info', '⚡ TURBO: Queue + Cache + KeepAlive');
    printLog('info', '🔧 Self-Repair: ON');
    printLog('info', '🤖 AI Command Builder: .addcmd');
    printLog('info', `📢 Channel: ${config.channelLink}`);
    printLog('info', '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    if (config.telegramToken) {
        await initTelegramPair(null);
        printLog('success', '🤖 Telegram Pair Bot ready!');
    } else { printLog('warning', 'TELEGRAM_TOKEN not set!'); }

    // ── Multi-Session: load all saved sessions ────────────────────────────────
    const loaded = await loadAllSessions((event, phone, sock) => {
        if (event === 'connected') {
            setTrackerSocket(sock);
            startKeepAlive();
            setCmdCount(commandHandler.commands?.size || 0);
        }
    });

    if (loaded === 0) {
        printLog('info', '📱 No sessions — /pair se pair karo Telegram bot mein');
        printLog('info', '   Unlimited numbers ek saath pair ho saktay hain!');
    } else {
        printLog('success', `📱 ${loaded} session(s) loaded — bot ready!`);
    }

    // ── Also start the legacy single-session bot (backward compat) ────────────
    if (hasValidSession()) {
        printLog('info', 'Legacy session found — starting...');
        startAloneKingBot().catch(err => {
            printLog('error', `Legacy session: ${err.message}`);
        });
    }
}
main();
