// netlify/functions/leaderboard.mjs — Play & Grow weekly leaderboard (real scores, no sample data)
//
//   GET  /.netlify/functions/leaderboard          → this week's board (top branches + top players)
//   POST /.netlify/functions/leaderboard          → add a finished game's score
//        body: { dev, nick, branch, place, mode, pts, score, n, day }
//
// Storage: Netlify Blobs store "play-leaderboard".
//   s/<week>/<dev>/<day>/<mode>   one score per device, per day, per game type (source of truth)
//   agg/<week>                    the board as shown (updated on every score, rebuilt from s/… every 5 min)
// The week starts Monday 00:00 Central Time, so the board resets on its own every Monday.
//
// Scoring (Dawn, 2026-11-27, replaces "only the Game of the Week counts"):
//   - EVERY game counts on the main weekly board. Each game's score is converted to 0-100 board points by how close it
//     is to that game's full marks (FULL), so no game outweighs another. Per game, the best of the day counts (the four
//     quiz modes are one game). Each Bible Stories chapter counts once a week (best run).
//   - The Game of the Week counts double (up to 200 board points a day).
//   - Every game also has its own weekly ranking in that game's real points (games[g] in the GET answer).
// Game of the Week pick: weeks 1-8 give each scorable game one turn (ORDER); from week 9 the game with the most players
// coming back on 2+ days over the last two weeks is chosen (at most 2 weeks in a row). Saved in gotw/<week>.
//
// Rules (checked here, not in the browser):
//   - Daily 10 and Word of the Day: only the first play of the day counts.
//   - Quiz, Kids and Blitz: the best score of the day per game type counts.
//   - Team Battle never counts (one phone, several people).
//   - One name, one player (Dawn, Nov 30 2026: two "Dan"s showed as separate rows). names/<key> keeps which device a
//     name belongs to (key = the name in lower case, letters and digits only, so "Dan", "dan" and "D.A.N" are one name).
//     The first device to post a score under a name keeps it; anyone else is asked to add something to it.
//     GET ?name=…&dev=… says whether a name is free for this device (it does not claim it).
//   - Points are capped per game type, names are cleaned, branches must be on the list
//     ("Other / visiting" counts as "Visitors & friends"), 40 scores per hour per connection.
import { getStore } from '@netlify/blobs';

