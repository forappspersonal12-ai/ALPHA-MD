export default {
    command: 'emi',
    aliases: ['loan', 'installment'],
    category: 'tools',
    description: 'Loan / installment (EMI) calculator',
    usage: '.emi <amount> <yearly rate %> <years>   e.g. .emi 1000000 15 5   (use 24m for months)',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const clean = (s) => parseFloat(String(s || '').replace(/,/g, ''));
        const P = clean(args[0]);
        const rate = clean(args[1]);
        const t = String(args[2] || '').toLowerCase();
        const n = t.endsWith('m') ? Math.round(parseFloat(t)) : Math.round(parseFloat(t) * 12);
        if (!P || P <= 0 || isNaN(rate) || rate < 0 || !n || n <= 0 || n > 600) {
            return sock.sendMessage(chatId, {
                text: '🏦 *EMI Calculator*\n\nUsage: .emi <amount> <rate % per year> <years>\nExample: .emi 1000000 15 5\nFor months: .emi 500000 12 24m'
            }, { quoted: message });
        }
        const r = rate / 12 / 100;
        const emi = r === 0 ? P / n : (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
        const total = emi * n;
        const f = (x) => x.toLocaleString('en-US', { maximumFractionDigits: 0 });
        await sock.sendMessage(chatId, {
            text: `🏦 *EMI Result*\n\n💰 Loan: *${f(P)}*\n📊 Rate: ${rate}% / year\n📆 Term: ${n} months\n\n💳 Monthly installment: *${f(emi)}*\n💸 Total payment: *${f(total)}*\n📈 Total interest: *${f(total - P)}*`
        }, { quoted: message });
    }
};
