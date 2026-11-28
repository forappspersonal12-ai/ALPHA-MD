// Multi-step conversation state for .addcmd flow
const sessions = new Map();

export function getSession(jid) {
    return sessions.get(jid) || null;
}

export function setSession(jid, data) {
    sessions.set(jid, { ...data, updatedAt: Date.now() });
}

export function clearSession(jid) {
    sessions.delete(jid);
}

export function hasSession(jid) {
    return sessions.has(jid);
}

// Auto-expire sessions older than 5 minutes
setInterval(() => {
    const now = Date.now();
    for (const [jid, s] of sessions.entries()) {
        if (now - s.updatedAt > 5 * 60 * 1000) sessions.delete(jid);
    }
}, 60 * 1000);
