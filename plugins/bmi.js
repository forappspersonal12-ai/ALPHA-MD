export default {
    command: 'bmi',
    category: 'tools',
    description: 'Body Mass Index calculator',
    usage: '.bmi <weight kg> <height cm>   e.g. .bmi 70 175',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const kg = parseFloat(args[0]);
        let h = parseFloat(args[1]);
        if (!kg || !h || kg < 10 || kg > 400) {
            return sock.sendMessage(chatId, { text: '⚖️ Usage: .bmi <kg> <cm>\nExample: .bmi 70 175' }, { quoted: message });
        }
        if (h < 3) h *= 100; // allow metres (1.75)
        const m = h / 100;
        const bmi = kg / (m * m);
        const [cat, icon] = bmi < 18.5 ? ['Underweight', '🔵'] : bmi < 25 ? ['Normal', '🟢'] : bmi < 30 ? ['Overweight', '🟠'] : ['Obese', '🔴'];
        const lo = (18.5 * m * m).toFixed(1), hi = (24.9 * m * m).toFixed(1);
        await sock.sendMessage(chatId, {
            text: `⚖️ *BMI Result*\n\n${icon} *${bmi.toFixed(1)}* — ${cat}\n\n🎯 Healthy weight for ${Math.round(h)} cm: *${lo} – ${hi} kg*\n\n_General guide only, not medical advice._`
        }, { quoted: message });
    }
};
