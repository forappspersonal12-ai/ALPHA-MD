/**
 * Ultra-fast in-memory LRU cache for settings
 * Eliminates repeated file/DB reads — settings milte hain <1ms mein
 */

const DEFAULT_TTL = 30 * 1000; // 30 seconds
const MAX_ENTRIES = 2000;

class LRUCache {
    constructor(ttl = DEFAULT_TTL, max = MAX_ENTRIES) {
        this.ttl = ttl;
        this.max = max;
        this.store = new Map();
    }

    _evict() {
        if (this.store.size >= this.max) {
            // Delete oldest entry
            const firstKey = this.store.keys().next().value;
            this.store.delete(firstKey);
        }
    }

    set(key, value, ttl) {
        this._evict();
        // Move to end for LRU
        this.store.delete(key);
        this.store.set(key, {
            value,
            expires: Date.now() + (ttl || this.ttl)
        });
    }

    get(key) {
        const entry = this.store.get(key);
        if (!entry) return undefined;
        if (Date.now() > entry.expires) {
            this.store.delete(key);
            return undefined;
        }
        // Refresh position (LRU)
        this.store.delete(key);
        this.store.set(key, entry);
        return entry.value;
    }

    del(key) {
        this.store.delete(key);
    }

    delPattern(pattern) {
        for (const key of this.store.keys()) {
            if (key.includes(pattern)) this.store.delete(key);
        }
    }

    clear() {
        this.store.clear();
    }

    size() {
        return this.store.size;
    }
}

// Global cache instances
export const settingsCache = new LRUCache(30000, 2000);  // 30s TTL
export const groupMetaCache = new LRUCache(60000, 500);  // 60s TTL
export const adminCache = new LRUCache(15000, 500);       // 15s TTL

// Auto-cleanup expired entries every 2 minutes
setInterval(() => {
    const now = Date.now();
    for (const cache of [settingsCache, groupMetaCache, adminCache]) {
        for (const [key, entry] of cache.store.entries()) {
            if (now > entry.expires) cache.store.delete(key);
        }
    }
}, 2 * 60 * 1000);

export default { settingsCache, groupMetaCache, adminCache };
