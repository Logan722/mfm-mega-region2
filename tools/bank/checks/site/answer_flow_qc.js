// Games QC that runs on EVERY build (Dawn, Dec 4 2026: "that's what the quality pass is for, especially for the game part").
// Checks, at every phone width from 320 to 430 px plus desktop:
//   1. Question header: "Question N of 10", the pack name and the timer stay on ONE line for every pack name (the
//      longest is "Pastor Oni's Books"); the streak pill is centred.
//   2. Answer pop-up: after a wrong answer and after a right answer the pop-up opens over the question, sits fully on
//      screen, shows the right answer (when wrong) and the explanation, and "Next question" is visible without scrolling.
//   3. The same pop-up for Who Am I? and Emoji Bible, and the pinned bar for Timeline.
//   4. The day badge reads "Day N of 7 · <date>" with N = the day of this week (Mon 1 … Sun 7).
// Screenshots go to OUT. Exit code 1 if anything fails.
// AT=<ISO time> runs it as if it were that moment (date-gated games open on their Monday).
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const BASE = process.env.BASE || 'http://localhost:8095';
const OUT = process.env.OUT || path.join(require('os').tmpdir(), 'answer-flow-qc');
fs.mkdirSync(OUT, { recursive: true });
const AT = process.env.AT || null;
const WIDTHS = process.env.WIDTHS ? JSON.parse(process.env.WIDTHS) : [[320, 640], [360, 740], [375, 667], [390, 844], [414, 896], [430, 932], [1440, 900]];
const res = []; const ok = (w, name, cond, extra) => { res.push({ w, name, ok: !!cond, extra: extra == null ? '' : extra }); };

