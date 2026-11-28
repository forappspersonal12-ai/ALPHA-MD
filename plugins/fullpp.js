// 🖼️ Full DP Set Command — image crop na kare, poori image DP mein
import config from '../config.js';

export default {
    command: 'fullpp',
    aliases: ['fulldp', 'fullprofile', 'setfullpp'],
    category: 'owner',
    description: 'Bot ya group ka full (uncropped) profile picture set karo',
    usage: '.fullpp [reply to image]',
    ownerOnly: true,

    handler: async (sock, message, args, ctx) => {
        const chatId = message.key.remoteJid;

        // Get image from quoted or current message
        const quoted = message.message?.extendedTextMessage?.contextInfo?.quotedMessage;
        const imgMsg = message.message?.imageMessage
            || quoted?.imageMessage;

        if (!imgMsg) {
            return sock.sendMessage(chatId, {
                text:
                    `🖼️ *Full Profile Picture Set*\n\n` +
                    `Kisi image ko reply karke *.fullpp* likho\n\n` +
                    `Difference:\n` +
                    `• *.setpp* — Normal DP (square crop)\n` +
                    `• *.fullpp* — Full image DP (poori image, no crop)\n\n` +
                    `_Image attach karke command likho_`
            }, { quoted: message });
        }

        try {
            const { downloadContentFromMessage } = await import('@whiskeysockets/baileys');
            const sharp = await import('sharp').catch(() => null);

            // Download image
            const stream = await downloadContentFromMessage(imgMsg, 'image');
            const chunks = [];
            for await (const chunk of stream) chunks.push(chunk);
            let buffer = Buffer.concat(chunks);

            // Make it square by adding white/black padding (full image visible)
            if (sharp) {
                const img = sharp.default(buffer);
                const meta = await img.metadata();
                const size = Math.max(meta.width, meta.height);
                buffer = await sharp.default(buffer)
                    .resize({
                        width: size,
                        height: size,
                        fit: 'contain',
                        background: { r: 0, g: 0, b: 0, alpha: 1 }
                    })
                    .jpeg({ quality: 95 })
                    .toBuffer();
            }

            const isGroup = args[0]?.toLowerCase() === 'group';
            const target = isGroup ? chatId : sock.user?.id;

            await sock.updateProfilePicture(target, buffer);

            await sock.sendMessage(chatId, {
                text:
                    `✅ *Full Profile Picture Set Ho Gaya!*\n\n` +
                    `🖼️ Image poori set hui — no crop!\n` +
                    `📍 Target: ${isGroup ? 'Group' : 'Bot'}\n\n` +
                    `_Dekhein WhatsApp mein._`
            }, { quoted: message });

        } catch (err) {
            // Fallback without sharp
            try {
                const { downloadContentFromMessage } = await import('@whiskeysockets/baileys');
                const stream = await downloadContentFromMessage(imgMsg, 'image');
                const chunks = [];
                for await (const chunk of stream) chunks.push(chunk);
                const buffer = Buffer.concat(chunks);
                await sock.updateProfilePicture(chatId, buffer);
                await sock.sendMessage(chatId, {
                    text: `✅ Profile picture set ho gaya! _(Sharp nahi mila, basic mode)_`
                }, { quoted: message });
            } catch (e2) {
                await sock.sendMessage(chatId, {
                    text: `❌ DP set nahi ho saka!\n_Error: ${e2.message?.slice(0, 100)}_`
                }, { quoted: message });
            }
        }
    }
};
