/**
 * safeJid.js — Central safe JID utility
 * Sab jagah se import karo, kabhi crash nahi karega
 */

/** Kisi bhi value se clean phone number nikalo */
export function safeJid(jid) {
    if (!jid) return '';
    if (Array.isArray(jid)) return jid.map(safeJid).filter(Boolean);
    const s = typeof jid === 'string' ? jid : String(jid);
    return s.split(':')[0].split('@')[0].trim();
}

/** sock.user.id se safely bot number nikalo */
export function safeBotId(sock) {
    try {
        const id = sock?.user?.id;
        if (!id || typeof id !== 'string') return '';
        return `${id.split(':')[0]}@s.whatsapp.net`;
    } catch { return ''; }
}

/** JID string valid hai ya nahi */
export function isValidJid(jid) {
    return typeof jid === 'string' && jid.length > 0 && jid.includes('@');
}

/** Group JID hai ya nahi */
export function isGroupJid(jid) {
    return typeof jid === 'string' && jid.endsWith('@g.us');
}

/** Number display ke liye — @s.whatsapp.net se phone number */
export function jidToPhone(jid) {
    if (!jid) return 'Unknown';
    if (typeof jid !== 'string') return 'Unknown';
    return jid.split('@')[0].split(':')[0];
}

/** Array of numbers ko JID format mein convert karo */
export function numbersToJids(numbers) {
    if (!numbers) return [];
    const arr = Array.isArray(numbers) ? numbers : [numbers];
    return arr
        .map(n => String(n).replace(/[^0-9]/g, ''))
        .filter(Boolean)
        .map(n => `${n}@s.whatsapp.net`);
}

/** JID se number check — array of owner numbers ke against */
export function isOwnerJid(jid, ownerNumbers) {
    if (!jid || !ownerNumbers) return false;
    const phone = safeJid(jid);
    const owners = Array.isArray(ownerNumbers) ? ownerNumbers : [ownerNumbers];
    return owners.some(o => safeJid(o) === phone);
}
