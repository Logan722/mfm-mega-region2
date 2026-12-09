// netlify/functions/push.mjs — opt-in phone/browser alerts (discoverability step 4, Dec 2026)
//
//   GET  /.netlify/functions/push                       → { key }  the public VAPID key (null = alerts not set up yet)
//   POST /.netlify/functions/push  { sub, topics }      → save a subscription; topics ⊆ ["prayer","games"]
//   POST /.netlify/functions/push  { sub, off: true }   → remove it
//
// Storage: Netlify Blobs store "push-subs", one entry per device (key = hash of its push endpoint).
// Nobody is subscribed without pressing the button and allowing alerts in the browser. Sent by push-send.mjs.
import { getStore } from '@netlify/blobs';
import { createHash } from 'node:crypto';

const TOPICS = ['prayer', 'games'];
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
const idOf = (ep) => createHash('sha256').update(ep).digest('hex').slice(0, 32);

export default async (req) => {
  if (req.method === 'GET') return json({ key: process.env.VAPID_PUBLIC_KEY || null });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  let b;
  try { b = await req.json(); } catch { return json({ error: 'bad json' }, 400); }
  const sub = b && b.sub;
  if (!sub || typeof sub.endpoint !== 'string' || !/^https:\/\//.test(sub.endpoint) || sub.endpoint.length > 1000 ||
      !sub.keys || typeof sub.keys.p256dh !== 'string' || typeof sub.keys.auth !== 'string') return json({ error: 'bad subscription' }, 400);
  const store = getStore('push-subs');
  const id = idOf(sub.endpoint);
  if (b.off) { await store.delete(id); return json({ ok: true, off: true }); }
  const topics = (Array.isArray(b.topics) ? b.topics : []).filter((t) => TOPICS.includes(t));
  if (!topics.length) { await store.delete(id); return json({ ok: true, off: true }); }
  await store.setJSON(id, { sub: { endpoint: sub.endpoint, keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth } }, topics, at: new Date().toISOString() });
  return json({ ok: true, topics });
};
