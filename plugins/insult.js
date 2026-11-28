const insults = [
  '🤣 تم گھڑی دیکھ کر وقت پوچھتے ہو!','😆 تم آئینہ توڑ کر شکایت کرتے ہو!',
  '😂 بھینس کے آگے بین — لیکن بھینس زیادہ سمجھدار ہے!','🤪 تمہارا دماغ Google Maps سے بھی گم ہو جائے!',
  '😜 تم WiFi بند کمرے میں signal ڈھونڈتے ہو!','🤡 تمہاری IQ اور جوتے کا نمبر برابر ہے!'
];
export default {
  command: 'insult', aliases: ['roast','bakwas'],
  category: 'fun', description: 'مزاحیہ گالی (fun only!) 😂',
  usage: '.insult @user',
  handler: async (context) => {
    const { message, chatId, sock, sender } = context;
    const mentioned = message.message?.extendedTextMessage?.contextInfo?.mentionedJid;
    const target = (mentioned && mentioned[0]) || sender;
    const ins = insults[Math.floor(Math.random() * insults.length)];
    await sock.sendMessage(chatId, { text: `@\${target.split('@')[0]} 😂\n\n\${ins}`, mentions: [target] }, { quoted: message });
  }
};