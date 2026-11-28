// 📿 Digital tasbih counter — per user, saved on disk
import fs from 'fs';
import path from 'path';

const FILE = path.join('./data', 'tasbih.json');
let db = {};
try { if (fs.existsSync(FILE)) db = JSON.parse(fs.readFileSync(FILE, 'utf8')) || {}; } catch { db = {}; }
let timer;
const save = () => {
    clearTimeout(timer);
    timer = setTimeout(() => { try { fs.mkdirSync('./data', { recursive: true }); fs.writeFileSync(FILE, JSON.stringify(db)); } catch { } }, 300);
};
const num = (j) => String(j || '').split(':')[0].split('@')[0];

export default {
    command: 'tasbih',
    aliases: ['zikr', 'counter'],
    category: 'utility',
    description: 'Digital tasbih counter',
    usage: '.tasbih  (+1) | .tasbih 33 (add 33) | .tasbih show | .tasbih reset',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const me = message.key.fromMe ? num(sock.user?.id) : num(context.senderId);
        const cur = db[me] || { count: 0, total: 0 };
        const a = (args[0] || '').toLowerCase();
        const reply = (t) => sock.sendMessage(chatId, { text: t }, { quoted: message });

        if (a === 'reset') {
            db[me] = { count: 0, total: cur.total };
            save();
            return reply('📿 Counter reset to *0*.');
        }
        if (a !== 'show') {
            const add = /^\d+$/.test(a) ? Math.min(parseInt(a, 10), 10000) : 1;
            cur.count += add;
            cur.total += add;
            db[me] = cur;
            save();
        }
        const c = cur.count;
        const target = c <= 33 ? 33 : c <= 99 ? 99 : c <= 100 ? 100 : Math.ceil(c / 100) * 100;
        const filled = Math.min(10, Math.floor((c % target || target) / target * 10));
        const bar = '🟢'.repeat(filled) + '⚪'.repeat(10 - filled);
        const done = [33, 99, 100].includes(c) ? `\n\n🎉 *MashaAllah! ${c} complete.*` : '';
        await reply(`📿 *Tasbih*\n\n🔢 Count: *${c}*\n${bar}  (${target})\n📊 Lifetime: ${cur.total}${done}`);
    }
};
