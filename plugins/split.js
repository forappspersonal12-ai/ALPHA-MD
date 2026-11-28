export default {
    command: 'split',
    aliases: ['splitbill', 'bill'],
    category: 'tools',
    description: 'Split a bill between friends (with optional tip)',
    usage: '.split <total> <people> [tip %]   e.g. .split 4500 5 10',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const total = parseFloat(String(args[0] || '').replace(/,/g, ''));
        const people = parseInt(args[1], 10);
        const tip = parseFloat(args[2]) || 0;
        if (!total || total <= 0 || !people || people < 1 || people > 500) {
            return sock.sendMessage(chatId, { text: '🧾 Usage: .split <total> <people> [tip %]\nExample: .split 4500 5 10' }, { quoted: message });
        }
        const tipAmt = total * tip / 100;
        const grand = total + tipAmt;
        const each = grand / people;
        const f = (x) => x.toLocaleString('en-US', { maximumFractionDigits: 2 });
        await sock.sendMessage(chatId, {
            text: `🧾 *Bill Split*\n\n💵 Bill: ${f(total)}${tip ? `\n🎁 Tip (${tip}%): ${f(tipAmt)}` : ''}\n💰 Total: *${f(grand)}*\n👥 People: ${people}\n\n✅ Each pays: *${f(each)}*`
        }, { quoted: message });
    }
};
