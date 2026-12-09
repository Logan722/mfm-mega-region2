/* MFM Mega Region 2 USA: engagement events for Plausible (Dawn, Nov 30 2026).
   Plausible already counts page views. This file adds the actions that page views cannot show:
     Game Start / Game Finish   (Play & Grow games, prop: game)
     Story Start / Story Finish (Bible Stories chapters, prop: story)
     Live Room                  (prop: action = create | join; the host's own join is not counted)
     Share                      (prop: via = WhatsApp | Share sheet | Copy link, page)
     Newsletter Signup          (prop: list = newsletter | fire-for-the-week, source)
   No personal data is sent: no names, emails, nicknames or branches. Safe to load on every page. */
(function () {
  'use strict';
  if (window.MFMTrack) return;
  window.plausible = window.plausible || function () { (window.plausible.q = window.plausible.q || []).push(arguments); };
  var path = location.pathname.replace(/\.html$/, '') || '/';
  var sent = {}, hosting = false;
  function track(name, props, onceKey) {
    if (onceKey) { if (sent[onceKey]) return; sent[onceKey] = 1; }
    try { window.plausible(name, { props: props || {} }); } catch (e) { /* analytics must never break the page */ }
  }
  window.MFMTrack = track;

  /* ---- requests the site already makes: sign-ups and live rooms ---- */
  if (window.fetch) {
    var realFetch = window.fetch;
    window.fetch = function (url, opts) {
      var p = realFetch.apply(this, arguments);
      try {
        var u = typeof url === 'string' ? url : (url && url.url) || '';
        var post = opts && String(opts.method || '').toUpperCase() === 'POST';
        if (post && /\/\.netlify\/functions\/(subscribe|fftw-subscribe)\b/.test(u)) {
          var list = /fftw/.test(u) ? 'fire-for-the-week' : 'newsletter', src = path;
          try { var b = JSON.parse(opts.body || '{}'); if (b.source) src = String(b.source).slice(0, 60); } catch (e) {}
          p.then(function (r) { if (r && r.ok) track('Newsletter Signup', { list: list, source: src }); }).catch(function () {});
        } else if (post && /\/\.netlify\/functions\/live\b/.test(u)) {
          var a = '', bb = {};
          try { bb = JSON.parse(opts.body || '{}'); a = String(bb.act || ''); } catch (e) {}
          if (a === 'create') { hosting = true; p.then(function (r) { if (r && r.ok) track('Live Room', { action: 'create' }); }).catch(function () {}); }
          else if (a === 'join' && !hosting && !bb.tv) p.then(function (r) { if (r && r.ok) track('Live Room', { action: 'join' }); }).catch(function () {});
        }
      } catch (e) {}
      return p;
    };
  }

  /* ---- shares ---- */
  var lastWa = 0; // a game's share button opens the share sheet on phones: count that tap once
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href*="wa.me/"],a[href*="api.whatsapp.com"],[data-lv="copy"],[data-share="copy"]');
    if (!a) return;
    lastWa = Date.now();
    track('Share', { via: a.tagName === 'A' ? 'WhatsApp' : 'Copy link', page: path });
  }, true);
  if (navigator.share) {
    var realShare = navigator.share.bind(navigator);
    try {
      navigator.share = function (data) { if (Date.now() - lastWa > 1500) track('Share', { via: 'Share sheet', page: path }); return realShare(data); };
    } catch (e) {}
  }

  /* ---- Play & Grow games (/play): the game stage shows the game name, and every game ends on a result card ---- */
  function watchGames() {
    var st = document.getElementById('play-app');
    if (!st || !window.MutationObserver) return;
    var current = '', finished = false;
    new MutationObserver(function () {
      if (st.hidden) { current = ''; finished = false; return; }
      var nm = st.querySelector('.st-name'), name = nm ? nm.textContent.trim().split(' \u00b7 ')[0].replace(/\s+practice$/i, '') : '';   /* 'Connections · #12' -> 'Connections' */
      if (name && name !== current && !/^Play\s*&\s*Grow$/i.test(name)) { current = name; finished = false; track('Game Start', { game: name }); }
      if (current && !finished && st.querySelector('.st-res')) { finished = true; track('Game Finish', { game: current }); }
      if (current && finished && !st.querySelector('.st-res')) finished = false;   /* "play again" */
    }).observe(st, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
  }

  /* ---- Bible Stories chapters (/stories/...) ---- */
  function watchStory() {
    if (!/^\/stories\//.test(path)) return;
    var story = path.replace(/^\/stories\//, '');
    document.addEventListener('click', function (e) {
      if (e.target && e.target.closest && e.target.closest('#start,#restart')) track('Story Start', { story: story }, 'start');
    }, true);
    var end = document.getElementById('end');
    if (end && window.MutationObserver) new MutationObserver(function () {
      if (end.classList.contains('on')) track('Story Finish', { story: story }, 'finish');
    }).observe(end, { attributes: true, attributeFilter: ['class'] });
  }

  function init() { watchGames(); watchStory(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
