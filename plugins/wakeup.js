import { memberCounts, phoneOf, numOf } from './_groupUtil.js';

export default {
    command: 'wakeup',
    aliases: ['wakesilent', 'tagsilent'],
    category: 'group',
    groupOnly: true,
    adminOnly: true,
    description: 'Tag members who have never sent a message',
    usage: '.wakeup [message]',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        try {
            const { rows } = await memberCounts(sock, chatId);
            const silent = rows.filter(r => r.count === 0).slice(0, 50);
            if (!silent.length) {
                return sock.sendMessage(chatId, { text: '🔥 Nobody is silent — everyone has spoken at least once!' }, { quoted: message });
            }
            const note = args.join(' ').trim() || 'Group mein aa jao, sab ka intezar hai! 👋';
            await sock.sendMessage(chatId, {
                text: `⏰ *WAKE UP!*\n\n${note}\n\n${silent.map(r => `@${phoneOf(r.p) || numOf(r.p.id)}`).join(' ')}`,
                mentions: silent.map(r => r.p.id)
            }, { quoted: message });
        }
        catch (e) {
            await sock.sendMessage(chatId, { text: '❌ Could not tag members.' }, { quoted: message });
        }
    }
};
