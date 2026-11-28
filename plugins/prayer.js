import axios from 'axios';

const cache = new Map();
const to12 = (t) => {
    const [h, m] = String(t).split(' ')[0].split(':').map(Number);
    return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
};

export default {
    command: 'prayer',
    aliases: ['namaz', 'salah', 'prayertimes'],
    category: 'info',
    description: 'Prayer (namaz) times for any city',
    usage: '.prayer <city>  |  .prayer Lahore  |  .prayer London, UK',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const raw = args.join(' ').trim() || 'Karachi';
        const [cityPart, countryPart] = raw.split(',').map(s => s.trim());
        const city = cityPart;
        const country = countryPart || 'Pakistan';
        const key = `${city}|${country}|${new Date().toDateString()}`.toLowerCase();
        try {
            let d = cache.get(key);
            if (!d) {
                const { data } = await axios.get('https://api.aladhan.com/v1/timingsByCity', {
                    params: { city, country, method: 1, school: 1 },
                    timeout: 10000
                });
                d = data?.data;
                if (!d?.timings) throw new Error('City not found');
                cache.set(key, d);
            }
            const t = d.timings;
            const hj = d.date?.hijri;
            const text =
                `🕌 *Prayer Times — ${city}*\n` +
                `📅 ${d.date?.readable || ''}${hj ? `  |  ${hj.day} ${hj.month?.en} ${hj.year} AH` : ''}\n\n` +
                `🌙 Fajr      *${to12(t.Fajr)}*\n` +
                `🌅 Sunrise  *${to12(t.Sunrise)}*\n` +
                `☀️ Dhuhr   *${to12(t.Dhuhr)}*\n` +
                `🌤️ Asr       *${to12(t.Asr)}*\n` +
                `🌇 Maghrib *${to12(t.Maghrib)}*\n` +
                `🌃 Isha      *${to12(t.Isha)}*`;
            await sock.sendMessage(chatId, { text }, { quoted: message });
        }
        catch (e) {
            await sock.sendMessage(chatId, {
                text: `❌ Couldn't get prayer times for *${city}, ${country}*.\nTry: .prayer Lahore  or  .prayer London, UK`
            }, { quoted: message });
        }
    }
};
