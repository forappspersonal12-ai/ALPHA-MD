// 🎂 Group birthday board — saved per group
import fs from 'fs';
import path from 'path';

const FILE = path.join('./data', 'bday.json');
let db = {};
try { if (fs.existsSync(FILE)) db = JSON.parse(fs.readFileSync(FILE, 'utf8')) || {}; } catch { db = {}; }
let timer;
const save = () => {
    clearTimeout(timer);
    timer = setTimeout(() => { try { fs.mkdirSync('./data', { recursive: true }); fs.writeFileSync(FILE, JSON.stringify(db)); } catch { } }, 300);
};
const num = (j) => String(j || '').split(':')[0].split('@')[0];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function daysUntil(d, m, tz) {
    const [ty, tm, td] = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' })
        .format(new Date()).split('-').map(Number);
    let t = Date.UTC(ty, m - 1, d);
    const now = Date.UTC(ty, tm - 1, td);
    if (t < now) t = Date.UTC(ty + 1, m - 1, d);
    return Math.round((t - now) / 86400000);
}

export default {
    command: 'bday',
    aliases: ['birthday', 'birthdays'],
    category: 'group',
    groupOnly: true,
    description: 'Group birthday board',
    usage: '.bday set 25-12 | .bday | .bday del',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const tz = context.config?.timeZone || 'Asia/Karachi';
        const me = message.key.fromMe ? num(sock.user?.id) : num(context.senderId);
        const g = (db[chatId] ||= {});
        const reply = (text, extra = {}) => sock.sendMessage(chatId, { text, ...extra }, { quoted: message });
        const sub = (args[0] || 'list').toLowerCase();

        if (sub === 'set' || sub === 'add') {
            const m = String(args[1] || '').match(/^(\d{1,2})[-/.](\d{1,2})$/);
            const d = m ? +m[1] : 0, mo = m ? +m[2] : 0;
            if (!m || mo < 1 || mo > 12 || d < 1 || d > new Date(2024, mo, 0).getDate()) {
                return reply('🎂 Usage: .bday set <day-month>\nExample: .bday set 25-12');
            }
            g[me] = { d, m: mo };
            save();
            return reply(`🎂 Saved! Your birthday: *${d} ${MONTHS[mo - 1]}*\n\n_In ${daysUntil(d, mo, tz)} days._`);
        }
        if (sub === 'del' || sub === 'remove') {
            delete g[me];
            save();
            return reply('🗑️ Your birthday was removed.');
        }
        const rows = Object.entries(g)
            .map(([n, v]) => ({ n, ...v, left: daysUntil(v.d, v.m, tz) }))
            .sort((a, b) => a.left - b.left);
        if (!rows.length) return reply('🎂 No birthdays saved yet.\nAdd yours: *.bday set 25-12*');
        const today = rows.filter(r => r.left === 0);
        const list = rows.slice(0, 8).map(r => `${r.left === 0 ? '🎉' : '🎈'} @${r.n} — ${r.d} ${MONTHS[r.m - 1]} ${r.left === 0 ? '*(TODAY!)*' : `_(in ${r.left}d)_`}`).join('\n');
        await reply(`🎂 *Upcoming Birthdays*\n\n${list}${today.length ? '\n\n🥳 Happy Birthday to today\'s stars!' : ''}\n\n_.bday set 25-12 to add yours_`,
            { mentions: rows.slice(0, 8).map(r => `${r.n}@s.whatsapp.net`) });
    }
};
