import { Bot, Context } from 'grammy';
import { AppEnv } from '../config/env';
import { UserService } from '../services/user.service';
import {
  getFirstTimeStartCard,
  getReturningStartCard,
  getHelpCard,
  getAboutCard,
  getSpeedCard,
} from '../ui/cards';
import { getStartKeyboard } from '../ui/keyboards';

export function registerCommandControllers(bot: Bot<Context>, env: AppEnv, userService: UserService): void {
  // /start command with dynamic First-Time vs Returning user greeting
  bot.command('start', async (ctx) => {
    const user = ctx.from;
    if (!user) return;

    const firstName = user.first_name || 'User';
    const isFirstTime = await userService.handleUserVisit(
      user.id,
      firstName,
      user.last_name,
      user.username
    );

    const keyboard = getStartKeyboard(
      env.UPDATES_CHANNEL,
      env.SPEED_REPORT_URL,
      env.ORIGIN_STREAM_URL
    );

    const messageText = isFirstTime
      ? getFirstTimeStartCard(firstName)
      : getReturningStartCard(firstName);

    await ctx.reply(messageText, {
      reply_markup: keyboard,
      link_preview_options: { is_disabled: true },
    });
  });

  // /help command
  bot.command('help', async (ctx) => {
    await ctx.reply(getHelpCard(), {
      link_preview_options: { is_disabled: true },
    });
  });

  // /about command
  bot.command('about', async (ctx) => {
    await ctx.reply(getAboutCard(), {
      link_preview_options: { is_disabled: true },
    });
  });

  // /speed command
  bot.command('speed', async (ctx) => {
    await ctx.reply(getSpeedCard(), {
      link_preview_options: { is_disabled: true },
    });
  });
}
