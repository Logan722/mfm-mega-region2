/* The Crossover hero (Dawn, Dec 1 2026): fireworks and gold confetti, the midnight clock (real Central time),
   the countdown, and the day's words. The look itself (December or January) is chosen by the inline script after
   the hero. No fireworks or confetti when the device asks for less motion; they pause when off screen or the tab is hidden. */
(function () {
  'use strict';
  var xo = document.querySelector('section.xo[data-xo]');
  if (!xo || xo.hidden) return;
  var mode = xo.getAttribute('data-mode'), day = +xo.getAttribute('data-day') || 0, page = xo.getAttribute('data-page');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var IMG = window.XO_IMG || '/img/crossover/';

  function ctNow() {
    var p = {};
    try { new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', hour12: false, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(new Date()).forEach(function (x) { p[x.type] = +x.value; }); }
    catch (e) { var d = new Date(Date.now() - 216e5); p = { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate(), hour: d.getUTCHours(), minute: d.getUTCMinutes(), second: d.getUTCSeconds() }; }
    if (p.hour === 24) p.hour = 0;
    return p;
  }

  /* words for the day */
  function txt(sel, t) { xo.querySelectorAll(sel).forEach(function (e) { e.textContent = t; }); }
  if (mode === 'dec') {
    txt('[data-xo-k]', day < 31 ? 'Door ' + day + ' is open' : 'December 31 · Crossover night');
    if (day === 31) txt('[data-xo-ld]', 'Tonight we cross over into 2027. Open the last door, then join us live as the new year begins.');
    xo.querySelectorAll('[data-xo-go]').forEach(function (go) { go.textContent = day < 31 ? 'Open door ' + day : 'Open the Cross Over door'; go.href = '/31-days?door=' + day; });
    xo.querySelectorAll('[data-xo-open]').forEach(function (b) { b.textContent = day < 31 ? 'Open door ' + day : 'Open the Cross Over door'; b.addEventListener('click', function () { var g = document.getElementById('xm-go'); if (g) g.click(); }); });
    if (day === 31) txt('[data-xo-sd]', 'Tonight we cross over into 2027. Open the last door, then join us live.');
    /* the paragraph shows that day's door title (Dec 1-30) */
    var T = []; try { T = JSON.parse(xo.getAttribute('data-xo-titles') || '[]'); } catch (e) {}
    if (day >= 1 && day < 31 && T[day - 1]) {
      var t = document.createElement('b'); t.className = 'xo-dt'; t.textContent = 'Today’s door: “' + T[day - 1] + '”';
      xo.querySelectorAll('[data-xo-ld],[data-xo-sd]').forEach(function (p) {
        p.textContent = ''; p.appendChild(t.cloneNode(true));
        var s = document.createElement('span'); s.setAttribute('data-xo-sub', '');   /* phones under 620px tall hide this line so the hero fits */
        s.textContent = p.hasAttribute('data-xo-sd') ? 'Open it for a verse, a prayer point and a surprise.' : 'Open it for a verse, a question, a prayer point and a surprise. A new door opens every night at midnight until we cross over into 2027.';
        p.appendChild(s);
      });
    }
  } else if (mode === 'ny') {

  }
  if (mode === 'ny' || mode === 'post') {   /* in January the doors become a look back */
    var dh = document.querySelector('.xm-doors h2'), ds = document.querySelector('.xm-doors .sub');
    if (dh) dh.textContent = 'Look back at the 31 doors';
    if (ds) ds.textContent = 'All 31 doors are open. Read the verses, questions and prayer points from December again.';
  }
  if (mode === 'post') {
    txt('[data-xo-nk]', 'Thank you'); txt('[data-xo-nh]', 'for crossing over with us into');
  }

  /* countdown: in December to the next door (on Dec 31 to midnight); in January to Command the Year 2027 */
  var cds = xo.querySelectorAll(mode === 'ny' || mode === 'post' ? '.xo-ny [data-xo-cd]' : '.xo-dec [data-xo-cd]');
  var CTY = Date.UTC(2027, 0, 17, 0, 0, 0);   // Saturday, January 16, 2027, 6 PM Central
  function tick() { cds.forEach(tick1); }
  function tick1(cd) {
    var left;
    if (mode === 'dec' || mode === 'pre') {
      var p = ctNow(); left = 86400 - (p.hour * 3600 + p.minute * 60 + p.second);
      if (mode === 'pre') left = Math.max(0, Math.round((Date.UTC(2026, 11, 1, 6) - Date.now()) / 1000));
      cd.querySelector('[data-xo-cdk]').textContent = mode === 'pre' ? 'The first door opens in' : day < 31 ? 'Next door in' : 'We cross over into 2027 in';
    } else {
      left = Math.round((CTY - Date.now()) / 1000);
      if (left <= 0) { cd.hidden = true; return; }
    }
    var v = { d: Math.floor(left / 86400), h: Math.floor(left % 86400 / 3600), m: Math.floor(left % 3600 / 60), s: left % 60 };
    var dw = cd.querySelector('[data-uw="d"]'); if (dw) dw.hidden = v.d < 1;
    cd.querySelectorAll('[data-u]').forEach(function (b) { var x = v[b.getAttribute('data-u')]; b.textContent = (x < 10 ? '0' : '') + x; });
  }

  /* the midnight clock shows the real Central time */
  function hands() { if (mode === 'dec' || mode === 'pre') xo.querySelectorAll('.xo-clk').forEach(hand1); }
  function hand1(clk) {
    var p = ctNow(), h = clk.querySelector('[data-h]'), m = clk.querySelector('[data-m]'), s = clk.querySelector('[data-s]');
    h.setAttribute('transform', 'rotate(' + ((p.hour % 12 + p.minute / 60) * 30) + ' 200 200)');
    m.setAttribute('transform', 'rotate(' + ((p.minute + p.second / 60) * 6) + ' 200 200)');
    s.setAttribute('transform', 'rotate(' + (p.second * 6) + ' 200 200)');
  }
  /* at midnight Central time the page refreshes itself: a new door, or on Dec 31 the "Happy New Year" look
     (not while a door is open on screen, and not in the private preview) */
  var day0 = ctNow().day;
  function midnight() {
    if (window.XO_PREVIEW || window.YE_PREVIEW || document.hidden) return;
    if (ctNow().day === day0) return;
    var dlg = document.getElementById('xm-dlg'); if (dlg && dlg.classList.contains('on')) return;
    day0 = -1; setTimeout(function () { location.reload(); }, 1200);
  }
  tick(); hands(); setInterval(function () { tick(); hands(); if (day0 !== -1) midnight(); }, 1000);

  /* the 31 doors fold away under one button; "See all 31 doors" links open them */
  var dsec = document.querySelector('.xm-doors'), grid = document.getElementById('xm-grid');
  if (dsec && grid) {
    var late = mode === 'ny' || mode === 'post';
    var CH = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
    var fb = document.createElement('button');
    fb.type = 'button'; fb.className = 'xo-fold'; fb.setAttribute('aria-controls', 'xm-grid'); fb.setAttribute('aria-expanded', 'false');
    var LBL = late ? ['Look back at all 31 doors', 'Fold the doors away'] : ['Open all 31 doors', 'Show only today’s door'];
    function setOpen(on, scroll) {
      dsec.classList.toggle('xo-open', on); fb.setAttribute('aria-expanded', on ? 'true' : 'false');
      fb.innerHTML = '<span>' + LBL[on ? 1 : 0] + '</span>' + CH;
      if (on && scroll) dsec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }
    if (late) {
      var pk = document.createElement('div'); pk.className = 'xo-peek'; pk.setAttribute('aria-hidden', 'true');
      pk.innerHTML = ['purple', 'banner', 'joy', 'victory', 'arms'].map(function (n) { return '<i style="background-image:url(' + IMG + n + '-480.webp)"></i>'; }).join('');
      grid.parentNode.insertBefore(pk, grid);
    }
    grid.parentNode.insertBefore(fb, grid.nextSibling);   // the button sits under today's door
    fb.addEventListener('click', function () { setOpen(!dsec.classList.contains('xo-open')); });
    document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href$="#xm-doors"]'); if (a) { e.preventDefault(); setOpen(true, true); } });
    setOpen(location.hash === '#xm-doors', location.hash === '#xm-doors');
    window.addEventListener('hashchange', function () { if (location.hash === '#xm-doors') setOpen(true, true); });
  }

  if (reduce) return;

  /* ---- fireworks and confetti ---- */
  var GOLD = [[255, 214, 140], [255, 240, 200], [243, 196, 90], [255, 170, 80]];
  function fit(cv, c) { var d = Math.min(2, window.devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight; if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); c.setTransform(d, 0, 0, d, 0, 0); } return [W, H]; }
  function Fireworks(cv) {
    var c = cv.getContext('2d'), P = [], R = [], W = 0, H = 0, next = 0;
    function burst(x, y) {
      var a = GOLD[Math.random() * 4 | 0], b = GOLD[Math.random() * 4 | 0], n = (W < 600 ? 90 : 150) + Math.random() * 70 | 0, sp = (W < 600 ? 2.6 : 3.6) + Math.random() * 2.6;
      for (var i = 0; i < n; i++) { var t = Math.PI * 2 * i / n + Math.random() * .08, v = sp * (.5 + Math.random() * .5); P.push({ x: x, y: y, vx: Math.cos(t) * v, vy: Math.sin(t) * v, l: 1, dl: .007 + Math.random() * .007, c: Math.random() < .3 ? b : a, f: Math.random() < .45 }); }
      P.push({ x: x, y: y, l: 1, dl: .05, flash: 1 });
    }
    function launch() { R.push({ x: W * (.12 + Math.random() * .76), y: H + 10, vy: -(H * .0105 + Math.random() * 3), ty: H * (.1 + Math.random() * .36) }); }
    function step() {
      for (var i = R.length - 1; i >= 0; i--) { var r = R[i]; r.y += r.vy; r.vy *= .99; if (r.y <= r.ty) { burst(r.x, r.y); R.splice(i, 1); } }
      for (var j = P.length - 1; j >= 0; j--) { var p = P[j]; if (!p.flash) { p.vx *= .982; p.vy = p.vy * .982 + .032; p.x += p.vx; p.y += p.vy; } p.l -= p.dl; if (p.l <= 0) P.splice(j, 1); }
    }
    function draw() {
      c.clearRect(0, 0, W, H); c.globalCompositeOperation = 'lighter';
      R.forEach(function (r) { c.strokeStyle = 'rgba(255,220,160,.9)'; c.lineWidth = 2; c.beginPath(); c.moveTo(r.x, r.y); c.lineTo(r.x, r.y - r.vy * 5); c.stroke(); });
      P.forEach(function (p) {
        if (p.flash) { var g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, 90 * p.l); g.addColorStop(0, 'rgba(255,240,210,' + (.5 * p.l) + ')'); g.addColorStop(1, 'rgba(255,240,210,0)'); c.fillStyle = g; c.fillRect(p.x - 100, p.y - 100, 200, 200); return; }
        var al = p.l * (p.f ? (.4 + Math.random() * .6) : 1); c.strokeStyle = 'rgba(' + p.c + ',' + al + ')'; c.lineWidth = p.l * 3 + .6;
        c.beginPath(); c.moveTo(p.x - p.vx * 4, p.y - p.vy * 4); c.lineTo(p.x, p.y); c.stroke();
      });
      c.globalCompositeOperation = 'source-over';
    }
    return {
      init: function () { var s = fit(cv, c); W = s[0]; H = s[1]; for (var k = 0; k < 3; k++) { burst(W * (.14 + .72 * Math.random()), H * (.12 + .3 * Math.random())); for (var q = 0; q < 6 + k * 9; q++) step(); } },
      tick: function (t) { var s = fit(cv, c); W = s[0]; H = s[1]; if (t > next) { launch(); if (Math.random() < .5) launch(); next = t + 520 + Math.random() * 560; } step(); draw(); }
    };
  }
  function Confetti(cv) {
    var c = cv.getContext('2d'), N = +cv.getAttribute('data-xo-cf') || 80, C = ['#f3c45a', '#ffe39a', '#fff3d6', '#c9952c', '#e85d26', '#ffd27a', '#b3302a'], Q = [], W = 0, H = 0;
    function piece(x, y) { return { x: x, y: y, vx: (Math.random() - .5) * .6, vy: .6 + Math.random() * 1.4, w: 6 + Math.random() * 7, h: 9 + Math.random() * 9, r: Math.random() * 6, vr: (Math.random() - .5) * .2, ph: Math.random() * 6, vp: .05 + Math.random() * .08, c: C[Math.random() * C.length | 0], s: Math.random() < .25 }; }
    return {
      init: function () { var s = fit(cv, c); W = s[0]; H = s[1]; if (W < 600) N = Math.round(N * .55); for (var i = 0; i < N; i++) Q.push(piece(Math.random() * W, Math.random() * H)); },
      tick: function () {
        var s = fit(cv, c); W = s[0]; H = s[1]; c.clearRect(0, 0, W, H);
        Q.forEach(function (q) {
          q.vy = Math.min(q.vy + .02, 2.2); q.x += q.vx + Math.sin(q.ph) * .5; q.y += q.vy; q.r += q.vr; q.ph += q.vp;
          if (q.y > H + 20) { q.y = -20; q.x = Math.random() * W; q.vy = .6 + Math.random() * 1.2; }
          c.save(); c.translate(q.x, q.y); c.rotate(q.r); c.scale(1, Math.cos(q.ph)); c.fillStyle = q.c;
          if (q.s) { c.beginPath(); c.arc(0, 0, q.w * .45, 0, 7); c.fill(); } else { c.fillRect(-q.w / 2, -q.h / 2, q.w, q.h); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(-q.w / 2, -q.h / 2, q.w, q.h * .3); }
          c.restore();
        });
      }
    };
  }

  var loops = [];
  var v = xo.querySelector(mode === 'ny' || mode === 'post' ? '.xo-ny' : '.xo-dec');
  var fw = v.querySelector('[data-xo-fw]'), cf = v.querySelector('[data-xo-cf]');
  if (fw) loops.push({ cv: fw, e: Fireworks(fw) });
  if (cf) loops.push({ cv: cf, e: Confetti(cf) });
  var doors = document.querySelector('.xm-doors');
  if (doors) { var dc = document.createElement('canvas'); dc.setAttribute('aria-hidden', 'true'); dc.setAttribute('data-xo-cf', mode === 'dec' ? '40' : '34'); doors.insertBefore(dc, doors.firstChild); loops.push({ cv: dc, e: Confetti(dc) }); }
  if (!loops.length || !('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (es) { es.forEach(function (en) { loops.forEach(function (l) { if (l.cv === en.target) { l.on = en.isIntersecting; if (l.on && !l.ok) { l.e.init(); l.ok = 1; } } }); }); }, { rootMargin: '100px' });
  loops.forEach(function (l) { io.observe(l.cv); });
  function frame(t) { if (!document.hidden) loops.forEach(function (l) { if (l.on && l.ok) l.e.tick(t); }); requestAnimationFrame(frame); }
  requestAnimationFrame(frame);
})();
