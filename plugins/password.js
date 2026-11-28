export default {
  command: 'password', aliases: ['genpass','passgen'],
  category: 'utility', description: 'Random strong password generate کرو',
  usage: '.password [length]',
  handler: async (context) => {
    const { message, args, chatId, sock } = context;
    const len = parseInt(args[0]) || 16;
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-=[]{}|;:,.<>?';
    let pass = '';
    for (let i = 0; i < Math.min(len, 64); i++) pass += chars[Math.floor(Math.random() * chars.length)];
    await sock.sendMessage(chatId, { text: `🔐 *Generated Password*\n\n\`${pass}\`\n\n📏 Length: ${pass.length}\n⚠️ Save it somewhere safe!` }, { quoted: message });
  }
};