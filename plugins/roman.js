export default {
  command: 'roman', aliases: ['toroman','romannum'],
  category: 'utility', description: 'Number کو Roman Numerals میں بدلو',
  usage: '.roman <number>',
  handler: async (context) => {
    const { message, args, chatId, sock } = context;
    const num = parseInt(args[0]);
    if (!num || num < 1 || num > 3999) return sock.sendMessage(chatId, { text: '❌ 1-3999 کے درمیان number دو' }, { quoted: message });
    const vals = [1000,900,500,400,100,90,50,40,10,9,5,4,1];
    const syms = ['M','CM','D','CD','C','XC','L','XL','X','IX','V','IV','I'];
    let result = '', n = num;
    for (let i = 0; i < vals.length; i++) while (n >= vals[i]) { result += syms[i]; n -= vals[i]; }
    await sock.sendMessage(chatId, { text: `🏛️ *Roman Numerals:*\n\n${num} = *${result}*` }, { quoted: message });
  }
};