// Dawn (Nov 29 2026): the NC branch is now "MFM Breakthrough and Solution Center"; old saved names still count for it.
export const RENAMED = { "MFM Revival & Solution Center": "MFM Breakthrough and Solution Center", "MFM Mega Region 2 Youth Church": "MFM Resurgence Center" };   // Dec 1 2026: the Youth Church branch is listed as MFM Resurgence Center
const RN = (x) => RENAMED[x] || x;
export const BRANCHES = ["MFM USA Prayer City","MFM Rehoboth","MFM Revival Chapel","MFM Houston 2","MFM Houston 3 — City of Refuge","MFM Houston 5 — New Glory","MFM 7 North Houston","MFM Greater Grace","MFM Northwest Houston","MFM Dallas","MFM House of His Glory","MFM Arlington","MFM Arlington — Matlock","MFM Grand Prairie","MFM Irving","MFM Mansfield","MFM The Lord Has Spoken","MFM San Antonio","MFM Pearland — Shadow of God","MFM Sugar Land","MFM Huntsville","MFM Tampa","MFM Broward","MFM Miami — Mount Zion","MFM Orlando — Citadel of Solution","MFM Tallahassee","MFM Revival Center","MFM Riverdale","MFM Citadel of Signs & Wonders","MFM Georgia Oasis of Grace","MFM Breakthrough and Solution Center","MFM Tulsa","MFM Nashville","MFM Resurgence Center"];
export const VISITORS = 'Visitors & friends';
const CAP = { daily: 1500, word: 400, quiz: 3000, kids: 1500, blitz: 9000, connect: 800, wheel: 2600, dverse: 600, whoami: 2500, build: 2500, pairs: 1000, story: 600, emoji: 1200, tline: 1500, cross: 1000, escape: 1000, catch: 900, more: 1600, said: 1600, sort: 1600 };
// full marks: a score this high is 100 board points (Blitz has no ceiling, so a very strong run counts as full marks)
export const FULL = { daily: 1500, word: 400, quiz: 2000, kids: 1500, blitz: 4500, connect: 800, wheel: 2600, dverse: 600, whoami: 2500, build: 2500, pairs: 1000, story: 600, emoji: 1200, tline: 1500, cross: 1000, escape: 1000, catch: 700, more: 1600, said: 1600, sort: 1600 };
export const STORIES = ['joseph-1', 'joseph-2', 'joseph-3', 'christmas-1', 'joseph-4', 'joseph-5', 'david-1', 'david-2', 'david-3', 'david-4', 'noah-1', 'daniel-1', 'daniel-2', 'daniel-3', 'daniel-4', 'maid-1', 'redsea-1', 'elijah-1', 'elijah-2', 'jericho-1', 'ebedmelech-1', 'esther-1', 'esther-2', 'caleb-1', 'furnace-1', 'esther-3', 'esther-4', 'hur-1', 'pentecost-1', 'elijah-3', 'elijah-4', 'jabez-1', 'babel-1'];
export const GAMES_LB = ['bquiz', 'word', 'connect', 'wheel', 'dverse', 'whoami', 'build', 'pairs', 'story', 'emoji', 'tline', 'cross', 'escape', 'catch', 'more', 'said', 'sort'];
// new games (Dawn, Nov 28): each comes out on its Monday and is Game of the Week that week (same DEBUT in js/gotw.js); no scores before then
export const DEBUT = { '2026-12-07': 'cross', '2026-12-14': 'tline', '2026-12-21': 'emoji', '2026-12-28': 'escape', '2027-01-04': 'more', '2027-01-11': 'said', '2027-01-18': 'sort' };
export const RELEASE = Object.fromEntries(Object.entries(DEBUT).map(([d, g]) => [g, d]));
const FIRST_ONLY = { daily: 1, word: 1, connect: 1, dverse: 1, wheel: 1, cross: 1, escape: 1 };   // escape: the week's room, first run of the week
// most points one right answer / found item can earn (word and dverse are one-puzzle games, checked by CAP only)
const PER = { daily: 150, quiz: 200, kids: 150, blitz: 150, connect: 200, wheel: 150, whoami: 500, build: 500, pairs: 100, story: 100, emoji: 200, tline: 500, escape: 250, catch: 30, more: 200, said: 200, sort: 200 };
const EXTRA = { wheel: 100, story: 100 };   // bonus words; story walk + prayer moments
export const GAME = (m) => (String(m).startsWith('story') ? 'story' : { daily: 'bquiz', quiz: 'bquiz', kids: 'bquiz', blitz: 'bquiz' }[m] || m);
const baseMode = (m) => String(m).split('~')[0];
export const lpOf = (mode, pts) => Math.max(0, Math.min(100, Math.round(pts / FULL[baseMode(mode)] * 100)));
export const ORDER = ['wheel', 'connect', 'bquiz', 'whoami', 'build', 'pairs', 'story', 'catch'];   // Word of the Day removed (Dawn, Dec 2 2026); Daily Verse removed (Dawn, Dec 8 2026: never again)
export const ROT_START = '2026-11-30';   // the Monday the rotation starts (week 1); set to the go-live week
const BAD = /(https?:|www\.|\.(com|net|org)\b|\b(fuck\w*|shit\w*|bitch\w*|nigg\w*|porn\w*|pussy|asshole|bastard|satan\w*|sex\w*)\b)/i;
const ORIGINS = ['https://mfmmegaregion2usa.org', 'https://www.mfmmegaregion2usa.org', 'https://mfmmegaregion2usa.netlify.app'];

