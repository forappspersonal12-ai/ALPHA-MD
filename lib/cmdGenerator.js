// Smart Template-Based Command Generator
// Owner bole kya karna hai — bot code generate kare
// selfRepair se validate + safe-save karta hai (no broken commands)

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { safeSavePlugin, validateSyntax } from './selfRepair.js';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PLUGINS_DIR = path.join(__dirname, '..', 'plugins');

// ── Keyword detection ──────────────────────────────────────────────────────────
function detectType(desc) {
    const d = desc.toLowerCase();
    if (/kick|remove|nikal|hata/.test(d))         return 'kick';
    if (/ban|block/.test(d))                       return 'ban';
    if (/mute|silent/.test(d))                     return 'mute';
    if (/welcome|greet|salam|hello|hi /.test(d))   return 'greeting';
    if (/image|photo|tasveer|send.*pic/.test(d))   return 'image';
    if (/joke|lol|funny|mazak|hasao/.test(d))      return 'joke';
    if (/quote|aqwal|motivat|soch/.test(d))        return 'quote';
    if (/info|detail|batao|show|display/.test(d))  return 'info';
    if (/random|choice|pick|select/.test(d))       return 'random';
    if (/repeat|echo|dobara|copy/.test(d))         return 'echo';
    if (/time|waqt|clock|date|tarikh/.test(d))     return 'time';
    if (/count|gino|number|kitne/.test(d))         return 'count';
    if (/warn|warning|khabardar/.test(d))          return 'warn';
    if (/tag|mention|sab|sabko/.test(d))           return 'tag';
    if (/rules|qanoon|rule/.test(d))               return 'rules';
    if (/link|url|website/.test(d))                return 'link';
    if (/calc|math|hisab|plus|minus/.test(d))      return 'calc';
    if (/game|khel|play/.test(d))                  return 'game';
    if (/help|madad|menu/.test(d))                 return 'help';
    if (/delete|del|hata|mita/.test(d))            return 'delete';
    return 'text';
}

// ── Detect if owner-only or group-only ────────────────────────────────────────
function detectOwnerOnly(desc) {
    return /owner|admin only|sirf owner|sirf admin|bot owner/.test(desc.toLowerCase());
}
function detectGroupOnly(desc) {
    return /group|sirf group|grp|sabko|sab members/.test(desc.toLowerCase());
}

