export default {
  command: 'countdown', aliases: ['timer2','countto'],
  category: 'utility', description: 'کسی date تک countdown دکھاؤ',
  usage: '.countdown <YYYY-MM-DD>',
  handler: async (context) => {
    const { message, args, chatId, sock } = context;
    if (!args[0]) return sock.sendMessage(chatId, { text: '❌ Example: .countdown 2026-12-31' }, { quoted: message });
    const target = new Date(args[0]);
    if (isNaN(target)) return sock.sendMessage(chatId, { text: '❌ Date format: YYYY-MM-DD' }, { quoted: message });
    const now = new Date();
    const diff = target - now;
    if (diff < 0) return sock.sendMessage(chatId, { text: '❌ یہ date گزر چکی ہے!' }, { quoted: message });
    const days = Math.floor(diff/86400000), hrs = Math.floor((diff%86400000)/3600000),
          mins = Math.floor((diff%3600000)/60000), secs = Math.floor((diff%60000)/1000);
    await sock.sendMessage(chatId, { text: `⏳ *Countdown to \${args[0]}:*\n\n📅 \${days} days\n⏰ \${hrs} hours\n⏱ \${mins} minutes\n🕐 \${secs} seconds\n\n👑 ALPHA MD` }, { quoted: message });
  }
};