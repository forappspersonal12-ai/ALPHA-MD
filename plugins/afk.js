// 💤 AFK mode — .afk <reason> ; bot tells anyone who tags/replies to you that you're away.
// Comes back automatically when you send your next message.
import fs from 'fs';
import path from 'path';

const FILE = path.join('./data', 'afk.json');
let afk = {};
try { if (fs.existsSync(FILE)) afk = JSON.parse(fs.readFileSync(FILE, 'utf8')) || {}; } catch { afk = {}; }

let saveTimer;
const save = () => {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
        try {
            fs.mkdirSync('./data', { recursive: true });
            fs.writeFileSync(FILE, JSON.stringify(afk));
        } catch { }
    }, 500);
};

const num = (jid) => String(jid || '').split(':')[0].split('@')[0];

function ago(ms) {
    const s = Math.floor(ms / 1000);
    const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
    if (d) return `${d}d ${h}h`;
    if (h) return `${h}h ${m}m`;
    if (m) return `${m}m`;
    return `${s}s`;
}

const lastNotice = new Map(); // chat|user -> ts (don't spam the same notice)

/** Called from messageHandler for every message (non-blocking). */
export async function handleAfk(sock, message, { chatId, senderId, messageText = '', prefixes = ['.'] }) {
    if (!Object.keys(afk).length) return;
    const me = num(sock.user?.id);
    const senderKey = message.key.fromMe ? me : num(senderId);
    const isAfkCmd = prefixes.some(p => messageText.toLowerCase().startsWith(p + 'afk'));

    // 1) The AFK person is back
    if (afk[senderKey] && !isAfkCmd) {
        const info = afk[senderKey];
        delete afk[senderKey];
        save();
        await sock.sendMessage(chatId, {
            text: `👋 *Welcome back!* AFK mode off.\n⏱️ Away for *${ago(Date.now() - info.since)}*`
        }, { quoted: message });
        return;
    }

    // 2) Someone tagged / replied to an AFK person
    const ctx = message.message?.extendedTextMessage?.contextInfo
        || message.message?.imageMessage?.contextInfo
        || message.message?.videoMessage?.contextInfo;
    if (!ctx) return;
    const targets = new Set([...(ctx.mentionedJid || []), ctx.participant].filter(Boolean).map(num));
    for (const t of targets) {
        const info = afk[t];
        if (!info || t === senderKey) continue;
        const k = `${chatId}|${t}`;
        if (Date.now() - (lastNotice.get(k) || 0) < 60000) continue;
        lastNotice.set(k, Date.now());
        await sock.sendMessage(chatId, {
            text: `💤 *@${t} is AFK*\n📝 Reason: ${info.reason}\n⏱️ Since: ${ago(Date.now() - info.since)} ago`,
            mentions: [`${t}@s.whatsapp.net`]
        }, { quoted: message });
    }
}

export default {
    command: 'afk',
    category: 'utility',
    description: 'Set AFK status — bot answers for you when you are tagged',
    usage: '.afk <reason>',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const key = message.key.fromMe ? num(sock.user?.id) : num(context.senderId);
        const reason = args.join(' ').trim() || 'Busy right now';
        afk[key] = { reason, since: Date.now() };
        save();
        await sock.sendMessage(chatId, {
            text: `💤 *AFK mode ON*\n📝 ${reason}\n\n_Send any message to turn it off._`
        }, { quoted: message });
    }
};