// ── Extract custom replies from description ───────────────────────────────────
function extractReplies(desc) {
    const cleaned = desc.replace(/['"]/g, '');
    return cleaned;
}

// ── Code templates ─────────────────────────────────────────────────────────────
const TEMPLATES = {

    text: (cmd, desc, ownerOnly, groupOnly, category) => `
export default {
  command: '${cmd}',
  aliases: [],
  category: '${category}',
  description: '${desc}',
  usage: '.${cmd}',
  ownerOnly: ${ownerOnly},
  groupOnly: ${groupOnly},
  handler: async (sock, message, args, ctx) => {
    const chatId = message.key.remoteJid;
    const sender = message.key.participant || message.key.remoteJid;
    const pushName = message.pushName || 'User';
    const text = args.join(' ') || '';
    await sock.sendMessage(chatId, {
      text: \`✅ *${cmd.toUpperCase()}*\\n\\n${desc}\\n\\n👤 \${pushName}\`
    }, { quoted: message });
  }
};`.trim(),

    greeting: (cmd, desc, ownerOnly, groupOnly, category) => `
export default {
  command: '${cmd}',
  aliases: ['hi','hello','salam'],
  category: '${category}',
  description: '${desc}',
  usage: '.${cmd}',
  ownerOnly: ${ownerOnly},
  groupOnly: ${groupOnly},
  handler: async (sock, message, args, ctx) => {
    const chatId = message.key.remoteJid;
    const pushName = message.pushName || 'Dost';
    const greetings = [
      \`Salam \${pushName}! 👋 Kya haal hain?\`,
      \`Hello \${pushName}! 😊 Aap kaise ho?\`,
      \`Hi \${pushName}! 🌟 Welcome!\`,
      \`Aaiye \${pushName} ji! 🎉 Khush aaye!\`,
      \`Assalam o Alaikum \${pushName}! ☀️\`
    ];
    const reply = greetings[Math.floor(Math.random() * greetings.length)];
    await sock.sendMessage(chatId, { text: reply }, { quoted: message });
  }
};`.trim(),

    joke: (cmd, desc, ownerOnly, groupOnly, category) => `
export default {
  command: '${cmd}',
  aliases: ['lol','funny'],
  category: '${category}',
  description: '${desc}',
  usage: '.${cmd}',
  ownerOnly: ${ownerOnly},
  groupOnly: ${groupOnly},
  handler: async (sock, message, args, ctx) => {
    const chatId = message.key.remoteJid;
    const jokes = [
      '😂 Teacher: "2+2 kya hota hai?" Student: "Sir, calculator lana bhool gaya!"',
      '😂 Doctor ne kaha: "Rozana 8 glass pani piyo." Patient: "Doktor, main submarine nahi hun!"',
      '😂 Bivi ne poocha: "Mujhse pyar karte ho?" Pati: "Wifi connected hai na!"',
      '😂 Exam mein likha: "Jaanta nahi." Teacher ne likha: "Main bhi."',
      '😂 Ek banda ATM gaya, machine ne kaha: "Insufficient funds." Banda bola: "Mera ya tumhara?"',
      '😂 Boss: "Tum bohot ghair-zimmedar ho!" Banda: "Shukriya, consistency meri khobi hai!"',
      '😂 Maa: "Beta padhai karo." Beta: "Maa, Google bhi toh free hai!"'
    ];
    const joke = jokes[Math.floor(Math.random() * jokes.length)];
    await sock.sendMessage(chatId, { text: joke }, { quoted: message });
  }
};`.trim(),

    quote: (cmd, desc, ownerOnly, groupOnly, category) => `
export default {
  command: '${cmd}',
  aliases: ['aqwal','soch'],
  category: '${category}',
  description: '${desc}',
  usage: '.${cmd}',
  ownerOnly: ${ownerOnly},
  groupOnly: ${groupOnly},
  handler: async (sock, message, args, ctx) => {
    const chatId = message.key.remoteJid;
    const quotes = [
      '🌟 "Zindagi mein haar jayenge woh log, jo darne se pehle hi haar maan lete hain."',
      '💡 "Kamyabi wahan milti hai jahan mehnat aur sabr saath chalte hain."',
      '🔥 "Jo galti karna chhorte hain woh seekhna bhi chhor dete hain."',
      '⚡ "Manzil dur nahi, bas hausla buland rakhna hai."',
      '🌈 "Andhera kitna bhi ghera ho, ek shama kaafi hoti hai."',
      '💎 "Waqt barbad mat karo, waqt hi daulat hai."',
      '🦅 "Girke uthna hi insaan ko insaan banata hai."'
    ];
    const q = quotes[Math.floor(Math.random() * quotes.length)];
    await sock.sendMessage(chatId, { text: q }, { quoted: message });
  }
};`.trim(),

    time: (cmd, desc, ownerOnly, groupOnly, category) => `
export default {
  command: '${cmd}',
  aliases: ['waqt','clock'],
  category: '${category}',
  description: '${desc}',
  usage: '.${cmd}',
  ownerOnly: ${ownerOnly},
  groupOnly: ${groupOnly},
  handler: async (sock, message, args, ctx) => {
    const chatId = message.key.remoteJid;
    const now = new Date();
    const pkTime = now.toLocaleString('en-PK', { timeZone: 'Asia/Karachi', hour12: true });
    const day = now.toLocaleDateString('ur-PK', { timeZone: 'Asia/Karachi', weekday: 'long' });
    await sock.sendMessage(chatId, {
      text: \`🕐 *Pakistan Time*\\n\\n📅 Tarikh: \${now.toLocaleDateString('en-PK', { timeZone: 'Asia/Karachi' })}\\n⏰ Waqt: \${pkTime}\\n📆 Din: \${day}\`
    }, { quoted: message });
  }
};`.trim(),

    echo: (cmd, desc, ownerOnly, groupOnly, category) => `
export default {
  command: '${cmd}',
  aliases: ['repeat','dobara'],
  category: '${category}',
  description: '${desc}',
  usage: '.${cmd} <message>',
  ownerOnly: ${ownerOnly},
  groupOnly: ${groupOnly},
  handler: async (sock, message, args, ctx) => {
    const chatId = message.key.remoteJid;
    const text = args.join(' ');
    if (!text) return sock.sendMessage(chatId, { text: '❗ Koi message likhein: .${cmd} Hello' }, { quoted: message });
    await sock.sendMessage(chatId, { text: \`🔁 \${text}\` }, { quoted: message });
  }
};`.trim(),

    random: (cmd, desc, ownerOnly, groupOnly, category) => `
export default {
  command: '${cmd}',
  aliases: ['pick','choice'],
  category: '${category}',
  description: '${desc}',
  usage: '.${cmd} option1 | option2 | option3',
  ownerOnly: ${ownerOnly},
  groupOnly: ${groupOnly},
  handler: async (sock, message, args, ctx) => {
    const chatId = message.key.remoteJid;
    const text = args.join(' ');
    if (!text.includes('|')) return sock.sendMessage(chatId, { text: '❗ Options | se alag karein: .${cmd} Haan | Nahi | Shayad' }, { quoted: message });
    const options = text.split('|').map(o => o.trim()).filter(Boolean);
    const picked = options[Math.floor(Math.random() * options.length)];
    await sock.sendMessage(chatId, { text: \`🎲 *Random Choice:*\\n\\n✅ \${picked}\` }, { quoted: message });
  }
};`.trim(),

    calc: (cmd, desc, ownerOnly, groupOnly, category) => `
export default {
  command: '${cmd}',
  aliases: ['hisab','math'],
  category: '${category}',
  description: '${desc}',
  usage: '.${cmd} 2+2',
  ownerOnly: ${ownerOnly},
  groupOnly: ${groupOnly},
  handler: async (sock, message, args, ctx) => {
    const chatId = message.key.remoteJid;
    const expr = args.join(' ').replace(/[^0-9+\\-*/().\\s]/g, '');
    if (!expr) return sock.sendMessage(chatId, { text: '❗ Expression likhein: .${cmd} 5*10+3' }, { quoted: message });
    try {
      const result = Function(\`"use strict"; return (\${expr})\`)();
      await sock.sendMessage(chatId, { text: \`🧮 *Calculator*\\n\\n📝 \${expr}\\n\\n✅ Jawab: *\${result}*\` }, { quoted: message });
    } catch {
      await sock.sendMessage(chatId, { text: '❌ Galat expression!' }, { quoted: message });
    }
  }
};`.trim(),

    info: (cmd, desc, ownerOnly, groupOnly, category) => `
export default {
  command: '${cmd}',
  aliases: ['detail','batao'],
  category: '${category}',
  description: '${desc}',
  usage: '.${cmd}',
  ownerOnly: ${ownerOnly},
  groupOnly: ${groupOnly},
  handler: async (sock, message, args, ctx) => {
    const chatId = message.key.remoteJid;
    const pushName = message.pushName || 'User';
    const sender = (message.key.participant || message.key.remoteJid).replace('@s.whatsapp.net','');
    const isGroup = chatId.endsWith('@g.us');
    await sock.sendMessage(chatId, {
      text: \`ℹ️ *${cmd.toUpperCase()} INFO*\\n\\n👤 Naam: \${pushName}\\n📞 Number: \${sender}\\n💬 Chat: \${isGroup ? 'Group' : 'Private'}\\n⏰ Waqt: \${new Date().toLocaleString('en-PK', { timeZone: 'Asia/Karachi' })}\\n\\n${desc}\`
    }, { quoted: message });
  }
};`.trim(),

    warn: (cmd, desc, ownerOnly, groupOnly, category) => `
import fs from 'fs';
const WARN_FILE = './data/warnings.json';
function loadWarns() { try { return JSON.parse(fs.readFileSync(WARN_FILE,'utf8')); } catch { return {}; } }
function saveWarns(d) { fs.writeFileSync(WARN_FILE, JSON.stringify(d,null,2)); }

export default {
  command: '${cmd}',
  aliases: ['warning','khabardar'],
  category: '${category}',
  description: '${desc}',
  usage: '.${cmd} @user',
  ownerOnly: ${ownerOnly},
  groupOnly: true,
  handler: async (sock, message, args, ctx) => {
    const chatId = message.key.remoteJid;
    const mentioned = message.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0];
    if (!mentioned) return sock.sendMessage(chatId, { text: '❗ Kisi ko mention karein: .${cmd} @user' }, { quoted: message });
    const warns = loadWarns();
    const key = \`\${chatId}_\${mentioned}\`;
    warns[key] = (warns[key] || 0) + 1;
    saveWarns(warns);
    const count = warns[key];
    await sock.sendMessage(chatId, {
      text: \`⚠️ *WARNING \${count}/3*\\n\\n@\${mentioned.replace('@s.whatsapp.net','')} ko warning mili!\\n${desc}\`,
      mentions: [mentioned]
    }, { quoted: message });
    if (count >= 3) {
      try { await sock.groupParticipantsUpdate(chatId, [mentioned], 'remove'); warns[key]=0; saveWarns(warns); } catch {}
    }
  }
};`.trim(),

    rules: (cmd, desc, ownerOnly, groupOnly, category) => `
export default {
  command: '${cmd}',
  aliases: ['qanoon','rule'],
  category: '${category}',
  description: '${desc}',
  usage: '.${cmd}',
  ownerOnly: ${ownerOnly},
  groupOnly: ${groupOnly},
  handler: async (sock, message, args, ctx) => {
    const chatId = message.key.remoteJid;
    await sock.sendMessage(chatId, {
      text: \`📋 *GROUP RULES*\\n\\n1️⃣ Izzat se baat karein\\n2️⃣ Spam bilkul nahi\\n3️⃣ Links admin se ijazat le kar bhejein\\n4️⃣ Off-topic baatein mat karein\\n5️⃣ Admin ki baat manein\\n\\n⚠️ In rules ki khilaf warzi par action liya jayega!\\n\\n_${desc}_\`
    }, { quoted: message });
  }
};`.trim(),

    link: (cmd, desc, ownerOnly, groupOnly, category) => `
export default {
  command: '${cmd}',
  aliases: ['url','website'],
  category: '${category}',
  description: '${desc}',
  usage: '.${cmd}',
  ownerOnly: ${ownerOnly},
  groupOnly: ${groupOnly},
  handler: async (sock, message, args, ctx) => {
    const chatId = message.key.remoteJid;
    await sock.sendMessage(chatId, {
      text: \`🔗 *LINKS*\\n\\n📺 YouTube: https://youtube.com\\n📸 Instagram: https://instagram.com\\n💬 WhatsApp Channel: https://whatsapp.com/channel/0029VbDot3BFMqrR3e2UhR11\\n\\n_${desc}_\`
    }, { quoted: message });
  }
};`.trim(),

    tag: (cmd, desc, ownerOnly, groupOnly, category) => `
export default {
  command: '${cmd}',
  aliases: ['tagall','sabko'],
  category: '${category}',
  description: '${desc}',
  usage: '.${cmd} [message]',
  ownerOnly: ${ownerOnly},
  groupOnly: true,
  handler: async (sock, message, args, ctx) => {
    const chatId = message.key.remoteJid;
    try {
      const meta = await sock.groupMetadata(chatId);
      const members = meta.participants.map(p => p.id);
      const text = args.join(' ') || '${desc}';
      const mentions = members.map(m => \`@\${m.split('@')[0]}\`).join(' ');
      await sock.sendMessage(chatId, {
        text: \`📢 *\${text}*\\n\\n\${mentions}\`,
        mentions: members
      }, { quoted: message });
    } catch (e) {
      await sock.sendMessage(chatId, { text: '❌ Group info le nahi saka!' }, { quoted: message });
    }
  }
};`.trim(),

    kick: (cmd, desc, ownerOnly, groupOnly, category) => `
export default {
  command: '${cmd}',
  aliases: ['remove','nikal'],
  category: '${category}',
  description: '${desc}',
  usage: '.${cmd} @user',
  ownerOnly: ${ownerOnly},
  groupOnly: true,
  handler: async (sock, message, args, ctx) => {
    const chatId = message.key.remoteJid;
    const mentioned = message.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0];
    if (!mentioned) return sock.sendMessage(chatId, { text: '❗ Kisi ko mention karein' }, { quoted: message });
    try {
      await sock.groupParticipantsUpdate(chatId, [mentioned], 'remove');
      await sock.sendMessage(chatId, { text: \`✅ @\${mentioned.split('@')[0]} ko nikaal diya gaya!\\n${desc}\`, mentions: [mentioned] }, { quoted: message });
    } catch {
      await sock.sendMessage(chatId, { text: '❌ Nikaal nahi saka! Bot admin hai?' }, { quoted: message });
    }
  }
};`.trim(),

    count: (cmd, desc, ownerOnly, groupOnly, category) => `
export default {
  command: '${cmd}',
  aliases: ['gino','number'],
  category: '${category}',
  description: '${desc}',
  usage: '.${cmd}',
  ownerOnly: ${ownerOnly},
  groupOnly: true,
  handler: async (sock, message, args, ctx) => {
    const chatId = message.key.remoteJid;
    try {
      const meta = await sock.groupMetadata(chatId);
      await sock.sendMessage(chatId, {
        text: \`📊 *GROUP COUNT*\\n\\n👥 Members: \${meta.participants.length}\\n👑 Admins: \${meta.participants.filter(p=>p.admin).length}\\n👤 Regular: \${meta.participants.filter(p=>!p.admin).length}\\n\\n_${desc}_\`
      }, { quoted: message });
    } catch {
      await sock.sendMessage(chatId, { text: '❌ Info nahi mili!' }, { quoted: message });
    }
  }
};`.trim(),
};

// ── Main generate function ─────────────────────────────────────────────────────
export function generateCommand({ name, description, category }) {
    const type = detectType(description);
    const ownerOnly = detectOwnerOnly(description);
    const groupOnly = detectGroupOnly(description);
    const cat = category || 'misc';
    const template = TEMPLATES[type] || TEMPLATES.text;
    return template(name.toLowerCase(), description, ownerOnly, groupOnly, cat);
}

// ── Save to plugins folder — with selfRepair validation ───────────────────────
export function saveCommand(name, code) {
    if (!fs.existsSync(PLUGINS_DIR)) fs.mkdirSync(PLUGINS_DIR, { recursive: true });
    const filename = `${name.toLowerCase()}.js`;
    const result = safeSavePlugin(filename, code);
    return { filePath: path.join(PLUGINS_DIR, filename), ...result };
}

// ── Pre-check: validate code before even saving ────────────────────────────────
export function preValidate(name, code) {
    return validateSyntax(code, `${name}.js`);
}

export function commandExists(name) {
    return fs.existsSync(path.join(PLUGINS_DIR, `${name.toLowerCase()}.js`));
}

export function getAllCustomCommands() {
    const metaPath = path.join(PLUGINS_DIR, '_custom_commands.json');
    try { return JSON.parse(fs.readFileSync(metaPath, 'utf8')); } catch { return []; }
}

export function saveCustomMeta(entry) {
    const metaPath = path.join(PLUGINS_DIR, '_custom_commands.json');
    const existing = getAllCustomCommands();
    existing.push({ ...entry, createdAt: new Date().toISOString() });
    fs.writeFileSync(metaPath, JSON.stringify(existing, null, 2));
}
