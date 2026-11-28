import { fileURLToPath, pathToFileURL } from 'url';
import path, { dirname } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

class CommandHandler {
    constructor() {
        this.commands = new Map();
        this.aliases = new Map();
        this.categories = new Map();
        this.stats = new Map();
        this.cooldowns = new Map();
        this.disabledCommands = new Set();
        this.prefixlessCommands = new Map();
        this.watchPlugins();
    }

    async watchPlugins() {
        const pluginsPath = path.join(process.cwd(), 'plugins');
        if (!fs.existsSync(pluginsPath)) return;
        
        let watchTimer;

        fs.watch(pluginsPath, (_eventType, filename) => {
            if (filename && filename.endsWith('.js')) {
                if (watchTimer) clearTimeout(watchTimer);
                
                watchTimer = setTimeout(async () => {
                    const filePath = path.join(pluginsPath, filename);
                    try {
                        if (fs.existsSync(filePath)) {
                            const plugin = (await import(pathToFileURL(filePath).href)).default || (await import(pathToFileURL(filePath).href));
                            const plugins = Array.isArray(plugin) ? plugin : [plugin];
                            
                            for (const p of plugins) {
                                if (p && p.command) {
                                    this.registerCommand(p);
                                    if (p.isPrefixless === true) {
                                        const cmdKey = p.command.toLowerCase();
                                        this.prefixlessCommands.set(cmdKey, cmdKey);
                                        if (p.aliases && Array.isArray(p.aliases)) {
                                            p.aliases.forEach((alias) => {
                                                this.prefixlessCommands.set(alias.toLowerCase(), cmdKey);
                                            });
                                        }
                                    }
                                }
                            }
                            console.log(`[WATCHER] Hot-reloaded: ${filename}`);
                        }
                    } catch (error) {
                        console.error(`[WATCHER] Error reloading ${filename}:`, error.message);
                    }
                }, 1000);
            }
        });
    }

    async loadCommands() {
        const pluginsPath = path.join(process.cwd(), 'plugins');
        if (!fs.existsSync(pluginsPath)) return;
        const files = fs.readdirSync(pluginsPath).filter(f => f.endsWith('.js'));
        let loaded = 0, failed = 0;
        // Load plugins sequentially to avoid Node ESM/CJS initialization races.
        // In particular, stickers-formatter can race with file-type when many plugins
        // are imported concurrently via Promise.all().
        for (const file of files) {
            try {
                const filePath = path.join(pluginsPath, file);
                const mod = await import(pathToFileURL(filePath).href);
                const plugin = mod.default || mod;
                const plugins = Array.isArray(plugin) ? plugin : [plugin];
                for (const p of plugins) {
                    if (p && p.command) {
                        this.registerCommand(p);
                        loaded++;
                    }
                }
            } catch (error) {
                failed++;
                console.error(`[Plugin] Failed to load ${file}: ${error.message}`);
            }
        }
        console.log(`[CommandHandler] Loaded ${loaded} commands, ${failed} failed`);
    }

    registerCommand(plugin) {
        const { command, aliases = [], category = 'misc', handler } = plugin;
        if (!command || typeof handler !== 'function') return;
        const cmdKey = command.toLowerCase();
        
        this.stats.set(cmdKey, { calls: 0, errors: 0, totalTime: 0n, avgMs: 0 });
        
        const monitoredHandler = async (sock, message, ...args) => {
            const s = this.stats.get(cmdKey);
            if (this.disabledCommands.has(cmdKey)) return;
            
            const start = process.hrtime.bigint();
            try {
                s.calls++;
                return await handler(sock, message, ...args);
            } catch (err) {
                s.errors++;
                throw err;
            } finally {
                const end = process.hrtime.bigint();
                s.totalTime += (end - start);
                s.avgMs = Number(s.totalTime / BigInt(s.calls || 1)) / 1000000;
            }
        };

        this.commands.set(cmdKey, { ...plugin, command, handler: monitoredHandler, category: category.toLowerCase(), aliases });
        for (const alias of aliases) this.aliases.set(alias.toLowerCase(), cmdKey);
        
        if (!this.categories.has(category.toLowerCase())) this.categories.set(category.toLowerCase(), []);
        if (!this.categories.get(category.toLowerCase()).includes(command)) this.categories.get(category.toLowerCase()).push(command);
    }

    toggleCommand(name) {
        const cmd = name.toLowerCase();
        if (this.disabledCommands.has(cmd)) { this.disabledCommands.delete(cmd); return 'enabled'; }
        else { this.disabledCommands.add(cmd); return 'disabled'; }
    }

    findSuggestion(cmd) {
        const allNames = [...this.commands.keys(), ...this.aliases.keys()];
        let bestMatch = null;
        let minDistance = 3;
        for (const name of allNames) {
            let dist = this._levenshtein(cmd, name);
            if (dist < minDistance) { minDistance = dist; bestMatch = name; }
        }
        return bestMatch;
    }

    _levenshtein(a, b) {
        const tmp = [];
        for (let i = 0; i <= a.length; i++) tmp[i] = [i];
        for (let j = 0; j <= b.length; j++) tmp[0][j] = j;
        for (let i = 1; i <= a.length; i++) {
            for (let j = 1; j <= b.length; j++) {
                tmp[i][j] = Math.min(tmp[i - 1][j] + 1, tmp[i][j - 1] + 1, tmp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
            }
        }
        return tmp[a.length][b.length];
    }

    getCommand(text, prefixes) {
        const usedPrefix = prefixes.find(p => text.startsWith(p));
        const firstWord = text.trim().split(' ')[0].toLowerCase();
        if (!usedPrefix) {
            if (this.prefixlessCommands.has(firstWord)) return this.commands.get(this.prefixlessCommands.get(firstWord));
            return null;
        }
        const fullCommand = text.slice(usedPrefix.length).trim().split(' ')[0].toLowerCase();
        if (this.commands.has(fullCommand)) return this.commands.get(fullCommand);
        if (this.aliases.has(fullCommand)) return this.commands.get(this.aliases.get(fullCommand));
        return null;
    }
}

export default new CommandHandler();
