const { chromium } = require('playwright');
// AT=<ISO time> runs this check as if it were that moment (e.g. after the Play & Grow launch lock opens)
const __ctx = async (br, o) => { const c = await br.newContext(o); if (process.env.AT) await c.clock.install({ time: new Date(process.env.AT) }); return c; };

const BASE = process.env.BASE || 'http://localhost:8095/play.html';
const OUT = process.env.OUT || require('path').join(require('os').tmpdir(),'games-qc');
require('fs').mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const res = [];
  for (const [tag, vw, vh, mob] of (process.env.SIZES ? JSON.parse(process.env.SIZES) : [['d', 1440, 900, false], ['m', 390, 844, true]])) {
    const ctx = await __ctx(b, { viewport: { width: vw, height: vh }, isMobile: mob, hasTouch: mob });
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/leaderboard|live-status|about:blank|Failed to load resource/.test(m.text())) errs.push('console: ' + m.text()); });
    await p.goto(BASE, { waitUntil: 'networkidle' });
    await p.waitForTimeout(800);
    const ok = (name, cond, extra) => res.push({ tag, name, ok: !!cond, extra: extra || '' });
    const over = async () => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    const stageOver = async () => p.evaluate(() => { const s = document.getElementById('play-app'); const W = s.clientWidth; let bad = []; s.querySelectorAll('*').forEach(e => { const r = e.getBoundingClientRect(); if (r.width && r.right > W + 2 && !e.closest('.st-confetti')) bad.push(e.className || e.tagName); }); return bad.slice(0, 4); });
    const shot = async (n) => { await p.screenshot({ path: `${OUT}/${tag}-${n}.png` });
      // Layout fit: does the game screen scroll, and do the X / points / card sit on the header boundaries?
      const f = await p.evaluate(() => { const s = document.querySelector('.pg-stage.on'); if (!s) return null;
        const r = e => { const x = s.querySelector(e); if (!x) return null; const b = x.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.right)]; };
        return { over: s.scrollHeight - s.clientHeight, x: r('.st-x'), pts: r('.st-pts'), card: r('.st-body>.st-card') || r('.st-body>*'), w: innerWidth }; });
      if (f) console.log('FIT', `${tag}-${n}`, JSON.stringify(f)); };
    // page
    const shown = await p.$$eval('.gg .gt', a => a.filter(t => getComputedStyle(t).display !== 'none').map(t => t.getAttribute('data-game')));
    const tiles = shown.length;
    // the shelf (Dawn, Nov 28): at most 7 = 6 tiles + the live room (on phones the Game of the Week is the banner, so 5 tiles).
    // Dawn, Dec 8: never pad with last week's games, so a week with few fresh games has a SHORTER shelf; the fixed tiles always show.
    ok('shelf: at most 7 with the live room, fixed tiles shown', tiles <= (mob ? 5 : 6) && shown.includes('story') && !!(await p.$('section#live')), shown.join(','));
    ok('shelf: no removed game (Word of the Day, Daily Verse)', !shown.some(x => x === 'word' || x === 'dverse'), shown.join(','));
    const gname = await p.$eval('.gw [data-gotw-name]', e => e.textContent); ok('gotw painted', gname && gname !== 'Game of the Week', gname);
    ok('page no overflow', (await over()) <= 0);
    await p.$eval('#games', e => e.scrollIntoView()); await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/${tag}-page-games.png`, fullPage: false });
    const close = async () => { for (let k = 0; k < 3; k++) { if (await p.evaluate(() => document.getElementById('play-app').hidden)) break; await p.keyboard.press('Escape'); await p.waitForTimeout(350); } };
    const S = () => p.evaluate(() => window.PG.get());
    // On phones the Game of the Week has no tile in the shelf (it is the banner above), so open it from its "Play now" button
    // games that are resting this week (not on the shelf) still open from a link, so test them that way
    const play = async (id) => { const shown = await p.$eval(`.gt[data-game="${id}"]`, t => getComputedStyle(t).display !== 'none'), isG = await p.evaluate((id) => window.PG.gotwId() === id, id);
      if (!shown && !isG) { await p.evaluate((id) => { window.PG.set(null); window.PG.start(id); }, id); await p.waitForTimeout(400); return; }
      const sel = shown ? `.gt[data-game="${id}"] .pg-btn` : '[data-gotw-play]';
      await p.$eval(sel, b => b.scrollIntoView({ block: 'center' })); await p.click(sel); await p.waitForTimeout(400); };
    const who = async () => { if (await p.$('#play-app .st-who')) { await p.fill('#play-app input[name=nick]', 'Grace QC ' + Math.random().toString(36).slice(2, 6)); await p.selectOption('#play-app select[name=branch]', { index: 1 }); await p.click('#play-app .st-who button[type=submit]'); await p.waitForTimeout(500); } };
    const cards = async (n) => { const r = await p.evaluate(() => { const c = document.querySelector('#play-app .st-card'); if (!c) return null; const s = document.getElementById('play-app').getBoundingClientRect(); const r = c.getBoundingClientRect(); return { w: r.width, l: r.left, right: s.width - r.right }; }); return r; };

    // Bible Connections solo
    await play('connect'); await shot('connect-choose'); await (async () => { await p.click('#play-app [data-m=solo]'); await p.waitForTimeout(150); const s2 = await p.$('#play-app [data-s=solo]'); if (s2) await s2.click(); })(); await p.waitForTimeout(300); await who(); await p.waitForSelector('#play-app .cn-grid', { timeout: 8000 });
    await shot('connect-1');
    let s = await S();
    for (let gi = 0; gi < 4; gi++) {
      s = await S(); const words = s.P[gi][1];
      for (const w of words) await p.click(`#play-app .cn-w[data-w="${w}"]`);
      await p.click('#play-app .cn-go'); await p.waitForTimeout(250);
      if (gi === 1) await shot('connect-2');
    }
    await p.waitForSelector('#play-app .gx-res', { timeout: 5000 }); await shot('connect-result');
    s = await S(); ok('connect result 4/4', s.found.length === 4 && s.pts === 800, s.pts);
    ok('connect stage fits', (await stageOver()).length === 0, (await stageOver()).join(','));
    await close();

    // Word Connect solo (3 wheels) by keyboard
    await play('wheel'); await (async () => { await p.click('#play-app [data-m=solo]'); await p.waitForTimeout(150); const s2 = await p.$('#play-app [data-s=solo]'); if (s2) await s2.click(); })(); await p.waitForSelector('#play-app .wh-wheel', { timeout: 8000 }); await shot('wheel-1');
    for (let w = 0; w < 3; w++) {
      s = await S();
      for (const word of s.P.t) { await p.keyboard.type(word.toLowerCase()); await p.keyboard.press('Enter'); await p.waitForTimeout(120); }
      await p.waitForTimeout(900);
    }
    await p.waitForSelector('#play-app .gx-res', { timeout: 5000 }); s = await S(); ok('wheel all words', s.foundT === s.totalT, s.foundT + '/' + s.totalT); await shot('wheel-result'); await close();
    // swipe test on one wheel (practice via team-free path): open wheel solo again shows today's (already played isn't locked for wheel) -> just test drag on first word
    await play('wheel'); await (async () => { await p.click('#play-app [data-m=solo]'); await p.waitForTimeout(150); const s2 = await p.$('#play-app [data-s=solo]'); if (s2) await s2.click(); })(); await p.waitForSelector('#play-app .wh-wheel');
    s = await S(); const target = s.P.t[0]; const used = [];
    const pts = [];
    for (const L of target) { const i = s.letters.findIndex((x, k) => x === L && !used.includes(k)); used.push(i); const bb = await p.$eval(`#play-app .wh-l[data-i="${i}"]`, e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); pts.push(bb); }
    await p.mouse.move(pts[0][0], pts[0][1]); await p.mouse.down(); for (const q of pts.slice(1)) await p.mouse.move(q[0], q[1], { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(300);
    s = await S(); ok('wheel swipe finds word', s.found.indexOf(target) >= 0, target); await close();

    // Daily Verse removed for good (Dawn, Dec 8 2026): no tile, and an old link opens no game
    ok('no Daily Verse tile', await p.$$eval('.gt[data-game="dverse"]', t => t.length) === 0);
    await p.evaluate(() => window.PG.start('dverse')); await p.waitForTimeout(500); ok('Daily Verse link opens no game', !(await p.$('#play-app .dv-form')));

    // Who Am I? solo: get first after 1 clue, second after a wrong guess, rest straight
    await play('whoami'); ok('whoami: Solo / Team first', !!(await p.$('#play-app [data-m=solo]')) && !!(await p.$('#play-app [data-m=team]'))); await p.evaluate(() => localStorage.setItem('mfm-levels', JSON.stringify({ v: 1, g: { whoami: { u: 6, s: {}, f: {}, m: 0 } }, xp: 0, d: {}, td: {} }))); await (async () => { const d = await p.$('#play-app [data-m=lvl]'); if (d) { await d.click(); return; } await p.click('#play-app [data-m=solo]'); await p.waitForTimeout(150); const s2 = await p.$('#play-app [data-s=lvl]'); if (s2) await s2.click(); })(); await p.waitForSelector('#play-app .lv-go'); await p.click('#play-app .lv-go'); await p.waitForSelector('#play-app .wa-opts', { timeout: 8000 }); await shot('whoami-1');
    for (let i = 0, N = (await S()).n; i < N; i++) {
      s = await S();
      if (i === 1) { const wrong = s.opts.find(o => o !== s.p.n); await p.click(`#play-app .wa-o[data-o="${wrong}"]`); await p.waitForTimeout(200); }
      await p.click(`#play-app .wa-o[data-o="${(await S()).p.n}"]`); await p.waitForTimeout(200); if (i === 0) await shot('whoami-2');
      await p.click('#play-app .wa-next'); await p.waitForTimeout(250);
    }
    await p.waitForSelector('#play-app .lv-res'); s = await S(); ok('whoami level: all right', s.right === s.n && s.pts > 0, s.right + '/' + s.n + ' ' + s.pts); await shot('whoami-result'); await close();

    // Verse Builder solo: one mistake on verse 1
    await play('build'); await p.evaluate(() => localStorage.setItem('mfm-levels', JSON.stringify({ v: 1, g: { build: { u: 1, s: {}, f: {}, m: 0 } }, xp: 0, d: {}, td: {} }))); await (async () => { const d = await p.$('#play-app [data-m=lvl]'); if (d) { await d.click(); return; } await p.click('#play-app [data-m=solo]'); await p.waitForTimeout(150); const s2 = await p.$('#play-app [data-s=lvl]'); if (s2) await s2.click(); })(); await p.waitForSelector('#play-app .lv-go'); await p.click('#play-app .lv-go'); await p.waitForSelector('#play-app .vb-pool', { timeout: 8000 }); await shot('build-1');
    for (let i = 0, N = (await S()).n; i < N; i++) {
      s = await S(); const n = s.v[1].length;
      if (i === 0) { await p.click(`#play-app .vb-p[data-k="${n - 1}"]`); await p.waitForTimeout(100); }
      for (let k = 0; k < n; k++) { await p.click(`#play-app .vb-p[data-k="${k}"]`); await p.waitForTimeout(40); if (i === 0 && k === 1) await shot('build-2'); }
      await p.click('#play-app .vb-next'); await p.waitForTimeout(200);
    }
    await p.waitForSelector('#play-app .lv-res'); s = await S(); ok('build level: one mistake', s.miss === 1, s.pts); await shot('build-result'); await close();

    // Noah's Pairs solo easy, perfect
    await play('pairs'); await shot('pairs-choose'); await p.evaluate(() => localStorage.setItem('mfm-levels', JSON.stringify({ v: 1, g: { pairs: { u: 1, s: {}, f: {}, m: 0 } }, xp: 0, d: {}, td: {} }))); await (async () => { const d = await p.$('#play-app [data-m=lvl]'); if (d) { await d.click(); return; } await p.click('#play-app [data-m=solo]'); await p.waitForTimeout(150); const s2 = await p.$('#play-app [data-s=lvl]'); if (s2) await s2.click(); })(); await p.waitForSelector('#play-app .lv-go'); await p.click('#play-app .lv-go'); await p.waitForSelector('#play-app .pr-grid', { timeout: 8000 }); await shot('pairs-1');
    s = await S(); const byName = {}; s.cards.forEach((c, i) => (byName[c.a[1]] = byName[c.a[1]] || []).push(i));
    let first = true;
    for (const nm of Object.keys(byName)) { await p.click(`#play-app .pr-c[data-i="${byName[nm][0]}"]`); await p.waitForTimeout(80); await p.click(`#play-app .pr-c[data-i="${byName[nm][1]}"]`); await p.waitForTimeout(150); if (first) { await shot('pairs-2'); first = false; } }
    await p.waitForSelector('#play-app .lv-res', { timeout: 5000 }); s = await S(); ok('pairs 600', s.pts === 600 && s.moves === 6, s.pts + ' ' + s.moves); await shot('pairs-result'); await close();

    // Imposter: 3 players
    await play('imposter'); await p.waitForSelector('#play-app .imp'); await p.click('#play-app .gx-step button[data-d="-1"]'); await shot('imposter-setup');
    await p.click('#play-app .imp button[type=submit]'); await p.waitForSelector('#play-app .imp-see', { timeout: 8000 });
    let seenImp = 0, seenWord = 0;
    for (let i = 0; i < 3; i++) { await p.click('#play-app .imp-see'); await p.waitForTimeout(150); if (await p.$('#play-app .imp-card.is-imp')) { seenImp++; if (i < 3) await shot('imposter-imp'); } else { seenWord++; await shot('imposter-word'); } await p.click('#play-app .imp-hide'); await p.waitForTimeout(150); }
    ok('imposter one imposter', seenImp === 1 && seenWord === 2, seenImp + '/' + seenWord);
    await shot('imposter-talk'); await p.click('#play-app .imp-rev'); await p.waitForTimeout(200); await shot('imposter-end'); await close();

    // Team play: Connections, 2 teams x 1 turn
    await play('connect'); await p.click('#play-app [data-m=team]'); await p.waitForSelector('#play-app .st-team'); await shot('team-setup');
    await p.click('#play-app input[name=per][value="1"]', { force: true }); await p.click('#play-app .st-team button[type=submit]');
    for (let t = 0; t < 2; t++) {
      await p.waitForSelector('#play-app .tm-pass'); if (t === 0) await shot('team-pass'); await p.click('#play-app .tm-pass .pg-btn');
      await p.waitForSelector('#play-app .cn-grid', { timeout: 8000 }); if (t === 0) await shot('team-connect');
      for (let gi = 0; gi < (t === 0 ? 4 : 2); gi++) { s = await S(); for (const w of s.P[gi][1]) await p.click(`#play-app .cn-w[data-w="${w}"]`); await p.click('#play-app .cn-go'); await p.waitForTimeout(150); }
      if (t === 1) { for (let m = 0; m < 4; m++) { s = await S(); const left = s.words.filter(x => s.found.indexOf(x.g) < 0); const pick = [left[m % left.length], ...left.filter(x => x.g !== left[m % left.length].g).slice(m % 2, (m % 2) + 3)]; const cl = await p.$('#play-app .cn-clear:not([disabled])'); if (cl) await cl.click(); for (const x of pick) await p.click(`#play-app .cn-w[data-w="${x.w}"]`); await p.click('#play-app .cn-go'); await p.waitForTimeout(150); if (!(await p.$('#play-app .cn-go'))) break; } }
      await p.waitForSelector('#play-app .gx-between', { timeout: 6000 }); if (t === 0) await shot('team-between'); await p.click('#play-app .gx-between .pg-btn');
    }
    await p.waitForSelector('#play-app .tm-res', { timeout: 5000 }); await shot('team-result');
    const win = await p.$eval('#play-app .tm-res .st-rank', e => e.textContent); ok('team result', /wins/.test(win), win); await close();

    // Quiz (Dawn, Dec 9 2026): Quiz Climb (Quick 10 renamed, 30 levels) and the 60-second Blitz (15 levels); Easy / Normal / Challenge are the thirds of each path, no Kids
    await play('bquiz'); await shot('bquiz-hub');
    const ways = await p.$$eval('#play-app .gx-mode', b => b.map(x => x.querySelector('b').textContent));
    ok('bquiz: Solo / Team battle first (Dawn, Dec 9)', ways.join('|') === 'Solo|Team battle', ways.join('|'));
    await p.click('#play-app [data-m=solo]'); await p.waitForTimeout(200); await shot('bquiz-solo');
    const ways2 = await p.$$eval('#play-app .gx-mode', b => b.map(x => x.querySelector('b').textContent));
    ok('bquiz: Solo shows Quiz Climb and Blitz', ways2.join('|') === 'Quiz Climb|60-second Blitz', ways2.join('|'));
    ok('bquiz: no Kids, no Quick 10', !/kid|quick 10/i.test(await p.$eval('#play-app', e => e.innerText)));
    await p.click('#play-app [data-s=climb]'); await p.waitForSelector('#play-app .lv-go');
    ok('bquiz: everyone starts at Level 1, no difficulty sections (Dawn, Dec 9)', !(await p.$('#play-app [data-band]')) && !/easy|normal|challenge/i.test(await p.$eval('#play-app', e => e.innerText))); await shot('bquiz-path');
    await p.click('#play-app .lv-go'); await p.waitForSelector('#play-app .st-question', { timeout: 8000 });
    ok('bquiz Quiz Climb opens at Level 1', /Climb Level 1/.test(await p.$eval('#play-app .st-name', e => e.textContent))); await shot('bquiz-climb'); await close();
    await play('bquiz'); await (async () => { const d = await p.$('#play-app [data-m=blitz]'); if (d) { await d.click(); return; } await p.click('#play-app [data-m=solo]'); await p.waitForTimeout(150); const s2 = await p.$('#play-app [data-s=blitz]'); if (s2) await s2.click(); })(); await p.waitForSelector('#play-app .lv-go'); await p.click('#play-app .lv-go'); await p.waitForSelector('#play-app .bz-btns', { timeout: 8000 });
    ok('bquiz Blitz opens at Level 1', /Blitz Level 1\b/.test(await p.$eval('#play-app .st-name', e => e.textContent))); await close();
    // Word of the Day was removed on Dec 2 2026: its tile must be gone
    ok('word of the day removed', !(await p.$('.gt[data-game="word"]')));

    // Charades (desktop only: waits for a 45 s turn)
    if (tag === 'd') {
      await play('charades'); await p.waitForSelector('#play-app .st-team'); await p.click('#play-app input[name=per][value="1"]', { force: true }); await p.click('#play-app input[name=secs][value="45"]', { force: true }); await shot('charades-setup');
      await p.click('#play-app .st-team button[type=submit]'); await p.waitForSelector('#play-app .tm-pass'); await p.click('#play-app .tm-pass .pg-btn');
      await p.waitForSelector('#play-app .ch-got', { timeout: 6000 }); await shot('charades-play');
      for (let i = 0; i < 3; i++) { await p.click('#play-app .ch-got'); await p.waitForTimeout(150); } await p.click('#play-app .ch-pass');
      await p.waitForSelector('#play-app .gx-between', { timeout: 50000 }); await shot('charades-between');
      const g = await p.$eval('#play-app .gx-between .st-h', e => e.textContent); ok('charades 3 got', /^3/.test(g), g); await close();
    }
    // local leaderboard shows only the game of the week
    const rows = await p.$$eval('#pg-boardview .lv4-card, #pg-boardview .lv4-mini', a => a.length); ok('board renders', rows >= 1, rows);
    await p.$eval('#leaderboard', e => e.scrollIntoView()); await p.waitForTimeout(300); await shot('board');
    ok('no JS errors', errs.length === 0, errs.slice(0, 3).join(' | '));
    await ctx.close();
  }
  await b.close();
  const bad = res.filter(r => !r.ok);
  res.forEach(r => console.log((r.ok ? 'PASS ' : 'FAIL ') + r.tag + ' ' + r.name + (r.extra !== '' ? ' — ' + r.extra : '')));
  console.log(`${res.length - bad.length}/${res.length} passed`);
})();
