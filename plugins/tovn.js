import { downloadContentFromMessage } from '@whiskeysockets/baileys';
import fs from 'fs';
import { toPTT } from '../lib/converter.js';

export default {
    command: 'tovn',
    aliases: ['tovoice', 'toptt'],
    category: 'tools',
    description: 'Turn any audio/video into a voice note',
    usage: '.tovn (reply to audio or video)',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const src = message.message?.extendedTextMessage?.contextInfo?.quotedMessage || message.message;
        const type = ['audioMessage', 'videoMessage'].find(t => src?.[t]);
        if (!type) return sock.sendMessage(chatId, { text: '🎙️ Reply to an *audio* or *video* with .tovn' }, { quoted: message });
        try {
            fs.mkdirSync('./temp', { recursive: true });
            const stream = await downloadContentFromMessage(src[type], type.replace('Message', ''));
            const chunks = [];
            for await (const c of stream) chunks.push(c);
            const ptt = await toPTT(Buffer.concat(chunks), type === 'audioMessage' ? 'mp3' : 'mp4');
            await sock.sendMessage(chatId, { audio: ptt, mimetype: 'audio/ogg; codecs=opus', ptt: true }, { quoted: message });
        }
        catch (e) {
            console.error('tovn error:', e?.message || e);
            await sock.sendMessage(chatId, { text: '❌ Conversion failed (is ffmpeg installed on the server?).' }, { quoted: message });
        }
    }
};
