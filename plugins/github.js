import moment from 'moment-timezone';
import fs from 'fs';
import path from 'path';

export default {
    command: 'script',
    aliases: ['repo', 'sc'],
    category: 'info',
    description: 'Show ALPHA MD GitHub repository information (if configured)',
    usage: '.script',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const repository = String(process.env.GITHUB_REPOSITORY || '').trim();
        if (!repository || !/^[\w.-]+\/[\w.-]+$/.test(repository)) {
            return sock.sendMessage(chatId, {
                text: '✦ *ALPHA MD* ✦\n\nGitHub repository is not configured yet. Owner se repository URL add karwane ke liye contact karein:\nhttps://wa.me/923008891580'
            }, { quoted: message });
        }
        try {
            const res = await fetch(`https://api.github.com/repos/${repository}`);
            if (!res.ok) throw new Error('Error fetching repository data');
            const json = await res.json();
            let txt = `*✦ 𝐀𝐋𝐏𝐇𝐀 𝐌𝐃 ✦*\n\n`;
            txt += `✩  *Name* : ${json.name}\n`;
            txt += `✩  *Watchers* : ${json.watchers_count}\n`;
            txt += `✩  *Size* : ${(json.size / 1024).toFixed(2)} MB\n`;
            txt += `✩  *Last Updated* : ${moment(json.updated_at).format('DD/MM/YY - HH:mm:ss')}\n`;
            txt += `✩  *URL* : ${json.html_url}\n`;
            txt += `✩  *Forks* : ${json.forks_count}\n`;
            txt += `✩  *Stars* : ${json.stargazers_count}\n`;
            const imgPath = path.join(process.cwd(), 'assets/thumb.png');
            if (fs.existsSync(imgPath)) {
                const imgBuffer = fs.readFileSync(imgPath);
                await sock.sendMessage(chatId, { image: imgBuffer, caption: txt }, { quoted: message });
            } else {
                await sock.sendMessage(chatId, { text: txt }, { quoted: message });
            }
        } catch (error) {
            console.error('Error in ALPHA MD repo command:', error);
            await sock.sendMessage(chatId, { text: '❌ Could not fetch the configured GitHub repository.' }, { quoted: message });
        }
    }
};
