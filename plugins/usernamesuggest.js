const adj = ['cool','dark','fire','king','boss','pro','elite','ghost','shadow','storm'];
const nouns = ['warrior','hunter','slayer','rider','wolf','eagle','lion','hawk','blade','ninja'];
export default {
  command: 'username', aliases: ['suggestname','nameidea'],
  category: 'fun', description: 'Username suggestions لو',
  usage: '.username',
  handler: async (context) => {
    const { message, chatId, sock } = context;
    const suggestions = Array.from({length:8}, () => {
      const a = adj[Math.floor(Math.random()*adj.length)];
      const n = nouns[Math.floor(Math.random()*nouns.length)];
      const num = Math.floor(Math.random()*999);
      return `${a}_${n}_${num}`;
    });
    await sock.sendMessage(chatId, { text: `💡 *Username Suggestions:*\n\n${suggestions.map((s,i)=>`${i+1}. \`${s}\``).join('\n')}\n\n👑 ALPHA MD` }, { quoted: message });
  }
};
