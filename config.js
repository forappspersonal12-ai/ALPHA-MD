const axios = require('axios');

module.exports = {
    BOT_NAME: process.env.BOT_NAME || "𓆩 ʌʟɪ-xᴍᴅ 𓆪",
    BOT_FANCY: "꧁༺ ᗩᒪI-XMD v13 ༻꧂",
    OWNER_NUMBER: process.env.OWNER_NUMBER || "923000829786",
    CHANNEL_LINK: "https://whatsapp.com/channel/0029Vb9D3ZI1iUxhqKHyX342",
    CHANNEL_JID: "120363427255109293@newsletter",
    POSTIMG_PAGE: "https://postimg.cc/HjLH9jrr",
    DIRECT_IMAGE_URL: "https://i.postimg.cc/HjLH9jrr/bot-dp.jpg",
    PREFIXES: [".", "/"],
    PORT: process.env.PORT || 3000,

    async getBotImageBuffer() {
        try {
            const pageRes = await axios.get(this.POSTIMG_PAGE, { timeout: 5000 });
            const match = pageRes.data.match(/https:\/\/i\.postimg\.cc\/[^"']+\.(jpg|jpeg|png|webp)/i);
            const imgUrl = match ? match[0] : this.DIRECT_IMAGE_URL;
            const imgRes = await axios.get(imgUrl, { responseType: 'arraybuffer', timeout: 5000 });
            return Buffer.from(imgRes.data, 'binary');
        } catch {
            return null;
        }
    }
};
