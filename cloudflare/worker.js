// A small telemetry receiver for a game: a Cloudflare Worker over one D1 table.
//   POST /e       one batch of events (see checkBatch for the shape)
//   POST /forget  { player }: everything that player sent is deleted
//   GET  /        says that it is alive
// It only takes data in. Nothing can be read through it, so there is no read key to leak: read with
// `npx wrangler d1 execute`, which uses your own Cloudflare login.
//
// The address sits inside the game, so anyone can post to it. Everything is checked for shape and size, and
// what does not fit is refused. That stops junk, not a determined forger: never use this data for a leaderboard.

const MAX_BODY = 60000;     // characters. A browser's sendBeacon stops at 64 KB, so nothing honest is bigger
const MAX_EVENTS = 200;     // a batch
const MAX_PROPS = 24;       // an event
const ID = /^[a-z0-9]{12,40}$/;
const NAME = /^[a-z][a-z0-9_]{1,39}$/;
const KEY = /^[a-z][a-z0-9_]{0,39}$/;   // a property: `x` is a good one
const STAGE = /^(dev|playtest|demo|full)$/;

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Max-Age': '86400',
};
const reply = (status, body) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

const obj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const str = (v, n) => typeof v === 'string' && v.length > 0 && v.length <= n;
const num = (v) => typeof v === 'number' && Number.isFinite(v);
const clock = (v) => num(v) && v > 1.6e12 && v < 4e12;
const scalar = (v) => v === null || typeof v === 'boolean' || num(v) || (typeof v === 'string' && v.length <= 200);
// A property is one value, or a short list of them (the cards on offer, a path).
const prop = (v) => scalar(v) || (Array.isArray(v) && v.length <= 40 && v.every(scalar));

function checkEvent(e) {
  if (!obj(e) || !str(e.n, 40) || !NAME.test(e.n) || !num(e.t) || e.t < 0 || e.t > 1e6) return null;
  const p = e.p === undefined ? {} : e.p;
  if (!obj(p)) return null;
  const list = Object.entries(p);
  if (list.length > MAX_PROPS || !list.every(([k, v]) => KEY.test(k) && prop(v))) return null;
  return { n: e.n, t: e.t, p };
}

// { v: 1, player, session, seq, build, stage, platform, at, events }, or null.
export function checkBatch(b) {
  if (!obj(b) || b.v !== 1) return null;
  if (!str(b.player, 40) || !ID.test(b.player) || !str(b.session, 40) || !ID.test(b.session)) return null;
  if (!Number.isInteger(b.seq) || b.seq < 0 || b.seq > 100000) return null;
  if (!str(b.build, 24) || !str(b.stage, 12) || !STAGE.test(b.stage) || !clock(b.at)) return null;
  if (b.platform !== undefined && !str(b.platform, 24)) return null;
  if (!Array.isArray(b.events) || !b.events.length || b.events.length > MAX_EVENTS) return null;
  const events = b.events.map(checkEvent);
  return events.every(Boolean) ? { ...b, events } : null;
}

// The rate limit counts by address. The address is used here and written nowhere.
async function tooFast(req, env) {
  if (!env.LIMIT) return false;
  const { success } = await env.LIMIT.limit({ key: req.headers.get('CF-Connecting-IP') || 'none' });
  return !success;
}

async function body(req) {
  if ((+req.headers.get('Content-Length') || 0) > MAX_BODY) return { status: 413 };
  const text = await req.text();
  if (text.length > MAX_BODY) return { status: 413 };
  try { return { value: JSON.parse(text) }; } catch { return { status: 400 }; }
}

export default {
  async fetch(req, env) {
    const path = new URL(req.url).pathname;
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (req.method === 'GET' && path === '/') return reply(200, { ok: true });
    if (req.method !== 'POST' || (path !== '/e' && path !== '/forget')) return reply(404, { error: 'nothing here' });

    if (await tooFast(req, env)) return reply(429, { error: 'slow down' });
    const { value, status } = await body(req);
    if (status) return reply(status, { error: status === 413 ? 'too big' : 'not json' });

    if (path === '/forget') {
      if (!obj(value) || !str(value.player, 40) || !ID.test(value.player)) return reply(400, { error: 'no player' });
      await env.DB.prepare('DELETE FROM batches WHERE player = ?').bind(value.player).run();
      return reply(200, { ok: true });
    }

    const b = checkBatch(value);
    if (!b) return reply(400, { error: 'not a batch' });   // the game must drop it: sending it again will not help
    try {
      // The same session and seq again is a resend whose answer got lost: kept once.
      await env.DB.prepare(`INSERT INTO batches (session, seq, player, build, stage, platform, at, got, events)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (player, session, seq) DO NOTHING`)
        .bind(b.session, b.seq, b.player, b.build, b.stage, b.platform ?? null, Math.round(b.at), Date.now(), JSON.stringify(b.events)).run();
    } catch (e) {
      console.error('store failed', e && e.message);
      return reply(503, { error: 'try later' });           // the game keeps it and tries again
    }
    return reply(200, { ok: true });
  },

  // Once a day: what is older than KEEP_DAYS goes.
  async scheduled(event, env) {
    const days = +env.KEEP_DAYS || 365;
    // A thousand at a time, the oldest first: rows are numbered as they arrive, so nothing but the old end is read.
    const old = Date.now() - days * 86400000;
    for (let i = 0; i < 40; i++) {
      const { meta } = await env.DB.prepare('DELETE FROM batches WHERE rowid IN (SELECT rowid FROM batches ORDER BY rowid LIMIT 1000) AND got < ?').bind(old).run();
      if (meta.changes < 1000) break;
    }
  },
};
