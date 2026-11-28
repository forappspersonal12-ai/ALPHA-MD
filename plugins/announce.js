// 📢 Bot Self-Announce System
// Bot khud apne channel ya groups mein announce kare — updates, new commands, etc.

import config from '../config.js';
import commandHandler from '../lib/commandHandler.js';

const CHANNEL_JID  = config.channelJid || '';
const CHANNEL_LINK = config.channelLink || 'https://whatsapp.com/channel/0029VbDot3BFMqrR3e2UhR11';
const BOT_NAME     = config.botName || 'ALPHA MD';

// ── Main Announce Command ─────────────────────────────────────────────────────
export default {
    command: 'announce',
    aliases: ['broadcast', 'shoutout', 'botannounce'],
    category: 'owner',
    description: 'Bot channel/groups mein khud announce kare',
    usage: '.announce <message> | .announce newcmds | .announce botinfo',
    ownerOnly: true,

    handler: async (sock, message, args, ctx) => {
        const chatId = message.key.remoteJid;
        const reply = t => sock.sendMessage(chatId, { text: t }, { quoted: message });

        const type = args[0]?.toLowerCase();

        // --- Bot Info Announcement ---
        if (!type || type === 'botinfo') {
            const totalCmds = commandHandler.commands?.size || 309;
            const announceText =
                `* ${BOT_NAME} *\n` +
                `* *WHATSAPP BOT* *\n\n` +
                `* *BOT LINK HERE* *\n` +
                `> *${CHANNEL_LINK}*\n\n` +
                `* *CHANNEL FOLLOW KARO FREE UPDATES KE LIYE* ✅ *\n\n` +
                `📊 Total Commands: *${totalCmds}*\n` +
                `⚡ Speed: *Ultra Fast ~2 sec*\n` +
                `🔧 Self-Repair: *ON*\n` +
                `👥 Multi-User: *Unlimited*\n` +
                `👑 Owner: https://wa.me/923008891580`;

            try {
                // Send to channel
                if (!CHANNEL_JID) throw new Error('WHATSAPP_CHANNEL_JID is not configured');
                await sock.sendMessage(CHANNEL_JID, { text: announceText });
                await reply(`✅ Channel mein announce kar diya!\n\n${announceText}`);
            } catch {
                await reply(`📢 *Announcement Text:*\n\n${announceText}\n\n_Channel mein manually paste karo._`);
            }
            return;
        }

        // --- New Commands Announcement ---
        if (type === 'newcmds') {
            const recentCmds = args.slice(1).join(' ') || '.antistatusmention .follow .reportch .report .setpp .fullpp';
            const announceText =
                `🆕 *New Commands Added — ${BOT_NAME}*\n\n` +
                `${recentCmds.split(' ').filter(Boolean).map(c => `• ${c}`).join('\n')}\n\n` +
                `🔗 Channel: ${CHANNEL_LINK}\n\n` +
                `_Commands use karne ke liye *.menu* likho_`;

            try {
                if (!CHANNEL_JID) throw new Error('WHATSAPP_CHANNEL_JID is not configured');
                await sock.sendMessage(CHANNEL_JID, { text: announceText });
                await reply(`✅ New commands announce ho gaya!\n\n${announceText}`);
            } catch {
                await reply(`📢 *Announcement:*\n\n${announceText}\n\n_Channel mein manually paste karo._`);
            }
            return;
        }

        // --- Custom Message Broadcast ---
        if (type === 'all') {
            // Broadcast to all known chats
            const customMsg = args.slice(1).join(' ');
            if (!customMsg) return reply(`❓ Kya announce karna hai? Message likho:\n_.announce all Yahan apna message_`);

            let sent = 0;
            try {
                // Send to channel first
                if (!CHANNEL_JID) throw new Error('WHATSAPP_CHANNEL_JID is not configured');
                await sock.sendMessage(CHANNEL_JID, { text: `📢 *${BOT_NAME}*\n\n${customMsg}` });
                sent++;
            } catch {}

            await reply(`✅ Announce kar diya ${sent} jagah!\n\n📢 ${customMsg}`);
            return;
        }

        // --- Custom Channel Announce ---
        const customMsg = args.join(' ');
        if (customMsg) {
            try {
                if (!CHANNEL_JID) throw new Error('WHATSAPP_CHANNEL_JID is not configured');
                await sock.sendMessage(CHANNEL_JID, {
                    text: `📢 *${BOT_NAME}*\n\n${customMsg}\n\n🔗 ${CHANNEL_LINK}`
                });
                await reply(`✅ Channel mein announce ho gaya:\n\n${customMsg}`);
            } catch {
                await reply(`📢 *Announce Text:*\n\n${customMsg}\n\n_Copy karke channel mein paste karo._`);
            }
            return;
        }

        // Help
        await reply(
            `📢 *Announce System*\n\n` +
            `Commands:\n` +
            `• *.announce botinfo* — Bot info channel mein post kare\n` +
            `• *.announce newcmds .cmd1 .cmd2* — New commands announce kare\n` +
            `• *.announce all message* — Custom broadcast\n` +
            `• *.announce your message* — Custom channel post\n\n` +
            `_Announcement text tayyar hoga; channel par manually post karein: ${CHANNEL_LINK}_`
        );
    }
};
