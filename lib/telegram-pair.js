/**
 * ALPHA MD — V4-style Telegram control panel + force-join gate.
 * Uses the existing MD3 multi-session engine; no second WhatsApp socket is created.
 */
import config from '../config.js';
import { printLog } from './print.js';
import { getStats } from './userTracker.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { requestPairingCode, removeSession, getAllSessions, getSessionCount } from './sessionManager.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
let tgBot = null;
let cmdCount = 0;
const pendingPairs = new Set();

export function setCmdCount(n) { cmdCount = Number(n) || 0; }

function getBotThumb() {
    try {
        const p = path.join(__dirname, '..', 'assets', 'thumb.png');
        return fs.existsSync(p) ? fs.readFileSync(p) : null;
    } catch { return null; }
}

async function send(chatId, text, opts = {}) {
    try { return await tgBot.sendMessage(chatId, text, { parse_mode: 'Markdown', ...opts }); }
    catch (e) { printLog('error', `[TG-SEND] ${e.message}`); return null; }
}

async function sendWithPhoto(chatId, text, opts = {}) {
    try {
        const thumb = getBotThumb();
        if (thumb) return await tgBot.sendPhoto(chatId, thumb, { caption: text, parse_mode: 'Markdown', ...opts });
    } catch (_) {}
    return send(chatId, text, opts);
}

function isOwner(userId) {
    return !!config.telegramOwnerId && String(userId) === String(config.telegramOwnerId);
}

function channelConfigured(channel) {
    return !!(channel?.id && channel?.link);
}

async function isMember(userId) {
    if (!config.telegramForceJoin || isOwner(userId)) return true;
    const channels = [config.telegramChannel1, config.telegramChannel2].filter(channelConfigured);
    if (!channels.length) return false;
    try {
        const results = await Promise.all(channels.map(c => tgBot.getChatMember(c.id, userId)));
        return results.every(m => ['creator', 'administrator', 'member'].includes(m.status));
    } catch (e) {
        printLog('error', `[TG-FORCEJOIN] Membership check failed: ${e.message}`);
        return false;
    }
}

function joinGate() {
    const rows = [];
    if (config.telegramChannel1?.link) rows.push([{ text: '📢 Join Channel 1', url: config.telegramChannel1.link }]);
    if (config.telegramChannel2?.link) rows.push([{ text: '📢 Join Channel 2', url: config.telegramChannel2.link }]);
    rows.push([{ text: '✅ Verify Membership', callback_data: 'verify_membership' }]);
    return { inline_keyboard: rows };
}

function mainKeyboard(owner = false) {
    if (!owner) {
        return { inline_keyboard: [
            [{ text: '🖼️ Bot Pic', callback_data: 'bot_pic' }],
            [{ text: '📢 Update Channel', url: config.channelLink || 'https://whatsapp.com/' }],
            [{ text: '📱 Pair WhatsApp', callback_data: 'pair_whatsapp' }]
        ] };
    }

    const rows = [
        [{ text: '📱 Pair WhatsApp', callback_data: 'pair_whatsapp' }],
        [{ text: '📊 Status', callback_data: 'status' }, { text: '📋 Sessions', callback_data: 'sessions' }],
        [{ text: '👨‍💻 Developer', callback_data: 'dev_contact' }]
    ];
    if (config.channelLink) rows[2].push({ text: '📢 Update Channel', url: config.channelLink });
    rows.push([{ text: '🖼️ Bot Pic', callback_data: 'bot_pic' }]);
    rows.push([{ text: '👑 Owner Panel', callback_data: 'owner_panel' }]);
    return { inline_keyboard: rows };
}

async function requireAccess(msg) {
    const userId = msg.from?.id;
    if (isOwner(userId)) return true;
    if (!config.telegramForceJoin) return true;
    const ok = await isMember(userId);
    if (ok) return true;
    await tgBot.sendMessage(msg.chat.id,
        `Assalam-o-Alaikum ${msg.from?.first_name || 'User'}!\n\n` +
        `🔒 *Force Join enabled*\n` +
        `Bot use karne se pehle dono Telegram channels join karein.\n\n` +
        `Join karne ke baad *Verify Membership* dabayein.`,
        { reply_markup: joinGate(), parse_mode: 'Markdown' });
    return false;
}

