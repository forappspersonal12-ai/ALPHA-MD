// ── Console Logger ─────────────────────────────────────────────────────────────
export const printLog = (type, msg) => {
    const time = new Date().toLocaleTimeString('en-PK', { timeZone: 'Asia/Karachi', hour12: false });
    const colors = {
        info:    '\x1b[36m',   // cyan
        success: '\x1b[32m',   // green
        error:   '\x1b[31m',   // red
        warning: '\x1b[33m',   // yellow
        debug:   '\x1b[35m',   // magenta
    };
    const reset  = '\x1b[0m';
    const color  = colors[type] || '\x1b[37m';
    const label  = type.toUpperCase().padEnd(7);
    console.log(`${color}[${label}]${reset} [${time}] ${msg}`);
};

// ── Message Printer — called by messageHandler for each incoming message ───────
export const printMessage = async (message, sock) => {
    try {
        const chatId   = message.key?.remoteJid || '';
        const sender   = message.key?.participant || message.key?.remoteJid || '';
        const fromMe   = message.key?.fromMe;
        const pushName = message.pushName || sender.split('@')[0] || 'Unknown';
        const isGroup  = chatId.endsWith('@g.us');

        // Extract message text
        const msg = message.message;
        const text =
            msg?.conversation ||
            msg?.extendedTextMessage?.text ||
            msg?.imageMessage?.caption ||
            msg?.videoMessage?.caption ||
            msg?.documentMessage?.caption ||
            (msg?.stickerMessage ? '[Sticker]' : null) ||
            (msg?.audioMessage  ? '[Audio]'   : null) ||
            (msg?.imageMessage  ? '[Image]'   : null) ||
            (msg?.videoMessage  ? '[Video]'   : null) ||
            '[Media]';

        const prefix = fromMe ? '📤' : isGroup ? '👥' : '💬';
        const who    = fromMe ? 'Me' : `${pushName}`;
        const where  = isGroup ? ` in ${chatId.split('@')[0]}` : '';

        printLog('info', `${prefix} ${who}${where}: ${String(text).slice(0, 100)}`);
    } catch {}
};
