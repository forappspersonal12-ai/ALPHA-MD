export default {
  command: 'rng', aliases: ['random','randnum'],
  category: 'utility', description: 'Random number generate کرو',
  usage: '.rng [min] [max]',
  handler: async (context) => {
    const { message, args, chatId, sock } = context;
    const min = parseInt(args[0]) || 1;
    const max = parseInt(args[1]) || 100;
    if (min >= max) return sock.sendMessage(chatId, { text: '❌ Min max سے چھوٹا ہونا چاہیے' }, { quoted: message });
    const num = Math.floor(Math.random() * (max - min + 1)) + min;
    await sock.sendMessage(chatId, { text: `🎲 *Random Number:*\n\n🔢 *${num}*\n\nRange: ${min} - ${max}` }, { quoted: message });
  }
};