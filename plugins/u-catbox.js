import { downloadContentFromMessage } from '@whiskeysockets/baileys';
import fs from 'fs';
import path from 'path';
import { uploadToCatbox, uploadFile } from '../lib/uploaders.js';
export default {
    command: 'catbox',
    aliases: ['cb'],
    category: 'upload',
    description: 'Upload to Catbox.moe (200MB, permanent)',
    usage: '.catbox (reply to media)',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        try {
            const quotedMsg = message.message?.extendedTextMessage?.contextInfo?.quotedMessage;
            if (!quotedMsg) {
                await sock.sendMessage(chatId, { text: '⚠️ Please reply to media!' }, { quoted: message });
                return;
            }
            const type = Object.keys(quotedMsg)[0];
            const supportedTypes = ['imageMessage', 'videoMessage', 'stickerMessage', 'documentMessage'];
            if (!supportedTypes.includes(type)) {
                await sock.sendMessage(chatId, { text: '⚠️ Unsupported type!' }, { quoted: message });
                return;
            }
            await sock.sendMessage(chatId, { text: 'Uploading to Catbox...' }, { quoted: message });
            const mediaType = type === 'stickerMessage' ? 'sticker' : type.replace('Message', '');
            const stream = await downloadContentFromMessage(quotedMsg[type], mediaType);
            let buffer = Buffer.from([]);
            for await (const chunk of stream) {
                buffer = Buffer.concat([buffer, chunk]);
            }
            let ext = 'bin';
            if (type === 'imageMessage')
                ext = 'jpg';
            else if (type === 'videoMessage')
                ext = 'mp4';
            else if (type === 'stickerMessage')
                ext = 'webp';
            else if (quotedMsg[type].fileName) {
                ext = quotedMsg[type].fileName.split('.').pop() || 'bin';
            }
            const tempDir = path.join('./temp');
            if (!fs.existsSync(tempDir))
                fs.mkdirSync(tempDir, { recursive: true });
            const tempPath = path.join(tempDir, `catbox_${Date.now()}.${ext}`);
            fs.writeFileSync(tempPath, buffer);
            let result;
            let service = 'Catbox';
            try {
                result = await uploadToCatbox(tempPath);
            }
            catch (catboxErr) {
                console.error('Catbox failed, trying fallback hosts:', catboxErr.message);
                result = await uploadFile(tempPath, ['Catbox']);
                service = result.service || 'Backup host';
            }
            finally {
                fs.existsSync(tempPath) && fs.unlinkSync(tempPath);
            }
            await sock.sendMessage(chatId, {
                text: `✅ *Upload Success!* (${service})\n\n🔗 ${result.url}`
            }, { quoted: message });
        }
        catch (error) {
            console.error('Catbox Error:', error);
            await sock.sendMessage(chatId, { text: `❌ Error: ${error.message}` }, { quoted: message });
        }
    }
};
