/* 31 Days to 2027 (Dawn, Dec 1 2026; replaces the Christmas countdown, since MFM does not celebrate Christmas).
   A door opens each day at midnight Central time, Dec 1-31; Door 31 is Cross Over.
   Content: js/yearend-data.json (verses copied from the KJV by tools/yearend/build_data.py).
   Progress stays on this phone or computer only (localStorage). The private preview sets window.YE_PREVIEW to a day
   of December (e.g. 7) to show the page as it will look on that day. */
(function () {
  'use strict';
  var SITE = 'https://mfmmegaregion2usa.org/31-days';
  var KEY = 'mfm-yearend-2026';
  var grid = document.getElementById('xm-grid'); if (!grid) return;
  var dlg = document.getElementById('xm-dlg'), card = dlg.querySelector('.xm-card');
  var DATA = null, last = null, cur = 0;
  var ST = (function () { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })();
  ST.o = ST.o || {}; ST.r = ST.r || {};
  function save() { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function track(n, p) { try { window.MFMTrack && window.MFMTrack(n, p); } catch (e) {} }

  /* today in Central time: the day of December that is open (0 before Dec 1, 26+ after Christmas) */
  function ctDay() {
    if (window.YE_PREVIEW) return Math.max(1, Math.min(31, +window.YE_PREVIEW || 31));
    var p = {}; try { new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(new Date()).forEach(function (x) { p[x.type] = +x.value || x.value; }); }
    catch (e) { var d = new Date(Date.now() - 6 * 3600e3); p = { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() }; }
    if (p.year > 2026) return 99;
    if (p.year < 2026 || p.month < 12) return 0;
    return p.day;
  }
  var TODAY = ctDay();
  var LOCK = '<svg class="lk" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  var STAR = '<svg class="st" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 1.5 13.9 10.1 22.5 12 13.9 13.9 12 22.5 10.1 13.9 1.5 12 10.1 10.1Z"/></svg>';
  var OK = '<svg class="ok" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#142240" stroke="#e9b75a" stroke-width="1.5"/><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#ffd27a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function paint() {
    var h = '';
    for (var i = 1; i <= 31; i++) {
      var open = i <= TODAY, seen = ST.o[i], cls = 'xm-door' + (i === TODAY ? ' xm-today' : '') + (seen ? ' open' : '') + (i === 31 ? ' xm-big' : '');
      var lab = 'Door ' + i + ', December ' + i + (open ? (seen ? ', opened' : ', ready to open') : ', opens on December ' + i);
      var inner = i === 31
        ? (open ? STAR : LOCK) + '<span class="n">31</span><span class="bx"><span class="d">December 31</span><b>Cross Over into 2027</b></span>'
        : (open ? STAR : '') + '<span class="n">' + i + '</span><span class="d">' + (open ? (i === TODAY ? 'Open now' : 'Dec ' + i) : 'Dec ' + i) + '</span>' + (open ? '' : LOCK);
      h += '<li><button type="button" class="' + cls + '" data-d="' + i + '"' + (open ? '' : ' disabled') + ' aria-label="' + lab + '">' +
        (i === TODAY ? '<span class="tag">Today</span>' : '') + (seen ? OK : '') + inner + '</button></li>';
    }
    grid.innerHTML = h;
    var n = Object.keys(ST.o).length, pr = document.getElementById('xm-prog');
    if (pr) pr.innerHTML = n ? 'You have opened <span>' + n + ' of 31</span> doors' + (Object.keys(ST.r).length ? ' and answered ' + Object.keys(ST.r).length + ' right.' : '.') : '';
    var go = document.getElementById('xm-go');
    if (go) { go.hidden = TODAY < 1; go.textContent = TODAY >= 31 ? 'Open the Cross Over door' : 'Open door ' + TODAY; }
  }

  /* the live countdown: to Door 1 before December, then to the next door, then to Christmas Day */
  var CD = document.getElementById('xm-cd');
  function ctNow() {
    var p = {}; try { new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', hour12: false, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(new Date()).forEach(function (x) { p[x.type] = +x.value; }); }
    catch (e) { var d = new Date(Date.now() - 6 * 3600e3); p = { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate(), hour: d.getUTCHours(), minute: d.getUTCMinutes(), second: d.getUTCSeconds() }; }
    if (p.hour === 24) p.hour = 0;
    return p;
  }
  function tick() {
    if (!CD) return;
    var p = ctNow(), left = 86400 - (p.hour * 3600 + p.minute * 60 + p.second), k = CD.querySelector('#xm-cd-k');
    if (TODAY === 0) {
      var days = (p.year === 2026 && p.month === 11) ? 30 - p.day : 0;   // whole days left in November after today
      left += days * 86400; k.textContent = 'The first door opens in';
    } else if (TODAY > 31) { CD.classList.add('xm-live'); k.textContent = 'Happy New Year! All 31 doors are open'; CD.querySelector('.xm-cd-row').hidden = true; return; }
    else if (TODAY === 31) { CD.classList.add('xm-live'); k.innerHTML = 'Door 31 is open · we cross over into 2027 in'; CD.querySelector('[data-u="d"]').parentNode.hidden = true; }
    else { CD.classList.add('xm-live'); k.innerHTML = 'Door ' + TODAY + ' is open · next door in'; CD.querySelector('[data-u="d"]').parentNode.hidden = true; }
    var v = { d: Math.floor(left / 86400), h: Math.floor(left % 86400 / 3600), m: Math.floor(left % 3600 / 60), s: left % 60 };
    CD.querySelectorAll('[data-u]').forEach(function (b) { var x = v[b.getAttribute('data-u')]; b.textContent = (x < 10 ? '0' : '') + x; });
  }
  if (CD) { tick(); setInterval(tick, 1000); }

  function surprise(d) {
    var href = d.sh, lab = d.sl, ext = '';
    if (href === 'SHARE') return '';
    return '<div class="xm-sur"><span class="xm-k">Today’s surprise</span><p>' + esc(lab) + '</p><a class="xm-btn" href="' + esc(href) + '"' + ext + ' data-xs="' + d.day + '">Go</a></div>';
  }
  function verseHtml(d, show) {
    var v = esc(d.verse);
    if (show) { var hh = esc(d.hit), i = v.indexOf(hh); if (i >= 0) v = v.slice(0, i) + '<mark>' + hh + '</mark>' + v.slice(i + hh.length); }
    return '<blockquote class="xm-verse" id="xm-v">“' + v + '”<cite>' + esc(d.ref) + ' (KJV)</cite></blockquote>';
  }
  function shareText(d) { return 'Day ' + d.day + ' of 31 Days to 2027: “' + d.verse + '” (' + d.ref + ', KJV). Open today’s door: ' + SITE; }

  function openDoor(n) {
    var d = DATA[n - 1]; if (!d || n > TODAY) return;
    last = document.activeElement; cur = n;
    var done = ST.r[n] != null || ST.a && ST.a[n] != null;
    card.innerHTML = '<button type="button" class="xm-x" aria-label="Close">×</button>' +
      '<div class="xm-top"><div class="num">' + n + '</div><span class="xm-k">' + (n === 31 ? 'December 31 · Cross Over' : 'December ' + n) + '</span><h3 id="xm-t">' + esc(d.title) + '</h3></div>' +
      '<div class="xm-body">' + verseHtml(d, false) +
      '<p class="xm-q">' + esc(d.q) + '</p><div class="xm-opts" role="group" aria-label="Choose an answer">' +
      d.opts.map(function (o, i) { return '<button type="button" data-o="' + i + '">' + esc(o) + '</button>'; }).join('') + '</div>' +
      '<p class="xm-res" aria-live="polite"></p>' +
      '<div class="xm-after"><div class="xm-pray"><span class="xm-k">Today’s prayer point</span><p>' + esc(d.pray) + '</p></div>' + surprise(d) +
      '<div class="xm-share"><a href="https://wa.me/?text=' + encodeURIComponent(shareText(d)) + '" target="_blank" rel="noopener">Share on WhatsApp</a><button type="button" data-xc>Copy the verse</button></div>' +
      '<p class="xm-next">' + (n < 31 ? 'Door ' + (n + 1) + ' opens tomorrow. <a href="/subscribe?source=31days">Get it by email</a>' : 'Thank you for walking through December with us. See you in 2027!') + '</p></div></div>';
    card.setAttribute('aria-labelledby', 'xm-t');
    dlg.classList.add('on'); document.documentElement.style.overflow = 'hidden';
    card.querySelector('.xm-x').focus();
    if (!ST.o[n]) { ST.o[n] = 1; save(); }
    track('Year End Door', { day: String(n) });
    if (ST.a && ST.a[n] != null) answer(n, ST.a[n], true);
  }
  function answer(n, i, quiet) {
    var d = DATA[n - 1], bs = card.querySelectorAll('.xm-opts button'), res = card.querySelector('.xm-res');
    bs.forEach(function (b, j) { b.disabled = true; if (j === d.ans) b.classList.add('right'); else if (j === i) b.classList.add('wrong'); });
    res.className = 'xm-res' + (i === d.ans ? '' : ' no');
    res.textContent = i === d.ans ? 'That’s right!' : 'Not quite. The answer is “' + d.opts[d.ans] + '”.';
    card.querySelector('#xm-v').outerHTML = verseHtml(d, true);
    card.querySelector('.xm-after').classList.add('on');
    if (!quiet) { ST.a = ST.a || {}; ST.a[n] = i; if (i === d.ans) ST.r[n] = 1; save(); paint(); }
  }
  function close() { dlg.classList.remove('on'); document.documentElement.style.overflow = ''; paint(); var b = grid.querySelector('[data-d="' + (last && last.getAttribute && last.getAttribute('data-d')) + '"]'); (b || last || grid).focus && (b || last).focus(); }

  grid.addEventListener('click', function (e) { var b = e.target.closest('.xm-door'); if (b && !b.disabled) openDoor(+b.getAttribute('data-d')); });
  dlg.addEventListener('click', function (e) {
    if (e.target === dlg || e.target.closest('.xm-x')) return close();
    var o = e.target.closest('[data-o]'); if (o && !o.disabled) { answer(cur, +o.getAttribute('data-o')); return; }
    if (e.target.closest('[data-xc]')) { var t = card.querySelector('.xm-verse').innerText; try { navigator.clipboard.writeText(t + '\n' + SITE); e.target.textContent = 'Copied'; } catch (x) {} }
  });
  document.addEventListener('keydown', function (e) {
    if (!dlg.classList.contains('on')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') { var f = card.querySelectorAll('button:not([disabled]),a[href]'); if (!f.length) return; var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
  });
  var go = document.getElementById('xm-go'); if (go) go.addEventListener('click', function () { openDoor(Math.min(TODAY, 31)); });

  /* gold dust drifting slowly up through the beam (none when the device asks for less motion) */
  var du = document.querySelector('.xm-dust');
  if (du && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    var s2 = ''; for (var k = 0; k < 40; k++) s2 += '<i' + (k % 3 === 0 ? ' class="sp"' : '') + ' style="left:' + (k % 3 === 0 ? 4 + Math.random() * 92 : 30 + Math.random() * 40).toFixed(1) + '%;animation-duration:' + (14 + Math.random() * 12).toFixed(1) + 's;animation-delay:-' + (Math.random() * 24).toFixed(1) + 's"></i>'; du.innerHTML = s2;
  }

  paint();
  fetch((window.YE_DATA || '/js/yearend-data.json')).then(function (r) { return r.json(); }).then(function (j) {
    DATA = j.days;
    var m = /[?&#]door=(\d+)/.exec(location.search + location.hash); if (m && +m[1] <= TODAY) openDoor(+m[1]);
  });
})();