function menuText(owner = false) {
    const st = getStats();
    const header = `╭━━━━━━━━━━━━━━━━━━━━╮\n` +
        `┃ 𓆩♡ *${config.botName}* 𓆪\n` +
        `┃ 💎 Version: *${config.version}*\n` +
        `╰━━━━━━━━━━━━━━━━━━━━╯\n\n`;

    if (!owner) {
        return header +
            `📌 *USER MENU*\n` +
            `┣ 🖼️ Bot Pic\n` +
            `┣ 📢 Update Channel\n` +
            `╰ 📱 Pair WhatsApp\n\n` +
            `_Pair your WhatsApp number to get started._`;
    }

    return header +
        `┃ 👑 Owner: *${config.botOwner}*\n` +
        `┃ 📱 Active Sessions: *${getSessionCount()}*\n` +
        `┃ 👥 Users: *${st.users}*\n` +
        `┃ 🏘️ Groups: *${st.groups}*\n` +
        `┃ 💬 Messages: *${st.total.toLocaleString()}*\n` +
        `╰━━━━━━━━━━━━━━━━━━━━╯\n\n` +
        `📌 *OWNER CONTROL MENU*\n` +
        `┣ 🔗 /pair 923xxxxxxxxx\n` +
        `┣ 📋 /sessions\n` +
        `┣ 📊 /status\n` +
        `┣ ❌ /remove 923xxxxxxxxx\n` +
        `┣ ❓ /help\n` +
        `╰ 👑 Owner Panel\n\n` +
        `_Full control enabled for owner._`;
}

function onSessionEvent(event, phone) {
    if (event === 'connected') printLog('success', `[MULTI-SESSION] +${phone} connected`);
    else if (event === 'logout') printLog('warning', `[MULTI-SESSION] +${phone} logged out`);
    else if (event === 'reconnecting') printLog('info', `[MULTI-SESSION] +${phone} reconnecting`);
}

async function handlePair(msg, phone) {
    const chatId = msg.chat.id;
    phone = String(phone || '').replace(/[^0-9]/g, '');
    if (!phone || phone.length < 10 || phone.length > 15) return send(chatId, '❌ *Invalid number.*\nExample: `/pair 923001234567`');
    if (getAllSessions().has(phone)) return send(chatId, `✅ *Already connected!*\n\n📱 +${phone}`);
    if (pendingPairs.has(phone)) return send(chatId, `⏳ +${phone} ka pairing code already generate ho raha hai.`);

    pendingPairs.add(phone);
    const wait = await send(chatId, `⏳ *Pairing code generate ho raha hai...*\n📱 +${phone}`);
    try {
        const result = await requestPairingCode(phone, onSessionEvent);
        const code = result?.code;
        if (!code) throw new Error('Pairing code was not returned');
        pendingPairs.delete(phone);
        const text = `╭━━━━━━━━━━━━━━━━━━━━╮\n` +
            `┃ ✅ *PAIRING CODE READY*\n` +
            `╰━━━━━━━━━━━━━━━━━━━━╯\n\n` +
            `📱 Number: \`+${phone}\`\n` +
            `🔑 Code: \`${code}\`\n\n` +
            `1️⃣ WhatsApp → Settings\n` +
            `2️⃣ Linked Devices\n` +
            `3️⃣ Link a Device\n` +
            `4️⃣ Link with phone number instead\n` +
            `5️⃣ Code enter karein\n\n` +
            `⚠️ Code expiry WhatsApp ke current pairing window par depend karti hai.`;
        if (wait?.message_id) await tgBot.editMessageText(text, { chat_id: chatId, message_id: wait.message_id, parse_mode: 'Markdown' });
        else await send(chatId, text);
    } catch (e) {
        pendingPairs.delete(phone);
        const text = `❌ *Pairing failed*\n\`${String(e.message || 'Unknown error').slice(0, 160)}\`\n\nRetry: /pair ${phone}`;
        if (wait?.message_id) await tgBot.editMessageText(text, { chat_id: chatId, message_id: wait.message_id, parse_mode: 'Markdown' }).catch(() => send(chatId, text));
        else await send(chatId, text);
    }
}