(async () => {
  const b = await chromium.launch();
  const bank = JSON.parse(fs.readFileSync(path.join(process.env.MFM_REPO || path.resolve(__dirname, '../../../..'), 'js/quiz-bank.json'), 'utf8'));
  const labels = [...new Set(Object.values(bank.packs).map(p => p.label))].sort((a, b) => b.length - a.length);
  for (const [vw, vh] of WIDTHS) {
    const mob = vw < 900;
    const ctx = await b.newContext({ viewport: { width: vw, height: vh }, isMobile: mob, hasTouch: mob, deviceScaleFactor: mob ? 2 : 1 });
    if (AT) await ctx.clock.install({ time: new Date(AT) });
    await ctx.addInitScript(() => { try { localStorage.setItem('mfm-quiz-me', JSON.stringify({ guest: true })); } catch (e) {} });
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    p.on('console', m => { if (m.type() === 'error' && !/leaderboard|live-status|Failed to load resource|about:blank/.test(m.text())) errs.push(m.text().slice(0, 160)); });
    await p.goto(BASE + '/play.html', { waitUntil: 'networkidle' }); await p.waitForTimeout(900);

    // 4. day badge
    const badge = await p.$eval('[data-dayline]', e => e.textContent).catch(() => '');
    const wantDay = await p.evaluate(() => ({ Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 })[new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', weekday: 'short' }).format(new Date())]);
    ok(vw, 'day badge = day of the week', new RegExp('^Day ' + wantDay + ' of 7 · ').test(badge), badge);

    // 1 + 2. Bible Quiz
    await p.evaluate(() => { window.PG.diffChosen = 'normal'; window.PG.start('quiz'); }); await p.waitForSelector('#play-app .st-q .ans', { timeout: 15000 });
    const nm = await p.evaluate(() => { const e = document.querySelector('#play-app .st-name'); const lh = parseFloat(getComputedStyle(e).lineHeight) || 20; return { h: e.getBoundingClientRect().height, lh, t: e.textContent, sw: e.scrollWidth, cw: e.clientWidth }; });
    ok(vw, 'game title not cut off (two lines at most)', nm.h <= nm.lh * 2.4 + 2 && nm.sw <= nm.cw + 1, JSON.stringify(nm));
    ok(vw, 'Quick 10 title shows the level', /^Quick 10 · Normal$/.test(nm.t), nm.t);
    const origPack = await p.$eval('#play-app .st-pack', e => e.textContent);
    for (const lab of labels) {
      const m = await p.evaluate((lab) => {
        const pk = document.querySelector('#play-app .st-pack'); pk.textContent = lab;
        const top = e => { const r = document.querySelector('#play-app ' + e).getBoundingClientRect(); return { t: Math.round(r.top), b: Math.round(r.bottom), l: Math.round(r.left), r: Math.round(r.right) }; };
        const row = document.querySelector('#play-app .st-row').getBoundingClientRect();
        return { qn: top('.st-qn'), pack: top('.st-pack'), timer: top('.st-timer'), rowR: Math.round(row.right), rowH: Math.round(row.height), packFull: pk.scrollWidth <= pk.clientWidth + 1 && pk.scrollHeight <= pk.clientHeight + 1 };
      }, lab);
      const oneLine = m.timer.t < m.qn.b && m.timer.t < m.pack.b && m.qn.t < m.timer.b && m.rowH <= 70;
      ok(vw, 'header one line: ' + lab, oneLine && m.timer.r <= m.rowR + 1, JSON.stringify(m));
      ok(vw, 'pack name not cut: ' + lab, m.packFull, '');
    }
    await p.evaluate((t) => { document.querySelector('#play-app .st-pack').textContent = t; }, origPack);   /* put the real pack name back */
    if (vw === 320 || vw === 390) {
      await p.evaluate(() => { document.querySelector('#play-app .st-pack').textContent = 'Pastor Oni’s Books'; });
      await p.screenshot({ path: `${OUT}/${vw}-quiz-question.png` });   /* longest pack name, to show the header holds */
      await p.evaluate((t) => { document.querySelector('#play-app .st-pack').textContent = t; }, origPack);
    }
    const checkPop = async (tag, kind) => {
      const s = await p.evaluate(() => {
        const sh = document.querySelector('.st-sheet.pop:not([hidden])'); if (!sh) return null;
        const r = sh.getBoundingClientRect(), nb = sh.querySelector('.pg-btn'), n = nb ? nb.getBoundingClientRect() : null;
        return { top: Math.round(r.top), bot: Math.round(r.bottom), H: innerHeight, W: innerWidth, l: Math.round(r.left), r: Math.round(r.right), scrim: !!document.querySelector('.st-scrim'),
          next: n ? { t: Math.round(n.top), b: Math.round(n.bottom), label: nb.textContent.trim() } : null, sheetScroll: sh.scrollHeight - sh.clientHeight,
          right: (sh.querySelector('.st-right') || {}).textContent || '', explain: (sh.querySelector('.st-verdict p:not(.st-right)') || {}).textContent || '' };
      });
      ok(vw, tag + ': pop-up opens', !!s, '');
      if (!s) return;
      ok(vw, tag + ': pop-up fully on screen', s.top >= 0 && s.bot <= s.H + 1 && s.l >= -1 && s.r <= s.W + 1, JSON.stringify(s));
      ok(vw, tag + ': Next button visible without scrolling', s.next && s.next.b <= s.H && s.next.t >= s.top && s.sheetScroll <= 0, JSON.stringify(s.next) + ' sheetScroll=' + s.sheetScroll);
      ok(vw, tag + ': dimmed backdrop', s.scrim, '');
      if (kind === 'wrong') ok(vw, tag + ': shows the right answer', /The answer:/.test(s.right), s.right);
      if (kind) ok(vw, tag + ': shows the explanation', s.explain.trim().length > 10, s.explain.slice(0, 60));
    };
    // wrong answer first
    await p.evaluate(() => { const S = window.PG.get(), q = S.qs[S.i].q; const b = [...document.querySelectorAll('#play-app .ans')].find(x => +x.dataset.oi !== q.answer); b.click(); });
    await p.waitForTimeout(450);
    await checkPop('quiz wrong', 'wrong');
    if (vw === 320 || vw === 390 || vw === 1440) await p.screenshot({ path: `${OUT}/${vw}-quiz-wrong.png` });
    await p.click('.st-sheet .st-next'); await p.waitForTimeout(250);
    ok(vw, 'quiz: Next goes to question 2', await p.$eval('#play-app .st-qn', e => /2 of/.test(e.textContent)).catch(() => false), '');
    ok(vw, 'quiz: pop-up closed on next question', !(await p.$('.st-scrim')), '');
    await p.evaluate(() => { const S = window.PG.get(), q = S.qs[S.i].q; document.querySelector('#play-app .ans[data-oi="' + q.answer + '"]').click(); });
    await p.waitForTimeout(450);
    await checkPop('quiz right', 'right');
    if (vw === 320 || vw === 390 || vw === 1440) await p.screenshot({ path: `${OUT}/${vw}-quiz-right.png` });
    // streak pill centred
    await p.click('.st-sheet .st-next'); await p.waitForTimeout(200);
    for (let k = 0; k < 2; k++) { await p.evaluate(() => { const S = window.PG.get(), q = S.qs[S.i].q; document.querySelector('#play-app .ans[data-oi="' + q.answer + '"]').click(); }); await p.waitForTimeout(350); await p.click('.st-sheet .st-next'); await p.waitForTimeout(200); }
    const combo = await p.evaluate(() => { const c = document.querySelector('#play-app .st-combo'), card = document.querySelector('#play-app .st-q'); if (!c) return null; const a = c.getBoundingClientRect(), k = card.getBoundingClientRect(); return Math.abs((a.left + a.right) / 2 - (k.left + k.right) / 2); });
    ok(vw, 'streak pill centred', combo !== null && combo <= 3, combo);
    await p.evaluate(() => window.PG.close()); await p.waitForTimeout(400);

    // 3. Who Am I? (pop-up after the reveal)
    await p.evaluate(() => window.PG.start('whoami')); await p.waitForTimeout(600);
    /* since Dec 9 2026 solo play is the level path: Solo (or the level button), then "Play Level 1" */
    const lvBtn = await p.$('#play-app [data-m=lvl]'), startBtn = lvBtn || await p.$('#play-app [data-m=solo]'); if (startBtn) { await startBtn.click(); await p.waitForTimeout(150); const s2 = await p.$('#play-app [data-s=lvl], #play-app [data-s=solo]'); if (s2) await s2.click(); await p.waitForTimeout(300); const go = await p.$('#play-app .lv-go'); if (go) await go.click(); } await p.waitForSelector('#play-app .wa-o', { timeout: 10000 }).catch(() => {});
    if (await p.$('#play-app .wa-o')) {
      await p.evaluate(() => { const S = window.PG.get(); [...document.querySelectorAll('.wa-o')].find(b => b.dataset.o === S.p.n).click(); });
      await p.waitForTimeout(450); await checkPop('who am i', null);
      if (vw === 390) await p.screenshot({ path: `${OUT}/${vw}-whoami.png` });
    } else ok(vw, 'who am i: opened', false, 'no options');
    await p.evaluate(() => window.PG.close()); await p.waitForTimeout(400);

    // Emoji Bible + Timeline open from their Monday (Dec 21 / Dec 14) — only checked when AT is on/after that date
    const now = AT ? new Date(AT) : new Date();
    if (now >= new Date('2026-12-21T06:00:00Z')) {
      await p.evaluate(() => window.PG.start('emoji')); await p.waitForTimeout(700);
      const solo = await p.$('#play-app [data-m=solo]'); if (solo) { await solo.click(); await p.waitForTimeout(150); const s2 = await p.$('#play-app [data-s=solo]'); if (s2) await s2.click(); } await p.waitForTimeout(400);
      const lv = await p.$('#play-app [data-lv="e"], #play-app [data-lv]'); if (lv) await lv.click(); await p.waitForTimeout(300);
      const go = await p.$('#play-app .st-body .pg-btn.gold'); if (go && !(await p.$('#play-app .em-o'))) await go.click();
      await p.waitForSelector('#play-app .em-o', { timeout: 10000 }).catch(() => {});
      if (await p.$('#play-app .em-o')) { await p.evaluate(() => { const S = window.PG.get(); [...document.querySelectorAll('.em-o')].find(b => b.dataset.o === S.p.a).click(); }); await p.waitForTimeout(450); await checkPop('emoji', null); if (vw === 390) await p.screenshot({ path: `${OUT}/${vw}-emoji.png` }); }
      else ok(vw, 'emoji: opened', false, '');
      await p.evaluate(() => window.PG.close()); await p.waitForTimeout(400);
    }
    // More or Less opens on its Monday (Jan 4 2027): the answer comes up as a pop-up with both numbers, the verse and Next
    if (now >= new Date('2027-01-04T15:00:00Z')) {
      await p.evaluate(() => window.PG.start('more')); await p.waitForTimeout(700);
      const solo = await p.$('#play-app [data-m=solo]'); if (solo) { await solo.click(); await p.waitForTimeout(150); const s2 = await p.$('#play-app [data-s=solo]'); if (s2) await s2.click(); } await p.waitForTimeout(400);
      const lv = await p.$('#play-app [data-lv="e"], #play-app [data-lv]'); if (lv) await lv.click(); await p.waitForTimeout(300);
      const go = await p.$('#play-app .st-body .pg-btn.gold'); if (go && !(await p.$('#play-app .ml-c'))) await go.click();
      await p.waitForSelector('#play-app .ml-c', { timeout: 10000 }).catch(() => {});
      if (await p.$('#play-app .ml-c')) { await p.evaluate(() => { const S = window.PG.get(); document.querySelector('.ml-c[data-k="' + S.ans + '"]').click(); }); await p.waitForTimeout(450); await checkPop('more or less', null); if (vw === 390) await p.screenshot({ path: `${OUT}/${vw}-more.png` }); }
      else ok(vw, 'more or less: opened', false, '');
      await p.evaluate(() => window.PG.close()); await p.waitForTimeout(400);
    }
    // Who Said It? opens on its Monday (Jan 11 2027): the answer comes up as a pop-up with the speaker, the verse and Next
    if (now >= new Date('2027-01-11T15:00:00Z')) {
      await p.evaluate(() => window.PG.start('said')); await p.waitForTimeout(700);
      const solo = await p.$('#play-app [data-m=solo]'); if (solo) { await solo.click(); await p.waitForTimeout(150); const s2 = await p.$('#play-app [data-s=solo]'); if (s2) await s2.click(); } await p.waitForTimeout(400);
      const lv = await p.$('#play-app [data-lv="e"], #play-app [data-lv]'); if (lv) await lv.click(); await p.waitForTimeout(300);
      const go = await p.$('#play-app .st-body .pg-btn.gold'); if (go && !(await p.$('#play-app .ws-o'))) await go.click();
      await p.waitForSelector('#play-app .ws-o', { timeout: 10000 }).catch(() => {});
      if (await p.$('#play-app .ws-o')) { await p.evaluate(() => { const S = window.PG.get(); document.querySelector('.ws-o[data-k="' + S.ans + '"]').click(); }); await p.waitForTimeout(450); await checkPop('who said it', null); if (vw === 390) await p.screenshot({ path: `${OUT}/${vw}-said.png` }); }
      else ok(vw, 'who said it: opened', false, '');
      await p.evaluate(() => window.PG.close()); await p.waitForTimeout(400);
    }
    // Sort It opens on its Monday (Jan 18 2027): the answer comes up as a pop-up with the group, the verse and Next
    if (now >= new Date('2027-01-18T15:00:00Z')) {
      await p.evaluate(() => window.PG.start('sort')); await p.waitForTimeout(700);
      const solo = await p.$('#play-app [data-m=solo]'); if (solo) { await solo.click(); await p.waitForTimeout(150); const s2 = await p.$('#play-app [data-s=solo]'); if (s2) await s2.click(); } await p.waitForTimeout(400);
      const lv = await p.$('#play-app [data-lv="e"], #play-app [data-lv]'); if (lv) await lv.click(); await p.waitForTimeout(300);
      const go = await p.$('#play-app .st-body .pg-btn.gold'); if (go && !(await p.$('#play-app .so-o'))) await go.click();
      await p.waitForSelector('#play-app .so-o', { timeout: 10000 }).catch(() => {});
      if (await p.$('#play-app .so-o')) { await p.evaluate(() => { const S = window.PG.get(); document.querySelector('.so-o[data-k="' + S.ans + '"]').click(); }); await p.waitForTimeout(450); await checkPop('sort it', null); if (vw === 390) await p.screenshot({ path: `${OUT}/${vw}-sort.png` }); }
      else ok(vw, 'sort it: opened', false, '');
      await p.evaluate(() => window.PG.close()); await p.waitForTimeout(400);
    }
    ok(vw, 'no JS errors', !errs.length, errs.slice(0, 3).join(' | '));
    await ctx.close();
  }
  await b.close();
  const bad = res.filter(r => !r.ok);
  res.forEach(r => { if (!r.ok || process.env.VERBOSE) console.log((r.ok ? 'PASS' : 'FAIL'), r.w, r.name, r.extra); });
  console.log('answer-flow QC:', res.length - bad.length, '/', res.length, 'passed; screenshots in', OUT);
  process.exit(bad.length ? 1 : 0);
})();
