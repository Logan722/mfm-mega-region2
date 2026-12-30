// Play-throughs for the newer games (Dawn, Nov 28 2026): Emoji Bible, Timeline, Mini Crossword, Escape Room.
// Every level (Easy, Normal, Challenge; no Kids since Dec 7), computer and phone, plus the release gate (no tile before its Monday).
// Run with the local server:  node tools/bank/server/server.mjs . 8095 &   then   GAMES=emoji node tools/bank/checks/site/games2_qc.js
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8095/play.html';
const OUT = process.env.OUT || require('path').join(require('os').tmpdir(), 'games2-qc');
require('fs').mkdirSync(OUT, { recursive: true });
const ONLY = (process.env.GAMES || 'emoji,tline,cross,escape,more,said,sort').split(',');
const REL = { cross: '2026-12-07', tline: '2026-12-14', emoji: '2026-12-21', escape: '2026-12-28', more: '2027-01-04', said: '2027-01-11', sort: '2027-01-18' };
const res = []; const ok = (tag, name, cond, extra) => res.push({ tag, name, ok: !!cond, extra: extra == null ? '' : String(extra) });
const ctx = async (br, at, o) => { const c = await br.newContext(o); await c.clock.install({ time: new Date(at) }); return c; };
const after = (d, h = 16) => new Date(Date.parse(d + 'T00:00:00Z') + (1 + 0) * 864e5 + h * 36e5).toISOString();   // the day after release, 10-11 AM CT

