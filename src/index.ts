import { Hono } from 'hono';
import { Bot, Context, webhookCallback } from 'grammy';
import { AppEnv } from './config/env';
import { UserService } from './services/user.service';
import { registerCommandControllers } from './controllers/command.controller';
import { registerMediaControllers } from './controllers/media.controller';
import { registerCallbackControllers } from './controllers/callback.controller';
import { createPlayerRoute } from './routes/player.route';
import { APP_CONSTANTS } from './config/constants';

type Variables = {
  userService: UserService;
};

const app = new Hono<{ Bindings: AppEnv; Variables: Variables }>();

let cachedBot: Bot<Context> | null = null;
let cachedToken = '';

function getBot(env: AppEnv, userService: UserService): Bot<Context> {
  if (!cachedBot || cachedToken !== env.BOT_TOKEN) {
    cachedBot = new Bot<Context>(env.BOT_TOKEN);
    cachedToken = env.BOT_TOKEN;
    registerCommandControllers(cachedBot, env, userService);
    registerMediaControllers(cachedBot, env, userService);
    registerCallbackControllers(cachedBot, env);
  }
  return cachedBot;
}

app.use('*', async (c, next) => {
  c.set('userService', new UserService(c.env.USERS_KV));
  await next();
});

// Modern Edge Web Player
app.route('/', createPlayerRoute());

// Health & Root Status
app.get('/', (c) => {
  return c.json({
    message: 'Turbo File Stream Bot Edge (grammY) is running.',
    ok: true,
    version: APP_CONSTANTS.VERSION,
    platform: 'Cloudflare Workers (Edge)',
  });
});

app.get('/health', (c) => {
  return c.json({ status: 'healthy', timestamp: Date.now() });
});

app.get('/api/stats', async (c) => {
  const userService = c.get('userService');
  const totalUsers = await userService.getTotalUsersCount();
  return c.json({
    ok: true,
    total_users: totalUsers,
    version: APP_CONSTANTS.VERSION,
  });
});

// Telegram Webhook
const handleWebhook = async (c: any) => {
  const userService = c.get('userService');
  const bot = getBot(c.env, userService);
  return webhookCallback(bot, 'std/http')(c.req.raw);
};

app.post('/webhook', handleWebhook);
app.post('/', handleWebhook);

export default app;
