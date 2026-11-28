export default {
  command: 'age', aliases: ['myage','calculateage'],
  category: 'utility', description: 'Age calculate کرو',
  usage: '.age <YYYY-MM-DD>',
  handler: async (context) => {
    const { message, args, chatId, sock } = context;
    if (!args[0]) return sock.sendMessage(chatId, { text: '❌ Example: .age 2000-05-15' }, { quoted: message });
    const dob = new Date(args[0]);
    if (isNaN(dob)) return sock.sendMessage(chatId, { text: '❌ Date format: YYYY-MM-DD' }, { quoted: message });
    const now = new Date();
    let years = now.getFullYear()-dob.getFullYear();
    let months = now.getMonth()-dob.getMonth();
    let days = now.getDate()-dob.getDate();
    if (days < 0) { months--; days += 30; }
    if (months < 0) { years--; months += 12; }
    const totalDays = Math.floor((now-dob)/86400000);
    await sock.sendMessage(chatId, { text: `🎂 *Age Calculator*\n\n📅 DOB: \${args[0]}\n\n🎉 Age: *\${years} years, \${months} months, \${days} days*\n\n📊 Total days: *\${totalDays.toLocaleString()}*\n\n👑 ALPHA MD` }, { quoted: message });
  }
};