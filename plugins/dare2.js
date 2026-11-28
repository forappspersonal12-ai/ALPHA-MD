const dares = [
  'اگلے message کو caps lock میں لکھو!',
  'اپنے profile pic کو 24 گھنٹے کے لیے بدلو',
  'اس group میں ایک شرمناک confession کرو',
  'کسی random contact کو voice note بھیجو',
  '5 لوگوں کو اس bot کے بارے میں بتاؤ',
  'اپنا favorite گانا گا کر voice note بھیجو',
  'اگلے 10 messages میں صرف emoji use کرو'
];
export default {
  command: 'dare2', aliases: ['darepk','darewali'],
  category: 'fun', description: 'اردو Dare challenge',
  usage: '.dare2',
  handler: async (context) => {
    const { message, chatId, sock } = context;
    const d = dares[Math.floor(Math.random()*dares.length)];
    await sock.sendMessage(chatId, { text: `🔥 *Dare:*\n\n✅ \${d}` }, { quoted: message });
  }
};