export default {
  command: 'lovecalc', aliases: ['lovepercentage','lovematch'],
  category: 'fun', description: 'Love percentage calculate کرو 💕',
  usage: '.lovecalc <name1> | <name2>',
  handler: async (context) => {
    const { message, args, chatId, sock } = context;
    const text = args.join(' ');
    const parts = text.split('|');
    if (parts.length < 2) return sock.sendMessage(chatId, { text: '❌ Example: .lovecalc Ali | Sara' }, { quoted: message });
    const n1 = parts[0].trim(), n2 = parts[1].trim();
    const seed = (n1+n2).split('').reduce((a,c)=>a+c.charCodeAt(0),0);
    const pct = ((seed * 7 + 13) % 91) + 10;
    const emoji = pct >= 80 ? '💑🔥 Perfect Match!' : pct >= 60 ? '💕 Great Match!' : pct >= 40 ? '💝 Good Chance!' : '💔 Hmm...';
    await sock.sendMessage(chatId, { text: `💘 *Love Calculator*\n\n👤 \${n1} + 👤 \${n2}\n\n❤️ Love: *\${pct}%*\n\${emoji}\n\n👑 ALPHA MD` }, { quoted: message });
  }
};