// 🤖 Auto Command Builder Plugin
// Owner .addcmd type kare — bot khud naya command banaye, save kare, aur hot-reload ho

import { getSession, setSession, clearSession, hasSession } from '../lib/buildSession.js';
import { generateCommand, saveCommand, commandExists, saveCustomMeta, getAllCustomCommands } from '../lib/cmdGenerator.js';
import commandHandler from '../lib/commandHandler.js';
import { setCmdCount } from '../lib/telegram-pair.js';

const CATEGORIES = ['fun', 'utility', 'owner', 'group', 'info', 'misc'];

// ── Step flow ──────────────────────────────────────────────────────────────────
async function handleBuildFlow(sock, message, args) {
    const chatId = message.key.remoteJid;
    const sender = message.key.participant || message.key.remoteJid;
    const text = args.join(' ').trim();

    const session = getSession(sender);
    if (!session) return;

    const reply = async (msg) => sock.sendMessage(chatId, { text: msg }, { quoted: message });

    switch (session.step) {

        case 'await_name': {
            const name = text.replace(/[^a-zA-Z0-9_]/g, '').toLowerCase();
            if (!name || name.length < 2) return reply('❌ Naam mein sirf letters, numbers allowed hain (2+ chars).\n\nDobara naam likhein:');
            if (name === 'addcmd' || name === 'mycmds' || name === 'delcmd') return reply('❌ Yeh naam reserved hai! Koi aur naam likhein:');
            if (commandExists(name)) return reply(`⚠️ *.${name}* pehle se exist karta hai!\n\nKoi aur naam likhein:`);
            setSession(sender, { ...session, step: 'await_desc', cmdName: name });
            return reply(`✅ Command name: *.${name}*\n\n📝 *Step 2/3: Description*\nYeh command kya karega? Detail mein likhein:\n\n_Misaal: "User ko funny joke sunaye" ya "Group mein time bataye"_`);
        }

        case 'await_desc': {
            if (text.length < 5) return reply('❌ Thodi zyada detail dein (5+ chars):\n\nKya karega yeh command?');
            setSession(sender, { ...session, step: 'await_cat', cmdDesc: text });
            const catList = CATEGORIES.map((c, i) => `${i + 1}. ${c}`).join('\n');
            return reply(`✅ Description save ho gayi!\n\n🏷️ *Step 3/3: Category*\nKaunsi category?\n\n${catList}\n\n_Number ya naam likhein (ya "skip" karo default ke liye)_`);
        }

        case 'await_cat': {
            let cat = 'misc';
            const lower = text.toLowerCase();
            if (lower === 'skip' || lower === '6') cat = 'misc';
            else {
                const idx = parseInt(lower, 10);
                if (!isNaN(idx) && idx >= 1 && idx <= CATEGORIES.length) cat = CATEGORIES[idx - 1];
                else if (CATEGORIES.includes(lower)) cat = lower;
                else cat = 'misc';
            }

            const { cmdName, cmdDesc } = session;
            clearSession(sender);

            // Generate + validate + save (selfRepair handles syntax check)
            const code = generateCommand({ name: cmdName, description: cmdDesc, category: cat });

            try {
                const { filePath, ok, fixed, error } = saveCommand(cmdName, code);

                if (!ok) {
                    return reply(
                        `⚠️ *Command banaya gaya lekin error thi*\n\n` +
                        `🔧 Bot ne safe stub install kar diya.\n` +
                        `📝 Error: ${error?.slice(0, 200)}\n\n` +
                        `_.addcmd se dobara try karein with different description._`
                    );
                }

                // Manually register (watcher may lag)
                await new Promise(r => setTimeout(r, 300));
                try {
                    const { pathToFileURL } = await import('url');
                    const plugin = (await import(pathToFileURL(filePath).href + '?t=' + Date.now())).default;
                    const plugins = Array.isArray(plugin) ? plugin : [plugin];
                    for (const p of plugins) { if (p?.command) commandHandler.registerCommand(p); }
                } catch {}

                saveCustomMeta({ name: cmdName, description: cmdDesc, category: cat });
                const total = commandHandler.commands?.size || 0;
                try { setCmdCount(total); } catch {}

                return reply(
                    `🎉 *New Command Created!*\n\n` +
                    `✅ Command: *.${cmdName}*\n` +
                    `📝 Kaam: ${cmdDesc}\n` +
                    `🏷️ Category: ${cat}\n` +
                    (fixed ? `🔧 Auto-fixed: Haan\n` : '') +
                    `\n🔌 Total Commands: *${total}*\n\n` +
                    `⚡ Ab *.${cmdName}* type karo — kaam karega!`
                );
            } catch (err) {
                clearSession(sender);
                return reply(`❌ Command banane mein error: ${err.message}`);
            }
        }
    }
}

