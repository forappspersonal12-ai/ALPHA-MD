import fs from 'fs';
import store from './lightweight_store.js';
const MONGO_URL = process.env.MONGO_URL;
const POSTGRES_URL = process.env.POSTGRES_URL;
const MYSQL_URL = process.env.MYSQL_URL;
const SQLITE_URL = process.env.DB_URL;
const HAS_DB = !!(MONGO_URL || POSTGRES_URL || MYSQL_URL || SQLITE_URL);
const bannedFilePath = './data/banned.json';
let _bannedCache = null;
async function isBanned(userId) {
    try {
        if (HAS_DB) {
            const banned = await store.getSetting('global', 'banned');
            return (banned || []).includes(userId);
        }
        else {
            const st = fs.statSync(bannedFilePath, { throwIfNoEntry: false });
            if (!st) {
                return false;
            }
            if (!_bannedCache || _bannedCache.mtime !== st.mtimeMs || _bannedCache.size !== st.size) {
                _bannedCache = { mtime: st.mtimeMs, size: st.size, set: new Set(JSON.parse(fs.readFileSync(bannedFilePath, 'utf8'))) };
            }
            return _bannedCache.set.has(userId);
        }
    }
    catch (error) {
        console.error('Error checking banned status:', error);
        return false;
    }
}
export { isBanned };
