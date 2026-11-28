export default {
    command: 'sendinvite',
    aliases: ['dminvite', 'invitedm'],
    category: 'admin',
    groupOnly: true,
    adminOnly: true,
    description: 'DM the group invite link to someone (when .add fails due to privacy)',
    usage: '.sendinvite 923001234567  (or reply to / tag the person)',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const ctx = message.message?.extendedTextMessage?.contextInfo;
        const target = ctx?.mentionedJid?.[0] || ctx?.participant;
        const number = target ? String(target).split(':')[0].split('@')[0] : String(args[0] || '').replace(/\D/g, '');
        if (!/^\d{8,15}$/.test(number)) {
            return sock.sendMessage(chatId, { text: '📨 Usage: .sendinvite <number with country code>\nExample: .sendinvite 923001234567' }, { quoted: message });
        }
        try {
            const [meta, code] = await Promise.all([sock.groupMetadata(chatId), sock.groupInviteCode(chatId)]);
            const jid = target && String(target).endsWith('@lid') ? target : `${number}@s.whatsapp.net`;
            await sock.sendMessage(jid, {
                text: `👋 You're invited to join *${meta.subject}*\n\n🔗 https://chat.whatsapp.com/${code}`
            });
            await sock.sendMessage(chatId, { text: `✅ Invite sent to *+${number}*.` }, { quoted: message });
        }
        catch (e) {
            console.error('sendinvite error:', e?.message);
            await sock.sendMessage(chatId, { text: '❌ Could not send the invite. Bot must be admin and the number must be on WhatsApp.' }, { quoted: message });
        }
    }
};
