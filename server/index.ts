import { Server, Origins } from 'boardgame.io/server';
import type { IncomingMessage } from 'http';
import { Caro } from '../src/entities/match/model/Caro';

const PORT = Number(process.env.PORT ?? 8000);
const HEARTBEAT_TTL_MS = 15_000;
const MAX_BODY_BYTES = 4 * 1024;

interface ViewerInfo {
  name: string;
  lastSeen: number;
}

/** matchID → (viewerID → info) */
const viewersByMatch = new Map<string, Map<string, ViewerInfo>>();

const recordHeartbeat = (matchID: string, viewerID: string, name: string): void => {
  let map = viewersByMatch.get(matchID);
  if (!map) {
    map = new Map();
    viewersByMatch.set(matchID, map);
  }
  map.set(viewerID, { name, lastSeen: Date.now() });
};

const dropViewer = (matchID: string, viewerID: string): void => {
  const map = viewersByMatch.get(matchID);
  if (!map) return;
  map.delete(viewerID);
  if (map.size === 0) viewersByMatch.delete(matchID);
};

const listLiveViewers = (matchID: string): Array<{ id: string; name: string }> => {
  const map = viewersByMatch.get(matchID);
  if (!map) return [];
  const now = Date.now();
  const live: Array<{ id: string; name: string }> = [];
  for (const [id, info] of [...map.entries()]) {
    if (now - info.lastSeen <= HEARTBEAT_TTL_MS) {
      live.push({ id, name: info.name });
    } else {
      map.delete(id);
    }
  }
  if (map.size === 0) viewersByMatch.delete(matchID);
  return live;
};

const readJsonBody = async <T = unknown>(req: IncomingMessage, limit: number): Promise<T> => {
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req as AsyncIterable<Buffer | string>) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > limit) throw new Error('payload too large');
    chunks.push(buf);
  }
  const text = Buffer.concat(chunks).toString('utf8') || '{}';
  return JSON.parse(text) as T;
};

setInterval(() => {
  for (const matchID of [...viewersByMatch.keys()]) {
    listLiveViewers(matchID);
  }
}, HEARTBEAT_TTL_MS).unref();

const server = Server({
  games: [Caro],
  origins: [Origins.LOCALHOST_IN_DEVELOPMENT, Origins.LOCALHOST],
});

server.app.use(async (ctx: any, next: () => Promise<unknown>) => {
  const match = ctx.path.match(/^\/viewers\/([^/]+)$/);
  if (!match) return next();
  const matchID = decodeURIComponent(match[1]);

  if (ctx.method === 'GET') {
    ctx.body = { viewers: listLiveViewers(matchID) };
    return;
  }

  if (ctx.method === 'POST' || ctx.method === 'PUT') {
    let body: { id?: unknown; name?: unknown };
    try {
      body = await readJsonBody<{ id?: unknown; name?: unknown }>(ctx.req, MAX_BODY_BYTES);
    } catch {
      ctx.status = 400;
      ctx.body = { error: 'invalid JSON body' };
      return;
    }
    const id = typeof body?.id === 'string' ? body.id.trim() : '';
    const name = typeof body?.name === 'string' ? body.name.trim().slice(0, 40) : '';
    if (!id || !name) {
      ctx.status = 400;
      ctx.body = { error: 'id and name are required' };
      return;
    }
    recordHeartbeat(matchID, id, name);
    ctx.body = { ok: true };
    return;
  }

  if (ctx.method === 'DELETE') {
    const id = String(ctx.query?.id ?? '').trim();
    if (id) dropViewer(matchID, id);
    ctx.body = { ok: true };
    return;
  }

  ctx.status = 405;
});

server.run(PORT, () => {
  console.log(`[caro] boardgame.io server listening on http://localhost:${PORT}`);
});
