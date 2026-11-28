// 🔥 Anti Status Mention Plugin
// Jab koi group mein status mention kare — delete/warn/kick

import fs from 'fs';
import path from 'path';

const DATA_FILE = path.join(process.cwd(), 'data', 'antiStatusMention.json');

function loadData() {
    try { return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); }
    catch { return {}; }
}
function saveData(d) {
    try { fs.writeFileSync(DATA_FILE, JSON.stringify(d, null, 2)); } catch {}
}

// Check if message mentions someone's status
function hasStatusMention(message) {
    const ctx = message.message?.extendedTextMessage?.contextInfo;
    if (!ctx) return false;
    // Status mention: remoteJid is status@broadcast or participant is from status
    return ctx.remoteJid === 'status@broadcast' ||
           ctx.stanzaId?.startsWith('3A') ||
           (ctx.quotedMessage && ctx.remoteJid === 'status@broadcast');
}

export default {
    command: 'antistatusmention',
    aliases: ['asm', 'antistatus'],
    category: 'group',
    description: 'Status mention pe action lo — delete/warn/kick',
    usage: '.antistatusmention <on|off|delete|warn|kick>',
    adminOnly: true,
    groupOnly: true,

    handler: async (sock, message, args, ctx) => {
        const chatId = message.key.remoteJid;
        const sender = message.key.participant || message.key.remoteJid;
        const mode = args[0]?.toLowerCase();

        const data = loadData();
        if (!data[chatId]) data[chatId] = { enabled: false, mode: 'warn', warns: {} };

        const reply = async (text) => sock.sendMessage(chatId, { text }, { quoted: message });

        if (!mode || mode === 'on') {
            data[chatId].enabled = true;
            saveData(data);
            return reply(
                `🔥 *Anti Status Mention ON*\n\n` +
                `Mode: *${data[chatId].mode}*\n\n` +
                `3 Action Modes:\n` +
                `• *.asm delete* → Status mention delete + warning\n` +
                `• *.asm warn* → 3 warning phir kick\n` +
                `• *.asm kick* → 1 baar = seedha remove\n\n` +
                `_Ab jo bhi status mention karega, bot sambhal lega_ 🤖`
            );
        }

        if (mode === 'off') {
            data[chatId].enabled = false;
            saveData(data);
            return reply('❌ *Anti Status Mention OFF kar diya.*');
        }

        if (['delete', 'warn', 'kick'].includes(mode)) {
            data[chatId].mode = mode;
            data[chatId].enabled = true;
            saveData(data);
            const desc = {
                delete: 'Status mention delete hoga + user ko warning milegi ⚠️',
                warn:   '3 warnings milenge. 4th baar status mention kiya to direct Kick 🔨',
                kick:   '1 baar status mention = Direct Remove. No warning, No mercy 💀'
            };
            return reply(
                `✅ *Anti Status Mention: ${mode.toUpperCase()}*\n\n` +
                `📋 ${desc[mode]}\n\n` +
                `_Group Admin bano → .asm on likho → .asm ${mode} set karo_\n\n` +
                `Bas! Bot khud sambhal lega 🤖`
            );
        }

        if (mode === 'status') {
            const g = data[chatId];
            return reply(
                `📊 *Anti Status Mention Status*\n\n` +
                `• Status: ${g?.enabled ? '✅ ON' : '❌ OFF'}\n` +
                `• Mode: ${g?.mode || 'warn'}\n` +
                `• Total Warns: ${Object.values(g?.warns || {}).reduce((a, b) => a + b, 0)}`
            );
        }

        return reply(
            `❓ *Anti Status Mention*\n\n` +
            `Usage:\n` +
            `• *.asm on* — Enable karo\n` +
            `• *.asm off* — Disable karo\n` +
            `• *.asm delete* — Delete mode\n` +
            `• *.asm warn* — Warn mode (3x then kick)\n` +
            `• *.asm kick* — Instant kick mode\n` +
            `• *.asm status* — Current settings`
        );
    }
};

// ── Background handler — called from messageHandler ──────────────────────────
export async function handleStatusMention(sock, message) {
    try {
        const chatId = message.key.remoteJid;
        if (!chatId?.endsWith('@g.us')) return;
        if (!hasStatusMention(message)) return;

        const data = loadData();
        const g = data[chatId];
        if (!g?.enabled) return;

        const sender = message.key.participant || message.key.remoteJid;
        const senderNum = sender.split('@')[0];
        const mode = g.mode || 'warn';

        // Delete the message
        try {
            await sock.sendMessage(chatId, {
                delete: { remoteJid: chatId, fromMe: false, id: message.key.id, participant: sender }
            });
        } catch {}

        if (mode === 'delete') {
            await sock.sendMessage(chatId, {
                text: `⚠️ @${senderNum} bhai yahan status mention allow nahi hai!\n_Message delete kar diya gaya._`,
                mentions: [sender]
            });
        }

        else if (mode === 'warn') {
            if (!g.warns) g.warns = {};
            g.warns[sender] = (g.warns[sender] || 0) + 1;
            const count = g.warns[sender];
            saveData(data);

            if (count >= 3) {
                g.warns[sender] = 0;
                saveData(data);
                try { await sock.groupParticipantsUpdate(chatId, [sender], 'remove'); } catch {}
                await sock.sendMessage(chatId, {
                    text: `🔨 @${senderNum} ko kick kar diya gaya! 3 warnings ke baad.\n_Status mention = band._`,
                    mentions: [sender]
                });
            } else {
                await sock.sendMessage(chatId, {
                    text: `⚠️ *Warning ${count}/3* — @${senderNum}\n\nStatus mention mat karo!\n_${3 - count} warning bacha hai, phir kick hoga._`,
                    mentions: [sender]
                });
            }
        }

        else if (mode === 'kick') {
            try { await sock.groupParticipantsUpdate(chatId, [sender], 'remove'); } catch {}
            await sock.sendMessage(chatId, {
                text: `💀 @${senderNum} ko seedha remove kar diya!\n_1 baar status mention = Direct Remove. No warning, No mercy._`,
                mentions: [sender]
            });
        }

    } catch {}
}
