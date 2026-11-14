import { Hono } from 'hono';
import { AppEnv } from '../config/env';
import { renderPlayerPage, renderOpenPlayerPage } from '../views/player.template';
import { formatBytes } from '../utils/byte-formatter';

export function createPlayerRoute() {
  const router = new Hono<{ Bindings: AppEnv }>();
  router.get("/open/:id", async (c) => {
    const messageId = c.req.param("id");
    const queryHash = c.req.query("hash") || "";
    const queryName = c.req.query("name");
    const querySize = c.req.query("size");
    const queryType = c.req.query("type");
    let fileName = queryName || `file_${messageId}.mp4`;
    let fileSize = querySize ? parseInt(querySize, 10) : 0;
    let mimeType = queryType || "video/mp4";
    let hash2 = queryHash;
    if (c.env.USERS_KV) {
      try {
        const raw2 = await c.env.USERS_KV.get(`file:${messageId}`);
        if (raw2) {
          const cached = JSON.parse(raw2);
          fileName = cached.fileName || fileName;
          fileSize = cached.fileSize || fileSize;
          mimeType = cached.mimeType || mimeType;
          hash2 = cached.hash || hash2;
        }
      } catch (err) {
        console.error("Failed to read file metadata from KV:", err);
      }
    }
    const streamHost = c.env.ORIGIN_STREAM_URL.replace(/\/+$/, "");
    const streamUrl = `${streamHost}/stream/${messageId}?hash=${hash2}`;
    const downloadUrl = `${streamUrl}&d=true`;
    const fileSizeStr = fileSize > 0 ? formatBytes(fileSize) : "Direct Stream";
    const watchParams = new URLSearchParams({ hash: hash2, name: fileName });
    if (fileSize) watchParams.set("size", fileSize.toString());
    if (mimeType) watchParams.set("type", mimeType);
    const watchUrl = `/watch/${messageId}?${watchParams.toString()}`;
    const html = renderOpenPlayerPage({
      fileName,
      fileSizeStr,
      mimeType,
      streamUrl,
      downloadUrl,
      watchUrl,
      messageId,
      hash: hash2,
      streamHost
    });
    c.header("Content-Type", "text/html; charset=utf-8");
    c.header("Cache-Control", "no-store, no-cache, must-revalidate");
    return c.html(html);
  });
  router.get("/watch/:id", async (c) => {
    const messageId = c.req.param("id");
    const queryHash = c.req.query("hash") || "";
    const queryName = c.req.query("name");
    const querySize = c.req.query("size");
    const queryType = c.req.query("type");
    let fileName = queryName || `file_${messageId}`;
    let fileSize = querySize ? parseInt(querySize, 10) : 0;
    let mimeType = queryType || "video/mp4";
    let hash2 = queryHash;
    if (c.env.USERS_KV) {
      try {
        const raw2 = await c.env.USERS_KV.get(`file:${messageId}`);
        if (raw2) {
          const cached = JSON.parse(raw2);
          fileName = cached.fileName || fileName;
          fileSize = cached.fileSize || fileSize;
          mimeType = cached.mimeType || mimeType;
          hash2 = cached.hash || hash2;
        }
      } catch (err) {
        console.error("Failed to read file metadata from KV:", err);
      }
    }
    const streamHost = c.env.ORIGIN_STREAM_URL.replace(/\/+$/, "");
    const streamUrl = `${streamHost}/stream/${messageId}?hash=${hash2}`;
    const downloadUrl = `${streamUrl}&d=true`;
    const fileSizeStr = fileSize > 0 ? formatBytes(fileSize) : "Direct Stream";
    const html = renderPlayerPage({
      fileName,
      fileSizeStr,
      mimeType,
      streamUrl,
      downloadUrl,
      messageId,
      hash: hash2,
      streamHost
    });
    c.header("Content-Type", "text/html; charset=utf-8");
    c.header("Cache-Control", "public, max-age=60");
    return c.html(html);
  });
  return router;
}
