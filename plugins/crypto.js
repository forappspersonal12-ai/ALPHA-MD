import axios from 'axios';

const IDS = {
    btc: 'bitcoin', eth: 'ethereum', usdt: 'tether', bnb: 'binancecoin', sol: 'solana', xrp: 'ripple',
    doge: 'dogecoin', ada: 'cardano', trx: 'tron', ton: 'the-open-network', ltc: 'litecoin', dot: 'polkadot',
    shib: 'shiba-inu', avax: 'avalanche-2', matic: 'matic-network', link: 'chainlink'
};
const cache = new Map();

export default {
    command: 'crypto',
    aliases: ['coin2', 'price', 'btc'],
    category: 'tools',
    description: 'Live crypto price in USD and PKR',
    usage: '.crypto btc  |  .crypto eth',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const raw = (args[0] || 'btc').toLowerCase();
        const id = IDS[raw] || raw;
        try {
            let d = cache.get(id);
            if (!d || Date.now() - d.at > 60000) {
                const { data } = await axios.get('https://api.coingecko.com/api/v3/simple/price', {
                    params: { ids: id, vs_currencies: 'usd,pkr', include_24hr_change: true },
                    timeout: 10000
                });
                if (!data[id]) throw new Error('not found');
                d = { at: Date.now(), v: data[id] };
                cache.set(id, d);
            }
            const v = d.v;
            const ch = v.usd_24h_change;
            const f = (n) => Number(n).toLocaleString('en-US', { maximumFractionDigits: n < 1 ? 6 : 2 });
            await sock.sendMessage(chatId, {
                text: `🪙 *${raw.toUpperCase()}*\n\n💵 *$${f(v.usd)}*\n🇵🇰 *Rs ${f(v.pkr)}*\n${ch >= 0 ? '📈' : '📉'} 24h: *${ch >= 0 ? '+' : ''}${ch?.toFixed(2)}%*`
            }, { quoted: message });
        }
        catch {
            await sock.sendMessage(chatId, { text: '❌ Coin not found or price service busy.\nTry: .crypto btc / eth / sol / doge / bnb' }, { quoted: message });
        }
    }
};
