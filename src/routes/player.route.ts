import { Hono } from 'hono';
import { AppEnv } from '../config/env';
import { renderPlayerPage } from '../views/player.template';
import { formatBytes } from '../utils/byte-formatter';

export function createPlayerRoute(): Hono<{ Bindings: AppEnv }> {
  const router = new Hono<{ Bindings: AppEnv }>();

  router.get('/watch/:id', async (c) => {
    const messageId = c.req.param('id');
    const queryHash = c.req.query('hash') || '';
    const queryName = c.req.query('name');
    const querySize = c.req.query('size');
    const queryType = c.req.query('type');

    let fileName = queryName || `file_${messageId}`;
    let fileSize = querySize ? parseInt(querySize, 10) : 0;
    let mimeType = queryType || 'video/mp4';
    let hash = queryHash;

    // Check KV store if metadata was pre-cached
    if (c.env.USERS_KV) {
      try {
        const raw = await c.env.USERS_KV.get(`file:${messageId}`);
        if (raw) {
          const cached = JSON.parse(raw);
          fileName = cached.fileName || fileName;
          fileSize = cached.fileSize || fileSize;
          mimeType = cached.mimeType || mimeType;
          hash = cached.hash || hash;
        }
      } catch (err) {
        console.error('Failed to read file metadata from KV:', err);
      }
    }

    const streamHost = c.env.ORIGIN_STREAM_URL.replace(/\/+$/, '');
    const streamUrl = `${streamHost}/stream/${messageId}?hash=${hash}`;
    const downloadUrl = `${streamUrl}&d=true`;
    const fileSizeStr = fileSize > 0 ? formatBytes(fileSize) : 'Direct Stream';

    const html = renderPlayerPage({
      fileName,
      fileSizeStr,
      mimeType,
      streamUrl,
      downloadUrl,
      messageId,
      hash,
      streamHost,
    });

    c.header('Content-Type', 'text/html; charset=utf-8');
    c.header('Cache-Control', 'public, max-age=60');
    return c.html(html);
  });

  return router;
}
