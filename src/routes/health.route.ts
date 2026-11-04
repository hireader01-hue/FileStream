import { Hono } from 'hono';
import { AppEnv } from '../config/env';
import { APP_CONSTANTS } from '../config/constants';
import { UserService } from '../services/user.service';

export function createHealthRoutes(userService: UserService): Hono<{ Bindings: AppEnv }> {
  const router = new Hono<{ Bindings: AppEnv }>();

  router.get('/', (c) => {
    return c.json({
      message: 'Turbo File Stream Bot Edge (grammY) is running.',
      ok: true,
      version: APP_CONSTANTS.VERSION,
      platform: 'Cloudflare Workers (Edge)',
    });
  });

  router.get('/health', (c) => {
    return c.json({ status: 'healthy', timestamp: Date.now() });
  });

  router.get('/api/stats', async (c) => {
    const totalUsers = await userService.getTotalUsersCount();
    return c.json({
      ok: true,
      total_users: totalUsers,
      version: APP_CONSTANTS.VERSION,
    });
  });

  return router;
}
