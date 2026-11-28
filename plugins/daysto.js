export default {
    command: 'daysto',
    aliases: ['daysleft', 'datediff'],
    category: 'tools',
    description: 'Days left until (or since) a date',
    usage: '.daysto 2026-12-25 [label]   or   .daysto 25-12-2026',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const tz = context.config?.timeZone || 'Asia/Karachi';
        const raw = args[0] || '';
        let m = raw.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
        let y, mo, d;
        if (m) [y, mo, d] = [+m[1], +m[2], +m[3]];
        else if ((m = raw.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/))) [d, mo, y] = [+m[1], +m[2], +m[3]];
        if (!y || mo < 1 || mo > 12 || d < 1 || d > 31) {
            return sock.sendMessage(chatId, { text: '⏳ Usage: .daysto <YYYY-MM-DD> [label]\nExample: .daysto 2026-12-25 Winter break' }, { quoted: message });
        }
        const [ty, tm, td] = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' })
            .format(new Date()).split('-').map(Number);
        const diff = Math.round((Date.UTC(y, mo - 1, d) - Date.UTC(ty, tm - 1, td)) / 86400000);
        const label = args.slice(1).join(' ') || raw;
        const abs = Math.abs(diff);
        const weeks = Math.floor(abs / 7), rem = abs % 7;
        const text = diff === 0 ? `🎉 *${label}* is *TODAY*!`
            : diff > 0 ? `⏳ *${label}*\n\n📆 *${diff} day${diff > 1 ? 's' : ''}* left\n(${weeks} weeks ${rem} days)`
                : `⌛ *${label}*\n\n📆 *${abs} day${abs > 1 ? 's' : ''}* ago\n(${weeks} weeks ${rem} days)`;
        await sock.sendMessage(chatId, { text }, { quoted: message });
    }
};
