import axios from 'axios';

const cache = new Map(); // base -> { rates, at }

async function getRates(base) {
    const hit = cache.get(base);
    if (hit && Date.now() - hit.at < 60 * 60 * 1000) return hit.rates;
    const { data } = await axios.get(`https://open.er-api.com/v6/latest/${base}`, { timeout: 10000 });
    if (data?.result !== 'success') throw new Error('Unknown currency');
    cache.set(base, { rates: data.rates, at: Date.now() });
    return data.rates;
}

export default {
    command: 'currency',
    aliases: ['cur', 'fx', 'exchange'],
    category: 'tools',
    description: 'Live currency converter',
    usage: '.currency 100 usd pkr  |  .currency 50 eur to usd',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const parts = args.filter(a => a.toLowerCase() !== 'to' && a !== '>');
        const amount = parseFloat(parts[0]);
        const from = (parts[1] || '').toUpperCase();
        const to = (parts[2] || 'PKR').toUpperCase();
        if (!amount || !/^[A-Z]{3}$/.test(from)) {
            return sock.sendMessage(chatId, {
                text: '💱 *Currency Converter*\n\nUsage: .currency <amount> <from> <to>\nExample: .currency 100 usd pkr'
            }, { quoted: message });
        }
        try {
            const rates = await getRates(from);
            if (!rates[to]) throw new Error('Unknown currency');
            const result = amount * rates[to];
            const fmt = (n) => n.toLocaleString('en-US', { maximumFractionDigits: 2 });
            await sock.sendMessage(chatId, {
                text: `💱 *${fmt(amount)} ${from}* = *${fmt(result)} ${to}*\n\n📈 1 ${from} = ${rates[to].toFixed(4)} ${to}`
            }, { quoted: message });
        }
        catch (e) {
            await sock.sendMessage(chatId, { text: `❌ Couldn't convert. Check the currency codes (e.g. USD, PKR, EUR, SAR, AED).` }, { quoted: message });
        }
    }
};
