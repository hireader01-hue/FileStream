import { Hono } from 'hono';
import { Bot, Context, webhookCallback } from 'grammy';
import { AppEnv } from '../config/env';

export function createWebhookRoute(bot: Bot<Context>): Hono<{ Bindings: AppEnv }> {
  const router = new Hono<{ Bindings: AppEnv }>();
  const handler = webhookCallback(bot, 'std/http');

  router.post('/webhook', async (c) => {
    return handler(c.req.raw);
  });

  router.post('/', async (c) => {
    return handler(c.req.raw);
  });

  return router;
}
