export default {
  command: 'colorinfo', aliases: ['color','hexcolor'],
  category: 'utility', description: 'HEX color کی info دیکھو',
  usage: '.colorinfo #FF5733',
  handler: async (context) => {
    const { message, args, chatId, sock } = context;
    const hex = (args[0]||'').replace('#','');
    if (!hex || !/^[0-9A-Fa-f]{6}$/.test(hex)) return sock.sendMessage(chatId, { text: '❌ Valid HEX دو\nExample: .colorinfo #FF5733' }, { quoted: message });
    const r = parseInt(hex.slice(0,2),16), g = parseInt(hex.slice(2,4),16), b = parseInt(hex.slice(4,6),16);
    const brightness = (r*299+g*587+b*114)/1000;
    await sock.sendMessage(chatId, { text: `🎨 *Color Info*\n\n🔷 HEX: #\${hex.toUpperCase()}\n🔴 Red: \${r}\n🟢 Green: \${g}\n🔵 Blue: \${b}\n☀️ Brightness: \${brightness.toFixed(1)} (\${brightness>128?'Light':'Dark'})` }, { quoted: message });
  }
};