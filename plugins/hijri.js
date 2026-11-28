// 🌙 Hijri ↔ Gregorian date (offline, built-in Intl)
const parts = (date, locale, opts) => Object.fromEntries(
    new Intl.DateTimeFormat(locale, opts).formatToParts(date).map(p => [p.type, p.value]));

export default {
    command: 'hijri',
    aliases: ['islamicdate', 'hijridate'],
    category: 'info',
    description: 'Today\'s Islamic (Hijri) date, or convert a date',
    usage: '.hijri  |  .hijri 2026-12-25',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const tz = context.config?.timeZone || 'Asia/Karachi';
        let date = new Date();
        if (args[0]) {
            date = new Date(`${args[0]}T12:00:00Z`);
            if (isNaN(date)) return sock.sendMessage(chatId, { text: '❌ Use format YYYY-MM-DD, e.g. .hijri 2026-12-25' }, { quoted: message });
        }
        try {
            const h = parts(date, 'en-u-ca-islamic-umalqura', { timeZone: args[0] ? 'UTC' : tz, day: 'numeric', month: 'long', year: 'numeric' });
            const g = new Intl.DateTimeFormat('en-GB', { timeZone: args[0] ? 'UTC' : tz, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(date);
            await sock.sendMessage(chatId, {
                text: `🌙 *Hijri Date*\n\n📅 ${h.day} ${h.month} ${String(h.year).replace(/\D.*/, '')} AH\n🗓️ ${g}\n\n_Umm al-Qura calendar — moon sighting in Pakistan can differ by ±1 day._`
            }, { quoted: message });
        }
        catch {
            await sock.sendMessage(chatId, { text: '❌ Hijri calendar not supported on this server.' }, { quoted: message });
        }
    }
};
