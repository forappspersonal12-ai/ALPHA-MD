import axios from 'axios';

const idFrom = (s) => (s.match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([\w-]{11})/) || s.match(/^([\w-]{11})$/) || [])[1];

export default {
    command: 'ytthumb',
    aliases: ['thumbnail', 'ytthumbnail'],
    category: 'download',
    description: 'Download the HD thumbnail of a YouTube video',
    usage: '.ytthumb <youtube link>',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const q = message.message?.extendedTextMessage?.contextInfo?.quotedMessage;
        const text = args.join(' ') + ' ' + (q?.conversation || q?.extendedTextMessage?.text || '');
        const id = idFrom(text.trim()) || idFrom(args[0] || '');
        if (!id) return sock.sendMessage(chatId, { text: '🖼️ Usage: .ytthumb <YouTube link>' }, { quoted: message });
        for (const q of ['maxresdefault', 'sddefault', 'hqdefault']) {
            const url = `https://img.youtube.com/vi/${id}/${q}.jpg`;
            try {
                await axios.head(url, { timeout: 6000 });
                return sock.sendMessage(chatId, { image: { url }, caption: `🖼️ *Thumbnail* (${q === 'maxresdefault' ? 'HD' : 'SD'})\nhttps://youtu.be/${id}` }, { quoted: message });
            } catch { /* try next quality */ }
        }
        await sock.sendMessage(chatId, { text: '❌ Thumbnail not found for that video.' }, { quoted: message });
    }
};
