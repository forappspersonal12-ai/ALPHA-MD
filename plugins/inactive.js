import { memberCounts, phoneOf, numOf } from './_groupUtil.js';

export default {
    command: 'inactive',
    aliases: ['lurkers', 'leastactive'],
    category: 'group',
    groupOnly: true,
    description: 'List the least active members of the group',
    usage: '.inactive [how many, default 15]',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const limit = Math.min(40, Math.max(1, parseInt(args[0], 10) || 15));
        try {
            const { meta, rows } = await memberCounts(sock, chatId);
            rows.sort((a, b) => a.count - b.count);
            const silent = rows.filter(r => r.count === 0).length;
            const list = rows.slice(0, limit)
                .map((r, i) => `${i + 1}. +${phoneOf(r.p) || numOf(r.p.id)} — *${r.count}* msg${r.count === 1 ? '' : 's'}`)
                .join('\n');
            await sock.sendMessage(chatId, {
                text: `😴 *Least Active — ${meta.subject}*\n\n${list}\n\n👥 ${rows.length} members • 🤐 ${silent} never spoke\n_Counts start from when the bot began tracking._`
            }, { quoted: message });
        }
        catch (e) {
            console.error('inactive error:', e?.message);
            await sock.sendMessage(chatId, { text: '❌ Could not read member activity.' }, { quoted: message });
        }
    }
};
