import fs from 'fs';

export default {
  command: 'create',
  category: 'admin',
  description: 'Create new command plugin',

  async handler(sock, message, args, context) {

    const name = args[0];
    if (!name) return sock.sendMessage(context.chatId, { text: 'Usage: .create <name>' });

    const path = `./plugins/${name}.js`;

    if (fs.existsSync(path)) {
      return sock.sendMessage(context.chatId, { text: 'Already exists' });
    }

    const template = `
export default {
  command: '${name}',
  category: 'user',

  async handler(sock, message, args, context) {
    await sock.sendMessage(context.chatId, { text: '${name} working ✅' });
  }
};
`;

    fs.writeFileSync(path, template.trim());

    await sock.sendMessage(context.chatId, {
      text: '✅ Command created'
    });

  }
};