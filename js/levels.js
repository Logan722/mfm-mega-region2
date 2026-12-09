/* Play & Grow levels and Rank (Dawn approved Dec 9 2026; plan: claude.ai/artifact/PT4jkNfHUFkgSmKXLiRBS5).
   - "Level" = a level INSIDE one game. Pass a level to open the next; 1-3 stars; stars never block anything.
     Easy / Normal / Challenge are the thirds of each game's path; a new player picks where to start.
     After the last level: Mastery rounds (hardest settings, fresh content, never runs out).
   - "Rank" = the player's progress across ALL games (XP): Seeker ... Elder, 50 steps ("Disciple 3").
   - Streak: any finished game counts (not only wins); one free rest day a week; a weekly streak (3 of 7 days) beside it;
     a broken streak says "Welcome back", never "you broke your streak".
   - Fair play: a fully revealed answer earns 0 XP and never passes a level.
   - Saved on the device (localStorage 'mfm-lv'); a save code (netlify/functions/progress.mjs) brings it back.
   Games call: PGL.path(id, play) for the level screen, PGL.cfg(id, n) for that level's settings,
   PGL.card({...}) for the level result card, PGL.award({...}) + PGL.strip(info) on other result cards. */
(function () {
  'use strict';
  var X = window.PG; if (!X) return;
  var esc = X.esc, ls = X.ls;
  var KEY = 'mfm-levels';   /* not 'mfm-lv': games2.js keeps each game's last Easy/Normal/Challenge there */
  /* number of levels per game (the path); n > N = Mastery rounds */
  var N = { bquiz: 30, blitz: 15, connect: 30, wheel: 30, whoami: 20, build: 30, pairs: 15, catch: 15, cross: 30, tline: 20, emoji: 25, escape: 8 };
  var NAME = { bquiz: 'Quiz Climb', blitz: '60-second Blitz' };
  var RANKS = ['Seeker', 'Learner', 'Disciple', 'Servant', 'Steward', 'Watchman', 'Warrior', 'Overcomer', 'Pillar', 'Elder'];
  var BANDS = { easy: 'Easy', normal: 'Normal', challenge: 'Challenge' }, MULT = { easy: 1, normal: 1.25, challenge: 1.5 };

  function nameOf(id) { return NAME[id] || (window.GOTW && window.GOTW.G[id] ? window.GOTW.G[id].name : id); }
  function today() { return X.ctToday(); }
  function dayAdd(d, k) { return new Date(Date.parse(d + 'T12:00:00Z') + k * 864e5).toISOString().slice(0, 10); }
  function weekOf(d) { var t = new Date(Date.parse(d + 'T12:00:00Z')), wd = (t.getUTCDay() + 6) % 7; return dayAdd(d, -wd); }   /* Monday */

  /* ------------------------------------------------------------ state */
  function blank() { return { v: 1, g: {}, xp: 0, d: { last: null, n: 0, best: 0, rest: null, nd: 0, w: {} }, td: { day: null, ids: [] } }; }
  function get() { var s = ls(KEY); if (!s || s.v !== 1) s = blank(); s.g = s.g || {}; s.d = s.d || blank().d; s.d.w = s.d.w || {}; s.td = s.td || { day: null, ids: [] }; return s; }
  function put(s) { ls(KEY, s); }
  function gs(s, id) { return s.g[id] || (s.g[id] = { u: 1, s: {}, f: {}, m: 0 }); }

  /* ------------------------------------------------------------ levels */
  function total(id) { return N[id] || 0; }
  function band(id, n) { var t = total(id); if (!t || n > t) return 'challenge'; return n <= Math.ceil(t / 3) ? 'easy' : n <= Math.ceil(2 * t / 3) ? 'normal' : 'challenge'; }
  function bandStart(id, b) { var t = total(id); return b === 'easy' ? 1 : b === 'normal' ? Math.ceil(t / 3) + 1 : Math.ceil(2 * t / 3) + 1; }
  function passMark(id, n) { return n <= 3 ? 0.4 : band(id, n) === 'easy' ? 0.6 : 0.7; }   /* the first levels: nearly everyone passes */
  function starsFor(id, n, frac) { return frac >= 0.999 ? 3 : frac >= 0.8 ? 2 : frac >= passMark(id, n) - 1e-9 ? 1 : 0; }
  function cur(id) { var g = get().g[id]; return g ? g.u : 0; }   /* 0 = never started the path */
  function lerp(a, b, n, n0, n1) { return Math.round(a + (b - a) * Math.min(1, Math.max(0, (n - n0) / Math.max(1, n1 - n0)))); }

  /* each game's settings at level n (the design table in the plan) */
  var QTHEME = [['verse', 'Finish the verse'], ['who', 'Who said it?'], ['oni-books', 'Pastor Oni’s books'], ['promises', 'Promises of God'], ['mfm', 'MFM and our fathers'], ['prayer', 'Prayer in the Bible']];
  function cfg(id, n) {
    var b = band(id, n), t = total(id), M = n > t, c = { n: n, band: b, mastery: M };
    switch (id) {
      case 'bquiz':   /* 5 questions at Level 1 -> 10 by Level 10 -> 12 by 20; Challenge: 10 hard questions, less time */
        c.q = b === 'easy' ? lerp(5, 10, n, 1, 10) : b === 'normal' ? lerp(10, 12, n, 11, 20) : 10;
        c.diff = b; c.T = b === 'easy' ? 25 : b === 'normal' ? 20 : 15;
        if (!M && n % 5 === 0) { var th = QTHEME[(n / 5 - 1) % QTHEME.length]; c.pack = th[0]; c.theme = th[1]; }
        break;
      case 'blitz':   /* still 60 s; the target rises; a wrong answer costs 3 s from Level 6; hard statements only from 11 */
        c.target = M ? 25 : lerp(8, 25, n, 1, 15); c.penalty = n >= 6 ? 3 : 0; c.lv = n <= 5 ? 'easy' : n <= 10 ? 'normal' : 'challenge'; break;
      case 'connect':
        c.groups = n <= 5 ? 3 : 4; c.miss = n <= 5 ? 5 : n <= 12 ? 4 : 3; c.hint = n <= 20; break;   /* Challenge: no "One away" hint */
      case 'wheel':
        c.starter = n <= 5; c.wheels = n <= 5 ? 1 : n <= 20 ? 2 : 1; c.bonus = n <= 15 ? 0 : n <= 20 ? 2 : lerp(3, 4, n, 21, 30); c.hints = n <= 15 ? 3 : n <= 20 ? 2 : n <= 25 ? 1 : 0; break;
      case 'whoami':
        c.people = n <= 5 ? 3 : n <= 12 ? 4 : 3; c.choices = n <= 5 ? 4 : n <= 12 ? 6 : 0; c.type = n > 12; c.clues3 = n <= 5 ? 5 : n <= 12 ? 4 : 3; break;
      case 'build':
        c.verses = n <= 10 ? 3 : n <= 20 ? 4 : 3; c.split = n <= 10 ? 0 : n <= 20 ? 1 : 2; c.decoy = n > 10 ? 1 : 0; c.timer = n > 20 ? 75 : 0; break;
      case 'pairs':
        c.pairs = n <= 5 ? 6 : n <= 10 ? 8 : 10; c.flips = n <= 5 ? 0 : c.pairs * 2 + lerp(10, 4, n, 6, 15); c.secs = n > 10 ? lerp(90, 60, n, 11, 15) : 0; break;
      case 'catch':
        c.lv = n <= 3 ? 'k' : n <= 5 ? 'e' : n <= 10 ? 'n' : 'c'; c.speed = M ? 1.15 : 1 + ((n - 1) % 5) * 0.04; c.lives = c.lv === 'k' ? 0 : n <= 10 ? 3 : 2; c.rounds = 2; break;   /* lives 0 = no hearts lost on the first levels */
      case 'cross':
        c.pool = n <= 10 ? 'k' : n <= 20 ? 'e' : n <= 25 ? 'n' : 'c'; c.hints = n <= 10 ? 3 : n <= 20 ? 1 : 0; break;
      case 'tline':
        c.lv = n <= 3 ? 'k' : n <= 7 ? 'e' : n <= 14 ? 'n' : 'c'; c.events = n <= 3 ? 4 : n <= 7 ? 5 : n <= 14 ? 6 : 7; c.checks = n <= 3 ? 99 : n <= 7 ? 4 : n <= 14 ? 3 : 2; c.rounds = 2; break;   /* checks = tries at "Check the order" */
      case 'emoji':
        c.lv = n <= 4 ? 'k' : n <= 8 ? 'e' : n <= 16 ? 'n' : 'c'; c.items = n <= 4 ? 4 : n <= 16 ? 5 : 6; break;   /* choices and the clock come from the pool: 3, 4, 4, 6 choices */
      case 'escape':
        c.room = M ? ((n - 1) % t) + 1 : n; c.lv = M ? 'c' : n === 1 ? 'k' : n <= 3 ? 'e' : n <= 5 ? 'n' : 'c'; break;   /* one room a level; the room's locks get harder with the band */
    }
    return c;
  }

  /* ------------------------------------------------------------ Rank */
  function cum(k) { return 100 * (k - 1) + 10 * (k - 1) * (k - 2); }   /* XP to reach step k: 100 for step 2, +20 more per step after */
  function rank(xp) {
    var k = 1; while (k < 50 && cum(k + 1) <= xp) k++;
    var i = k < 5 ? 0 : Math.min(9, Math.floor(k / 5)), st = i === 0 ? 1 : i * 5;
    return { step: k, name: RANKS[i], sub: k - st + 1, label: RANKS[i] + ' ' + (k - st + 1), into: xp - cum(k), need: k < 50 ? cum(k + 1) - cum(k) : 0, next: k < 50 ? (function () { var j = k + 1, ii = j < 5 ? 0 : Math.min(9, Math.floor(j / 5)), s2 = ii === 0 ? 1 : ii * 5; return RANKS[ii] + ' ' + (j - s2 + 1); })() : '' };
  }

  /* ------------------------------------------------------------ streaks */
  function touchDay(s) {
    var d = s.d, T = today(), info = { streak: d.n, rested: false, back: false, first: false };
    if (d.last === T) return info;
    info.first = true;
    if (d.last === dayAdd(T, -1)) d.n++;
    else if (d.last === dayAdd(T, -2) && (!d.rest || d.rest < dayAdd(T, -7))) { d.n++; d.rest = dayAdd(T, -1); info.rested = true; }   /* one free rest day a week */
    else { info.back = !!d.last; d.n = 1; }
    d.last = T; d.best = Math.max(d.best || 0, d.n); d.nd = (d.nd || 0) + 1;
    var w = weekOf(T); d.w[w] = (d.w[w] || 0) + 1;
    var keys = Object.keys(d.w).sort(); while (keys.length > 12) delete d.w[keys.shift()];
    if (d.nd === 2) track('Return Visit', '2nd day'); else if (d.nd === 7) track('Return Visit', '7th day');
    info.streak = d.n; return info;
  }
  function weekStreak(s) {   /* weeks in a row with 3+ play days (this week counts once it has 3) */
    var w = weekOf(today()), n = 0, d = s.d.w; if ((d[w] || 0) < 3) w = dayAdd(w, -7);
    while ((d[w] || 0) >= 3) { n++; w = dayAdd(w, -7); } return n;
  }
  function track(ev, day) { try { if (window.plausible) window.plausible(ev, { props: { day: day } }); } catch (e) {} }

  /* ------------------------------------------------------------ XP */
  function runCount() { try { var k = +(sessionStorage.getItem('mfm-lv-run') || 0); sessionStorage.setItem('mfm-lv-run', k + 1); return k; } catch (e) { return 0; } }
  /* r: { id, n (level, 0 = not a level), frac 0..1, stars?, revealed, kind: 'level'|'play'|'story'|'team', diff?, replay? } */
  function award(r) {
    var s = get(), before = rank(s.xp), day = touchDay(s), parts = [], xp = 0, info = { id: r.id, n: r.n || 0 };
    if (s.td.day !== today()) s.td = { day: today(), ids: [] };
    var newGame = s.td.ids.indexOf(r.id) < 0; if (newGame) s.td.ids.push(r.id);
    if (r.n) {
      var g = gs(s, r.id), frac = Math.max(0, Math.min(1, r.frac || 0));
      var st = r.revealed ? 0 : (r.stars != null ? r.stars : starsFor(r.id, r.n, frac));
      var prev = g.s[r.n] || 0, wasPassed = g.u > r.n || prev > 0;
      info.stars = st; info.prev = prev; info.passed = st > 0; info.mark = passMark(r.id, r.n); info.band = band(r.id, r.n);
      if (st > 0) { if (st > prev) g.s[r.n] = st; if (g.u <= r.n) g.u = r.n + 1; g.f[r.n] = 0; if (r.n > total(r.id)) g.m = (g.m || 0) + 1; }
      else { g.f[r.n] = (g.f[r.n] || 0) + 1; }
      info.fails = g.f[r.n] || 0; info.next = g.u; info.unlocked = st > 0 && !wasPassed;
      if (!r.revealed) { xp = Math.round((50 + 50 * frac) * MULT[info.band] * (wasPassed ? 0.5 : 1)); parts.push(['level', xp]); }
    } else if (!r.revealed) {
      xp = r.kind === 'story' ? 75 : r.kind === 'team' ? 50 : Math.round((50 + 50 * Math.max(0, Math.min(1, r.frac || 0))) * (MULT[r.diff] || 1) * (r.replay ? 0.25 : 1));
      parts.push(['play', xp]);
    }
    if (xp > 0) {
      var k = runCount(); if (k > 0) { var kb = Math.round(xp * Math.min(0.5, 0.1 * k)); xp += kb; parts.push(['keep', kb]); }
      if (day.first) { var sb = Math.min(100, 20 * day.streak); xp += sb; parts.push(['streak', sb]); }
      if (newGame && s.td.ids.length === 3) { xp += 100; parts.push(['three', 100]); }
      if (r.gotw) { xp += 25; parts.push(['gotw', 25]); }
    }
    s.xp += xp; put(s);
    var after = rank(s.xp);
    info.xp = xp; info.parts = parts; info.rank = after; info.up = after.step > before.step; info.day = day; info.week = weekStreak(s); info.today = s.td.ids.length;
    if (info.up) track('Rank Up', after.name);
    sync();
    return info;
  }

  /* ------------------------------------------------------------ pieces of the result cards */
  function starRow(n, of) { var h = ''; for (var i = 0; i < 3; i++) h += '<i class="' + (i < n ? 'on' : '') + '" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m12 2.8 2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 16.7l-5.6 3.1 1.3-6.2L3 9.3l6.3-.7Z"/></svg></i>'; return '<div class="lv-stars" role="img" aria-label="' + n + ' of 3 stars">' + h + '</div>'; }
  function bar(rk) { var p = rk.need ? Math.round(100 * rk.into / rk.need) : 100; return '<span class="lv-bar" aria-hidden="true"><i style="width:' + p + '%"></i></span>'; }
  /* one compact line: +XP, Rank bar, streak */
  function strip(info) {
    if (!info) return '';
    var rk = info.rank, d = info.day;
    var st = d.back ? 'Welcome back!' : d.streak > 1 ? d.streak + '-day streak' + (d.rested ? ' (rest day used)' : '') : 'Day 1 of your streak';
    return '<div class="lv-strip' + (info.up ? ' up' : '') + '"><b class="lv-xp">' + (info.xp ? '+' + info.xp + ' XP' : 'No XP') + '</b>' +
      '<span class="lv-rk"><span class="lv-rn">' + esc(info.up ? 'New rank: ' + rk.label : rk.label) + '</span>' + bar(rk) + '<small>' + (rk.need ? (rk.need - rk.into) + ' XP to ' + esc(rk.next) : 'Top rank') + '</small></span>' +
      '<span class="lv-fire"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5c3.6 3.3 6 6.5 6 10.3a6 6 0 0 1-12 0c0-2.7 1.5-4.8 3-6.3.1 1.8 1 3 2.1 3.3C10.3 7.1 11 4.6 12 2.5Z"/></svg>' + esc(st) + '</span></div>';
  }
  /* games the player hasn't finished today, Game of the Week first */
  function keepGoing(id) {
    var s = get(), done = s.td.day === today() ? s.td.ids : [], T = today(), G = window.GOTW ? window.GOTW.G : {}, gw = X.gotwId ? X.gotwId() : null;
    var ids = ['wheel', 'bquiz', 'connect', 'cross', 'whoami', 'build', 'pairs', 'catch', 'tline', 'emoji', 'escape'].filter(function (g) { return G[g] && X.games[g] && (!G[g].from || G[g].from <= T) && g !== id && done.indexOf(g) < 0 && !(id === 'blitz' && g === 'bquiz'); });
    if (gw && ids.indexOf(gw) > 0) { ids.splice(ids.indexOf(gw), 1); ids.unshift(gw); }
    return ids[0] || null;
  }
  function verseBox(v) {
    if (!v || !v.r) return '';
    if (v.v && (v.v.replace(/[^a-z0-9]/gi, '').toLowerCase().indexOf(v.r.replace(/[^a-z0-9]/gi, '').toLowerCase()) === 0 || v.v.length < 25)) v = { r: v.r, u: v.u };   /* a real verse or note only, never the reference twice */
    return '<a class="lv-verse" href="' + esc(v.u || ('https://www.biblegateway.com/passage/?search=' + encodeURIComponent(v.r) + '&version=KJV')) + '" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/></svg><span>' + (v.v ? '&ldquo;' + esc(v.v.length > 110 ? v.v.slice(0, 107).replace(/\s+\S*$/, '') + '…' : v.v) + '&rdquo; ' : 'Read it in your Bible: ') + '<b>' + esc(v.r) + '</b></span></a>';
  }
  /* the level result card.
     o: { id, n, big (html), line, frac, stars?, revealed, verse {r,v,u}, review (html for "See the answers"), shareLine, grid,
          retry(), next(n), lbHtml?, gotw } */
  function card(o) {
    var info = award({ id: o.id, n: o.n, frac: o.frac, stars: o.stars, revealed: o.revealed, kind: 'level', gotw: o.gotw });
    if (o.lb && X.get()) { var gs0 = X.get(); gs0.lb = o.lb; gs0.added = false; X.addScore(); }   /* non-daily games: a level counts on the weekly board too */
    var t = total(o.id), M = o.n > t, nm = nameOf(o.id), lvl = M ? 'Mastery round' : 'Level ' + o.n;
    var head = info.passed ? (M ? 'Mastery round done!' : info.unlocked ? 'Level ' + o.n + ' passed!' : 'Level ' + o.n + ' done!') : o.revealed ? 'Answer shown, so this one doesn’t count' : 'Not yet. Try again!';
    var sub = o.line || '';
    if (!info.passed && !o.revealed) sub += (sub ? ' ' : '') + 'You need ' + Math.round(info.mark * 100) + '% to pass.';
    var share = 'MFM Play & Grow — ' + nm + ' ' + lvl + ': ' + starTxt(info.stars) + (o.shareLine ? ' ' + o.shareLine : '') + (o.grid ? '\n' + o.grid : '') + '\nCan you climb higher? ' + X.SITE + '/' + (o.id === 'blitz' ? 'bquiz' : o.id);
    var kg = keepGoing(o.id), kgName = kg ? nameOf(kg) : '';
    var nextBtn = info.passed ? '<button type="button" class="pg-btn gold lv-next" data-focus>' + (info.next > t ? 'Mastery round' : 'Next: Level ' + info.next) + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>'
      : '<button type="button" class="pg-btn gold lv-retry" data-focus>Try again</button>';
    var second = !info.passed && info.fails >= 3 && o.n <= t ? '<button type="button" class="pg-btn ghost lv-skip">Skip to Level ' + (o.n + 1) + '</button>'
      : info.passed && Math.max(info.stars, info.prev) < 3 ? '<button type="button" class="pg-btn ghost lv-retry">Play again for 3 stars</button>' : '<button type="button" class="pg-btn ghost lv-path">All levels</button>';
    X.frame('<div class="st-confetti" aria-hidden="true"></div><div class="st-card st-res lv-res' + (info.passed ? ' won' : '') + '"><p class="st-k">' + esc(nm + ' · ' + lvl) + '</p>' + starRow(info.stars) +
      (o.big ? '<div class="gx-big">' + o.big + '</div>' : '') + '<h2 class="st-rank">' + esc(head) + '</h2>' + (sub ? '<p class="st-msg">' + esc(sub) + '</p>' : '') +
      verseBox(o.verse) + strip(info) + (o.lbHtml || '') +
      '<div class="st-acts">' + nextBtn + '<a class="pg-btn green" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(share) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3Z"/></svg>Share</a></div>' +
      '<div class="st-acts two">' + second + (kg ? '<button type="button" class="pg-btn ghost lv-keep">Keep going: ' + esc(kgName) + '</button>' : '<button type="button" class="pg-btn ghost lv-more">More games</button>') + '</div>' +
      (o.review ? '<button type="button" class="lv-rev">See the answers</button>' : '') + '</div>', 'done');
    if (info.passed) X.confetti();
    var st = document.getElementById('play-app');
    function on(sel, fn) { var e = st.querySelector(sel); if (e) e.addEventListener('click', fn); }
    on('.lv-next', function () { o.next(info.next); });
    st.querySelectorAll('.lv-retry').forEach(function (b) { b.addEventListener('click', function () { o.retry ? o.retry() : o.next(o.n); }); });
    on('.lv-skip', function () { skip(o.id, o.n); o.next(o.n + 1); });
    on('.lv-path', function () { X.start(o.id === 'blitz' ? 'bquiz' : o.id); });
    on('.lv-keep', function () { X.set(null); X.start(kg); });
    on('.lv-more', function () { X.close(); X.scrollToId('games'); });
    on('.lv-rev', function () { review(o.review); });
    return info;
  }
  function starTxt(n) { return n ? new Array(n + 1).join('⭐') : 'not yet'; }
  function review(html, title) {
    var st = document.getElementById('play-app'), box = document.createElement('div');
    box.className = 'gx-howbox lv-revbox'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', title || 'The answers');
    box.innerHTML = '<div class="gx-howin lv-revin"><h3>' + esc(title || 'The answers') + '</h3><div class="lv-revbody">' + html + '</div><button type="button" class="pg-btn gold gx-howok">Close</button></div>';
    st.appendChild(box); var ok = box.querySelector('.gx-howok'); setTimeout(function () { try { ok.focus(); } catch (e) {} }, 30);
    ok.addEventListener('click', function () { box.remove(); }); box.addEventListener('click', function (e) { if (e.target === box) box.remove(); });
  }
  function skip(id, n) { var s = get(), g = gs(s, id); if (g.u <= n) g.u = n + 1; put(s); sync(); }

  /* ------------------------------------------------------------ the level screen of one game */
  /* play(n) starts level n. First visit: choose where to start (Easy, Normal or Challenge). */
  function path(id, play, opt) {
    opt = opt || {};
    var s = get(), g = s.g[id], t = total(id), nm = nameOf(id);
    X.set({ title: nm, pts: 0, ext: true }); X.open();
    if (!g) {
      X.frame('<div class="st-card gx-choose lv-start"><p class="st-k">' + esc(nm) + '</p><h2 class="st-h">Where would you like to start?</h2><p class="st-fine">' + t + ' levels. Each one gets a little harder, and you can go back to any level you have opened.</p>' +
        '<div class="lv-grid n3">' + ['easy', 'normal', 'challenge'].map(function (b, k) { return '<button type="button" class="lv-b lv-' + b.charAt(0) + '" data-band="' + b + '"' + (k === 0 ? ' data-focus' : '') + '><b>' + BANDS[b] + '</b><small>From Level ' + bandStart(id, b) + '</small></button>'; }).join('') + '</div>' +
        (opt.back ? '<div class="gx-row"><button type="button" class="pg-btn ghost lv-back">Back</button></div>' : '') + '</div>');
      document.querySelectorAll('#play-app [data-band]').forEach(function (b) { b.addEventListener('click', function () { var s2 = get(), g2 = gs(s2, id); g2.u = bandStart(id, b.getAttribute('data-band')); put(s2); play(g2.u); }); });
      var bk = document.querySelector('#play-app .lv-back'); if (bk) bk.addEventListener('click', opt.back);
      return;
    }
    var u = g.u, cols = t > 20 ? 6 : 5, starsAll = Object.keys(g.s).reduce(function (a, k) { return a + g.s[k]; }, 0);
    var cells = ''; for (var n = 1; n <= t; n++) { var open = n <= u, ss = g.s[n] || 0; cells += '<button type="button" class="lv-cell b-' + band(id, n).charAt(0) + (n === Math.min(u, t) ? ' now' : '') + (ss ? ' done' : '') + '" data-lv="' + n + '"' + (open ? '' : ' disabled') + ' aria-label="Level ' + n + (open ? (ss ? ', ' + ss + ' stars' : '') : ', locked') + '"><b>' + n + '</b>' + (ss ? '<small>' + new Array(ss + 1).join('★') + '</small>' : '') + '</button>'; }
    var nextN = u > t ? t + 1 : u;
    X.frame('<div class="st-card gx-choose lv-path"><p class="st-k">' + esc(nm) + ' · ' + starsAll + ' ★</p><h2 class="st-h">' + (u > t ? 'All ' + t + ' levels passed!' : 'Level ' + u + ' of ' + t) + '</h2>' +
      '<button type="button" class="pg-btn gold lv-go" data-lv="' + nextN + '" data-focus>' + (u > t ? 'Play a Mastery round' : 'Play Level ' + u) + '</button>' +
      '<div class="lv-cells" style="grid-template-columns:repeat(' + cols + ',1fr)">' + cells + '</div>' +
      '<p class="lv-key"><span class="b-e">Easy</span><span class="b-n">Normal</span><span class="b-c">Challenge</span></p>' +
      (opt.back ? '<div class="gx-row"><button type="button" class="pg-btn ghost lv-back">Back</button></div>' : '') + '</div>');
    document.querySelectorAll('#play-app [data-lv]').forEach(function (b) { b.addEventListener('click', function () { play(+b.getAttribute('data-lv')); }); });
    var bk2 = document.querySelector('#play-app .lv-back'); if (bk2) bk2.addEventListener('click', opt.back);
  }
  /* small label for buttons and tiles: "Level 7" (or "Start at Level 1") */
  function label(id) { var u = cur(id), t = total(id); return !u ? 'Start at Level 1' : u > t ? 'Mastery rounds' : 'Level ' + u + ' of ' + t; }

  /* ------------------------------------------------------------ save code + leaderboard sync */
  function dev() { var d = ls('mfm-quiz-dev'); if (typeof d !== 'string' || !d) { d = ''; for (var i = 0; i < 20; i++) d += 'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 36)]; ls('mfm-quiz-dev', d); } return d; }
  var syncT = null;
  function sync() {
    clearTimeout(syncT); syncT = setTimeout(function () {
      var p = X.player && X.player(), d = dev(); if (!d) return;
      var s = get(); if (!s.code && (!p || p.guest)) return;   /* named players (or anyone who made a save code) are kept on the server */
      fetch('/.netlify/functions/progress', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ act: 'save', dev: d, st: slim(s), code: s.code || undefined }) })
        .then(function (r) { return r.json(); }).then(function (j) { if (j && j.code) { var s2 = get(); s2.code = j.code; put(s2); } }).catch(function () {});
    }, 1500);
  }
  function slim(s) { return { v: 1, g: s.g, xp: s.xp, d: { last: s.d.last, n: s.d.n, best: s.d.best, rest: s.d.rest, nd: s.d.nd, w: s.d.w } }; }
  function merge(a, b) {   /* keep the best of both */
    var o = get(); if (!b || b.v !== 1) return o;
    o.xp = Math.max(o.xp || 0, b.xp || 0);
    Object.keys(b.g || {}).forEach(function (id) { var x = gs(o, id), y = b.g[id]; x.u = Math.max(x.u || 1, y.u || 1); x.m = Math.max(x.m || 0, y.m || 0); Object.keys(y.s || {}).forEach(function (k) { x.s[k] = Math.max(x.s[k] || 0, y.s[k]); }); });
    if (b.d) { if ((b.d.last || '') > (o.d.last || '')) { o.d.last = b.d.last; o.d.n = b.d.n; o.d.rest = b.d.rest; } else if (b.d.last === o.d.last) o.d.n = Math.max(o.d.n, b.d.n); o.d.best = Math.max(o.d.best || 0, b.d.best || 0); o.d.nd = Math.max(o.d.nd || 0, b.d.nd || 0); Object.keys(b.d.w || {}).forEach(function (k) { o.d.w[k] = Math.max(o.d.w[k] || 0, b.d.w[k]); }); }
    return o;
  }
  function makeCode() {
    var d = dev(); if (!d) return Promise.reject();
    return fetch('/.netlify/functions/progress', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ act: 'save', dev: d, st: slim(get()), code: get().code || true }) })
      .then(function (r) { return r.json(); }).then(function (j) { if (!j || !j.code) throw j; var s = get(); s.code = j.code; put(s); return j.code; });
  }
  function useCode(code) {
    return fetch('/.netlify/functions/progress?code=' + encodeURIComponent(String(code).toUpperCase().replace(/[^A-Z0-9]/g, '')), { cache: 'no-store' })
      .then(function (r) { return r.json(); }).then(function (j) { if (!j || !j.st) throw j; var o = merge(null, j.st); o.code = j.code; put(o); sync(); return o; });
  }
  /* the "Your rank" card on /play + the save-code sheet */
  function storyXp() {   /* Bible Stories chapters (their own pages) leave a note; the first finish of each chapter earns Rank XP here */
    try { var q = JSON.parse(localStorage.getItem('mfm-story-xp') || '[]'); localStorage.removeItem('mfm-story-xp'); q.slice(0, 10).forEach(function () { award({ id: 'story', kind: 'story', frac: 1 }); }); } catch (e) {}
  }
  function hub() {
    storyXp();
    var s0 = get();
    document.querySelectorAll('.pg-games .pg-tile[data-game]').forEach(function (t) {
      var id = t.getAttribute('data-game'); if (!N[id]) return; var u = cur(id), art = t.querySelector('.pg-art'), tag = t.querySelector('.lv-tag'); if (!art) return;
      if (!tag) { tag = document.createElement('span'); tag.className = 'lv-tag'; art.appendChild(tag); }
      tag.textContent = u ? (u > total(id) ? 'Mastery' : 'Level ' + u) : ''; tag.hidden = !u;
    });
    var el = document.querySelector('[data-rank-card]');
    if (!el) { var at = document.querySelector('.hv2-copy .pg-next'); if (!at) return; el = document.createElement('div'); el.className = 'rk-card'; el.setAttribute('data-rank-card', ''); el.hidden = true; at.insertAdjacentElement('afterend', el); }
    if (!s0.xp) { el.hidden = true; return; }   /* first-time visitors see the plain hero */
    var s = s0, rk = rank(s.xp), d = s.d, T = today(), streakOn = d.last === T || d.last === dayAdd(T, -1) || (d.last === dayAdd(T, -2) && (!d.rest || d.rest < dayAdd(T, -7)));
    var n = streakOn ? d.n : 0, wk = weekStreak(s), td = s.td.day === T ? s.td.ids.length : 0;
    el.hidden = false;
    el.innerHTML = '<div class="rk-top"><span class="rk-badge" aria-hidden="true">' + (rk.step) + '</span><span class="rk-t"><small>Your rank</small><b>' + esc(rk.label) + '</b>' + bar(rk) + '<small>' + (rk.need ? (rk.need - rk.into) + ' XP to ' + esc(rk.next) : 'Top rank reached') + '</small></span></div>' +
      '<div class="rk-row"><span><b>' + Math.min(td, 3) + ' of 3</b><small>games today' + (td >= 3 ? ' ✓' : '') + '</small></span><span><b>' + n + '</b><small>day streak</small></span><span><b>' + wk + '</b><small>week streak</small></span></div>' +
      '<button type="button" class="rk-code">' + (s.code ? 'Your save code: <b>' + esc(s.code) + '</b>' : 'Keep my progress on another phone') + '</button>';
    el.querySelector('.rk-code').addEventListener('click', codeSheet);
  }
  function codeSheet() {
    var s = get(), st = document.createElement('div');
    st.className = 'rk-sheet'; st.setAttribute('role', 'dialog'); st.setAttribute('aria-modal', 'true'); st.setAttribute('aria-label', 'Save code');
    st.innerHTML = '<div class="rk-in"><h3>Keep your progress</h3><p>Your levels and rank are saved on this phone. A save code brings them back on a new phone or after the browser is cleared.</p>' +
      '<p class="rk-mine">' + (s.code ? 'Your code: <b>' + esc(s.code) + '</b>' : '<button type="button" class="pg-btn gold rk-make">Make my save code</button>') + '</p>' +
      '<form class="rk-use"><label for="rk-c">Have a code from another phone?</label><span><input id="rk-c" name="c" maxlength="8" autocomplete="off" autocapitalize="characters" placeholder="e.g. K7M2QX"><button type="submit" class="pg-btn light">Use it</button></span><small class="rk-msg" aria-live="polite"></small></form>' +
      '<button type="button" class="pg-btn ghost rk-x">Close</button></div>';
    document.body.appendChild(st);
    var msg = st.querySelector('.rk-msg');
    st.querySelector('.rk-x').addEventListener('click', function () { st.remove(); });
    st.addEventListener('click', function (e) { if (e.target === st) st.remove(); });
    var mk = st.querySelector('.rk-make'); if (mk) mk.addEventListener('click', function () { mk.disabled = true; mk.textContent = 'Making your code…'; makeCode().then(function (c) { st.querySelector('.rk-mine').innerHTML = 'Your code: <b>' + esc(c) + '</b> (write it down)'; hub(); }, function () { mk.disabled = false; mk.textContent = 'Couldn’t reach the server. Try again'; }); });
    st.querySelector('.rk-use').addEventListener('submit', function (e) { e.preventDefault(); var c = e.target.c.value; if (!c) return; msg.textContent = 'Checking…'; useCode(c).then(function () { msg.textContent = 'Done! Your levels and rank are back.'; hub(); }, function () { msg.textContent = 'That code wasn’t found. Check it and try again.'; }); });
  }

  window.PGL = { N: N, total: total, band: band, cfg: cfg, cur: cur, label: label, path: path, card: card, award: award, strip: strip, rank: rank, get: get, hub: hub, nameOf: nameOf, xp: function () { return get().xp; }, keepGoing: keepGoing, starsFor: starsFor, review: review };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hub); else hub();
  setTimeout(hub, 1500);   /* the shelf tiles are added after load */
})();
