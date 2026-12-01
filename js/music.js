/* Play & Grow background music (Dawn, Nov 28 2026): soft piano under every game and Bible Story,
   ON by default with a mute button in the game's top bar; each person's choice is remembered ("mfm-music").
   Browsers only allow sound after a tap, so it starts on the tap that opens a game or starts a story.
   Music (Dawn, Nov 28: real Christian recordings, rotated): audio/play/*.mp3, from Pixabay under the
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
  var POOLS = {
    focus:  ['worship-gospel-groove', 'gospel-church-groove', 'gospel-band-praise', 'gospel-celebration'],
    steady: ['gospel-band-praise', 'ebenezer-afro', 'hope-praise-dance', 'from-who-to-me', 'dance-from-your-throne', 'praise-revival-dance'],
    lively: ['ebenezer-afro', 'praise-revival-dance', 'firelight-praise', 'afrobeat-instrumental', 'dance-from-your-throne', 'from-who-to-me'],
    story:  ['soaking-prayer-piano', 'gospel-prayer', 'mornings-first-light']
  };
  var MOOD = { quiz: 'steady', daily: 'steady', bquiz: 'steady', kids: 'steady', pairs: 'steady',
               blitz: 'lively', team: 'lively', imposter: 'lively', charades: 'lively', emoji: 'lively', live: 'lively' };   /* every other game: focus */
  var VOLS = { focus: 0.2, steady: 0.24, lively: 0.28, story: 0.3 };
  var DAY = Math.floor((Date.now() - 6 * 3600e3) / 864e5), POS = {};
  try { POS = JSON.parse(sessionStorage.getItem('mfm-music-pos')) || {}; } catch (e) {}
  function moodNow() { if (isStory) return 'story'; var a = document.getElementById('play-app'), g = a && a.getAttribute('data-g'); return MOOD[g] || 'focus'; }
  var pool = moodNow(), LIST = POOLS[pool];
  var idx = POS[pool] != null ? POS[pool] % LIST.length : DAY % LIST.length;
  function keep() { POS[pool] = idx; try { sessionStorage.setItem('mfm-music-pos', JSON.stringify(POS)); } catch (e) {} }
  var VOL = VOLS[pool], on = true, started = false;
  try { on = localStorage.getItem(KEY) !== 'off'; } catch (e) {}
  /* Dawn (Nov 29): smooth changes between tracks. Two players take turns: XF seconds before a track ends the
     next one fades in while the current one fades out (equal-power crossfade), so the music never stops dead.
     Volume runs through Web Audio when the browser allows it (iPhones ignore audio.volume), otherwise audio.volume. */
  var XF = 5, els = [], k = [0, 0], ci = 0, master = 0, mTo = 0, mT = null, xT = null, xing = false, ctx = null, gn = [null, null];
  function src(i) { return BASE + LIST[i] + '.mp3'; }
  function mk(n) {
    var x = new Audio(); x.preload = 'auto'; x.volume = 0;
    x.addEventListener('timeupdate', function () { if (n === ci && !xing && x.duration && isFinite(x.duration) && x.duration - x.currentTime <= XF) cross(XF); });
    x.addEventListener('ended', function () { if (n === ci && !xing) cross(0.4); });
    return x;
  }
  function audio() { if (!els.length) { els = [mk(0), mk(1)]; els[0].src = src(idx); k = [1, 0]; } return els[ci]; }
  function apply() {
    for (var i = 0; i < 2; i++) { var v = Math.max(0, Math.min(1, master * k[i])); if (gn[i]) { gn[i].gain.value = v; if (els[i]) els[i].volume = 1; } else if (els[i]) els[i].volume = v; }
  }
  function graph() { /* route both players through gain nodes once the audio context is running */
    if (!ctx || ctx.state !== 'running' || gn[0] || !els.length) return;
    try { for (var i = 0; i < 2; i++) { var g = ctx.createGain(); ctx.createMediaElementSource(els[i]).connect(g); g.connect(ctx.destination); gn[i] = g; } } catch (e) { gn = [null, null]; }
    apply();
  }
  var unlocked = false;
  function unlock() { /* inside a tap: wake the audio context and let the waiting player play later without a tap */
    audio();
    try { if (!ctx) { var AC = window.AudioContext || window.webkitAudioContext; if (AC) { ctx = new AC(); ctx.onstatechange = graph; } } if (ctx && ctx.state !== 'running') { var r = ctx.resume(); if (r && r.then) r.then(graph, function () {}); } graph(); } catch (e) {}
    if (unlocked || xing) return;
    var w = els[1 - ci]; if (!w.getAttribute('src')) w.src = src((idx + 1) % LIST.length);
    w.muted = true; try { var p = w.play(); if (p && p.then) p.then(function () { unlocked = true; if (!xing) w.pause(); w.muted = false; }, function () { w.muted = false; }); else { unlocked = true; w.muted = false; } } catch (e) { w.muted = false; }
  }
  function cross(sec, stay) {
    var o = ci, n = 1 - ci, x = els[n]; xing = true;
    if (!stay) idx = (idx + 1) % LIST.length;
    keep();
    if (x.getAttribute('src') !== src(idx)) x.src = src(idx);
    try { x.currentTime = 0; } catch (e) {}
    x.muted = false; k[n] = 0; apply();
    if (on && active()) { var p = x.play(); if (p && p.catch) p.catch(function () {}); }
    var t0 = Date.now(), ms = Math.max(1, sec * 1000); clearInterval(xT);
    xT = setInterval(function () {
      var t = Math.min(1, (Date.now() - t0) / ms); k[n] = Math.sin(t * Math.PI / 2); k[o] = Math.cos(t * Math.PI / 2); apply();
      if (t >= 1) { clearInterval(xT); els[o].pause(); k[o] = 0; ci = n; xing = false; var nx = els[o]; nx.src = src((idx + 1) % LIST.length); nx.preload = 'auto'; }
    }, 50);
  }
  function fade(to, ms, done) {
    audio(); clearInterval(mT); var from = master, t0 = Date.now(); mTo = to;
    mT = setInterval(function () { var t = Math.min(1, (Date.now() - t0) / ms); master = from + (to - from) * t; apply(); if (t >= 1) { clearInterval(mT); if (done) done(); } }, 40);
  }
  function playing() { return els.some(function (x) { return !x.paused; }); }
  function pauseAll() { els.forEach(function (x) { x.pause(); }); }
  function active() {
    if (document.hidden || window.PG_LOCKED) return false;
    if (isStory) return started;
    var st = document.getElementById('play-app'); return !!(st && st.classList.contains('on'));
  }
  function mood() {   /* the player opened a game with another mood: fade over to that playlist's next track */
    var m = moodNow(); if (m === pool) return;
    keep(); pool = m; LIST = POOLS[m]; VOL = VOLS[m];
    idx = POS[m] != null ? POS[m] % LIST.length : DAY % LIST.length;
    if (!els.length) return;
    if (playing() && !xing) cross(2.5, true);
    else if (!playing()) { els[ci].src = src(idx); els[1 - ci].removeAttribute('src'); unlocked = false; }
  }
  function sync() {
    mood();
    if (on && active()) {
      var x = audio(); if (x.paused) { var p = x.play(); if (p && p.catch) p.catch(function () {}); }
      if (xing && els[1 - ci].paused) { var q = els[1 - ci].play(); if (q && q.catch) q.catch(function () {}); }
      fade(VOL, 1400);
    } else if (els.length && playing()) fade(0, 450, function () { if (!(on && active())) pauseAll(); });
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
  if (st && window.MutationObserver) new MutationObserver(function () { place(); sync(); }).observe(st, { childList: true, attributes: true, attributeFilter: ['class', 'data-g'] });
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
