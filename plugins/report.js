// 🚨 Report Number Command
import config from '../config.js';
import fs from 'fs';
import path from 'path';

const REPORTS_FILE = path.join(process.cwd(), 'data', 'number_reports.json');
function loadReports() { try { return JSON.parse(fs.readFileSync(REPORTS_FILE, 'utf8')); } catch { return []; } }
function saveReports(r) { try { fs.writeFileSync(REPORTS_FILE, JSON.stringify(r, null, 2)); } catch {} }

export default {
    command: 'report',
    aliases: ['reportnum', 'reportuser'],
    category: 'utility',
    description: 'Kisi number ya user ko report karo',
    usage: '.report @user [reason]',

    handler: async (sock, message, args, ctx) => {
        const chatId = message.key.remoteJid;
        const sender = message.key.participant || message.key.remoteJid;
        const senderNum = sender.split('@')[0];

        // Get mentioned user or quoted message sender
        const mentioned = message.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0]
            || message.message?.extendedTextMessage?.contextInfo?.participant;
        const quotedSender = message.message?.extendedTextMessage?.contextInfo?.participant;
        const target = mentioned || quotedSender;

        const reason = args.filter(a => !a.startsWith('@')).join(' ') || 'Spam / Harassment';

        if (!target && !args[0]) {
            return sock.sendMessage(chatId, {
                text:
                    `🚨 *Report System*\n\n` +
                    `Usage:\n` +
                    `• *.report @user reason* — Mention karke report karo\n` +
                    `• *.report +923001234567 reason* — Number se report karo\n` +
                    `• Reply karke *.report reason* — Quoted user ko report\n\n` +
                    `_Report owner ko bheji jayegi_`
            }, { quoted: message });
        }

        const targetNum = target ? target.split('@')[0] : args[0].replace(/\D/g, '');
        const targetJid = target || `${targetNum}@s.whatsapp.net`;

        const reports = loadReports();
        // Check duplicate reports
        const alreadyReported = reports.filter(r => r.targetNum === targetNum && r.reportedBy === senderNum);
        if (alreadyReported.length > 0 && Date.now() - new Date(alreadyReported[alreadyReported.length-1].timestamp).getTime() < 60*60*1000) {
            return sock.sendMessage(chatId, {
                text: `⏳ Aapne 1 ghante mein already yeh number report kiya hai. Baad mein try karein.`
            }, { quoted: message });
        }

        reports.push({
            targetNum,
            targetJid,
            reason,
            reportedBy: senderNum,
            chatId,
            timestamp: new Date().toISOString()
        });
        saveReports(reports);

        // Count reports for this number
        const totalReports = reports.filter(r => r.targetNum === targetNum).length;

        // Notify owner
        try {
            const ownerNums = config.ownerNumbers || [];
            for (const num of ownerNums) {
                const ownerJid = `${num.replace(/\D/g, '')}@s.whatsapp.net`;
                await sock.sendMessage(ownerJid, {
                    text:
                        `🚨 *New Number Report (#${totalReports})*\n\n` +
                        `👤 Target: +${targetNum}\n` +
                        `📝 Reason: ${reason}\n` +
                        `👤 Reported by: +${senderNum}\n` +
                        `💬 Chat: ${chatId}\n` +
                        `⏰ ${new Date().toLocaleString('en-PK', { timeZone: 'Asia/Karachi' })}`
                });
            }
        } catch {}

        await sock.sendMessage(chatId, {
            text:
                `✅ *Report Submit Ho Gaya!*\n\n` +
                `👤 Number: +${targetNum}\n` +
                `📝 Reason: ${reason}\n` +
                `📊 Total Reports: ${totalReports}\n\n` +
                `🔔 Owner ko notify kar diya.\n` +
                `_Shukriya report karne ka!_`
        }, { quoted: message });
    }
};
