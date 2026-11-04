import { InlineKeyboard } from 'grammy';

export function getStartKeyboard(updatesUrl: string, speedUrl: string, edgeUrl: string): InlineKeyboard {
  return new InlineKeyboard()
    .url('📢 Updates Channel', updatesUrl)
    .url('⚡ Speed Benchmark', speedUrl)
    .row()
    .url('🌐 Edge Server', edgeUrl);
}

export function getFileActionsKeyboard(
  watchUrl: string | null,
  downloadUrl: string,
  streamUrl: string
): InlineKeyboard {
  const keyboard = new InlineKeyboard();
  if (watchUrl) {
    keyboard.url('▶️ Watch Online (Web Player)', watchUrl).row();
  }
  keyboard
    .url('⚡ Fast Download', downloadUrl)
    .url('📺 VLC / MX Stream', streamUrl);
  return keyboard;
}
