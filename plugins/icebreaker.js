const Q = [
    'Agar aap ko ek din ke liye invisible hona mil jaye to sab se pehle kya karoge? 👻',
    'Aap ki life ka sab se funny embarrassing moment kaunsa tha? 😂',
    'Sirf ek khana zindagi bhar khana ho to kaunsa chunoge? 🍛',
    'Agar lottery lag jaye to pehla kaam kya karoge? 💰',
    'Aap ki sab se purani yaad kaunsi hai? 🧠',
    'Kaunsa superpower chahiye — udna ya time rokna? 🦸',
    'Aisi kaunsi cheez hai jo sab ko pasand hai magar aap ko nahi? 🤔',
    'Aap ka favourite Pakistani drama/movie kaunsa hai? 🎬',
    'Chai ya coffee — aur kyun? ☕',
    'Aap ki phone mein sab se zyada use hone wali app kaunsi hai? 📱',
    'Agar ek din ke liye kisi ke bhi ban sako to kis ke banoge? 🎭',
    'Aap ne aakhri baar kisi ko dil se hansaya tha — kaise? 😄',
    'Life ka sab se accha advice jo aap ko mila? 💡',
    'Kaunsi jagah zindagi mein ek baar zaroor dekhni hai? ✈️',
    'Aap subah ke insaan ho ya raat ke? 🌙',
    'Ek skill jo aap abhi seekhna chahte ho? 🎯',
    'Aap ka comfort food kaunsa hai? 🍟',
    'Agar aap ka naam badalna ho to kya rakhoge? 📝',
    'School ka sab se yaadgar teacher kaun tha? 🏫',
    'Kaunsa game bachpan mein sab se zyada khela? 🎮',
    'Agar kal se sirf ek gaana sun sako to kaunsa hoga? 🎵',
    'Aap ki bucket list ki #1 cheez? ✅',
    'Ek aisi aadat jo aap chhodna chahte ho? 🚫',
    'Bike ya car — aur kaunsi wali dream ride? 🏍️',
    'Aap ko kis cheez se sab se zyada dar lagta hai? 😨',
    'Agar aap ek din ke PM/President hote to pehla order kya dete? 🏛️',
    'Weekend ka perfect plan kya hota hai? 🛋️',
    'Aap ki life ka sab se accha decision kaunsa tha? 👍',
    'Kaunsi movie aap ne 5+ baar dekhi hai? 🍿',
    'Ek cheez jo aap ke bachpan mein thi aur ab miss karte ho? 🧸'
];
let last = -1;

export default {
    command: 'icebreaker',
    aliases: ['topic', 'convo', 'startchat'],
    category: 'group',
    groupOnly: true,
    description: 'Random question to get the group talking',
    usage: '.icebreaker',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        let i;
        do { i = Math.floor(Math.random() * Q.length); } while (i === last && Q.length > 1);
        last = i;
        await sock.sendMessage(chatId, { text: `🧊 *Icebreaker*\n\n${Q[i]}\n\n_Sab jawab do! 👇_` }, { quoted: message });
    }
};
