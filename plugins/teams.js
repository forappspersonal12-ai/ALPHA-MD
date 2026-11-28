export default {
    command: 'teams',
    aliases: ['maketeams', 'randteams'],
    category: 'fun',
    description: 'Randomly split names into teams',
    usage: '.teams <number of teams> <names...>   e.g. .teams 2 Ali, Sara, Bilal, Hina',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const n = parseInt(args[0], 10);
        const body = args.slice(1).join(' ');
        const names = (body.includes(',') ? body.split(',') : body.split(/\s+/)).map(s => s.trim()).filter(Boolean);
        if (!n || n < 2 || n > 10 || names.length < n) {
            return sock.sendMessage(chatId, { text: '👥 Usage: .teams <2-10> <names>\nExample: .teams 2 Ali, Sara, Bilal, Hina' }, { quoted: message });
        }
        for (let i = names.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [names[i], names[j]] = [names[j], names[i]];
        }
        const teams = Array.from({ length: n }, () => []);
        names.forEach((nm, i) => teams[i % n].push(nm));
        const icons = ['🔴', '🔵', '🟢', '🟡', '🟣', '🟠', '⚫', '⚪', '🟤', '🔶'];
        await sock.sendMessage(chatId, {
            text: `🎲 *Random Teams*\n\n` + teams.map((t, i) => `${icons[i]} *Team ${i + 1}*\n${t.map(x => `  • ${x}`).join('\n')}`).join('\n\n')
        }, { quoted: message });
    }
};
