export default {
  command: 'hex', aliases: ['tohex','hexcode'],
  category: 'utility', description: 'Text کو Hexadecimal میں بدلو',
  usage: '.hex <text>',
  handler: async (context) => {
    const { message, args, chatId, sock } = context;
    if (!args.length) return sock.sendMessage(chatId, { text: '❌ Example: .hex hello' }, { quoted: message });
    const text = args.join(' ');
    const hex = text.split('').map(c => c.charCodeAt(0).toString(16).padStart(2,'0')).join(' ');
    await sock.sendMessage(chatId, { text: `🔢 *Hex Code:*\n\n\`\${hex}\`` }, { quoted: message });
  }
};