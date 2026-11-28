const advices = [
  '💡 ہر مسئلے کا حل ہے — بس صبر سے کام لو','🌟 کامیابی محنت اور لگن سے ملتی ہے',
  '❤️ رشتوں کی قدر کرو — پیسہ آتا جاتا ہے','🧘 ہر روز کچھ نیا سیکھنے کی کوشش کرو',
  '💪 ناکامی سیڑھی ہے کامیابی کی','🌱 آج کا کام آج ہی کرو — کل پر مت چھوڑو',
  '🤝 دوستی میں سچائی سب سے اہم ہے','⭐ خود پر یقین رکھو — تم سب کر سکتے ہو'
];
export default {
  command: 'advice', aliases: ['naseehat','tip'],
  category: 'fun', description: 'Random life advice',
  usage: '.advice',
  handler: async (context) => {
    const { message, chatId, sock } = context;
    const a = advices[Math.floor(Math.random()*advices.length)];
    await sock.sendMessage(chatId, { text: `📖 *Life Advice:*\n\n\${a}\n\n👑 ALPHA MD` }, { quoted: message });
  }
};