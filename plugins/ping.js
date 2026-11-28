import os from 'os';

export default {
    command: 'ping',
    aliases: ['speed', 'latency'],
    category: 'system',
    description: 'Check bot response speed',
    usage: '.ping',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const t0 = Date.now();
        const sent = await sock.sendMessage(chatId, { text: '🏓 Pinging...' }, { quoted: message });
        const latency = Date.now() - t0;

        const up = process.uptime();
        const d = Math.floor(up / 86400), h = Math.floor((up % 86400) / 3600), m = Math.floor((up % 3600) / 60);
        const mem = process.memoryUsage().rss / 1024 / 1024;
        const totalMem = os.totalmem() / 1024 / 1024;
        const text =
            `⚡ *Pong!*\n\n` +
            `📶 Latency: *${latency} ms*\n` +
            `⏱️ Uptime: *${d ? d + 'd ' : ''}${h}h ${m}m*\n` +
            `💾 RAM: *${mem.toFixed(0)} MB* / ${totalMem.toFixed(0)} MB`;
        try {
            // Edit the same message instead of sending a 2nd one (faster + cleaner)
            await sock.sendMessage(chatId, { text, edit: sent.key });
        }
        catch {
            await sock.sendMessage(chatId, { text }, { quoted: message });
        }
    }
};
