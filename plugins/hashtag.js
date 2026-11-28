export default {
  command: 'hashtag', aliases: ['tags','generatetags'],
  category: 'utility', description: 'Topic کے لیے hashtags generate کرو',
  usage: '.hashtag <topic>',
  handler: async (context) => {
    const { message, args, chatId, sock } = context;
    if (!args.length) return sock.sendMessage(chatId, { text: '❌ Example: .hashtag cricket pakistan' }, { quoted: message });
    const topic = args.join(' ').replace(/\s+/g,'_').toLowerCase();
    const words = args.map(w => w.toLowerCase());
    const tags = [
      `#\${topic}`, `#\${words[0]}`, `#\${words.join('')}`,
      `#\${topic}_viral`, `#\${words[0]}_daily`, `#trending_\${words[0]}`,
      `#\${topic}2026`, `#\${words[0]}lover`, `#best_\${topic}`, `#\${topic}_pk`
    ];
    await sock.sendMessage(chatId, { text: `#️⃣ *Hashtags for "\${args.join(' ')}":*\n\n\${tags.join('  ')}` }, { quoted: message });
  }
};