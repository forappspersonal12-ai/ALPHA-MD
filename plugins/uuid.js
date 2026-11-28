import { randomUUID } from 'crypto';
export default {
  command: 'uuid', aliases: ['generateid','uniqueid'],
  category: 'utility', description: 'Unique ID (UUID) generate کرو',
  usage: '.uuid',
  handler: async (context) => {
    const { message, chatId, sock } = context;
    const ids = [randomUUID(), randomUUID(), randomUUID()];
    await sock.sendMessage(chatId, { text: `🆔 *Generated UUIDs:*\n\n${ids.map((id,i)=>`${i+1}. \`${id}\``).join('\n')}` }, { quoted: message });
  }
};
