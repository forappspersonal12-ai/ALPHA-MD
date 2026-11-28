import { downloadContentFromMessage } from '@whiskeysockets/baileys';
import fs from 'fs';
import { toAudio } from '../lib/converter.js';

export default {
    command: 'tomp3',
    aliases: ['toaudio', 'extractaudio'],
    category: 'tools',
    description: 'Convert a video / voice note to MP3',
    usage: '.tomp3 (reply to a video or audio)',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const quoted = message.message?.extendedTextMessage?.contextInfo?.quotedMessage;
        const src = quoted || message.message;
        const type = ['videoMessage', 'audioMessage', 'documentMessage'].find(t => src?.[t]);
        if (!type) {
            return sock.sendMessage(chatId, { text: '🎵 Reply to a *video* or *audio* with .tomp3' }, { quoted: message });
        }
        try {
            fs.mkdirSync('./temp', { recursive: true });
            const stream = await downloadContentFromMessage(src[type], type === 'documentMessage' ? 'document' : type.replace('Message', ''));
            const chunks = [];
            for await (const c of stream) chunks.push(c);
            const buffer = Buffer.concat(chunks);
            const ext = type === 'audioMessage' ? 'ogg' : 'mp4';
            const mp3 = await toAudio(buffer, ext);
            await sock.sendMessage(chatId, { audio: mp3, mimetype: 'audio/mpeg', fileName: 'audio.mp3' }, { quoted: message });
        }
        catch (e) {
            console.error('tomp3 error:', e?.message || e);
            await sock.sendMessage(chatId, { text: '❌ Conversion failed (is ffmpeg installed on the server?).' }, { quoted: message });
        }
    }
};
