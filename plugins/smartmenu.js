import config from '../config.js';
import CommandHandler from '../lib/commandHandler.js';
import fs from 'fs';
import path from 'path';
import { buildV4AllCommandsMenu } from '../menu/V4_ALL_COMMANDS_MENU.js';

const categoryEmojis = {
    general:  '📱', owner:    '👑', admin:    '🛡️',
    group:    '👥', download: '📥', ai:       '🤖',
    search:   '🔍', apks:     '📲', info:     'ℹ️',
    fun:      '🎭', stalk:    '👀', games:    '🎮',
    images:   '🖼️', menu:     '📜', tools:    '🔨',
    stickers: '😀', quotes:   '💬', music:    '🎵',
    utility:  '📂'
};

const DEVELOPERS = [
    '👑 ✦ 𝐀𝐋𝐏𝐇𝐀 𝐌𝐃 ✦'
];

function getCatEmoji(cat) {
    return categoryEmojis[cat.toLowerCase()] || '📂';
}

function formatTime() {
    return new Date().toLocaleTimeString('en-US', {
        hour: '2-digit', minute: '2-digit', hour12: true,
        timeZone: config.timeZone || 'Asia/Karachi'
    });
}

function formatUptime() {
    const u = Math.floor(process.uptime());
    const h = Math.floor(u / 3600), m = Math.floor((u % 3600) / 60), s = u % 60;
    return `${h}h ${m}m ${s}s`;
}

export default {
    command: 'smenu',
    aliases: ['shelp', 'smart', 'help2', 'menu2'],
    category: 'general',
    description: 'Full menu with all categories',
    usage: '.smenu',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        try {
            const imagePath = path.join(process.cwd(), 'assets/thumb.png');
            const thumbnail = fs.existsSync(imagePath) ? fs.readFileSync(imagePath) : null;
            const categories = Array.from(CommandHandler.categories.keys());
            const totalCmds = CommandHandler.commands.size;

            const text = buildV4AllCommandsMenu({ CommandHandler, config, formatTime, formatUptime });

            const CH = {
                forwardingScore: 1, isForwarded: true,
                };

            const msgOpts = thumbnail
                ? { image: thumbnail, caption: text, contextInfo: CH }
                : { text, contextInfo: CH };

            await sock.sendMessage(chatId, msgOpts, { quoted: message });

        } catch (err) {
            await sock.sendMessage(chatId, {
                text: `❌ *Menu Error*\n${err.message}`
            }, { quoted: message });
        }
    }
};
