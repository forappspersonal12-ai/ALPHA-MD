export default {
    command: 'discount',
    aliases: ['sale', 'offprice'],
    category: 'tools',
    description: 'Sale price after discount (supports 2 chained discounts)',
    usage: '.discount <price> <off %> [2nd off %]   e.g. .discount 5000 20 10',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const price = parseFloat(String(args[0] || '').replace(/,/g, ''));
        const offs = args.slice(1, 3).map(a => parseFloat(a)).filter(x => !isNaN(x));
        if (!price || price <= 0 || !offs.length || offs.some(o => o < 0 || o > 100)) {
            return sock.sendMessage(chatId, { text: '🏷️ Usage: .discount <price> <off %> [2nd off %]\nExample: .discount 5000 20' }, { quoted: message });
        }
        let final = price;
        offs.forEach(o => { final *= (1 - o / 100); });
        const f = (x) => x.toLocaleString('en-US', { maximumFractionDigits: 2 });
        await sock.sendMessage(chatId, {
            text: `🏷️ *Discount*\n\n💵 Original: ${f(price)}\n🔻 Off: ${offs.map(o => o + '%').join(' + ')}\n\n✅ You pay: *${f(final)}*\n💚 You save: *${f(price - final)}* (${((1 - final / price) * 100).toFixed(1)}%)`
        }, { quoted: message });
    }
};
