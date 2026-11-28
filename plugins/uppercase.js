export default {
  command: 'uppercase', aliases: ['upper','caps'],
  category: 'utility', description: 'Text کو UPPERCASE میں بدلو',
  usage: '.uppercase <text>',
  handler: async (context) => {
    const { message, args, chatId, sock } = context;
    if (!args.length) return sock.sendMessage(chatId, { text: '❌ Example: .uppercase hello' }, { quoted: message });
    await sock.sendMessage(chatId, { text: args.join(' ').toUpperCase() }, { quoted: message });
  }
};