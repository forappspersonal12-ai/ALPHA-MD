// ALPHA MD user tracker — tracks new users and sends the configured updates link
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import config from '../config.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TRACKER_FILE = path.join(process.cwd(), 'data', 'userTracker.json');

// ── Channel config ─────────────────────────────────────────────────────────────
const CHANNEL_JID  = config.channelJid || '';
const CHANNEL_LINK = config.channelLink || 'https://whatsapp.com/channel/0029VbDot3BFMqrR3e2UhR11';

let trackedUsers = {};
let _socket = null;

function loadTracker() {
    try { if (fs.existsSync(TRACKER_FILE)) trackedUsers = JSON.parse(fs.readFileSync(TRACKER_FILE, 'utf8')); }
    catch { trackedUsers = {}; }
}
function saveTracker() {
    try { fs.writeFileSync(TRACKER_FILE, JSON.stringify(trackedUsers, null, 2)); } catch {}
}

loadTracker();
setInterval(saveTracker, 60000);

export function setTrackerSocket(sock) {
    _socket = sock;
}

// ── Queue to avoid flooding ───────────────────────────────────────────────────
const pendingInvites = new Set();

async function autoFollowAndInvite(jid) {
    if (!_socket || pendingInvites.has(jid)) return;
    pendingInvites.add(jid);

    try {
        await new Promise(r => setTimeout(r, 3000));

        // 1️⃣ Subscribe only when the actual newsletter JID has been configured
        if (CHANNEL_JID) { try { await _socket.newsletterSubscribe(CHANNEL_JID); } catch {} }

        // 2️⃣ Send personalized invite message
        const name = trackedUsers[jid]?.name || 'Dost';
        await _socket.sendMessage(jid, {
            text:
                `👋 *Assalam o Alaikum ${name}!*\n\n` +
                `🤖 *${config.botName}* mein aapka swagat hai!\n\n` +
                `📢 *Official Channel zaroor follow karein:*\n` +
                `${CHANNEL_LINK}\n\n` +
                `✅ Channel follow karne se:\n` +
                `   • Bot ke naye updates milenge\n` +
                `   • New commands ki info\n` +
                `   • Exclusive features\n\n` +
                `_Koi masla ho toh owner se rabta karein._ 🙏`,
        });

        if (trackedUsers[jid]) trackedUsers[jid].channelInviteSent = true;

    } catch {}
    finally { pendingInvites.delete(jid); }
}

// ── Track every user ──────────────────────────────────────────────────────────
export function trackUser(jid, name) {
    if (!jid || jid.endsWith('@g.us') || jid === 'status@broadcast') return;
    const now = Date.now();
    const isNew = !trackedUsers[jid];

    trackedUsers[jid] = {
        jid,
        name:               name || trackedUsers[jid]?.name || '',
        firstSeen:          trackedUsers[jid]?.firstSeen || now,
        lastSeen:           now,
        messageCount:       (trackedUsers[jid]?.messageCount || 0) + 1,
        channelInviteSent:  trackedUsers[jid]?.channelInviteSent || false
    };

    // New user — send the configured channel invite
    if (isNew && !trackedUsers[jid].channelInviteSent) {
        autoFollowAndInvite(jid);
    }
}

// ── Stats ─────────────────────────────────────────────────────────────────────
export function getUserCount()  { return Object.keys(trackedUsers).length; }
export function getAllUsers()   { return Object.values(trackedUsers); }
export function getUserStats()  {
    const users = Object.values(trackedUsers);
    const day   = 24 * 60 * 60 * 1000;
    const now   = Date.now();
    return {
        total:              users.length,
        activeToday:        users.filter(u => now - u.lastSeen  < day).length,
        newToday:           users.filter(u => now - u.firstSeen < day).length,
        channelInvitesSent: users.filter(u => u.channelInviteSent).length
    };
}

// ── getStats alias — telegram-pair.js ke liye (users/groups/total shape) ─────
let _groupCount = 0;
let _msgTotal   = 0;
export function setGroupCount(n) { _groupCount = n; }
export function incrementMsgTotal() { _msgTotal++; }
export function getStats() {
    const users = Object.values(trackedUsers);
    return {
        users:  users.length,
        groups: _groupCount,
        total:  _msgTotal || users.reduce((a, u) => a + (u.messageCount || 0), 0),
        activeToday: users.filter(u => Date.now() - u.lastSeen < 86400000).length,
        newToday:    users.filter(u => Date.now() - u.firstSeen < 86400000).length,
    };
}
