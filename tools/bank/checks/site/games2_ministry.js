// The ministry inside the games (Dawn, Nov 28 2026): plays the ministry escape rooms, a crossword's ministry clue,
// an Emoji Bible book puzzle and the Story of MFM timeline, on a phone, and checks each shows its source (not "KJV").
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8095/play.html';
const OUT = require('path').join(require('os').tmpdir(), 'games2-min'); require('fs').mkdirSync(OUT, { recursive: true });
const res = []; const ok = (n, c, x) => res.push([n, !!c, x == null ? '' : String(x)]);
async function open(b, at) { const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await c.clock.install({ time: new Date(at) }); const p = await c.newPage(); p.errs = []; p.on('pageerror', (e) => p.errs.push(e.message)); await p.goto(BASE, { waitUntil: 'networkidle' }); await p.waitForTimeout(600); return [c, p]; }
async function begin(p, id, lv) {
  await p.evaluate(() => { if (window.PG.close) try { window.PG.close(); } catch (e) {} }); await p.waitForTimeout(400);
  await p.evaluate((id) => { window.PG.set(null); window.PG.start(id); }, id); await p.waitForTimeout(500);
  if (!(await p.$('#play-app [data-m=solo]'))) { await p.screenshot({ path: OUT + '/begin-fail-' + id + '.png' }); console.log('begin: no chooser', id, await p.evaluate(() => (document.getElementById('play-app') || {}).innerText.slice(0, 200))); }
  const hb = await p.$('#play-app .gx-howok'); if (hb) await hb.click();
  await (async () => { await p.click('#play-app [data-m=solo]'); await p.waitForTimeout(150); const s2 = await p.$('#play-app [data-s=solo]'); if (s2) await s2.click(); })(); await p.waitForTimeout(300);
  if (await p.$('#play-app .st-who')) { await p.fill('#play-app input[name=nick]', 'Grace QC ' + Math.random().toString(36).slice(2, 6)); await p.selectOption('#play-app select[name=branch]', { index: 1 }); await p.click('#play-app .st-who button[type=submit]'); await p.waitForTimeout(300); }
  await p.click(`#play-app [data-lv=${lv}]`); await p.waitForTimeout(600);
  const hb2 = await p.$('#play-app .gx-howok'); if (hb2) await hb2.click();
}
(async () => {
  const b = await chromium.launch();
  for (const [at, room] of [['2027-01-05T16:00:00Z', 'peace-storm'], ['2027-02-02T16:00:00Z', 'prayer-rain']]) for (const lv of ['e', 'n']) {
    const [c, p] = await open(b, at); await begin(p, 'escape', lv);
    ok(`escape ${room} ${lv}: this week's room`, await p.evaluate(() => window.PG.get().R.id) === room);
    await p.click('#play-app .es-go'); await p.waitForTimeout(300);
    for (let k = 0; k < 4; k++) {
      const L = await p.evaluate(() => { const s = window.PG.get(); return { a: s.Lk.a, o0: s.Lk.o[0], m: !!s.Lk.m, form: !!document.querySelector('#play-app .es-form') }; });
      if (L.form) { await p.fill('#play-app .es-form input', L.a); await p.click('#play-app .es-form button'); } else await p.click(`#play-app .es-o[data-o="${L.o0}"]`);
      await p.waitForTimeout(250);
      const cite = await p.evaluate(() => (document.querySelector('#play-app .es-v cite') || {}).textContent || '');
      ok(`escape ${room} ${lv} lock ${k + 1}: shows its source`, L.m ? cite && !/KJV/.test(cite) : /KJV/.test(cite), cite);
      if (k === 1) await p.screenshot({ path: `${OUT}/${room}-${lv}.png` });
      await p.click('#play-app .es-next'); await p.waitForTimeout(250);
    }
    ok(`escape ${room} ${lv}: escaped`, await p.$('#play-app .gx-res')); ok(`escape ${room} ${lv}: no errors`, !p.errs.length, p.errs.join('|')); await c.close();
  }
  { // crossword Normal: one ministry clue, shown with its source at the end
    const [c, p] = await open(b, '2026-12-08T16:00:00Z'); await begin(p, 'cross', 'n');
    const mw = await p.evaluate(() => { const s = window.PG.get(); return s.P.e.filter((e) => (s.d.clues[e.id] || [])[5] === 'm').map((e) => e.a); });
    ok('crossword Normal: exactly one ministry clue', mw.length === 1, mw.join(','));
    const es = await p.evaluate(() => window.PG.get().P.e);
    for (const e of es) {
      const todo = await p.evaluate((e) => { const s = window.PG.get(); const o = []; for (let i = 0; i < e.a.length; i++) { const r = e.d === 'a' ? e.r : e.r + i, cc = e.d === 'a' ? e.c + i : e.c; if (s.fill[r][cc] === ' ') o.push([r, cc, e.a[i]]); } return o; }, e);
      if (!todo.length) continue;
      await p.click(`#play-app .cw-c[data-r="${todo[0][0]}"][data-c="${todo[0][1]}"]`);
      if (await p.evaluate((d) => window.PG.get().dir !== d, e.d)) await p.click(`#play-app .cw-c[data-r="${todo[0][0]}"][data-c="${todo[0][1]}"]`);
      if (e.a === mw[0]) await p.screenshot({ path: `${OUT}/cross-ministry-clue.png` });
      for (const [, , ch] of todo) { if (await p.evaluate(() => window.PG.get().done)) break; await p.click(`#play-app .cw-k[data-k="${ch}"]`); }
    }
    await p.waitForTimeout(400);
    const txt = await p.evaluate(() => [...document.querySelectorAll('#play-app .cw-ans blockquote')].map((q) => q.textContent).join(' || '));
    ok('crossword: the ministry answer shows its source (no KJV)', txt.split(' || ').some((t) => !/KJV/.test(t)), txt.slice(0, 160));
    await p.screenshot({ path: `${OUT}/cross-ministry-end.png` }); ok('crossword: no errors', !p.errs.length, p.errs.join('|')); await c.close();
  }
  { // Emoji Bible: play Normal rounds until a book puzzle comes up
    const [c, p] = await open(b, '2026-12-22T16:00:00Z'); let seen = false;
    for (let round = 0; round < 8 && !seen; round++) {
      await begin(p, 'emoji', 'n');
      for (let k = 0; k < 8; k++) {
        const s = await p.evaluate(() => { const s = window.PG.get(); return s && s.phase === 'em' ? { a: s.p.a, kind: s.p.k, i: s.i, n: s.list.length, opts: s.opts.length } : null; }); if (!s) break;
        await p.click(`#play-app .em-o[data-o="${s.a.replace(/"/g, '\\"')}"]`); await p.waitForTimeout(200);
        if (s.kind === 'B' && !seen) { seen = true; const cite = await p.evaluate(() => document.querySelector('#play-app .em-v cite').textContent); ok('emoji: book puzzle shows its source', cite && !/KJV/.test(cite), cite); ok('emoji: book puzzle has 4 choices', s.opts === 4, s.opts); await p.screenshot({ path: `${OUT}/emoji-book.png` }); }
        await p.click('#play-app .em-next'); await p.waitForTimeout(250); if (s.i >= s.n - 1) break;
      }
      await p.keyboard.press('Escape'); await p.waitForTimeout(200);
    }
    ok('emoji: a book puzzle came up', seen); ok('emoji: no errors', !p.errs.length, p.errs.join('|')); await c.close();
  }
  { // Timeline: the Story of MFM set, sorted, shows sources
    const [c, p] = await open(b, '2026-12-15T16:00:00Z'); let seen = false;
    for (let round = 0; round < 8 && !seen; round++) {
      await begin(p, 'tline', 'c');
      for (let k = 0; k < 3; k++) {
        const st = await p.evaluate(() => { const s = window.PG.get(); return s && s.phase === 'tl' ? { id: s.set.id, i: s.i, n: s.list.length } : null; }); if (!st) break;
        for (let g = 0; g < 20; g++) { const pos = await p.evaluate(() => window.PG.get().cards.map((x) => x.pos)); const i = pos.findIndex((v, j) => v !== j); if (i < 0) break; await p.click(`#play-app .tl-c[data-i="${i}"]`); await p.click(`#play-app .tl-c[data-i="${pos.indexOf(i)}"]`); }
        await p.click('#play-app .tl-check'); await p.waitForTimeout(250);
        if (st.id === 'mfm') { seen = true; await p.click('#play-app .tl-c.done summary'); await p.waitForTimeout(200); const t = await p.evaluate(() => document.querySelector('#play-app .tl-v').textContent); ok('timeline: Story of MFM card shows its source', t && !/KJV/.test(t), t.slice(0, 120)); await p.screenshot({ path: `${OUT}/tline-mfm.png` }); }
        await p.click('#play-app .tl-next'); await p.waitForTimeout(250); if (st.i >= st.n - 1) break;
      }
      await p.keyboard.press('Escape'); await p.waitForTimeout(200);
    }
    ok('timeline: the Story of MFM came up', seen); ok('timeline: no errors', !p.errs.length, p.errs.join('|')); await c.close();
  }
  await b.close();
  res.forEach((r) => console.log((r[1] ? 'PASS ' : 'FAIL ') + r[0] + (r[2] ? ' — ' + r[2] : '')));
  console.log(`${res.filter((r) => r[1]).length}/${res.length} passed`);
})();
