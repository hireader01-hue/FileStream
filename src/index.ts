import { Hono } from 'hono';
import { Bot, Context } from 'grammy';
import { AppEnv } from './config/env';
import { UserService } from './services/user.service';
import { registerCommandControllers } from './controllers/command.controller';
import { registerMediaControllers } from './controllers/media.controller';
import { registerCallbackControllers } from './controllers/callback.controller';
import { createHealthRoutes } from './routes/health.route';
import { createPlayerRoute } from './routes/player.route';
import { createWebhookRoute } from './routes/webhook.route';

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

// Global user service middleware
app.use('*', async (c, next) => {
  c.set('userService', new UserService(c.env.USERS_KV));
  await next();
});

// Modular Routes
app.route('/', createHealthRoutes());
app.route('/', createPlayerRoute());
app.route('/', createWebhookRoute(getBot));

export default app;
