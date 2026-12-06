// netlify/functions/subscribe-partner.mjs
//
// Newsletter sign-ups from partner sites (Dawn, Dec 6 2026: "the same pop-up on Pastor Olumide Oni's website,
// and the same emails people get when they sign up here").
//
//   POST /.netlify/functions/subscribe-partner   body: { EMAIL, FIRSTNAME, source, hp_website, elapsed }
//
// One pipeline, not two: after its own checks this hands the sign-up to the SAME code as the site's own forms
// (subscribe.js), so the contact lands in Brevo list 3 "MFM Newsletter — Main" and gets the same welcome email.
// The Brevo key stays here, on this site only.
//
// Checks done here (the browser cannot be trusted):
//   - Only the partner sites below may call it (any other Origin gets 403; a request with no Origin, such as a
//     script, is refused too).
//   - Honeypot field (hp_website) and a time trap (a person needs a few seconds to type a name and email):
//     both answer "ok" without saving, so bots don't retry.
//   - Rate limit: 5 sign-ups per hour per connection (Netlify Blobs store "subscribe-guard").
//   - SIGNUP_SOURCE is set to the partner site, so Brevo shows where each contact came from.

import { getStore } from '@netlify/blobs';
import sub from './subscribe.js';

export const PARTNERS = [
  'https://pastorolumideoni.com',
  'https://www.pastorolumideoni.com',
  'https://pastorolumideoni.netlify.app',
];
// Netlify deploy previews and branch deploys of the partner site
const PARTNER_PREVIEW = /^https:\/\/[a-z0-9-]+--pastorolumideoni\.netlify\.app$/;

const MIN_MS = 1500;          // faster than this from the pop-up opening = a bot (the pop-up never sends sooner)
const PER_HOUR = 5;           // sign-ups per hour per connection

export const allowed = (o) => PARTNERS.includes(o) || PARTNER_PREVIEW.test(o);

function json(body, status, origin) {
  const h = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Vary': 'Origin' };
  if (allowed(origin)) {
    h['Access-Control-Allow-Origin'] = origin;
    h['Access-Control-Allow-Methods'] = 'POST, OPTIONS';
    h['Access-Control-Allow-Headers'] = 'Content-Type';
  }
  return new Response(status === 204 ? null : JSON.stringify(body), { status, headers: h });
}

async function hashId(s) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('mr2-sub:' + s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function handle(req, store, ip = '', subscribeHandler = sub.handler) {
  const origin = req.headers.get('origin') || '';
  if (req.method === 'OPTIONS') return allowed(origin) ? json({}, 204, origin) : new Response(null, { status: 403 });
  if (req.method !== 'POST') return json({ ok: false, error: 'method_not_allowed' }, 405, origin);
  if (!allowed(origin)) return json({ ok: false, error: 'forbidden' }, 403, origin);

  let p;
  try { p = await req.json(); } catch { return json({ ok: false, error: 'invalid_json' }, 400, origin); }
  if (!p || typeof p !== 'object') return json({ ok: false, error: 'invalid_json' }, 400, origin);

  // bots: answer ok, save nothing
  if (p.hp_website && String(p.hp_website).trim() !== '') return json({ ok: true, silent: true }, 200, origin);
  const elapsed = Number(p.elapsed);
  if (!Number.isFinite(elapsed) || elapsed < MIN_MS) return json({ ok: true, silent: true }, 200, origin);

  // rate limit per connection
  const hour = new Date().toISOString().slice(0, 13);
  const rk = `rl/${hour}/${(await hashId(ip || 'none')).slice(0, 12)}`;
  const rl = (await store.get(rk, { type: 'json' })) || { c: 0 };
  if (rl.c >= PER_HOUR) return json({ ok: false, error: 'slow_down' }, 429, origin);
  await store.setJSON(rk, { c: rl.c + 1 });

  // tag the source with the partner site (subscribe.js keeps the first 40 characters)
  const host = origin.replace(/^https:\/\/(www\.)?/, '').replace(/\.netlify\.app$/, '');
  const path = String(p.source || '').replace(/^popup:/, '').slice(0, 20);
  const source = `${host.includes('pastorolumideoni') ? 'pastorolumideoni' : host}:${path || '/'}`;

  // hand over to the site's own subscribe code: same list, same welcome email
  const res = await subscribeHandler({
    httpMethod: 'POST',
    headers: { origin: 'https://mfmmegaregion2usa.org' },
    body: JSON.stringify({ EMAIL: p.EMAIL, FIRSTNAME: p.FIRSTNAME, source }),
  });
  let body;
  try { body = JSON.parse(res.body || '{}'); } catch { body = { ok: false, error: 'server' }; }
  // keep Brevo's own error text away from the partner site
  if (!body.ok) body = { ok: false, error: body.error === 'invalid_email' ? 'invalid_email' : 'server' };
  return json(body, res.statusCode || 500, origin);
}

export default async (req, context) => {
  const store = getStore({ name: 'subscribe-guard', consistency: 'strong' });
  const ip = (context && context.ip) || req.headers.get('x-nf-client-connection-ip') || '';
  try { return await handle(req, store, ip); }
  catch (e) { return json({ ok: false, error: 'server' }, 500, req.headers.get('origin') || ''); }
};
