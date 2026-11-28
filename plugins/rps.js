export default {
  command: 'rps', aliases: ['rockpaperscissors','handgame'],
  category: 'fun', description: 'Rock Paper Scissors کھیلو',
  usage: '.rps <rock/paper/scissors>',
  handler: async (context) => {
    const { message, args, chatId, sock } = context;
    const choices = ['rock','paper','scissors'];
    const emojis = {rock:'🪨',paper:'📄',scissors:'✂️'};
    const user = args[0]?.toLowerCase();
    if (!choices.includes(user)) return sock.sendMessage(chatId, { text: '❌ Choose: rock, paper, or scissors\nExample: .rps rock' }, { quoted: message });
    const bot = choices[Math.floor(Math.random()*3)];
    const wins = {rock:'scissors',paper:'rock',scissors:'paper'};
    const result = user === bot ? '🤝 *Draw!*' : wins[user] === bot ? '🎉 *تم جیت گئے!*' : '💀 *Bot جیت گیا!*';
    await sock.sendMessage(chatId, { text: `✊ *Rock Paper Scissors*\n\nتم: \${emojis[user]} \${user}\nBot: \${emojis[bot]} \${bot}\n\n\${result}` }, { quoted: message });
  }
};