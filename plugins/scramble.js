export default {
  command: 'scramble', aliases: ['mixword','unscramble'],
  category: 'fun', description: 'Word کو scramble کرو',
  usage: '.scramble <word>',
  handler: async (context) => {
    const { message, args, chatId, sock } = context;
    if (!args[0]) return sock.sendMessage(chatId, { text: '❌ Example: .scramble hello' }, { quoted: message });
    const word = args[0];
    const arr = word.split('');
    for (let i = arr.length-1; i > 0; i--) { const j = Math.floor(Math.random()*(i+1)); [arr[i],arr[j]]=[arr[j],arr[i]]; }
    const scrambled = arr.join('');
    await sock.sendMessage(chatId, { text: `🔀 *Scrambled:*\n\nOriginal: \`${word}\`\nScrambled: \`${scrambled}\`\n\nکیا guess کر سکتے ہو؟ 😄` }, { quoted: message });
  }
};