function ct(d = new Date()) {
  const p = {}; new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short' }).formatToParts(d).forEach((x) => { p[x.type] = x.value; });
  return { day: `${p.year}-${p.month}-${p.day}`, dow: { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 }[p.weekday] };
}
export function weekOf(d = new Date()) {
  const { day, dow } = ct(d); const t = Date.parse(day + 'T12:00:00Z') - dow * 864e5;
  return new Date(t).toISOString().slice(0, 10);   // the Monday (CT) that starts this week
}
function clean(s, max) { return String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, max); }
async function hashId(dev) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('mfm-play:' + dev));
  return [...new Uint8Array(b)].slice(0, 5).map((x) => x.toString(16).padStart(2, '0')).join('');
}
function weekIndex(week) { return Math.max(0, Math.round((Date.parse(week) - Date.parse(ROT_START)) / (7 * 864e5)) - Object.keys(DEBUT).filter((d) => d < week).length); }
function prevWeek(week, n = 1) { return new Date(Date.parse(week) - n * 7 * 864e5).toISOString().slice(0, 10); }
export async function playStats(store, week) {
  const per = {};   // game -> device -> set of days
  const { blobs } = await store.list({ prefix: `s/${week}/` });
  for (const b of blobs) {
    const [, , h, day, mode] = b.key.split('/'); const g = GAME(mode);
    ((per[g] = per[g] || {})[h] = per[g][h] || new Set()).add(day);
  }
  const out = {};
  for (const g of Object.keys(per)) { const devs = Object.values(per[g]); out[g] = { players: devs.length, returning: devs.filter((d) => d.size >= 2).length }; }
  return out;
}
export async function gotw(store, week) {
  const saved = await store.get(`gotw/${week}`, { type: 'json' });
  if (saved && saved.g) return saved.g;
  const i = weekIndex(week); let g;
  if (DEBUT[week]) g = DEBUT[week];
  else if (i < ORDER.length) g = ORDER[i];
  else {
    const a = await playStats(store, prevWeek(week)), b = await playStats(store, prevWeek(week, 2));
    const last = await store.get(`gotw/${prevWeek(week)}`, { type: 'json' }), last2 = await store.get(`gotw/${prevWeek(week, 2)}`, { type: 'json' });
    const blocked = last && last2 && last.g === last2.g ? last.g : null;
    const score = (x) => ((a[x] || {}).returning || 0) * 3 + ((b[x] || {}).returning || 0) * 2 + ((a[x] || {}).players || 0) + ((b[x] || {}).players || 0) * 0.5;
    const cands = ORDER.concat(Object.keys(RELEASE).filter((x) => RELEASE[x] <= week)).filter((x) => x !== blocked);
    g = cands.reduce((best, x) => (score(x) > score(best) ? x : best), cands[i % cands.length]);
  }
  await store.setJSON(`gotw/${week}`, { g, at: Date.now() });
  return g;
}
// The shelf (Dawn, Nov 28 2026): 7 on /play at a time = the live room + 6 game tiles. Fixed: Bible Stories and Mini Crossword
// (once it is out) and the live room. The other tiles change every Monday (rule of Dec 7 below). Same rule in js/games2.js.
export const FIXED = ['story', 'cross'];
export const TILES = 6;
export const SHELF_START = { '2026-11-30': ['bquiz', 'catch', 'connect', 'whoami'] };   // Dec 2: Bible Catch takes Word of the Day's place   // launch week: no play stats yet
export const GONE = ['word', 'dverse'];
export const SWAP = { word: 'catch' };   // a saved shelf that still has a removed game gets its replacement   // removed games (Word of the Day, Dec 2 2026): never on the shelf again
// Dawn, Dec 7 2026 (replaces "the games most played stay"): only the ONE most-played game of the week before stays.
// Every other tile must be a game that was NOT on the shelf (or Game of the Week) the week before. Fixed tiles stay.
// Saved under shelf2/ so this week's shelf is worked out again with the new rule.
export async function shelf(store, week, g) {
  const saved = await store.get(`shelf2/${week}`, { type: 'json' });
  if (saved && Array.isArray(saved.s)) return saved.s.map((x) => SWAP[x] || x).filter((x, i, a) => !GONE.includes(x) && a.indexOf(x) === i);
  if (SHELF_START[week]) return SHELF_START[week];
  const out = (x) => RELEASE[x] && RELEASE[x] > week;
  const fixed = FIXED.filter((x) => !out(x)), n = TILES - new Set(fixed.concat([g])).size;
  const pool = ORDER.concat(Object.keys(RELEASE).filter((x) => !out(x))).filter((x) => !FIXED.includes(x) && x !== g && !GONE.includes(x));
  const pw = prevWeek(week);
  const ps = (await store.get(`shelf2/${pw}`, { type: 'json' })) || (await store.get(`shelf/${pw}`, { type: 'json' }));
  const pg = await store.get(`gotw/${pw}`, { type: 'json' });
  const last = new Set([].concat(ps && Array.isArray(ps.s) ? ps.s : SHELF_START[pw] || [], pg && pg.g ? [pg.g] : []).map((x) => SWAP[x] || x));
  const st = await playStats(store, pw);
  const score = (x) => ((st[x] || {}).players || 0) * 10 + ((st[x] || {}).returning || 0);
  const top = pool.filter((x) => score(x) > 0).sort((a, b) => score(b) - score(a) || pool.indexOf(a) - pool.indexOf(b))[0];
  const start = Math.max(0, ORDER.indexOf(g));
  const turn = ORDER.slice(start + 1).concat(ORDER.slice(0, start)).concat(Object.keys(RELEASE)).filter((x, i, a) => pool.includes(x) && a.indexOf(x) === i && x !== top);
  // never pad with last week's games (Dawn, Dec 8): a week with few new games has a shorter shelf
  const fresh = turn.filter((x) => !last.has(x));
  const s = (top ? [top] : []).concat(fresh).slice(0, n);
  await store.setJSON(`shelf2/${week}`, { s, at: Date.now() });
  return s;
}
export const nameKey = (s) => String(s == null ? '' : s).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g, '').slice(0, 30);
// who owns a name: the registry first; for a name used before the registry existed, the player who used it first this week
async function nameOwner(store, key, agg) {
  if (!key) return null;
  const rec = await store.get('names/' + key, { type: 'json' });
  if (rec && rec.h) return rec.h;
  const others = Object.values((agg && agg.players) || {}).filter((p) => nameKey(p.nick) === key).sort((a, b) => (a.ts || 0) - (b.ts || 0));
  return others.length ? others[0].h : null;
}
// claim a name for this device if it is free; false when another device has it
async function claimName(store, nick, h, agg) {
  const key = nameKey(nick); if (!key) return true;
  const owner = await nameOwner(store, key, agg);
  if (owner && owner !== h) { await store.setJSON('names/' + key, { h: owner, at: Date.now() }); return false; }
  if (!owner || !(await store.get('names/' + key, { type: 'json' }))) await store.setJSON('names/' + key, { h, at: Date.now() });
  return true;
}
// Player profile (Dawn, Dec 1 2026): a player can change name and branch from "My profile". A branch can change once a
// month (30 days after the last change; the very first change is free, for someone who picked the wrong branch).
// pb/<h> = { b: branch, changed: time of the last change }   pl/<h> = what this player has played (all weeks)
export const LOCK = 30 * 864e5;
async function branchGate(store, h, branch) {
  const k = 'pb/' + h, pb = await store.get(k, { type: 'json' });
  if (!pb) { await store.setJSON(k, { b: branch, changed: 0 }); return { branch, until: 0 }; }
  const cur = RN(pb.b);
  if (cur === branch) return { branch, until: pb.changed ? pb.changed + LOCK : 0 };
  if (pb.changed && Date.now() - pb.changed < LOCK) return { branch: cur, until: pb.changed + LOCK, locked: true };
  const now = Date.now(); await store.setJSON(k, { b: branch, changed: now, prev: cur }); return { branch, until: now + LOCK, changed: true };
}
// Names follow the same rule (Dawn, Dec 1 8:24 PM): the first change is free, then once a month.
// pn/<h> = { n: the registered name, changed: time of the last change }. Only a real change counts (not capitals or spaces).
async function nameGate(store, h, nick) {
  const k = 'pn/' + h, pn = await store.get(k, { type: 'json' });
  if (!pn) { await store.setJSON(k, { n: nick, changed: 0 }); return { nick, until: 0 }; }
  if (nameKey(pn.n) === nameKey(nick)) { if (pn.n !== nick) await store.setJSON(k, { ...pn, n: nick }); return { nick, until: pn.changed ? pn.changed + LOCK : 0 }; }
  if (pn.changed && Date.now() - pn.changed < LOCK) return { nick: pn.n, until: pn.changed + LOCK, locked: true };
  const now = Date.now(); await store.setJSON(k, { n: nick, changed: now, prev: pn.n }); return { nick, until: now + LOCK, changed: true };
}
async function notePlay(store, h, g, day, week) {
  const k = 'pl/' + h, pl = (await store.get(k, { type: 'json' })) || { g: {}, d: [], first: Date.now() };
  pl.g[g] = (pl.g[g] || 0) + 1;
  if (pl.wk !== week) { pl.wk = week; pl.wg = {}; } pl.wg[g] = (pl.wg[g] || 0) + 1;
  const today = ct().day; if (!pl.d.includes(today)) pl.d = pl.d.concat(today).slice(-120);
  await store.setJSON(k, pl); return pl;
}
function streakOf(days) {
  const set = new Set(days || []); let d = ct().day, n = 0;
  if (!set.has(d)) d = new Date(Date.parse(d + 'T12:00:00Z') - 864e5).toISOString().slice(0, 10);   // still alive if they played yesterday
  while (set.has(d)) { n++; d = new Date(Date.parse(d + 'T12:00:00Z') - 864e5).toISOString().slice(0, 10); }
  return n;
}
async function profile(store, h, week) {
  const agg = await board(store, week), r = ranked(agg), me = r.ps.find((p) => p.h === h);
  const pb = await store.get('pb/' + h, { type: 'json' }), pl = await store.get('pl/' + h, { type: 'json' }), pn = await store.get('pn/' + h, { type: 'json' });
  const branch = pb ? RN(pb.b) : me ? me.branch : null, ib = r.branches.findIndex((b) => b.name === branch), bRow = r.branches[ib];
  const until = pb && pb.changed && Date.now() - pb.changed < LOCK ? pb.changed + LOCK : 0;
  const wg = pl && pl.wk === week ? pl.wg : {};
  return {
    ok: true, h, nick: pn ? pn.n : me ? me.nick : null, branch, lockedUntil: until, nameLockedUntil: pn && pn.changed && Date.now() - pn.changed < LOCK ? pn.changed + LOCK : 0,
    week: { lp: me ? me.lp : 0, rankAll: me && me.lp ? r.all.findIndex((p) => p.h === h) + 1 : 0, nAll: r.all.length, rankBranch: ib + 1, nBranch: r.branches.length, branchPts: bRow ? bRow.pts : 0,
      games: Object.fromEntries(GAMES_LB.filter((g) => (me && me.raw[g]) || wg[g]).map((g) => [g, { pts: me ? me.raw[g] || 0 : 0, plays: wg[g] || 0 }])) },
    all: pl ? { games: pl.g, days: pl.d.length, streak: streakOf(pl.d), first: pl.first } : null,
  };
}
function emptyBoard(week, g) { return { v: 3, week, gotw: g, players: {}, updated: Date.now(), built: 0 }; }
// a player's totals: board points (lp, Game of the Week doubled) and each game's real points (raw)
// Dawn, Dec 1 2026: a player who changes branch keeps the points already earned with the OLD branch; only new points go
// to the new one. So each score remembers the branch it was earned for (b), and the branch boards add up by that.
export function tally(p, gw) {
  const best = {}, raw = {}, rawBy = {}, cur = RN(p.branch);
  for (const k of Object.keys(p.r || {})) {
    const x = p.r[k], g = GAME(x.mode), grp = g === 'story' ? 'st|' + x.mode : x.day + '|' + g, v = lpOf(x.mode, x.pts) * (g === gw ? 2 : 1), b = RN(x.b || cur);
    if (!best[grp] || v > best[grp].v) best[grp] = { v, b };
    raw[g] = (raw[g] || 0) + x.pts;
    const rb = rawBy[g] || (rawBy[g] = {}); rb[b] = (rb[b] || 0) + x.pts;
  }
  const by = {}; for (const x of Object.values(best)) by[x.b] = (by[x.b] || 0) + x.v;
  return { lp: Object.values(best).reduce((s, x) => s + x.v, 0), raw, by, rawBy };
}
const byPts = (x, y) => y.pts - x.pts || String(x.name).localeCompare(String(y.name));
// Rank beside each name (levels plan, Dawn Dec 9 2026; same steps as js/levels.js)
const RANKS = ['Seeker', 'Learner', 'Disciple', 'Servant', 'Steward', 'Watchman', 'Warrior', 'Overcomer', 'Pillar', 'Elder'];
const cumXp = (k) => 100 * (k - 1) + 10 * (k - 1) * (k - 2);
export function rankLabel(xp) { if (!(xp > 0)) return ''; let k = 1; while (k < 50 && cumXp(k + 1) <= xp) k++; const i = k < 5 ? 0 : Math.min(9, Math.floor(k / 5)); return RANKS[i] + ' ' + (k - (i === 0 ? 1 : i * 5) + 1); }
function ranked(agg) {
  const ps = Object.values(agg.players).map((p) => Object.assign({ h: p.h, nick: p.nick, branch: RN(p.branch), place: RN(p.place) }, tally(p, agg.gotw)));
  const all = ps.filter((p) => p.lp > 0).map((p) => ({ name: p.nick, sub: p.place, pts: p.lp, h: p.h, branch: p.branch, rk: rankLabel((agg.players[p.h] || {}).xp) })).sort(byPts);
  const br = {}; ps.forEach((p) => { for (const [bn, v] of Object.entries(p.by || {})) { if (!v) continue; const b = br[bn] || (br[bn] = { name: bn, pts: 0, players: 0 }); b.pts += v; b.players += 1; } });
  const games = {};
  for (const g of GAMES_LB) {
    const pl = ps.filter((p) => p.raw[g] > 0).map((p) => ({ name: p.nick, sub: p.place, pts: p.raw[g], h: p.h, branch: p.branch, rk: rankLabel((agg.players[p.h] || {}).xp) })).sort(byPts);
    const gb = {}; ps.forEach((p) => { for (const [bn, v] of Object.entries((p.rawBy || {})[g] || {})) { if (!v) continue; const b = gb[bn] || (gb[bn] = { name: bn, pts: 0, players: 0 }); b.pts += v; b.players += 1; } });
    games[g] = { players: pl, branches: Object.values(gb).sort(byPts) };
  }
  return { all, branches: Object.values(br).sort(byPts), games, ps };
}
function view(agg) {
  const r = ranked(agg), top = (a) => a.slice(0, 10);
  let nextMon = Date.parse(agg.week + 'T06:00:00Z') + 7 * 864e5;   // Monday 00:00 CT = 06:00 UTC (CST) or 05:00 UTC (CDT)
  if (new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', hour: 'numeric', hour12: false }).format(new Date(nextMon)) === '1') nextMon -= 3600e3;
  const games = {}; for (const g of GAMES_LB) games[g] = { players: top(r.games[g].players).map(({ branch, ...x }) => x), branches: top(r.games[g].branches), n: r.games[g].players.length };
  return {
    week: agg.week, gotw: agg.gotw, shelf: agg.shelf || [], resetsAt: new Date(nextMon).toISOString(), updated: agg.updated, scoring: 'all-games-v2',
    totals: { players: r.all.length, branches: r.branches.length, pts: r.all.reduce((s, p) => s + p.pts, 0) },
    branches: top(r.branches),
    players: top(r.all).map(({ branch, ...x }) => x),
    games,
  };
}
// where one player stands, for the results screen after a round
function standing(agg, h, g) {
  const r = ranked(agg), me = r.ps.find((p) => p.h === h); if (!me) return null;
  const ia = r.all.findIndex((p) => p.h === h), gp = (r.games[g] || { players: [] }).players, ig = gp.findIndex((p) => p.h === h);
  const ib = r.branches.findIndex((b) => b.name === me.branch);
  const mark = (x) => ({ name: x.name, sub: x.sub, pts: x.pts, me: x.h === h });
  return { lp: me.lp, rankAll: ia + 1, nAll: r.all.length, rankGame: ig + 1, nGame: gp.length, gamePts: me.raw[g] || 0, top: gp.slice(0, 5).map(mark), meRow: ig >= 5 ? mark(gp[ig]) : null, branch: me.branch, rankBranch: ib + 1, nBranch: r.branches.length };
}
async function rebuild(store, week) {
  const g = await gotw(store, week);
  const agg = emptyBoard(week, g);
  agg.shelf = await shelf(store, week, g);
  const { blobs } = await store.list({ prefix: `s/${week}/` });
  for (const b of blobs) {
    const s = await store.get(b.key, { type: 'json' }); if (!s || !(baseMode(s.mode) in FULL)) continue;
    const p = agg.players[s.h] || (agg.players[s.h] = { h: s.h, nick: s.nick, branch: s.branch, place: s.place, r: {} });
    p.r[s.day + '|' + s.mode] = { mode: s.mode, day: s.day, pts: s.pts, b: RN(s.branch) };
    if (s.xp > (p.xp || 0)) p.xp = s.xp;
    if (!p.ts || s.ts > p.ts) { p.nick = s.nick; p.branch = s.branch; p.place = s.place; p.ts = s.ts; }
  }
  agg.built = Date.now(); agg.updated = Date.now();
  await store.setJSON(`agg/${week}`, agg);
  return agg;
}
async function board(store, week) {
  const agg = await store.get(`agg/${week}`, { type: 'json' });
  if (!agg || agg.v !== 3 || !agg.gotw || Date.now() - (agg.built || 0) > 5 * 60e3) return rebuild(store, week);
  return agg;
}
function json(body, status, origin, cache) {
  const h = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': cache || 'no-store' };
  if (origin && ORIGINS.includes(origin)) { h['Access-Control-Allow-Origin'] = origin; h['Vary'] = 'Origin'; }
  return new Response(JSON.stringify(body), { status, headers: h });
}

export async function handle(req, store, ip = '') {
  const origin = req.headers.get('origin') || '';
  const week = weekOf();
  if (req.method === 'OPTIONS') return new Response('', { status: 204, headers: { 'Access-Control-Allow-Origin': ORIGINS.includes(origin) ? origin : ORIGINS[0], 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Allow-Headers': 'Content-Type' } });
  if (req.method === 'GET' && new URL(req.url).searchParams.get('stats')) {
    // question stats for tuning difficulty (Nov 27): how often each question was answered right, from the stored plays
    const wk = new URL(req.url).searchParams.get('stats'), w = /^\d{4}-\d{2}-\d{2}$/.test(wk) ? wk : week, out = {};
    const { blobs } = await store.list({ prefix: `s/${w}/` });
    for (const x of blobs) { const r = await store.get(x.key, { type: 'json' }); if (!r || !r.q) continue; for (const it of r.q.split(',')) { const id = it.slice(0, -1), o = out[id] || (out[id] = [0, 0]); o[0]++; if (it.slice(-1) === '1') o[1]++; } }
    return json({ week: w, plays: blobs.length, q: out }, 200, origin, 'public, max-age=0, s-maxage=3600');
  }
  if (req.method === 'GET' && new URL(req.url).searchParams.has('name')) {
    const u = new URL(req.url).searchParams, nick = clean(u.get('name'), 20), dev = clean(u.get('dev'), 40);
    if (!nick || BAD.test(nick)) return json({ ok: true, free: false, why: 'name' }, 200, origin);
    if (!/^[a-z0-9]{12,40}$/i.test(dev)) return json({ ok: false, error: 'device' }, 400, origin);
    const owner = await nameOwner(store, nameKey(nick), await board(store, week)), h = await hashId(dev);
    return json({ ok: true, free: !owner || owner === h }, 200, origin);
  }
  if (req.method === 'GET' && new URL(req.url).searchParams.has('me')) {
    const dev = clean(new URL(req.url).searchParams.get('me'), 40);
    if (!/^[a-z0-9]{12,40}$/i.test(dev)) return json({ ok: false, error: 'device' }, 400, origin);
    return json(await profile(store, await hashId(dev), week), 200, origin);
  }
  if (req.method === 'GET') {
    const agg = await board(store, week);
    // short CDN cache: everyone polling at once costs one function run every 10 s
    return json(view(agg), 200, origin, 'public, max-age=0, s-maxage=10, stale-while-revalidate=20');
  }
  if (req.method !== 'POST') return json({ ok: false, error: 'method' }, 405, origin);
  if (origin && !ORIGINS.includes(origin) && !/^http:\/\/localhost(:\d+)?$/.test(origin)) return json({ ok: false, error: 'origin' }, 403, origin);
  let b; try { b = await req.json(); } catch (e) { return json({ ok: false, error: 'json' }, 400, origin); }
  if (b && b.act === 'profile') {   // My profile: change name and/or branch
    const dev = clean(b.dev, 40), nick = clean(b.nick, 20); let branch = clean(b.branch, 60), place = clean(b.place, 40);
    if (RENAMED[branch]) branch = RENAMED[branch];
    if (!/^[a-z0-9]{12,40}$/i.test(dev)) return json({ ok: false, error: 'device' }, 400, origin);
    if (!nick || BAD.test(nick) || BAD.test(place)) return json({ ok: false, error: 'name' }, 400, origin);
    if (branch === 'Other / visiting' || branch === VISITORS) { branch = VISITORS; if (!place) place = 'Visiting'; }
    else if (!BRANCHES.includes(branch)) return json({ ok: false, error: 'branch' }, 400, origin);
    else place = branch;
    const h = await hashId(dev), agg = await board(store, week);
    // check both month locks first, so a refused change leaves everything as it was
    const pn0 = await store.get('pn/' + h, { type: 'json' }), pb0 = await store.get('pb/' + h, { type: 'json' });
    if (pn0 && pn0.changed && Date.now() - pn0.changed < LOCK && nameKey(pn0.n) !== nameKey(nick)) return json({ ok: false, error: 'name locked', nick: pn0.n, until: pn0.changed + LOCK }, 409, origin);
    if (pb0 && pb0.changed && Date.now() - pb0.changed < LOCK && RN(pb0.b) !== branch) return json({ ok: false, error: 'branch locked', branch: RN(pb0.b), until: pb0.changed + LOCK }, 409, origin);
    if (!(await claimName(store, nick, h, agg))) return json({ ok: false, error: 'name taken', taken: nick }, 409, origin);
    const ng = await nameGate(store, h, nick), gate = await branchGate(store, h, branch);
    const p = agg.players[h]; if (p) { p.nick = nick; p.branch = branch; p.place = place; agg.updated = Date.now(); await store.setJSON(`agg/${week}`, agg); }
    return json({ ok: true, nick, branch, until: gate.until, nameUntil: ng.until, changed: !!gate.changed, nameChanged: !!ng.changed }, 200, origin);
  }
  let mode = clean(b.mode, 10), day = ct().day; const dev = clean(b.dev, 40), ch = clean(b.ch, 30); let nick = clean(b.nick, 20);
  let branch = clean(b.branch, 60), place = clean(b.place, 40);
  if (RENAMED[branch]) branch = RENAMED[branch];
  const pts = Math.round(Number(b.pts)), score = Math.round(Number(b.score)), n = Math.round(Number(b.n));
  const q = typeof b.q === 'string' && /^[A-Za-z0-9_-]{1,30}[01](,[A-Za-z0-9_-]{1,30}[01]){0,99}$/.test(b.q) ? b.q : '';   // per-question right (1) / wrong (0), for difficulty stats
  if (!(mode in CAP)) return json({ ok: false, error: 'mode' }, 400, origin);
  if (mode === 'story') { if (!STORIES.includes(ch)) return json({ ok: false, error: 'chapter' }, 400, origin); }
  if (RELEASE[mode] && day < RELEASE[mode]) return json({ ok: false, error: 'not out yet' }, 400, origin);
  if (!/^[a-z0-9]{12,40}$/i.test(dev)) return json({ ok: false, error: 'device' }, 400, origin);
  if (!nick || BAD.test(nick) || BAD.test(place)) return json({ ok: false, error: 'name' }, 400, origin);
  if (!Number.isFinite(pts) || pts < 0 || pts > CAP[mode]) return json({ ok: false, error: 'points' }, 400, origin);
  if (mode !== 'blitz' && mode !== 'word' && (!(n > 0 && n <= 30) || score < 0 || score > n)) return json({ ok: false, error: 'score' }, 400, origin);
  if (PER[mode] && pts > Math.max(0, score) * PER[mode] + (EXTRA[mode] || 0)) return json({ ok: false, error: 'score' }, 400, origin);   // points per right answer are capped
  if (branch === 'Other / visiting' || branch === VISITORS) { branch = VISITORS; if (!place) place = 'Visiting'; }
  else if (!BRANCHES.includes(branch)) return json({ ok: false, error: 'branch' }, 400, origin);
  else place = branch;
  // rate limit: 40 scores per hour per connection
  const hour = new Date().toISOString().slice(0, 13), rk = `rl/${hour}/${(await hashId(ip || 'none')).slice(0, 8)}`;
  const rl = (await store.get(rk, { type: 'json' })) || { c: 0 };
  if (rl.c >= 40) return json({ ok: false, error: 'slow down' }, 429, origin);
  await store.setJSON(rk, { c: rl.c + 1 });
  if (mode === 'story') { mode = 'story~' + ch; day = 'wk'; }
  if (mode === 'escape') day = 'wk';   // one room a week: the first run of the week counts   // each chapter counts once a week (best run)
  const h = await hashId(dev), g = GAME(mode);
  const gate = await branchGate(store, h, branch);   // a branch changed in the last month: the score still counts for the registered branch
  const pn0 = await store.get('pn/' + h, { type: 'json' });   // a name changed in the last month: the score counts under the registered name
  if (pn0 && pn0.changed && Date.now() - pn0.changed < LOCK && nameKey(pn0.n) !== nameKey(nick)) nick = pn0.n;
  if (gate.locked) { branch = gate.branch; place = branch === VISITORS ? (place && place !== branch ? place : 'Visiting') : branch; }
  await notePlay(store, h, g, day, week);
  const key = `s/${week}/${h}/${day}/${mode}`;
  const prev = await store.get(key, { type: 'json' });
  const agg = await board(store, week);   // read (or rebuild) the board BEFORE adding this score, so it is never counted twice
  if (!(await claimName(store, nick, h, agg))) return json({ ok: false, error: 'name taken', taken: nick }, 409, origin);
  const ng = await nameGate(store, h, nick);
  const p = agg.players[h] || (agg.players[h] = { h, nick, branch, place, r: {} }); p.r = p.r || {};
  const xp = Math.round(Number(b.xp)); if (Number.isFinite(xp) && xp > 0 && xp < 1e8 && xp > (p.xp || 0)) { p.xp = xp; agg.updated = Date.now(); await store.setJSON(`agg/${week}`, agg); }   // Rank (levels plan, Dec 9 2026)
  const before = tally(p, agg.gotw).lp;
  let counted = false;
  if (!prev || (!FIRST_ONLY[baseMode(mode)] && pts > prev.pts)) {
    const rec = { h, nick, branch, place, mode, pts, day, ts: Date.now() }; if (q) rec.q = q; if (p.xp) rec.xp = p.xp;
    await store.setJSON(key, rec);          // source of truth (the play stats use it too)
    p.r[day + '|' + mode] = { mode, day, pts, b: branch }; p.nick = nick; p.branch = branch; p.place = place; p.ts = rec.ts;
    agg.updated = Date.now();
    await store.setJSON(`agg/${week}`, agg);
    counted = true;
  }
  const after = tally(p, agg.gotw).lp, featured = g === agg.gotw;
  const reason = counted ? (after === before ? 'your best for this game today is already counted' : '') : baseMode(mode) === 'escape' ? 'your first escape of this week already counted' : FIRST_ONLY[baseMode(mode)] ? 'first play of the day already counted' : g === 'story' ? 'your best run of this chapter this week is higher' : 'your best today is higher';
  return json({ ok: true, counted, added: after - before, reason, featured, game: g, h, me: standing(agg, h, g), branch, lockedUntil: gate.until, nick, nameLockedUntil: ng.until }, 200, origin);
}

export default async (req, context) => {
  const store = getStore({ name: 'play-leaderboard', consistency: 'strong' });
  try { return await handle(req, store, (context && context.ip) || req.headers.get('x-nf-client-connection-ip') || ''); }
  catch (e) { return json({ ok: false, error: 'server' }, 500, req.headers.get('origin') || ''); }
};
