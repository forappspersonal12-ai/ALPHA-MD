// 🔗 Unshorten a link — see where it really goes before you tap it
import axios from 'axios';

const PRIVATE = /^(localhost|127\.|10\.|0\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[?::1|.*\.local$|.*\.internal$)/i;
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';

export default {
    command: 'expand',
    aliases: ['unshorten', 'longurl'],
    category: 'tools',
    description: 'Reveal the real destination of a short link',
    usage: '.expand <short link>',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const quotedText = message.message?.extendedTextMessage?.contextInfo?.quotedMessage;
        const fromQuote = quotedText?.conversation || quotedText?.extendedTextMessage?.text || '';
        const found = (args.join(' ') + ' ' + fromQuote).match(/https?:\/\/[^\s]+/i);
        if (!found) return sock.sendMessage(chatId, { text: '🔗 Usage: .expand <link>  (or reply to a message with a link)' }, { quoted: message });
        let url = found[0];
        const chain = [url];
        try {
            for (let hop = 0; hop < 10; hop++) {
                const host = new URL(url).hostname;
                if (PRIVATE.test(host)) throw new Error('Blocked address');
                const res = await axios.get(url, {
                    maxRedirects: 0, timeout: 8000, validateStatus: () => true,
                    responseType: 'stream', headers: { 'User-Agent': UA }
                });
                res.data.destroy?.();
                const loc = res.headers?.location;
                if (res.status >= 300 && res.status < 400 && loc) {
                    url = new URL(loc, url).href;
                    chain.push(url);
                } else break;
            }
            const hops = chain.length - 1;
            await sock.sendMessage(chatId, {
                text: hops
                    ? `🔍 *Final destination* (${hops} redirect${hops > 1 ? 's' : ''}):\n\n${url}\n\n⚠️ _Check it before opening._`
                    : `✅ This link doesn't redirect:\n\n${url}`
            }, { quoted: message });
        }
        catch (e) {
            await sock.sendMessage(chatId, { text: '❌ Could not follow that link.' }, { quoted: message });
        }
    }
};
