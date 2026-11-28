const CH = {
    forwardingScore: 1, isForwarded: true,
    };

function rnd(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

const commands = [

    {
        command: 'cutiepie',
        aliases: ['cutie', 'cute', 'pyari'],
        category: 'fun',
        description: 'Pyar wala cute message 🌸',
        usage: '.cutiepie',
        async handler(sock, message, args, context) {
            const { chatId } = context;
            const msgs = [
                `🌸 Aye cutiepie! Tum itne cute ho ke mirror bhi sharma jaata hai~ 💕`,
                `💖 Aww! Jo tujhe dekhe, dil uska khush ho jaaye! Cutie overloaded! 🥹`,
                `🍬 Tu toh bilkul candy jaisi hai — meethi, piyari aur sb ki favorite! 🌈`,
                `✨ Cuteness level: 9999/10. Warning: Itna cute hona khatarnak hai! 😌💗`,
                `🦋 Aik tum ho jo sirf hone se hi iss duniya ko khubsoorat banate ho! 💐`
            ];
            await sock.sendMessage(chatId, { text: rnd(msgs), contextInfo: CH }, { quoted: message });
        }
    },

    {
        command: 'roastme',
        aliases: ['roast', 'jalao'],
        category: 'fun',
        description: 'Funny roast karo 🔥',
        usage: '.roastme',
        async handler(sock, message, args, context) {
            const { chatId } = context;
            const msgs = [
                `🔥 Tum itne boring ho ke WiFi bhi tumse disconnect ho jaata hai! 😂`,
                `💀 Teri selfie dekh ke phone ne bhi aankhen band kar lin! 😭`,
                `🤣 Tum aik joke ho — lekin sirf ghar walon ko pata hai! 😆`,
                `😂 Bhai tujhe dekh ke naagin bhi khud zehr pi le! 🐍`,
                `🫡 Tu itna slow hai ke tortoise bhi teri speed dekh ke khush ho jaata!`
            ];
            await sock.sendMessage(chatId, { text: rnd(msgs), contextInfo: CH }, { quoted: message });
        }
    },

    {
        command: 'rizz',
        aliases: ['rizzcheck', 'charm'],
        category: 'fun',
        description: 'Tera rizz check karo 😎',
        usage: '.rizz',
        async handler(sock, message, args, context) {
            const { chatId } = context;
            const val = Math.floor(Math.random() * 101);
            let msg = `✨ *Rizz Check!*\n\nTera rizz level: *${val}%* `;
            if (val >= 80) msg += `\n🔥 Bhai tu toh sigma rizz ka maalik hai! Log khud aa jaate hain!`;
            else if (val >= 50) msg += `\n😎 Thheek hai, kaam chala le sakta hai!`;
            else msg += `\n💀 Bhai pehle practice kar... rizz toh baad mein seekhna!`;
            await sock.sendMessage(chatId, { text: msg, contextInfo: CH }, { quoted: message });
        }
    },

    {
        command: 'sigma',
        aliases: ['sigmacheck', 'alpha'],
        category: 'fun',
        description: 'Tera sigma level check karo 😤',
        usage: '.sigma',
        async handler(sock, message, args, context) {
            const { chatId } = context;
            const val = Math.floor(Math.random() * 101);
            let msg = `😤 *Sigma Level Check!*\n\nTera sigma score: *${val}/100* `;
            if (val >= 85) msg += `\n👑 SIGMA GRINDSET! Tu toh khud ka boss hai!`;
            else if (val >= 60) msg += `\n💪 Theek hai bhai, aur mehnat kar!`;
            else msg += `\n😂 Beta, pehle khud se pyaar karna seekh!`;
            await sock.sendMessage(chatId, { text: msg, contextInfo: CH }, { quoted: message });
        }
    },

    {
        command: 'vibe',
        aliases: ['vibecheck', 'mood'],
        category: 'fun',
        description: 'Vibe check karo 🌊',
        usage: '.vibe',
        async handler(sock, message, args, context) {
            const { chatId } = context;
            const vibes = [
                `🌊 Aaj teri vibe: *Chill Dude* — kuch nahi hua, sub theek hai!`,
                `🔥 Aaj teri vibe: *Main Character Energy* — duniya tere liye wait kar rahi hai!`,
                `💀 Aaj teri vibe: *Hopeless Romantic* — pyaar dhoondh raha hai jab ke phone bhi silent hai!`,
                `😴 Aaj teri vibe: *Sleep Mode* — neend aa rahi hai, kuch nahi karna!`,
                `👑 Aaj teri vibe: *Unbothered King* — kisi ki parwah nahi, apna kaam karo!`
            ];
            await sock.sendMessage(chatId, { text: rnd(vibes), contextInfo: CH }, { quoted: message });
        }
    },

    {
        command: 'pookie',
        aliases: ['pook', 'baby'],
        category: 'fun',
        description: 'Pookie check karo 🧸',
        usage: '.pookie',
        async handler(sock, message, args, context) {
            const { chatId } = context;
            const val = Math.floor(Math.random() * 101);
            let emoji = val >= 80 ? '🧸💖' : val >= 50 ? '🌸' : '😬';
            await sock.sendMessage(chatId, {
                text: `🧸 *Pookie Level:* ${val}% ${emoji}\n\n${val >= 80 ? 'Aww! Tu toh sab ka pookie bear hai! 💕' : val >= 50 ? 'Thoda sa pookie hai, develop karta reh! 🌸' : 'Pookie nahi, try harder! 😅'}`,
                contextInfo: CH
            }, { quoted: message });
        }
    },

    {
        command: 'glowup',
        aliases: ['glow', 'upgrade'],
        category: 'fun',
        description: 'Glow up level dekho ✨',
        usage: '.glowup',
        async handler(sock, message, args, context) {
            const { chatId } = context;
            const val = Math.floor(Math.random() * 101);
            await sock.sendMessage(chatId, {
                text: `✨ *Glow Up Calculator!*\n\nTera glow up: *${val}%*\n\n${val >= 80 ? '🌟 MASSIVE GLOW UP! Log pehchante nahi hain ab!' : val >= 50 ? '😊 Thheek progress hai, agar consistency ho!' : '💪 Abhi shuru hogi journey, uthja beta!'}`,
                contextInfo: CH
            }, { quoted: message });
        }
    },

    {
        command: 'cringe',
        aliases: ['cringecheck', 'awkward'],
        category: 'fun',
        description: 'Cringe level check karo 😬',
        usage: '.cringe',
        async handler(sock, message, args, context) {
            const { chatId } = context;
            const val = Math.floor(Math.random() * 101);
            await sock.sendMessage(chatId, {
                text: `😬 *Cringe-O-Meter!*\n\nCringe level: *${val}%*\n\n${val >= 80 ? '💀 Bhai band karo yeh sab, bahut zyada hai!' : val >= 50 ? '😅 Thoda cringe hai lekin sab theek!' : '😎 Bilkul cringe nahi! Legend!'}`,
                contextInfo: CH
            }, { quoted: message });
        }
    },

    {
        command: 'slay',
        aliases: ['slaycheck', 'queen'],
        category: 'fun',
        description: 'Slay level check karo 💅',
        usage: '.slay',
        async handler(sock, message, args, context) {
            const { chatId } = context;
            const val = Math.floor(Math.random() * 101);
            await sock.sendMessage(chatId, {
                text: `💅 *Slay Meter!*\n\nSlay level: *${val}%*\n\n${val >= 80 ? '👑 SLAY QUEEN/KING! Tu toh pura slay kar raha hai!' : val >= 50 ? '✨ Not bad! Thoda aur mehnat!' : '😅 Bhai, aaj ka din dobara shuru kar!'}`,
                contextInfo: CH
            }, { quoted: message });
        }
    },

    {
        command: 'situationship',
        aliases: ['situation', 'lovestatus'],
        category: 'fun',
        description: 'Love situation check karo 💔',
        usage: '.situationship',
        async handler(sock, message, args, context) {
            const { chatId } = context;
            const statuses = [
                `💔 Status: *Main Character Syndrome* — sab tujhe like karte hain, tu kisi ko nahi!`,
                `😭 Status: *Situationship Trapped* — na relationship, na azaadi. Welcome to the club!`,
                `🌹 Status: *Secretly Waiting* — tu uska wait kar raha hai jo tu hai hi nahi!`,
                `😎 Status: *Single & Thriving* — koi nahi chahiye, peace best life!`,
                `💌 Status: *Talking Stage Forever* — bhai kuch bol do ya chod do!`
            ];
            await sock.sendMessage(chatId, { text: rnd(statuses), contextInfo: CH }, { quoted: message });
        }
    },

    {
        command: 'ngl',
        aliases: ['honest', 'truth'],
        category: 'fun',
        description: 'Honest opinion generator 😤',
        usage: '.ngl',
        async handler(sock, message, args, context) {
            const { chatId } = context;
            const opinions = [
                `😤 NGL: Tu duniya ka 8th wonder hai — dono iske liye!`,
                `💯 NGL: Tujhme dum hai, bas khud pe bharosa nahi!`,
                `🫡 NGL: Tera sense of humor actually hit karta hai sometimes!`,
                `😂 NGL: Tu kaafi original hai — koi copy nahi karta teri style!`,
                `💪 NGL: Teri mehnat ko log notice karte hain, shukar ada kar!`
            ];
            await sock.sendMessage(chatId, { text: rnd(opinions), contextInfo: CH }, { quoted: message });
        }
    },

    {
        command: 'ghostme',
        aliases: ['ghost', 'invisible'],
        category: 'fun',
        description: 'Ghost mode activate karo 👻',
        usage: '.ghostme',
        async handler(sock, message, args, context) {
            const { chatId } = context;
            const msgs = [
                `👻 *Ghost Mode ON!*\n\nTu officially invisible hai!\nLast seen: Never\nStatus: "Bhool Jao Mujhe"`,
                `😶‍🌫️ Poof! Tu ghosts ki duniya mein aa gaya!\nBlue ticks? Kya hote hain?\nReply? Kabhi nahi!`,
                `👻 Ghost activated!\nPhone silent. Notifications off. Tu exist nahi karta aaj!`
            ];
            await sock.sendMessage(chatId, { text: rnd(msgs), contextInfo: CH }, { quoted: message });
        }
    },

    {
        command: 'yapping',
        aliases: ['yap', 'bakwas'],
        category: 'fun',
        description: 'Yapping mode check karo 🗣️',
        usage: '.yapping',
        async handler(sock, message, args, context) {
            const { chatId } = context;
            const val = Math.floor(Math.random() * 101);
            await sock.sendMessage(chatId, {
                text: `🗣️ *Yapping Level: ${val}%*\n\n${val >= 80 ? '😭 Bhai band kar, sab sun sun ke pagal ho gaye!' : val >= 50 ? '😅 Thoda yap, theek hai!' : '😮 Itna kam bolta hai? Sab theek hai?'}`,
                contextInfo: CH
            }, { quoted: message });
        }
    },

    {
        command: 'desi',
        aliases: ['desicheck', 'pakistani'],
        category: 'fun',
        description: 'Desi level check karo 🇵🇰',
        usage: '.desi',
        async handler(sock, message, args, context) {
            const { chatId } = context;
            const val = Math.floor(Math.random() * 101);
            await sock.sendMessage(chatId, {
                text: `🇵🇰 *Desi-Meter!*\n\nTera desi score: *${val}%*\n\n${val >= 80 ? '🫖 Cha pi, biryani kha, aur khush reh! Full desi!' : val >= 50 ? '😄 Theek hai, thoda desi bacha hua hai!' : '😂 Bhai tu toh western ho gaya! Wapas aa!'}`,
                contextInfo: CH
            }, { quoted: message });
        }
    },

    {
        command: 'facecard',
        aliases: ['face', 'looks'],
        category: 'fun',
        description: 'Facecard check karo 🪞',
        usage: '.facecard',
        async handler(sock, message, args, context) {
            const { chatId } = context;
            const val = Math.floor(Math.random() * 101);
            await sock.sendMessage(chatId, {
                text: `🪞 *Facecard Reading!*\n\nResult: *${val}/100*\n\n${val >= 85 ? '✨ Never declined! Teri facecard gold hai!' : val >= 60 ? '😊 Decent card, kuch investment kar!' : '😅 Confidence barhao bhai, baaki sab ho jaayega!'}`,
                contextInfo: CH
            }, { quoted: message });
        }
    },

    {
        command: 'uwu',
        aliases: ['uwutext', 'kawaii'],
        category: 'fun',
        description: 'UwU mode on karo 🥺',
        usage: '.uwu [text]',
        async handler(sock, message, args, context) {
            const { chatId } = context;
            const input = args.join(' ') || 'hello there!';
            const uwufied = input
                .replace(/r/g, 'w').replace(/R/g, 'W')
                .replace(/l/g, 'w').replace(/L/g, 'W')
                .replace(/n([aeiou])/g, 'ny$1')
                .replace(/N([aeiou])/g, 'Ny$1');
            await sock.sendMessage(chatId, {
                text: `🥺 UwU Mode: *${uwufied}* OwO\n\n*huggies & snuggies* 🤗`,
                contextInfo: CH
            }, { quoted: message });
        }
    },

    {
        command: 'lovemeter',
        aliases: ['love', 'compatibility'],
        category: 'fun',
        description: 'Do logon ka love meter check karo 💕',
        usage: '.lovemeter [naam1] [naam2]',
        async handler(sock, message, args, context) {
            const { chatId } = context;
            if (args.length < 2) {
                return await sock.sendMessage(chatId, {
                    text: `💕 Do naam likho!\nExample: *.lovemeter Ali Sana*`,
                    contextInfo: CH
                }, { quoted: message });
            }
            const [n1, n2] = args;
            const val = Math.floor(Math.random() * 101);
            const heart = val >= 80 ? '❤️‍🔥' : val >= 50 ? '💕' : '💔';
            await sock.sendMessage(chatId, {
                text: `${heart} *Love Meter!*\n\n*${n1}* + *${n2}* = *${val}%*\n\n${val >= 80 ? '🔥 Perfect match! Shadi kar lo!' : val >= 50 ? '😊 Theek hai, try karo!' : '😅 Dost raho, better hai!'}`,
                contextInfo: CH
            }, { quoted: message });
        }
    },

    {
        command: 'lowkey',
        aliases: ['lk', 'secret'],
        category: 'fun',
        description: 'Lowkey thought share karo 🤫',
        usage: '.lowkey',
        async handler(sock, message, args, context) {
            const { chatId } = context;
            const thoughts = [
                `🤫 Lowkey: Tu akela nahi — sab hi confused hain, koi batata nahi!`,
                `🤫 Lowkey: Teri zindagi aik movie hai jisme tu hero bhi hai villain bhi!`,
                `🤫 Lowkey: Jo log say nahi karte, unka andar se bura haal hota hai!`,
                `🤫 Lowkey: Tu actually bahut better hai jitna tu sochta hai khud ke baare mein!`,
                `🤫 Lowkey: Teri energy is kamre mein sabse alag hai — good alag!`
            ];
            await sock.sendMessage(chatId, { text: rnd(thoughts), contextInfo: CH }, { quoted: message });
        }
    },

    {
        command: 'badboi',
        aliases: ['badboy', 'rebel'],
        category: 'fun',
        description: 'Bad boy level check karo 😈',
        usage: '.badboi',
        async handler(sock, message, args, context) {
            const { chatId } = context;
            const val = Math.floor(Math.random() * 101);
            await sock.sendMessage(chatId, {
                text: `😈 *Bad Boi Meter!*\n\nLevel: *${val}%*\n\n${val >= 80 ? '😈 Sach mein bad boi hai! Log dare bhi karte hain!' : val >= 50 ? '😏 Thoda bad, thoda good — perfect combo!' : '😂 Tu toh mama ka beta hai, bad boi nahi!'}`,
                contextInfo: CH
            }, { quoted: message });
        }
    },

    {
        command: 'flirtpk',
        aliases: ['flirtdesi', 'shayarana'],
        category: 'fun',
        description: 'Desi andaz mein flirt karo 💘',
        usage: '.flirtpk',
        async handler(sock, message, args, context) {
            const { chatId } = context;
            const lines = [
                `💘 Agar aankhein kitab hoti, main tujhe roz padhta!`,
                `🌹 Tu neend mein bhi aa jaata hai — aur neend bhi mushkil ho jaati hai!`,
                `💫 Teri muskaan ko dekh ke aasman bhi sharminda ho jaata hai!`,
                `🌙 Chand bhi teri taraf dekhta hai — shayad usay bhi pata hai tu khaas hai!`,
                `💌 Teri aawaz sunne ke liye main ghante bhar phone rokke betha hoon!`
            ];
            await sock.sendMessage(chatId, { text: rnd(lines), contextInfo: CH }, { quoted: message });
        }
    },

    {
        command: 'complimentpk',
        aliases: ['tarif', 'shukriya'],
        category: 'fun',
        description: 'Dil se compliment lo 💐',
        usage: '.complimentpk',
        async handler(sock, message, args, context) {
            const { chatId } = context;
            const comp = [
                `💐 Tum jo bhi karo, us mein kuch alag hi baat hoti hai!`,
                `🌟 Tum jaise log rare hote hain — khazana samjho khud ko!`,
                `✨ Teri soch aur teri smile dono hi kamaal hain!`,
                `🌸 Tum sirf is chat mein nahi, duaon mein bhi yaad aate ho!`,
                `💛 Teri presence se kuch acha lagta hai — sach mein!`
            ];
            await sock.sendMessage(chatId, { text: rnd(comp), contextInfo: CH }, { quoted: message });
        }
    }

    ,

    {
        command: 'chotidon',
        aliases: ['choti', 'chotiidon', 'chotiyduniya'],
        category: 'fun',
        description: 'Choti duniya ki baat karo 🌍',
        usage: '.chotidon',
        async handler(sock, message, args, context) {
            const { chatId } = context;
            const msgs = [
                `🌍 *Choti Don ki baat suno!*\n\nYeh duniya choti hai lekin tere sapne bade! Koi kuch bhi kahe — tu apna kaam karta reh! 💪`,
                `😎 *Choti Don says:*\n\nLog tujhe rokenge, tujhe rokne ka drama karenge — par chalna mat band karna! Tu ALPHA MD ka banda hai! 👑`,
                `🔥 *Choti Don Mode ON!*\n\nChoti duniya, bade khwab!\nKam bolna, zyada karna!\nYahi toh asli don ka style hai! 😤`,
                `👑 *Choti Don ki naseehat:*\n\nDost kam, kaam zyada!\nBaat kam, iraada pakka!\nYahi asli CHOTI DON ki pehchaan! 💯`,
                `🫡 *Choti Don!*\n\nSab kehte hain yeh nahi hoga — tu kar ke dikhaa!\nChoti duniya ka sabse bada Don — woh TU hi hai! 🔥`
            ];
            await sock.sendMessage(chatId, { text: rnd(msgs), contextInfo: CH }, { quoted: message });
        }
    },

    {
        command: 'alone',
        aliases: ['alonking', 'aloneking', 'akela'],
        category: 'fun',
        description: 'ALPHA MD mode activate karo 👑',
        usage: '.alone',
        async handler(sock, message, args, context) {
            const { chatId } = context;
            const msgs = [
                `👑 *ALPHA MD MODE!*\n\n"Akela hoon lekin toota nahi!\nKhamosh hoon lekin haara nahi!\nYeh hai ALPHA MD ka andaaz!" 🔥`,
                `🌙 *ALPHA MD says:*\n\n"Bheed mein sabse alag,\nTanhai mein sabse mazboot!\nNaam hai mera — ALPHA MD!" 👑`,
                `😤 *ALPHA MD!*\n\nLog saath chhodte hain toh kya —\nMain khud apna KING hoon!\nMujhe kisi ki zaroorat nahi! 💪`,
                `✨ *ALPHA MD vibes:*\n\nAkela rahe ya saath ho koi,\nMera attitude never changes!\nKyunke main ALPHA MD hoon — signature style! 😎`,
                `🫅 *Aye ALPHA MD!*\n\nTanhai teri taaqat hai,\nKhamoshi teri awaz hai,\nAur teri pehchaan? — ALPHA MD, hamesha! 🌟`
            ];
            await sock.sendMessage(chatId, { text: rnd(msgs), contextInfo: CH }, { quoted: message });
        }
    }

];

export default commands;
