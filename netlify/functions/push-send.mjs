// netlify/functions/push-send.mjs — sends the opt-in alerts (discoverability step 4, Dec 2026). Runs every hour and
// sends only when the Central Time hour matches (so it follows daylight saving on its own); each alert is sent once
// (sent/<date>/<kind> in the "push-subs" store). Needs VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY; without them it does nothing.
//
//   games   Monday 10 AM CT     the new Game of the Week (and any new Bible story chapters) on Play & Grow
//   prayer  Tuesday 6 PM CT     Healing & Deliverance Hour starts at 7 PM CT
//   prayer  Thursday 5 PM CT    Open Heaven Encounter starts at 6 PM CT
import { getStore } from '@netlify/blobs';
import webpush from 'web-push';

const PLAN = [
  { kind: 'games', topic: 'games', day: 'Mon', hour: 10, title: 'New on Play & Grow', body: 'This week’s Game of the Week is ready. Tap to play.', url: '/play' },
  { kind: 'hd', topic: 'prayer', day: 'Tue', hour: 18, title: 'Healing & Deliverance Hour', body: 'We go live at 7 PM Central, in one hour. Tap for tonight’s prayer points.', url: '/tonight' },
  { kind: 'ohe', topic: 'prayer', day: 'Thu', hour: 17, title: 'Open Heaven Encounter', body: 'We go live at 6 PM Central, in one hour. Tap for tonight’s prayer points.', url: '/tonight' },
];

function central(now = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', weekday: 'short', hour: 'numeric', hourCycle: 'h23',
    year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now).map((x) => [x.type, x.value]));
  return { day: p.weekday, hour: +p.hour, date: `${p.year}-${p.month}-${p.day}` };
}

export async function sendDue(now = new Date(), opts = {}) {
  const pub = process.env.VAPID_PUBLIC_KEY, priv = process.env.VAPID_PRIVATE_KEY;
  if (!pub || !priv) return { skipped: 'no keys' };
  const t = central(now);
  const due = PLAN.filter((p) => p.day === t.day && p.hour === t.hour);
  if (!due.length && !opts.force) return { due: 0 };
  webpush.setVapidDetails('https://mfmmegaregion2usa.org', pub, priv);
  const store = opts.store || getStore('push-subs');
  const out = {};
  for (const p of (opts.force ? [opts.force] : due)) {
    const mark = `sent/${t.date}/${p.kind}`;
    if (!opts.force && await store.get(mark)) { out[p.kind] = 'already sent'; continue; }
    if (!opts.force) await store.set(mark, new Date().toISOString());
    let n = 0, gone = 0;
    const { blobs } = await store.list();
    for (const b of blobs) {
      if (b.key.startsWith('sent/')) continue;
      const s = await store.get(b.key, { type: 'json' });
      if (!s || !s.topics || !s.topics.includes(p.topic)) continue;
      try {
        await webpush.sendNotification(s.sub, JSON.stringify({ title: p.title, body: p.body, url: p.url, tag: p.kind }), { TTL: 3600 });
        n++;
      } catch (e) {
        if (e && (e.statusCode === 404 || e.statusCode === 410)) { await store.delete(b.key); gone++; }
      }
    }
    out[p.kind] = { sent: n, removed: gone };
  }
  return out;
}

export default async () => {
  const r = await sendDue();
  console.log('push-send', JSON.stringify(r));
};

export const config = { schedule: '0 * * * *' };
