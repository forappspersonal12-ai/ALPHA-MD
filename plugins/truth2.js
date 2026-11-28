const truths = [
  'آپ کی زندگی کی سب سے شرمناک بات کیا ہے?',
  'آپ نے آخری بار کس پر crush کیا?',
  'آپ کی سب سے بڑی کمزوری کیا ہے?',
  'کیا آپ نے کبھی دوست سے جھوٹ بولا?',
  'آپ نے آخری بار کیا چرایا?',
  'آپ کا سب سے بڑا راز کیا ہے?',
  'کیا آپ کو کوئی secret crush ہے?',
  'آپ نے کس کو سب سے زیادہ disappoint کیا?'
];
export default {
  command: 'truth2', aliases: ['sachwali','truthpk'],
  category: 'fun', description: 'اردو Truth question',
  usage: '.truth2',
  handler: async (context) => {
    const { message, chatId, sock } = context;
    const t = truths[Math.floor(Math.random()*truths.length)];
    await sock.sendMessage(chatId, { text: `🎭 *Truth:*\n\n❓ \${t}` }, { quoted: message });
  }
};