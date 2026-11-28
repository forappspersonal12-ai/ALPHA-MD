export default {
    command: 'cal',
    aliases: ['calendar', 'month'],
    category: 'tools',
    description: 'Show a month calendar',
    usage: '.cal  |  .cal 12 2026',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const tz = context.config?.timeZone || 'Asia/Karachi';
        const [ty, tm, td] = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' })
            .format(new Date()).split('-').map(Number);
        const month = args[0] ? parseInt(args[0], 10) : tm;
        const year = args[1] ? parseInt(args[1], 10) : ty;
        if (!(month >= 1 && month <= 12) || !(year >= 1900 && year <= 2200)) {
            return sock.sendMessage(chatId, { text: '📅 Usage: .cal [month 1-12] [year]\nExample: .cal 12 2026' }, { quoted: message });
        }
        const first = new Date(Date.UTC(year, month - 1, 1));
        const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
        const offset = (first.getUTCDay() + 6) % 7; // Monday first
        const title = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'long', year: 'numeric' }).format(first);
        let out = `${title.padStart(Math.floor((21 + title.length) / 2))}\n`;
        out += ' Mo Tu We Th Fr Sa Su\n';
        let line = '   '.repeat(offset);
        for (let d = 1; d <= days; d++) {
            const isToday = d === td && month === tm && year === ty;
            line += (isToday ? '*' : ' ') + String(d).padStart(2);
            if ((offset + d) % 7 === 0) { out += line.trimEnd() + '\n'; line = ''; }
        }
        if (line) out += line.trimEnd() + '\n';
        await sock.sendMessage(chatId, { text: '📅 ```' + out.trimEnd() + '```' + (month === tm && year === ty ? '\n_* = today_' : '') }, { quoted: message });
    }
};
