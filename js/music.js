/* Play & Grow background music (Dawn, Nov 28 2026): soft piano under every game and Bible Story,
   ON by default with a mute button in the game's top bar; each person's choice is remembered ("mfm-music").
   Browsers only allow sound after a tap, so it starts on the tap that opens a game or starts a story.
   Music (Dawn, Nov 28: real Christian recordings; Dec 2: one seamless loop per kind of game, no hymns): audio/play/*.mp3, from Pixabay under the
   Pixabay Content License (free on a website, no credit required). Sources: tools/music/SOURCES.md. */
(function () {
  var KEY = 'mfm-music', BASE = (/\.html$/.test(location.pathname) || location.protocol === 'file:' ? (/\/stories\//.test(location.pathname) ? '../' : '') + 'audio/play/' : '/audio/play/');
  /* Dawn (Nov 29): no hymns. Beats under the games, soft worship under the Bible Stories.
     Dawn (Nov 30): no random order; the music should suit the game and flow. Each track was measured for energy
     (how busy, loud and bright it is: tools/music/energy.json). Three game moods, each a fixed playlist arranged as a
     gentle wave so the energy never jumps from the fastest to the slowest:
       focus  - puzzles and word games, so players can think;
       steady - quizzes;
       lively - party and team games.
     The playlist carries on where it left off when the player moves to another game (this visit), never plays the
     same track twice in a row, and only comes round again after every track in it has played. Each day starts at a
     different place in the list. */
  var isStory = !!document.getElementById('title') && !!document.getElementById('start');
  /* Dawn (Dec 2 2026): NO hymns at all, and no switching between songs: each kind of game loops ONE track,
     seamlessly. The loops are cut on whole bars with the next bar blended into the start (tools/music/make_loops.py),
     so the music carries straight on in time when it repeats. Tracks with no drums (church-organ/piano styles that
     can sound like hymns) are no longer used. */
  var TRACK = { focus: 'loop-from-who-to-me', steady: 'loop-hope-praise-dance', lively: 'loop-afrobeat-instrumental', story: 'loop-soaking-prayer-piano' };
  var LEN = { 'loop-from-who-to-me': 67.988027, 'loop-hope-praise-dance': 76.90449, 'loop-afrobeat-instrumental': 73.560816, 'loop-soaking-prayer-piano': 150,
              'loop-ebenezer-afro': 72.817778, 'loop-dance-from-your-throne': 73.560816, 'loop-firelight-praise': 71.88898, 'loop-praise-revival-dance': 70.217143, 'loop-gospel-band-praise': 74.118095 };
  /* Dawn (Dec 9 2026): a different track for each game and for every 4 levels, and opening a game again never plays the
     track it played last time. Eight seamless beat loops (no hymns, all with drums), still one track looping at a time.
     Each game remembers where it is in the list ("mfm-mu"); a new open, a new game or a new block of 4 levels moves on
     to the next track, never the one that just played. The Bible Stories keep the soft piano. */
  var LIST = ['loop-from-who-to-me', 'loop-ebenezer-afro', 'loop-hope-praise-dance', 'loop-dance-from-your-throne', 'loop-afrobeat-instrumental', 'loop-gospel-band-praise', 'loop-firelight-praise', 'loop-praise-revival-dance'];
  var MU = 'mfm-mu', ctxKey = null, curName = null, wasOn = false;
  function muGet() { try { return JSON.parse(localStorage.getItem(MU)) || { g: {} }; } catch (e) { return { g: {} }; } }
  function muPut(m) { try { localStorage.setItem(MU, JSON.stringify(m)); } catch (e) {} }
  function hashOf(t) { var h = 0; for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) % 9973; return h; }
  function stageEl() { return document.getElementById('play-app'); }
  function pick() {
    if (isStory) return TRACK.story;
    var a = stageEl(), g = (a && a.getAttribute('data-g')) || 'play', lv = +((a && a.getAttribute('data-lv')) || 0), blk = lv ? Math.floor((lv - 1) / 4) : 0, key = g + '|' + blk;
    if (key === ctxKey && curName) return curName;
    ctxKey = key;
    var m = muGet(); m.g = m.g || {}; var i = m.g[g]; if (typeof i !== 'number') i = hashOf(g);
    var n = LIST[i % LIST.length]; if (n === m.last || n === curName) { i++; n = LIST[i % LIST.length]; }
    m.g[g] = (i + 1) % LIST.length; m.last = n; muPut(m); curName = n; return n;
  }
  function stageOpen() {   /* a fresh open of the game stage: forget the old level and pick the next track */
    var a = stageEl(), o = !!(a && a.classList.contains('on'));
    if (o && !wasOn) { if (a) a.removeAttribute('data-lv'); ctxKey = null; }
    wasOn = o;
  }
  var MOOD = { quiz: 'steady', daily: 'steady', bquiz: 'steady', kids: 'steady', pairs: 'steady',
               blitz: 'lively', team: 'lively', imposter: 'lively', charades: 'lively', emoji: 'lively', catch: 'lively', more: 'lively', live: 'lively' };   /* every other game: focus */
  var VOLS = { focus: 0.2, steady: 0.24, lively: 0.28, story: 0.3 };
  function moodNow() { if (isStory) return 'story'; var a = document.getElementById('play-app'), g = a && a.getAttribute('data-g'); return MOOD[g] || 'focus'; }
  var pool = moodNow(), VOL = VOLS[pool], on = true, started = false;
  try { on = localStorage.getItem(KEY) !== 'off'; } catch (e) {}
  /* Gapless looping through Web Audio (a decoded buffer loops sample-exact); plain <audio loop> where Web Audio is missing.
     Changing to a game of another kind blends over to that kind's track in 2.5 s. */
  var ctx = null, out = null, cur = null, bufs = {}, master = 0, mTo = 0, mT = null, el = null, elName = '';
  function url(n) { return BASE + n + '.mp3'; }
  function load(n) {
    if (bufs[n]) return bufs[n];
    bufs[n] = fetch(url(n)).then(function (r) { return r.arrayBuffer(); }).then(function (a) {
      return new Promise(function (ok, no) { var p = ctx.decodeAudioData(a, ok, no); if (p && p.then) p.then(ok, no); });
    });
    bufs[n].catch(function () { delete bufs[n]; });
    return bufs[n];
  }
  function voice(n) {   /* one looping track with its own gain, for blending between kinds */
    var g = ctx.createGain(); g.gain.value = 0; g.connect(out);
    var v = { n: n, g: g, s: null, dead: false };
    load(n).then(function (b) {
      if (v.dead) return;
      var s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = 0;
      s.loopEnd = Math.min(b.duration, LEN[n] || b.duration); s.connect(g); s.start(); v.s = s;
    }, function () { fallback(); });
    return v;
  }
  function kill(v, sec) {
    if (!v) return; v.dead = true; var t = ctx.currentTime;
    try { v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(v.g.gain.value, t); v.g.gain.linearRampToValueAtTime(0, t + sec); } catch (e) {}
    setTimeout(function () { try { v.s && v.s.stop(); } catch (e) {} try { v.g.disconnect(); } catch (e) {} }, sec * 1000 + 100);
  }
  function switchTo(n, sec) {
    if (cur && cur.n === n) return;
    var old = cur; cur = voice(n); var t = ctx.currentTime;
    cur.g.gain.setValueAtTime(0, t); cur.g.gain.linearRampToValueAtTime(1, t + (old ? sec : 0.05));
    if (old) kill(old, sec);
  }
  function fallback() {   /* no Web Audio: one <audio loop> */
    ctx = null;
    if (!el) { el = new Audio(); el.loop = true; el.preload = 'auto'; el.volume = 0; }
    var n = pick(); if (elName !== n) { el.src = url(n); elName = n; }
  }
  function ready() {   /* inside a tap: start the audio context (browsers only allow sound after a tap) */
    if (ctx || el) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC || !window.fetch) return fallback();
      ctx = new AC(); out = ctx.createGain(); out.gain.value = 0; out.connect(ctx.destination);
    } catch (e) { fallback(); }
  }
  function unlock() { ready(); if (ctx && ctx.state !== 'running') { try { var r = ctx.resume(); if (r && r.catch) r.catch(function () {}); } catch (e) {} } if (ctx) load(pick()); }
  function apply() { if (ctx && out) out.gain.value = Math.max(0, Math.min(1, master)); else if (el) el.volume = Math.max(0, Math.min(1, master)); }
  function fade(to, ms, done) {
    clearInterval(mT); var from = master, t0 = Date.now(); mTo = to;
    mT = setInterval(function () { var t = Math.min(1, (Date.now() - t0) / ms); master = from + (to - from) * t; apply(); if (t >= 1) { clearInterval(mT); if (done) done(); } }, 40);
  }
  function playing() { return ctx ? (ctx.state === 'running' && !!cur) : !!(el && !el.paused); }
  function pauseAll() { if (ctx) { try { ctx.suspend(); } catch (e) {} } else if (el) el.pause(); }
  function active() {
    if (document.hidden || window.PG_LOCKED) return false;
    if (isStory) return started;
    var st = document.getElementById('play-app'); return !!(st && st.classList.contains('on'));
  }
  function sync() {
    stageOpen();
    var m = moodNow(); if (m !== pool) { pool = m; VOL = VOLS[m]; }
    if (el && !ctx) fallback();
    if (on && active()) {
      ready();
      if (ctx) { if (ctx.state !== 'running') { try { var r = ctx.resume(); if (r && r.catch) r.catch(function () {}); } catch (e) {} } switchTo(pick(), 2.5); }
      else if (el) { var p = el.play(); if (p && p.catch) p.catch(function () {}); }
      fade(VOL, 1400);
    } else if (ctx || el) fade(0, 450, function () { if (!(on && active())) pauseAll(); });
    paint();
  }
  var IC_ON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" fill="none"/></svg>',
      IC_OFF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 9l5 6M22 9l-5 6" fill="none"/></svg>';
  function btn() {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'mu-btn';
    b.addEventListener('click', function (e) { e.stopPropagation(); unlock(); on = !on; try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (er) {} sync(); });
    return b;
  }
  function paint() {
    document.querySelectorAll('.mu-btn').forEach(function (b) {
      b.innerHTML = on ? IC_ON : IC_OFF; b.setAttribute('aria-pressed', on ? 'false' : 'true');
      b.setAttribute('aria-label', on ? 'Mute the music' : 'Turn the music on'); b.title = on ? 'Music on (tap to mute)' : 'Music off (tap to play)';
      b.classList.toggle('off', !on);
    });
  }
  function place() {
    if (isStory) {
      var top = document.querySelector('.top'), pts = document.getElementById('pts');
      if (top && pts && !top.querySelector('.mu-btn')) { var w = document.createElement('div'); w.className = 'mu-wrap'; pts.parentNode.insertBefore(w, pts); w.appendChild(btn()); w.appendChild(pts); paint(); }
      return;
    }
    var t = document.querySelector('#play-app .st-top');
    if (t && !t.querySelector('.mu-btn')) { var p = t.querySelector('.st-pts'); if (p) { t.insertBefore(btn(), p); paint(); } }
  }
  var st = document.getElementById('play-app');
  if (st && window.MutationObserver) new MutationObserver(function () { place(); sync(); }).observe(st, { childList: true, attributes: true, attributeFilter: ['class', 'data-g', 'data-lv'] });
  if (isStory) {
    var s = document.getElementById('start'); if (s) s.addEventListener('click', function () { started = true; unlock(); sync(); });
    var r = document.getElementById('restart'); if (r) r.addEventListener('click', function () { started = true; unlock(); sync(); });
  }
  // a game opened from a link (no tap yet): start on the first tap anywhere
  function tap() { if (!on) return; unlock(); if (active() && !playing()) sync(); }
  ['pointerdown', 'touchend', 'click'].forEach(function (ev) { document.addEventListener(ev, tap, true); });
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', pauseAll);
  function boot() { place(); sync(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
