export default {
  command: 'palindrome', aliases: ['ispalindrome','palcheck'],
  category: 'utility', description: 'Check کرو کیا word palindrome ہے',
  usage: '.palindrome <word>',
  handler: async (context) => {
    const { message, args, chatId, sock } = context;
    if (!args[0]) return sock.sendMessage(chatId, { text: '❌ Example: .palindrome racecar' }, { quoted: message });
    const word = args.join(' ').toLowerCase().replace(/[^a-z0-9]/g,'');
    const rev = word.split('').reverse().join('');
    const is = word === rev;
    await sock.sendMessage(chatId, { text: `🔍 *Palindrome Check:*\n\nWord: *\${args.join(' ')}*\n\n\${is ? '✅ YES! یہ Palindrome ہے! 🎉' : '❌ NO! یہ Palindrome نہیں'}` }, { quoted: message });
  }
};