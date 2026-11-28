const facts = [
  '🦋 Butterflies اپنے پاؤں سے چکھتے ہیں!','🐙 Octopus کے 3 دل ہوتے ہیں!',
  '🍯 شہد کبھی خراب نہیں ہوتی — 3000 سال پرانی شہد بھی کھانے کے قابل ہے!',
  '🧲 Gold non-magnetic ہوتا ہے!','🌊 سمندر کا صرف 5% حصہ explore ہوا ہے!',
  '🐬 Dolphins نام سے پکارے جاتے ہیں — دوسرے dolphins کو!',
  '🌙 چاند پر آواز نہیں چلتی کیونکہ وہاں ہوا نہیں!',
  '🦈 Sharks کی ہڈیاں نہیں ہوتیں — صرف cartilage!',
  '🧠 Human brain خود کو دردناک نہیں محسوس کر سکتا!'
];
export default {
  command: 'funfact', aliases: ['amazingfact','fact2'],
  category: 'fun', description: 'Amazing fun facts',
  usage: '.funfact',
  handler: async (context) => {
    const { message, chatId, sock } = context;
    const f = facts[Math.floor(Math.random()*facts.length)];
    await sock.sendMessage(chatId, { text: `🤯 *Fun Fact!*\n\n\${f}\n\n👑 ALPHA MD` }, { quoted: message });
  }
};