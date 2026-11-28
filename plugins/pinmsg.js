const DURATIONS = { '24h': 86400, '1d': 86400, '7d': 604800, '30d': 2592000 };

export function quotedKey(message, chatId) {
    const ctx = message.message?.extendedTextMessage?.contextInfo;
    if (!ctx?.stanzaId) return null;
    return { remoteJid: chatId, id: ctx.stanzaId, participant: ctx.participant, fromMe: false };
}

export default {
    command: 'pinmsg',
    aliases: ['pinmessage', 'stick'],
    category: 'admin',
    groupOnly: true,
    adminOnly: true,
    description: 'Pin the replied message in the group',
    usage: '.pinmsg [24h|7d|30d]  (reply to a message)',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const key = quotedKey(message, chatId);
        if (!key) return sock.sendMessage(chatId, { text: '📌 Reply to a message with .pinmsg [24h | 7d | 30d]' }, { quoted: message });
        const time = DURATIONS[(args[0] || '7d').toLowerCase()] || 604800;
        try {
            await sock.sendMessage(chatId, { pin: key, type: 1, time });
            await sock.sendMessage(chatId, { text: `📌 Pinned for *${Object.keys(DURATIONS).find(k => DURATIONS[k] === time)}*.` }, { quoted: message });
        }
        catch (e) {
            console.error('pin error:', e?.message);
            await sock.sendMessage(chatId, { text: '❌ Could not pin. Make sure the bot is admin and WhatsApp is up to date.' }, { quoted: message });
        }
    }
};
