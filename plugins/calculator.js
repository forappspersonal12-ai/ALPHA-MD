export default {
  command: 'calculator', aliases: ['calc2','math2'],
  category: 'utility', description: 'Advanced calculator — expression calculate کرو',
  usage: '.calculator 2+2*10',
  handler: async (context) => {
    const { message, args, chatId, sock } = context;
    if (!args.length) return sock.sendMessage(chatId, { text: '❌ Example: .calculator 25*4+10/2' }, { quoted: message });
    try {
      const expr = args.join('').replace(/[^0-9+\-*/().%\s]/g,'');
      if (!expr) throw new Error('Invalid expression');
      const result = Function('"use strict"; return (' + expr + ')')();
      if (!isFinite(result)) throw new Error('Math error');
      await sock.sendMessage(chatId, { text: `🧮 *Calculator*\n\n📝 Expression: \`${expr}\`\n✅ Result: *${result}*` }, { quoted: message });
    } catch(e) {
      await sock.sendMessage(chatId, { text: '❌ Invalid expression!\nExample: .calculator 25*4+10/2' }, { quoted: message });
    }
  }
};
