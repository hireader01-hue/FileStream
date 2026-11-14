import { Hono } from 'hono';
import { Bot, Context } from 'grammy';
import { AppEnv } from './config/env';
import { UserService } from './services/user.service';
import { AwsEc2Service } from './services/aws.service';
import { registerCommandControllers } from './controllers/command.controller';
import { registerMediaControllers } from './controllers/media.controller';
import { registerCallbackControllers } from './controllers/callback.controller';
import { createHealthRoutes } from './routes/health.route';
import { createPlayerRoute } from './routes/player.route';
import { createWakeRoutes } from './routes/wake.route';
import { createWebhookRoute } from './routes/webhook.route';

type Variables = {
  userService: UserService;
};

const app = new Hono<{ Bindings: AppEnv; Variables: Variables }>();

let cachedBot: Bot<Context> | null = null;
let cachedToken = '';

function getAwsService(env: AppEnv): AwsEc2Service {
  return new AwsEc2Service(
    env.AWS_ACCESS_KEY_ID,
    env.AWS_SECRET_ACCESS_KEY,
    env.AWS_REGION || 'ap-south-1',
    env.AWS_INSTANCE_ID || 'i-0a0da7c8f619534c4'
  );
}

function getBot(env: AppEnv, userService: UserService): Bot<Context> {
  if (!cachedBot || cachedToken !== env.BOT_TOKEN) {
    cachedBot = new Bot<Context>(env.BOT_TOKEN);
    cachedToken = env.BOT_TOKEN;
    const awsService = getAwsService(env);
    registerCommandControllers(cachedBot, env, userService, awsService);
    registerMediaControllers(cachedBot, env, userService);
    registerCallbackControllers(cachedBot, env, awsService);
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
app.route('/', createWakeRoutes(getAwsService));
app.route('/', createWebhookRoute(getBot));

export default app;
