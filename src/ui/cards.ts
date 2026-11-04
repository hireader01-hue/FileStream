export function getFirstTimeStartCard(firstName: string): string {
  return `🎉 Welcome to File Stream Bot, ${firstName}! 🚀
━━━━━━━━━━━━━━━━━━━━
You've just unlocked the fastest Telegram File Streaming & Direct Download Engine, powered by 12 load-balanced workers and Cloudflare Anycast Edge!

⚡ What You Can Do:
• 📤 Send or forward any video, audio, or document (up to 4GB).
• 🎬 Stream instantly in VLC, MX Player, or Firefox browser with zero stalls.
• ⚡ Download at your network's full unthrottled speed (up to 60+ MB/s).
• 🔄 Fully compatible with 1DM, IDM, ADM, and Aria2 with pause/resume support.

💡 Quick Start:
Send or forward any file right here right now to generate your first streaming link!
━━━━━━━━━━━━━━━━━━━━`;
}

export function getReturningStartCard(firstName: string): string {
  return `File Stream Bot ⚡
━━━━━━━━━━━━━━━━━━━━
Hey ${firstName}! 👋 Welcome aboard!

I'm an ultra-fast Telegram File Streaming & Direct Download Bot, powered by 12 load-balanced multi-bot workers and the Cloudflare Anycast Edge Network.

🚀 Core Capabilities:
• ⚡ Multi-Bot Turbo Engine: 12 bots working together for maximum throughput
• 🔥 No Speed Cap: Download at the full speed your network provider offers
• 🧠 Smart Prefetch: 64MB RAM buffer for smooth, stall-free transfers
• 🌐 Cloudflare Edge: Ultra-low latency delivery
• 🎬 Instant Streaming: Play in VLC, MX Player or the Web Player
• 🔄 Resume Support: Works with IDM, 1DM, ADM & Aria2

📤 How to Use:
Just send or forward any file, video, or audio, and get your high-speed stream and download links instantly!

💡 Tip: Use VLC for streaming and 1DM/IDM for downloads.
━━━━━━━━━━━━━━━━━━━━`;
}

export function getHelpCard(): string {
  return `📖 How to Use Turbo File Stream Bot
━━━━━━━━━━━━━━━━━━━━
1. Get Stream Link:
• Send or forward any video, audio, or document to this bot.
• The bot will instantly return your direct stream & download links!

2. Watch in VLC / MX Player:
• Copy the 📺 VLC / MX Stream link.
• In VLC: Go to Media ➔ Open Network Stream and paste the URL.
• In MX Player: Go to Menu ➔ Network Stream and paste the URL.

3. Fast Downloads:
• Click ⚡ Fast Download or paste the link into 1DM, IDM, or ADM.
• Multi-threading (4-8 connections) is fully supported with pause/resume!

⚡ Available Commands:
/start - Welcome menu & bot status
/help - Usage instructions & tips
/about - Tech stack & architecture
/speed - Speed performance report`;
}

export function getAboutCard(): string {
  return `ℹ️ About Turbo File Stream Bot
━━━━━━━━━━━━━━━━━━━━
⚙️ Architecture & Tech Stack:
• Edge Frontend: Serverless TypeScript (grammY) on Cloudflare Edge
• Core Streaming: Go (Golang) + Custom gotd MTProto Pool
• Load Balancing: 12 Multi-Worker Bots (Round-Robin)
• Concurrency: 36–48 Parallel Chunk Streams
• RAM Prefetch Buffer: 64MB Zero-Stall Pipeline
• CDN / Proxy: Cloudflare Anycast Edge (HTTP/2)

🚀 Tested Performance:
• Peak Download Speed: 65.7 MB/s
• Average Sustained Speed: 41.1 MB/s
• Time to download 1.8GB: ~45 Seconds`;
}

export function getSpeedCard(): string {
  return `⚡ Live Speed & Benchmark Report
━━━━━━━━━━━━━━━━━━━━
📊 Performance Metrics:
• Peak Speed: 65.7 MB/s (~525 Mbps)
• Sustained Speed: 30 – 54 MB/s
• Average Throughput: 41.1 MB/s
• Buffer Depth: 64MB Prefetched in RAM
• Active Load Balancer: 12 Telegram Bots

📈 Benchmark Pattern Sample:
17 52 36 40 52 44 47 39 45 64 43 46 50 53 56 49 66 60 48 50 65 55 MB/s

Powered by 12x Round-Robin Workers & Cloudflare Anycast Edge!`;
}

export function getFileReadyCard(fileName: string, fileSizeStr: string, mimeType: string): string {
  return `⚡ FILE READY TO STREAM & DOWNLOAD ⚡
━━━━━━━━━━━━━━━━━━━━━
📁 Name: ${fileName}
📦 Size: ${fileSizeStr}
⚙️ Type: ${mimeType}
🚀 Edge: Cloudflare Anycast (BOM)
━━━━━━━━━━━━━━━━━━━━━
Click buttons below to stream or download up to 65+ MB/s!`;
}
