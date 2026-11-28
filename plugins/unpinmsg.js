import { quotedKey } from './pinmsg.js';

export default {
    command: 'unpinmsg',
    aliases: ['unpinmessage', 'unstick'],
    category: 'admin',
    groupOnly: true,
    adminOnly: true,
    description: 'Unpin a pinned message',
    usage: '.unpinmsg  (reply to the pinned message)',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const key = quotedKey(message, chatId);
        if (!key) return sock.sendMessage(chatId, { text: '📌 Reply to the pinned message with .unpinmsg' }, { quoted: message });
        try {
            await sock.sendMessage(chatId, { pin: key, type: 2 });
            await sock.sendMessage(chatId, { text: '📍 Message unpinned.' }, { quoted: message });
        }
        catch (e) {
            console.error('unpin error:', e?.message);
            await sock.sendMessage(chatId, { text: '❌ Could not unpin.' }, { quoted: message });
        }
    }
};
