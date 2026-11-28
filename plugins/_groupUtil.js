// Shared helpers for the group plugins (not a command — no `command` field, so it isn't registered)

export const numOf = (jid) => String(jid || '').split(':')[0].split('@')[0];

/** Real phone number of a participant, or '' when WhatsApp only exposes a hidden @lid id. */
export const phoneOf = (p) => {
    const raw = p.phoneNumber || (String(p.id).endsWith('@s.whatsapp.net') ? p.id : '');
    return raw ? numOf(raw) : '';
};

/** Message counts for one group, keyed by participant id (handles @lid vs real jid). */
export async function memberCounts(sock, chatId) {
    const meta = await sock.groupMetadata(chatId);
    const store = (await import('../lib/lightweight_store.js')).default; // lazy: keeps this helper light
    const data = await store.getAllMessageCounts();
    const counts = data?.messageCount?.[chatId] || {};
    const botNum = numOf(sock.user?.id);
    const rows = (meta.participants || [])
        .filter(p => numOf(p.phoneNumber || p.id) !== botNum && numOf(p.id) !== botNum)
        .map(p => ({
            p,
            count: Math.max(counts[p.id] || 0, counts[p.lid] || 0, counts[p.phoneNumber] || 0)
        }));
    return { meta, rows };
}
