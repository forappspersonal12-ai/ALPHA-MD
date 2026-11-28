// 🕐 World clock — works offline (uses built-in Intl)
const CITIES = {
    karachi: 'Asia/Karachi', lahore: 'Asia/Karachi', islamabad: 'Asia/Karachi', pakistan: 'Asia/Karachi',
    dubai: 'Asia/Dubai', abudhabi: 'Asia/Dubai', riyadh: 'Asia/Riyadh', makkah: 'Asia/Riyadh', mecca: 'Asia/Riyadh',
    madinah: 'Asia/Riyadh', jeddah: 'Asia/Riyadh', doha: 'Asia/Qatar', kuwait: 'Asia/Kuwait', muscat: 'Asia/Muscat',
    delhi: 'Asia/Kolkata', mumbai: 'Asia/Kolkata', india: 'Asia/Kolkata', dhaka: 'Asia/Dhaka', kabul: 'Asia/Kabul',
    tehran: 'Asia/Tehran', istanbul: 'Europe/Istanbul', cairo: 'Africa/Cairo', london: 'Europe/London', uk: 'Europe/London',
    paris: 'Europe/Paris', berlin: 'Europe/Berlin', moscow: 'Europe/Moscow', newyork: 'America/New_York', usa: 'America/New_York',
    losangeles: 'America/Los_Angeles', chicago: 'America/Chicago', toronto: 'America/Toronto', tokyo: 'Asia/Tokyo',
    beijing: 'Asia/Shanghai', china: 'Asia/Shanghai', singapore: 'Asia/Singapore', kualalumpur: 'Asia/Kuala_Lumpur',
    sydney: 'Australia/Sydney'
};
const DEFAULT_LIST = { karachi: 'Karachi', dubai: 'Dubai', london: 'London', newyork: 'New York', tokyo: 'Tokyo' };

function fmt(tz) {
    const now = new Date();
    const time = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true }).format(now);
    const date = new Intl.DateTimeFormat('en-GB', { timeZone: tz, weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).format(now);
    return { time, date };
}

export default {
    command: 'time',
    aliases: ['worldclock', 'clock'],
    category: 'tools',
    description: 'Current time in any city',
    usage: '.time  |  .time dubai  |  .time Europe/Paris',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const q = args.join(' ').trim();
        try {
            if (!q) {
                const lines = Object.entries(DEFAULT_LIST).map(([c, label]) => {
                    const { time, date } = fmt(CITIES[c]);
                    return `🕐 *${label}* — ${time}  _(${date})_`;
                });
                return sock.sendMessage(chatId, { text: `🌍 *World Clock*\n\n${lines.join('\n')}\n\n_Try .time <city>_` }, { quoted: message });
            }
            const tz = CITIES[q.toLowerCase().replace(/[\s_-]/g, '')] || q.replace(/\s+/g, '_');
            const { time, date } = fmt(tz); // throws RangeError on invalid zone
            await sock.sendMessage(chatId, { text: `🕐 *${q}*\n\n⏰ ${time}\n📅 ${date}\n🌐 ${tz}` }, { quoted: message });
        }
        catch {
            await sock.sendMessage(chatId, { text: '❌ Unknown city. Try: karachi, dubai, london, newyork — or a zone like Europe/Paris' }, { quoted: message });
        }
    }
};
