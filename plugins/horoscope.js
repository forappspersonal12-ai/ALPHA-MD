const signs = {aries:'♈',taurus:'♉',gemini:'♊',cancer:'♋',leo:'♌',virgo:'♍',libra:'♎',scorpio:'♏',sagittarius:'♐',capricorn:'♑',aquarius:'♒',pisces:'♓'};
const msgs = ['آج کا دن خوشیوں سے بھرا ہوگا! 🌟','کوئی خاص ملاقات ہو سکتی ہے آج 💫','مالی معاملات میں سوچ سمجھ کر قدم اٹھائیں 💰','محبت میں نئی شروعات ممکن ہے ❤️','صحت کا خیال رکھیں آج 💪','خوشخبری آنے والی ہے جلد! 🎉','دوستوں کا ساتھ آج خاص رہے گا 👥'];
export default {
  command: 'horoscope', aliases: ['zodiac','rashifal'],
  category: 'fun', description: 'Daily horoscope دیکھو',
  usage: '.horoscope <sign>  مثال: .horoscope leo',
  handler: async (context) => {
    const { message, args, chatId, sock } = context;
    const sign = args[0]?.toLowerCase();
    if (!sign || !signs[sign]) return sock.sendMessage(chatId, { text: `🔮 *Available Signs:*\n${Object.entries(signs).map(([k,v])=>`${v} ${k}`).join('  ')}` }, { quoted: message });
    const msg = msgs[Math.floor(Math.random()*msgs.length)];
    await sock.sendMessage(chatId, { text: `${signs[sign]} *${sign.charAt(0).toUpperCase()+sign.slice(1)} Horoscope*\n━━━━━━━━━━━━━━\n\n${msg}\n\n⭐ Lucky Number: ${Math.floor(Math.random()*99)+1}\n🎨 Lucky Color: ${['Red','Blue','Green','Gold','Purple','White'][Math.floor(Math.random()*6)]}\n👑 ALPHA MD` }, { quoted: message });
  }
};
