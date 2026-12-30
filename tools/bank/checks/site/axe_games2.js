// Accessibility (WCAG 2 A/AA) on the newer games' screens: level picker, a puzzle, and the answer screen (Dawn, Nov 28 2026)
const { chromium } = require('playwright'); const fs = require('fs');
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js', { paths: [__dirname, process.env.NODE_PATH || ''] }), 'utf8');
const BASE = process.env.BASE || 'http://localhost:8095/play.html';
(async () => {
  const b = await chromium.launch(); let bad = 0;
  for (const [w, h, mob] of [[1440, 900, false], [390, 844, true]]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: mob }); await c.clock.install({ time: new Date(process.env.AT || '2026-12-29T16:00:00Z') });   /* AT=2027-01-05T16:00:00Z also checks More or Less, AT=2027-01-12T16:00:00Z also Who Said It?, AT=2027-01-19T16:00:00Z also Sort It */
    const p = await c.newPage(); await p.goto(BASE, { waitUntil: 'networkidle' }); await p.waitForTimeout(800); await p.addScriptTag({ content: AXE });
    const run = async (tag) => { const r = await p.evaluate(async () => (await axe.run(document.getElementById('play-app'), { runOnly: ['wcag2a', 'wcag2aa'] })).violations.map((v) => v.id + ' x' + v.nodes.length + ' ' + v.nodes[0].target.join(' '))); if (r.length) bad++; console.log(w, tag, r.length ? r.join(' | ') : 'clean'); };
    for (const id of ['cross', 'tline', 'emoji', 'escape'].concat(new Date(process.env.AT || 0) >= new Date('2027-01-04T15:00:00Z') ? ['more'] : []).concat(new Date(process.env.AT || 0) >= new Date('2027-01-11T15:00:00Z') ? ['said'] : []).concat(new Date(process.env.AT || 0) >= new Date('2027-01-18T15:00:00Z') ? ['sort'] : [])) {
      await p.evaluate((id) => { window.PG.set(null); window.PG.start(id); }, id); await p.waitForTimeout(400);
      const hb = await p.$('#play-app .gx-howok'); if (hb) await hb.click();
      /* since Dec 9 2026 solo play is the level path (no Easy/Normal/Challenge pick); the crossword and the escape room keep their daily/weekly puzzle */
      const DAILY = { cross: 1, escape: 1 }[id];
      await (async () => { const d = await p.$('#play-app [data-m=lvl]'); if (d && !DAILY) { await d.click(); return; } await p.click('#play-app [data-m=solo]'); await p.waitForTimeout(150); const s2 = await p.$(DAILY ? '#play-app [data-s=solo]' : '#play-app [data-s=lvl]'); if (s2) await s2.click(); })(); await p.waitForTimeout(300);
      if (await p.$('#play-app .st-who')) { await p.fill('#play-app input[name=nick]', 'Grace QC ' + Math.random().toString(36).slice(2, 6)); await p.selectOption('#play-app select[name=branch]', { index: 1 }); await p.click('#play-app .st-who button[type=submit]'); await p.waitForTimeout(400); }
      await run(id + ' levels');
      const go = await p.$('#play-app .lv-go'), lvn = await p.$('#play-app [data-lv=n]'); if (go) await go.click(); else if (lvn) await lvn.click(); await p.waitForTimeout(700);
      if (await p.$('#play-app .st-who')) { await p.fill('#play-app input[name=nick]', 'Grace QC ' + Math.random().toString(36).slice(2, 6)); await p.selectOption('#play-app select[name=branch]', { index: 1 }); await p.click('#play-app .st-who button[type=submit]'); await p.waitForTimeout(400); }
      const hb2 = await p.$('#play-app .gx-howok'); if (hb2) await hb2.click();
      if (id === 'escape') { await run(id + ' room'); await p.click('#play-app .es-go'); await p.waitForTimeout(300); }
      await run(id + ' play');
      if (id === 'more') { await p.evaluate(() => { const S = window.PG.get(); document.querySelector('.ml-c[data-k="' + S.ans + '"]').click(); }); await p.waitForTimeout(400); await run(id + ' answer'); }
      if (id === 'said' || id === 'sort') { await p.evaluate(() => { const S = window.PG.get(); document.querySelector('.ws-o[data-k="' + S.ans + '"]').click(); }); await p.waitForTimeout(400); await run(id + ' answer'); }
      await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    }
    await c.close();
  }
  await b.close(); console.log(bad ? bad + ' screens with issues' : 'ALL CLEAN'); process.exit(bad ? 1 : 0);
})();
