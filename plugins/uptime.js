export default {
  command: 'uptime',
  category: 'system',
  description: 'Bot uptime',

  async handler(sock, message, args, context) {
    const seconds = process.uptime();
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);

    await sock.sendMessage(context.chatId, {
      text: `⏱ Uptime: ${h}h ${m}m`
    });
  }
};