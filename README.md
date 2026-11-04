# ⚡ FileStreamBot (Cloudflare Edge Edition)

> High-Performance Telegram File Streaming & Direct Download Bot frontend powered by **grammY**, **TypeScript**, and **Cloudflare Workers**.

---

## 🌟 Key Features

- **⚡ Serverless Edge Architecture**: 100% serverless on Cloudflare Anycast edge network with global sub-50ms latency.
- **🎬 Next-Gen Web Player (HTML5 / Plyr)**:
  - Deep dark obsidian glassmorphism UI inspired by modern design standards.
  - Video and Audio auto-switching with background waveform visualizer.
  - Real-time streaming engine health indicator (detects if VPS node is online/offline).
  - 1-Click Fast Download, direct VLC / MX Player intents, and copy stream URL with animated toast alerts.
- **🤖 grammY Telegram Bot**:
  - Dynamic `/start` greeting (first-time welcome card vs returning user dashboard).
  - Auto-forwards incoming files, videos, audios, and documents to configured log channel.
  - Generates fast MD5 pack hash matching Go backend streaming engine.
- **📊 Cloudflare KV Analytics**: Zero-latency user tracking and total user counts without SQL overhead.

---

## 🛠️ Tech Stack

- **Runtime**: [Cloudflare Workers](https://workers.cloudflare.com/) (V8 isolate)
- **Framework**: [Hono](https://hono.dev/)
- **Telegram Library**: [grammY](https://grammy.dev/)
- **Media Player**: [Plyr 3.7](https://plyr.io/) + FontAwesome 6 + Google Fonts
- **Storage**: Cloudflare KV (`USERS_KV`)

---

## 🚀 Quick Setup & Deployment

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/achalkumardev/FileStreamBot.git
cd FileStreamBot
npm install
```

### 2. Configure Environment Variables
Copy `.dev.vars.example` to `.dev.vars`:
```bash
cp .dev.vars.example .dev.vars
```

Edit `.dev.vars` with your Telegram Bot Token and details:
```env
BOT_TOKEN=123456789:ABCDEF...
LOG_CHANNEL_ID=-100XXXXXXXXXX
ORIGIN_STREAM_URL=https://stream.yourdomain.com
UPDATES_CHANNEL=https://t.me/yourchannel
SPEED_REPORT_URL=https://t.me/yourchannel
EDGE_URL=https://tg-stream-edge.workers.dev
```

### 3. Setup Cloudflare Secrets
```bash
npx wrangler secret put BOT_TOKEN
```

### 4. Deploy to Cloudflare Workers
```bash
npx wrangler deploy
```

### 5. Register Telegram Webhook
```bash
curl -F "url=https://<your-worker-subdomain>.workers.dev/webhook" \
  "https://api.telegram.org/bot<YOUR_BOT_TOKEN>/setWebhook"
```

---

## 📄 License

MIT License © 2026 [achal kumar](https://github.com/achalkumardev)
