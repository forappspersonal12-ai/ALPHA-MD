import config from '../config.js';
import commandHandler from '../lib/commandHandler.js';
import fs from 'fs';
import path from 'path';

function formatTime() {
    return new Date().toLocaleTimeString('en-US', {
        hour: '2-digit', minute: '2-digit', hour12: false,
        timeZone: config.timeZone || 'Asia/Karachi'
    });
}

function buildMenu() {
    const prefix = config.prefix;
    const categories = [...commandHandler.categories.entries()]
        .map(([category, commands]) => [category, [...new Set(commands)].sort((a, b) => a.localeCompare(b))])
        .filter(([, commands]) => commands.length);

    let text = `╭━━━〔 𓆩⚡ *${config.botName}* ⚡𓆪 〕━━━╮\n`;
    text += `┃ 👑 *Owner:* ${config.botOwner}\n`;
    text += `┃ ⚡ *Prefix:* ${config.prefixes.join('  ')}\n`;
    text += `┃ 💎 *Version:* ${config.version}\n`;
    text += `┃ 📦 *Commands:* ${commandHandler.commands.size}\n`;
    text += `┃ ⏰ *Time:* ${formatTime()}\n`;
    text += `╰━━━━━━━━━━━━━━━━━━━━━━━━╯\n\n`;
    text += `╭━━━〔 🖤 *COMMAND CENTER* 🖤 〕━━━╮\n`;

    for (const [category, commands] of categories) {
        text += `┃\n┃ ╭─〔 ✦ *${category.toUpperCase()}* ✦ 〕\n`;
        for (const command of commands) text += `┃ │ ⚡ ${prefix}${command}\n`;
        text += `┃ ╰──────────────────\n`;
    }
    text += `╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯\n`;
    text += `\n╭━━〔 📢 *OFFICIAL CHANNEL* 〕━━╮\n`;
    text += `┃ ${config.channelLink}\n`;
    text += `╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯\n`;
    text += `\n_𓆩⚡ Powered by ${config.author} ⚡𓆪_`;
    return text;
}

export default {
    command: 'menu',
    aliases: ['help', 'commands', 'h', 'list'],
    category: 'general',
    description: 'Show the complete command menu',
    usage: '.menu [command]',
    async handler(sock, message, args, context) {
        const { chatId, channelInfo } = context;
        const searchTerm = args?.[0]?.toLowerCase();
        const imagePath = path.join(process.cwd(), 'assets', 'thumb.png');

        if (searchTerm) {
            let cmd = commandHandler.commands.get(searchTerm);
            if (!cmd && commandHandler.aliases.has(searchTerm)) cmd = commandHandler.commands.get(commandHandler.aliases.get(searchTerm));
            if (!cmd) return sock.sendMessage(chatId, { text: `❌ Command "${args[0]}" not found.\n\nUse ${config.prefix}menu to see all commands.`, ...channelInfo }, { quoted: message });
            const text = `╭━━━━━━━━━━━━━━━━━━━━╮\n┃ 📌 *COMMAND INFO*\n╰━━━━━━━━━━━━━━━━━━━━╯\n\n` +
                `⚡ *Command:* ${config.prefix}${cmd.command}\n` +
                `📝 *Description:* ${cmd.description || 'No description'}\n` +
                `📖 *Usage:* ${cmd.usage || `${config.prefix}${cmd.command}`}\n` +
                `🏷️ *Category:* ${cmd.category || 'misc'}\n` +
                `🔖 *Aliases:* ${cmd.aliases?.length ? cmd.aliases.map(a => config.prefix + a).join(', ') : 'None'}`;
            if (fs.existsSync(imagePath)) return sock.sendMessage(chatId, { image: { url: imagePath }, caption: text, ...channelInfo }, { quoted: message });
            return sock.sendMessage(chatId, { text, ...channelInfo }, { quoted: message });
        }

        const text = buildMenu();
        if (fs.existsSync(imagePath)) return sock.sendMessage(chatId, { image: { url: imagePath }, caption: text, ...channelInfo }, { quoted: message });
        return sock.sendMessage(chatId, { text, ...channelInfo }, { quoted: message });
    }
};
