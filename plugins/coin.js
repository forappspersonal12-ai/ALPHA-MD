export default {
  command: 'coin', aliases: ['flipcoin','toss'],
  category: 'fun', description: 'Coin flip کرو',
  usage: '.coin',
  handler: async (context) => {
    const { message, chatId, sock } = context;
    const r = Math.random() < 0.5;
    await sock.sendMessage(chatId, { text: `🪙 *Coin Flip!*\n\n${r ? '🦅 *HEADS!*' : '🦁 *TAILS!*'}` }, { quoted: message });
  }
};