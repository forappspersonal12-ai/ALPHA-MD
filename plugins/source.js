/*****************************************************************************
 *                                                                           *
 *                     Developed By Qasim Ali                                *
 *                                                                           *
 *  🌐  Bot      : ALPHA MD                         *
 *  ▶️  Owner    : +923008891580                       *
 *  💬  WhatsApp : https://whatsapp.com/channel/0029VbDot3BFMqrR3e2UhR11     *
 *                                                                           *
 *    © 2026 ALPHA MD. All rights reserved.                            *
 *                                                                           *
 *    Description: This file is part of the ALPHA MD Project.                 *
 *                 Unauthorized copying or distribution is prohibited.       *
 *                                                                           *
 *****************************************************************************/
import axios from 'axios';
export default {
    command: 'getpage',
    aliases: ['source', 'viewsource'],
    category: 'tools',
    description: 'Get the raw HTML source of a website',
    usage: '.getpage <url>',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const url = args[0];
        if (!url || !url.startsWith('http')) {
            return await sock.sendMessage(chatId, { text: 'Provide a valid URL (include http/https).' }, { quoted: message });
        }
        try {
            await sock.sendMessage(chatId, { text: '🌐 *Fetching source code...*' });
            const res = await axios.get(url);
            const html = res.data;
            const buffer = Buffer.from(html, 'utf-8');
            await sock.sendMessage(chatId, {
                document: buffer,
                mimetype: 'text/html',
                fileName: 'source.html',
                caption: `*Source code for:* ${url}`
            }, { quoted: message });
        }
        catch (err) {
            await sock.sendMessage(chatId, { text: '❌ Failed to fetch source. The site might be protected.' });
        }
    }
};
/*****************************************************************************
 *                                                                           *
 *                     Developed By Qasim Ali                                *
 *                                                                           *
 *  🌐  Bot      : ALPHA MD                         *
 *  ▶️  Owner    : +923008891580                       *
 *  💬  WhatsApp : https://whatsapp.com/channel/0029VbDot3BFMqrR3e2UhR11     *
 *                                                                           *
 *    © 2026 ALPHA MD. All rights reserved.                            *
 *                                                                           *
 *    Description: This file is part of the ALPHA MD Project.                 *
 *                 Unauthorized copying or distribution is prohibited.       *
 *                                                                           *
 *****************************************************************************/
