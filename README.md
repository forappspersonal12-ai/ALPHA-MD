# ✦ 𝐀𝐋𝐏𝐇𝐀 𝐌𝐃 ✦

**Premium WhatsApp Multi-Device Bot**

A multi-device WhatsApp bot powered by Baileys, with command plugins, pairing sessions, group tools, Telegram pairing panel (optional), and deployment helpers.

## Branding
- **Bot name:** ✦ 𝐀𝐋𝐏𝐇𝐀 𝐌𝐃 ✦
- **Owner contact:** +923008891580
- **WhatsApp updates channel:** https://whatsapp.com/channel/0029VbDot3BFMqrR3e2UhR11
- **Default command prefix:** `.` (change it in `.env` if needed)

## Quick setup

1. Install Node.js 20 or newer.
2. Extract the ZIP into a folder named `ALPHA-MD`.
3. Copy `.env.example` to `.env`.
4. Keep `OWNER_NUMBER` and `OWNER_NUMBERS` set to `923008891580` (digits only, no `+`).
5. Add your own Telegram bot token only if you use the optional Telegram panel.
6. Install packages and start the bot:

```bash
npm install
npm start
```

## Environment settings

| Variable | Purpose | Default |
|---|---|---|
| `BOT_NAME` | Display name | `✦ 𝐀𝐋𝐏𝐇𝐀 𝐌𝐃 ✦` |
| `BOT_OWNER` | Owner display name | `ALPHA MD` |
| `OWNER_NUMBER` | Owner WhatsApp number, digits only | `923008891580` |
| `OWNER_NUMBERS` | Comma-separated owner numbers | `923008891580` |
| `PREFIXES` | Command prefixes | `.,!,/` |
| `PACKNAME` | Sticker author / pack name | `✦ ALPHA MD ✦` |
| `WHATSAPP_CHANNEL_URL` | WhatsApp updates channel | `https://whatsapp.com/channel/0029VbDot3BFMqrR3e2UhR11` |
| `DEVELOPER_CONTACT_URL` | Owner contact | `https://wa.me/923008891580` |
| `WHATSAPP_CHANNEL_JID` | Optional internal WhatsApp newsletter ID | Not set |
| `UPDATE_ZIP_URL` | Optional update ZIP URL | Not set |

## Pairing

- Use the pairing command or the pairing interface included in this project.
- Enter your WhatsApp number with country code, digits only (example: `923001234567`).
- On WhatsApp, open **Linked devices → Link a device → Link with phone number instead**.
- Keep your pairing code and session files private. Never share them.

## Security notes

- The original `.env` file is not included in this rebranded ZIP because it contained a Telegram bot token. Create your own `.env` from `.env.example` and add your private tokens locally.
- Do not publish `.env`, `sessions/`, or authentication credentials.
- Pair only WhatsApp accounts you own or have permission to link.
- The WhatsApp channel invite URL is configured. WhatsApp's internal newsletter JID is not derivable from an invite URL; leave `WHATSAPP_CHANNEL_JID` blank unless you obtain the correct ID. Channel posting/auto-subscribe features that require that internal ID will stay inactive until configured.

## Owner contact

[WhatsApp Owner](https://wa.me/923008891580)

[Join ALPHA MD Updates Channel](https://whatsapp.com/channel/0029VbDot3BFMqrR3e2UhR11)
