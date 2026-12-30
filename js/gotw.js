/* Game of the Week + game names, shared by /play (js/games.js) and the homepage card (Dawn, 2026-11-27) */
(function () {
  var ICON = {
    bquiz: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="22" class="w"/><path d="M25 25a7 7 0 1 1 10 6.3c-2 1-3 2.4-3 4.7v1" class="s3"/><circle cx="32" cy="44" r="2.6" class="d"/><circle cx="50" cy="14" r="5" class="f"/></svg>',
    word: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="14" width="14" height="14" rx="3" class="w"/><rect x="25" y="14" width="14" height="14" rx="3" class="f"/><rect x="42" y="14" width="14" height="14" rx="3" class="w"/><rect x="8" y="34" width="14" height="14" rx="3" class="o"/><rect x="25" y="34" width="14" height="14" rx="3" class="w"/><rect x="42" y="34" width="14" height="14" rx="3" class="f"/></svg>',
    connect: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="8" width="22" height="10" rx="3" class="f"/><rect x="34" y="8" width="22" height="10" rx="3" class="f"/><rect x="8" y="22" width="22" height="10" rx="3" class="w"/><rect x="34" y="22" width="22" height="10" rx="3" class="w2"/><rect x="8" y="36" width="22" height="10" rx="3" class="w2"/><rect x="34" y="36" width="22" height="10" rx="3" class="w"/><rect x="8" y="50" width="48" height="8" rx="3" class="o"/></svg>',
    wheel: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="34" r="22" class="w"/><circle cx="32" cy="18" r="6" class="f"/><circle cx="47" cy="29" r="6" class="f"/><circle cx="42" cy="47" r="6" class="d"/><circle cx="22" cy="47" r="6" class="d"/><circle cx="17" cy="29" r="6" class="f"/><path d="M32 18 47 29 42 47" class="s2"/></svg>',
    dverse: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 14c8-3 16-2 22 3 6-5 14-6 22-3v36c-8-3-16-2-22 3-6-5-14-6-22-3Z" class="w"/><path d="M32 17v36" class="s2"/><circle cx="46" cy="44" r="9" class="f"/><path d="M46 39v5l3 2" class="s2"/></svg>',
    whoami: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="24" r="12" class="w"/><path d="M12 56c0-11 9-18 20-18s20 7 20 18Z" class="w"/><path d="M28 21a4 4 0 1 1 5.7 3.6c-1 .5-1.7 1.3-1.7 2.4" class="s3"/><circle cx="32" cy="31" r="1.8" class="d"/><circle cx="50" cy="12" r="5" class="f"/></svg>',
    build: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="10" width="30" height="11" rx="3" class="w"/><rect x="26" y="26" width="30" height="11" rx="3" class="f"/><rect x="8" y="42" width="22" height="11" rx="3" class="w2"/><rect x="34" y="42" width="22" height="11" rx="3" class="o"/></svg>',
    imposter: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="18" cy="26" r="8" class="w"/><circle cx="46" cy="26" r="8" class="w"/><circle cx="32" cy="20" r="9" class="f"/><path d="M4 54c0-9 6-15 14-15s14 6 14 15ZM32 54c0-9 6-15 14-15s14 6 14 15Z" class="w"/><path d="M18 56c0-10 6-17 14-17s14 7 14 17Z" class="f"/><path d="M28 19h8" class="s2"/></svg>',
    charades: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="16" y="6" width="32" height="20" rx="4" class="f"/><circle cx="32" cy="38" r="10" class="w"/><path d="M14 60c0-9 8-14 18-14s18 5 18 14Z" class="w"/><path d="M8 30l6 4M56 30l-6 4" class="s"/></svg>',
    pairs: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M6 40h52l-6 12H12Z" class="w"/><path d="M14 40V26h36v14" class="w2"/><path d="M22 26l10-10 10 10" class="f"/><circle cx="24" cy="33" r="3" class="d"/><circle cx="40" cy="33" r="3" class="d"/></svg>',
    story: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 18c8-4 16-3 24 2 8-5 16-6 24-2v32c-8-4-16-3-24 2-8-5-16-6-24-2Z" class="w"/><path d="M32 20v32" class="s2"/><path d="M20 40c-3-5 1-9 3-13 2 4 6 6 3 12" class="f"/><circle cx="44" cy="32" r="5" class="d"/></svg>',
    emoji: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="6" y="12" width="52" height="40" rx="10" class="w"/><circle cx="21" cy="30" r="7" class="f"/><circle cx="43" cy="30" r="7" class="o"/><path d="M14 44h36" class="s2"/><circle cx="52" cy="12" r="6" class="d"/></svg>',
    tline: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M6 32h52" class="s2"/><rect x="6" y="12" width="14" height="14" rx="3" class="f"/><rect x="25" y="38" width="14" height="14" rx="3" class="w"/><rect x="44" y="12" width="14" height="14" rx="3" class="o"/><circle cx="13" cy="32" r="3" class="d"/><circle cx="32" cy="32" r="3" class="d"/><circle cx="51" cy="32" r="3" class="d"/></svg>',
    cross: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="8" width="16" height="16" rx="2" class="w"/><rect x="24" y="8" width="16" height="16" rx="2" class="f"/><rect x="40" y="8" width="16" height="16" rx="2" class="w"/><rect x="24" y="24" width="16" height="16" rx="2" class="w"/><rect x="8" y="40" width="16" height="16" rx="2" class="w2"/><rect x="24" y="40" width="16" height="16" rx="2" class="o"/><rect x="40" y="40" width="16" height="16" rx="2" class="w"/></svg>',
    catch: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="22" cy="11" r="6" class="f"/><circle cx="42" cy="21" r="5" class="w"/><path d="M7 33h50l-7 23H14Z" class="w"/><path d="M13 41h38M16 49h32M26 33l2 23M38 33l-2 23" class="s2"/></svg>',
    more: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="5" y="14" width="24" height="36" rx="5" class="w"/><rect x="35" y="14" width="24" height="36" rx="5" class="w2"/><path d="M12 38l5-12 5 12M41 30l6 6 6-6" class="s2"/><circle cx="32" cy="8" r="5" class="f"/><circle cx="32" cy="56" r="4" class="o"/></svg>',
    said: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 10h48a4 4 0 0 1 4 4v26a4 4 0 0 1-4 4H30L16 56V44H8a4 4 0 0 1-4-4V14a4 4 0 0 1 4-4Z" class="w"/><path d="M16 22h32M16 32h20" class="s2"/><circle cx="50" cy="50" r="8" class="f"/><path d="M47 48a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1-1.5 2" class="s2"/></svg>',
    sort: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="22" y="6" width="20" height="16" rx="3" class="w"/><path d="M27 14h10" class="s2"/><path d="M26 26 14 38M38 26l12 12" class="s2"/><rect x="4" y="40" width="24" height="18" rx="4" class="f"/><rect x="36" y="40" width="24" height="18" rx="4" class="w"/></svg>',
    escape: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="14" y="6" width="36" height="52" rx="4" class="w"/><rect x="20" y="12" width="24" height="40" rx="2" class="w2"/><circle cx="38" cy="33" r="3" class="d"/><rect x="40" y="38" width="16" height="14" rx="3" class="f"/><path d="M44 38v-4a4 4 0 0 1 8 0v4" class="s2"/></svg>'
  };
  var G = {
    bquiz: { name: 'Quiz', line: 'Climb 30 levels in Quiz Climb, or race the 60-second Blitz. Questions from the Bible, MFM and our pastors\u2019 books.', badges: ['Daily', 'Solo', 'Team'], lb: 1 },
    word: { name: 'Word of the Day', line: 'Guess the Bible word in six tries, then read the verse it comes from.', badges: ['Daily', 'Solo'], lb: 1, gone: 1 },   /* removed Dec 2 2026 (Dawn): kept only so old scores in a profile still have a name */
    connect: { name: 'Connections', line: '16 words, 4 hidden groups from the Bible and the ministry. Find them with 4 mistakes or fewer.', badges: ['Daily', 'Solo', 'Team'], lb: 1, team: 1 },
    wheel: { name: 'Word Connect', line: 'Swipe the letters to make words and unlock a verse.', badges: ['Daily', 'Solo', 'Team'], lb: 1, team: 1 },
    dverse: { name: 'Daily Verse', line: 'Read today’s verse and find where it is: the book, then the chapter, in 5 tries.', badges: ['Daily', 'Solo', 'Team'], lb: 1, team: 1, gone: 1 },   /* removed Dec 8 2026 (Dawn): never again; kept so old scores keep a name */
    whoami: { name: 'Who Am I?', line: 'Clues about a Bible person, one at a time. The fewer you need, the more you score.', badges: ['Solo', 'Team'], lb: 1, team: 1 },
    build: { name: 'Verse Builder', line: 'A verse in pieces. Put it back in order against the clock.', badges: ['Solo', 'Team'], lb: 1, team: 1 },
    imposter: { name: 'Imposter', line: 'Everyone sees the same secret word except one. Give clues, then find the imposter.', badges: ['Team', '3+ players'], group: 1 },
    charades: { name: 'Charades', line: 'Phone on your forehead. Your team acts it out. Guess as many as you can in 60 seconds.', badges: ['Team'], group: 1 },
    pairs: { name: 'Noah’s Pairs', line: 'Find the animals two by two. Made for children, fun for everyone.', badges: ['Kids', 'Solo', 'Team'], lb: 1, team: 1 },
    story: { name: 'Bible Stories', line: 'Play through a Bible story as an animated storybook. Choose your character, answer as the story unfolds, and it keeps going.', badges: ['Story', 'Solo', 'Kids'], lb: 1 },
    /* new games (Dawn, Nov 28): one a Monday, each starting as Game of the Week (Mini Crossword Dec 7, Timeline Dec 14, Emoji Bible Dec 21, Escape Room Dec 28); every game for all ages, with Easy / Normal / Challenge (Kids levels removed Dec 7; Easy is for children) */
    emoji: { name: 'Emoji Bible', line: 'Guess the Bible story, person, verse or ministry book from the emojis, then read where it comes from.', badges: ['Solo', 'Team'], lb: 1, team: 1, from: '2026-12-21' },
    tline: { name: 'Timeline', line: 'Put the events of a Bible story, or the story of MFM, in the right order. Every card shows where it comes from.', badges: ['Solo', 'Team'], lb: 1, team: 1, from: '2026-12-14' },
    cross: { name: 'Mini Crossword', line: 'A small Bible crossword every day, with a clue from the ministry. Every answer comes with its verse or book.', badges: ['Daily', 'Solo'], lb: 1, from: '2026-12-07' },
    catch: { name: 'Bible Catch', line: 'Words fall from the sky. Catch the ones on the list, like the fruit of the Spirit or the twelve apostles, and let the rest fall.', badges: ['Solo', 'Team'], lb: 1, team: 1, from: '2026-12-01' },   /* Dec 2 2026 (Dawn): in place of Word of the Day */
    escape: { name: 'Escape Room', line: 'A new escape room every Monday, from the Bible and the ministry. Solve the locks to get out.', badges: ['Weekly', 'Solo'], lb: 1, from: '2026-12-28' },
    more: { name: 'More or Less', line: 'Two Bible numbers, one tap: which is more? Methuselah’s years or Gideon’s men? Every card comes with its verse.', badges: ['Solo', 'Team'], lb: 1, team: 1, from: '2027-01-04' },   /* Play & Grow Studio, Dec 16 2026 */
    said: { name: 'Who Said It?', line: 'A line from the Bible appears: who said it? Tap the speaker, then read the verse and the story behind it.', badges: ['Solo', 'Team'], lb: 1, team: 1, from: '2027-01-11' },   /* Play & Grow Studio, Dec 23 2026 */
    sort: { name: 'Sort It', line: 'A card appears: which group does it belong to? Old Testament or New, miracle or parable, Elijah or Elisha. Tap, then read the verse.', badges: ['Solo', 'Team'], lb: 1, team: 1, from: '2027-01-18' }   /* Play & Grow Studio, Dec 30 2026 */
  };
  var COL = { bquiz: ['#2c63d6', '#1d46a6'], word: ['#1f9d63', '#127046'], connect: ['#8a5cc7', '#5c3797'], wheel: ['#e2511f', '#a3330e'], dverse: ['#c48a1f', '#86590f'], whoami: ['#11908f', '#0a5e5d'], build: ['#d6336c', '#9a1d4a'], imposter: ['#44557a', '#232d46'], charades: ['#ff8a3d', '#c9501a'], pairs: ['#3fa34d', '#246f30'], story: ['#7a3fa0', '#4f2470'], emoji: ['#f0a31a', '#b36a00'], tline: ['#2f8fd0', '#1b5f91'], cross: ['#5a6fd8', '#3445a0'], escape: ['#b8442f', '#7d2817'], more: ['#3b5b92', '#243b63'], said: ['#6b4a8f', '#44305f'], sort: ['#8a3d5c', '#5a2139'], catch: ['#1f7a99', '#124f66']};
  /* weeks 1-8: each scorable game gets one turn; after that the server picks from play stats (netlify/functions/leaderboard.mjs uses the same ORDER and ROT_START) */
  var ORDER = ['wheel', 'connect', 'bquiz', 'whoami', 'build', 'pairs', 'story', 'catch'],   /* Daily Verse removed Dec 8 (Dawn: never again) */
      ROT_START = '2026-11-30';
  /* a new game starts as Game of the Week on the Monday it comes out; the weekly turns carry on around it (same DEBUT in leaderboard.mjs) */
  var DEBUT = { '2026-12-07': 'cross', '2026-12-14': 'tline', '2026-12-21': 'emoji', '2026-12-28': 'escape', '2027-01-04': 'more', '2027-01-11': 'said', '2027-01-18': 'sort' };
  function turn(wk) { var i = Math.max(0, Math.round((Date.parse(wk) - Date.parse(ROT_START)) / (7 * 864e5))); Object.keys(DEBUT).forEach(function (d) { if (d < wk) i--; }); return ORDER[((i % ORDER.length) + ORDER.length) % ORDER.length]; }
  function out(id) { var g = G[id]; return !!(g && g.from && W.today() < g.from); }
  function ct() { var p = {}; new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; }); return p; }
  function monday() { var p = ct(), dow = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 }[p.weekday]; return new Date(Date.parse(p.year + '-' + p.month + '-' + p.day + 'T12:00:00Z') - dow * 864e5).toISOString().slice(0, 10); }
  function left() { var p = ct(), dow = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 }[p.weekday], h = 24 - (+p.hour % 24) - (+p.minute > 0 ? 1 : 0); var d = 6 - dow; if (h >= 24) { h -= 24; d++; } return d > 0 ? d + 'd ' + h + 'h' : h + 'h'; }
  var W = window.GOTW = { ICON: ICON, G: G, COL: COL, ORDER: ORDER, ROT_START: ROT_START, server: null, monday: monday, left: left,
    DEBUT: DEBUT, out: out, today: function () { var p = ct(); return p.year + '-' + p.month + '-' + p.day; },
    id: function () { var wk = monday(); if (DEBUT[wk]) return DEBUT[wk]; if (W.server && G[W.server] && !out(W.server)) return W.server; return turn(wk); },
    href: function (id) { return (/\.html$/.test(location.pathname) || location.protocol === 'file:' ? 'play.html' : '/play') + '?play=' + id; } };
  /* homepage card */
  function paint() {
    var card = document.querySelector('[data-gw-card]'); if (!card) return;
    var id = W.id(), g = G[id], c = COL[id];
    card.querySelectorAll('[data-gw-name]').forEach(function (e) { e.textContent = g.name; });
    card.querySelectorAll('[data-gw-line]').forEach(function (e) { e.textContent = g.line; });
    card.querySelectorAll('[data-gw-left]').forEach(function (e) { e.textContent = left(); });
    card.querySelectorAll('[data-gw-ico]').forEach(function (e) { e.innerHTML = ICON[id]; e.style.setProperty('--c', c[0]); e.style.setProperty('--c2', c[1]); });
    card.querySelectorAll('[data-gw-play]').forEach(function (a) { a.setAttribute('href', W.href(id)); });
  }
  W.paint = paint;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paint); else paint();
})();
