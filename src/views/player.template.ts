export interface PlayerPageData {
  fileName: string;
  fileSizeStr: string;
  mimeType: string;
  streamUrl: string;
  downloadUrl: string;
  messageId: string | number;
  hash: string;
  edgeLocation?: string;
  streamHost: string;
}

export function renderPlayerPage(data: PlayerPageData): string {
  const isAudio = data.mimeType.toLowerCase().includes('audio');
  const safeFileName = escapeHtml(data.fileName);
  const safeMimeType = escapeHtml(data.mimeType);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>${safeFileName} • Stream & Download</title>
  
  <!-- Modern Google Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
  
  <!-- Icons & Player Styles -->
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" />
  <link rel="stylesheet" href="https://cdn.plyr.io/3.7.8/plyr.css" />

  <style>
    :root {
      --bg-base: #06080d;
      --bg-surface: rgba(15, 20, 32, 0.75);
      --bg-card: rgba(22, 29, 47, 0.6);
      --border-subtle: rgba(255, 255, 255, 0.08);
      --border-focus: rgba(99, 102, 241, 0.45);
      --primary: #6366f1;
      --primary-light: #818cf8;
      --primary-glow: rgba(99, 102, 241, 0.35);
      --accent-cyan: #06b6d4;
      --accent-emerald: #10b981;
      --text-main: #f8fafc;
      --text-muted: #94a3b8;
      --text-dim: #64748b;
      --radius-xl: 20px;
      --radius-lg: 14px;
      --radius-md: 10px;
      --font-sans: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
      --font-mono: 'JetBrains Mono', monospace;
      --plyr-color-main: #6366f1;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      -webkit-tap-highlight-color: transparent;
    }

    body {
      background-color: var(--bg-base);
      color: var(--text-main);
      font-family: var(--font-sans);
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      position: relative;
      overflow-x: hidden;
      line-height: 1.5;
    }

    /* Ambient Background Glows */
    .ambient-glow-1 {
      position: fixed;
      top: -150px;
      left: 15%;
      width: 550px;
      height: 550px;
      background: radial-gradient(circle, rgba(99, 102, 241, 0.18) 0%, rgba(99, 102, 241, 0) 70%);
      filter: blur(80px);
      pointer-events: none;
      z-index: 0;
    }

    .ambient-glow-2 {
      position: fixed;
      top: 40%;
      right: -100px;
      width: 450px;
      height: 450px;
      background: radial-gradient(circle, rgba(6, 182, 212, 0.14) 0%, rgba(6, 182, 212, 0) 70%);
      filter: blur(80px);
      pointer-events: none;
      z-index: 0;
    }

    /* Grid Texture */
    .bg-grid {
      position: fixed;
      inset: 0;
      background-image: linear-gradient(rgba(255, 255, 255, 0.02) 1px, transparent 1px),
                        linear-gradient(90deg, rgba(255, 255, 255, 0.02) 1px, transparent 1px);
      background-size: 32px 32px;
      pointer-events: none;
      z-index: 0;
    }

    /* Navigation Bar */
    .navbar {
      position: sticky;
      top: 0;
      z-index: 50;
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      background: rgba(6, 8, 13, 0.75);
      border-bottom: 1px solid var(--border-subtle);
      padding: 14px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .nav-brand {
      display: flex;
      align-items: center;
      gap: 12px;
      text-decoration: none;
    }

    .brand-icon {
      width: 36px;
      height: 36px;
      background: linear-gradient(135deg, #6366f1, #06b6d4);
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 16px;
      box-shadow: 0 4px 14px var(--primary-glow);
    }

    .brand-title {
      font-size: 17px;
      font-weight: 700;
      letter-spacing: -0.02em;
      background: linear-gradient(135deg, #ffffff 40%, #c7d2fe 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .brand-badge {
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      padding: 2px 7px;
      background: rgba(99, 102, 241, 0.15);
      color: var(--primary-light);
      border: 1px solid rgba(99, 102, 241, 0.3);
      border-radius: 999px;
    }

    .engine-status-pill {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 6px 12px;
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: 999px;
      font-size: 12px;
      font-weight: 600;
      color: var(--text-muted);
    }

    .status-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #eab308;
      box-shadow: 0 0 8px rgba(234, 179, 8, 0.6);
      transition: all 0.3s ease;
    }

    .status-dot.online {
      background: var(--accent-emerald);
      box-shadow: 0 0 8px rgba(16, 185, 129, 0.8);
    }

    .status-dot.offline {
      background: #ef4444;
      box-shadow: 0 0 8px rgba(239, 68, 68, 0.8);
    }

    /* Main Container */
    .main-content {
      position: relative;
      z-index: 10;
      width: 100%;
      max-width: 1100px;
      margin: 0 auto;
      padding: 28px 20px 60px;
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    /* Player Card */
    .player-section {
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-xl);
      overflow: hidden;
      backdrop-filter: blur(24px);
      -webkit-backdrop-filter: blur(24px);
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
      transition: border-color 0.3s ease;
    }

    .player-section:hover {
      border-color: var(--border-focus);
    }

    .video-wrapper {
      position: relative;
      width: 100%;
      background: #000;
      aspect-ratio: 16 / 9;
    }

    .plyr--video {
      height: 100%;
      width: 100%;
    }

    /* Audio Mode Card */
    .audio-wrapper {
      padding: 48px 24px 36px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 24px;
      background: linear-gradient(180deg, rgba(30, 41, 59, 0.4) 0%, rgba(15, 23, 42, 0.7) 100%);
    }

    .audio-art {
      width: 90px;
      height: 90px;
      border-radius: 50%;
      background: linear-gradient(135deg, #6366f1, #06b6d4);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 36px;
      color: white;
      box-shadow: 0 10px 30px var(--primary-glow);
      animation: pulse-slow 3s infinite ease-in-out;
    }

    @keyframes pulse-slow {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.05); }
    }

    /* Engine Offline Banner */
    .offline-alert {
      display: none;
      background: rgba(239, 68, 68, 0.12);
      border: 1px solid rgba(239, 68, 68, 0.3);
      border-radius: var(--radius-lg);
      padding: 14px 18px;
      color: #fca5a5;
      font-size: 13px;
      align-items: center;
      gap: 12px;
      margin-bottom: 8px;
    }

    .offline-alert.show {
      display: flex;
    }

    /* File Metadata Header */
    .file-meta-header {
      padding: 24px 28px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      border-top: 1px solid var(--border-subtle);
    }

    .file-title-row {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 16px;
    }

    .file-title {
      font-size: 20px;
      font-weight: 700;
      color: var(--text-main);
      word-break: break-word;
      letter-spacing: -0.015em;
    }

    .badge-group {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
    }

    .tag-badge {
      font-size: 12px;
      font-weight: 600;
      padding: 4px 10px;
      border-radius: var(--radius-md);
      background: var(--bg-card);
      border: 1px solid var(--border-subtle);
      color: var(--text-muted);
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .tag-badge.size {
      color: var(--accent-cyan);
      border-color: rgba(6, 182, 212, 0.25);
      background: rgba(6, 182, 212, 0.08);
      font-family: var(--font-mono);
    }

    .tag-badge.turbo {
      color: #a855f7;
      border-color: rgba(168, 85, 247, 0.25);
      background: rgba(168, 85, 247, 0.08);
    }

    /* Action Buttons Bar */
    .action-bar {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 12px;
      margin-top: 6px;
    }

    .btn {
      padding: 13px 20px;
      border-radius: var(--radius-lg);
      font-size: 14px;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      text-decoration: none;
      cursor: pointer;
      border: none;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
      overflow: hidden;
    }

    .btn:active {
      transform: scale(0.98);
    }

    .btn-primary {
      background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%);
      color: white;
      box-shadow: 0 4px 18px var(--primary-glow);
    }

    .btn-primary:hover {
      background: linear-gradient(135deg, #818cf8 0%, #6366f1 100%);
      box-shadow: 0 6px 22px rgba(99, 102, 241, 0.5);
      transform: translateY(-1px);
    }

    .btn-secondary {
      background: var(--bg-card);
      color: var(--text-main);
      border: 1px solid var(--border-subtle);
    }

    .btn-secondary:hover {
      background: rgba(30, 41, 59, 0.8);
      border-color: var(--border-focus);
      color: white;
      transform: translateY(-1px);
    }

    .btn-outline {
      background: transparent;
      color: var(--text-muted);
      border: 1px solid var(--border-subtle);
    }

    .btn-outline:hover {
      background: rgba(255, 255, 255, 0.04);
      color: var(--text-main);
      border-color: rgba(255, 255, 255, 0.18);
    }

    /* Bento Grid Feature Specs */
    .bento-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 16px;
    }

    .bento-card {
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-lg);
      padding: 20px;
      backdrop-filter: blur(16px);
      transition: all 0.2s ease;
    }

    .bento-card:hover {
      border-color: var(--border-focus);
      transform: translateY(-2px);
    }

    .bento-icon {
      width: 40px;
      height: 40px;
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
      margin-bottom: 14px;
    }

    .bento-icon.workers { background: rgba(99, 102, 241, 0.15); color: var(--primary-light); }
    .bento-icon.buffer  { background: rgba(6, 182, 212, 0.15); color: var(--accent-cyan); }
    .bento-icon.speed   { background: rgba(16, 185, 129, 0.15); color: var(--accent-emerald); }
    .bento-icon.resume  { background: rgba(234, 179, 8, 0.15); color: #facc15; }

    .bento-title {
      font-size: 15px;
      font-weight: 700;
      color: var(--text-main);
      margin-bottom: 4px;
    }

    .bento-desc {
      font-size: 13px;
      color: var(--text-muted);
      line-height: 1.4;
    }

    /* Toast Notification */
    .toast-container {
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 100;
      display: flex;
      flex-direction: column;
      gap: 10px;
      pointer-events: none;
    }

    .toast {
      background: #1e293b;
      color: white;
      border: 1px solid rgba(255, 255, 255, 0.1);
      padding: 12px 20px;
      border-radius: var(--radius-md);
      font-size: 13px;
      font-weight: 600;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      gap: 10px;
      opacity: 0;
      transform: translateY(15px);
      transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .toast.show {
      opacity: 1;
      transform: translateY(0);
    }

    /* Responsive */
    @media (max-width: 640px) {
      .navbar { padding: 12px 16px; }
      .main-content { padding: 16px 14px 40px; }
      .file-meta-header { padding: 18px 16px; }
      .file-title { font-size: 17px; }
      .action-bar { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <div class="ambient-glow-1"></div>
  <div class="ambient-glow-2"></div>
  <div class="bg-grid"></div>

  <!-- Header -->
  <header class="navbar">
    <a href="#" class="nav-brand">
      <div class="brand-icon"><i class="fa-solid fa-bolt"></i></div>
      <span class="brand-title">TurboStream</span>
      <span class="brand-badge">Edge 4.0</span>
    </a>
    <div class="engine-status-pill" id="engineStatusPill">
      <div class="status-dot" id="engineStatusDot"></div>
      <span id="engineStatusText">Checking Engine...</span>
    </div>
  </header>

  <!-- Main Container -->
  <main class="main-content">

    <!-- Offline Alert -->
    <div class="offline-alert" id="engineOfflineBanner">
      <i class="fa-solid fa-triangle-exclamation"></i>
      <div>
        <strong>Streaming engine is currently offline.</strong> The player will automatically resume once the VPS engine starts.
      </div>
    </div>

    <!-- Media Player Section -->
    <section class="player-section">
      ${
        isAudio
          ? `
        <div class="audio-wrapper">
          <div class="audio-art"><i class="fa-solid fa-music"></i></div>
          <audio id="player" controls playsinline preload="metadata">
            <source src="${escapeHtml(data.streamUrl)}" type="${safeMimeType}" />
          </audio>
        </div>
      `
          : `
        <div class="video-wrapper">
          <video id="player" controls playsinline preload="metadata">
            <source src="${escapeHtml(data.streamUrl)}" type="${safeMimeType}" />
          </video>
        </div>
      `
      }

      <!-- Metadata & Action Area -->
      <div class="file-meta-header">
        <div class="file-title-row">
          <h1 class="file-title">${safeFileName}</h1>
        </div>

        <div class="badge-group">
          <span class="tag-badge size"><i class="fa-solid fa-database"></i> ${escapeHtml(data.fileSizeStr)}</span>
          <span class="tag-badge"><i class="fa-solid fa-file-code"></i> ${safeMimeType}</span>
          <span class="tag-badge turbo"><i class="fa-solid fa-network-wired"></i> 12x Workers Load-Balanced</span>
          <span class="tag-badge"><i class="fa-solid fa-earth-asia"></i> Cloudflare Anycast (BOM)</span>
        </div>

        <!-- Buttons -->
        <div class="action-bar">
          <a href="${escapeHtml(data.downloadUrl)}" class="btn btn-primary" id="btnDownload">
            <i class="fa-solid fa-arrow-down-to-bracket"></i>
            Fast Download (${escapeHtml(data.fileSizeStr)})
          </a>

          <button class="btn btn-secondary" onclick="openInVlc()">
            <i class="fa-solid fa-play"></i>
            Open in VLC / MX Player
          </button>

          <button class="btn btn-outline" onclick="copyStreamLink()">
            <i class="fa-regular fa-copy"></i>
            Copy Stream Link
          </button>
        </div>
      </div>
    </section>

    <!-- Bento Grid Tech Specs -->
    <section class="bento-grid">
      <div class="bento-card">
        <div class="bento-icon workers"><i class="fa-solid fa-server"></i></div>
        <h2 class="bento-title">12 Load-Balanced Workers</h2>
        <p class="bento-desc">Round-robin MTProto clients running simultaneously to eliminate single-worker speed caps.</p>
      </div>

      <div class="bento-card">
        <div class="bento-icon buffer"><i class="fa-solid fa-memory"></i></div>
        <h2 class="bento-title">64MB RAM Prefetch Pipeline</h2>
        <p class="bento-desc">Smooth, uninterrupted playback with smart chunk pre-buffering directly in server memory.</p>
      </div>

      <div class="bento-card">
        <div class="bento-icon speed"><i class="fa-solid fa-gauge-high"></i></div>
        <h2 class="bento-title">Uncapped Carrier Speeds</h2>
        <p class="bento-desc">Full unthrottled bandwidth delivery up to 65+ MB/s across Jio, Airtel, Vi, and BSNL networks.</p>
      </div>

      <div class="bento-card">
        <div class="bento-icon resume"><i class="fa-solid fa-rotate-right"></i></div>
        <h2 class="bento-title">Byte-Range & Resume Support</h2>
        <p class="bento-desc">Full support for multi-threading download managers like 1DM, IDM, ADM, and Aria2.</p>
      </div>
    </section>
  </main>

  <!-- Toast Container -->
  <div class="toast-container" id="toastContainer"></div>

  <!-- Plyr JS -->
  <script src="https://cdn.plyr.io/3.7.8/plyr.polyfilled.js"></script>
  <script>
    const streamUrl = ${JSON.stringify(data.streamUrl)};
    const streamHost = ${JSON.stringify(data.streamHost)};

    // Initialize Plyr
    const player = new Plyr('#player', {
      controls: [
        'play-large', 'play', 'progress', 'current-time', 'duration',
        'mute', 'volume', 'captions', 'settings', 'pip', 'airplay', 'fullscreen'
      ],
      speed: { selected: 1, options: [0.5, 0.75, 1, 1.25, 1.5, 2] },
      keyboard: { focused: true, global: true },
      tooltips: { controls: true, seek: true }
    });

    // Realtime Engine Ping Check
    async function checkEngineHealth() {
      const dot = document.getElementById('engineStatusDot');
      const text = document.getElementById('engineStatusText');
      const banner = document.getElementById('engineOfflineBanner');

      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 4000);
        const res = await fetch(streamHost + '/', {
          mode: 'cors',
          signal: controller.signal
        });
        clearTimeout(timeoutId);

        if (res.ok) {
          dot.className = 'status-dot online';
          text.innerText = 'Engine Online (60+ MB/s)';
          banner.classList.remove('show');
        } else {
          throw new Error('Non-200 response');
        }
      } catch (err) {
        dot.className = 'status-dot offline';
        text.innerText = 'Engine Offline';
        banner.classList.add('show');
      }
    }

    checkEngineHealth();
    setInterval(checkEngineHealth, 15000);

    // Toast Notification Utility
    function showToast(message, icon = 'fa-check') {
      const container = document.getElementById('toastContainer');
      const toast = document.createElement('div');
      toast.className = 'toast';
      toast.innerHTML = '<i class="fa-solid ' + icon + '"></i><span>' + message + '</span>';
      container.appendChild(toast);
      
      requestAnimationFrame(() => toast.classList.add('show'));
      setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
      }, 3500);
    }

    // Copy Direct Stream URL
    function copyStreamLink() {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(streamUrl).then(() => {
          showToast('Stream link copied to clipboard!');
        }).catch(() => fallbackCopy());
      } else {
        fallbackCopy();
      }
    }

    function fallbackCopy() {
      const ta = document.createElement('textarea');
      ta.value = streamUrl;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast('Stream link copied to clipboard!');
    }

    // Open in VLC / MX Player
    function openInVlc() {
      const isAndroid = /Android/i.test(navigator.userAgent);
      const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);

      if (isAndroid) {
        const intentUrl = 'intent:' + streamUrl.replace(/^https?:\\/\\//, '') + '#Intent;package=org.videolan.vlc;type=video/*;scheme=https;end';
        window.location.href = intentUrl;
        setTimeout(() => {
          copyStreamLink();
          showToast('Opened VLC. Link also copied!', 'fa-play');
        }, 800);
      } else if (isIOS) {
        window.location.href = 'vlc://' + streamUrl;
        setTimeout(() => copyStreamLink(), 800);
      } else {
        copyStreamLink();
        showToast('Link copied! Open VLC ➔ Media ➔ Open Network Stream', 'fa-info-circle');
      }
    }
  </script>
</body>
</html>`;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
