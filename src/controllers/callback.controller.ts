import { Bot, Context } from 'grammy';
import { AppEnv } from '../config/env';

export function registerCallbackControllers(bot: Bot<Context>, _env: AppEnv): void {
  bot.on('callback_query:data', async (ctx) => {
    await ctx.answerCallbackQuery({ text: 'Processing...' });
  });
}