// ── .addcmd command ───────────────────────────────────────────────────────────
const addcmdPlugin = {
    command: 'addcmd',
    aliases: ['newcmd', 'createcmd', 'makecmd'],
    category: 'owner',
    description: 'AI se naya command banao — bot khud code generate kare',
    usage: '.addcmd',
    ownerOnly: true,
    handler: async (sock, message, args, ctx) => {
        const chatId = message.key.remoteJid;
        const sender = message.key.participant || message.key.remoteJid;

        // Cancel if already in session
        if (args[0]?.toLowerCase() === 'cancel' || args[0]?.toLowerCase() === 'band') {
            clearSession(sender);
            return sock.sendMessage(chatId, { text: '❌ Command builder cancel kar diya.' }, { quoted: message });
        }

        setSession(sender, { step: 'await_name', startedAt: Date.now() });
        await sock.sendMessage(chatId, {
            text:
                `🤖 *ALPHA MD AUTO COMMAND BUILDER*\n\n` +
                `Main khud naya command banataa hun!\n\n` +
                `📝 *Step 1/3: Command Name*\n` +
                `Command ka naam kya rakhen?\n` +
                `_(sirf letters/numbers, koi space nahi)_\n\n` +
                `_Misaal: greet, joke, rules, mytime_\n\n` +
                `⚠️ Cancel karne ke liye: *.addcmd cancel*`
        }, { quoted: message });
    }
};

// ── .mycmds — list all custom created commands ────────────────────────────────
const mycmdsPlugin = {
    command: 'mycmds',
    aliases: ['customcmds', 'newcmds'],
    category: 'owner',
    description: 'Custom banaye gaye sab commands dekhein',
    usage: '.mycmds',
    ownerOnly: true,
    handler: async (sock, message, args, ctx) => {
        const chatId = message.key.remoteJid;
        const customs = getAllCustomCommands();
        if (!customs.length) {
            return sock.sendMessage(chatId, { text: '📭 Abhi koi custom command nahi bana!\n\n*.addcmd* se banao.' }, { quoted: message });
        }
        const list = customs.map((c, i) => `${i + 1}. *.${c.name}* — ${c.description}\n   🏷️ ${c.category} | 📅 ${new Date(c.createdAt).toLocaleDateString('en-PK')}`).join('\n\n');
        const total = commandHandler.commands?.size || 0;
        await sock.sendMessage(chatId, {
            text: `🔌 *Custom Commands (${customs.length})*\n\n${list}\n\n📊 Total bot commands: *${total}*`
        }, { quoted: message });
    }
};

// ── .delcmd — delete a custom command ────────────────────────────────────────
const delcmdPlugin = {
    command: 'delcmd',
    aliases: ['removecmd', 'deletecmd'],
    category: 'owner',
    description: 'Custom command delete karo',
    usage: '.delcmd <command_name>',
    ownerOnly: true,
    handler: async (sock, message, args, ctx) => {
        const chatId = message.key.remoteJid;
        const name = args[0]?.toLowerCase().replace(/[^a-z0-9_]/g, '');
        if (!name) return sock.sendMessage(chatId, { text: '❗ Naam likhein: .delcmd greet' }, { quoted: message });

        const { default: fs } = await import('fs');
        const { default: path } = await import('path');
        const { fileURLToPath } = await import('url');
        const PLUGINS_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)));
        const filePath = path.join(PLUGINS_DIR, `${name}.js`);

        if (!fs.existsSync(filePath)) {
            return sock.sendMessage(chatId, { text: `❌ *.${name}* exist nahi karta!` }, { quoted: message });
        }

        // Don't allow deleting core plugins
        const PROTECTED = ['addcmd','delcmd','mycmds','owner','welcome','goodbye','anticall','antidelete','antilink','antispam','antitag','autoreply','autostatus','autotyping','autoread','chatbot','promote','demote','pmblocker','schedule','setbio','tictactoe','mention','cmdbuilder'];
        if (PROTECTED.includes(name)) return sock.sendMessage(chatId, { text: `🔒 *.${name}* protected hai — delete nahi ho sakta!` }, { quoted: message });

        try {
            fs.unlinkSync(filePath);
            // Remove from handler
            commandHandler.commands.delete(name);
            commandHandler.aliases.forEach((v, k) => { if (v === name) commandHandler.aliases.delete(k); });
            for (const [cat, cmds] of commandHandler.categories.entries()) {
                const idx = cmds.indexOf(name);
                if (idx > -1) cmds.splice(idx, 1);
            }
            const total = commandHandler.commands?.size || 0;
            try { setCmdCount(total); } catch {}
            await sock.sendMessage(chatId, {
                text: `🗑️ *.${name}* delete ho gaya!\n\n🔌 Total Commands: *${total}*`
            }, { quoted: message });
        } catch (err) {
            await sock.sendMessage(chatId, { text: `❌ Delete nahi ho saka: ${err.message}` }, { quoted: message });
        }
    }
};

// ── Intercept messages for multi-step flow ────────────────────────────────────
// This is exported as a special handler for messageHandler.js
export async function handleCmdBuilderFlow(sock, message, args) {
    const sender = message.key.participant || message.key.remoteJid;
    if (hasSession(sender)) {
        await handleBuildFlow(sock, message, args);
        return true; // consumed
    }
    return false; // not consumed
}

export default [addcmdPlugin, mycmdsPlugin, delcmdPlugin];
