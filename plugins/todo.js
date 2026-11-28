// ✅ Personal to-do list — per user, saved on disk
import fs from 'fs';
import path from 'path';

const FILE = path.join('./data', 'todo.json');
let db = {};
try { if (fs.existsSync(FILE)) db = JSON.parse(fs.readFileSync(FILE, 'utf8')) || {}; } catch { db = {}; }
let timer;
const save = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
        try { fs.mkdirSync('./data', { recursive: true }); fs.writeFileSync(FILE, JSON.stringify(db)); } catch { }
    }, 300);
};
const num = (j) => String(j || '').split(':')[0].split('@')[0];

const render = (list) => list.length
    ? list.map((t, i) => `${t.done ? '✅' : '⬜'} *${i + 1}.* ${t.done ? `~${t.text}~` : t.text}`).join('\n')
    : '_Your list is empty._';

export default {
    command: 'todo',
    aliases: ['tasks', 'mytodo'],
    category: 'utility',
    description: 'Personal to-do list',
    usage: '.todo add <task> | .todo | .todo done <n> | .todo del <n> | .todo clear',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const me = message.key.fromMe ? num(sock.user?.id) : num(context.senderId);
        const list = (db[me] ||= []);
        const sub = (args[0] || 'list').toLowerCase();
        const rest = args.slice(1).join(' ').trim();
        const reply = (text) => sock.sendMessage(chatId, { text }, { quoted: message });
        const idx = parseInt(args[1], 10) - 1;

        if (sub === 'add') {
            if (!rest) return reply('Usage: .todo add <task>');
            if (list.length >= 50) return reply('❌ List is full (50 max). Remove some tasks first.');
            list.push({ text: rest.slice(0, 200), done: false });
            save();
            return reply(`➕ Added!\n\n📝 *Your To-Do*\n${render(list)}`);
        }
        if (sub === 'done' || sub === 'del' || sub === 'remove') {
            if (!list[idx]) return reply(`❌ No task #${args[1] || '?'}.\n\n${render(list)}`);
            if (sub === 'done') list[idx].done = !list[idx].done;
            else list.splice(idx, 1);
            save();
            return reply(`📝 *Your To-Do*\n${render(list)}`);
        }
        if (sub === 'clear') {
            db[me] = [];
            save();
            return reply('🧹 To-do list cleared.');
        }
        return reply(`📝 *Your To-Do*\n${render(list)}\n\n_.todo add <task> • done <n> • del <n> • clear_`);
    }
};
