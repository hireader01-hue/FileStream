import { Api } from 'grammy';

export class TelegramService {
  constructor(private api: Api) {}

  async forwardToLogChannel(logChannelId: string, fromChatId: number, messageId: number) {
    return this.api.forwardMessage(logChannelId, fromChatId, messageId);
  }
}