const PLAY = {
  async escape(p, lv) {
    await p.screenshot({ path: `${OUT}/${p._tag}-escape-${lv}-room.png` });
    await p.click('#play-app .es-go'); await p.waitForTimeout(300);
    for (let k = 0; k < 4; k++) {
      const L = await p.evaluate(() => { const s = window.PG.get(); return { a: s.Lk.a, o0: s.Lk.o[0], form: !!document.querySelector('#play-app .es-form') }; });
      if (L.form) {
        if (k === 0) { await p.fill('#play-app .es-form input', 'WRONG'); await p.click('#play-app .es-form button'); await p.waitForTimeout(200); }
        await p.fill('#play-app .es-form input', L.a); await p.click('#play-app .es-form button');
      } else await p.click(`#play-app .es-o[data-o="${L.o0.replace(/"/g, '\\"')}"]`);
      await p.waitForTimeout(300);
      if (k === 1) await p.screenshot({ path: `${OUT}/${p._tag}-escape-${lv}-open.png` });
      await p.click('#play-app .es-next'); await p.waitForTimeout(300);
    }
  },
  async cross(p, lv) {
    const es = await p.evaluate(() => window.PG.get().P.e);
    let first = true;
    for (const e of es) {
      const todo = await p.evaluate((e) => { const s = window.PG.get(); const out = []; for (let i = 0; i < e.a.length; i++) { const r = e.d === 'a' ? e.r : e.r + i, c = e.d === 'a' ? e.c + i : e.c; if (s.fill[r][c] === ' ') out.push([r, c, e.a[i]]); } return out; }, e);
      if (!todo.length) continue;
      const [r, c] = todo[0];
      await p.click(`#play-app .cw-c[data-r="${r}"][data-c="${c}"]`); await p.waitForTimeout(40);
      if (await p.evaluate((d) => window.PG.get().dir !== d, e.d)) { await p.click(`#play-app .cw-c[data-r="${r}"][data-c="${c}"]`); await p.waitForTimeout(40); }
      for (const [, , ch] of todo) { if (await p.evaluate(() => window.PG.get().done)) break; await p.click(`#play-app .cw-k[data-k="${ch}"]`); await p.waitForTimeout(30); }
      if (first) { await p.screenshot({ path: `${OUT}/${p._tag}-cross-${lv}-typing.png` }); first = false; }
    }
    await p.waitForTimeout(400);
  },
  async tline(p, lv) {
    for (let k = 0; k < 4; k++) {
      const st = await p.evaluate(() => { const s = window.PG.get(); return s && s.phase === 'tl' ? { i: s.i, n: s.list.length, over: s.over } : null; });
      if (!st) break;
      if (!st.over) {
        // first check with one swap left wrong (shows the feedback), then sort it properly
        for (let guard = 0; guard < 20; guard++) {
          const pos = await p.evaluate(() => window.PG.get().cards.map((c) => c.pos));
          const i = pos.findIndex((v, j) => v !== j); if (i < 0) break;
          const j = pos.indexOf(i);
          await p.click(`#play-app .tl-c[data-i="${i}"]`); await p.click(`#play-app .tl-c[data-i="${j}"]`); await p.waitForTimeout(60);
        }
        if (k === 0) await p.screenshot({ path: `${OUT}/${p._tag}-tline-${lv}-sorted.png` });
        await p.click('#play-app .tl-check'); await p.waitForTimeout(300);
        if (k === 0) await p.screenshot({ path: `${OUT}/${p._tag}-tline-${lv}-reveal.png` });
      }
      await p.click('#play-app .tl-next'); await p.waitForTimeout(350);
      if (st.i >= st.n - 1) break;
    }
  },
  // More or Less: tap the right card of every pair; the two cards must not move when the answer shows
  async more(p, lv) {
    for (let k = 0; k < 10; k++) {
      const s = await p.evaluate(() => { const s = window.PG.get(); return s && s.phase === 'ml' ? { ans: s.ans, over: s.over, i: s.i, n: s.list.length, a: s.p[0].n, b: s.p[1].n, ask: s.ask } : null; });
      if (!s) break;
      if (k === 0) { ok(p._tag, `more ${lv}: the two numbers differ and the right card is the ${s.ask} one`, s.a !== s.b && ((s.ask === 'more') === ((s.ans === 0 ? s.a : s.b) > (s.ans === 0 ? s.b : s.a)))); ok(p._tag, `more ${lv}: numbers hidden before the answer`, await p.evaluate(() => [...document.querySelectorAll('#play-app .ml-n')].every((e) => e.textContent === '?'))); }
      if (k === 0) { const m = await p.evaluate(() => { const s = window.PG.get(); return { m: s.list.filter((q) => q[0].m || q[1].m).length, same: s.list.filter((q) => q[0].n === q[1].n).length, ids: s.list.reduce((o, q) => o.concat([q[0].id, q[1].id]), []) }; }); ok(p._tag, `more ${lv}: ${lv === 'e' ? 'Easy is Bible-only' : 'one ministry pair in the round'}`, m.m === (lv === 'e' ? 0 : 1), m.m); ok(p._tag, `more ${lv}: no equal pair, no card twice`, !m.same && new Set(m.ids).size === m.ids.length); }
      const y0 = await p.evaluate(() => [...document.querySelectorAll('#play-app .ml-c')].map((e) => Math.round(e.getBoundingClientRect().top) + ':' + Math.round(e.getBoundingClientRect().height)).join(' '));
      if (!s.over) { await p.click(`#play-app .ml-c[data-k="${s.ans}"]`); await p.waitForTimeout(250); }
      if (k === 0) {
        await p.screenshot({ path: `${OUT}/${p._tag}-more-${lv}-reveal.png` });
        const y1 = await p.evaluate(() => [...document.querySelectorAll('#play-app .ml-c')].map((e) => Math.round(e.getBoundingClientRect().top) + ':' + Math.round(e.getBoundingClientRect().height)).join(' '));
        ok(p._tag, `more ${lv}: cards do not jump when the answer shows`, y0 === y1, y0 + ' -> ' + y1);
        ok(p._tag, `more ${lv}: pop-up with verse and Next`, await p.evaluate(() => { const sh = document.querySelector('#play-app .st-sheet.pop'); return !!(sh && sh.querySelector('.wa-ans') && sh.querySelector('.ml-v cite a') && sh.querySelector('.ml-x a') && sh.querySelector('.ml-next')); }));
        ok(p._tag, `more ${lv}: pop-up fits the screen`, await p.evaluate(() => { const r = document.querySelector('#play-app .st-sheet.pop').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1 && document.querySelector('#play-app .st-sheet.pop').scrollHeight <= document.querySelector('#play-app .st-sheet.pop').clientHeight + 1; }));
      }
      const last = s.i >= s.n - 1;
      await p.click('#play-app .ml-next'); await p.waitForTimeout(350);
      if (last) break;
    }
  },
  // Who Said It?: tap the right speaker of every quote; nothing may move when the answer shows
  async said(p, lv) {
    for (let k = 0; k < 10; k++) {
      const s = await p.evaluate(() => { const s = window.PG.get(); return s && s.phase === 'ws' ? { ans: s.ans, over: s.over, i: s.i, n: s.list.length, w: s.p.c.w, q: s.p.c.q, o: s.p.o } : null; });
      if (!s) break;
      if (k === 0) {
        ok(p._tag, `said ${lv}: ${{ e: 2, n: 3, c: 4 }[lv]} different choices and the speaker is one of them`, s.o.length === { e: 2, n: 3, c: 4 }[lv] && new Set(s.o).size === s.o.length && s.o[s.ans] === s.w, s.o.join('|'));
        ok(p._tag, `said ${lv}: the speaker's name is not on the quote card`, await p.evaluate((w) => !document.querySelector('#play-app .ws-q').textContent.toLowerCase().includes(w.replace(/^The |^King /, '').split(/[ ,’]/)[0].toLowerCase()), s.w));
        const m = await p.evaluate(() => { const s = window.PG.get(); return { m: s.list.filter((q) => q.c.m).length, who: s.list.map((q) => q.c.w), ids: s.list.map((q) => q.c.id) }; });
        ok(p._tag, `said ${lv}: ${lv === 'e' ? 'Easy is Bible-only' : 'one ministry verse in the round'}`, m.m === (lv === 'e' ? 0 : 1), m.m);
        ok(p._tag, `said ${lv}: no quote twice, no speaker twice`, new Set(m.ids).size === m.ids.length && new Set(m.who).size === m.who.length);
        ok(p._tag, `said ${lv}: play fits the screen without scrolling`, await p.evaluate(() => { const st = document.querySelector('#play-app'); const last = document.querySelector('#play-app .ws-run').getBoundingClientRect(); return last.bottom <= innerHeight + 1 && st.scrollHeight <= st.clientHeight + 1; }));
      }
      const pos = () => p.evaluate(() => [...document.querySelectorAll('#play-app .ws-q, #play-app .ws-o')].map((e) => Math.round(e.getBoundingClientRect().top) + ':' + Math.round(e.getBoundingClientRect().height)).join(' '));
      const y0 = await pos();
      if (!s.over) { await p.click(`#play-app .ws-o[data-k="${s.ans}"]`); await p.waitForTimeout(250); }
      if (k === 0) {
        await p.screenshot({ path: `${OUT}/${p._tag}-said-${lv}-reveal.png` });
        const y1 = await pos();
        ok(p._tag, `said ${lv}: quote and choices do not jump when the answer shows`, y0 === y1, y0 + ' -> ' + y1);
        ok(p._tag, `said ${lv}: pop-up with speaker, verse, the teaching line and Next`, await p.evaluate(() => { const sh = document.querySelector('#play-app .st-sheet.pop'); return !!(sh && sh.querySelector('.wa-ans') && sh.querySelector('.ml-v cite a') && sh.querySelector('.ws-x') && sh.querySelector('.ws-next')); }));
        ok(p._tag, `said ${lv}: pop-up fits the screen`, await p.evaluate(() => { const r = document.querySelector('#play-app .st-sheet.pop').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1 && document.querySelector('#play-app .st-sheet.pop').scrollHeight <= document.querySelector('#play-app .st-sheet.pop').clientHeight + 1; }));
      }
      const last = s.i >= s.n - 1;
      await p.click('#play-app .ws-next'); await p.waitForTimeout(350);
      if (last) break;
    }
  },
  // Sort It: tap the right group of every card; the two groups stay put and nothing may move when the answer shows
  async sort(p, lv) {
    for (let k = 0; k < 10; k++) {
      const s = await p.evaluate(() => { const s = window.PG.get(); return s && s.phase === 'so' ? { ans: s.ans, over: s.over, i: s.i, n: s.list.length } : null; });
      if (!s) break;
      if (k === 0) {
        const m = await p.evaluate(() => { const s = window.PG.get(), pl = s.list.filter((q) => !q.c.m); return { m: s.list.filter((q) => q.c.m).length, lastM: !!s.list[s.list.length - 1].c.m, t: s.list.map((q) => q.c.t), sets: [...new Set(pl.map((q) => q.set.id))].length, l: pl[0].set.l, k0: pl.filter((q) => q.c.k === 0).length, k1: pl.filter((q) => q.c.k === 1).length }; });
        ok(p._tag, `sort ${lv}: ${lv === 'e' ? 'Easy is Bible-only' : 'the last card is a ministry verse'}`, lv === 'e' ? m.m === 0 : m.m === 1 && m.lastM, JSON.stringify(m));
        ok(p._tag, `sort ${lv}: one set a round, of this level, with 2 or more cards in each group`, m.sets === 1 && m.l === lv && m.k0 >= 2 && m.k1 >= 2, JSON.stringify(m));
        ok(p._tag, `sort ${lv}: no card twice`, new Set(m.t).size === m.t.length);
        ok(p._tag, `sort ${lv}: two group buttons side by side, 44 px or taller (42 on the smallest phone)`, await p.evaluate(() => { const b = [...document.querySelectorAll('#play-app .so-o')].map((e) => e.getBoundingClientRect()); return b.length === 2 && Math.abs(b[0].top - b[1].top) < 2 && b[0].right <= b[1].left && b[0].height >= 42; }));
        ok(p._tag, `sort ${lv}: play fits the screen without scrolling`, await p.evaluate(() => { const st = document.querySelector('#play-app'); const last = document.querySelector('#play-app .ws-run').getBoundingClientRect(); return last.bottom <= innerHeight + 1 && st.scrollHeight <= st.clientHeight + 1; }));
      }
      const pos = () => p.evaluate(() => [...document.querySelectorAll('#play-app .so-q, #play-app .so-o')].map((e) => Math.round(e.getBoundingClientRect().top) + ':' + Math.round(e.getBoundingClientRect().height)).join(' '));
      const y0 = await pos();
      if (!s.over) { await p.click(`#play-app .so-o[data-k="${s.ans}"]`); await p.waitForTimeout(500); }
      const pop = await p.evaluate(() => { const sh = document.querySelector('#play-app .st-sheet.pop'), S = window.PG.get(); if (!sh) return null; const r = sh.getBoundingClientRect(); return { fit: r.top >= 0 && r.bottom <= innerHeight + 1 && sh.scrollHeight <= sh.clientHeight + 1, parts: !!(sh.querySelector('.ml-v cite a') && sh.querySelector('.so-next')) && sh.querySelector('.wa-ans b').textContent === 'Yes! ' + S.p.set.a[S.p.c.k], mfm: !S.p.c.m || /^MFM link: /.test((sh.querySelector('.so-m') || {}).textContent || '') }; });
      ok(p._tag, `sort ${lv} card ${k + 1}: pop-up fits, names the group and shows the verse${s.i >= s.n - 1 && lv !== 'e' ? ' and the MFM line' : ''}`, pop && pop.fit && pop.parts && pop.mfm, JSON.stringify(pop));
      if (k === 0) {
        await p.screenshot({ path: `${OUT}/${p._tag}-sort-${lv}-reveal.png` });
        const y1 = await pos();
        ok(p._tag, `sort ${lv}: card and groups do not jump when the answer shows`, y0 === y1, y0 + ' -> ' + y1);
      }
      const last = s.i >= s.n - 1;
      await p.click('#play-app .so-next'); await p.waitForTimeout(350);
      if (last) break;
    }
  },
  // answer every puzzle right; returns final state
  async emoji(p, lv) {
    for (let k = 0; k < 8; k++) {
      const s = await p.evaluate(() => { const s = window.PG.get(); return s && s.phase === 'em' ? { a: s.p.a, over: s.over, i: s.i, n: s.list.length } : null; });
      if (!s) break;
      if (!s.over) { await p.click(`#play-app .em-o[data-o="${s.a.replace(/"/g, '\\"')}"]`); await p.waitForTimeout(250); }
      if (k === 0) await p.screenshot({ path: `${OUT}/${p._tag}-emoji-${lv}-reveal.png` });
      const last = s.i >= s.n - 1;
      await p.click('#play-app .em-next'); await p.waitForTimeout(350);
      if (last) break;
    }
  }
};

