/* Service worker (audit E-06 / E-07 / E-08) — network-first, versioned cache.
   - Page navigations: network first; offline -> cached copy of that page, else the cached home page.
   - Assets (css/js/images/video): network first; offline -> cached copy only. A failed asset is NEVER
     answered with HTML (that used to make a missing image/video receive the home page).
   - Never caches query-string requests, cross-origin requests, non-GET or non-OK responses.
   - Bump CACHE when releasing so old caches are dropped on activate. */
var CACHE = 'mfm-v4-2026-12';
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.add(new Request('/', { cache: 'reload' })); }).catch(function () {}));
  self.skipWaiting();
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) { if (k !== CACHE) return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
function put(req, res) {
  if (res && res.ok && res.type === 'basic' && res.status === 200) {
    var copy = res.clone();
    caches.open(CACHE).then(function (c) { c.put(req, copy); }).catch(function () {});
  }
  return res;
}
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.indexOf('/.netlify/') === 0 || url.pathname.indexOf('/admin') === 0 || url.pathname.indexOf('/crew') === 0) return;
  if (req.headers.has('range')) return;            /* media byte ranges: let the browser handle them */
  var isPage = req.mode === 'navigate';
  if (url.search && !isPage) return;               /* versioned assets live in the HTTP cache */
  e.respondWith(
    fetch(req).then(function (res) { return url.search ? res : put(req, res); }).catch(function () {
      return caches.match(req, { ignoreSearch: isPage }).then(function (hit) {
        if (hit) return hit;
        if (isPage) return caches.match('/').then(function (home) { return home || Response.error(); });
        return Response.error();
      });
    })
  );
});

/* Phone and browser alerts (discoverability step 4, Dec 2026): opt-in only (js/push-optin.js), sent by
   netlify/functions/push-send.mjs. A tap opens the page the alert names. */
self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || 'MFM Mega Region 2 USA', {
    body: d.body || '', icon: '/img/apple-touch-icon.png', badge: '/img/apple-touch-icon.png',
    tag: d.tag || 'mr2', data: { url: d.url || '/' }
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = new URL((e.notification.data && e.notification.data.url) || '/', self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) { if (list[i].url === url && 'focus' in list[i]) return list[i].focus(); }
    return self.clients.openWindow ? self.clients.openWindow(url) : null;
  }));
});
