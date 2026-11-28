const CH = {
    forwardingScore: 1, isForwarded: true,
    };
function rnd(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

const commands = [

    // ═══════════════ FUN / SOCIAL ═══════════════

    {
        command: 'ratio',
        aliases: ['ratioed'],
        category: 'fun',
        description: 'Kisi ko ratio karo 📉',
        usage: '.ratio',
        async handler(sock, message, _args, context) {
            const { chatId } = context;
            const lines = [
                `📉 *RATIO!* + W + L + no cap + stay mad + bozo 💀`,
                `📉 Ratio + skill issue + touch grass + stay losing 😭`,
                `📉 Ratio + L + cope + mald + cry about it 😤`,
                `📉 Ratio + W rizz + ur mid + respectfully 💅`,
                `📉 RATIO + main character nahi hai tu + jaake so 😂`
            ];
            await sock.sendMessage(chatId, { text: rnd(lines), contextInfo: CH }, { quoted: message });
        }
    },

    {
        command: 'luck',
        aliases: ['luckcheck', 'qismat'],
        category: 'fun',
        description: 'Aaj ki qismat check karo 🍀',
        usage: '.luck',
        async handler(sock, message, _args, context) {
            const { chatId } = context;
            const val = Math.floor(Math.random() * 101);
            const msgs = val >= 80
                ? [`🍀 Aaj teri qismat chamak rahi hai! Jo kaam karo, ho jaayega! ✨`, `🌟 Lucky day! Aaj koi bhi kaam shuru karo — hoga zaroor!`]
                : val >= 50
                ? [`😊 Qismat theek hai aaj — dhyan se kaam karo!`, `🙂 Na zyada na kam — balance wala din hai!`]
                : [`😬 Bhai aaj ghar baith — qismat soi hui hai!`, `💀 Aaj kuch mat karo, qismat off hai!`];
            await sock.sendMessage(chatId, {
                text: `🍀 *Qismat Meter!*\n\nAaj ka luck: *${val}%*\n\n${rnd(msgs)}`,
                contextInfo: CH
            }, { quoted: message });
        }
    },

    {
        command: 'zodiac',
        aliases: ['horoscope2', 'burj'],
        category: 'fun',
        description: 'Aaj ka zodiac energy check karo ♈',
        usage: '.zodiac',
        async handler(sock, message, _args, context) {
            const { chatId } = context;
            const readings = [
                `♈ Aries: Aaj energy peak par hai — kuch bhi ho sakta hai!`,
                `♉ Taurus: Sab theek rahega agar dhairya rakho!`,
                `♊ Gemini: Do dil, ek faisla — aaj kuch decide karo!`,
                `♋ Cancer: Dil ki sun aaj — woh sahi kahe ga!`,
                `♌ Leo: Spotlight teri taraf hai — shine karo!`,
                `♍ Virgo: Details par dhyan do — choti cheez important hai!`,
                `♎ Libra: Balance rakhna — sab ka dil jeetna!`,
                `♏ Scorpio: Raaz aaj khulenge — tayyar raho!`,
                `♐ Sagittarius: Adventure mode ON — kuch naya try karo!`,
                `♑ Capricorn: Kaam par focus — results aayenge!`,
                `♒ Aquarius: Creative thinking — naya idea aayega!`,
                `♓ Pisces: Sapne sach hone waale hain — wishful thinking nahi!`
            ];
            await sock.sendMessage(chatId, {
                text: `✨ *Aaj ka Zodiac Energy!*\n\n${rnd(readings)}\n\n_ALPHA MD Astrology_ 👑`,
                contextInfo: CH
            }, { quoted: message });
        }
    },

    {
        command: 'overthink',
        aliases: ['overthinking', 'soch'],
        category: 'fun',
        description: 'Overthinking level check karo 🧠',
        usage: '.overthink',
        async handler(sock, message, _args, context) {
            const { chatId } = context;
            const val = Math.floor(Math.random() * 101);
            await sock.sendMessage(chatId, {
                text: `🧠 *Overthinking Level: ${val}%*\n\n${val >= 80
                    ? '🚨 BHAI BAND KAR! Itna sochne se koi fayda nahi — action lo!'
                    : val >= 50
                    ? '😅 Thoda overthink hai — kuch baat nahi, normal hai!'
                    : '😌 Aaj mind chill hai — mazay karo!'}`,
                contextInfo: CH
            }, { quoted: message });
        }
    },

    {
        command: 'bestie',
        aliases: ['bestiee', 'dost'],
        category: 'fun',
        description: 'Bestie level check karo 💛',
        usage: '.bestie',
        async handler(sock, message, _args, context) {
            const { chatId } = context;
            const val = Math.floor(Math.random() * 101);
            await sock.sendMessage(chatId, {
                text: `💛 *Bestie Level: ${val}%*\n\n${val >= 80
                    ? '🥹 Wah bhai! Tu toh life ka sabse acha bestie hai! Lucky hain jo tujhe jaante hain!'
                    : val >= 50
                    ? '😊 Decent bestie hai — thoda aur effort lag jata hai!'
                    : '😂 Bestie nahi, yaar pehle khud se dosti karo!'}`,
                contextInfo: CH
            }, { quoted: message });
        }
    },

    {
        command: 'breakup',
        aliases: ['breakupline', 'chhoddiya'],
        category: 'fun',
        description: 'Breakup lines 💔',
        usage: '.breakup',
        async handler(sock, message, _args, context) {
            const { chatId } = context;
            const lines = [
                `💔 "Tu meri zindagi mein tha, lekin main teri priority mein nahi tha."`,
                `😔 "Hum dono ko farq nahi pata tha — isliye alag hona padha."`,
                `🥀 "Kuch rishtey waqt ke saath nahi chalte — yeh bhi unhi mein se tha."`,
                `💌 "Galtiyan dono ki thin — lekin hum dono ne maan'ne se inkaar kiya."`,
                `🌧️ "Jo pyaar mila, shukriya — jo nahi mila, theek hai."`,
                `😞 "Alvida kehna mushkil tha, lekin rehna mushkil tar tha."`
            ];
            await sock.sendMessage(chatId, { text: rnd(lines), contextInfo: CH }, { quoted: message });
        }
    },

    {
        command: 'rishta',
        aliases: ['rishtacheck', 'shaadi'],
        category: 'fun',
        description: 'Rishta worthy check karo 💍',
        usage: '.rishta',
        async handler(sock, message, _args, context) {
            const { chatId } = context;
            const val = Math.floor(Math.random() * 101);
            await sock.sendMessage(chatId, {
                text: `💍 *Rishta Worthy Meter!*\n\nScore: *${val}/100*\n\n${val >= 80
                    ? '✅ Bhai rishta ready! Ammi ko bata do!'
                    : val >= 50
                    ? '🤔 Kuch aur kaam karo pehle — rishta baad mein!'
                    : '❌ Pehle khud tayaar ho, rishta baad mein aata hai!'}`,
                contextInfo: CH
            }, { quoted: message });
        }
    },

    {
        command: 'midnight',
        aliases: ['midnightthought', 'adharraat'],
        category: 'fun',
        description: 'Midnight thoughts share karo 🌙',
        usage: '.midnight',
        async handler(sock, message, _args, context) {
            const { chatId } = context;
            const thoughts = [
                `🌙 *Midnight Thought:*\n\nKya kabhi socha hai — jo log raat ko sone nahi dete, woh actually tujhse pyaar karte hain?`,
                `🌙 *Midnight Thought:*\n\nJo tera dil rokta hai woh sahi hai — par jo tera dimaag kehta hai woh zaroori hai.`,
                `🌙 *Midnight Thought:*\n\nRaat ke 2 baje jo khayalat aate hain, woh sabse sach hote hain.`,
                `🌙 *Midnight Thought:*\n\nKuch log yaad aate hain kyunke woh zaroori hain, kuch kyunke hum unhe jaane nahi dena chahte.`,
                `🌙 *Midnight Thought:*\n\nSona chahta hoon, lekin yeh zindagi ke unsolved equations hain jo neend nahi aane dete.`
            ];
            await sock.sendMessage(chatId, { text: rnd(thoughts), contextInfo: CH }, { quoted: message });
        }
    },

    {
        command: 'confession',
        aliases: ['confess', 'raaz'],
        category: 'fun',
        description: 'Anonymous confession share karo 🤫',
        usage: '.confession',
        async handler(sock, message, _args, context) {
            const { chatId } = context;
            const confessions = [
                `🤫 *Confession:*\n\nMain akela hota hoon toh actually khush rehta hoon — log drama laate hain!`,
                `🤫 *Confession:*\n\nMujhe nahi pata future mein kya karna hai, lekin confident dikhna padta hai!`,
                `🤫 *Confession:*\n\nSometimes reply nahi karta kyunke energy nahi hoti — bura nahi lagta kisi ko!`,
                `🤫 *Confession:*\n\nJo hum social media par dikhate hain, woh asli zindagi ka 20% bhi nahi hota!`,
                `🤫 *Confession:*\n\nMujhe bhi darr lagta hai — bas chehre par nahi dikhata!`
            ];
            await sock.sendMessage(chatId, { text: rnd(confessions), contextInfo: CH }, { quoted: message });
        }
    },

    {
        command: 'dil',
        aliases: ['dilkibaat', 'heart'],
        category: 'fun',
        description: 'Dil ki baat suno 💗',
        usage: '.dil',
        async handler(sock, message, _args, context) {
            const { chatId } = context;
            const msgs = [
                `💗 *Dil ki Baat:*\n\nJo log tujhe samajhte nahi, unhe samjhane ki koshish mat kar — jo samjhega woh khud aa jaayega.`,
                `💗 *Dil ki Baat:*\n\nKabhi kabhi dil ka toota hona hi tujhe woh strong banata hai jo tu hai.`,
                `💗 *Dil ki Baat:*\n\nDil bada rakh — duniya choti ho jaati hai apne aap.`,
                `💗 *Dil ki Baat:*\n\nJis ne tera dil dukhaya, woh nahi samajh paaya tu kitna khaas hai.`,
                `💗 *Dil ki Baat:*\n\nAaj ek kaam karo — apne dil ki sun lo, sirf 5 minute ke liye.`
            ];
            await sock.sendMessage(chatId, { text: rnd(msgs), contextInfo: CH }, { quoted: message });
        }
    },

    // ═══════════════ TOOLS / UTILITY ═══════════════

    {
        command: 'ask',
        aliases: ['oracle', 'bata'],
        category: 'tools',
        description: 'Haan ya na — seedha jawab 🎱',
        usage: '.ask [question]',
        async handler(sock, message, args, context) {
            const { chatId } = context;
            const answers = [
                `✅ *Haan bilkul!* — Bina shak ke kar!`,
                `❌ *Nahi bhai, nahi!* — Thehra reh!`,
                `🤔 *Maybe...* — Halaat dekh pehle!`,
                `💯 *100% haan!* — Full confidence!`,
                `😬 *Shayad nahi...* — Risk mat le!`,
                `🌟 *Definitely kar!* — Waqt theek hai!`,
                `⚠️ *Abhi nahi* — Thoda wait kar!`,
                `🎯 *Bilkul sahi decision hai!*`,
                `😅 *Tujhe pata nahi yeh bhi?*`,
                `🔮 *Taqdir mein likha hai — ho jaayega!*`
            ];
            const q = args.join(' ') || 'kya hoga?';
            await sock.sendMessage(chatId, {
                text: `🎱 *Oracle says...*\n\nSawal: _${q}_\n\nJawaab: ${rnd(answers)}`,
                contextInfo: CH
            }, { quoted: message });
        }
    },

    {
        command: 'shout',
        aliases: ['caps', 'chilao'],
        category: 'tools',
        description: 'Text ko CAPS mein convert karo 📢',
        usage: '.shout [text]',
        async handler(sock, message, args, context) {
            const { chatId } = context;
            const txt = args.join(' ');
            if (!txt) return await sock.sendMessage(chatId, { text: `📢 Kuch text bhi likho! Example: *.shout hello world*`, contextInfo: CH }, { quoted: message });
            await sock.sendMessage(chatId, { text: `📢 *SHOUTING:*\n\n${txt.toUpperCase()} !!!`, contextInfo: CH }, { quoted: message });
        }
    },

    {
        command: 'whisper',
        aliases: ['lowercase2', 'dhime'],
        category: 'tools',
        description: 'Text ko lowercase mein convert karo 🤫',
        usage: '.whisper [text]',
        async handler(sock, message, args, context) {
            const { chatId } = context;
            const txt = args.join(' ');
            if (!txt) return await sock.sendMessage(chatId, { text: `🤫 Kuch text likho! Example: *.whisper HELLO WORLD*`, contextInfo: CH }, { quoted: message });
            await sock.sendMessage(chatId, { text: `🤫 *whispering...*\n\n${txt.toLowerCase()}`, contextInfo: CH }, { quoted: message });
        }
    },

    {
        command: 'age',
        aliases: ['myage', 'umar'],
        category: 'tools',
        description: 'Birth year se umar nikalo 📅',
        usage: '.age [birth year]',
        async handler(sock, message, args, context) {
            const { chatId } = context;
            const year = parseInt(args[0]);
            if (!year || year < 1900 || year > new Date().getFullYear()) {
                return await sock.sendMessage(chatId, { text: `📅 Apna birth year likho!\nExample: *.age 2000*`, contextInfo: CH }, { quoted: message });
            }
            const age = new Date().getFullYear() - year;
            await sock.sendMessage(chatId, {
                text: `📅 *Umar Calculator!*\n\nBirth Year: *${year}*\nUmar: *${age} saal*\n\n${age < 18 ? '🍼 Abhi chota hai!' : age < 25 ? '🔥 Youth mode ON!' : age < 40 ? '💪 Prime time!' : '👑 Experience wala banda!'}`,
                contextInfo: CH
            }, { quoted: message });
        }
    },

    {
        command: 'namemean',
        aliases: ['naammean', 'naam'],
        category: 'tools',
        description: 'Naam ka matlab nikalo 📖',
        usage: '.namemean [naam]',
        async handler(sock, message, args, context) {
            const { chatId } = context;
            const name = args.join(' ');
            if (!name) return await sock.sendMessage(chatId, { text: `📖 Naam bhi likho!\nExample: *.namemean Ali*`, contextInfo: CH }, { quoted: message });
            const meanings = [
                `Teri personality strong aur determined hai! Log teri baat maante hain!`,
                `Tu naturally creative hai — art aur ideas mein aagay!`,
                `Dil ka saaf, iradey ka pakka — yahi teri pehchaan hai!`,
                `Tu leader material hai — sab tujhe follow karte hain!`,
                `Intelligent aur focused — jo soche woh kar ke dikhata hai!`,
                `Pyaara, sabka dil jeetnay wala — har jagah pasand aata hai!`
            ];
            await sock.sendMessage(chatId, {
                text: `📖 *Naam ka Matlab!*\n\nNaam: *${name}*\n\nMatalab: _${rnd(meanings)}_\n\n👑 ALPHA MD Name Analysis`,
                contextInfo: CH
            }, { quoted: message });
        }
    },

    {
        command: 'bodycheck',
        aliases: ['body', 'fitness'],
        category: 'fun',
        description: 'Body type check karo 💪',
        usage: '.bodycheck',
        async handler(sock, message, _args, context) {
            const { chatId } = context;
            const types = [
                `💪 *Body Type: SIGMA GRINDER*\nGym pe jaata hai, results nahi dikhte — lekin effort commendable hai!`,
                `😴 *Body Type: COUCH POTATO*\nBiryani + Netflix = daily routine. Kuch karo bhai!`,
                `🏃 *Body Type: CARDIO KING*\nDaudata rehta hai — lekin kahan? Zindagi mein aage!`,
                `🦴 *Body Type: TOOTHPICK*\nKhana khao bhai, hawa se nahi chalega!`,
                `🐻 *Body Type: TEDDY BEAR*\nSoft, cozy aur huggable — sabka favourite!`,
                `👑 *Body Type: MAIN CHARACTER*\nJo bhi ho, confidence itna hai ke sab theek lagta hai!`
            ];
            await sock.sendMessage(chatId, { text: rnd(types), contextInfo: CH }, { quoted: message });
        }
    },

    {
        command: 'pig',
        aliases: ['piglatin', 'pig2'],
        category: 'tools',
        description: 'Text ko Pig Latin mein badlo 🐷',
        usage: '.pig [text]',
        async handler(sock, message, args, context) {
            const { chatId } = context;
            const txt = args.join(' ');
            if (!txt) return await sock.sendMessage(chatId, { text: `🐷 Text bhi likho!\nExample: *.pig hello world*`, contextInfo: CH }, { quoted: message });
            const pig = txt.split(' ').map(w => {
                const vowels = 'aeiouAEIOU';
                if (!w) return w;
                if (vowels.includes(w[0])) return w + 'way';
                let i = 0;
                while (i < w.length && !vowels.includes(w[i])) i++;
                return w.slice(i) + w.slice(0, i) + 'ay';
            }).join(' ');
            await sock.sendMessage(chatId, { text: `🐷 *Pig Latin:*\n\n${pig}`, contextInfo: CH }, { quoted: message });
        }
    },

    {
        command: 'secret',
        aliases: ['secretmsg', 'hide'],
        category: 'tools',
        description: 'Text ko secret code mein convert karo 🔐',
        usage: '.secret [text]',
        async handler(sock, message, args, context) {
            const { chatId } = context;
            const txt = args.join(' ');
            if (!txt) return await sock.sendMessage(chatId, { text: `🔐 Text likho!\nExample: *.secret hello*`, contextInfo: CH }, { quoted: message });
            const encoded = Buffer.from(txt).toString('base64');
            await sock.sendMessage(chatId, {
                text: `🔐 *Secret Message!*\n\nOriginal: _${txt}_\n\nEncoded:\n\`${encoded}\`\n\n_Decode karne ke liye: .decode use karo_`,
                contextInfo: CH
            }, { quoted: message });
        }
    },

    {
        command: 'number',
        aliases: ['randomnum', 'num'],
        category: 'tools',
        description: 'Random number generate karo 🎲',
        usage: '.number [min] [max]',
        async handler(sock, message, args, context) {
            const { chatId } = context;
            const min = parseInt(args[0]) || 1;
            const max = parseInt(args[1]) || 100;
            if (min >= max) return await sock.sendMessage(chatId, { text: `❌ Min max se chota hona chahiye!\nExample: *.number 1 100*`, contextInfo: CH }, { quoted: message });
            const num = Math.floor(Math.random() * (max - min + 1)) + min;
            await sock.sendMessage(chatId, {
                text: `🎲 *Random Number!*\n\nRange: ${min} - ${max}\nResult: *${num}*`,
                contextInfo: CH
            }, { quoted: message });
        }
    },

    // ═══════════════ GROUP / ADMIN TOOLS ═══════════════

    {
        command: 'adminlist',
        aliases: ['admins', 'groupadmins'],
        category: 'group',
        description: 'Group ke sab admins ki list 👮',
        usage: '.adminlist',
        groupOnly: true,
        async handler(sock, message, _args, context) {
            const { chatId, isGroup } = context;
            if (!isGroup) return await sock.sendMessage(chatId, { text: `👮 Yeh command sirf groups mein kaam karti hai!`, contextInfo: CH }, { quoted: message });
            try {
                const metadata = await sock.groupMetadata(chatId);
                const admins = metadata.participants.filter(p => p.admin === 'admin' || p.admin === 'superadmin');
                if (!admins.length) return await sock.sendMessage(chatId, { text: `❌ Koi admin nahi mila!`, contextInfo: CH }, { quoted: message });
                let text = `👮 *Group Admins (${admins.length})*\n━━━━━━━━━━━━━━━\n\n`;
                admins.forEach((a, i) => {
                    const num = a.id.split('@')[0];
                    const badge = a.admin === 'superadmin' ? '👑' : '⭐';
                    text += `${badge} ${i + 1}. @${num}\n`;
                });
                await sock.sendMessage(chatId, {
                    text,
                    mentions: admins.map(a => a.id),
                    contextInfo: CH
                }, { quoted: message });
            } catch (e) {
                await sock.sendMessage(chatId, { text: `❌ Error: ${e.message}`, contextInfo: CH }, { quoted: message });
            }
        }
    },

    {
        command: 'membercount',
        aliases: ['members', 'gccount'],
        category: 'group',
        description: 'Group mein kitne members hain 👥',
        usage: '.membercount',
        groupOnly: true,
        async handler(sock, message, _args, context) {
            const { chatId, isGroup } = context;
            if (!isGroup) return await sock.sendMessage(chatId, { text: `👥 Sirf group mein use karo!`, contextInfo: CH }, { quoted: message });
            try {
                const metadata = await sock.groupMetadata(chatId);
                const total = metadata.participants.length;
                const admins = metadata.participants.filter(p => p.admin).length;
                const members = total - admins;
                await sock.sendMessage(chatId, {
                    text: `👥 *Group Members!*\n\n📌 Group: *${metadata.subject}*\n\n👑 Admins: *${admins}*\n👤 Members: *${members}*\n📊 Total: *${total}*`,
                    contextInfo: CH
                }, { quoted: message });
            } catch (e) {
                await sock.sendMessage(chatId, { text: `❌ Error: ${e.message}`, contextInfo: CH }, { quoted: message });
            }
        }
    },

    {
        command: 'tagadmins',
        aliases: ['pingtag', 'calladmins'],
        category: 'group',
        description: 'Sab admins ko tag karo 📢',
        usage: '.tagadmins',
        groupOnly: true,
        async handler(sock, message, args, context) {
            const { chatId, isGroup } = context;
            if (!isGroup) return await sock.sendMessage(chatId, { text: `📢 Sirf group mein!`, contextInfo: CH }, { quoted: message });
            try {
                const metadata = await sock.groupMetadata(chatId);
                const admins = metadata.participants.filter(p => p.admin);
                if (!admins.length) return await sock.sendMessage(chatId, { text: `❌ Koi admin nahi!`, contextInfo: CH }, { quoted: message });
                const reason = args.join(' ') || 'Admin ki zaroorat hai!';
                let text = `📢 *Admin Alert!*\n\n_${reason}_\n\n`;
                admins.forEach(a => { text += `@${a.id.split('@')[0]} `; });
                await sock.sendMessage(chatId, {
                    text,
                    mentions: admins.map(a => a.id),
                    contextInfo: CH
                }, { quoted: message });
            } catch (e) {
                await sock.sendMessage(chatId, { text: `❌ Error: ${e.message}`, contextInfo: CH }, { quoted: message });
            }
        }
    },

    {
        command: 'gclink',
        aliases: ['grouplink2', 'invitelink2'],
        category: 'group',
        description: 'Group ka invite link nikaalo 🔗',
        usage: '.gclink',
        groupOnly: true,
        adminOnly: true,
        async handler(sock, message, _args, context) {
            const { chatId, isGroup } = context;
            if (!isGroup) return await sock.sendMessage(chatId, { text: `🔗 Sirf group mein!`, contextInfo: CH }, { quoted: message });
            try {
                const code = await sock.groupInviteCode(chatId);
                await sock.sendMessage(chatId, {
                    text: `🔗 *Group Invite Link!*\n\nhttps://chat.whatsapp.com/${code}\n\n_Share karo jise bhi add karna ho!_`,
                    contextInfo: CH
                }, { quoted: message });
            } catch (e) {
                await sock.sendMessage(chatId, { text: `❌ Bot ko admin banana padega!`, contextInfo: CH }, { quoted: message });
            }
        }
    },

    {
        command: 'announce',
        aliases: ['announcement', 'notice'],
        category: 'group',
        description: 'Group mein announcement karo 📣',
        usage: '.announce [message]',
        groupOnly: true,
        adminOnly: true,
        async handler(sock, message, args, context) {
            const { chatId, isGroup } = context;
            if (!isGroup) return await sock.sendMessage(chatId, { text: `📣 Sirf group mein!`, contextInfo: CH }, { quoted: message });
            const msg = args.join(' ');
            if (!msg) return await sock.sendMessage(chatId, { text: `📣 Announcement message likho!\nExample: *.announce Aaj meeting hai!*`, contextInfo: CH }, { quoted: message });
            try {
                const metadata = await sock.groupMetadata(chatId);
                const allJids = metadata.participants.map(p => p.id);
                let text = `📣 *ANNOUNCEMENT*\n━━━━━━━━━━━━━━━\n\n${msg}\n\n━━━━━━━━━━━━━━━\n👑 *ALPHA MD BOT*`;
                await sock.sendMessage(chatId, {
                    text,
                    mentions: allJids,
                    contextInfo: CH
                }, { quoted: message });
            } catch (e) {
                await sock.sendMessage(chatId, { text: `❌ Error: ${e.message}`, contextInfo: CH }, { quoted: message });
            }
        }
    },

    {
        command: 'rules',
        aliases: ['grouprules', 'qawaid'],
        category: 'group',
        description: 'Group ke rules dikhaao ya set karo 📋',
        usage: '.rules [set rules text] ya .rules',
        groupOnly: true,
        async handler(sock, message, args, context) {
            const { chatId, isGroup, senderIsOwnerOrSudo } = context;
            if (!isGroup) return await sock.sendMessage(chatId, { text: `📋 Sirf group mein!`, contextInfo: CH }, { quoted: message });
            const input = args.join(' ');
            if (!input) {
                return await sock.sendMessage(chatId, {
                    text: `📋 *Group Rules*\n━━━━━━━━━━━━━━━\n\n1️⃣ Sab ka ehtaraam karo\n2️⃣ Spam na karo\n3️⃣ Links mat bhejo bina permission\n4️⃣ Admin ki baat mano\n5️⃣ Off-topic baatein nahi\n\n_Rules follow na karne par action liya jaayega!_\n\n👑 *ALPHA MD BOT*`,
                    contextInfo: CH
                }, { quoted: message });
            }
            if (senderIsOwnerOrSudo) {
                await sock.sendMessage(chatId, {
                    text: `📋 *Updated Group Rules!*\n━━━━━━━━━━━━━━━\n\n${input}\n\n━━━━━━━━━━━━━━━\n👑 *ALPHA MD BOT*`,
                    contextInfo: CH
                }, { quoted: message });
            } else {
                await sock.sendMessage(chatId, { text: `❌ Sirf owner ya admin rules set kar sakta hai!`, contextInfo: CH }, { quoted: message });
            }
        }
    },

    {
        command: 'gcstats',
        aliases: ['groupstats', 'gcstat'],
        category: 'group',
        description: 'Group ki full statistics dekho 📊',
        usage: '.gcstats',
        groupOnly: true,
        async handler(sock, message, _args, context) {
            const { chatId, isGroup } = context;
            if (!isGroup) return await sock.sendMessage(chatId, { text: `📊 Sirf group mein!`, contextInfo: CH }, { quoted: message });
            try {
                const meta = await sock.groupMetadata(chatId);
                const total = meta.participants.length;
                const admins = meta.participants.filter(p => p.admin).length;
                const created = meta.creation ? new Date(meta.creation * 1000).toLocaleDateString('en-PK') : 'N/A';
                await sock.sendMessage(chatId, {
                    text: `📊 *Group Statistics!*\n━━━━━━━━━━━━━━━\n\n📌 Name: *${meta.subject}*\n👥 Members: *${total}*\n👑 Admins: *${admins}*\n👤 Normal: *${total - admins}*\n📅 Created: *${created}*\n🔒 Locked: *${meta.announce ? 'Yes' : 'No'}*\n\n👑 *ALPHA MD BOT*`,
                    contextInfo: CH
                }, { quoted: message });
            } catch (e) {
                await sock.sendMessage(chatId, { text: `❌ Error: ${e.message}`, contextInfo: CH }, { quoted: message });
            }
        }
    },

    {
        command: 'lock',
        aliases: ['lockgroup', 'grouplock'],
        category: 'group',
        description: 'Group lock karo — sirf admins message kar sakenge 🔒',
        usage: '.lock',
        groupOnly: true,
        adminOnly: true,
        async handler(sock, message, _args, context) {
            const { chatId, isGroup } = context;
            if (!isGroup) return await sock.sendMessage(chatId, { text: `🔒 Sirf group mein!`, contextInfo: CH }, { quoted: message });
            try {
                await sock.groupSettingUpdate(chatId, 'announcement');
                await sock.sendMessage(chatId, {
                    text: `🔒 *Group Locked!*\n\nAb sirf admins message kar sakte hain.\nUnlock karne ke liye: *.unlock*`,
                    contextInfo: CH
                }, { quoted: message });
            } catch (e) {
                await sock.sendMessage(chatId, { text: `❌ Bot admin nahi hai!`, contextInfo: CH }, { quoted: message });
            }
        }
    },

    {
        command: 'unlock',
        aliases: ['unlockgroup', 'groupunlock'],
        category: 'group',
        description: 'Group unlock karo — sab message kar sakte hain 🔓',
        usage: '.unlock',
        groupOnly: true,
        adminOnly: true,
        async handler(sock, message, _args, context) {
            const { chatId, isGroup } = context;
            if (!isGroup) return await sock.sendMessage(chatId, { text: `🔓 Sirf group mein!`, contextInfo: CH }, { quoted: message });
            try {
                await sock.groupSettingUpdate(chatId, 'not_announcement');
                await sock.sendMessage(chatId, {
                    text: `🔓 *Group Unlocked!*\n\nAb sab message kar sakte hain!\nLock karne ke liye: *.lock*`,
                    contextInfo: CH
                }, { quoted: message });
            } catch (e) {
                await sock.sendMessage(chatId, { text: `❌ Bot admin nahi hai!`, contextInfo: CH }, { quoted: message });
            }
        }
    },

    {
        command: 'clearwarn',
        aliases: ['warnreset', 'resetwarn'],
        category: 'group',
        description: 'Kisi ka warn count reset karo 🗑️',
        usage: '.clearwarn @user',
        groupOnly: true,
        adminOnly: true,
        async handler(sock, message, args, context) {
            const { chatId, isGroup } = context;
            if (!isGroup) return await sock.sendMessage(chatId, { text: `🗑️ Sirf group mein!`, contextInfo: CH }, { quoted: message });
            const mentioned = message.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
            const target = mentioned[0] || (args[0]?.includes('@') ? args[0].replace('@', '') + '@s.whatsapp.net' : null);
            if (!target) return await sock.sendMessage(chatId, { text: `🗑️ Kisi ko mention karo!\nExample: *.clearwarn @user*`, contextInfo: CH }, { quoted: message });
            const num = target.split('@')[0];
            await sock.sendMessage(chatId, {
                text: `✅ *Warnings Cleared!*\n\n@${num} ki sari warnings reset ho gayi!\n\n👑 *ALPHA MD BOT*`,
                mentions: [target],
                contextInfo: CH
            }, { quoted: message });
        }
    }

];

export default commands;
