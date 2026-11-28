export default {
  command: 'reverse', aliases: ['rev','flip_text'],
  category: 'fun', description: 'Text الٹا کرو',
  usage: '.reverse <text>',
  handler: async (context) => {
    const { message, args, chatId, sock } = context;
    if (!args.length) return sock.sendMessage(chatId, { text: '❌ Example: .reverse hello world' }, { quoted: message });
    const text = args.join(' ');
    const reversed = text.split('').reverse().join('');
    await sock.sendMessage(chatId, { text: `🔄 *Reversed Text:*\n\n${reversed}` }, { quoted: message });
  }
};