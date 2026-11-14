import { Bot, Context } from 'grammy';
import { AppEnv } from '../config/env';
import { AwsEc2Service } from '../services/aws.service';
import { probeEngineOnline } from './command.controller';
import { getEngineOnlineCard, getEngineWakingCard, getEngineErrorCard } from '../ui/cards';
import { getEngineKeyboard } from '../ui/keyboards';

export function registerCallbackControllers(bot, env2, awsService) {
  bot.on("callback_query:data", async (ctx) => {
    const data = ctx.callbackQuery.data;
    if (data === "action:check_engine") {
      const probe = await probeEngineOnline(env2);
      if (probe.online) {
        await ctx.answerCallbackQuery({ text: "\u{1F7E2} Turbo Engine is ONLINE and ready!" });
        try {
          await ctx.editMessageText(getEngineOnlineCard(probe.latencyMs), {
            reply_markup: getEngineKeyboard(true),
            link_preview_options: { is_disabled: true }
          });
        } catch {
        }
      } else {
        await ctx.answerCallbackQuery({ text: '\u{1F4A4} Engine is sleeping. Tap "Wake Engine Now" to boot!' });
        try {
          await ctx.editMessageText(
            `\u26A1 TURBO ENGINE STATUS: SLEEPING \u{1F4A4}
\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501
The VPS is currently in power-save mode.

\u{1F449} Tap the button below to turn it on!`,
            {
              reply_markup: getEngineKeyboard(false),
              link_preview_options: { is_disabled: true }
            }
          );
        } catch {
        }
      }
      return;
    }
    if (data === "action:wake_engine") {
      const probe = await probeEngineOnline(env2);
      if (probe.online) {
        await ctx.answerCallbackQuery({ text: "\u{1F7E2} Engine is already ONLINE!" });
        try {
          await ctx.editMessageText(getEngineOnlineCard(probe.latencyMs), {
            reply_markup: getEngineKeyboard(true),
            link_preview_options: { is_disabled: true }
          });
        } catch {
        }
        return;
      }
      if (env2.USERS_KV) {
        const lock = await env2.USERS_KV.get("wake:lock");
        if (lock) {
          await ctx.answerCallbackQuery({ text: "\u23F3 Boot already in progress (~10s remaining)..." });
          try {
            await ctx.editMessageText(getEngineWakingCard("starting"), {
              reply_markup: getEngineKeyboard(false),
              link_preview_options: { is_disabled: true }
            });
          } catch {
          }
          return;
        }
        await env2.USERS_KV.put("wake:lock", "active", { expirationTtl: 60 });
      }
      const res = await awsService.startInstance();
      if (res.success) {
        await ctx.answerCallbackQuery({ text: "\u{1F680} Wake signal sent to AWS! Booting in ~10s..." });
        try {
          await ctx.editMessageText(getEngineWakingCard(res.state || "starting"), {
            reply_markup: getEngineKeyboard(false),
            link_preview_options: { is_disabled: true }
          });
        } catch {
        }
      } else {
        await ctx.answerCallbackQuery({ text: "\u274C Failed to trigger AWS boot" });
        try {
          await ctx.editMessageText(getEngineErrorCard(res.error || "Unknown error"), {
            reply_markup: getEngineKeyboard(false),
            link_preview_options: { is_disabled: true }
          });
        } catch {
        }
      }
      return;
    }
    await ctx.answerCallbackQuery({ text: "Processing..." });
  });
}
