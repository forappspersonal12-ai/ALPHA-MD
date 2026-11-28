export default {
  command: 'wordcount', aliases: ['wc','countword'],
  category: 'utility', description: 'Message میں words اور characters count کرو',
  usage: '.wordcount <text>  یا reply کرو',
  handler: async (context) => {
    const { message, args, chatId, sock } = context;
    const quoted = message.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    const text = quoted?.conversation || quoted?.extendedTextMessage?.text || args.join(' ');
    if (!text) return sock.sendMessage(chatId, { text: '❌ Text دو یا کسی message پر reply کرو' }, { quoted: message });
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    const chars = text.length;
    const charsNoSpace = text.replace(/\s/g,'').length;
    const lines = text.split('\n').length;
    const sentences = text.split(/[.!?]+/).filter(Boolean).length;
    await sock.sendMessage(chatId, { text: `📊 *Text Analysis:*\n\n📝 Words: *${words}*\n🔤 Characters: *${chars}*\n📄 Without spaces: *${charsNoSpace}*\n📋 Lines: *${lines}*\n💬 Sentences: *${sentences}*` }, { quoted: message });
  }
};