// 🔧 SELF-REPAIR SYSTEM
// Bot khud plugin errors detect kare, fix kare, reload kare

import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import syntaxerror from 'syntax-error';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PLUGINS_DIR = path.join(__dirname, '..', 'plugins');
const REPAIR_LOG  = path.join(process.cwd(), 'data', 'repair_log.json');

// ── Common auto-fixable patterns ──────────────────────────────────────────────
const AUTO_FIXES = [
    // Fix: missing semicolons before closing braces (common gen error)
    { pattern: /}\s*\n(\s*})/g,        fix: (m, p1) => `};\n${p1}` },
    // Fix: double await
    { pattern: /await\s+await\s+/g,    fix: 'await ' },
    // Fix: undefined variable 'ctx' → args
    { pattern: /\bctx\.args\b/g,       fix: 'args' },
    // Fix: missing async keyword on handlers
    { pattern: /handler:\s*\(sock/g,   fix: 'handler: async (sock' },
    // Fix: wrong import path for safeHandler
    { pattern: /\.\/lib\/safeHandler/g, fix: './safeHandler' },
    // Fix: console.log left in (replace with no-op)
    { pattern: /console\.log\(/g,       fix: '// console.log(' },
];

function loadRepairLog() {
    try { return JSON.parse(fs.readFileSync(REPAIR_LOG, 'utf8')); }
    catch { return []; }
}

function saveRepairLog(log) {
    try { fs.writeFileSync(REPAIR_LOG, JSON.stringify(log, null, 2)); } catch {}
}

// ── Validate JS syntax ────────────────────────────────────────────────────────
export function validateSyntax(code, filename = 'plugin.js') {
    const err = syntaxerror(code, filename, { sourceType: 'module', allowAwaitOutsideFunction: true });
    return err ? String(err) : null;
}

// ── Attempt to auto-fix code ──────────────────────────────────────────────────
export function attemptAutoFix(code) {
    let fixed = code;
    for (const { pattern, fix } of AUTO_FIXES) {
        fixed = fixed.replace(pattern, fix);
    }
    return fixed;
}

// ── Safe save: validate → fix → validate again → save ────────────────────────
export function safeSavePlugin(filename, code) {
    // Step 1: validate original
    let err = validateSyntax(code, filename);
    if (!err) {
        fs.writeFileSync(path.join(PLUGINS_DIR, filename), code, 'utf8');
        return { ok: true, fixed: false };
    }

    // Step 2: try auto-fix
    const fixed = attemptAutoFix(code);
    const err2 = validateSyntax(fixed, filename);
    if (!err2) {
        fs.writeFileSync(path.join(PLUGINS_DIR, filename), fixed, 'utf8');
        const log = loadRepairLog();
        log.push({ file: filename, error: err, fixed: true, timestamp: new Date().toISOString() });
        saveRepairLog(log);
        return { ok: true, fixed: true };
    }

    // Step 3: Cannot auto-fix — save safe stub
    const stub = generateSafeStub(filename, err);
    fs.writeFileSync(path.join(PLUGINS_DIR, filename), stub, 'utf8');
    const log = loadRepairLog();
    log.push({ file: filename, error: err, fixed: false, stub: true, timestamp: new Date().toISOString() });
    saveRepairLog(log);
    return { ok: false, fixed: false, error: err };
}

// ── Generate safe stub for broken plugin ─────────────────────────────────────
function generateSafeStub(filename, errorMsg) {
    const cmdName = filename.replace('.js', '').replace(/[^a-z0-9_]/gi, '');
    return `// ⚠️ AUTO-GENERATED STUB — original had syntax error
// Error: ${errorMsg.slice(0, 200)}
export default {
  command: '${cmdName}',
  aliases: [],
  category: 'misc',
  description: 'This command had an error and was auto-stubbed',
  handler: async (sock, message) => {
    await sock.sendMessage(message.key.remoteJid, {
      text: '⚠️ Yeh command abhi theek ho raha hai. Thodi dair baad dobara try karein.'
    }, { quoted: message });
  }
};`;
}

// ── Scan all plugins on startup ───────────────────────────────────────────────
export async function scanAndRepairPlugins() {
    if (!fs.existsSync(PLUGINS_DIR)) return { scanned: 0, repaired: 0, broken: 0 };
    const files = fs.readdirSync(PLUGINS_DIR).filter(f => f.endsWith('.js') && !f.startsWith('_'));
    let repaired = 0, broken = 0;

    for (const file of files) {
        try {
            const fp = path.join(PLUGINS_DIR, file);
            const code = fs.readFileSync(fp, 'utf8');
            const err = validateSyntax(code, file);
            if (err) {
                const result = safeSavePlugin(file, code);
                if (result.fixed) repaired++;
                else broken++;
            }
        } catch {}
    }
    return { scanned: files.length, repaired, broken };
}

// ── Runtime error handler — called when a plugin crashes ─────────────────────
export async function handlePluginError(filename, error, commandHandler) {
    const log = loadRepairLog();
    const entry = { file: filename, error: error.message, stack: error.stack?.slice(0, 500), timestamp: new Date().toISOString(), autoRepaired: false };

    try {
        const fp = path.join(PLUGINS_DIR, filename);
        if (!fs.existsSync(fp)) { log.push(entry); saveRepairLog(log); return; }

        const code = fs.readFileSync(fp, 'utf8');
        const fixed = attemptAutoFix(code);
        const syntaxErr = validateSyntax(fixed, filename);

        if (!syntaxErr) {
            fs.writeFileSync(fp, fixed, 'utf8');
            entry.autoRepaired = true;
            // Hot-reload fixed plugin
            try {
                const plugin = (await import(pathToFileURL(fp).href + '?repair=' + Date.now())).default;
                const plugins = Array.isArray(plugin) ? plugin : [plugin];
                for (const p of plugins) { if (p?.command) commandHandler.registerCommand(p); }
            } catch {}
        } else {
            // Write safe stub
            const stub = generateSafeStub(filename, error.message);
            fs.writeFileSync(fp, stub, 'utf8');
            entry.stubbed = true;
        }
    } catch {}

    log.push(entry);
    saveRepairLog(log);
}

export function getRepairLog() {
    return loadRepairLog();
}
