import { InlineKeyboard } from 'grammy';

export function getStartKeyboard(updatesUrl: string): InlineKeyboard {
  return new InlineKeyboard().url('📢 Updates Channel', updatesUrl);
}

export function getFileActionsKeyboard(
  watchUrl: string | null,
  downloadUrl: string,
  openUrl: string
): InlineKeyboard {
  const keyboard = new InlineKeyboard();
  if (watchUrl) {
    keyboard.url('▶️ Watch Online (Web Player)', watchUrl).row();
  }
  keyboard
    .url('⚡ Fast Download', downloadUrl)
    .url('📲 Other Players', openUrl);
  return keyboard;
}

export function getEngineKeyboard(isOnline: boolean): InlineKeyboard {
  const keyboard = new InlineKeyboard();
  if (!isOnline) {
    keyboard.text('⚡ Wake Engine Now', 'action:wake_engine').row();
  }
  keyboard.text('🔄 Refresh Status', 'action:check_engine');
  return keyboard;
}
