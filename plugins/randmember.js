export default {
    command: 'randmember',
    aliases: ['randomperson', 'pickmember', 'lucky'],
    category: 'group',
    groupOnly: true,
    description: 'Pick a random group member (great for giveaways)',
    usage: '.randmember  |  .randmember admin',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        try {
            const meta = await sock.groupMetadata(chatId);
            const botNum = String(sock.user?.id || '').split(':')[0].split('@')[0];
            const wantAdmin = (args[0] || '').toLowerCase().startsWith('admin');
            const pool = (meta.participants || []).filter(p => {
                const n = String(p.phoneNumber || p.id).split(':')[0].split('@')[0];
                return n !== botNum && (!wantAdmin || p.admin);
            });
            if (!pool.length) return sock.sendMessage(chatId, { text: '❌ No members to pick from.' }, { quoted: message });
            const pick = pool[Math.floor(Math.random() * pool.length)];
            const shown = String(pick.phoneNumber || pick.id).split(':')[0].split('@')[0];
            await sock.sendMessage(chatId, {
                text: `🎉 *The chosen one is...*\n\n@${shown} 🎯\n\n_Picked from ${pool.length} ${wantAdmin ? 'admins' : 'members'}_`,
                mentions: [pick.id]
            }, { quoted: message });
        }
        catch {
            await sock.sendMessage(chatId, { text: '❌ Could not read group members.' }, { quoted: message });
        }
    }
};
