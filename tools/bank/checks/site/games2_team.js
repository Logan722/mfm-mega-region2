// Team play (pass the phone) for Emoji Bible, Timeline, More or Less, Who Said It? and Sort It, Easy and Challenge levels (Dawn, Nov 28 2026)
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8095/play.html';
(async () => {
  const b = await chromium.launch(); const res = [];
  for (const [id, at] of [['emoji', '2026-12-22T16:00:00Z'], ['tline', '2026-12-15T16:00:00Z'], ['more', '2027-01-05T16:00:00Z'], ['said', '2027-01-12T16:00:00Z'], ['sort', '2027-01-19T16:00:00Z']]) for (const lv of ['e', 'c']) {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await c.clock.install({ time: new Date(at) });
    const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(BASE, { waitUntil: 'networkidle' }); await p.waitForTimeout(600);
    await p.evaluate((id) => { window.PG.set(null); window.PG.start(id); }, id); await p.waitForTimeout(300);
    const hb = await p.$('#play-app .gx-howok'); if (hb) await hb.click();
    await p.click('#play-app [data-m=team]'); await p.waitForTimeout(300);
    await p.check(`#play-app input[name=lv][value=${lv}]`, { force: true }); await p.check('#play-app input[name=per][value="1"]', { force: true }).catch(() => {});
    await p.click('#play-app .st-form button[type=submit]'); await p.waitForTimeout(300);
    for (let t = 0; t < 8; t++) {
      const ready = await p.$('#play-app .tm-pass .pg-btn'); if (!ready) break;
      await ready.click(); await p.waitForTimeout(500);
      const s = await p.evaluate(() => { const s = window.PG.get(); return { ph: s.phase, lv: s.lv, a: s.p && s.p.a, ans: s.ans }; });
      if (s.ph === 'em') { await p.click(`#play-app .em-o[data-o="${s.a.replace(/"/g, '\\"')}"]`); await p.waitForTimeout(200); await p.click('#play-app .em-next'); }
      else if (s.ph === 'ws') { await p.click(`#play-app .ws-o[data-k="${s.ans}"]`); await p.waitForTimeout(200); await p.click('#play-app .ws-next'); }
      else if (s.ph === 'so') { await p.click(`#play-app .so-o[data-k="${s.ans}"]`); await p.waitForTimeout(200); await p.click('#play-app .so-next'); }
      else if (s.ph === 'ml') { await p.click(`#play-app .ml-c[data-k="${s.ans}"]`); await p.waitForTimeout(200); await p.click('#play-app .ml-next'); }
      else if (s.ph === 'tl') {
        for (let g = 0; g < 20; g++) { const pos = await p.evaluate(() => window.PG.get().cards.map((x) => x.pos)); const i = pos.findIndex((v, j) => v !== j); if (i < 0) break; await p.click(`#play-app .tl-c[data-i="${i}"]`); await p.click(`#play-app .tl-c[data-i="${pos.indexOf(i)}"]`); }
        await p.click('#play-app .tl-check'); await p.waitForTimeout(200); await p.click('#play-app .tl-next');
      }
      res.push([`${id} ${lv} turn ${t + 1} level`, s.lv === lv]);
      await p.waitForTimeout(300);
      const nx = await p.$('#play-app .gx-between .pg-btn'); if (nx) { await nx.click(); await p.waitForTimeout(300); }
    }
    const won = await p.evaluate(() => (document.querySelector('#play-app .st-rank') || {}).textContent || '');
    res.push([`${id} ${lv}: team result`, /wins|tie/i.test(won), won]); res.push([`${id} ${lv}: no JS errors`, !errs.length, errs.join(' | ')]);
    await c.close();
  }
  await b.close();
  res.forEach((r) => console.log((r[1] ? 'PASS ' : 'FAIL ') + r[0] + (r[2] ? ' — ' + r[2] : '')));
  console.log(`${res.filter((r) => r[1]).length}/${res.length} passed`);
})();
