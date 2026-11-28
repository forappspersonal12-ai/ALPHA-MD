const quotes = [
  '🔥 "خود پر یقین رکھو — کامیابی ضرور ملے گی"','⭐ "محنت کبھی ضائع نہیں ہوتی"',
  '💪 "ہار مانو تو شکست ہے، لڑتے رہو تو جیت ہے"','🌟 "ہر رات کے بعد صبح آتی ہے"',
  '🚀 "چھوٹے چھوٹے قدم بھی بڑی منزل تک لے جاتے ہیں"','💡 "مشکلیں طاقتور انسانوں کو ملتی ہیں"',
  '🏆 "آج کا دن کبھی واپس نہیں آئے گا — اسے بہترین بناؤ"'
];
export default {
  command: 'motivation', aliases: ['quote2','inspire'],
  category: 'fun', description: 'Motivational quote لو',
  usage: '.motivation',
  handler: async (context) => {
    const { message, chatId, sock } = context;
    const q = quotes[Math.floor(Math.random()*quotes.length)];
    await sock.sendMessage(chatId, { text: `💫 *Motivation:*\n\n\${q}\n\n👑 ALPHA MD` }, { quoted: message });
  }
};