/**
 * ALPHA MD V4 — ALL COMMANDS MENU DESIGN
 * Menu renderer only. It does not register or change commands.
 */

const CATEGORY_ICONS = {
  general: '🌸', owner: '👑', admin: '🛡️', group: '👥', download: '📥',
  ai: '🤖', search: '🔎', apks: '📱', info: '📡', fun: '🎭',
  stalk: '👀', games: '🎮', images: '🖼️', menu: '📜', tools: '🛠️',
  stickers: '🧸', quotes: '💬', music: '🎵', utility: '📂', system: '⚙️',
  misc: '🧩'
};

const CATEGORY_ORDER = [
  'general', 'fun', 'tools', 'group', 'admin', 'owner', 'ai', 'search',
  'download', 'images', 'stickers', 'music', 'games', 'info', 'stalk',
  'quotes', 'utility', 'system', 'misc'
];

function categoryIcon(category) {
  return CATEGORY_ICONS[String(category || '').toLowerCase()] || '📂';
}

export function buildV4AllCommandsMenu({ CommandHandler, config, formatTime, formatUptime }) {
  const categories = Array.from(CommandHandler.categories.keys());
  const orderedCategories = [
    ...CATEGORY_ORDER.filter(category => categories.includes(category)),
    ...categories.filter(category => !CATEGORY_ORDER.includes(category))
  ];

  const botName = config.botName || 'ALPHA MD';
  const owner = config.botOwner || 'ALPHA MD';
  const version = config.version || '4.0.1';
  const prefixes = (config.prefixes || ['.']).join(' ');
  const total = CommandHandler.commands.size;

  let text = '';

  text += '𓋰━𓋰━𓋰━𓋰━𓋰╮\n';
  text += `┃ 𓆩♡ *${botName}* ♡𓆪\n`;
  text += '┗𓋰━𓋰━𓋰━𓋰━𓋰╯\n\n';

  text += '╭━━┫ 𝐀𝐋𝐋 𝐂𝐎𝐌𝐌𝐀𝐍𝐃𝐒\n';
  text += '┣━━━━━━━━━━━━━━━━━━━━┈⊷\n';
  text += `┃ 🌸 *BOT:* ${botName}\n`;
  text += `┃ 👑 *OWNER:* ${owner}\n`;
  text += `┃ 📦 *VERSION:* ${version}\n`;
  text += '┃ 📡 *PLATFORM:* WHATSAPP MD\n';
  text += `┃ ⚡ *COMMANDS:* ${total}\n`;
  text += `┃ ⏰ *TIME:* ${formatTime()}\n`;
  text += `┃ ⏱️ *UPTIME:* ${formatUptime()}\n`;
  text += `┃ ⌨️ *PREFIX:* ${prefixes}\n`;
  text += '┃\n';
  text += '┃ 𓆩🌸𓆪 `.menu`\n';
  text += '┃ 𓆩🌸𓆪 `.help`\n';
  text += '┃ 𓆩🌸𓆪 `.ping`\n';
  text += '┃ 𓆩🌸𓆪 `.jid`\n';
  text += '┃ 𓆩🌸𓆪 `.owner`\n';
  text += '┃ 𓆩🌸𓆪 `.botinfo`\n';
  text += '┗━━━━━━━━━━━━━━━━━━━━┈⊷\n\n';

  for (const category of orderedCategories) {
    const commands = CommandHandler.getCommandsByCategory(category);
    if (!commands.length) continue;

    text += `╭━━┫ ${categoryIcon(category)} *${String(category).toUpperCase()}* ┣\n`;
    text += '┣━━━━━━━━━━━━━━━━━━━━┈⊷\n';

    commands.forEach(command => {
      const disabled = CommandHandler.disabledCommands.has(command.toLowerCase());
      text += `┃ ${disabled ? '❌' : '𓆩🌸𓆪'} .${command}\n`;
    });

    text += '┗━━━━━━━━━━━━━━━━━━━━┈⊷\n\n';
  }

  text += '╭━━┫ 📢 𝐔𝐏𝐃𝐀𝐓𝐄 𝐂𝐇𝐀𝐍𝐍𝐄𝐋\n';
  text += '┣━━━━━━━━━━━━━━━━━━━━┈⊷\n';
  text += `┃ ${config.channelLink || ''}\n`;
  text += '┗━━━━━━━━━━━━━━━━━━━━┈⊷\n\n';
  text += `𓆩♡ *${botName}* • V${version} ♡𓆪`;

  return text;
}
