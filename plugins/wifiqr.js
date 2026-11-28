import QRCode from 'qrcode';

const esc = (s) => String(s).replace(/([\\;,:"])/g, '\\$1');

export default {
    command: 'wifiqr',
    aliases: ['wifi', 'qrwifi'],
    category: 'tools',
    description: 'Make a QR code guests can scan to join your WiFi',
    usage: '.wifiqr <name> | <password>   e.g. .wifiqr Home WiFi | pass12345',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const [ssid, pass] = args.join(' ').split('|').map(s => s?.trim());
        if (!ssid) {
            return sock.sendMessage(chatId, { text: '📶 Usage: .wifiqr <WiFi name> | <password>\nOpen network: .wifiqr <name>' }, { quoted: message });
        }
        try {
            const payload = pass ? `WIFI:T:WPA;S:${esc(ssid)};P:${esc(pass)};;` : `WIFI:T:nopass;S:${esc(ssid)};;`;
            const buf = await QRCode.toBuffer(payload, { width: 512, margin: 2 });
            await sock.sendMessage(chatId, { image: buf, caption: `📶 *${ssid}*\n_Scan with the phone camera to connect._` }, { quoted: message });
        }
        catch {
            await sock.sendMessage(chatId, { text: '❌ Could not create the QR code.' }, { quoted: message });
        }
    }
};
