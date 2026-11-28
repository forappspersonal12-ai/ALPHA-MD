export default {
  command: 'lowercase', aliases: ['lower','uncaps'],
  category: 'utility', description: 'Text کو lowercase میں بدلو',
  usage: '.lowercase <text>',
  handler: async (context) => {
    const { message, args, chatId, sock } = context;
    if (!args.length) return sock.sendMessage(chatId, { text: '❌ Example: .lowercase HELLO' }, { quoted: message });
    await sock.sendMessage(chatId, { text: args.join(' ').toLowerCase() }, { quoted: message });
  }
};