export async function initTelegramPair() {
    if (!config.telegramToken) { printLog('warning', '[TG-PAIR] TELEGRAM_TOKEN not configured; Telegram panel disabled'); return; }
    try {
        const TelegramBot = (await import('node-telegram-bot-api')).default;
        tgBot = new TelegramBot(config.telegramToken, { polling: true });
        const me = await tgBot.getMe();
        printLog('success', `[TG-PAIR] @${me.username} ready`);
        if (config.telegramForceJoin && (!channelConfigured(config.telegramChannel1) || !channelConfigured(config.telegramChannel2))) {
            printLog('warning', '[TG-FORCEJOIN] Enabled but channel IDs/links are incomplete. Configure TELEGRAM_CHANNEL_1_* and TELEGRAM_CHANNEL_2_* in .env');
        }

        tgBot.onText(/^\/start(?:@\w+)?$/, async msg => {
            if (!(await requireAccess(msg))) return;
            await sendWithPhoto(msg.chat.id, menuText(isOwner(msg.from?.id)), { reply_markup: mainKeyboard(isOwner(msg.from?.id)) });
        });

        tgBot.onText(/^\/(?:menu|help)(?:@\w+)?$/, async msg => {
            if (!(await requireAccess(msg))) return;
            await sendWithPhoto(msg.chat.id, menuText(isOwner(msg.from?.id)), { reply_markup: mainKeyboard(isOwner(msg.from?.id)) });
        });

        tgBot.onText(/^\/pair(?:@\w+)?(?:\s+(\S+))?$/, async (msg, match) => {
            if (!(await requireAccess(msg))) return;
            if (!match?.[1]) return send(msg.chat.id, '📱 Number bhejein:\n`/pair 923001234567`');
            await handlePair(msg, match[1]);
        });

        tgBot.onText(/^\/sessions(?:@\w+)?$/, async msg => {
            if (!(await requireAccess(msg))) return;
            const sessions = getAllSessions();
            if (!sessions.size) return send(msg.chat.id, '📱 *No active sessions.*\n\n/pair 923xxxxxxxxx se pair karein.');
            let text = `📱 *ACTIVE SESSIONS: ${sessions.size}*\n━━━━━━━━━━━━━━━━━━━━\n`;
            let i = 1;
            for (const [phone, info] of sessions) {
                const uptime = info?.connectedAt ? Math.floor((Date.now() - info.connectedAt) / 60000) : 0;
                text += `\n*${i++}.* +${phone} — ✅ ${uptime}m`;
            }
            if (isOwner(msg.from?.id)) text += '\n\n❌ Remove: `/remove 923xxxxxxxxx`';
            await send(msg.chat.id, text);
        });

        tgBot.onText(/^\/remove(?:@\w+)?\s+(\S+)$/, async (msg, match) => {
            if (!isOwner(msg.from?.id)) return send(msg.chat.id, '⛔ *Owner only.*\nSession removal sirf bot owner kar sakta hai.');
            if (!(await requireAccess(msg))) return;
            const phone = String(match?.[1] || '').replace(/[^0-9]/g, '');
            if (!phone || !getAllSessions().has(phone)) return send(msg.chat.id, `❌ Session nahi mili: +${phone}`);
            await send(msg.chat.id, `⏳ Removing +${phone}...`);
            await removeSession(phone);
            await send(msg.chat.id, `✅ Session removed: +${phone}`);
        });

        tgBot.onText(/^\/status(?:@\w+)?$/, async msg => {
            if (!(await requireAccess(msg))) return;
            const st = getStats(); const u = Math.floor(process.uptime());
            const h = Math.floor(u / 3600), m = Math.floor((u % 3600) / 60), s = u % 60;
            await send(msg.chat.id, `📊 *BOT STATUS*\n\n📱 Sessions: *${getSessionCount()}*\n⏱ Uptime: *${h}h ${m}m ${s}s*\n👥 Users: *${st.users}*\n🏘️ Groups: *${st.groups}*\n💬 Messages: *${st.total.toLocaleString()}*\n🔌 Commands: *${cmdCount}*`);
        });

        tgBot.on('callback_query', async query => {
            try {
                const chatId = query.message?.chat?.id;
                const userId = query.from?.id;
                if (!chatId) return;
                await tgBot.answerCallbackQuery(query.id).catch(() => {});
                if (query.data === 'verify_membership') {
                    if (!(await isMember(userId))) return tgBot.sendMessage(chatId, '❌ Pehle dono channels join karein, phir Verify dobara dabayein.');
                    await tgBot.deleteMessage(chatId, query.message.message_id).catch(() => {});
                    return sendWithPhoto(chatId, menuText(), { reply_markup: mainKeyboard(isOwner(userId)) });
                }
                if (!isOwner(userId) && !(await isMember(userId))) return tgBot.sendMessage(chatId, '🔒 Force Join active hai. Pehle channels join karein.', { reply_markup: joinGate() });
                if (query.data === 'bot_pic') {
                    const thumb = getBotThumb();
                    if (thumb) return tgBot.sendPhoto(chatId, thumb, { caption: `🖼️ *${config.botName}*`, parse_mode: 'Markdown' });
                    return send(chatId, '🖼️ Bot picture is not configured.');
                }
                if (query.data === 'pair_whatsapp') return send(chatId, '📱 Number bhejein:\n`/pair 923001234567`');
                if (query.data === 'sessions') return send(chatId, `📋 Active sessions: *${getSessionCount()}*\nUse /sessions for details.`);
                if (query.data === 'status') return send(chatId, `📊 Uptime: *${Math.floor(process.uptime())}s*\n📱 Sessions: *${getSessionCount()}*`);
                if (query.data === 'dev_contact') return config.developerContactUrl ? send(chatId, `👨‍💻 Developer: ${config.developerContactUrl}`) : send(chatId, '👨‍💻 Developer contact is not configured.');
                if (query.data === 'owner_panel') return isOwner(userId) ? send(chatId, `👑 *OWNER PANEL*\n\n📱 Sessions: ${getSessionCount()}\n🔌 Commands: ${cmdCount}`) : null;
            } catch (e) { printLog('error', `[TG-CALLBACK] ${e.message}`); }
        });

        tgBot.on('polling_error', e => printLog('error', `[TG-POLL] ${e.message}`));
    } catch (e) { printLog('error', `[TG-PAIR] ${e.message}`); }
}

export function updateSocket() {}
export default { initTelegramPair, updateSocket, setCmdCount };
