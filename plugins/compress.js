import { downloadContentFromMessage } from '@whiskeysockets/baileys';
import sharp from 'sharp';

const kb = (n) => (n / 1024 >= 1024 ? `${(n / 1024 / 1024).toFixed(2)} MB` : `${(n / 1024).toFixed(0)} KB`);

export default {
    command: 'imgcompress',
    aliases: ['shrink', 'imgsmall'],
    category: 'tools',
    description: 'Compress an image to save data',
    usage: '.imgcompress [quality 10-90] (reply to image)',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const src = message.message?.extendedTextMessage?.contextInfo?.quotedMessage || message.message;
        const img = src?.imageMessage || src?.documentMessage;
        if (!img || (src.documentMessage && !String(img.mimetype).startsWith('image/'))) {
            return sock.sendMessage(chatId, { text: '🗜️ Reply to an *image* with .imgcompress [quality]\nExample: .imgcompress 50' }, { quoted: message });
        }
        const quality = Math.min(90, Math.max(10, parseInt(args[0], 10) || 60));
        try {
            const stream = await downloadContentFromMessage(img, src.imageMessage ? 'image' : 'document');
            const chunks = [];
            for await (const c of stream) chunks.push(c);
            const input = Buffer.concat(chunks);
            const out = await sharp(input)
                .rotate()
                .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
                .jpeg({ quality, mozjpeg: true })
                .toBuffer();
            const saved = Math.max(0, Math.round((1 - out.length / input.length) * 100));
            await sock.sendMessage(chatId, {
                image: out,
                caption: `🗜️ *Compressed*\n📦 ${kb(input.length)} → *${kb(out.length)}*  (−${saved}%)\n🎚️ Quality: ${quality}`
            }, { quoted: message });
        }
        catch (e) {
            console.error('compress error:', e?.message);
            await sock.sendMessage(chatId, { text: '❌ Could not compress that image.' }, { quoted: message });
        }
    }
};
