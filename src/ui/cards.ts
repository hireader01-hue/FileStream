export function getFirstTimeStartCard(firstName) {
  return `\u{1F389} Welcome to File Stream Bot, ${firstName}! \u{1F680}
\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501
You've just unlocked the fastest Telegram File Streaming & Direct Download Engine, powered by 12 load-balanced workers and Cloudflare Anycast Edge!

\u26A1 What You Can Do:
\u2022 \u{1F4E4} Send or forward any video, audio, or document (up to 4GB).
\u2022 \u{1F3AC} Stream instantly in VLC, MX Player, or Firefox browser with zero stalls.
\u2022 \u26A1 Download at your network's full unthrottled speed (up to 60+ MB/s).
\u2022 \u{1F504} Fully compatible with 1DM, IDM, ADM, and Aria2 with pause/resume support.

\u{1F4A1} Quick Start:
Send or forward any file right here right now to generate your first streaming link!
\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501`;
}
export function getReturningStartCard(firstName) {
  return `File Stream Bot \u26A1
\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501
Hey ${firstName}! \u{1F44B} Welcome aboard!

I'm an ultra-fast Telegram File Streaming & Direct Download Bot, powered by 12 load-balanced multi-bot workers and the Cloudflare Anycast Edge Network.

\u{1F680} Core Capabilities:
\u2022 \u26A1 Multi-Bot Turbo Engine: 12 bots working together for maximum throughput
\u2022 \u{1F525} No Speed Cap: Download at the full speed your network provider offers
\u2022 \u{1F9E0} Smart Prefetch: 64MB RAM buffer for smooth, stall-free transfers
\u2022 \u{1F310} Cloudflare Edge: Ultra-low latency delivery
\u2022 \u{1F3AC} Instant Streaming: Play in VLC, MX Player or the Web Player
\u2022 \u{1F504} Resume Support: Works with IDM, 1DM, ADM & Aria2

\u{1F4E4} How to Use:
Just send or forward any file, video, or audio, and get your high-speed stream and download links instantly!

\u{1F4A1} Tip: Use VLC for streaming and 1DM/IDM for downloads.
\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501`;
}
export function getHelpCard() {
  return `\u{1F4D6} How to Use Turbo File Stream Bot
\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501
1. Get Stream Link:
\u2022 Send or forward any video, audio, or document to this bot.
\u2022 The bot will instantly return your direct stream & download links!

2. Watch in VLC / MX Player:
\u2022 Copy the \u{1F4FA} VLC / MX Stream link.
\u2022 In VLC: Go to Media \u2794 Open Network Stream and paste the URL.
\u2022 In MX Player: Go to Menu \u2794 Network Stream and paste the URL.

3. Fast Downloads:
\u2022 Click \u26A1 Fast Download or paste the link into 1DM, IDM, or ADM.
\u2022 Multi-threading (4-8 connections) is fully supported with pause/resume!

\u26A1 Available Commands:
/start - Welcome menu & bot status
/help - Usage instructions & tips
/about - Tech stack & architecture
/speed - Speed performance report`;
}
export function getAboutCard() {
  return `\u2139\uFE0F About Turbo File Stream Bot
\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501
\u2699\uFE0F Architecture & Tech Stack:
\u2022 Edge Frontend: Serverless TypeScript (grammY) on Cloudflare Edge
\u2022 Core Streaming: Go (Golang) + Custom gotd MTProto Pool
\u2022 Load Balancing: 12 Multi-Worker Bots (Round-Robin)
\u2022 Concurrency: 36\u201348 Parallel Chunk Streams
\u2022 RAM Prefetch Buffer: 64MB Zero-Stall Pipeline
\u2022 CDN / Proxy: Cloudflare Anycast Edge (HTTP/2)

\u{1F680} Tested Performance:
\u2022 Peak Download Speed: 65.7 MB/s
\u2022 Average Sustained Speed: 41.1 MB/s
\u2022 Time to download 1.8GB: ~45 Seconds`;
}
export function getSpeedCard() {
  return `\u26A1 Live Speed & Benchmark Report
\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501
\u{1F4CA} Performance Metrics:
\u2022 Peak Speed: 65.7 MB/s (~525 Mbps)
\u2022 Sustained Speed: 30 \u2013 54 MB/s
\u2022 Average Throughput: 41.1 MB/s
\u2022 Buffer Depth: 64MB Prefetched in RAM
\u2022 Active Load Balancer: 12 Telegram Bots

\u{1F4C8} Benchmark Pattern Sample:
17 52 36 40 52 44 47 39 45 64 43 46 50 53 56 49 66 60 48 50 65 55 MB/s

Powered by 12x Round-Robin Workers & Cloudflare Anycast Edge!`;
}
export function getFileReadyCard(fileName, fileSizeStr, mimeType) {
  return `\u26A1 FILE READY TO STREAM & DOWNLOAD \u26A1
\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501
\u{1F4C1} Name: ${fileName}
\u{1F4E6} Size: ${fileSizeStr}
\u2699\uFE0F Type: ${mimeType}
\u{1F680} Edge: Cloudflare Anycast (BOM)
\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501
Click buttons below to stream or download up to 65+ MB/s!`;
}
export function getEngineOnlineCard(latencyMs) {
  const latencyStr = latencyMs ? ` (${latencyMs}ms)` : "";
  return `\u26A1 TURBO ENGINE STATUS: ONLINE \u{1F7E2}
\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501
\u{1F680} Engine State: Active & Ready${latencyStr}
\u{1F916} Workers: 11 MTProto Gotd Bots
\u{1F310} Delivery: Cloudflare Anycast Edge (BOM)
\u{1F3CE}\uFE0F Throughput: Unthrottled (up to 65+ MB/s)

\u2728 Streaming and downloading are active! You can play videos directly or use Fast Download.
\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501`;
}
export function getEngineWakingCard(state = "starting") {
  return `\u{1F680} WAKING UP TURBO ENGINE... \u26A1
\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501
\u{1F4E1} Signal Sent: AWS EC2 (ap-south-1)
\u{1F504} Server State: ${state.toUpperCase()}
\u23F3 Estimated Startup: 10 \u2013 15 seconds

\u2699\uFE0F Auto-Initialization Sequence:
1. EC2 Instance Booting [Done]
2. 11 MTProto Worker Bots Starting...
3. Cloudflare Tunnel Syncing...

\u{1F4A1} Your links will activate automatically as soon as the countdown completes!
\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501`;
}
export function getEngineErrorCard(error3) {
  return `\u274C TURBO ENGINE ERROR
\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501
Failed to contact AWS wake endpoint:
\u26A0\uFE0F ${error3}

Please contact the bot administrator or try again in a few moments.
\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501`;
}
export function getBroadcastSuccessCard(total, success, failed, durationSec) {
  return `\u{1F4E2} BROADCAST REPORT COMPLETED \u{1F680}
\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501
\u{1F465} Total Targeted: ${total} users
\u2705 Delivered: ${success}
\u274C Failed/Blocked: ${failed}
\u23F1\uFE0F Duration: ${durationSec.toFixed(1)}s
\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501`;
}
