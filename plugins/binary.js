export default {
  command: 'binary', aliases: ['bin','tobinary'],
  category: 'utility', description: 'Text کو Binary میں بدلو',
  usage: '.binary <text>',
  handler: async (context) => {
    const { message, args, chatId, sock } = context;
    if (!args.length) return sock.sendMessage(chatId, { text: '❌ Example: .binary hello' }, { quoted: message });
    const text = args.join(' ');
    const bin = text.split('').map(c => c.charCodeAt(0).toString(2).padStart(8,'0')).join(' ');
    await sock.sendMessage(chatId, { text: `💻 *Binary Code:*\n\n\`${bin}\`` }, { quoted: message });
  }
};