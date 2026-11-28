import { phoneOf, numOf } from './_groupUtil.js';

export default {
    command: 'vcf',
    aliases: ['exportcontacts', 'savecontacts'],
    category: 'admin',
    groupOnly: true,
    adminOnly: true,
    description: 'Export all group members as a contacts (.vcf) file',
    usage: '.vcf',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        try {
            const meta = await sock.groupMetadata(chatId);
            const contacts = sock.store?.contacts || {};
            let count = 0;
            const cards = [];
            for (const p of meta.participants) {
                const n = phoneOf(p);
                if (!n || n === numOf(sock.user?.id)) continue;
                const c = contacts[`${n}@s.whatsapp.net`] || contacts[p.id] || {};
                const name = String(c.name || c.notify || `${meta.subject} ${++count}`).replace(/[\r\n;,]/g, ' ');
                cards.push(`BEGIN:VCARD\nVERSION:3.0\nFN:${name}\nTEL;type=CELL;waid=${n}:+${n}\nEND:VCARD`);
            }
            if (!cards.length) return sock.sendMessage(chatId, { text: '❌ No visible phone numbers in this group.' }, { quoted: message });
            const safe = meta.subject.replace(/[^\w\- ]+/g, '').trim().slice(0, 40) || 'group';
            await sock.sendMessage(chatId, {
                document: Buffer.from(cards.join('\n'), 'utf8'),
                mimetype: 'text/vcard',
                fileName: `${safe}.vcf`,
                caption: `📇 *${cards.length} contacts* exported from ${meta.subject}\n_Open the file to import them to your phone._`
            }, { quoted: message });
        }
        catch (e) {
            await sock.sendMessage(chatId, { text: '❌ Could not export contacts.' }, { quoted: message });
        }
    }
};
