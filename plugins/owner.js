export default {
    command: 'owner',
    aliases: ['creator'],
    category: 'info',
    description: 'Get the contact of the bot owner',
    usage: '.owner',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const config = context.config;
        try {
            const numbers = (config.ownerNumbers && config.ownerNumbers.length ? config.ownerNumbers : [config.ownerNumber])
                .map(n => String(n || '').replace(/\D/g, ''))
                .filter(Boolean);
            if (!numbers.length) throw new Error('Owner number not configured');
            const name = config.botOwner || 'Owner';
            // waid + full international number => WhatsApp shows "Message" instead of "Invite"
            const contacts = numbers.slice(0, 1).map(num => ({
                vcard: [
                    'BEGIN:VCARD',
                    'VERSION:3.0',
                    `FN:${name}`,
                    `ORG:${name};`,
                    `TEL;type=CELL;type=VOICE;waid=${num}:+${num}`,
                    'END:VCARD'
                ].join('\n')
            }));
            await sock.sendMessage(chatId, {
                contacts: { displayName: name, contacts },
            }, { quoted: message });
        }
        catch (error) {
            console.error('Owner Command Error:', error);
            await sock.sendMessage(chatId, {
                text: '❌ Failed to fetch owner contact.'
            }, { quoted: message });
        }
    }
};
