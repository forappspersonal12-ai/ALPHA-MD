export default {
  command: 'percentage', aliases: ['percent','pct'],
  category: 'utility', description: 'Percentage calculate کرو',
  usage: '.percentage <value> <total>',
  handler: async (context) => {
    const { message, args, chatId, sock } = context;
    const [v, t] = args.map(Number);
    if (!v || !t || isNaN(v) || isNaN(t) || t === 0) return sock.sendMessage(chatId, { text: '❌ Example: .percentage 45 200\n(45 out of 200 = ?)' }, { quoted: message });
    const pct = ((v/t)*100).toFixed(2);
    await sock.sendMessage(chatId, { text: `📊 *Percentage:*\n\n\${v} / \${t} = *\${pct}%*` }, { quoted: message });
  }
};