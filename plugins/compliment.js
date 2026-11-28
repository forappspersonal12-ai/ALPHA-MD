const compliments = [
  '✨ تم بہت ذہین ہو!','💪 تمہاری محنت قابل تعریف ہے!','😊 تمہاری مسکراہٹ سب کو خوش کرتی ہے!',
  '🌟 تم واقعی کمال ہو!','💡 تمہارے ideas بہت creative ہیں!','🏆 تم ہمیشہ best دیتے ہو!',
  '❤️ تم ایک بہترین انسان ہو!','🚀 تمہاری محبت بے مثال ہے!','🌹 تمہاری باتیں دل کو چھوتی ہیں!',
  '⭐ تم روز نئی بلندیاں چھوتے ہو!','🎯 تم بہت مضبوط ہو!','🌈 تمہاری موجودگی خوشی لاتی ہے!'
];
export default {
  command: 'compliment', aliases: ['praise','tarif'],
  category: 'fun', description: 'کسی کو compliment کرو',
  usage: '.compliment @user',
  handler: async (context) => {
    const { message, chatId, sock, sender } = context;
    const mentioned = message.message?.extendedTextMessage?.contextInfo?.mentionedJid;
    const target = (mentioned && mentioned[0]) || sender;
    const comp = compliments[Math.floor(Math.random() * compliments.length)];
    await sock.sendMessage(chatId, { text: `@\${target.split('@')[0]}\n\n\${comp}`, mentions: [target] }, { quoted: message });
  }
};