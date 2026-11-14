export function renderPlayerPage(data) {
  const isAudio = data.mimeType.toLowerCase().includes("audio");
  const safeFileName = escapeHtml(data.fileName);
  const safeMimeType = escapeHtml(data.mimeType);
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>${safeFileName} \u2022 Stream & Download</title>
  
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
      background: rgba(30, 27, 75, 0.7);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border: 1px solid rgba(129, 140, 248, 0.35);
      border-radius: var(--radius-lg);
      padding: 16px 20px;
      color: var(--text-main);
      font-size: 13px;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 16px;
      box-shadow: 0 10px 30px -10px rgba(99, 102, 241, 0.3);
    }

    .offline-alert.show {
      display: flex;
    }

    .wake-icon-wrap {
      width: 40px;
      height: 40px;
      background: rgba(99, 102, 241, 0.2);
      border: 1px solid rgba(99, 102, 241, 0.4);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--accent-cyan);
      font-size: 18px;
      flex-shrink: 0;
    }

    .pulse-bolt {
      animation: pulse-bolt 1.5s infinite;
    }

    @keyframes pulse-bolt {
      0%, 100% { opacity: 1; transform: scale(1); filter: drop-shadow(0 0 6px #06b6d4); }
      50% { opacity: 0.5; transform: scale(0.85); filter: none; }
    }

    .wake-info {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .wake-title-row {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 14px;
    }

    .wake-countdown-pill {
      background: rgba(6, 182, 212, 0.15);
      border: 1px solid rgba(6, 182, 212, 0.35);
      color: var(--accent-cyan);
      padding: 2px 10px;
      border-radius: 9999px;
      font-size: 11px;
      font-weight: 700;
      font-family: var(--font-mono);
    }

    .wake-subtext {
      color: var(--text-muted);
      font-size: 12px;
      line-height: 1.4;
    }

    .wake-now-btn {
      background: linear-gradient(135deg, var(--primary) 0%, #4f46e5 100%);
      color: #fff;
      border: none;
      padding: 9px 16px;
      border-radius: var(--radius-md);
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 6px;
      transition: all 0.2s;
      white-space: nowrap;
    }

    .wake-now-btn:hover {
      transform: translateY(-1px);
      box-shadow: 0 4px 14px var(--primary-glow);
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

    /* External Player Modal / Sheet */
    .player-modal-backdrop {
      position: fixed;
      inset: 0;
      z-index: 200;
      background: rgba(3, 5, 10, 0.78);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      opacity: 0;
      visibility: hidden;
      transition: opacity 0.25s cubic-bezier(0.16, 1, 0.3, 1), visibility 0.25s;
    }
    .player-modal-backdrop.open {
      opacity: 1;
      visibility: visible;
    }
    .player-modal-card {
      width: 100%;
      max-width: 460px;
      background: linear-gradient(180deg, rgba(19, 26, 43, 0.96) 0%, rgba(11, 15, 26, 0.98) 100%);
      border: 1px solid rgba(99, 102, 241, 0.3);
      border-radius: 22px;
      padding: 22px;
      box-shadow: 0 25px 70px rgba(0, 0, 0, 0.75), 0 0 40px rgba(99, 102, 241, 0.15);
      transform: translateY(20px) scale(0.96);
      transition: transform 0.28s cubic-bezier(0.16, 1, 0.3, 1);
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .player-modal-backdrop.open .player-modal-card {
      transform: translateY(0) scale(1);
    }
    .modal-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--border-subtle);
    }
    .modal-title-wrap {
      display: flex;
      flex-direction: column;
      gap: 3px;
    }
    .modal-title {
      font-size: 17px;
      font-weight: 700;
      color: var(--text-main);
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .modal-title i {
      color: var(--primary-light);
    }
    .modal-subtitle {
      font-size: 12px;
      color: var(--text-muted);
    }
    .modal-close-btn {
      width: 34px;
      height: 34px;
      border-radius: 10px;
      border: 1px solid var(--border-subtle);
      background: rgba(255, 255, 255, 0.04);
      color: var(--text-muted);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      transition: all 0.2s;
      flex-shrink: 0;
    }
    .modal-close-btn:hover {
      background: rgba(255, 255, 255, 0.1);
      color: white;
      border-color: rgba(255, 255, 255, 0.2);
    }
    .player-options-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .player-option-btn {
      width: 100%;
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 14px;
      padding: 13px 15px;
      display: flex;
      align-items: center;
      gap: 14px;
      cursor: pointer;
      text-align: left;
      transition: all 0.2s ease;
      color: var(--text-main);
      font-family: var(--font-sans);
    }
    .player-option-btn:hover {
      background: rgba(99, 102, 241, 0.1);
      border-color: rgba(99, 102, 241, 0.45);
      transform: translateY(-1px);
    }
    .player-option-btn:active {
      transform: scale(0.985);
    }
    .player-option-btn.other-option {
      margin-top: 4px;
      background: linear-gradient(135deg, rgba(99, 102, 241, 0.14) 0%, rgba(6, 182, 212, 0.1) 100%);
      border-color: rgba(99, 102, 241, 0.35);
    }
    .player-option-btn.other-option:hover {
      background: linear-gradient(135deg, rgba(99, 102, 241, 0.24) 0%, rgba(6, 182, 212, 0.18) 100%);
      border-color: rgba(6, 182, 212, 0.55);
    }
    .app-icon-box {
      width: 42px;
      height: 42px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
      flex-shrink: 0;
      font-weight: 700;
    }
    .app-icon-box.vlc {
      background: linear-gradient(135deg, rgba(249, 115, 22, 0.22), rgba(234, 88, 12, 0.12));
      color: #fb923c;
      border: 1px solid rgba(249, 115, 22, 0.35);
    }
    .app-icon-box.mx {
      background: linear-gradient(135deg, rgba(59, 130, 246, 0.22), rgba(37, 99, 235, 0.12));
      color: #60a5fa;
      border: 1px solid rgba(59, 130, 246, 0.35);
    }
    .app-icon-box.playit {
      background: linear-gradient(135deg, rgba(168, 85, 247, 0.22), rgba(147, 51, 234, 0.12));
      color: #c084fc;
      border: 1px solid rgba(168, 85, 247, 0.35);
    }
    .app-icon-box.idm {
      background: linear-gradient(135deg, rgba(16, 185, 129, 0.22), rgba(5, 150, 105, 0.12));
      color: #34d399;
      border: 1px solid rgba(16, 185, 129, 0.35);
    }
    .app-icon-box.other {
      background: linear-gradient(135deg, #6366f1, #06b6d4);
      color: #ffffff;
      box-shadow: 0 4px 12px rgba(99, 102, 241, 0.35);
    }
    .app-meta {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .app-name {
      font-size: 14px;
      font-weight: 700;
      color: var(--text-main);
    }
    .app-desc {
      font-size: 11.5px;
      color: var(--text-muted);
    }
    .app-arrow {
      color: var(--text-dim);
      font-size: 13px;
      transition: transform 0.2s, color 0.2s;
    }
    .player-option-btn:hover .app-arrow {
      color: var(--text-main);
      transform: translateX(3px);
    }
    .modal-divider {
      height: 1px;
      background: var(--border-subtle);
      margin: 2px 0;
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

    <!-- Sleek Auto-Wake Engine Banner -->
    <div class="offline-alert" id="engineOfflineBanner">
      <div class="wake-icon-wrap">
        <i class="fa-solid fa-bolt-lightning pulse-bolt"></i>
      </div>
      <div class="wake-info">
        <div class="wake-title-row">
          <strong>Turbo Engine is in Sleep Mode</strong>
          <span class="wake-countdown-pill" id="wakePill">Auto-Waking in <span id="playerWakeSec">15</span>s</span>
        </div>
        <p class="wake-subtext">Waking AWS EC2 & initializing 11 Gotd workers. Video will auto-play as soon as stream pipe connects!</p>
      </div>
      <button class="wake-now-btn" id="wakeNowBtn" onclick="manualWakeClick()">
        <i class="fa-solid fa-power-off"></i> Wake Now
      </button>
    </div>

    <!-- Media Player Section -->
    <section class="player-section">
      ${isAudio ? `
        <div class="audio-wrapper">
          <div class="audio-art"><i class="fa-solid fa-music"></i></div>
          <audio id="player" controls playsinline preload="metadata">
            <source src="${escapeHtml(data.streamUrl)}" type="${safeMimeType}" />
          </audio>
        </div>
      ` : `
        <div class="video-wrapper">
          <video id="player" controls playsinline preload="metadata">
            <source src="${escapeHtml(data.streamUrl)}" type="${safeMimeType}" />
          </video>
        </div>
      `}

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

          <button class="btn btn-secondary" onclick="openPlayerModal()">
            <i class="fa-solid fa-up-right-from-square"></i>
            Stream in App / Player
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

  <!-- External Player Selector Modal -->
  <div class="player-modal-backdrop" id="playerModalBackdrop" onclick="handleBackdropClick(event)">
    <div class="player-modal-card" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
      <div class="modal-header">
        <div class="modal-title-wrap">
          <div class="modal-title" id="modalTitle">
            <i class="fa-solid fa-circle-play"></i>
            <span>Stream in External Player</span>
          </div>
          <span class="modal-subtitle">Choose an app to stream directly without waiting for full download</span>
        </div>
        <button class="modal-close-btn" onclick="closePlayerModal()" aria-label="Close">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>

      <div class="player-options-list">
        <button class="player-option-btn" onclick="launchExternalPlayer('vlc')">
          <div class="app-icon-box vlc"><i class="fa-solid fa-traffic-cone"></i></div>
          <div class="app-meta">
            <span class="app-name">Open in VLC Player</span>
            <span class="app-desc">Dual-Audio, Subtitles & MKV/MP4 Support</span>
          </div>
          <i class="fa-solid fa-chevron-right app-arrow"></i>
        </button>

        <button class="player-option-btn" onclick="launchExternalPlayer('mx')">
          <div class="app-icon-box mx"><i class="fa-solid fa-circle-play"></i></div>
          <div class="app-meta">
            <span class="app-name">Open in MX Player</span>
            <span class="app-desc">HW+ Hardware Acceleration & Smooth Seeking</span>
          </div>
          <i class="fa-solid fa-chevron-right app-arrow"></i>
        </button>

        <button class="player-option-btn" onclick="launchExternalPlayer('playit')">
          <div class="app-icon-box playit"><i class="fa-solid fa-bolt"></i></div>
          <div class="app-meta">
            <span class="app-name">Open in PLAYit</span>
            <span class="app-desc">Floating Pop-up Player & HD Audio</span>
          </div>
          <i class="fa-solid fa-chevron-right app-arrow"></i>
        </button>

        <button class="player-option-btn" onclick="launchExternalPlayer('1dm')">
          <div class="app-icon-box idm"><i class="fa-solid fa-cloud-arrow-down"></i></div>
          <div class="app-meta">
            <span class="app-name">Open in 1DM+ Downloader</span>
            <span class="app-desc">Up to 32 Threads Max Speed Download</span>
          </div>
          <i class="fa-solid fa-chevron-right app-arrow"></i>
        </button>

        <div class="modal-divider"></div>

        <button class="player-option-btn other-option" onclick="launchExternalPlayer('other')">
          <div class="app-icon-box other"><i class="fa-solid fa-mobile-screen-button"></i></div>
          <div class="app-meta">
            <span class="app-name">Other Players (System Chooser)</span>
            <span class="app-desc">Choose any installed player from your phone's default menu</span>
          </div>
          <i class="fa-solid fa-up-right-from-square app-arrow"></i>
        </button>
      </div>
    </div>
  </div>

  <!-- Toast Container -->
  <div class="toast-container" id="toastContainer"></div>

  <!-- Plyr JS -->
  <script src="https://cdn.plyr.io/3.7.8/plyr.polyfilled.js"><\/script>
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

    // Realtime Engine Ping & Auto-Wake
    let isWakeTriggered = false;
    let wakeCountdownSec = 15;
    let wakeCountdownTimer = null;

    async function checkEngineHealth() {
      const dot = document.getElementById('engineStatusDot');
      const text = document.getElementById('engineStatusText');
      const banner = document.getElementById('engineOfflineBanner');

      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2500);
        const res = await fetch(streamHost + '/', {
          mode: 'cors',
          signal: controller.signal
        });
        clearTimeout(timeoutId);

        if (res.ok) {
          dot.className = 'status-dot online';
          text.innerText = 'Engine Online (60+ MB/s)';
          banner.classList.remove('show');
          if (wakeCountdownTimer) {
            clearInterval(wakeCountdownTimer);
            wakeCountdownTimer = null;
          }
          return true;
        } else {
          throw new Error('Non-200 response');
        }
      } catch (err) {
        dot.className = 'status-dot offline';
        text.innerText = 'Engine Sleeping';
        banner.classList.add('show');

        // Trigger auto-wake once on load if engine is sleeping
        if (!isWakeTriggered) {
          isWakeTriggered = true;
          fetch('/api/wake', { method: 'POST' }).catch(() => {});
          startWakeCountdown();
        }
        return false;
      }
    }

    function startWakeCountdown() {
      if (wakeCountdownTimer) return;
      const secElem = document.getElementById('playerWakeSec');
      wakeCountdownSec = 15;
      wakeCountdownTimer = setInterval(async () => {
        wakeCountdownSec--;
        if (wakeCountdownSec < 0) wakeCountdownSec = 0;
        if (secElem) secElem.innerText = wakeCountdownSec;

        if (wakeCountdownSec <= 10) {
          const isOnline = await checkEngineHealth();
          if (isOnline) {
            clearInterval(wakeCountdownTimer);
            wakeCountdownTimer = null;
            showToast('Turbo Engine Online! Playing video...', 'fa-bolt');
            setTimeout(() => {
              window.location.reload();
            }, 800);
          }
        }

        if (wakeCountdownSec === 0) {
          clearInterval(wakeCountdownTimer);
          wakeCountdownTimer = null;
          setTimeout(() => {
            window.location.reload();
          }, 1000);
        }
      }, 1000);
    }

    function manualWakeClick() {
      const btn = document.getElementById('wakeNowBtn');
      if (btn) btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Waking...';
      fetch('/api/wake', { method: 'POST' })
        .then(() => {
          showToast('Wake signal sent to AWS EC2!', 'fa-satellite-dish');
          startWakeCountdown();
        })
        .catch(() => {});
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

    const fileName = ${JSON.stringify(data.fileName || "video.mp4")};
    function getNamedStreamUrl() {
      try {
        const u = new URL(streamUrl);
        const cleanName = encodeURIComponent(fileName.split(" ").join("_"));
        if (!u.pathname.endsWith(cleanName)) {
          if (u.pathname.endsWith("/")) u.pathname = u.pathname.slice(0, -1);
          u.pathname = u.pathname + "/" + cleanName;
        }
        return u.toString();
      } catch (e) {
        return streamUrl;
      }
    }

    function openPlayerModal() {
      const modal = document.getElementById('playerModalBackdrop');
      if (modal) modal.classList.add('open');
    }

    function closePlayerModal() {
      const modal = document.getElementById('playerModalBackdrop');
      if (modal) modal.classList.remove('open');
    }

    function handleBackdropClick(e) {
      if (e.target && e.target.id === 'playerModalBackdrop') {
        closePlayerModal();
      }
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closePlayerModal();
    });

    function launchExternalPlayer(appType) {
      const targetStreamUrl = getNamedStreamUrl();
      const noSchemeUrl = targetStreamUrl.replace('https://', '').replace('http://', '');
      const isAndroid = /Android/i.test(navigator.userAgent);
      const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);

      closePlayerModal();

      if (isAndroid) {
        let intentUrl = '';
        if (appType === 'vlc') {
          intentUrl = 'intent://' + noSchemeUrl + '#Intent;action=android.intent.action.VIEW;scheme=https;type=video/*;package=org.videolan.vlc;S.title=' + encodeURIComponent(fileName) + ';end';
          showToast('Launching VLC Player...', 'fa-play');
        } else if (appType === 'mx') {
          intentUrl = 'intent://' + noSchemeUrl + '#Intent;action=android.intent.action.VIEW;scheme=https;type=video/*;package=com.mxtech.videoplayer.ad;S.title=' + encodeURIComponent(fileName) + ';end';
          showToast('Launching MX Player...', 'fa-play');
        } else if (appType === 'playit') {
          intentUrl = 'intent://' + noSchemeUrl + '#Intent;action=android.intent.action.VIEW;scheme=https;type=video/*;package=com.playit.videoplayer;S.title=' + encodeURIComponent(fileName) + ';end';
          showToast('Launching PLAYit...', 'fa-bolt');
        } else if (appType === '1dm') {
          intentUrl = 'intent://' + noSchemeUrl + '#Intent;action=android.intent.action.VIEW;scheme=https;package=idm.internet.download.manager;end';
          showToast('Launching 1DM Downloader...', 'fa-cloud-arrow-down');
        } else {
          intentUrl = 'intent://' + noSchemeUrl + '#Intent;action=android.intent.action.VIEW;scheme=https;type=video/*;S.title=' + encodeURIComponent(fileName) + ';end';
          showToast('Opening Android App Chooser...', 'fa-mobile-screen-button');
        }
        window.location.href = intentUrl;
      } else if (isIOS) {
        if (appType === 'vlc') {
          window.location.href = 'vlc://' + targetStreamUrl;
        } else {
          copyStreamLink();
          showToast('Link copied! Paste in your iOS player Network Stream.', 'fa-info-circle');
        }
      } else {
        if (appType === 'vlc') {
          window.location.href = 'vlc://' + targetStreamUrl;
        }
        copyStreamLink();
        showToast('Stream link copied! Open your player -> Open Network Stream', 'fa-info-circle');
      }
    }
  <\/script>
</body>
</html>`;
}
function escapeHtml(str2) {
  return str2.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}

// src/routes/player.route.ts
export function renderOpenPlayerPage(params) {
  const { fileName, fileSizeStr, mimeType, streamUrl, downloadUrl, watchUrl, messageId, hash: hash2, streamHost } = params;
  const safeTitle = escapeHtml(fileName);
  const cleanHost = streamHost.endsWith("/") ? streamHost.slice(0, -1) : streamHost;
  const cleanName = encodeURIComponent(fileName.split(" ").join("_"));
  const namedStreamUrl = `${cleanHost}/stream/${messageId}/${cleanName}?hash=${hash2}`;
  const scheme = namedStreamUrl.startsWith("https") ? "https" : "http";
  const cleanUrlNoProto = namedStreamUrl.replace("https://", "").replace("http://", "");
  const encodedTitle = encodeURIComponent(fileName);
  const systemChooserIntent = `intent://${cleanUrlNoProto}#Intent;action=android.intent.action.VIEW;scheme=${scheme};type=video/*;S.title=${encodedTitle};end`;

  return `<!DOCTYPE html>
<html lang="en" class="dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>Open in Player \u2022 ${safeTitle}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" />
  <style>
    :root {
      --bg-base: #06080f;
      --bg-card: rgba(18, 24, 38, 0.88);
      --border-subtle: rgba(255, 255, 255, 0.09);
      --primary: #6366f1;
      --text-main: #f8fafc;
      --text-muted: #94a3b8;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; -webkit-tap-highlight-color: transparent; }
    body {
      font-family: 'Plus Jakarta Sans', -apple-system, sans-serif;
      background-color: var(--bg-base);
      background-image:
        radial-gradient(circle at 15% 15%, rgba(99, 102, 241, 0.18), transparent 45%),
        radial-gradient(circle at 85% 85%, rgba(6, 182, 212, 0.15), transparent 45%);
      color: var(--text-main);
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
    }
    .launcher-card {
      width: 100%;
      max-width: 440px;
      background: var(--bg-card);
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 24px;
      padding: 22px;
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.75), 0 0 40px rgba(99, 102, 241, 0.12);
    }
    .status-pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 6px 12px;
      border-radius: 999px;
      background: rgba(99, 102, 241, 0.14);
      border: 1px solid rgba(99, 102, 241, 0.35);
      color: #a5b4fc;
      font-size: 11.5px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 14px;
    }
    .pulse-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #818cf8;
      box-shadow: 0 0 10px #818cf8;
      animation: pulse 1.5s infinite;
    }
    @keyframes pulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.45; transform: scale(0.85); }
    }
    .file-title {
      font-size: 16px;
      font-weight: 800;
      color: #ffffff;
      line-height: 1.35;
      word-break: break-word;
      margin-bottom: 6px;
    }
    .file-meta {
      font-size: 12px;
      color: var(--text-muted);
      font-family: 'JetBrains Mono', monospace;
      margin-bottom: 18px;
    }
    .chooser-hero-btn {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      padding: 15px 18px;
      border-radius: 16px;
      background: linear-gradient(135deg, #6366f1 0%, #4f46e5 55%, #0891b2 100%);
      color: #ffffff;
      text-decoration: none;
      font-weight: 800;
      font-size: 14.5px;
      box-shadow: 0 12px 28px -6px rgba(99, 102, 241, 0.55);
      border: 1px solid rgba(255, 255, 255, 0.2);
      margin-bottom: 16px;
      transition: transform 0.18s ease, box-shadow 0.18s ease;
      cursor: pointer;
    }
    .chooser-hero-btn:active {
      transform: scale(0.98);
    }
    .chooser-hero-left {
      display: flex;
      align-items: center;
      gap: 13px;
      text-align: left;
    }
    .chooser-hero-icon {
      width: 42px;
      height: 42px;
      border-radius: 12px;
      background: rgba(255, 255, 255, 0.18);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 19px;
      flex-shrink: 0;
    }
    .chooser-hero-sub {
      display: block;
      font-size: 11.5px;
      font-weight: 500;
      color: rgba(255, 255, 255, 0.82);
      margin-top: 2px;
    }
    .divider-label {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.7px;
      color: #64748b;
      margin: 12px 0 10px;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .divider-label::after {
      content: "";
      flex: 1;
      height: 1px;
      background: rgba(255, 255, 255, 0.08);
    }
    .player-list {
      display: flex;
      flex-direction: column;
      gap: 9px;
    }
    .player-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 11px 14px;
      border-radius: 14px;
      background: rgba(255, 255, 255, 0.035);
      border: 1px solid rgba(255, 255, 255, 0.075);
      color: #f8fafc;
      text-decoration: none;
      cursor: pointer;
      transition: all 0.18s ease;
    }
    .player-item:hover, .player-item:active {
      background: rgba(99, 102, 241, 0.12);
      border-color: rgba(99, 102, 241, 0.4);
      transform: translateY(-1px);
    }
    .player-item-left {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .player-icon {
      width: 38px;
      height: 38px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 17px;
      flex-shrink: 0;
    }
    .icon-vlc { background: rgba(249, 115, 22, 0.16); color: #fb923c; border: 1px solid rgba(249, 115, 22, 0.32); }
    .icon-mx { background: rgba(59, 130, 246, 0.16); color: #60a5fa; border: 1px solid rgba(59, 130, 246, 0.32); }
    .icon-playit { background: rgba(16, 185, 129, 0.16); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.32); }
    .icon-1dm { background: rgba(236, 72, 153, 0.16); color: #f472b6; border: 1px solid rgba(236, 72, 153, 0.32); }
    .player-name { font-size: 13.5px; font-weight: 700; color: #f8fafc; }
    .player-desc { font-size: 11px; color: #94a3b8; margin-top: 1px; }
    .player-arrow { color: #64748b; font-size: 13px; }
    .bottom-actions {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin-top: 16px;
      padding-top: 14px;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
    }
    .sec-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      padding: 10px 12px;
      border-radius: 12px;
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(255, 255, 255, 0.09);
      color: #cbd5e1;
      font-size: 12px;
      font-weight: 600;
      text-decoration: none;
      cursor: pointer;
    }
    .sec-btn:hover { background: rgba(255, 255, 255, 0.08); color: #ffffff; }
    .toast {
      position: fixed;
      bottom: 22px;
      left: 50%;
      transform: translateX(-50%) translateY(80px);
      background: rgba(15, 23, 42, 0.95);
      border: 1px solid rgba(99, 102, 241, 0.45);
      color: #fff;
      padding: 10px 18px;
      border-radius: 999px;
      font-size: 12.5px;
      font-weight: 600;
      transition: transform 0.25s ease;
      z-index: 100;
    }
    .toast.show { transform: translateX(-50%) translateY(0); }
  </style>
</head>
<body>
  <main class="launcher-card">
    <div class="status-pill">
      <span class="pulse-dot"></span>
      <span id="statusLabel">Opening Phone Player Chooser...</span>
    </div>
    <div class="file-title">${safeTitle}</div>
    <div class="file-meta">${fileSizeStr} \u2022 ${escapeHtml(mimeType)}</div>

    <a id="autoChooserBtn" href="${systemChooserIntent}" onclick="launchPlayer('other'); return false;" class="chooser-hero-btn">
      <div class="chooser-hero-left">
        <div class="chooser-hero-icon"><i class="fa-solid fa-mobile-screen-button"></i></div>
        <div>
          <div>Choose Player from Phone</div>
          <span class="chooser-hero-sub">Opens your phone's installed video players</span>
        </div>
      </div>
      <i class="fa-solid fa-chevron-right"></i>
    </a>

    <div class="divider-label">Or Direct Launch</div>

    <div class="player-list">
      <div class="player-item" onclick="launchPlayer('vlc')">
        <div class="player-item-left">
          <div class="player-icon icon-vlc"><i class="fa-solid fa-traffic-cone"></i></div>
          <div>
            <div class="player-name">Open in VLC Player</div>
            <div class="player-desc">Best for MKV, Multi-Audio & Subtitles</div>
          </div>
        </div>
        <i class="fa-solid fa-chevron-right player-arrow"></i>
      </div>

      <div class="player-item" onclick="launchPlayer('mx')">
        <div class="player-item-left">
          <div class="player-icon icon-mx"><i class="fa-solid fa-circle-play"></i></div>
          <div>
            <div class="player-name">Open in MX Player</div>
            <div class="player-desc">Hardware Acceleration (HW+)</div>
          </div>
        </div>
        <i class="fa-solid fa-chevron-right player-arrow"></i>
      </div>

      <div class="player-item" onclick="launchPlayer('playit')">
        <div class="player-item-left">
          <div class="player-icon icon-playit"><i class="fa-solid fa-play"></i></div>
          <div>
            <div class="player-name">Open in PLAYit</div>
            <div class="player-desc">All-in-One Android Video Player</div>
          </div>
        </div>
        <i class="fa-solid fa-chevron-right player-arrow"></i>
      </div>

      <div class="player-item" onclick="launchPlayer('1dm')">
        <div class="player-item-left">
          <div class="player-icon icon-1dm"><i class="fa-solid fa-bolt"></i></div>
          <div>
            <div class="player-name">Open in 1DM+</div>
            <div class="player-desc">High-Speed Stream & Download Manager</div>
          </div>
        </div>
        <i class="fa-solid fa-chevron-right player-arrow"></i>
      </div>
    </div>

    <div class="bottom-actions">
      <a href="${watchUrl}" class="sec-btn">
        <i class="fa-solid fa-globe"></i>
        <span>Web Player</span>
      </a>
      <button type="button" onclick="copyStreamUrl()" class="sec-btn">
        <i class="fa-regular fa-copy"></i>
        <span>Copy Stream Link</span>
      </button>
    </div>
  </main>

  <div id="toast" class="toast">Stream link copied!</div>

  <script>
    const namedStreamUrl = "${namedStreamUrl}";
    const rawStreamUrl = "${streamUrl}";
    const fileName = "${safeTitle.replace(/"/g, "")}";
    const systemChooserIntent = "${systemChooserIntent}";

    // Wake backend engine in background if needed
    fetch('/api/wake', { method: 'POST' }).catch(function() {});

    function launchPlayer(type) {
      const isAndroid = /Android/i.test(navigator.userAgent);
      const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);
      const cleanUrl = namedStreamUrl.replace('https://', '').replace('http://', '');
      const scheme = namedStreamUrl.startsWith('https') ? 'https' : 'http';
      const encodedTitle = encodeURIComponent(fileName);

      if (isAndroid) {
        if (type === 'vlc') {
          window.location.href = 'intent://' + cleanUrl + '#Intent;action=android.intent.action.VIEW;scheme=' + scheme + ';package=org.videolan.vlc;type=video/*;S.title=' + encodedTitle + ';end';
        } else if (type === 'mx') {
          window.location.href = 'intent://' + cleanUrl + '#Intent;action=android.intent.action.VIEW;scheme=' + scheme + ';package=com.mxtech.videoplayer.ad;type=video/*;S.title=' + encodedTitle + ';end';
        } else if (type === 'playit') {
          window.location.href = 'intent://' + cleanUrl + '#Intent;action=android.intent.action.VIEW;scheme=' + scheme + ';package=com.playit.videoplayer;type=video/*;S.title=' + encodedTitle + ';end';
        } else if (type === '1dm') {
          window.location.href = 'intent://' + cleanUrl + '#Intent;action=android.intent.action.VIEW;scheme=' + scheme + ';package=idm.internet.download.manager;type=video/*;S.title=' + encodedTitle + ';end';
        } else {
          window.location.href = systemChooserIntent;
        }
      } else if (isIOS) {
        if (type === 'vlc' || type === 'other') {
          window.location.href = 'vlc://' + namedStreamUrl;
        } else {
          window.location.href = namedStreamUrl;
        }
      } else {
        if (type === 'vlc') {
          window.location.href = 'vlc://' + namedStreamUrl;
        } else {
          copyStreamUrl();
        }
      }
    }

    function copyStreamUrl() {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(namedStreamUrl);
      }
      var t = document.getElementById('toast');
      t.classList.add('show');
      setTimeout(function() { t.classList.remove('show'); }, 2500);
    }

    // Automatically trigger Android native player chooser immediately on load
    window.addEventListener('DOMContentLoaded', function() {
      var isAndroid = /Android/i.test(navigator.userAgent);
      if (isAndroid) {
        setTimeout(function() {
          window.location.href = systemChooserIntent;
          var lbl = document.getElementById('statusLabel');
          if (lbl) lbl.innerText = 'Select Any Player From Your Phone';
        }, 60);
      } else {
        var lbl = document.getElementById('statusLabel');
        if (lbl) lbl.innerText = 'Select Your External Player';
      }
    });
  <\/script>
</body>
</html>`;
}
