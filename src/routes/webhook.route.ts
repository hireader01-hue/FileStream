import { Hono } from 'hono';
import { Bot, Context, webhookCallback } from 'grammy';
import { AppEnv } from '../config/env';
import { UserService } from '../services/user.service';

type Variables = {
  userService: UserService;
};

export function createWebhookRoute(
  getBot: (env: AppEnv, userService: UserService) => Bot<Context>
): Hono<{ Bindings: AppEnv; Variables: Variables }> {
  const router = new Hono<{ Bindings: AppEnv; Variables: Variables }>();

  router.post('/webhook', async (c) => {
    const userService = c.get('userService');
    const bot = getBot(c.env, userService);
    return webhookCallback(bot, 'std/http')(c.req.raw);
  });

  router.post('/', async (c) => {
    const userService = c.get('userService');
    const bot = getBot(c.env, userService);
    return webhookCallback(bot, 'std/http')(c.req.raw);
  });

  return router;
}
