// Play & Grow levels + Rank: keep a player's progress on the server (Dawn approved Dec 9 2026).
// POST { act:'save', dev, st, code } -> stores the progress for this device; code: true makes a save code, a code string
//   (one this player already has, e.g. after restoring on a new phone) keeps using it. Returns { ok, code }.
// GET ?code=K7M2QX -> { ok, st, code } so a new phone (or a cleared browser) gets its levels and rank back.
// No personal data: the progress is numbers only (levels, stars, XP, streak days).
import { getStore } from '@netlify/blobs';

const ORIGINS = ['https://mfmmegaregion2usa.org', 'https://www.mfmmegaregion2usa.org', 'https://mfmmegaregion2usa.netlify.app'];
const IDS = ['bquiz', 'blitz', 'connect', 'wheel', 'whoami', 'build', 'pairs', 'catch', 'cross', 'tline', 'emoji', 'escape'];
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

function json(body, status, origin) {
  const h = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };
  if (origin && ORIGINS.includes(origin)) { h['Access-Control-Allow-Origin'] = origin; h['Vary'] = 'Origin'; }
  return new Response(JSON.stringify(body), { status, headers: h });
}
async function hashId(dev) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('mfm-play:' + dev));
  return [...new Uint8Array(b)].slice(0, 5).map((x) => x.toString(16).padStart(2, '0')).join('');
}
const int = (x, lo, hi) => { const n = Math.round(Number(x)); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : lo; };
const day = (x) => (typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x) ? x : null);
// keep only what the game writes: numbers and dates, nothing else
function tidy(st) {
  if (!st || st.v !== 1) return null;
  const g = {};
  for (const id of IDS) {
    const x = st.g && st.g[id]; if (!x) continue;
    const s = {}; for (const [k, v] of Object.entries(x.s || {})) { const n = int(k, 1, 999); if (String(n) === k) s[k] = int(v, 0, 3); }
    g[id] = { u: int(x.u, 1, 999), m: int(x.m, 0, 99999), s, f: {} };
  }
  const d = st.d || {}, w = {};
  for (const [k, v] of Object.entries(d.w || {}).slice(-12)) if (day(k)) w[k] = int(v, 0, 7);
  return { v: 1, g, xp: int(st.xp, 0, 1e8), d: { last: day(d.last), n: int(d.n, 0, 10000), best: int(d.best, 0, 10000), rest: day(d.rest), nd: int(d.nd, 0, 100000), w } };
}
function newCode() { const a = new Uint8Array(6); crypto.getRandomValues(a); return [...a].map((x) => ABC[x % ABC.length]).join(''); }

async function handle(req, store, ip) {
  const origin = req.headers.get('origin') || '';
  const url = new URL(req.url);
  // a few lookups an hour per connection, so codes can't be guessed
  const hour = new Date().toISOString().slice(0, 13), rk = `rl/${hour}/${(await hashId(ip || 'none')).slice(0, 8)}`;
  if (req.method === 'GET') {
    const code = String(url.searchParams.get('code') || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!/^[A-Z0-9]{6}$/.test(code)) return json({ ok: false, error: 'code' }, 400, origin);
    const rl = (await store.get(rk, { type: 'json' })) || { c: 0 };
    if (rl.c >= 20) return json({ ok: false, error: 'slow down' }, 429, origin);
    await store.setJSON(rk, { c: rl.c + 1 });
    const h = await store.get('c/' + code, { type: 'text' }); if (!h) return json({ ok: false, error: 'not found' }, 404, origin);
    const rec = await store.get('p/' + h, { type: 'json' }); if (!rec || !rec.st) return json({ ok: false, error: 'not found' }, 404, origin);
    return json({ ok: true, code, st: rec.st }, 200, origin);
  }
  if (req.method !== 'POST') return json({ ok: false, error: 'method' }, 405, origin);
  if (origin && !ORIGINS.includes(origin) && !/^http:\/\/localhost(:\d+)?$/.test(origin)) return json({ ok: false, error: 'origin' }, 403, origin);
  let b; try { b = await req.json(); } catch (e) { return json({ ok: false, error: 'json' }, 400, origin); }
  if (!b || b.act !== 'save') return json({ ok: false, error: 'act' }, 400, origin);
  const dev = String(b.dev || ''); if (!/^[a-z0-9]{12,40}$/i.test(dev)) return json({ ok: false, error: 'device' }, 400, origin);
  const st = tidy(b.st); if (!st) return json({ ok: false, error: 'progress' }, 400, origin);
  const rl = (await store.get('w' + rk, { type: 'json' })) || { c: 0 };
  if (rl.c >= 120) return json({ ok: false, error: 'slow down' }, 429, origin);
  await store.setJSON('w' + rk, { c: rl.c + 1 });
  const h = await hashId(dev), prev = (await store.get('p/' + h, { type: 'json' })) || {};
  let code = prev.code || null;
  const asked = typeof b.code === 'string' ? b.code.toUpperCase().replace(/[^A-Z0-9]/g, '') : '';
  if (/^[A-Z0-9]{6}$/.test(asked) && asked !== code && (await store.get('c/' + asked, { type: 'text' }))) code = asked;   // a code this player restored with
  if (!code && b.code) { for (let i = 0; i < 6 && !code; i++) { const c = newCode(); if (!(await store.get('c/' + c, { type: 'text' }))) code = c; } }
  if (code) await store.set('c/' + code, h);
  await store.setJSON('p/' + h, { st, code, ts: Date.now() });
  return json({ ok: true, code }, 200, origin);
}

export default async (req, context) => {
  const store = getStore({ name: 'play-progress', consistency: 'strong' });
  try { return await handle(req, store, (context && context.ip) || req.headers.get('x-nf-client-connection-ip') || ''); }
  catch (e) { return json({ ok: false, error: 'server' }, 500, req.headers.get('origin') || ''); }
};
