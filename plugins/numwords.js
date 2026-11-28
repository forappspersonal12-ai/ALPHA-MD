const ones = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen',
    'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

const below100 = (n) => n < 20 ? ones[n] : tens[Math.floor(n / 10)] + (n % 10 ? '-' + ones[n % 10] : '');
const below1000 = (n) => n >= 100 ? `${ones[Math.floor(n / 100)]} hundred${n % 100 ? ' ' + below100(n % 100) : ''}` : below100(n);

function international(n) {
    if (n === 0) return 'zero';
    const units = ['', 'thousand', 'million', 'billion', 'trillion', 'quadrillion'];
    const out = [];
    let i = 0;
    while (n > 0) {
        const chunk = n % 1000;
        if (chunk) out.unshift(below1000(chunk) + (units[i] ? ' ' + units[i] : ''));
        n = Math.floor(n / 1000);
        i++;
    }
    return out.join(' ');
}

// South-Asian system: thousand, lakh, crore, arab, kharab
function southAsian(n) {
    if (n === 0) return 'zero';
    const parts = [];
    const kharab = Math.floor(n / 1e11); n %= 1e11;
    const arab = Math.floor(n / 1e9); n %= 1e9;
    const crore = Math.floor(n / 1e7); n %= 1e7;
    const lakh = Math.floor(n / 1e5); n %= 1e5;
    const thousand = Math.floor(n / 1e3); n %= 1e3;
    if (kharab) parts.push(`${below1000(kharab)} kharab`);
    if (arab) parts.push(`${below100(arab)} arab`);
    if (crore) parts.push(`${below100(crore)} crore`);
    if (lakh) parts.push(`${below100(lakh)} lakh`);
    if (thousand) parts.push(`${below100(thousand)} thousand`);
    if (n) parts.push(below1000(n));
    return parts.join(' ');
}

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export default {
    command: 'numwords',
    aliases: ['numtoword', 'inwords', 'amountwords'],
    category: 'tools',
    description: 'Write a number in words (lakh/crore + international)',
    usage: '.numwords 1250000',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const n = Math.floor(Number(String(args[0] || '').replace(/,/g, '')));
        if (!Number.isFinite(n) || n < 0 || n > 999999999999999) {
            return sock.sendMessage(chatId, { text: '🔢 Usage: .numwords <number>\nExample: .numwords 1250000' }, { quoted: message });
        }
        await sock.sendMessage(chatId, {
            text: `🔢 *${n.toLocaleString('en-US')}*\n\n🇵🇰 *Lakh/Crore:*\n${cap(southAsian(n))} only\n\n🌍 *International:*\n${cap(international(n))} only`
        }, { quoted: message });
    }
};
