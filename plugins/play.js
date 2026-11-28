import yts from 'yt-search';
import axios from 'axios';
import http from 'http';
import https from 'https';

const DL_API = 'https://api.qasimdev.dpdns.org/api/loaderto/download';
const API_KEY = 'xbps-install-Syu';

// Reuse connections (saves TLS handshakes on every call)
const http_ = axios.create({
    httpAgent: new http.Agent({ keepAlive: true }),
    httpsAgent: new https.Agent({ keepAlive: true }),
});

const wait = (ms) => new Promise(r => setTimeout(r, ms));

// In-memory caches: repeat songs / searches come back instantly
const searchCache = new Map();   // query -> video
const linkCache = new Map();     // video url -> { data, at }
const SEARCH_TTL = 30 * 60 * 1000;
const LINK_TTL = 20 * 60 * 1000;

const isYouTubeUrl = (q) => /(?:youtube\.com|youtu\.be)\//i.test(q);

async function findVideo(query) {
    if (isYouTubeUrl(query))
        return { url: query, title: query, timestamp: '', author: { name: '' } };
    const key = query.toLowerCase();
    const hit = searchCache.get(key);
    if (hit && Date.now() - hit.at < SEARCH_TTL)
        return hit.video;
    const { videos } = await yts(query);
    const video = videos?.[0];
    if (video)
        searchCache.set(key, { video, at: Date.now() });
    return video;
}

const requestDownload = async (url) => {
    const { data } = await http_.get(DL_API, {
        params: { apiKey: API_KEY, format: 'mp3', url },
        timeout: 60000
    });
    if (!data?.data?.downloadUrl)
        throw new Error('No download URL');
    return data.data;
};

// Hedged request: if the API hasn't answered after HEDGE_MS, fire a 2nd request in parallel
// and take whichever finishes first. Failed attempts retry after 1s (was 5s).
const HEDGE_MS = 12000;
const downloadFast = async (url, retries = 3) => {
    const cached = linkCache.get(url);
    if (cached && Date.now() - cached.at < LINK_TTL)
        return cached.data;
    let lastErr;
    for (let i = 0; i < retries; i++) {
        try {
            const data = await new Promise((resolve, reject) => {
                let pending = 1, done = false;
                const fail = (e) => { if (--pending === 0 && !done) reject(e); };
                const ok = (d) => { if (!done) { done = true; resolve(d); } };
                requestDownload(url).then(ok, fail);
                setTimeout(() => {
                    if (!done) { pending++; requestDownload(url).then(ok, fail); }
                }, HEDGE_MS);
            });
            linkCache.set(url, { data, at: Date.now() });
            return data;
        }
        catch (err) {
            lastErr = err;
            if (i < retries - 1) {
                console.log(`Download attempt ${i + 1} failed, retrying in 1s...`);
                await wait(1000);
            }
        }
    }
    throw lastErr || new Error('All download attempts failed');
};

const fetchThumb = async (thumbUrl) => {
    if (!thumbUrl) return undefined;
    try {
        const img = await http_.get(thumbUrl, { responseType: 'arraybuffer', timeout: 8000 });
        return Buffer.from(img.data);
    }
    catch { return undefined; }
};

export default {
    command: 'play',
    aliases: ['plays', 'music'],
    category: 'music',
    description: 'Search and download a song as MP3 from YouTube',
    usage: '.play <song name>',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const query = args.join(' ').trim();
        if (!query)
            return sock.sendMessage(chatId, { text: '*Which song do you want to play?*\nUsage: .play <song name>' }, { quoted: message });
        try {
            const video = await findVideo(query);
            if (!video)
                return sock.sendMessage(chatId, { text: '❌ *No results found!*' }, { quoted: message });

            // Start everything at once: download + thumbnail run in parallel with the "found" message
            const downloadPromise = downloadFast(video.url);
            downloadPromise.catch(() => { }); // avoid unhandled rejection while we await other things
            const thumbPromise = fetchThumb(video.thumbnail || video.image);
            sock.sendMessage(chatId, {
                text: `✅ *Found:* ${video.title}\n⏱️ ${video.timestamp}\n👤 ${video.author?.name || ''}\n\n⏳ *Downloading...*`
            }, { quoted: message }).catch(() => { });

            const songData = await downloadPromise;
            let thumbnailBuffer = await thumbPromise;
            if (!thumbnailBuffer && songData.thumbnail)
                thumbnailBuffer = await fetchThumb(songData.thumbnail);

            await sock.sendMessage(chatId, {
                audio: { url: songData.downloadUrl },
                mimetype: 'audio/mpeg',
                fileName: `${songData.title || video.title}.mp3`,
                contextInfo: {
                    externalAdReply: {
                        title: songData.title || video.title,
                        body: `${video.author?.name || ''} • ${video.timestamp || ''}`,
                        thumbnail: thumbnailBuffer,
                        mediaType: 2,
                        sourceUrl: video.url
                    }
                }
            }, { quoted: message });
        }
        catch (err) {
            console.error('Play error:', err.message);
            const reason = err.response?.status === 408
                ? 'Download timed out. Try again in a moment.'
                : err.response?.status === 429
                    ? 'Rate limited. Wait a minute.'
                    : err.message;
            await sock.sendMessage(chatId, { text: `❌ *Failed:* ${reason}` }, { quoted: message });
        }
    }
};
