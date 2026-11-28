export default {
  command: 'morse', aliases: ['morse2text','text2morse'],
  category: 'utility', description: 'Text کو Morse Code میں بدلو',
  usage: '.morse <text>',
  handler: async (context) => {
    const { message, args, chatId, sock } = context;
    if (!args.length) return sock.sendMessage(chatId, { text: '❌ Text دو\nExample: .morse hello' }, { quoted: message });
    const map = { A:'.-',B:'-...',C:'-.-.',D:'-..',E:'.',F:'..-.',G:'--.',H:'....',I:'..',J:'.---',K:'-.-',L:'.-..',M:'--',N:'-.',O:'---',P:'.--.',Q:'--.-',R:'.-.',S:'...',T:'-',U:'..-',V:'...-',W:'.--',X:'-..-',Y:'-.--',Z:'--..',0:'-----',1:'.----',2:'..---',3:'...--',4:'....-',5:'.....',6:'-....',7:'--...',8:'---..',9:'----.' };
    const text = args.join(' ').toUpperCase();
    const morse = text.split('').map(c => c === ' ' ? '/' : (map[c] || c)).join(' ');
    await sock.sendMessage(chatId, { text: `📡 *Morse Code:*\n\n\`${morse}\`` }, { quoted: message });
  }
};