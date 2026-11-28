import axios from 'axios';

const CHANNEL_INFO = {
    forwardingScore: 1,
    isForwarded: true,
    };

const PAIRING_SERVERS = [
    'https://mega-pairing.onrender.com/pair',
    'https://alone-king-pair.onrender.com/pair',
    'https://mods-pairing.onrender.com/code'
];

async function tryPairingServers(number) {
    for (const url of PAIRING_SERVERS) {
        try {
            const res = await axios.get(`${url}?number=${number}`, { timeout: 55000 });
            if (res.data && (res.data.code || res.data.data)) {
                const code = res.data.code || res.data.data;
                if (!String(code).includes('Unavailable') && !String(code).includes('Error')) {
                    return code;
                }
            }
        } catch (_) {
        }
    }
    return null;
}

export default {
    command: 'pair',
    aliases: ['paircode', 'session', 'getsession', 'sessionid'],
    category: 'general',
    description: 'Get session id for ALPHA MD Bot',
    usage: '.pair 923001234567',
    async handler(sock, message, args, context) {
        const { chatId } = context;

        const query = args.join('').trim();
        if (!query) {
            return await sock.sendMessage(chatId, {
                text: `📱 *نمبر بھیجو!*\nExample: *.pair 923001234567*`,
                contextInfo: CHANNEL_INFO
            }, { quoted: message });
        }

        const number = query.replace(/[^0-9]/g, '');
        if (number.length < 10 || number.length > 15) {
            return await sock.sendMessage(chatId, {
                text: `❌ *غلط نمبر فارمیٹ!*\nCountry code ke saath likhein, bina + ya space ke.\n\nExample: *923001234567*`,
                contextInfo: CHANNEL_INFO
            }, { quoted: message });
        }

        const waitMsg = await sock.sendMessage(chatId, {
            text: `⚡ *Code aa raha hai... thoda wait karo!*`,
            contextInfo: CHANNEL_INFO
        }, { quoted: message });

        try {
            const pairingCode = await tryPairingServers(number);

            if (pairingCode) {
                const successText =
                    `✅ *ALPHA MD PAIRING CODE*\n\n` +
                    `🔑 Code: *${pairingCode}*\n\n` +
                    `*Kaise use karein:*\n` +
                    `1️⃣ WhatsApp Settings kholein\n` +
                    `2️⃣ "Linked Devices" par tap karein\n` +
                    `3️⃣ "Link a Device" par tap karein\n` +
                    `4️⃣ "Link with phone number instead" chunein\n` +
                    `5️⃣ Upar wala code enter karein\n\n` +
                    `_Agar already connected ho to pehle disconnect karein phir dobara try karein._`;

                await sock.sendMessage(chatId, {
                    text: successText,
                    contextInfo: CHANNEL_INFO
                }, { quoted: message });
            } else {
                throw new Error('All servers failed');
            }
        } catch (error) {
            let errorMsg = `❌ *Pairing Fail!*\n`;
            if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
                errorMsg += `⏳ Server busy hai. 1-2 minute baad dobara try karo.`;
            } else if (error.response?.status === 400) {
                errorMsg += `📵 Number format galat hai. Country code ke saath try karo.`;
            } else {
                errorMsg += `🔧 Sabhi servers abhi off hain. Thodi der baad try karo.`;
            }
            await sock.sendMessage(chatId, {
                text: errorMsg,
                contextInfo: CHANNEL_INFO
            }, { quoted: message });
        }
    }
};
