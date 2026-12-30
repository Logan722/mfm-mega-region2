/* Play & Grow — the newer games (Dawn, Nov 28 2026).
   One new game a Monday, each starting as Game of the Week (js/gotw.js DEBUT): Mini Crossword (Dec 7), Timeline (Dec 14),
   Emoji Bible (Dec 21), Escape Room (Dec 28). Every game is for all ages: Easy, Normal and Challenge. Dawn, Dec 7: no Kids level anywhere (Easy is for children);
   the old Kids content still feeds Easy, and a saved or linked Kids choice opens as Easy.
   A game's tile only appears on the Monday it comes out (no "coming soon" cards). Content: /js/games/<id>.json, built
   and checked against the KJV by tools/bank/gen/gen_<id>.py. */
(function () {
  var X = window.PG, W = window.GOTW; if (!X || !X.lib || !W) return;
  var L = X.lib, esc = X.esc, ls = X.ls, fmt = X.fmt, G = W.G, ICON = W.ICON;
  var NEW = ['emoji', 'tline', 'cross', 'escape', 'catch', 'more', 'said', 'sort'];

  /* ---------------------------------------------------------------- how to play */
  X.HOW.emoji = ['Look at the emojis. They tell a Bible story, a person, a verse, or a book by the G.O. or Pastor Oni.', 'Tap the answer you think it is. Faster answers earn more points.', 'Then read where it comes from: the verse (KJV) or the book.'];
  X.HOW.tline = ['You get the events of a Bible story, out of order.', 'Tap two cards to swap them until they are in the order they happened, then press Check.', 'Green cards are in the right place. Fewer checks = more points. Every card shows where it comes from.'];
  X.HOW.cross = ['A small crossword with Bible words. Tap a square, then type (or use the letters below).', 'Tap the clue bar to switch between Across and Down. On Normal and Challenge, one clue comes from the ministry.', 'Every word you get right adds points straight away; longer words are worth more. Letters you show earn nothing. One new puzzle a day for each level.'];
  X.HOW.more = ['Two cards, each with something the Bible counts: years, people, days. A few come from the ministry.', 'Tap the card with the bigger number. On Challenge, read the question: sometimes it asks which is less.', 'Then see both numbers and read the verse (KJV). Right answers in a row earn a bonus.'];
  X.HOW.said = ['A line from the Bible (KJV) appears on the card. A few are verses the ministry stands on.', 'Tap the person who said it: two choices on Easy, three on Normal, four on Challenge.', 'Then read the verse and who it was said to. Right answers in a row earn a bonus.'];
  X.HOW.sort = ['A card appears: a person, a thing or a line from the Bible (KJV).', 'Tap the group it belongs to. The two groups stay the same for the whole round.', 'Then read the verse. Right answers in a row earn a bonus. Normal and Challenge are timed and end with a verse the ministry stands on.'];
  X.HOW.escape = ['You are locked in a room from a Bible story or the ministry. Each lock opens with an answer from the scripture or the book.', 'Read the clue and the verse, then enter the code. Hints help, but cost points.', 'Open every lock to escape. A new room every Monday. Play together on one phone, too.'];

  /* ---------------------------------------------------------------- levels (same four in every new game) */
  var LV = {
    k: { name: 'Easy', line: 'Bigger buttons, more time, hints', mult: 0.7 },   /* never shown as "Kids" (Dawn, Dec 7); the easiest pool, used by the first levels */
    e: { name: 'Easy', line: 'Well-known stories', mult: 0.7 },
    n: { name: 'Normal', line: 'A real test', mult: 0.85 },
    c: { name: 'Challenge', line: 'Less time, harder, speed bonus', mult: 1 }
  };
  var LV_ORDER = ['e', 'n', 'c'];
  X.LV = LV;
  function lvLast(id) { var v = (ls('mfm-lv') || {})[id]; return LV[v] && v !== 'k' ? v : 'e'; }
  function lvSave(id, v) { var o = ls('mfm-lv') || {}; o[id] = v; ls('mfm-lv', o); }
  function pickLevel(id, go) {
    L.ensureOpen(); L.setS({ title: G[id].name }); var last = lvLast(id);
    L.frame('<div class="st-card gx-choose lv-pick"><div class="gx-ico c-' + id + '">' + ICON[id] + '</div><p class="st-k">' + esc(G[id].name) + '</p><h2 class="st-h">Choose your level</h2>' +
      '<div class="lv-grid n3">' + LV_ORDER.map(function (k) { return '<button type="button" class="lv-b lv-' + k + (k === last ? ' on' : '') + '" data-lv="' + k + '"' + (k === last ? ' data-focus' : '') + '><b>' + LV[k].name + '</b><small>' + LV[k].line + '</small></button>'; }).join('') + '</div>' +
      '<p class="st-fine">Challenge can score the most.</p></div>');
    L.bindAll('[data-lv]', function (b) { var v = b.getAttribute('data-lv'); lvSave(id, v); go(v); });
  }
  function lvRadios(id) { var last = lvLast(id); return '<fieldset class="tm-n lv-r"><legend>Level</legend>' + LV_ORDER.map(function (k) { return '<label><input type="radio" name="lv" value="' + k + '"' + (k === last ? ' checked' : '') + '><span>' + LV[k].name + '</span></label>'; }).join('') + '</fieldset>'; }
  function lvRead(id) { return function (f) { var v = (f.querySelector('input[name=lv]:checked') || {}).value || 'e'; lvSave(id, v); return { lv: v }; }; }
  /* the game's intro: Solo -> level -> play; Team -> teams + level -> play */
  function intro(id, solo, team, soloLabel, teamOpts, lvl) {
    if (W.out(id)) { soon(id); return; }
    var daily = { cross: 1, escape: 1 }[id];   /* Dawn, Dec 9: solo play is the level path; a daily or weekly puzzle stays, one for everyone (Normal). Teams keep Easy / Normal / Challenge */
    L.chooser(id, daily ? function () { solo('n'); } : null, team, soloLabel, lvl,   /* lvl: the game's level path (Dec 9 2026) */
      team ? function () { L.teamSetup(id, team, Object.assign({ extra: lvRadios(id), read: lvRead(id) }, teamOpts || {})); } : false);   /* Solo / Team first (Dawn, Dec 9) */
    L.firstHelp(id);
  }
  function soon(id) {
    L.ensureOpen(); L.setS({ title: G[id].name });
    var d = new Date(G[id].from + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' });
    L.frame('<div class="st-card gx-choose"><div class="gx-ico c-' + id + '">' + ICON[id] + '</div><p class="st-k">New game</p><h2 class="st-h">' + esc(G[id].name) + '</h2><p class="st-fine">Opens ' + esc(d) + ' at 9:00 AM Central, as the Game of the Week.</p><button type="button" class="pg-btn light wide gx-more">See the other games</button></div>');
    L.bind('.gx-more', function () { X.close(); X.scrollToId('games'); });
  }
  function pts(lv, raw) { return Math.round(raw * LV[lv].mult); }
  function kidsCls(lv) { return lv === 'k' ? 'lv-kids' : ''; }

  /* ---------------------------------------------------------------- tiles: a new game's tile appears on its Monday */
  function relAt(d) { return Date.parse(d + 'T15:00:00Z'); }   /* 9:00 AM Central */
  function tiles() {
    var grid = document.querySelector('.gg .gg-grid'); if (!grid) return;
    NEW.slice().reverse().forEach(function (id) {
      var g = G[id]; if (!g || grid.querySelector('[data-game="' + id + '"]') || Date.now() < relAt(g.from)) return;
      var isNew = Date.now() < relAt(g.from) + 7 * 864e5;
      var a = document.createElement('article'); a.className = 'pg-tile gt c-' + id + (isNew ? ' is-new' : ''); a.setAttribute('data-game', id);
      a.innerHTML = '<div class="pg-art"><span class="gw-tag" hidden>Game of the Week</span>' + (isNew ? '<span class="gt-new"><i></i>New this week</span>' : '') + '<span class="gt-ico" data-ico="' + id + '">' + ICON[id] + '</span></div><div class="pg-body"><h3>' + esc(g.name) + '</h3><p>' + esc(g.line) + '</p><div class="gt-badges">' + g.badges.map(function (b) { return '<span>' + esc(b) + '</span>'; }).join('') + '</div><button type="button" class="pg-btn dark" data-mode="' + id + '">Play</button></div>';
      grid.insertBefore(a, grid.firstChild);
    });
    if (X.paintGotw) X.paintGotw();
  }
  /* ---------------------------------------------------------------- the shelf: 7 at a time (Dawn, Nov 28 2026)
     the live room + 6 game tiles. Fixed: Bible Stories, Mini Crossword (once it is out), the live room. The other tiles change
     every Monday: the Game of the Week + the games most played last week (the leaderboard picks them; same rule in
     netlify/functions/leaderboard.mjs). The others rest and can come back. */
  var FIXED = ['story', 'cross'], TILES = 6, SHELF_START = { '2026-11-30': ['bquiz', 'catch', 'connect', 'whoami'] };
  function shelfIds() {
    var g = X.gotwId(), fixed = FIXED.filter(function (x) { return G[x] && !W.out(x); });
    var ok = function (x) { return G[x] && !G[x].gone && !W.out(x) && FIXED.indexOf(x) < 0 && x !== g; };
    var pop = (X.serverShelf || SHELF_START[W.monday()] || []).map(function (x) { return x === 'word' ? 'catch' : x; }).filter(ok);
    var O = W.ORDER.concat(NEW), at = Math.max(0, O.indexOf(g)), rest = O.slice(at + 1).concat(O.slice(0, at)).filter(function (x) { return ok(x) && pop.indexOf(x) < 0; });
    var out = [g]; fixed.forEach(function (x) { if (out.indexOf(x) < 0) out.push(x); });
    /* the server's shelf is the whole shelf: never pad it with last week's games (Dawn, Dec 7-8: everything else new every week) */
    (X.serverShelf ? pop : pop.concat(rest)).forEach(function (x) { if (out.length < TILES && out.indexOf(x) < 0) out.push(x); });
    out.splice(out.indexOf('story'), 1); out.push('story');   /* Game of the Week first, Bible Stories last */
    return out;
  }
  X.shelfIds = shelfIds;
  X.paintShelf = function () {
    var grid = document.querySelector('.gg .gg-grid'); if (!grid) return;
    var ids = shelfIds();
    grid.querySelectorAll('.gt').forEach(function (t) { t.classList.toggle('gt-rest', ids.indexOf(t.getAttribute('data-game')) < 0); });
    ids.slice().reverse().forEach(function (id) { var t = grid.querySelector('.gt[data-game="' + id + '"]'); if (t) grid.insertBefore(t, grid.firstChild); });
    grid.setAttribute('data-n', ids.length);
    var h = document.getElementById('pg-games-h'), N = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'][ids.length + 1];   /* the tiles + the live room */
    if (h && N) h.textContent = N + ' ways to play';
  };
  tiles();
  X.paintShelf();

  /* ================================================================ Emoji Bible */
  var EM_N = 6, EM_T = { k: 0, e: 30, n: 20, c: 15 }, EM_OPT = { k: 3, e: 4, n: 4, c: 6 };
  var EM_POOL = { k: ['k'], e: ['e', 'k'], n: ['n', 'e'], c: ['c', 'n'] };
  X.games.emoji = function () { intro('emoji', function (lv) { emStart(lv, null); }, function (o) { emStart(o.T.opt.lv, o); }, 'Play 6 puzzles', { perLabel: 'Puzzles per team', pers: [2, 3, 5] }, function (n) { emStart(window.PGL.cfg('emoji', n).lv, null, n); }); };
  function emPick(d, lv, n) {
    /* mostly this level, two from the level below; never two from the same story in one round; rarely a repeat */
    var lo = EM_POOL[lv][1], own = d.filter(function (x) { return x.l === lv; }), low = lo ? d.filter(function (x) { return x.l === lo; }) : [];
    var a = L.seenPick('mfm-em-' + lv, own.length, Math.min(own.length, n + 4), Math.random).map(function (i) { return own[i]; });
    var b = low.length ? L.seenPick('mfm-em-' + lo, low.length, Math.min(low.length, 4), Math.random).map(function (i) { return low[i]; }) : [];
    var nOwn = b.length ? n - Math.min(2, Math.floor(n / 3)) : n, out = [], gs = {};
    function add(x) { if (out.length < n && !gs[x.g] && out.indexOf(x) < 0) { out.push(x); gs[x.g] = 1; } }
    a.forEach(function (x) { if (out.length < nOwn) add(x); }); b.forEach(add); a.forEach(add);
    return L.shuffle(out);
  }
  function emOpts(d, p, lv) {
    var near = lv === 'k' || lv === 'e' ? { k: 1, e: 1 } : { e: 1, n: 1, c: 1 };
    var same = d.filter(function (x) { return x.k === p.k && x.a !== p.a && (near[x.l] || p.k === 'B') && x.g !== p.g; });   /* books: any other book title */
    return L.shuffle(L.shuffle(same).slice(0, EM_OPT[lv] - 1).map(function (x) { return x.a; }).concat([p.a]));
  }
  function emStart(lv, team, lvn) {
    L.loadingCard();
    L.load('emoji').then(function (d) {
      var list, c = lvn && window.PGL ? window.PGL.cfg('emoji', lvn) : null;   /* levels (Dec 9 2026): 4 puzzles, then 5, then 6; the pool gets harder by band */
      if (team) { var T = team.T; if (!T.emList || T.turn === 0) T.emList = emPick(d, lv, T.per * T.teams.length); list = [T.emList[T.turn % T.emList.length]]; }   /* one puzzle a turn */
      else list = emPick(d, lv, c ? c.items : EM_N);
      L.setS({ lvl: lvn || 0, c: c, title: lvn ? (c.mastery ? 'Mastery round' : 'Level ' + lvn) : 'Emoji Bible · ' + LV[lv].name, today: L.today(), d: d, lv: lv, list: list, i: 0, team: team, right: 0, n: list.length, marks: [], grid: [] });
      emNext();
    }, L.loadFail);
  }
  function emNext() {
    var s = L.S(), p = s.list[s.i]; s.p = p; s.opts = emOpts(s.d, p, s.lv); s.wrong = []; s.over = false; s.hint = false; s.t0 = Date.now(); s.phase = 'em';
    emFrame(); L.clearAll();
    if (EM_T[s.lv]) L.every(function () {
      var left = EM_T[s.lv] - (Date.now() - s.t0) / 1000, bar = document.querySelector('#play-app .em-time i'), tx = document.querySelector('#play-app .em-time b');
      if (bar) bar.style.width = Math.max(0, left / EM_T[s.lv] * 100) + '%'; if (tx) tx.textContent = Math.max(0, Math.ceil(left));
      if (left <= 0 && !s.over) { L.clearAll(); emDone(false, 'Time is up'); }
    }, 200);
  }
  function emWorth(s) {
    if (s.lv === 'k') return pts('k', s.wrong.length ? 100 : 200);   /* no timer for Kids: right first time = the same as a fast Easy answer */
    var t = EM_T[s.lv], left = Math.max(0, t - (Date.now() - s.t0) / 1000);
    return pts(s.lv, 100 + Math.round(100 * left / t) - (s.hint ? 50 : 0));
  }
  function emFrame() {
    var s = L.S(), p = s.p, kids = s.lv === 'k';
    L.frame((s.team ? L.teamBar(s.team.T, s.team.T.turn % s.team.T.teams.length) : '') + '<div class="st-card ng em ' + kidsCls(s.lv) + '">' + L.helpBtn('emoji') +
      '<p class="st-k">' + (s.list.length > 1 ? (s.i + 1) + ' of ' + s.list.length : 'Emoji Bible') + ' &middot; ' + (s.lvl ? (s.c.mastery ? 'Mastery round' : 'Level ' + s.lvl) : LV[s.lv].name) + '</p>' +
      '<p class="em-q">' + ({ S: 'Which Bible story is this?', V: 'Which verse is this?', P: 'Who is this?', B: 'Which ministry book is this?' })[p.k] + '</p>' +
      '<div class="em-clue" aria-label="Emoji clue">' + esc(p.e) + '</div>' +
      (EM_T[s.lv] && !s.over ? '<div class="em-time" aria-hidden="true"><span><i></i></span><b>' + EM_T[s.lv] + '</b></div>' : '') +
      (s.over ? emReveal(s) : '') +
      '<div class="wa-opts em-opts n' + s.opts.length + '">' + s.opts.map(function (o) { var bad = s.wrong.indexOf(o) >= 0, good = s.over && o === p.a; return '<button type="button" class="wa-o em-o' + (bad ? ' bad' : '') + (good ? ' good' : '') + '" data-o="' + esc(o) + '"' + (bad || s.over ? ' disabled' : '') + '>' + esc(o) + '</button>'; }).join('') + '</div>' +
      '<p class="gx-msg" aria-live="polite"></p>' +
      (s.over ? '<button type="button" class="pg-btn gold wide em-next" data-focus>' + (s.i < s.list.length - 1 ? 'Next puzzle' : s.team ? 'Done' : 'See my score') + '</button>'
        : (kids || s.lv === 'e') ? '<button type="button" class="pg-btn ghost em-hint"' + (s.hint ? ' disabled' : '') + '>' + (s.hint ? 'Hint: it is in ' + esc(p.r.replace(/ \d+:\d+$/, '')) : kids ? 'Show a hint' : 'Hint (&minus;50)') + '</button>' : '') +
      '</div>', s.team ? 'team' : '');
    if (s.over) X.sheet('.em .wa-ans, .em-v, .em-x, .em-next', s.got, 'pop');
    L.bindAll('.em-o', function (b) { emGuess(b.getAttribute('data-o'), b); });
    L.bind('.em-hint', function () { s.hint = true; emFrame(); });
    L.bind('.em-next', function () {
      if (s.team) { s.team.done(s.pts, s.got, '<p class="gx-note-t">' + esc(s.p.a) + ' &middot; ' + esc(s.p.r) + '</p>'); return; }
      if (s.i < s.list.length - 1) { s.i++; emNext(); } else emEnd();
    });
  }
  function emReveal(s) {
    var p = s.p;
    return '<div class="wa-ans ' + (s.got ? 'ok' : 'no') + '"><b>' + (s.got ? 'Yes! ' : 'It was: ') + esc(p.a) + '</b>' + (s.got ? '<span>+' + s.gain + '</span>' : '') + '</div>' +
      (p.m ? '<blockquote class="wd-verse gx-v em-v em-book">' + esc(p.v) + '<cite><a href="' + esc(p.u) + '" target="_blank" rel="noopener">' + esc(p.r) + '</a></cite></blockquote>'
        : '<blockquote class="wd-verse gx-v em-v">&ldquo;' + esc(p.v) + '&rdquo;<cite><a href="' + esc(p.u) + '" target="_blank" rel="noopener">' + esc(p.r) + ' (KJV)</a></cite></blockquote>') +
      (p.x ? '<p class="em-x"><b>Did you know?</b> ' + esc(p.x) + '</p>' : '');
  }
  function emGuess(o, b) {
    var s = L.S(); if (s.over) return;
    if (o === s.p.a) { emDone(true); return; }
    s.wrong.push(o); L.shake(b);
    if (s.lv === 'k' && s.wrong.length < 2) { emFrame(); L.msg('Not quite. Try again!'); return; }
    emDone(false);
  }
  function emDone(ok, why) {
    var s = L.S(); L.clearAll(); s.over = true; s.got = ok;
    var secs = (Date.now() - s.t0) / 1000;
    if (ok) { s.gain = emWorth(s); s.pts += s.gain; s.right++; s.marks.push(1); s.grid.push(EM_T[s.lv] && secs < 6 ? '⚡' : '✅'); }
    else { s.gain = 0; s.marks.push(0); s.grid.push('❌'); }
    L.topPts(); emFrame(); if (why) L.msg(why); if (ok) X.puff('.wa-ans');
  }
  function emEnd() {
    var s = L.S(); s.score = s.right; s.n = s.list.length;
    if (s.lvl && window.PGL) {
      var p0 = s.list[0], lvl = s.lvl;
      window.PGL.card({ id: 'emoji', n: lvl, frac: s.right / s.n, lb: 'emoji', big: '<span class="gx-num">' + s.right + '<small>/' + s.n + '</small></span><span class="gx-cap">puzzles solved</span>',
        line: s.right === s.n ? 'Every puzzle solved.' : s.right + ' of ' + s.n + ' solved.', verse: { r: p0.r, u: p0.u, v: p0.m ? '' : p0.v },
        review: s.list.map(function (p, k) { return '<p class="lv-wh"><b>' + esc(p.e) + '</b> ' + (s.marks[k] ? '&#10003; ' : '&#10007; ') + esc(p.a) + ' &middot; ' + esc(p.r) + '</p>'; }).join(''),
        shareLine: s.right + '/' + s.n + ' emoji puzzles', grid: s.grid.join(''), gotw: X.gotwId() === 'emoji',
        next: function (m) { emStart(window.PGL.cfg('emoji', m).lv, null, m); }, retry: function () { emStart(s.lv, null, lvl); } });
      return;
    }
    L.result({ id: 'emoji', lb: 'emoji', win: s.right >= s.n - 1, big: '<span class="gx-num">' + s.right + '<small>/' + s.n + '</small></span><span class="gx-cap">puzzles solved</span>',
      rank: s.right === s.n ? 'Emoji master!' : s.right >= s.n - 2 ? 'Well done!' : 'Keep reading!', msg: 'Every puzzle comes from a verse you can read again. Try another level next time.',
      k: 'Emoji Bible · ' + LV[s.lv].name, shareTitle: 'Emoji Bible (' + LV[s.lv].name + ')', shareLine: s.right + '/' + s.n + ' (' + fmt(s.pts) + ' pts)', grid: s.grid.join(''),
      againLabel: 'Play again', again: function () { emStart(s.lv, null); } });
  }

  /* ================================================================ More or Less (Play & Grow Studio, Dec 16 2026; Game of the Week Jan 4 2027)
     Two number cards from the Bible or the ministry. Tap the one that is more (on Challenge the question is sometimes "less").
     Every card carries its KJV verse (js/games/more.json, built and checked by tools/bank/gen/gen_more.py). */
  var ML_N = 8, ML_T = { e: 0, n: 20, c: 12 }, ML_POOL = { e: ['e'], n: ['e', 'n'], c: ['n', 'c'] };
  var ML_GAP = { e: [2, 1e9], n: [1.2, 60], c: [1.01, 4] };   /* how far apart the two numbers are: Easy far apart, Challenge close */
  X.games.more = function () { intro('more', function (lv) { mlStart(lv, null); }, function (o) { mlStart(o.T.opt.lv, o); }, 'Play 8 pairs', { perLabel: 'Pairs per team', pers: [2, 3, 5] }, function (n) { mlStart(window.PGL.cfg('more', n).lv, null, n); }); };
  function mlNum(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function mlPairs(d, lv, n) {
    /* each card once a round; never two equal numbers together; from Normal up one pair has a ministry card */
    var pool = L.shuffle(d.filter(function (x) { return ML_POOL[lv].indexOf(x.l) >= 0; })), g = ML_GAP[lv], out = [];
    if (lv !== 'e') pool.sort(function (a, b) { return (b.m ? 1 : 0) - (a.m ? 1 : 0); });   /* shuffled ministry cards first, so one is always paired */
    function ok(a, b, loose) { var r = Math.max(a.n, b.n) / Math.min(a.n, b.n); return a.n !== b.n && !(a.m && b.m) && a.r !== b.r && (loose || (r >= g[0] && r <= g[1])); }
    [false, true].forEach(function (loose) {
      for (var i = 0; i < pool.length && out.length < n; i++) {
        if (pool[i].used || (pool[i].m && out.some(function (q) { return q[0].m || q[1].m; }))) continue;   /* one ministry pair a round */
        for (var j = i + 1; j < pool.length; j++) if (!pool[j].used && !pool[j].m && ok(pool[i], pool[j], loose)) { pool[i].used = pool[j].used = 1; out.push(Math.random() < 0.5 ? [pool[i], pool[j]] : [pool[j], pool[i]]); break; }
      }
    });
    pool.forEach(function (x) { delete x.used; });
    return L.shuffle(out);
  }
  function mlStart(lv, team, lvn) {
    L.loadingCard();
    L.load('more').then(function (d) {
      var list, c = lvn && window.PGL ? window.PGL.cfg('more', lvn) : null;
      if (team) { var T = team.T; if (!T.mlList || T.turn === 0) T.mlList = mlPairs(d, lv, T.per * T.teams.length); list = [T.mlList[T.turn % T.mlList.length]]; }   /* one pair a turn */
      else list = mlPairs(d, lv, c ? c.items : ML_N);
      L.setS({ lvl: lvn || 0, c: c, title: lvn ? (c.mastery ? 'Mastery round' : 'Level ' + lvn) : 'More or Less · ' + LV[lv].name, today: L.today(), d: d, lv: lv, list: list, i: 0, team: team, right: 0, n: list.length, marks: [], grid: [], run: 0, best: 0 });
      mlNext();
    }, L.loadFail);
  }
  function mlNext() {
    var s = L.S(); s.p = s.list[s.i]; s.ask = s.lv === 'c' && Math.random() < 0.4 ? 'less' : 'more'; s.over = false; s.pick = -1; s.t0 = Date.now(); s.phase = 'ml';
    s.ans = (s.p[0].n > s.p[1].n) === (s.ask === 'more') ? 0 : 1;
    mlFrame(); L.clearAll();
    if (ML_T[s.lv]) L.every(function () {
      var left = ML_T[s.lv] - (Date.now() - s.t0) / 1000, bar = document.querySelector('#play-app .ml .em-time i'), tx = document.querySelector('#play-app .ml .em-time b');
      if (bar) bar.style.width = Math.max(0, left / ML_T[s.lv] * 100) + '%'; if (tx) tx.textContent = Math.max(0, Math.ceil(left));
      if (left <= 0 && !s.over) { L.clearAll(); mlDone(-1); }
    }, 200);
  }
  function mlWorth(s) {   /* 100 for the right card, up to 50 for speed on the timed levels, up to 50 for a run of right answers */
    var t = ML_T[s.lv], left = t ? Math.max(0, t - (Date.now() - s.t0) / 1000) : 0;
    return pts(s.lv, 100 + (t ? Math.round(50 * left / t) : 0) + Math.min(50, 10 * s.run));
  }
  function mlCard(s, k) {
    var c = s.p[k], cls = !s.over ? '' : k === s.ans ? ' good' : k === s.pick ? ' bad' : ' rest';
    return '<button type="button" class="ml-c' + cls + '" data-k="' + k + '"' + (s.over ? ' disabled' : '') + '><span class="ml-t">' + esc(c.t) + '</span>' +
      '<span class="ml-n"' + (s.over ? '' : ' aria-label="hidden number"') + '>' + (s.over ? mlNum(c.n) : '?') + '</span><span class="ml-r">' + (s.over ? esc(c.r) : c.m ? 'From the ministry' : 'From the Bible') + '</span></button>';
  }
  function mlFrame() {
    var s = L.S(), t = ML_T[s.lv];
    L.frame((s.team ? L.teamBar(s.team.T, s.team.T.turn % s.team.T.teams.length) : '') + '<div class="st-card ng ml">' + L.helpBtn('more') +
      '<p class="st-k">' + (s.list.length > 1 ? (s.i + 1) + ' of ' + s.list.length : 'More or Less') + ' &middot; ' + (s.lvl ? (s.c.mastery ? 'Mastery round' : 'Level ' + s.lvl) : LV[s.lv].name) + '</p>' +
      '<p class="ml-q">Which is <b class="' + s.ask + '">' + s.ask + '</b>?</p>' +
      (t ? '<div class="em-time" aria-hidden="true"><span><i' + (s.over ? ' style="width:' + Math.round((s.leftAt || 0) / t * 100) + '%"' : '') + '></i></span><b>' + (s.over ? Math.ceil(s.leftAt || 0) : t) + '</b></div>' : '') +
      '<div class="ml-cards">' + mlCard(s, 0) + '<span class="ml-or" aria-hidden="true">or</span>' + mlCard(s, 1) + '</div>' +
      '<p class="ml-run" aria-live="polite">' + (s.run > 1 ? s.run + ' right in a row' : s.over ? '' : s.ask === 'more' ? 'Tap the bigger one' : 'Tap the smaller one') + '</p>' +
      (s.over ? mlReveal(s) + '<button type="button" class="pg-btn gold wide ml-next" data-focus>' + (s.i < s.list.length - 1 ? 'Next pair' : s.team ? 'Done' : 'See my score') + '</button>' : '') +
      '</div>', s.team ? 'team' : '');
    if (s.over && X.sheet) X.sheet('.ml .wa-ans, .ml-v, .ml-x, .ml-next', s.got, 'pop');
    L.bindAll('.ml-c', function (b) { mlDone(+b.getAttribute('data-k')); });
    L.bind('.ml-next', function () {
      if (s.team) { s.team.done(s.pts, s.got, '<p class="gx-note-t">' + esc(s.p[s.ans].t) + ': ' + mlNum(s.p[s.ans].n) + ' &middot; ' + esc(s.p[s.ans].r) + '</p>'); return; }
      if (s.i < s.list.length - 1) { s.i++; mlNext(); } else mlEnd();
    });
  }
  function mlReveal(s) {
    var a = s.p[s.ans], o = s.p[1 - s.ans], word = s.ask === 'more' ? 'more' : 'less';
    return '<div class="wa-ans ml-a ' + (s.got ? 'ok' : 'no') + '"><b>' + (s.got ? 'Yes! ' : s.pick < 0 ? 'Time is up. ' : 'Not this time. ') + mlNum(a.n) + ' is ' + word + ' than ' + mlNum(o.n) + '</b>' + (s.got ? '<span>+' + s.gain + '</span>' : '') + '</div>' +
      (a.m ? '<blockquote class="wd-verse gx-v ml-v em-book">' + esc(a.v) + '<cite><a href="' + esc(a.u) + '" target="_blank" rel="noopener">' + esc(a.r) + '</a></cite></blockquote>'
        : '<blockquote class="wd-verse gx-v ml-v">&ldquo;' + esc(a.v) + '&rdquo;<cite><a href="' + esc(a.u) + '" target="_blank" rel="noopener">' + esc(a.r) + ' (KJV)</a></cite></blockquote>') +
      '<p class="ml-x"><b>The other card:</b> ' + esc(o.t) + ', ' + mlNum(o.n) + ' (<a href="' + esc(o.u) + '" target="_blank" rel="noopener">' + esc(o.r) + '</a>)</p>';
  }
  function mlDone(k) {
    var s = L.S(); if (s.over) return; L.clearAll(); s.over = true; s.pick = k; s.got = k === s.ans;
    s.leftAt = ML_T[s.lv] ? Math.max(0, ML_T[s.lv] - (Date.now() - s.t0) / 1000) : 0;
    if (s.got) { s.gain = mlWorth(s); s.run++; s.best = Math.max(s.best, s.run); s.pts += s.gain; s.right++; s.marks.push(1); s.grid.push(s.run >= 3 ? '🔥' : '✅'); }
    else { s.gain = 0; s.run = 0; s.marks.push(0); s.grid.push('❌'); }
    L.topPts(); mlFrame(); if (s.got) X.puff('.wa-ans');
  }
  function mlEnd() {
    var s = L.S(); s.score = s.right; s.n = s.list.length;
    var rev = function (p, k) { var a = p[0].n > p[1].n ? p[0] : p[1], b = a === p[0] ? p[1] : p[0]; return '<p class="lv-wh">' + (s.marks[k] ? '&#10003; ' : '&#10007; ') + '<b>' + mlNum(a.n) + '</b> ' + esc(a.t) + ' &middot; ' + esc(a.r) + '<br><b>' + mlNum(b.n) + '</b> ' + esc(b.t) + ' &middot; ' + esc(b.r) + '</p>'; };
    if (s.lvl && window.PGL) {
      var p0 = s.list[0][0].m ? s.list[0][1] : s.list[0][0], lvl = s.lvl;
      window.PGL.card({ id: 'more', n: lvl, frac: s.right / s.n, lb: 'more', big: '<span class="gx-num">' + s.right + '<small>/' + s.n + '</small></span><span class="gx-cap">pairs right</span>',
        line: s.right === s.n ? 'Every pair right.' : s.right + ' of ' + s.n + ' right.', verse: { r: p0.r, u: p0.u, v: p0.m ? '' : p0.v },
        review: s.list.map(rev).join(''),
        shareLine: s.right + '/' + s.n + ' number pairs', grid: s.grid.join(''), gotw: X.gotwId() === 'more',
        next: function (m) { mlStart(window.PGL.cfg('more', m).lv, null, m); }, retry: function () { mlStart(s.lv, null, lvl); } });
      return;
    }
    L.result({ id: 'more', lb: 'more', win: s.right >= s.n - 1, big: '<span class="gx-num">' + s.right + '<small>/' + s.n + '</small></span><span class="gx-cap">pairs right</span>',
      rank: s.right === s.n ? 'Every one right!' : s.right >= s.n - 2 ? 'Well done!' : 'Keep reading!', msg: 'Every number comes from a verse you can read again. Best run: ' + s.best + ' in a row.',
      k: 'More or Less · ' + LV[s.lv].name, shareTitle: 'More or Less (' + LV[s.lv].name + ')', shareLine: s.right + '/' + s.n + ' (' + fmt(s.pts) + ' pts)', grid: s.grid.join(''),
      againLabel: 'Play again', again: function () { mlStart(s.lv, null); } });
  }

  /* ================================================================ Who Said It? (Play & Grow Studio, Dec 23 2026; Game of the Week Jan 11 2027)
     A line from the KJV appears; tap who said it (2 choices on Easy, 3 on Normal, 4 on Challenge), then read the verse and who it was said to.
     Every card carries its KJV verse (js/games/said.json, built and checked by tools/bank/gen/gen_said.py). */
  var WS_N = 8, WS_T = { e: 0, n: 20, c: 12 }, WS_K = { e: 2, n: 3, c: 4 }, WS_POOL = { e: ['e'], n: ['e', 'n'], c: ['n', 'c'] };
  X.games.said = function () { intro('said', function (lv) { wsStart(lv, null); }, function (o) { wsStart(o.T.opt.lv, o); }, 'Play 8 quotes', { perLabel: 'Quotes per team', pers: [2, 3, 5] }, function (n) { wsStart(window.PGL.cfg('said', n).lv, null, n); }); };
  function wsPick(d, lv, n) {
    /* each speaker once a round; from Normal up one card is a verse the ministry stands on */
    var pool = L.shuffle(d.filter(function (x) { return WS_POOL[lv].indexOf(x.l) >= 0; })), out = [], who = {};
    if (lv !== 'e') { var m = pool.filter(function (x) { return x.m; })[0]; if (m) { out.push(m); who[m.w] = 1; } }
    for (var i = 0; i < pool.length && out.length < n; i++) if (!pool[i].m && !who[pool[i].w]) { who[pool[i].w] = 1; out.push(pool[i]); }
    return L.shuffle(out).map(function (c) { return { c: c, o: L.shuffle([c.w].concat(L.shuffle(c.o.slice()).slice(0, WS_K[lv] - 1))) }; });
  }
  function wsStart(lv, team, lvn) {
    L.loadingCard();
    L.load('said').then(function (d) {
      var list, c = lvn && window.PGL ? window.PGL.cfg('said', lvn) : null;
      if (team) { var T = team.T; if (!T.wsList || T.turn === 0) T.wsList = wsPick(d, lv, T.per * T.teams.length); list = [T.wsList[T.turn % T.wsList.length]]; }   /* one quote a turn */
      else list = wsPick(d, lv, c ? c.items : WS_N);
      L.setS({ lvl: lvn || 0, c: c, title: lvn ? (c.mastery ? 'Mastery round' : 'Level ' + lvn) : 'Who Said It? · ' + LV[lv].name, today: L.today(), d: d, lv: lv, list: list, i: 0, team: team, right: 0, n: list.length, marks: [], grid: [], run: 0, best: 0 });
      wsNext();
    }, L.loadFail);
  }
  function wsNext() {
    var s = L.S(); s.p = s.list[s.i]; s.over = false; s.pick = -1; s.t0 = Date.now(); s.phase = 'ws'; s.ans = s.p.o.indexOf(s.p.c.w);
    wsFrame(); L.clearAll();
    if (WS_T[s.lv]) L.every(function () {
      var left = WS_T[s.lv] - (Date.now() - s.t0) / 1000, bar = document.querySelector('#play-app .ws .em-time i'), tx = document.querySelector('#play-app .ws .em-time b');
      if (bar) bar.style.width = Math.max(0, left / WS_T[s.lv] * 100) + '%'; if (tx) tx.textContent = Math.max(0, Math.ceil(left));
      if (left <= 0 && !s.over) { L.clearAll(); wsDone(-1); }
    }, 200);
  }
  function wsWorth(s) {   /* 100 for the right speaker, up to 50 for speed on the timed levels, up to 50 for a run of right answers */
    var t = WS_T[s.lv], left = t ? Math.max(0, t - (Date.now() - s.t0) / 1000) : 0;
    return pts(s.lv, 100 + (t ? Math.round(50 * left / t) : 0) + Math.min(50, 10 * s.run));
  }
  function wsFrame() {
    var s = L.S(), t = WS_T[s.lv], c = s.p.c;
    L.frame((s.team ? L.teamBar(s.team.T, s.team.T.turn % s.team.T.teams.length) : '') + '<div class="st-card ng ws">' + L.helpBtn('said') +
      '<p class="st-k">' + (s.list.length > 1 ? (s.i + 1) + ' of ' + s.list.length : 'Who Said It?') + ' &middot; ' + (s.lvl ? (s.c.mastery ? 'Mastery round' : 'Level ' + s.lvl) : LV[s.lv].name) + '</p>' +
      '<p class="ws-h">Who said it?</p>' +
      (t ? '<div class="em-time" aria-hidden="true"><span><i' + (s.over ? ' style="width:' + Math.round((s.leftAt || 0) / t * 100) + '%"' : '') + '></i></span><b>' + (s.over ? Math.ceil(s.leftAt || 0) : t) + '</b></div>' : '') +
      '<blockquote class="ws-q"><span>&ldquo;' + esc(c.q) + '&rdquo;</span></blockquote>' +
      '<div class="ws-opts k' + s.p.o.length + '">' + s.p.o.map(function (name, k) {
        return '<button type="button" class="ws-o' + (!s.over ? '' : k === s.ans ? ' good' : k === s.pick ? ' bad' : ' rest') + '" data-k="' + k + '"' + (s.over ? ' disabled' : '') + '>' + esc(name) + '</button>';
      }).join('') + '</div>' +
      '<p class="ml-run ws-run" aria-live="polite">' + (s.run > 1 ? s.run + ' right in a row' : s.over ? '' : c.m ? 'A verse the ministry stands on' : 'Tap the one who said it') + '</p>' +
      (s.over ? wsReveal(s) + '<button type="button" class="pg-btn gold wide ws-next" data-focus>' + (s.i < s.list.length - 1 ? 'Next quote' : s.team ? 'Done' : 'See my score') + '</button>' : '') +
      '</div>', s.team ? 'team' : '');
    if (s.over && X.sheet) X.sheet('.ws .wa-ans, .ws .ml-v, .ws .ml-x, .ws-next', s.got, 'pop');
    L.bindAll('.ws-o', function (b) { wsDone(+b.getAttribute('data-k')); });
    L.bind('.ws-next', function () {
      if (s.team) { s.team.done(s.pts, s.got, '<p class="gx-note-t">' + esc(c.w) + ' &middot; ' + esc(c.r) + '</p>'); return; }
      if (s.i < s.list.length - 1) { s.i++; wsNext(); } else wsEnd();
    });
  }
  function wsReveal(s) {
    var c = s.p.c;
    return '<div class="wa-ans ml-a ws-a ' + (s.got ? 'ok' : 'no') + '"><b>' + (s.got ? 'Yes! ' : s.pick < 0 ? 'Time is up. ' : 'Not this time. ') + esc(c.w) + ' said it</b>' + (s.got ? '<span>+' + s.gain + '</span>' : '') + '</div>' +
      '<blockquote class="wd-verse gx-v ml-v ws-v">&ldquo;' + (c.v ? esc(c.v) : '&hellip;' + esc(c.q) + '&hellip;') + '&rdquo;<cite><a href="' + esc(c.u) + '" target="_blank" rel="noopener">' + esc(c.r) + ' (KJV)</a></cite></blockquote>' +
      '<p class="ml-x ws-x">' + esc(c.x) + '</p>' + (c.m ? '<p class="ml-x ws-m">' + esc(c.mn) + '</p>' : '');
  }
  function wsDone(k) {
    var s = L.S(); if (s.over) return; L.clearAll(); s.over = true; s.pick = k; s.got = k === s.ans;
    s.leftAt = WS_T[s.lv] ? Math.max(0, WS_T[s.lv] - (Date.now() - s.t0) / 1000) : 0;
    if (s.got) { s.gain = wsWorth(s); s.run++; s.best = Math.max(s.best, s.run); s.pts += s.gain; s.right++; s.marks.push(1); s.grid.push(s.run >= 3 ? '🔥' : '✅'); }
    else { s.gain = 0; s.run = 0; s.marks.push(0); s.grid.push('❌'); }
    L.topPts(); wsFrame(); if (s.got) X.puff('.wa-ans');
  }
  function wsEnd() {
    var s = L.S(); s.score = s.right; s.n = s.list.length;
    var rev = function (p, k) { return '<p class="lv-wh">' + (s.marks[k] ? '&#10003; ' : '&#10007; ') + '&ldquo;' + esc(p.c.q) + '&rdquo;<br><b>' + esc(p.c.w) + '</b> &middot; ' + esc(p.c.r) + '</p>'; };
    if (s.lvl && window.PGL) {
      var p0 = s.list[0].c, lvl = s.lvl;
      window.PGL.card({ id: 'said', n: lvl, frac: s.right / s.n, lb: 'said', big: '<span class="gx-num">' + s.right + '<small>/' + s.n + '</small></span><span class="gx-cap">quotes right</span>',
        line: s.right === s.n ? 'Every speaker right.' : s.right + ' of ' + s.n + ' right.', verse: { r: p0.r, u: p0.u, v: p0.v || p0.q },
        review: s.list.map(rev).join(''),
        shareLine: s.right + '/' + s.n + ' Bible quotes', grid: s.grid.join(''), gotw: X.gotwId() === 'said',
        next: function (m) { wsStart(window.PGL.cfg('said', m).lv, null, m); }, retry: function () { wsStart(s.lv, null, lvl); } });
      return;
    }
    L.result({ id: 'said', lb: 'said', win: s.right >= s.n - 1, big: '<span class="gx-num">' + s.right + '<small>/' + s.n + '</small></span><span class="gx-cap">quotes right</span>',
      rank: s.right === s.n ? 'Every one right!' : s.right >= s.n - 2 ? 'Well done!' : 'Keep reading!', msg: 'Every line comes from a verse you can read again. Best run: ' + s.best + ' in a row.',
      k: 'Who Said It? · ' + LV[s.lv].name, shareTitle: 'Who Said It? (' + LV[s.lv].name + ')', shareLine: s.right + '/' + s.n + ' (' + fmt(s.pts) + ' pts)', grid: s.grid.join(''),
      againLabel: 'Play again', again: function () { wsStart(s.lv, null); } });
  }

  /* ================================================================ Sort It (Play & Grow Studio, Dec 30 2026; Game of the Week Jan 18 2027)
     A card appears; tap the group it belongs to (two groups, side by side, the same for the whole round), then read the verse.
     A round comes from one set; Normal and Challenge end with a verse the ministry stands on (Old Testament or New Testament?).
     Every card carries its KJV verse (js/games/sort.json, built and checked by tools/bank/gen/gen_sort.py). */
  var SO_N = 8, SO_T = { e: 0, n: 15, c: 9 };
  X.games.sort = function () { intro('sort', function (lv) { soStart(lv, null); }, function (o) { soStart(o.T.opt.lv, o); }, 'Play 8 cards', { perLabel: 'Cards per team', pers: [2, 3, 5] }, function (n) { soStart(window.PGL.cfg('sort', n).lv, null, n); }); };
  function soPick(d, lv, n, mixed) {
    /* solo: one set a round, both groups in it, and from Normal up the last card is a ministry verse; team: one card a turn from any set of the level */
    var sets = L.shuffle(d.sets.filter(function (x) { return x.l === lv; })), out = [], k;
    var wrap = function (set) { return function (c) { return { c: c, set: set }; }; };
    if (mixed) { for (k = 0; out.length < n; k++) out = out.concat(L.shuffle(sets[k % sets.length].cards.filter(function (c) { return !c.m; })).slice(0, 3).map(wrap(sets[k % sets.length]))); return L.shuffle(out).slice(0, n); }
    var set = sets[0], plain = set.cards.filter(function (c) { return !c.m; }), bonus = lv === 'e' ? 0 : 1, m = n - bonus;
    var a = L.shuffle(plain.filter(function (c) { return c.k === 0; })), b = L.shuffle(plain.filter(function (c) { return c.k === 1; })), na = Math.max(2, Math.min(m - 2, Math.floor(m / 2) + (Math.random() < 0.5 ? 0 : m % 2)));
    out = L.shuffle(a.slice(0, na).concat(b.slice(0, m - na))).map(wrap(set));
    if (bonus) { var vs = d.sets.filter(function (x) { return x.id === 'verse'; })[0]; out.push(wrap(vs)(L.shuffle(vs.cards.filter(function (c) { return c.m; }))[0])); }
    return out;
  }
  function soStart(lv, team, lvn) {
    L.loadingCard();
    L.load('sort').then(function (d) {
      var list, c = lvn && window.PGL ? window.PGL.cfg('sort', lvn) : null;
      if (team) { var T = team.T; if (!T.soList || T.turn === 0) T.soList = soPick(d, lv, T.per * T.teams.length, 1); list = [T.soList[T.turn % T.soList.length]]; }   /* one card a turn */
      else list = soPick(d, lv, c ? c.items : SO_N);
      L.setS({ lvl: lvn || 0, c: c, title: lvn ? (c.mastery ? 'Mastery round' : 'Level ' + lvn) : 'Sort It · ' + LV[lv].name, today: L.today(), d: d, lv: lv, list: list, i: 0, team: team, right: 0, n: list.length, marks: [], grid: [], run: 0, best: 0 });
      soNext();
    }, L.loadFail);
  }
  function soNext() {
    var s = L.S(); s.p = s.list[s.i]; s.over = false; s.pick = -1; s.t0 = Date.now(); s.phase = 'so'; s.ans = s.p.c.k;
    soFrame(); L.clearAll();
    if (SO_T[s.lv]) L.every(function () {
      var left = SO_T[s.lv] - (Date.now() - s.t0) / 1000, bar = document.querySelector('#play-app .so .em-time i'), tx = document.querySelector('#play-app .so .em-time b');
      if (bar) bar.style.width = Math.max(0, left / SO_T[s.lv] * 100) + '%'; if (tx) tx.textContent = Math.max(0, Math.ceil(left));
      if (left <= 0 && !s.over) { L.clearAll(); soDone(-1); }
    }, 200);
  }
  function soWorth(s) {   /* 100 for the right group, up to 50 for speed on the timed levels, up to 50 for a run of right answers */
    var t = SO_T[s.lv], left = t ? Math.max(0, t - (Date.now() - s.t0) / 1000) : 0;
    return pts(s.lv, 100 + (t ? Math.round(50 * left / t) : 0) + Math.min(50, 10 * s.run));
  }
  function soFrame() {
    var s = L.S(), t = SO_T[s.lv], c = s.p.c, set = s.p.set;
    L.frame((s.team ? L.teamBar(s.team.T, s.team.T.turn % s.team.T.teams.length) : '') + '<div class="st-card ng ws so">' + L.helpBtn('sort') +
      '<p class="st-k">' + (s.list.length > 1 ? (s.i + 1) + ' of ' + s.list.length : 'Sort It') + ' &middot; ' + (s.lvl ? (s.c.mastery ? 'Mastery round' : 'Level ' + s.lvl) : LV[s.lv].name) + '</p>' +
      '<p class="ws-h so-h">' + esc(set.q) + '</p>' +
      (t ? '<div class="em-time" aria-hidden="true"><span><i' + (s.over ? ' style="width:' + Math.round((s.leftAt || 0) / t * 100) + '%"' : '') + '></i></span><b>' + (s.over ? Math.ceil(s.leftAt || 0) : t) + '</b></div>' : '') +
      '<blockquote class="ws-q so-q' + (c.qt ? ' qt' : '') + '"><span>' + (c.qt ? '&ldquo;' + esc(c.t) + '&rdquo;' : esc(c.t)) + '</span></blockquote>' +
      '<div class="ws-opts k2 so-opts">' + set.a.map(function (name, k) {
        return '<button type="button" class="ws-o so-o' + (!s.over ? '' : k === s.ans ? ' good' : k === s.pick ? ' bad' : ' rest') + '" data-k="' + k + '"' + (s.over ? ' disabled' : '') + '>' + esc(name) + '</button>';
      }).join('') + '</div>' +
      '<p class="ml-run ws-run" aria-live="polite">' + (s.run > 1 ? s.run + ' right in a row' : s.over ? '' : c.m ? 'Bonus: a verse the ministry stands on' : 'Tap the group it belongs to') + '</p>' +
      (s.over ? soReveal(s) + '<button type="button" class="pg-btn gold wide ws-next so-next" data-focus>' + (s.i < s.list.length - 1 ? 'Next card' : s.team ? 'Done' : 'See my score') + '</button>' : '') +
      '</div>', s.team ? 'team' : '');
    if (s.over && X.sheet) X.sheet('.so .wa-ans, .so .ml-v, .so .ml-x, .so-next', s.got, 'pop');
    L.bindAll('.so-o', function (b) { soDone(+b.getAttribute('data-k')); });
    L.bind('.so-next', function () {
      if (s.team) { s.team.done(s.pts, s.got, '<p class="gx-note-t">' + esc(c.t) + ': ' + esc(set.a[c.k]) + ' &middot; ' + esc(c.r) + '</p>'); return; }
      if (s.i < s.list.length - 1) { s.i++; soNext(); } else soEnd();
    });
  }
  function soReveal(s) {
    var c = s.p.c, set = s.p.set;
    return '<div class="wa-ans ml-a ws-a ' + (s.got ? 'ok' : 'no') + '"><b>' + (s.got ? 'Yes! ' : s.pick < 0 ? 'Time is up. ' : 'Not this time. ') + esc(set.a[c.k]) + '</b>' + (s.got ? '<span>+' + s.gain + '</span>' : '') + '</div>' +
      '<blockquote class="wd-verse gx-v ml-v ws-v">&ldquo;' + (c.v ? esc(c.v) : '&hellip;' + esc(c.w) + '&hellip;') + '&rdquo;<cite><a href="' + esc(c.u) + '" target="_blank" rel="noopener">' + esc(c.r) + ' (KJV)</a></cite></blockquote>' +
      (c.m ? '<p class="ml-x ws-x so-m">' + esc(c.mn) + '</p>' : set.x ? '<p class="ml-x ws-x">' + esc(set.x) + '</p>' : '');
  }
  function soDone(k) {
    var s = L.S(); if (s.over) return; L.clearAll(); s.over = true; s.pick = k; s.got = k === s.ans;
    s.leftAt = SO_T[s.lv] ? Math.max(0, SO_T[s.lv] - (Date.now() - s.t0) / 1000) : 0;
    if (s.got) { s.gain = soWorth(s); s.run++; s.best = Math.max(s.best, s.run); s.pts += s.gain; s.right++; s.marks.push(1); s.grid.push(s.run >= 3 ? '🔥' : '✅'); }
    else { s.gain = 0; s.run = 0; s.marks.push(0); s.grid.push('❌'); }
    L.topPts(); soFrame(); if (s.got) X.puff('.wa-ans');
  }
  function soEnd() {
    var s = L.S(); s.score = s.right; s.n = s.list.length;
    var rev = function (p, k) { return '<p class="lv-wh">' + (s.marks[k] ? '&#10003; ' : '&#10007; ') + (p.c.qt ? '&ldquo;' + esc(p.c.t) + '&rdquo;' : esc(p.c.t)) + '<br><b>' + esc(p.set.a[p.c.k]) + '</b> &middot; ' + esc(p.c.r) + '</p>'; };
    if (s.lvl && window.PGL) {
      var p0 = s.list[0].c, lvl = s.lvl;
      window.PGL.card({ id: 'sort', n: lvl, frac: s.right / s.n, lb: 'sort', big: '<span class="gx-num">' + s.right + '<small>/' + s.n + '</small></span><span class="gx-cap">cards sorted right</span>',
        line: s.right === s.n ? 'Every card in its place.' : s.right + ' of ' + s.n + ' right.', verse: { r: p0.r, u: p0.u, v: p0.v || p0.w },
        review: s.list.map(rev).join(''),
        shareLine: s.right + '/' + s.n + ' Bible cards sorted', grid: s.grid.join(''), gotw: X.gotwId() === 'sort',
        next: function (m) { soStart(window.PGL.cfg('sort', m).lv, null, m); }, retry: function () { soStart(s.lv, null, lvl); } });
      return;
    }
    L.result({ id: 'sort', lb: 'sort', win: s.right >= s.n - 1, big: '<span class="gx-num">' + s.right + '<small>/' + s.n + '</small></span><span class="gx-cap">cards sorted right</span>',
      rank: s.right === s.n ? 'Every one right!' : s.right >= s.n - 2 ? 'Well done!' : 'Keep reading!', msg: 'Every card comes from a verse you can read again. Best run: ' + s.best + ' in a row.',
      k: 'Sort It · ' + LV[s.lv].name, shareTitle: 'Sort It (' + LV[s.lv].name + ')', shareLine: s.right + '/' + s.n + ' (' + fmt(s.pts) + ' pts)', grid: s.grid.join(''),
      againLabel: 'Play again', again: function () { soStart(s.lv, null); } });
  }

  /* ================================================================ Timeline */
  var TL_N = { k: 4, e: 5, n: 6, c: 7 }, TL_TRIES = { k: 99, e: 4, n: 3, c: 3 }, TL_RANK = { k: 0, e: 1, n: 2, c: 3 }, TL_ROUND = 3;
  var TL_BASE = [500, 350, 250, 150];
  X.games.tline = function () { intro('tline', function (lv) { tlStart(lv, null); }, function (o) { tlStart(o.T.opt.lv, o); }, 'Play 3 timelines', { perLabel: 'Timelines per team', pers: [1, 2, 3] }, function (n) { tlStart(window.PGL.cfg('tline', n).lv, null, n); }); };
  function tlSets(d, lv, n) {
    var ok = d.sets.filter(function (x) { return x.lv.indexOf(lv) >= 0; });
    return L.seenPick('mfm-tl-' + lv, ok.length, Math.min(n, ok.length), Math.random).map(function (i) { return ok[i]; });
  }
  function tlCards(set, lv, cnt) {
    var N = cnt || TL_N[lv];
    var el = set.ev.map(function (e, i) { return Object.assign({ o: i }, e); }).filter(function (e) { return TL_RANK[e.l] <= TL_RANK[lv]; });
    var mine = L.shuffle(el.filter(function (e) { return e.l === lv; })), rest = L.shuffle(el.filter(function (e) { return e.l !== lv; }));
    var want = lv === 'k' ? N : Math.min(mine.length, lv === 'c' ? 3 : 2);
    var pick = mine.slice(0, want).concat(rest).slice(0, N);
    if (pick.length < N) pick = pick.concat(mine.slice(want)).slice(0, N);
    pick.sort(function (a, b) { return a.o - b.o; });
    pick.forEach(function (e, i) { e.pos = i; });
    var sh; do { sh = L.shuffle(pick.slice()); } while (sh.filter(function (e, i) { return e.pos === i; }).length > Math.floor(pick.length / 2));
    return sh;
  }
  function tlStart(lv, team, lvn) {
    L.loadingCard();
    L.load('tline').then(function (d) {
      var list, c = lvn && window.PGL ? window.PGL.cfg('tline', lvn) : null;   /* levels (Dec 9 2026): 4 cards up to 8, fewer checks */
      if (team) { var T = team.T; if (!T.tlList || T.turn === 0) T.tlList = tlSets(d, lv, T.per * T.teams.length); list = [T.tlList[T.turn % T.tlList.length]]; }
      else list = tlSets(d, lv, c ? c.rounds : TL_ROUND);
      L.setS({ lvl: lvn || 0, c: c, cred: 0, title: lvn ? (c.mastery ? 'Mastery round' : 'Level ' + lvn) : 'Timeline · ' + LV[lv].name, today: L.today(), d: d, lv: lv, list: list, i: 0, team: team, right: 0, n: list.length, marks: [], grid: [] });
      tlNext();
    }, L.loadFail);
  }
  function tlFit(set, n) {
    /* one phone screen, no scrolling (Dawn's QC rule): long titles (the MFM story) and short screens take fewer cards */
    if (window.innerWidth >= 560) return n;
    var avg = set.ev.reduce(function (a, e) { return a + e.t.length; }, 0) / set.ev.length, h = window.innerHeight;
    if (avg > 50) n = Math.min(n, h < 620 ? 3 : 4);
    else if (h < 620) n = Math.min(n, 5);
    return n;
  }
  function tlNext() {
    var s = L.S(); s.set = s.list[s.i]; s.cards = tlCards(s.set, s.lv, tlFit(s.set, s.c ? s.c.events : TL_N[s.lv])); s.sel = -1; s.tries = 0; s.lock = {}; s.over = false; s.t0 = Date.now(); s.phase = 'tl';
    tlFrame();
    L.clearAll(); if (s.lv === 'c') L.every(function () { var t = document.querySelector('#play-app .tl-clock'); if (t) t.textContent = Math.floor((Date.now() - s.t0) / 1000) + 's'; }, 500);
  }
  function tlFrame(note) {
    var s = L.S(), cards = s.cards, max = s.c ? s.c.checks : TL_TRIES[s.lv];
    L.frame((s.team ? L.teamBar(s.team.T, s.team.T.turn % s.team.T.teams.length) : '') + '<div class="st-card ng tl ' + kidsCls(s.lv) + '">' + L.helpBtn('tline') +
      '<p class="st-k">' + (s.list.length > 1 ? (s.i + 1) + ' of ' + s.list.length : 'Timeline') + ' &middot; ' + (s.lvl ? (s.c.mastery ? 'Mastery round' : 'Level ' + s.lvl) : LV[s.lv].name) + (s.lv === 'c' && !s.over ? ' &middot; <span class="tl-clock">0s</span>' : '') + '</p>' +
      '<h2 class="st-h tl-h">' + esc(s.set.t) + '</h2>' +
      '<p class="tl-sub">' + (s.over ? (s.got ? 'In order!' : 'Here is the right order') + ' &middot; tap a card to read its verse' : '<span class="tl-how">First at the top, last at the bottom. Tap two cards to swap them. </span>' + (max < 99 ? '' + (max - s.tries) + (max - s.tries === 1 ? ' check' : ' checks') + ' left.' : '')) + '</p>' +
      '<ol class="tl-list">' + cards.map(function (c, i) {
        var lk = s.lock[i], sel = s.sel === i;
        if (s.over) return '<li class="tl-c done' + (s.wrongAt && s.wrongAt[c.pos] ? ' was' : '') + '"><details><summary><span class="tl-n">' + (i + 1) + '</span><span class="tl-e" aria-hidden="true">' + esc(c.e) + '</span><span class="tl-t">' + esc(c.t) + '<small>' + esc(c.r) + '</small></span></summary><blockquote class="tl-v">' + (c.m ? esc(c.v) + ' <a href="' + esc(c.u) + '" target="_blank" rel="noopener">' + esc(c.s) + '</a>' : '&ldquo;' + esc(c.v) + '&rdquo; <a href="' + esc(c.u) + '" target="_blank" rel="noopener">' + esc(c.r) + ' (KJV)</a>') + '</blockquote></details></li>';
        return '<li><button type="button" class="tl-c' + (lk ? ' ok' : '') + (sel ? ' sel' : '') + '" data-i="' + i + '"' + (lk ? ' disabled aria-disabled="true"' : '') + ' aria-pressed="' + sel + '"><span class="tl-n">' + (i + 1) + '</span><span class="tl-e" aria-hidden="true">' + esc(c.e) + '</span><span class="tl-t">' + esc(c.t) + '</span>' + (lk ? '<span class="tl-ok" aria-label="in the right place">&#10003;</span>' : '') + '</button></li>';
      }).join('') + '</ol>' +
      '<p class="gx-msg" aria-live="polite"></p>' +
      (s.over ? (s.got ? '<div class="wa-ans ok"><b>' + (s.tries === 1 ? 'First try!' : 'Solved in ' + s.tries + ' checks') + '</b><span>+' + s.gain + '</span></div>' : '') + '<button type="button" class="pg-btn gold wide tl-next" data-focus>' + (s.team ? 'Done' : s.i < s.list.length - 1 ? 'Next timeline' : 'See my score') + '</button>'
        : '<button type="button" class="pg-btn gold wide tl-check">Check the order</button>') + '</div>', s.team ? 'team' : '');
    if (note) L.msg(note);
    if (s.over) X.sheet('.tl .wa-ans, .tl-next', s.got, 'bar');
    L.bindAll('.tl-c[data-i]', function (b) { tlTap(+b.getAttribute('data-i')); });
    L.bind('.tl-check', tlCheck);
    L.bind('.tl-next', function () {
      if (s.team) { s.team.done(s.pts, s.got, '<p class="gx-note-t">' + esc(s.set.t) + '</p>'); return; }
      if (s.i < s.list.length - 1) { s.i++; tlNext(); } else tlEnd();
    });
  }
  function tlTap(i) {
    var s = L.S(); if (s.over || s.lock[i]) return;
    if (s.sel < 0) { s.sel = i; tlFrame(); return; }
    if (s.sel === i) { s.sel = -1; tlFrame(); return; }
    var a = s.cards[s.sel]; s.cards[s.sel] = s.cards[i]; s.cards[i] = a; s.sel = -1; tlFrame();
  }
  function tlCheck() {
    var s = L.S(); if (s.over) return; s.tries++;
    var wrong = 0; s.cards.forEach(function (c, i) { if (c.pos === i) s.lock[i] = 1; else wrong++; });
    if (!wrong) {
      L.clearAll(); s.over = true; s.got = true;
      var raw = s.lv === 'c' ? Math.round((TL_BASE[Math.min(s.tries, 4) - 1] * 0.8) + Math.max(0, 100 - (Date.now() - s.t0) / 600)) : TL_BASE[Math.min(s.tries, 4) - 1];
      s.gain = pts(s.lv, raw); s.pts += s.gain; s.right++; s.cred = (s.cred || 0) + Math.max(0.5, 1 - 0.2 * (s.tries - 1)); s.marks.push(1); s.grid.push(['🟩', '🟨', '🟧', '🟧'][Math.min(s.tries, 4) - 1]);
      L.topPts(); tlFrame(); if (!s.team) X.confetti(); else X.puff(); return;
    }
    if (s.tries >= (s.c ? s.c.checks : TL_TRIES[s.lv])) {
      L.clearAll(); s.over = true; s.got = false; s.gain = 0; s.marks.push(0); s.grid.push('🟥');
      s.wrongAt = {}; s.cards.forEach(function (c, i) { if (c.pos !== i) s.wrongAt[c.pos] = 1; });
      s.cards = s.cards.slice().sort(function (a, b) { return a.pos - b.pos; }); tlFrame(); return;
    }
    s.sel = -1; tlFrame(wrong === 1 ? '1 card is in the wrong place' : wrong + ' cards are in the wrong place');
  }
  function tlEnd() {
    var s = L.S(); s.score = s.right; s.n = s.list.length;
    if (s.lvl && window.PGL) {
      var lvl = s.lvl, e0 = s.list[0].ev[0];
      window.PGL.card({ id: 'tline', n: lvl, frac: s.cred / s.n, lb: 'tline', big: '<span class="gx-num">' + s.right + '<small>/' + s.n + '</small></span><span class="gx-cap">timelines in order</span>',
        line: s.right === s.n ? (s.cred === s.n ? 'All in order on the first check.' : 'All in order. First-check answers earn 3 stars.') : s.right + ' of ' + s.n + ' in order.', verse: e0 ? { r: e0.r, u: e0.u } : null,
        shareLine: s.right + '/' + s.n + ' timelines in order', grid: s.grid.join(''), gotw: X.gotwId() === 'tline',
        next: function (m) { tlStart(window.PGL.cfg('tline', m).lv, null, m); }, retry: function () { tlStart(s.lv, null, lvl); } });
      return;
    }
    L.result({ id: 'tline', lb: 'tline', win: s.right === s.n, big: '<span class="gx-num">' + s.right + '<small>/' + s.n + '</small></span><span class="gx-cap">timelines in order</span>',
      rank: s.right === s.n ? 'Master of the story!' : s.right ? 'Well done!' : 'Read the story again!', msg: 'Every card shows where it comes from. Knowing the order helps you understand the whole story.',
      k: 'Timeline · ' + LV[s.lv].name, shareTitle: 'Timeline (' + LV[s.lv].name + ')', shareLine: s.right + '/' + s.n + ' in order (' + fmt(s.pts) + ' pts)', grid: s.grid.join(''),
      againLabel: 'Play again', again: function () { tlStart(s.lv, null); } });
  }

  /* ================================================================ Mini Crossword (one puzzle a day per level) */
  var CW_LIMIT = { k: 360, e: 300, n: 240, c: 180 };
  X.games.cross = function () { intro('cross', function (lv) { cwStart(lv, false); }, null, 'Today&rsquo;s puzzle', null, function (n) { var c = window.PGL.cfg('cross', n); cwStart(c.pool, true, n); }); };
  function cwKey(lv, day) { return 'mfm-cw-' + day + '-' + lv; }
  function cwStart(lv, practice, lvn) {
    L.loadingCard();
    L.load('cross').then(function (d) {
      var day = L.today(), list = d.p[lv], idx = lvn ? L.seenPick('mfm-cw-lv-' + lv, list.length, 1, Math.random)[0] : practice ? Math.floor(Math.random() * list.length) : (X.dayNo(day) - 1 + list.length * 50) % list.length, P = list[idx];
      var sv = practice ? null : ls(cwKey(lv, day));
      if (sv && sv.fill && !cwFits(sv.fill, P)) sv = null;
      var fill = sv && sv.fill ? sv.fill : P.g.map(function (row) { return row.replace(/[A-Z]/g, ' '); });
      L.setS({ title: 'Mini Crossword', today: day, d: d, lv: lv, P: P, fill: fill.map(function (r) { return r.split(''); }), practice: !!practice, daily: !practice, cwDrawn: 0, cs: 0, hints: sv ? sv.hints || 0 : 0, shown: sv ? sv.shown || sv.hints || 0 : 0, got: sv && sv.got ? sv.got : {}, rv: sv && sv.rv ? sv.rv : {}, pts: sv && sv.wp ? sv.wp : 0, wrongs: {}, t0: Date.now() - (sv ? sv.ms || 0 : 0), phase: 'cw', marks: [], lvl: lvn || 0, c: lvn && window.PGL ? window.PGL.cfg('cross', lvn) : null });
      if (lvn) L.S().title = (L.S().c.mastery ? 'Mastery round' : 'Level ' + lvn);
      var s = L.S(); var e0 = P.e.slice().sort(function (a, b) { return a.n - b.n || (a.d === 'a' ? -1 : 1); })[0]; s.cur = { r: e0.r, c: e0.c }; s.dir = e0.d;
      if (sv && sv.done) { s.pts = sv.pts || 0; s.done = true; cwEnd(true); return; }
      cwFrame();
      L.clearAll(); L.every(function () { var t = document.querySelector('#play-app .cw-clock'); if (t) t.textContent = cwTime(Date.now() - s.t0); if (!s.practice && !s.done) cwSave(); }, 1000);
    }, L.loadFail);
  }
  function cwFits(fill, P) { return fill.length === P.g.length && fill.every(function (row, r) { return row.length === P.w && row.split('').every(function (ch, c) { return (P.g[r][c] === '.') === (ch === '.'); }); }); }
  function cwTime(ms) { var t = Math.floor(ms / 1000); return Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2); }
  function cwSave() { var s = L.S(); if (!s || s.phase !== 'cw' || s.practice) return; ls(cwKey(s.lv, s.today), { fill: s.fill.map(function (r) { return r.join(''); }), hints: s.hints, shown: s.shown, ms: Date.now() - s.t0, done: !!s.done, pts: s.done ? s.pts : 0, got: s.got, rv: s.rv, wp: s.pts }); }
  function cwEntry(s, r, c, d) { return s.P.e.filter(function (e) { return e.d === d && (d === 'a' ? e.r === r && c >= e.c && c < e.c + e.a.length : e.c === c && r >= e.r && r < e.r + e.a.length); })[0]; }
  function cwCells(e) { var out = []; for (var i = 0; i < e.a.length; i++) out.push(e.d === 'a' ? [e.r, e.c + i] : [e.r + i, e.c]); return out; }
  function cwClue(s, e) { var c = s.d.clues[e.id]; return (s.lv === 'k' || s.lv === 'e') ? c[0] : c[1]; }
  function cwFrame(note) {
    var s = L.S(), P = s.P, cur = cwEntry(s, s.cur.r, s.cur.c, s.dir) || cwEntry(s, s.cur.r, s.cur.c, s.dir === 'a' ? 'd' : 'a');
    if (cur) s.dir = cur.d;
    var on = {}; if (cur) cwCells(cur).forEach(function (x) { on[x[0] + ',' + x[1]] = 1; });
    var nums = {}; P.e.forEach(function (e) { nums[e.r + ',' + e.c] = e.n; });
    /* Dawn, Dec 10: show right and wrong as you go. A finished word that is right stays gold. */
    var good = {}; P.e.forEach(function (e) { if (cwWordState(s, e) === 1) cwCells(e).forEach(function (x) { good[x[0] + ',' + x[1]] = 1; }); });
    var cell = s.cs || Math.min(52, Math.floor(Math.min(window.innerWidth - 80, 420) / P.w));
    var grid = '<div class="cw-grid" style="--n:' + P.w + ';--cs:' + cell + 'px" role="group" aria-label="Crossword">' + P.g.map(function (row, r) {
      return row.split('').map(function (ch, c) {
        if (ch === '.') return '<span class="cw-b" aria-hidden="true"></span>';
        var k = r + ',' + c, v = s.fill[r][c] === ' ' ? '' : s.fill[r][c], isCur = s.cur.r === r && s.cur.c === c;
        return '<button type="button" class="cw-c' + (on[k] ? ' on' : '') + (isCur ? ' cur' : '') + (s.wrongs[k] ? ' bad' : '') + (good[k] && !s.wrongs[k] ? ' good' : '') + (s.done ? ' ok' : '') + '" data-r="' + r + '" data-c="' + c + '" aria-label="Row ' + (r + 1) + ' column ' + (c + 1) + (v ? ', ' + v : ', empty') + '">' + (nums[k] ? '<i>' + nums[k] + '</i>' : '') + '<b>' + esc(v) + '</b></button>';
      }).join('');
    }).join('') + '</div>';
    var letters = s.lv === 'k' ? cwBank(s) : 'QWERTYUIOP|ASDFGHJKL|ZXCVBNM';
    var kb = '<div class="cw-kb' + (s.lv === 'k' ? ' bank' : '') + '">' + letters.split('|').map(function (row) { return '<div>' + row.split('').map(function (ch) { return '<button type="button" class="cw-k" data-k="' + ch + '">' + ch + '</button>'; }).join('') + (row === letters.split('|').slice(-1)[0] ? '<button type="button" class="cw-k del" data-k="DEL" aria-label="Delete">&#9003;</button>' : '') + '</div>'; }).join('') + '</div>';
    var body = L.helpBtn('cross') +
      '<p class="st-k">' + (s.lvl ? 'Level ' + s.lvl : (s.practice ? 'Practice' : 'Today&rsquo;s puzzle') + ' &middot; ' + LV[s.lv].name) + ' &middot; <span class="cw-clock">' + cwTime(Date.now() - s.t0) + '</span></p>' +
      (cur ? '<div class="cw-bar"><button type="button" class="cw-arr" data-mv="-1" aria-label="Previous clue">&#8249;</button><button type="button" class="cw-clue" aria-label="Switch across and down"><b>' + cur.n + ' ' + (cur.d === 'a' ? 'Across' : 'Down') + '</b><span>' + esc(cwClue(s, cur)) + '</span></button><button type="button" class="cw-arr" data-mv="1" aria-label="Next clue">&#8250;</button></div>' : '') +
      grid + '<p class="gx-msg" aria-live="polite"></p>' + kb +
      '<div class="cw-acts"><button type="button" class="pg-btn ghost cw-reveal"' + (s.c && (s.shown || 0) >= s.c.hints ? ' disabled' : '') + '>' + (s.c ? 'Show a letter (' + Math.max(0, s.c.hints - (s.shown || 0)) + ' left)' : 'Show a letter') + '</button><button type="button" class="pg-btn ghost cw-check">Check</button></div>';
    /* Dawn, Dec 7: tapping a letter made the game jump. Redraw only the card's contents, never the whole screen. */
    var card = document.querySelector('#play-app .st-card.cw');
    if (card && s.cwDrawn) card.innerHTML = body;
    else { L.frame('<div class="st-card ng cw ' + kidsCls(s.lv) + '">' + body + '</div>'); s.cwDrawn = 1; cwFit(); }
    if (note) L.msg(note);
    L.bindAll('.cw-c', function (b) { var r = +b.getAttribute('data-r'), c = +b.getAttribute('data-c'); if (s.cur.r === r && s.cur.c === c) s.dir = s.dir === 'a' ? 'd' : 'a'; else { s.cur = { r: r, c: c }; if (!cwEntry(s, r, c, s.dir)) s.dir = s.dir === 'a' ? 'd' : 'a'; } cwFrame(); });
    L.bindAll('.cw-k', function (b) { cwType(b.getAttribute('data-k')); });
    L.bind('.cw-clue', function () { var o = s.dir === 'a' ? 'd' : 'a'; if (cwEntry(s, s.cur.r, s.cur.c, o)) { s.dir = o; cwFrame(); } });
    L.bindAll('.cw-arr', function (b) { cwMove(+b.getAttribute('data-mv')); });
    L.bind('.cw-reveal', cwReveal);
    L.bind('.cw-check', function () { cwCheck(true); });
  }
  /* Dawn, Dec 7: the whole puzzle (clue, grid, letters, buttons) fits on one screen, grid centred inside the card */
  function cwFit(pass) {
    var s = L.S(), card = document.querySelector('#play-app .st-card.cw'); if (!card) return;
    if (!pass) { var vh0 = window.visualViewport ? window.visualViewport.height : window.innerHeight; card.classList.toggle('cw-tight', card.getBoundingClientRect().bottom + 18 > vh0); }
    var g = card.querySelector('.cw-grid'), P = s.P, rows = P.g.length, cs0 = parseFloat(getComputedStyle(g).getPropertyValue('--cs')) || 40;
    var cst = getComputedStyle(card), inner = card.clientWidth - parseFloat(cst.paddingLeft) - parseFloat(cst.paddingRight);
    var cs = Math.min(52, Math.floor((inner - 3 * (P.w - 1)) / P.w));
    var vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    var over = card.getBoundingClientRect().bottom + 18 - vh + (cs0 - cs) * 0;
    var gridH = rows * cs0 + 3 * (rows - 1), freeH = gridH - Math.max(0, over);
    cs = Math.max(24, Math.min(cs, Math.floor((freeH - 3 * (rows - 1)) / rows)));
    s.cs = cs; g.style.setProperty('--cs', cs + 'px');
  }
  function cwBank(s) {
    var seen = {}, out = []; s.P.e.forEach(function (e) { e.a.split('').forEach(function (ch) { if (!seen[ch]) { seen[ch] = 1; out.push(ch); } }); });
    out.sort(); var rows = []; for (var i = 0; i < out.length; i += 7) rows.push(out.slice(i, i + 7).join(''));
    return rows.join('|');
  }
  function cwMove(step) {
    var s = L.S(), es = s.P.e, cur = cwEntry(s, s.cur.r, s.cur.c, s.dir), i = es.indexOf(cur), nx = es[(i + step + es.length) % es.length];
    var empty = cwCells(nx).filter(function (x) { return s.fill[x[0]][x[1]] === ' '; })[0] || [nx.r, nx.c];
    s.dir = nx.d; s.cur = { r: empty[0], c: empty[1] }; cwFrame();
  }
  function cwType(k) {
    var s = L.S(); if (s.done) return; var r = s.cur.r, c = s.cur.c, cur = cwEntry(s, r, c, s.dir); if (!cur) return;
    var cells = cwCells(cur), at = cells.findIndex(function (x) { return x[0] === r && x[1] === c; });
    if (k === 'DEL') {
      if (s.fill[r][c] !== ' ') s.fill[r][c] = ' '; else if (at > 0) { var p = cells[at - 1]; s.fill[p[0]][p[1]] = ' '; s.cur = { r: p[0], c: p[1] }; }
      delete s.wrongs[s.cur.r + ',' + s.cur.c]; cwFrame(); return;
    }
    s.fill[r][c] = k; delete s.wrongs[r + ',' + c];
    var nx = cells.slice(at + 1).filter(function (x) { return s.fill[x[0]][x[1]] === ' '; })[0] || cells[Math.min(at + 1, cells.length - 1)];
    s.cur = { r: nx[0], c: nx[1] };
    if (cwFull(s)) { cwCheck(false); return; }
    /* Dawn, Dec 10: when a word is finished, say at once whether it is right or wrong */
    var done = ['a', 'd'].map(function (d) { return cwEntry(s, r, c, d); }).filter(function (e) { return e && cwWordState(s, e) !== 0; });
    var right = done.filter(function (e) { return cwWordState(s, e) === 1; }), wrong = done.filter(function (e) { return cwWordState(s, e) === -1; });
    wrong.forEach(function (e) { cwCells(e).forEach(function (x) { if (s.fill[x[0]][x[1]] !== s.P.g[x[0]][x[1]]) s.wrongs[x[0] + ',' + x[1]] = 1; }); });
    if (wrong.length && cur.d === wrong[0].d) { var w0 = cwCells(wrong[0])[0]; s.cur = { r: w0[0], c: w0[1] }; s.dir = wrong[0].d; var fx = cwCells(wrong[0]).filter(function (x) { return s.wrongs[x[0] + ',' + x[1]]; })[0]; if (fx) s.cur = { r: fx[0], c: fx[1] }; }
    cwFrame(); cwAward(false);
    if (wrong.length) { L.msg('Not quite. ' + wrong[0].n + ' ' + (wrong[0].d === 'a' ? 'Across' : 'Down') + ' has a wrong letter', 'bad'); document.querySelectorAll('#play-app .cw-c.bad').forEach(function (b) { b.classList.add('pulse'); }); }
    else if (right.length) { L.msg('Yes! ' + right.map(function (e) { return e.a; }).join(' and ') + (right.length > 1 ? ' are' : ' is') + ' right', 'ok'); var gc = cwCells(right[0]), mid = gc[Math.floor(gc.length / 2)], el = document.querySelector('#play-app .cw-c[data-r="' + mid[0] + '"][data-c="' + mid[1] + '"]'); if (el && X.puff) X.puff(el); }
  }
  /* Dawn, Dec 10: points per word only. The puzzle is worth 1000 (times the level), shared out by word length.
     Each word pays once, when it is first right; letters shown with "Show a letter" earn nothing. No time bonus. */
  function cwAward(quiet) {
    var s = L.S(), es = s.P.e, tot = 0, got = 0, last = null; es.forEach(function (e) { tot += e.a.length; });
    es.forEach(function (e) {
      var k = e.n + e.d; if (s.got[k] != null || cwWordState(s, e) !== 1) return;
      var cells = cwCells(e), own = cells.filter(function (x) { return !s.rv[x[0] + ',' + x[1]]; }).length;
      var g = pts(s.lv, Math.round(1000 * e.a.length / tot * own / e.a.length)); s.got[k] = g; s.pts += g; got += g; last = e;
    });
    if (got) { L.topPts(); if (!quiet && last) { var c = cwCells(last), m = c[Math.floor(c.length / 2)]; L.popAt(document.querySelector('#play-app .cw-c[data-r="' + m[0] + '"][data-c="' + m[1] + '"]'), '+' + got); } }
    return got;
  }
  /* 1 = filled and right, -1 = filled with a wrong letter, 0 = not finished */
  function cwWordState(s, e) { var c = cwCells(e), full = c.every(function (x) { return s.fill[x[0]][x[1]] !== ' '; }); if (!full) return 0; return c.every(function (x) { return s.fill[x[0]][x[1]] === s.P.g[x[0]][x[1]]; }) ? 1 : -1; }
  function cwFull(s) { return s.P.g.every(function (row, r) { return row.split('').every(function (ch, c) { return ch === '.' || s.fill[r][c] !== ' '; }); }); }
  function cwCheck(shown) {
    var s = L.S(), bad = 0; s.wrongs = {};
    s.P.g.forEach(function (row, r) { row.split('').forEach(function (ch, c) { if (ch !== '.' && s.fill[r][c] !== ' ' && s.fill[r][c] !== ch) { s.wrongs[r + ',' + c] = 1; bad++; } }); });
    if (!bad && cwFull(s)) { cwWin(); return; }
    var any = s.fill.some(function (row) { return row.some(function (ch) { return ch !== ' ' && ch !== '.'; }); });
    cwFrame(bad ? (bad === 1 ? '1 letter is not right yet' : bad + ' letters are not right yet') : !shown ? '' : any ? 'So far so good!' : 'Tap a square and type a letter first');
  }
  function cwReveal() {
    var s = L.S(), cur = cwEntry(s, s.cur.r, s.cur.c, s.dir); if (!cur || s.done) return;
    if (s.c && (s.shown || 0) >= s.c.hints) return;   /* levels: a set number of letters to show */
    var cells = cwCells(cur), x = cells.filter(function (y) { return s.fill[y[0]][y[1]] !== s.P.g[y[0]][y[1]]; })[0]; if (!x) { cwMove(1); return; }
    s.fill[x[0]][x[1]] = s.P.g[x[0]][x[1]]; delete s.wrongs[x[0] + ',' + x[1]]; s.rv[x[0] + ',' + x[1]] = 1; s.shown = (s.shown || 0) + 1; if (s.lv !== 'k') s.hints++;
    if (cwFull(s)) { cwCheck(false); return; } cwFrame(); cwAward(true);
  }
  function cwWin() {
    var s = L.S(); L.clearAll(); s.done = true;
    /* Dawn, Dec 7: points follow how much the player solved; a puzzle filled only with "Show a letter" scores nothing */
    var secs = (Date.now() - s.t0) / 1000, total = 0; s.P.g.forEach(function (row) { total += row.replace(/\./g, '').length; });
    cwAward(true);   /* Dec 10: the score is the words' points, earned as each word was solved */
    s.allShown = (s.shown || 0) >= total; if (s.allShown) s.pts = 0; s.pts = Math.min(s.pts, pts(s.lv, 1000)); s.secs = secs; cwSave(); cwEnd(false);
  }
  function cwEnd(again) {
    var s = L.S(), P = s.P; s.score = P.e.length; s.n = P.e.length;
    if (s.lvl && window.PGL && !again) {
      var lvl = s.lvl, e0 = P.e[0], c0 = s.d.clues[e0.id], sh = s.shown || 0;
      window.PGL.card({ id: 'cross', n: lvl, frac: s.allShown ? 0 : 1, revealed: s.allShown, stars: s.allShown ? 0 : sh === 0 ? 3 : sh <= 1 ? 2 : 1,
        big: '<span class="gx-num">' + cwTime(s.secs * 1000) + '</span><span class="gx-cap">to finish</span>', line: sh ? 'Solved with ' + sh + (sh === 1 ? ' letter shown.' : ' letters shown.') : 'Solved with no help!',
        verse: c0 && c0[5] !== 'm' ? { r: c0[2], v: c0[3], u: c0[4] } : null, review: P.e.map(function (e) { var c = s.d.clues[e.id]; return '<p class="lv-wh"><b>' + e.n + ' ' + (e.d === 'a' ? 'Across' : 'Down') + ': ' + esc(e.a) + '</b> ' + esc(cwClue(s, e)) + '</p>'; }).join(''),
        shareLine: 'solved in ' + cwTime(s.secs * 1000), gotw: X.gotwId() === 'cross', next: function (m) { cwStart(window.PGL.cfg('cross', m).pool, true, m); }, retry: function () { cwStart(window.PGL.cfg('cross', lvl).pool, true, lvl); } });
      return;
    }
    /* Dawn, Dec 7: the answers are swipe slides (one answer and its verse each), not a long list to scroll */
    var es = P.e.slice().sort(function (a, b) { return a.d === b.d ? a.n - b.n : a.d === 'a' ? -1 : 1; });
    var list = '<div class="cw-sl"><div class="cw-slides" tabindex="0" aria-label="Answers: swipe for more">' + es.map(function (e) { var c = s.d.clues[e.id]; return '<article class="cw-slide"><b>' + e.n + ' ' + (e.d === 'a' ? 'Across' : 'Down') + '</b><h3>' + esc(e.a) + '</h3><p class="cw-sq">' + esc(cwClue(s, e)) + '</p><blockquote>' + (c[5] === 'm' ? esc(c[3]) + ' <a href="' + esc(c[4]) + '" target="_blank" rel="noopener">' + esc(c[2]) + '</a>' : '&ldquo;' + esc(c[3]) + '&rdquo; <a href="' + esc(c[4]) + '" target="_blank" rel="noopener">' + esc(c[2]) + ' (KJV)</a>') + '</blockquote></article>'; }).join('') + '</div>' +
      '<div class="cw-nav"><button type="button" class="cw-sb" data-sv="-1" aria-label="Previous answer">&#8249;</button><span class="cw-dots">' + es.map(function (_, i) { return '<i' + (i ? '' : ' class="on"') + '></i>'; }).join('') + '</span><button type="button" class="cw-sb" data-sv="1" aria-label="Next answer">&#8250;</button></div></div>';
    L.result({ id: 'cross', lb: again || s.practice || s.allShown || !s.pts ? null : 'cross', daily: !s.practice, win: !s.allShown, big: '<span class="gx-num">' + (s.secs ? cwTime(s.secs * 1000) : '&#10003;') + '</span><span class="gx-cap">' + (s.secs ? 'to finish' : 'done today') + '</span>',
      rank: s.allShown ? 'All letters shown' : s.hints || s.shown ? 'Solved!' : 'Solved with no help!', msg: s.allShown ? 'No points this time. Try the next one on your own!' : again ? 'You have finished today’s puzzle. Swipe through the answers.' : 'Swipe through the answers and the verses they come from.', extra: list,
      k: 'Mini Crossword · ' + LV[s.lv].name, shareTitle: 'Mini Crossword (' + LV[s.lv].name + ')', shareLine: (s.secs ? 'solved in ' + cwTime(s.secs * 1000) : 'solved') + (s.hints ? '' : ' with no help'),
      againLabel: 'Practice another', again: function () { cwStart(s.lv, true); } });
    cwSlides();
  }
  function cwSlides() {
    var sc = document.querySelector('#play-app .cw-slides'); if (!sc) return;
    var dots = document.querySelectorAll('#play-app .cw-dots i'), n = dots.length;
    function at() { return Math.round(sc.scrollLeft / Math.max(1, sc.clientWidth)); }
    function mark() { var k = at(); for (var i = 0; i < n; i++) dots[i].className = i === k ? 'on' : ''; }
    sc.addEventListener('scroll', mark, { passive: true });
    document.querySelectorAll('#play-app .cw-sb').forEach(function (b) { b.addEventListener('click', function () { var k = Math.max(0, Math.min(n - 1, at() + +b.getAttribute('data-sv'))); sc.scrollTo({ left: k * sc.clientWidth, behavior: 'smooth' }); }); });
  }
  var oldKey = X.key;
  X.key = function (e) {
    var s = L.S();
    if (s && s.phase === 'cw' && !s.done) {
      if (/^[a-z]$/i.test(e.key) && !e.ctrlKey && !e.metaKey) { e.preventDefault(); cwType(e.key.toUpperCase()); return; }
      if (e.key === 'Backspace') { e.preventDefault(); cwType('DEL'); return; }
      if (e.key === 'Tab' || e.key === 'Enter') { e.preventDefault(); cwMove(e.shiftKey ? -1 : 1); return; }
      if (e.key === ' ') { e.preventDefault(); var o = s.dir === 'a' ? 'd' : 'a'; if (cwEntry(s, s.cur.r, s.cur.c, o)) { s.dir = o; cwFrame(); } return; }
      var mv = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
      if (mv) { e.preventDefault(); var r = s.cur.r + mv[0], c = s.cur.c + mv[1]; if (s.P.g[r] && s.P.g[r][c] && s.P.g[r][c] !== '.') { s.cur = { r: r, c: c }; s.dir = mv[0] ? 'd' : 'a'; if (!cwEntry(s, r, c, s.dir)) s.dir = mv[0] ? 'a' : 'd'; cwFrame(); } return; }
      return;
    }
    if (oldKey) oldKey(e);
  };

  /* ================================================================ Escape Room (a new room every Monday) */
  var ES_NUM = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, twenty: 20, thirty: 30, forty: 40 };
  X.games.escape = function () { intro('escape', function (lv) { esStart(lv); }, null, 'This week&rsquo;s room', null, function (n) { esStart(window.PGL.cfg('escape', n).lv, n); }); };
  function esRoom(d) {
    var wk = W.monday(), rs = d.rooms, i = Math.round((Date.parse(wk) - Date.parse(rs[0].week)) / (7 * 864e5));
    return rs[((Math.max(0, i) % rs.length) + rs.length) % rs.length];
  }
  function esStart(lv, lvn) {
    L.loadingCard();
    L.load('escape').then(function (d) {
      var c = lvn && window.PGL ? window.PGL.cfg('escape', lvn) : null;   /* levels (Dec 9 2026): one room a level, harder locks by band */
      var R = c ? d.rooms[(c.room - 1) % d.rooms.length] : esRoom(d), done = !c && (ls('mfm-es-done') || {})[W.monday() + '|' + R.id];
      L.setS({ lvl: lvn || 0, c: c, miss: 0, title: c ? (c.mastery ? 'Mastery round' : 'Level ' + lvn) : 'Escape Room · ' + LV[lv].name, today: L.today(), lv: lv, R: R, i: 0, right: 0, n: R.locks.length, marks: [], phase: 'es', replay: !!done, t0: 0 });
      esIntro();
    }, L.loadFail);
  }
  function esLocks(s) { return '<div class="es-locks" role="img" aria-label="' + s.right + ' of ' + s.n + ' locks open">' + s.R.locks.map(function (x, k) { return '<span class="' + (k < s.right ? 'open' : k === s.i ? 'cur' : '') + '" aria-hidden="true">' + (k < s.right ? '🔓' : '🔒') + '</span>'; }).join('') + '</div>'; }
  function esIntro() {
    var s = L.S(), R = s.R;
    L.frame('<div class="st-card ng es ' + kidsCls(s.lv) + '">' + L.helpBtn('escape') + '<p class="st-k">' + (s.lvl ? '' : 'This week&rsquo;s room &middot; ') + (s.lvl ? (s.c.mastery ? 'Mastery round' : 'Level ' + s.lvl) : LV[s.lv].name) + '</p><div class="es-emo" aria-hidden="true">' + esc(R.e) + '</div><h2 class="st-h">' + esc(R.title) + '</h2><p class="es-ref">' + esc(R.ref) + '</p><p class="es-intro">' + esc(R.intro) + '</p>' + esLocks(s) +
      (s.replay ? '<p class="st-fine">You escaped this room already this week. Play again for fun; the first escape is the one that counts. A new room opens Monday.</p>' : '') +
      '<button type="button" class="pg-btn gold wide xl es-go" data-focus>Enter the room</button></div>');
    L.bind('.es-go', function () { s.t0 = Date.now(); esLock(); });
  }
  function esLock() {
    var s = L.S(), Lk = s.R.locks[s.i]; s.Lk = Lk; s.hints = 0; s.wrong = 0; s.tried = []; s.open = false;
    var kids = s.lv === 'k', easy = s.lv === 'e';
    s.mode = kids ? 'pick3' : easy || Lk.t === 'pick' ? 'pick' : Lk.t;
    s.opts = s.mode === 'pick3' ? L.shuffle(Lk.o.slice(0, 3)) : s.mode === 'pick' ? L.shuffle(Lk.o.slice(0, 4)) : null;
    esFrame();
    L.clearAll(); if (s.lv === 'c') L.every(function () { var t = document.querySelector('#play-app .es-clock'); if (t) t.textContent = esTime(Date.now() - s.t0); }, 1000);
  }
  function esTime(ms) { var t = Math.floor(ms / 1000); return Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2); }
  function esMasked(Lk) { var v = esc(Lk.v); if (Lk.t === 'word') v = v.replace(new RegExp('\\b' + Lk.a + '\\b', 'i'), '<mark>' + Lk.a.replace(/./g, '_ ') + '</mark>'); return v; }
  function esFrame(note) {
    var s = L.S(), Lk = s.Lk, kids = s.lv === 'k';
    var kjv = Lk.m ? '' : ' (KJV)', qo = Lk.m ? '' : '&ldquo;', qc = Lk.m ? '' : '&rdquo;';   /* ministry locks quote a book or an MFM source, not the KJV */
    var verse = s.open ? '<blockquote class="wd-verse gx-v es-v">' + qo + esc(Lk.v) + qc + '<cite><a href="' + esc(Lk.u) + '" target="_blank" rel="noopener">' + esc(Lk.ref) + kjv + '</a></cite></blockquote>'
      : (kids || s.hints >= 2) ? '<blockquote class="wd-verse gx-v es-v">' + qo + esMasked(Lk) + qc + '<cite>' + esc(Lk.ref) + kjv + '</cite></blockquote>'
      : s.hints === 1 ? '<p class="es-look">Look it up: <b>' + esc(Lk.ref) + '</b></p>' : '';
    var input = s.open ? '' : s.mode === 'pick3' || s.mode === 'pick' ? '<div class="wa-opts es-opts n' + s.opts.length + '">' + s.opts.map(function (o) { var bad = s.tried.indexOf(o) >= 0; return '<button type="button" class="wa-o es-o' + (bad ? ' bad' : '') + '" data-o="' + esc(o) + '"' + (bad ? ' disabled' : '') + '>' + esc(o) + '</button>'; }).join('') + '</div>'
      : '<form class="es-form" autocomplete="off"><label class="es-in"><span>' + (s.mode === 'num' ? 'Enter the number' : 'Enter the word (' + Lk.a.length + ' letters)') + '</span><input name="a" ' + (s.mode === 'num' ? 'inputmode="numeric" maxlength="4"' : 'maxlength="' + (Lk.a.length + 4) + '" autocapitalize="characters" spellcheck="false"') + ' required></label><button class="pg-btn gold" type="submit">Unlock</button></form>';
    L.frame('<div class="st-card ng es ' + kidsCls(s.lv) + '">' + L.helpBtn('escape') +
      '<p class="st-k">' + esc(s.R.title) + ' &middot; Lock ' + (s.i + 1) + ' of ' + s.n + (s.lv === 'c' ? ' &middot; <span class="es-clock">' + esTime(Date.now() - s.t0) + '</span>' : '') + '</p>' + esLocks(s) +
      '<div class="es-lock' + (s.open ? ' open' : '') + '" aria-hidden="true">' + (s.open ? '🔓' : '🔒') + '</div>' +
      '<h2 class="st-h es-q">' + esc(kids ? Lk.kq : Lk.q) + '</h2>' + verse + input + '<p class="gx-msg" aria-live="polite"></p>' +
      (s.open ? '<div class="wa-ans ok"><b>Unlocked: ' + esc(Lk.t === 'word' ? Lk.o[0] : Lk.a) + '</b><span>+' + s.gain + '</span></div><button type="button" class="pg-btn gold wide es-next" data-focus>' + (s.i < s.n - 1 ? 'Next lock' : 'Open the door') + '</button>'
        : kids ? '' : '<button type="button" class="pg-btn ghost es-hint"' + (s.hints >= 2 ? ' disabled' : '') + '>' + (s.hints === 0 ? 'Hint: where is it? (&minus;50)' : s.hints === 1 ? 'Hint: show the verse (&minus;50)' : 'No more hints') + '</button>') + '</div>');
    if (note) L.msg(note);
    if (s.open) X.sheet('.es .wa-ans, .es-v, .es-next', true, 'pop');
    L.bindAll('.es-o', function (b) { esTry(b.getAttribute('data-o'), b); });
    var f = document.querySelector('#play-app .es-form'); if (f) { f.addEventListener('submit', function (e) { e.preventDefault(); esTry(f.a.value, f.a); }); setTimeout(function () { try { f.a.focus(); } catch (e) {} }, 80); }
    L.bind('.es-hint', function () { if (s.hints < 2) { s.hints++; s.miss++; esFrame(); } });
    L.bind('.es-next', function () { if (s.i < s.n - 1) { s.i++; esLock(); } else esWin(); });
  }
  function esNorm(x) { return String(x || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }
  function esTry(v, el) {
    var s = L.S(), Lk = s.Lk; if (s.open) return;
    var ok;
    if (s.mode === 'pick' || s.mode === 'pick3') ok = v === Lk.o[0];
    else if (s.mode === 'num') { var t = String(v).trim().toLowerCase(); ok = (/^\d+$/.test(t) ? +t : ES_NUM[t]) === +Lk.a; }
    else ok = esNorm(v) === Lk.a;
    if (ok) {
      L.clearAll(); s.open = true; s.right++; s.marks.push(1);
      var raw = s.lv === 'k' ? (s.wrong ? 150 : 250) : Math.max(50, 250 - s.hints * 50 - s.wrong * (s.lv === 'c' ? 50 : 30));
      s.gain = pts(s.lv, raw); s.pts += s.gain; L.topPts(); esFrame(); X.puff('.wa-ans'); return;
    }
    s.wrong++; s.miss++; if (s.mode === 'pick' || s.mode === 'pick3') s.tried.push(v);
    L.shake(el); esFrame(s.mode === 'num' || s.mode === 'word' ? 'The lock did not open. Read the clue again.' : 'Not that one. Try again.');
    var f = document.querySelector('#play-app .es-form input'); if (f) f.value = '';
  }
  function esWin() {
    var s = L.S(), secs = (Date.now() - s.t0) / 1000; s.score = s.right; s.n = s.R.locks.length;
    if (s.lvl && window.PGL) {
      var lvl = s.lvl;
      window.PGL.card({ id: 'escape', n: lvl, frac: 1, stars: s.miss === 0 ? 3 : s.miss <= 2 ? 2 : 1, big: '<span class="gx-num">' + esTime(secs * 1000) + '</span><span class="gx-cap">to escape</span>',
        line: s.miss === 0 ? 'No hints and no wrong tries.' : 'Escape with no hints and no wrong tries for 3 stars.', verse: { r: s.R.ref },
        shareLine: 'I escaped ' + s.R.title + ' in ' + esTime(secs * 1000), grid: '🔓🔓🔓🔓🚪', gotw: X.gotwId() === 'escape',
        next: function (m) { esStart(window.PGL.cfg('escape', m).lv, m); }, retry: function () { esStart(s.lv, lvl); } });
      return;
    }
    var key = W.monday() + '|' + s.R.id, dn = ls('mfm-es-done') || {}; dn[key] = 1; ls('mfm-es-done', dn);
    L.result({ id: 'escape', lb: s.replay ? null : 'escape', win: true, big: '<span class="gx-num">' + esTime(secs * 1000) + '</span><span class="gx-cap">to escape</span>',
      rank: 'You escaped!', msg: s.R.out, extra: '<p class="st-fine">A new room opens every Monday at 9:00 AM Central.</p>',
      k: 'Escape Room · ' + s.R.title, shareTitle: 'Escape Room: ' + s.R.title, shareLine: 'I escaped in ' + esTime(secs * 1000) + ' (' + LV[s.lv].name + ')', grid: '🔓🔓🔓🔓🚪',
      againLabel: 'Play again', again: function () { esStart(s.lv); } });
  }

  /* ================================================================ Bible Catch (Dawn, Dec 2 2026: in place of Word of the Day)
     Words fall; move the basket to catch only the ones on the round's list (the fruit of the Spirit, the armour of God...).
     Fun and quick, not a puzzle. After each round the player reads the passage (exact KJV, 3 editions agree) or the source.
     Content: js/games/catch.json from tools/bank/gen/gen_catch.py. Kids: slower, bigger, no hearts lost. */
  X.HOW.catch = ['Words fall from the sky. The top of the screen tells you what to catch, like the fruit of the Spirit.', 'Drag the basket (or use the arrow keys) to catch the right ones and let the others fall. A wrong catch costs a heart.', 'Catch in a row for bonus points. After each round, read the verse the list comes from.'];
  var CT_ROUND = 3, CT = {
    k: { good: 6, bad: 3, gap: 1400, fall: 0.17, hearts: 0 },
    e: { good: 8, bad: 5, gap: 1000, fall: 0.24, hearts: 3 },
    n: { good: 9, bad: 6, gap: 820, fall: 0.3, hearts: 3 },
    c: { good: 10, bad: 8, gap: 680, fall: 0.38, hearts: 3 }
  };
  X.games.catch = function () { intro('catch', function (lv) { ctStart(lv, null); }, function (o) { ctStart(o.T.opt.lv, o); }, 'Play 3 rounds', { perLabel: 'Rounds per team', pers: [1, 2, 3] }, function (n) { ctStart(window.PGL.cfg('catch', n).lv, null, n); }); };
  function ctPickRounds(d, lv, n) {
    var ok = d.rounds.filter(function (r) { return r.lv.indexOf(lv) >= 0; });
    return L.seenPick('mfm-ct-' + lv, ok.length, Math.min(n, ok.length), Math.random).map(function (i) { return ok[i]; });
  }
  function ctStart(lv, team, lvn) {
    L.loadingCard();
    L.load('catch').then(function (d) {
      var list, c = lvn && window.PGL ? window.PGL.cfg('catch', lvn) : null;   /* levels (Dec 9 2026): faster words, fewer hearts */
      if (team) { var T = team.T; if (!T.ctList || T.turn === 0) T.ctList = ctPickRounds(d, lv, T.per * T.teams.length); list = [T.ctList[T.turn % T.ctList.length]]; }
      else list = ctPickRounds(d, lv, c ? c.rounds : CT_ROUND);
      L.setS({ lvl: lvn || 0, c: c, ctc: c ? Object.assign({}, CT[lv], { fall: CT[lv].fall * c.speed, hearts: c.lives }) : null, title: lvn ? (c.mastery ? 'Mastery round' : 'Level ' + lvn) : 'Bible Catch · ' + LV[lv].name, today: L.today(), lv: lv, list: list, i: 0, team: team, right: 0, n: 0, marks: [], grid: [] });
      ctReady();
    }, L.loadFail);
  }
  function ctReady() {
    var s = L.S(), r = s.list[s.i];
    L.frame((s.team ? L.teamBar(s.team.T, s.team.T.turn % s.team.T.teams.length) : '') + '<div class="st-card ct-ready ' + kidsCls(s.lv) + '">' + L.helpBtn('catch') +
      '<p class="st-k">' + (s.list.length > 1 ? 'Round ' + (s.i + 1) + ' of ' + s.list.length : 'Your round') + ' &middot; ' + (s.lvl ? (s.c.mastery ? 'Mastery round' : 'Level ' + s.lvl) : LV[s.lv].name) + '</p>' +
      '<div class="gx-ico c-catch">' + ICON.catch + '</div><h2 class="st-h">' + esc(r.t) + '</h2>' +
      (r.ref ? '<p class="ct-ref">' + esc(r.mfm ? 'From the ministry' : r.ref) + '</p>' : '') +
      '<p class="st-fine">' + ((s.ctc || CT[s.lv]).hearts ? 'Let the others fall. A wrong catch costs a heart.' : 'Let the others fall. Take your time.') + '</p>' +
      '<button type="button" class="pg-btn gold wide ct-go" data-focus>Start</button></div>', s.team ? 'team' : '');
    L.bind('.ct-go', ctPlay);
  }
  function ctQueue(r, lv) {
    var c = typeof lv === 'string' ? CT[lv] : lv, good = L.shuffle(r.good.slice()), bad = L.shuffle(r.bad.slice()), g = [], b = [];
    var ng = Math.min(c.good, r.good.length < 6 ? r.good.length * 2 : r.good.length);
    while (g.length < ng) g = g.concat(L.shuffle(good.slice())).slice(0, ng);
    while (b.length < c.bad) b = b.concat(L.shuffle(bad.slice())).slice(0, c.bad);
    var q = g.map(function (t) { return { t: t, ok: 1 }; }).concat(b.map(function (t) { return { t: t, ok: 0 }; }));
    /* shuffle, but never three wrong ones in a row and never the same word twice in a row */
    for (var tries = 0; tries < 40; tries++) {
      q = L.shuffle(q); var fine = true;
      for (var i = 1; i < q.length; i++) { if (q[i].t === q[i - 1].t || (i > 1 && !q[i].ok && !q[i - 1].ok && !q[i - 2].ok)) { fine = false; break; } }
      if (fine && q[0].ok) break;
    }
    return q;
  }
  function ctPlay() {
    var s = L.S(), r = s.list[s.i], c = s.ctc || CT[s.lv];
    s.round = { q: ctQueue(r, c), got: [], wrong: [], missed: 0, pts: 0, combo: 0, hearts: c.hearts, nGood: 0, fell: {} };
    s.round.nGood = s.round.q.filter(function (x) { return x.ok; }).length;
    s.phase = 'ct';
    var hearts = c.hearts ? '<span class="ct-hearts" aria-label="' + c.hearts + ' hearts left">' + new Array(c.hearts + 1).join('<i aria-hidden="true"></i>') + '</span>' : '';
    L.frame((s.team ? L.teamBar(s.team.T, s.team.T.turn % s.team.T.teams.length) : '') + '<div class="st-card ct ' + kidsCls(s.lv) + '">' +
      '<div class="ct-top"><div class="ct-what"><p class="st-k">' + (s.list.length > 1 ? 'Round ' + (s.i + 1) + ' of ' + s.list.length : 'Your round') + '</p><h2 class="ct-h">' + esc(r.t) + '</h2></div>' + hearts + '</div>' +
      '<div class="ct-bar" aria-hidden="true"><i></i></div>' +
      '<div class="ct-area" role="application" aria-label="Catch game. Use the left and right arrow keys or drag to move the basket." tabindex="0">' +
      '<div class="ct-bk" aria-hidden="true"><svg viewBox="0 0 120 64"><path class="ct-bk-r" d="M6 10h108"/><path class="ct-bk-b" d="M10 12h100l-10 46a6 6 0 0 1-6 5H26a6 6 0 0 1-6-5Z"/><path class="ct-bk-w" d="M16 26h88M19 40h82M22 53h76M36 12l4 50M60 12v51M84 12l-4 50"/></svg></div></div>' +
      '<p class="ct-sr" aria-live="polite"></p></div>', 'ct-on' + (s.team ? ' team' : ''));
    ctLoop();
  }
  function ctLoop() {
    var s = L.S(), r = s.list[s.i], R = s.round, c = s.ctc || CT[s.lv];
    var area = document.querySelector('#play-app .ct-area'), bk = area.querySelector('.ct-bk'), bar = document.querySelector('#play-app .ct-bar i'), sr = document.querySelector('#play-app .ct-sr');
    var W = area.clientWidth, H = area.clientHeight, bkW = bk.offsetWidth, x = (W - bkW) / 2, want = x, keys = 0, drops = [], qi = 0, last = 0, nextAt = 600, t0 = 0, run = true, done = false, paused = false;
    var speed = H * c.fall * (W < 560 ? 1.08 : 1);   /* px per second */
    function place() { bk.style.transform = 'translateX(' + x.toFixed(1) + 'px)'; }
    place(); try { area.focus({ preventScroll: true }); } catch (e) {}
    function toX(clientX) { var b = area.getBoundingClientRect(); want = Math.max(0, Math.min(W - bkW, clientX - b.left - bkW / 2)); }
    area.addEventListener('pointerdown', function (e) { e.preventDefault(); toX(e.clientX); try { area.setPointerCapture(e.pointerId); } catch (er) {} });
    area.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' || e.buttons) toX(e.clientX); });
    area.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft' || e.key === 'a') { keys = -1; e.preventDefault(); } else if (e.key === 'ArrowRight' || e.key === 'd') { keys = 1; e.preventDefault(); } });
    area.addEventListener('keyup', function (e) { if ((e.key === 'ArrowLeft' || e.key === 'a') && keys < 0) keys = 0; if ((e.key === 'ArrowRight' || e.key === 'd') && keys > 0) keys = 0; });
    var onResize = function () { var w2 = area.clientWidth, h2 = area.clientHeight; if (!w2) return; drops.forEach(function (d) { d.x = d.x / W * w2; d.y = d.y / H * h2; }); x = x / W * w2; want = want / W * w2; W = w2; H = h2; bkW = bk.offsetWidth; speed = H * c.fall * (W < 560 ? 1.08 : 1); };
    window.addEventListener('resize', onResize);
    var onVis = function () { paused = document.hidden; last = 0; };
    document.addEventListener('visibilitychange', onVis);
    function stop() { run = false; window.removeEventListener('resize', onResize); document.removeEventListener('visibilitychange', onVis); }
    function spawn(item) {
      var el = document.createElement('span'); el.className = 'ct-d'; el.textContent = item.t; area.appendChild(el);
      var w = el.offsetWidth, h = el.offsetHeight, dx = Math.random() * Math.max(0, W - w);
      if (drops.length) { var prev = drops[drops.length - 1]; if (Math.abs(prev.x - dx) < 40) dx = (dx + W / 2) % Math.max(1, W - w); }
      drops.push({ el: el, it: item, x: dx, y: -h, w: w, h: h, sway: Math.random() * Math.PI * 2 }); if (item.ok) R.fell[item.t] = 1;
    }
    function hearts() { var hs = document.querySelector('#play-app .ct-hearts'); if (!hs) return; hs.querySelectorAll('i').forEach(function (i, k) { i.classList.toggle('off', k >= R.hearts); }); hs.setAttribute('aria-label', R.hearts + (R.hearts === 1 ? ' heart left' : ' hearts left')); }
    function pop(text, good, px, py) { if (reduceMo) return; var p = document.createElement('span'); p.className = 'ct-pop' + (good ? '' : ' bad'); p.textContent = text; p.style.left = px + 'px'; p.style.top = py + 'px'; area.appendChild(p); setTimeout(function () { p.remove(); }, 900); }
    function caught(d) {
      d.el.remove();
      if (d.it.ok) {
        R.combo++; var gain = pts(s.lv, 10 + Math.min(20, (R.combo - 1) * 4)); R.pts += gain; s.pts += gain; if (R.got.indexOf(d.it.t) < 0) R.got.push(d.it.t); R.gotN = (R.gotN || 0) + 1;
        pop('+' + gain, true, x + bkW / 2, H - bk.offsetHeight - 10); L.topPts(); sr.textContent = 'Caught ' + d.it.t + '.';
        bk.classList.remove('yes', 'no'); void bk.offsetWidth; bk.classList.add('yes'); X.puff(bk);
      } else {
        R.combo = 0; if (R.wrong.indexOf(d.it.t) < 0) R.wrong.push(d.it.t);
        pop(c.hearts ? 'Not that one' : 'Not that one', false, x + bkW / 2, H - bk.offsetHeight - 10); sr.textContent = d.it.t + ' is not on the list.';
        bk.classList.remove('yes', 'no'); void bk.offsetWidth; bk.classList.add('no');
        if (c.hearts) { R.hearts--; hearts(); if (R.hearts <= 0) { finish(true); } }
      }
    }
    function finish(out) {
      if (done) return; done = true; stop();
      drops.forEach(function (d) { d.el.remove(); if (d.it.ok) R.missed++; });
      for (; qi < R.q.length; qi++) if (R.q[qi].ok) R.missed++;
      R.out = !!out;
      later(ctReview, out ? 700 : 350);
    }
    function later(fn, ms) { L.later(fn, ms); }
    function frame(t) {
      if (!run) return;
      if (L.S() !== s || !document.body.contains(area)) { stop(); return; }
      if (paused) { requestAnimationFrame(frame); return; }
      if (!last) { last = t; if (!t0) t0 = t; }
      var dt = Math.min(0.05, (t - last) / 1000); last = t;
      if (keys) want = Math.max(0, Math.min(W - bkW, x + keys * W * 1.1 * dt));
      x += (want - x) * Math.min(1, dt * 18); place();
      if (qi < R.q.length && t - t0 >= nextAt) { spawn(R.q[qi++]); nextAt = t - t0 + c.gap * (0.85 + Math.random() * 0.3); }
      var bkTop = H - bk.offsetHeight * 0.92;
      for (var k = drops.length - 1; k >= 0; k--) {
        var d = drops[k]; d.y += speed * dt; d.sway += dt * 1.6;
        var sx = d.x + Math.sin(d.sway) * (s.lv === 'k' ? 0 : 6);
        d.el.style.transform = 'translate(' + sx.toFixed(1) + 'px,' + d.y.toFixed(1) + 'px)';
        var cx = sx + d.w / 2, bottom = d.y + d.h;
        if (bottom >= bkTop && bottom <= bkTop + d.h + 18 && cx >= x - 4 && cx <= x + bkW + 4) { drops.splice(k, 1); caught(d); if (done) return; continue; }
        if (d.y > H) { drops.splice(k, 1); d.el.remove(); if (d.it.ok) { R.missed++; R.combo = 0; } }
      }
      var left = R.q.length - qi + drops.length; if (bar) bar.style.transform = 'scaleX(' + (left / R.q.length).toFixed(3) + ')';
      if (qi >= R.q.length && !drops.length) { finish(false); return; }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  var reduceMo = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function ctReview() {
    var s = L.S(), r = s.list[s.i], R = s.round, n = R.nGood, got = R.gotN || 0;
    s.right += got; s.n += n; s.marks.push(got >= n ? 1 : 0);
    s.grid.push(got >= n ? '🟩' : got >= n * 0.6 ? '🟨' : '🟥');
    /* the whole list: gold = caught, outlined = fell but missed, faint = did not fall this round */
    var chips = r.good.map(function (t) { var on = R.got.indexOf(t) >= 0, fell = R.fell[t]; return '<li class="' + (on ? 'on' : fell ? '' : 'nf') + '">' + (on ? '<span aria-hidden="true">&#10003;</span>' : '') + esc(t) + (on ? '<span class="vh"> (caught)</span>' : fell ? '<span class="vh"> (missed)</span>' : '') + '</li>'; }).join('');
    var verses = r.vs.length ? '<blockquote class="ct-v">' + r.vs.map(function (v) { return '<p><b>' + esc(v.r.replace(/^.* (\d+:\d+)$/, '$1')) + '</b> ' + esc(v.v) + '</p>'; }).join('') + '<a href="' + esc(r.u) + '" target="_blank" rel="noopener">' + esc(r.ref) + ' (KJV)</a></blockquote>'
      : (r.u ? '<p class="ct-src"><a href="' + esc(r.u) + '" target="_blank" rel="noopener">Source: ' + esc(r.ref) + '</a></p>' : '');
    var head = R.out ? 'Out of hearts!' : got >= n ? (n < r.good.length ? 'You caught every one that fell!' : 'You caught them all!') : 'You caught ' + got + ' of ' + n;
    L.frame((s.team ? L.teamBar(s.team.T, s.team.T.turn % s.team.T.teams.length) : '') + '<div class="st-card ct-rev ' + kidsCls(s.lv) + '"><p class="st-k">' + esc(r.s) + (r.ref && !r.mfm ? ' &middot; ' + esc(r.ref) : '') + '</p>' +
      '<h2 class="st-h">' + esc(head) + '</h2>' +
      '<p class="ct-listk">The whole list</p><ul class="ct-chips" aria-label="The whole list">' + chips + '</ul>' +
      (R.wrong.length ? '<p class="ct-wrong">Not on the list: ' + R.wrong.map(esc).join(', ') + '</p>' : '') +
      verses + '<p class="ct-learn">' + esc(r.learn) + '</p>' +
      '<div class="wa-ans ok"><b>Round points</b><span>+' + fmt(R.pts) + '</span></div>' +
      '<button type="button" class="pg-btn gold wide ct-next" data-focus>' + (s.team ? 'Done' : s.i < s.list.length - 1 ? 'Next round' : 'See my score') + '</button></div>', s.team ? 'team' : '');
    X.sheet('.ct-rev .wa-ans, .ct-next', true, 'bar');
    L.bind('.ct-next', function () {
      if (s.team) { s.team.done(R.pts, got >= n, '<p class="gx-note-t">' + esc(r.s) + '</p>'); return; }
      if (s.i < s.list.length - 1) { s.i++; ctReady(); } else ctEnd();
    });
  }
  function ctEnd() {
    var s = L.S(), score = s.right, n = s.n; s.score = Math.min(score, n); s.n = Math.min(n, 30);
    if (s.lvl && window.PGL) {
      var lvl = s.lvl, r0 = s.list[0];
      window.PGL.card({ id: 'catch', n: lvl, frac: n ? Math.min(1, score / n) : 0, lb: 'catch', big: '<span class="gx-num">' + score + '<small>/' + n + '</small></span><span class="gx-cap">caught</span>',
        line: score >= n ? 'A perfect basket!' : score + ' of ' + n + ' caught.', verse: r0.ref && !r0.mfm ? { r: r0.ref } : null,
        shareLine: score + '/' + n + ' caught', grid: s.grid.join(''), gotw: X.gotwId() === 'catch',
        next: function (m) { ctStart(window.PGL.cfg('catch', m).lv, null, m); }, retry: function () { ctStart(s.lv, null, lvl); } });
      return;
    }
    L.result({ id: 'catch', lb: 'catch', win: score >= n * 0.8, big: '<span class="gx-num">' + score + '<small>/' + n + '</small></span><span class="gx-cap">caught</span>',
      rank: score >= n ? 'Perfect basket!' : score >= n * 0.8 ? 'Great catching!' : score >= n * 0.5 ? 'Well done!' : 'Keep practising!',
      msg: 'Every list comes from the Bible or the ministry. The more you play, the more of them you will know by heart.',
      k: 'Bible Catch · ' + LV[s.lv].name, shareTitle: 'Bible Catch (' + LV[s.lv].name + ')', shareLine: score + '/' + n + ' caught (' + fmt(s.pts) + ' pts)', grid: s.grid.join(''),
      againLabel: 'Play again', again: function () { ctStart(s.lv, null); } });
  }

  X.games2 = { pickLevel: pickLevel, intro: intro, pts: pts, LV_ORDER: LV_ORDER, kidsCls: kidsCls, lvRadios: lvRadios, lvRead: lvRead, tiles: tiles };
})();
