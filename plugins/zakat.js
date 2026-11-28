export default {
    command: 'zakat',
    category: 'info',
    description: 'Zakat calculator (2.5%)',
    usage: '.zakat <total savings/wealth> [nisab]   e.g. .zakat 800000 350000',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const clean = (s) => parseFloat(String(s || '').replace(/[, ]/g, ''));
        const wealth = clean(args[0]);
        const nisab = clean(args[1]);
        if (!wealth || wealth <= 0) {
            return sock.sendMessage(chatId, {
                text: '🕌 *Zakat Calculator*\n\nUsage: .zakat <total wealth> [nisab]\nExample: .zakat 800000 350000\n\n_Wealth = cash + bank + gold/silver value + business stock, minus debts due._'
            }, { quoted: message });
        }
        const f = (n) => n.toLocaleString('en-US', { maximumFractionDigits: 2 });
        const note = '\n\n📌 Nisab = value of *52.5 tola (612.36 g) silver*. Check today\'s silver rate, and ask a scholar for special cases.';
        if (nisab && wealth < nisab) {
            return sock.sendMessage(chatId, { text: `🕌 Your wealth (*${f(wealth)}*) is below nisab (*${f(nisab)}*).\n\n✅ Zakat is *not obligatory* right now.${note}` }, { quoted: message });
        }
        await sock.sendMessage(chatId, {
            text: `🕌 *Zakat Calculation*\n\n💰 Wealth: *${f(wealth)}*\n📊 Rate: 2.5%\n\n🤲 Zakat due: *${f(wealth * 0.025)}*${nisab ? '' : '\n\n_(No nisab given — assumed your wealth is above nisab.)_'}${note}`
        }, { quoted: message });
    }
};
