const shayari = [
  'محبت ہو تو اظہار ضروری نہیں\nآنکھیں بولتی ہیں جب الفاظ خاموش ہوں',
  'زندگی کی راہ میں\nجو تھامے تیرا ہاتھ\nوہی ہے اصل دوست',
  'تیری یاد میں آنکھیں نم ہیں\nتیری بات میں دل گم ہے\nتو نہیں تو کچھ نہیں',
  'ہر دل میں ایک کہانی ہوتی ہے\nہر سانس میں ایک زندگی ہوتی ہے\nجیو اس لمحے کو پوری طرح',
  'وقت گزر جاتا ہے\nیادیں رہ جاتی ہیں\nبس یہی حقیقت ہے'
];
export default {
  command: 'shayari2', aliases: ['urdupoetry','ghazal'],
  category: 'fun', description: 'اردو شاعری',
  usage: '.shayari2',
  handler: async (context) => {
    const { message, chatId, sock } = context;
    const s = shayari[Math.floor(Math.random()*shayari.length)];
    await sock.sendMessage(chatId, { text: `📜 *اردو شاعری*\n\n_\${s}_\n\n👑 ALPHA MD ` }, { quoted: message });
  }
};