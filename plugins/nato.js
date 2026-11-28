export default {
  command: 'nato', aliases: ['phonetic','alphabetnato'],
  category: 'utility', description: 'Text کو NATO Phonetic Alphabet میں بدلو',
  usage: '.nato <text>',
  handler: async (context) => {
    const { message, args, chatId, sock } = context;
    if (!args.length) return sock.sendMessage(chatId, { text: '❌ Example: .nato hello' }, { quoted: message });
    const nato = {A:'Alpha',B:'Bravo',C:'Charlie',D:'Delta',E:'Echo',F:'Foxtrot',G:'Golf',H:'Hotel',I:'India',J:'Juliet',K:'Kilo',L:'Lima',M:'Mike',N:'November',O:'Oscar',P:'Papa',Q:'Quebec',R:'Romeo',S:'Sierra',T:'Tango',U:'Uniform',V:'Victor',W:'Whiskey',X:'X-ray',Y:'Yankee',Z:'Zulu'};
    const text = args.join(' ').toUpperCase();
    const result = text.split('').map(c => nato[c] || (c === ' ' ? '/' : c)).join(' - ');
    await sock.sendMessage(chatId, { text: `📻 *NATO Phonetic:*\n\n${result}` }, { quoted: message });
  }
};