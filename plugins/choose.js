export default {
  command: 'choose', aliases: ['pick','select'],
  category: 'fun', description: 'Options میں سے random choice کرو',
  usage: '.choose option1 | option2 | option3',
  handler: async (context) => {
    const { message, args, chatId, sock } = context;
    const text = args.join(' ');
    const opts = text.split('|').map(s => s.trim()).filter(Boolean);
    if (opts.length < 2) return sock.sendMessage(chatId, { text: '❌ کم از کم 2 options دو\nExample: .choose tea | coffee | water' }, { quoted: message });
    const pick = opts[Math.floor(Math.random() * opts.length)];
    await sock.sendMessage(chatId, { text: `🎯 *میری Choice:*\n\n✅ *${pick}*\n\nOptions تھے: ${opts.map((o,i)=>`${i+1}. ${o}`).join(', ')}` }, { quoted: message });
  }
};