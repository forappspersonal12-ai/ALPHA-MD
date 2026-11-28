const stories = [
  '👦➡️🏫📚😴➡️🏠🍕😊','👩💼➡️☕📱💰🏆😎','👨🌱💧☀️🌳🐦😇',
  '🧒🎮😤👩‍👦❌📚✅🏅','👦❤️👧💌💍👰🤵🎊'
];
export default {
  command: 'emojistory', aliases: ['emojitale','emojimovie'],
  category: 'fun', description: 'Emoji story — کیا سمجھے؟ 😄',
  usage: '.emojistory',
  handler: async (context) => {
    const { message, chatId, sock } = context;
    const s = stories[Math.floor(Math.random()*stories.length)];
    await sock.sendMessage(chatId, { text: `📖 *Emoji Story:*\n\n\${s}\n\n❓ کیا سمجھے؟ Reply کرو!\n\n👑 ALPHA MD` }, { quoted: message });
  }
};