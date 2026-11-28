import { parsePhoneNumberFromString } from 'libphonenumber-js';
import { phoneOf, numOf } from './_groupUtil.js';

const wait = (ms) => new Promise(r => setTimeout(r, ms));

export default {
    command: 'kickcode',
    aliases: ['removecode', 'kickcountry'],
    category: 'admin',
    groupOnly: true,
    adminOnly: true,
    description: 'Remove members with a given country code (spam numbers)',
    usage: '.kickcode 1  (preview)  →  .kickcode 1 confirm  (remove)',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const code = String(args[0] || '').replace(/\D/g, '');
        const confirm = args.some(a => a.toLowerCase() === 'confirm');
        const reply = (t, extra = {}) => sock.sendMessage(chatId, { text: t, ...extra }, { quoted: message });
        if (!code) return reply('🚫 Usage: .kickcode <country code>\nExample: .kickcode 1   (preview list)\nThen: .kickcode 1 confirm');
        if (code === '92' && !confirm) { /* allowed but preview only */ }
        try {
            const meta = await sock.groupMetadata(chatId);
            const botNum = numOf(sock.user?.id);
            const targets = meta.participants.filter(p => {
                if (p.admin || numOf(p.id) === botNum) return false;
                const n = phoneOf(p);
                const parsed = n && parsePhoneNumberFromString('+' + n);
                return parsed && String(parsed.countryCallingCode) === code;
            });
            if (!targets.length) return reply(`✅ No removable members with +${code}.`);
            if (!confirm) {
                return reply(`⚠️ *${targets.length} member(s)* with *+${code}* would be removed (admins are safe).\n\nTo proceed send:\n*.kickcode ${code} confirm*`);
            }
            await reply(`⏳ Removing ${targets.length} member(s) with +${code}...`);
            let removed = 0;
            for (let i = 0; i < targets.length; i += 5) {
                const batch = targets.slice(i, i + 5).map(p => p.id);
                try { await sock.groupParticipantsUpdate(chatId, batch, 'remove'); removed += batch.length; }
                catch (e) { console.error('kickcode batch failed:', e?.message); }
                await wait(1500);
            }
            await reply(`✅ Done — removed *${removed}/${targets.length}* member(s) with +${code}.`);
        }
        catch (e) {
            await reply('❌ Failed. Make sure the bot is an admin.');
        }
    }
};
