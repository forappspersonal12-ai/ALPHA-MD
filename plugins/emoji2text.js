export default {
  command: 'emoji2text', aliases: ['demoji','removeemoji'],
  category: 'utility', description: 'Message سے emojis remove کرو',
  usage: '.emoji2text <text>',
  handler: async (context) => {
    const { message, args, chatId, sock } = context;
    if (!args.length) return sock.sendMessage(chatId, { text: '❌ Example: .emoji2text hello 😊 world 🔥' }, { quoted: message });
    const text = args.join(' ');
    const clean = text.replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu,'').trim();
    await sock.sendMessage(chatId, { text: `✍️ *Without Emojis:*\n\n\${clean || '(سب emojis تھے!)' }` }, { quoted: message });
  }
};