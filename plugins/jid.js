export default {
    command: 'jid',
    aliases: ['myid', 'whoami'],
    category: 'tools',
    description: 'Show chat / user JID and number',
    usage: '.jid  (reply or tag someone to get their ID)',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const ctx = message.message?.extendedTextMessage?.contextInfo;
        const target = ctx?.mentionedJid?.[0] || ctx?.participant;
        const sender = context.senderId || message.key.participant || chatId;
        const n = (j) => String(j).split(':')[0].split('@')[0];
        let text = `🆔 *IDs*\n\n💬 Chat: \`${chatId}\`\n👤 You: \`${sender}\`\n📞 Your number: *+${n(sender)}*`;
        if (target) text += `\n\n🎯 Target: \`${target}\`\n📞 Number: *+${n(target)}*`;
        await sock.sendMessage(chatId, { text }, { quoted: message });
    }
};
