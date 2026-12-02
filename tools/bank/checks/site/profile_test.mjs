// My profile (Dawn, Dec 1 2026): change name/branch; old points stay with the old branch; branch changes once a month.
import { handle, weekOf } from '../../../../netlify/functions/leaderboard.mjs';
const mem = new Map();
const store = { async get(k) { const v = mem.get(k); return v === undefined ? null : JSON.parse(v); }, async setJSON(k, v) { mem.set(k, JSON.stringify(v)); }, async list({ prefix }) { return { blobs: [...mem.keys()].filter((k) => k.startsWith(prefix)).map((key) => ({ key })) }; } };
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) pass++; else { fail++; console.log('FAIL', n, x || ''); } };
let ipn = 0; const req = (m, b, q = '') => handle(new Request('http://localhost/' + q, m === 'GET' ? { method: 'GET' } : { method: 'POST', headers: { origin: 'https://mfmmegaregion2usa.org', 'content-type': 'application/json' }, body: JSON.stringify(b) }), store, '7.7.7.' + (ipn++ % 200));
const post = async (b) => { const r = await req('POST', b); return [r.status, await r.json()]; };
const get = async (q = '') => (await req('GET', null, q)).json();
const A = { dev: 'profiletest00001', nick: 'Esther', branch: 'MFM Dallas', place: 'MFM Dallas' };
const B = { dev: 'profiletest00002', nick: 'Caleb', branch: 'MFM Irving', place: 'MFM Irving' };
let [s, d] = await post({ ...A, mode: 'connect', pts: 600, score: 3, n: 4 }); ok('A plays for Dallas', s === 200 && d.counted, JSON.stringify(d));
const dallasBefore = (await get()).branches.find((b) => b.name === 'MFM Dallas').pts;
let p = await get('?me=' + A.dev); ok('profile: name, branch, games', p.ok && p.nick === 'Esther' && p.branch === 'MFM Dallas' && p.week.games.connect && p.week.games.connect.plays === 1 && p.all.games.connect === 1, JSON.stringify(p));
ok('profile: ranks and streak', p.week.rankAll === 1 && p.week.rankBranch === 1 && p.all.streak === 1, JSON.stringify(p.week));
ok('profile: not locked yet', p.lockedUntil === 0);
[s, d] = await post({ act: 'profile', dev: A.dev, nick: 'Esther O', branch: 'MFM Tampa' }); ok('first branch change is free', s === 200 && d.ok && d.branch === 'MFM Tampa' && d.until > Date.now() + 29 * 864e5, JSON.stringify(d));
[s, d] = await post({ ...A, nick: 'Esther O', branch: 'MFM Tampa', place: 'MFM Tampa', mode: 'whoami', pts: 1500, score: 4, n: 5 }); ok('A plays for Tampa', s === 200 && d.counted && d.branch === 'MFM Tampa', JSON.stringify(d));
let bd = await get(); const dal = bd.branches.find((b) => b.name === 'MFM Dallas'), tam = bd.branches.find((b) => b.name === 'MFM Tampa');
ok('old points stay with Dallas', dal && dal.pts === dallasBefore, JSON.stringify(bd.branches));
ok('new points go to Tampa', tam && tam.pts > 0 && tam.pts < dallasBefore + tam.pts, JSON.stringify(bd.branches));
ok('player shows under the new branch', bd.players[0].name === 'Esther O' && bd.players[0].sub === 'MFM Tampa', JSON.stringify(bd.players));
ok('per-game branch board: connect stays with Dallas', bd.games.connect.branches[0].name === 'MFM Dallas', JSON.stringify(bd.games.connect));
[s, d] = await post({ act: 'profile', dev: A.dev, nick: 'Esther O', branch: 'MFM Irving' }); ok('second change within a month is refused', s === 409 && d.error === 'branch locked' && d.branch === 'MFM Tampa' && d.until > Date.now(), JSON.stringify(d));
[s, d] = await post({ ...A, nick: 'Esther O', branch: 'MFM Irving', place: 'MFM Irving', mode: 'pairs', pts: 500, score: 5, n: 6 }); ok('a stale branch on a score still counts for Tampa', s === 200 && d.branch === 'MFM Tampa', JSON.stringify(d));
bd = await get(); ok('Irving gets nothing', !bd.branches.find((b) => b.name === 'MFM Irving'), JSON.stringify(bd.branches));
[s, d] = await post({ act: 'profile', dev: A.dev, nick: 'Esther Oni', branch: 'MFM Tampa' }); ok('name change alone is fine while locked', s === 200 && d.ok, JSON.stringify(d));
[s, d] = await post({ ...B, mode: 'connect', pts: 400, score: 2, n: 4 }); ok('B plays', s === 200);
[s, d] = await post({ act: 'profile', dev: B.dev, nick: 'Esther Oni', branch: 'MFM Irving' }); ok('a name someone else has is refused', s === 409 && d.error === 'name taken', JSON.stringify(d));
[s, d] = await post({ act: 'profile', dev: B.dev, nick: 'Caleb', branch: 'Nowhere' }); ok('unknown branch refused', s === 400 && d.error === 'branch');
[s, d] = await post({ act: 'profile', dev: B.dev, nick: 'Caleb', branch: 'Other / visiting', place: 'Lagos' }); ok('can switch to visiting', s === 200 && d.branch === 'Visitors & friends', JSON.stringify(d));
p = await get('?me=' + A.dev); ok('profile after: Tampa, locked, 3 games', p.branch === 'MFM Tampa' && p.lockedUntil > Date.now() && Object.keys(p.week.games).length === 3 && p.nick === 'Esther Oni', JSON.stringify(p));
p = await get('?me=nobodyhere00000'); ok('unknown device: empty profile', p.ok && !p.nick && p.week.lp === 0, JSON.stringify(p));
// time travel: 31 days later the lock is over
const k = 'pb/' + p.h; const rec = await store.get([...mem.keys()].find((x) => x.startsWith('pb/') && JSON.parse(mem.get(x)).b === 'MFM Tampa')); 
for (const key of mem.keys()) if (key.startsWith('pb/') && JSON.parse(mem.get(key)).b === 'MFM Tampa') { const v = JSON.parse(mem.get(key)); v.changed -= 31 * 864e5; mem.set(key, JSON.stringify(v)); }
[s, d] = await post({ act: 'profile', dev: A.dev, nick: 'Esther Oni', branch: 'MFM Irving' }); ok('after a month the branch can change again', s === 200 && d.branch === 'MFM Irving', JSON.stringify(d));
console.log(pass + '/' + (pass + fail) + ' passed');
