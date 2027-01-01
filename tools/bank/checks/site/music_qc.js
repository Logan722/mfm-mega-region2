// Background music (Dec 31 2026): every game plays a song from its own group, the two songs take turns, levels 5-8 move to the other
// song, only one plays at a time, the loop has no click or jump, mute works and no file is missing. Also a Bible Story.
// node tools/bank/server/server.mjs . 8095 &   then   SIZE=m node tools/bank/checks/site/music_qc.js   (SIZE=d for a computer)
const { chromium } = require('playwright');
const ROOT = process.env.ROOT || 'http://localhost:8095';
const M = process.env.SIZE !== 'd';
const WANT = { quiz: 'quiz', bquiz: 'quiz', pairs: 'quiz', said: 'quiz', sort: 'quiz', emoji: 'lively', catch: 'lively', more: 'lively', blitz: 'lively', team: 'lively', imposter: 'lively', charades: 'lively', live: 'lively' };   // the rest: thinking
let bad = 0; const ok = (n, c, x) => { if (!c) bad++; console.log((c ? 'ok   ' : 'FAIL ') + n + (x == null ? '' : '  ' + x)); };
const HOOK = () => {
  window.__on = []; window.__miss = [];
  const f = window.fetch; window.fetch = function (u) { return f.apply(this, arguments).then(r => { if (/audio\/play/.test(u)) { window.__last = String(u).match(/loop-([a-z]+-[a-z])/)?.[1]; if (!r.ok) window.__miss.push(u); } return r; }); };
  const S = AudioBufferSourceNode.prototype, st = S.start, sp = S.stop;
  S.start = function () { const b = this.buffer, e = Math.round(this.loopEnd * b.sampleRate), q = (i, n) => { let s = 0; for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let k = i; k < i + n; k++) s += d[k] * d[k]; } return Math.sqrt(s / n / b.numberOfChannels); };
    let jump = 0, usual = 0; for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); jump = Math.max(jump, Math.abs(d[e - 1] - d[0])); for (let k = e - 4410; k < e - 1; k++) usual = Math.max(usual, Math.abs(d[k + 1] - d[k])); }
    this.__i = { loop: this.loop, end: this.loopEnd, dur: b.duration, jump, usual, before: q(e - 2205, 2205), after: q(0, 2205) }; window.__on.push(this); return st.apply(this, arguments); };
  S.stop = function () { window.__on = window.__on.filter(x => x !== this); return sp.apply(this, arguments); };
};
(async () => {
  const br = await chromium.launch({ args: ['--autoplay-policy=user-gesture-required'] });
  const c = await br.newContext(M ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 1440, height: 900 } });
  await c.addInitScript(HOOK);
  const p = await c.newPage(); const errs = [], s404 = [];
  await p.clock.install({ time: new Date('2027-01-19T16:00:00Z') });
  p.on('pageerror', e => errs.push(e.message)); p.on('response', r => { if (/audio\//.test(r.url()) && r.status() >= 400) s404.push(r.url()); });
  const name = () => p.evaluate(() => { try { return (JSON.parse(localStorage.getItem('mfm-mu')) || {}).last; } catch (e) { return null; } });
  const wait = async () => { for (let i = 0; i < 40; i++) { await p.clock.runFor(200); await p.waitForTimeout(40); if (await p.evaluate(() => window.__on.length === 1)) break; } return p.evaluate(() => window.__on.map(s => s.__i)); };
  await p.goto(ROOT + '/play.html'); await p.waitForTimeout(600);
  ok('silent before any tap', await p.evaluate(() => window.__on.length === 0));
  const ids = await p.evaluate(() => [...new Set([...document.querySelectorAll('.pg-tile[data-game]')].map(t => t.getAttribute('data-game')))]);
  console.log('games on the page:', ids.join(' ')); const seen = {}, seams = {};
  for (const id of ids) {
    const open = async () => { await p.evaluate((id) => { const t = document.querySelector(`.pg-tile[data-game="${id}"]`); const b = t.querySelector('button, a[href^="#"], a'); (b || t).click(); }, id); await p.waitForTimeout(150); };
    const url = p.url(); await p.mouse.click(2, 2).catch(() => {}); await open();
    if (p.url().split(/[?#]/)[0] !== url.split(/[?#]/)[0]) { console.log('     (' + id + ' opens another page)'); await p.goto(ROOT + '/play.html'); await p.waitForTimeout(400); continue; }
    if (!await p.evaluate(() => document.getElementById('play-app').classList.contains('on'))) { console.log('     (' + id + ' does not open the game stage by its first button)'); continue; }
    const g = await p.evaluate(() => document.getElementById('play-app').getAttribute('data-g')), i = await wait(), n1 = await name(), grp = WANT[g] || 'thinking';
    const s = i[0] || {}; seams[n1] = s;
    ok(`${id} (${g})`, i.length === 1 && n1 && n1.startsWith('loop-' + grp), n1);
    await p.evaluate(() => document.getElementById('play-app').setAttribute('data-lv', '5')); const j = await wait(), n2 = await name(); await p.clock.runFor(3200); await p.waitForTimeout(60);
    const k = await wait(); ok(`${id} level 5 moves to the other song, one at a time`, k.length === 1 && n2 !== n1 && n2.startsWith('loop-' + grp), n2); seams[n2] = k[0];
    (seen[grp] = seen[grp] || new Set()).add(n1).add(n2);
    await p.evaluate(() => { const a = document.getElementById('play-app'); a.classList.remove('on'); }); await p.clock.runFor(800); await p.waitForTimeout(50);
    await p.evaluate(() => document.getElementById('play-app').removeAttribute('data-lv'));
  }
  for (const u of ['caleb-1', 'babel-1']) {
    await p.goto(ROOT + '/stories/' + u + '.html'); await p.waitForTimeout(400); await p.click('#start', { force: true }).catch(e => errs.push(e.message.slice(0, 80)));
    const i = await wait(), n = await name(); ok('story ' + u, i.length === 1 && /^loop-story/.test(n || ''), n); seams[n] = i[0];
    if (await p.$('.mu-btn')) { await p.evaluate(() => document.querySelector('.mu-btn').click()); ok('  mute remembers', await p.evaluate(() => localStorage.getItem('mfm-music') === 'off')); await p.evaluate(() => document.querySelector('.mu-btn').click()); }
    else ok('  mute button there', false);
  }
  ok('story songs take turns', Object.keys(seams).filter(n => /story/.test(n)).length === 2);
  for (const [n, s] of Object.entries(seams)) ok('seam ' + n, s && s.loop && s.end <= s.dur + 1e-6 && s.jump <= s.usual * 1.2 && Math.abs(20 * Math.log10(s.before / s.after)) < 9,
    s && `loop ${s.end.toFixed(2)} s of ${s.dur.toFixed(2)}, step at the seam ${s.jump.toFixed(3)} (normal steps up to ${s.usual.toFixed(3)}), level ${(20 * Math.log10(s.before / s.after)).toFixed(1)} dB`);
  ok('no missing audio files', !s404.length, s404.join(' ')); ok('no page errors', !errs.length, errs.slice(0, 3).join(' | '));
  await br.close(); console.log(bad ? bad + ' FAILED' : 'ALL OK'); process.exit(bad ? 1 : 0);
})();
