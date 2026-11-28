// 🚨 Report Channel Command
import config from '../config.js';
import fs from 'fs';
import path from 'path';

const REPORTS_FILE = path.join(process.cwd(), 'data', 'channel_reports.json');
function loadReports() { try { return JSON.parse(fs.readFileSync(REPORTS_FILE, 'utf8')); } catch { return []; } }
function saveReports(r) { try { fs.writeFileSync(REPORTS_FILE, JSON.stringify(r, null, 2)); } catch {} }

export default {
    command: 'reportch',
    aliases: ['reportchannel', 'chanreport'],
    category: 'utility',
    description: 'Kisi bure channel ko report karo aur ban karwao',
    usage: '.reportch <channel_link_or_id> [reason]',

    handler: async (sock, message, args, ctx) => {
        const chatId = message.key.remoteJid;
        const sender = message.key.participant || message.key.remoteJid;
        const senderNum = sender.split('@')[0];

        const input = args[0];
        const reason = args.slice(1).join(' ') || 'Spam/Inappropriate content';

        if (!input) {
            return sock.sendMessage(chatId, {
                text:
                    `🚨 *Channel Report System*\n\n` +
                    `Usage: *.reportch <channel_link_or_id> [reason]*\n\n` +
                    `Misaal:\n` +
                    `_.reportch https://whatsapp.com/channel/xxx Spam channel hai_\n\n` +
                    `Report hone ke baad:\n` +
                    `✅ Owner ko notify kiya jayega\n` +
                    `✅ Report log mein save hoga\n` +
                    `✅ Action liya jayega`
            }, { quoted: message });
        }

        // Extract channel ID
        const channelId = input.includes('whatsapp.com/channel/') 
            ? input.split('whatsapp.com/channel/')[1]?.split(/[?#]/)[0] 
            : input;

        const reports = loadReports();
        reports.push({
            channelId,
            channelLink: input,
            reason,
            reportedBy: senderNum,
            timestamp: new Date().toISOString()
        });
        saveReports(reports);

        // Notify owner
        try {
            const ownerNums = config.ownerNumbers || [];
            for (const num of ownerNums) {
                const ownerJid = `${num.replace(/\D/g, '')}@s.whatsapp.net`;
                await sock.sendMessage(ownerJid, {
                    text:
                        `🚨 *New Channel Report*\n\n` +
                        `📋 Channel: ${input}\n` +
                        `📝 Reason: ${reason}\n` +
                        `👤 Reported by: +${senderNum}\n` +
                        `⏰ Time: ${new Date().toLocaleString('en-PK', { timeZone: 'Asia/Karachi' })}`
                });
            }
        } catch {}

        await sock.sendMessage(chatId, {
            text:
                `✅ *Channel Report Submit Ho Gaya!*\n\n` +
                `📋 Channel ID: ${channelId}\n` +
                `📝 Reason: ${reason}\n\n` +
                `🔔 Owner ko notify kar diya gaya.\n` +
                `_Action liya jayega jald._`
        }, { quoted: message });
    }
};