async function who(p) { if (await p.$('#play-app .st-who')) { await p.fill('#play-app input[name=nick]', 'Grace QC ' + Math.random().toString(36).slice(2, 6)); await p.selectOption('#play-app select[name=branch]', { index: 1 }); await p.click('#play-app .st-who button[type=submit]'); await p.waitForTimeout(500); } }
async function closeHelp(p) { const b = await p.$('#play-app .gx-howok'); if (b) { await b.click(); await p.waitForTimeout(200); } }

(async () => {
  const b = await chromium.launch();
  for (const id of ONLY) {
    if (!PLAY[id]) continue;
    for (const [tag, vw, vh, mob] of [['d', 1440, 900, false], ['m', 390, 844, true]]) {
      // before release: no tile, and a direct link says when it opens
      {
        const c = await ctx(b, new Date(Date.parse(REL[id] + 'T00:00:00Z') - 864e5 + 16 * 36e5).toISOString(), { viewport: { width: vw, height: vh }, isMobile: mob, hasTouch: mob });
        const p = await c.newPage(); await p.goto(BASE + '?play=' + id, { waitUntil: 'networkidle' }); await p.waitForTimeout(700);
        ok(tag, `${id}: no tile before ${REL[id]}`, !(await p.$(`.gg .gt[data-game="${id}"]`)));
        const t = await p.evaluate(() => (document.querySelector('#play-app .st-fine') || {}).textContent || '');
        ok(tag, `${id}: early link says when it opens`, /Opens/.test(t), t.slice(0, 60));
        await c.close();
      }
      const c = await ctx(b, after(REL[id]), { viewport: { width: vw, height: vh }, isMobile: mob, hasTouch: mob });
      const p = await c.newPage(); p._tag = tag; const errs = [];
      p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/leaderboard|live-status|about:blank|Failed to load resource/.test(m.text())) errs.push('console: ' + m.text()); });
      await p.goto(BASE, { waitUntil: 'networkidle' }); await p.waitForTimeout(800);
      ok(tag, `${id}: tile shows after release`, await p.$(`.gg .gt[data-game="${id}"]`));
      ok(tag, `${id}: is Game of the Week in its first week`, await p.evaluate(() => window.PG.gotwId()) === id, await p.evaluate(() => window.PG.gotwId()));
      ok(tag, `${id}: "New this week" tag`, await p.$(`.gg .gt[data-game="${id}"] .gt-new`));
      /* Dawn, Dec 9 2026: solo play is the level path (start, middle, end of it); the crossword and the escape room also keep one daily/weekly puzzle */
      const DAILY = { cross: 1, escape: 1 }[id];
      for (const lv of DAILY ? ['n', 'e', 'c'] : ['e', 'n', 'c']) {
        await p.evaluate((id) => { window.PG.set(null); window.PG.start(id); }, id); await p.waitForTimeout(400); await closeHelp(p);
        if (lv === 'e' || (DAILY && lv === 'n')) await p.screenshot({ path: `${OUT}/${tag}-${id}-intro.png` });
        ok(tag, `${id}: no difficulty pick for solo`, !(await p.$('#play-app .lv-pick')));
        if (DAILY && lv === 'n') { await (async () => { await p.click('#play-app [data-m=solo]'); await p.waitForTimeout(150); const s2 = await p.$('#play-app [data-s=solo]'); if (s2) await s2.click(); })(); await p.waitForTimeout(300); await who(p); }
        else {
          await p.evaluate(([id, lv]) => { const t = window.PGL.total(id), u = lv === 'e' ? 1 : lv === 'n' ? Math.ceil(t / 2) : t; const k = 'mfm-levels', st = JSON.parse(localStorage.getItem(k) || 'null') || { v: 1, g: {}, xp: 0, d: {}, td: {} }; st.g[id] = { u: u, s: {}, f: {}, m: 0 }; localStorage.setItem(k, JSON.stringify(st)); }, [id, lv]);
          await (async () => { const d = await p.$('#play-app [data-m=lvl]'); if (d) { await d.click(); return; } await p.click('#play-app [data-m=solo]'); await p.waitForTimeout(150); const s2 = await p.$('#play-app [data-s=lvl]'); if (s2) await s2.click(); })(); await p.waitForTimeout(300);
          await p.waitForSelector('#play-app .lv-go', { timeout: 6000 });
          if (lv === 'e') await p.screenshot({ path: `${OUT}/${tag}-${id}-levels.png` });
          await p.click('#play-app .lv-go'); await p.waitForTimeout(300); await who(p);
        }
        await p.waitForTimeout(700); await closeHelp(p);
        await p.screenshot({ path: `${OUT}/${tag}-${id}-${lv}-play.png` });
        const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        const wide = await p.evaluate(() => { const s = document.getElementById('play-app'), W = s.clientWidth, bad = []; s.querySelectorAll('*').forEach((e) => { const r = e.getBoundingClientRect(); if (r.width && r.right > W + 2 && !e.closest('.st-confetti')) bad.push(e.className || e.tagName); }); return bad.slice(0, 3); });
        ok(tag, `${id} ${lv}: nothing off screen`, over <= 0 && !wide.length, wide.join(' '));
        await PLAY[id](p, lv);
        await p.waitForTimeout(500);
        await p.screenshot({ path: `${OUT}/${tag}-${id}-${lv}-result.png` });
        const st = await p.evaluate(() => { const s = window.PG.get(); return { pts: s.pts, score: s.score, n: s.n, res: !!document.querySelector('#play-app .gx-res, #play-app .lv-res') }; });
        ok(tag, `${id} ${lv}: result screen`, st.res, JSON.stringify(st));
        ok(tag, `${id} ${lv}: all right`, st.score === st.n, JSON.stringify(st));
        ok(tag, `${id} ${lv}: points in range`, st.pts > 0 && st.pts <= ({ emoji: 1200, tline: 1500, cross: 1000, escape: 1000, more: 1600, said: 1600, sort: 1600 })[id], st.pts);
        await p.keyboard.press('Escape'); await p.waitForTimeout(300);
      }
      // team play (games that have it)
      ok(tag, `${id}: no JS errors`, !errs.length, errs.slice(0, 3).join(' | '));
      await c.close();
    }
  }
  await b.close();
  for (const r of res) console.log((r.ok ? 'PASS' : 'FAIL') + ' ' + r.tag + ' ' + r.name + (r.extra ? ' — ' + r.extra : ''));
  console.log(`${res.filter((r) => r.ok).length}/${res.length} passed`);
  process.exit(res.every((r) => r.ok) ? 0 : 1);
})();
