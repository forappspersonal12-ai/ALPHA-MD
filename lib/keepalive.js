/**
 * Keep-alive system — bot kabhi offline nahi hoga
 * Self-ping every 4 minutes to prevent idle disconnects
 */

import { printLog } from './print.js';

const PORT = process.env.PORT || 5000;
const PING_INTERVAL = 4 * 60 * 1000; // 4 minutes

let pingTimer = null;
let failCount = 0;

export function startKeepAlive() {
    if (pingTimer) clearInterval(pingTimer);

    pingTimer = setInterval(async () => {
        try {
            const res = await fetch(`http://localhost:${PORT}/health`, {
                signal: AbortSignal.timeout(5000)
            });
            if (res.ok) {
                failCount = 0;
            } else {
                failCount++;
                printLog('warning', `Keep-alive ping failed (${failCount}x): HTTP ${res.status}`);
            }
        } catch (err) {
            failCount++;
            if (failCount % 3 === 0) {
                printLog('warning', `Keep-alive ping error (${failCount}x): ${err.message}`);
            }
        }
    }, PING_INTERVAL);

    printLog('success', `♾️ Keep-alive started — pinging every ${PING_INTERVAL / 60000} minutes`);
}

export function stopKeepAlive() {
    if (pingTimer) {
        clearInterval(pingTimer);
        pingTimer = null;
    }
}
