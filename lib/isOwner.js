import config from '../config.js';
import { isSudo } from './index.js';

function cleanJid(jid) {
    if (!jid) return '';
    if (Array.isArray(jid)) return jid.map(cleanJid);
    if (typeof jid !== 'string') return String(jid).split(':')[0].split('@')[0];
    return jid.split(':')[0].split('@')[0];
}

function getOwnerNumbers() {
    const raw = config.ownerNumbers || (config.ownerNumber ? [config.ownerNumber] : []);
    const arr = Array.isArray(raw) ? raw : [raw];
    return arr.map(n => String(n).split(':')[0].split('@')[0].trim()).filter(Boolean);
}

async function isOwnerOrSudo(senderId, sock = null, chatId = null) {
    if (!senderId) return false;
    const ownerNums = getOwnerNumbers();
    const senderClean = cleanJid(senderId);

    if (ownerNums.includes(senderClean)) return true;

    const isSudoUser = await isSudo(senderId);
    if (isSudoUser) return true;

    if (sock && chatId && chatId.endsWith('@g.us') && senderId.includes('@lid')) {
        try {
            const metadata = await sock.groupMetadata(chatId);
            const participants = metadata.participants || [];
            const participant = participants.find(p => p.lid === senderId || p.id === senderId);
            if (participant) {
                const pClean = cleanJid(participant.id);
                if (ownerNums.includes(pClean) || await isSudo(participant.id)) return true;
            }
        } catch {}
    }
    return false;
}

function isOwnerOnly(senderId) {
    if (!senderId) return false;
    const ownerNums = getOwnerNumbers();
    const senderClean = cleanJid(senderId);
    return ownerNums.includes(senderClean);
}

async function getCleanName(jid, sock) {
    if (!jid) return 'Unknown';
    const cleanNumber = cleanJid(jid);
    try {
        if (sock) {
            const contact = await sock.onWhatsApp(jid);
            if (contact && contact[0] && contact[0].exists) return cleanNumber;
        }
    } catch {}
    return cleanNumber;
}

export default isOwnerOrSudo;
export { isOwnerOnly, cleanJid, getCleanName };
