import { parsePhoneNumberFromString } from 'libphonenumber-js';
import { phoneOf } from './_groupUtil.js';

const flag = (cc) => cc && cc.length === 2 ? String.fromCodePoint(...[...cc.toUpperCase()].map(c => 127397 + c.charCodeAt(0))) : '🌐';

export default {
    command: 'codes',
    aliases: ['countrystats', 'countries'],
    category: 'group',
    groupOnly: true,
    description: 'Members of the group grouped by country code',
    usage: '.codes',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        try {
            const meta = await sock.groupMetadata(chatId);
            const map = new Map();
            let hidden = 0;
            for (const p of meta.participants) {
                const n = phoneOf(p);
                const parsed = n && parsePhoneNumberFromString('+' + n);
                if (!parsed) { hidden++; continue; }
                const k = parsed.countryCallingCode;
                const cur = map.get(k) || { n: 0, country: parsed.country };
                cur.n++;
                map.set(k, cur);
            }
            const lines = [...map.entries()].sort((a, b) => b[1].n - a[1].n).slice(0, 20)
                .map(([code, v]) => `${flag(v.country)} +${code}${v.country ? ` (${v.country})` : ''} — *${v.n}*`);
            await sock.sendMessage(chatId, {
                text: `🌍 *Countries — ${meta.subject}*\n\n${lines.join('\n') || '_No numbers visible_'}${hidden ? `\n\n🙈 ${hidden} hidden numbers` : ''}\n\n_Admins: .kickcode <code> to remove a code._`
            }, { quoted: message });
        }
        catch (e) {
            await sock.sendMessage(chatId, { text: '❌ Could not read group members.' }, { quoted: message });
        }
    }
};
