// 📢 Follow Channel Command
import config from '../config.js';

const CHANNEL_JID  = config.channelJid || '';
const CHANNEL_LINK = config.channelLink || 'https://whatsapp.com/channel/0029VbDot3BFMqrR3e2UhR11';

export default {
    command: 'follow',
    aliases: ['followchannel', 'channel', 'subscribe'],
    category: 'utility',
    description: 'Bot ka official channel follow karo',
    usage: '.follow',

    handler: async (sock, message, args, ctx) => {
        const chatId = message.key.remoteJid;
        const sender = message.key.participant || message.key.remoteJid;

        // Try to auto-subscribe
        if (CHANNEL_JID) { try { await sock.newsletterSubscribe(CHANNEL_JID); } catch {} }

        await sock.sendMessage(chatId, {
            text:
                `📢 *${config.botName} — Official Channel*\n\n` +
                `✅ Channel follow karne ke fayde:\n` +
                `   🔔 Bot ke naye updates\n` +
                `   🆕 New commands ki info\n` +
                `   🎁 Exclusive features\n` +
                `   🛡️ Security patches\n\n` +
                `🔗 *Channel Link:*\n${CHANNEL_LINK}\n\n` +
                `👆 Upar click karke *Follow* button dabao!\n\n` +
                `_Share karo dosto ke saath bhi_ 🚀`
        }, { quoted: message });
    }
};
