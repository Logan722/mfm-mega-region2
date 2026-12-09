/* Opt-in phone and browser alerts (discoverability step 4, Dec 2026). Fills every [data-push-optin] box with a small
   card: pick prayer reminders (before HD on Tuesday and OHE on Thursday) and/or games (the new Game of the Week on Monday),
   then press the button; the browser asks for permission. Nothing is sent to anyone who has not pressed it, and the same
   card turns alerts off. Server: /.netlify/functions/push (save) and push-send.mjs (send). Hidden where alerts can't work;
   on an iPhone that hasn't added the site to its Home Screen it explains how. Folded to one line until tapped, before and after
   turning on (Dawn, Dec 9 2026). */
(function () {
  var boxes = document.querySelectorAll('[data-push-optin]');
  if (!boxes.length) return;
  var API = '/.netlify/functions/push', LS = 'mr2-push';
  var ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var standalone = window.matchMedia && matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  var can = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  var css = '.po-wrap{padding:28px 20px 32px}.po{max-width:560px;margin:0 auto;background:#fff;border:1px solid #e7e0d2;border-radius:18px;padding:0;text-align:center;color:#2b3445}' +
    '.po .po-tog{display:flex;width:100%;min-height:52px;align-items:center;justify-content:center;gap:10px;padding:10px 18px;border:0;border-radius:18px;background:transparent;color:#142240;font:600 15.5px "Inter Tight",sans-serif;cursor:pointer;text-align:center}' +
    '.po .po-tog .po-ic{font-size:18px;line-height:1}.po .po-tog .po-ch{width:9px;height:9px;border-right:2px solid #c9952c;border-bottom:2px solid #c9952c;transform:rotate(45deg);margin:-4px 0 0 4px;flex:none;transition:transform .2s}' +
    '.po .po-tog[aria-expanded=true] .po-ch{transform:rotate(-135deg);margin-top:4px}.po .po-body{padding:4px 22px 20px}.po .po-body[hidden]{display:none}' +
    '.po h3{font-family:Fraunces,Georgia,serif;font-size:1.35rem;color:#142240;margin:0 0 6px}.po p{margin:0 0 14px;line-height:1.6;font-size:15.5px}' +
    '.po label{display:flex;gap:10px;align-items:flex-start;text-align:left;margin:0 auto 10px;max-width:420px;font-size:15.5px;line-height:1.45;cursor:pointer;min-height:24px}' +
    '.po input{width:20px;height:20px;margin:1px 0 0;flex:none;accent-color:#142240}.po .po-acts{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:14px}' +
    '.po button{min-height:44px;padding:0 22px;border-radius:999px;border:1.5px solid #142240;background:#142240;color:#fff;font:600 15px "Inter Tight",sans-serif;cursor:pointer}' +
    '.po button.po-off{background:transparent;color:#142240}.po .po-msg{margin:12px 0 0;font-size:14.5px;color:#4f5868}.po .po-msg:empty{display:none}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  function saved() { try { return JSON.parse(localStorage.getItem(LS) || 'null'); } catch (e) { return null; } }
  function keep(t) { try { t ? localStorage.setItem(LS, JSON.stringify(t)) : localStorage.removeItem(LS); } catch (e) {} }
  function b64(s) { var p = '='.repeat((4 - s.length % 4) % 4), r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')), a = new Uint8Array(r.length);
    for (var i = 0; i < r.length; i++) a[i] = r.charCodeAt(i); return a; }
  function track(n, p) { try { window.plausible && plausible(n, p ? { props: p } : undefined); } catch (e) {} }
  function post(body) { return fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(function (r) { if (!r.ok) throw 0; return r.json(); }); }

  function tog(text, icon) { return '<button type="button" class="po-tog" aria-expanded="false"><span class="po-ic" aria-hidden="true">' + icon + '</span><span>' + text + '</span><span class="po-ch" aria-hidden="true"></span></button>'; }
  function wire(box) { var b = box.querySelector('.po-tog'), body = box.querySelector('.po-body');
    b.addEventListener('click', function () { var open = body.hidden; body.hidden = !open; b.setAttribute('aria-expanded', open ? 'true' : 'false'); }); }
  function render(box, key) {
    var want = box.getAttribute('data-push-optin') || 'prayer games';
    var on = saved();
    if (!can) {
      if (ios && !standalone) {
        box.innerHTML = '<div class="po-wrap"><div class="po">' + tog('Get reminders on your iPhone', '🔔') + '<div class="po-body" hidden><p>First add this site to your Home Screen: tap the Share button, then "Add to Home Screen". ' +
          'Open it from there and you can turn on reminders for prayer and new games.</p></div></div></div>';
        wire(box);
      } else box.innerHTML = '';
      return;
    }
    var pick = function (t) { return on ? on.indexOf(t) >= 0 : want.indexOf(t) >= 0; };
    box.innerHTML = '<div class="po-wrap"><div class="po">' + (on ? tog('Your reminders are on', '✓') : tog('Get a reminder on your phone', '🔔')) +
      '<div class="po-body" hidden>' +
      '<p>' + (on ? 'Change what you get, or turn them off.' : 'Free, no sign-up, and you can turn them off any time.') + '</p>' +
      '<label><input type="checkbox" value="prayer"' + (pick('prayer') ? ' checked' : '') + '> <span>Prayer: an hour before Healing &amp; Deliverance Hour (Tuesday) and Open Heaven Encounter (Thursday)</span></label>' +
      '<label><input type="checkbox" value="games"' + (pick('games') ? ' checked' : '') + '> <span>Games: when the new Game of the Week is out (Monday)</span></label>' +
      '<div class="po-acts"><button type="button" class="po-go">' + (on ? 'Save' : 'Turn on reminders') + '</button>' +
      (on ? '<button type="button" class="po-off">Turn off</button>' : '') + '</div><p class="po-msg" role="status" aria-live="polite"></p></div></div></div>';
    wire(box);
    var msg = box.querySelector('.po-msg');
    box.querySelector('.po-go').addEventListener('click', function () {
      var topics = [].slice.call(box.querySelectorAll('input:checked')).map(function (i) { return i.value; });
      if (!topics.length) { msg.textContent = 'Tick at least one box.'; return; }
      msg.textContent = 'One moment…';
      Notification.requestPermission().then(function (perm) {
        if (perm !== 'granted') { msg.textContent = 'Alerts are blocked for this site. You can allow them in your browser settings.'; throw 'x'; }
        return navigator.serviceWorker.register('/sw.js').then(function () { return navigator.serviceWorker.ready; });
      }).then(function (reg) {
        return reg.pushManager.getSubscription().then(function (s) { return s || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(key) }); });
      }).then(function (sub) { return post({ sub: sub.toJSON(), topics: topics }); }).then(function () {
        var was = !!on; keep(topics); track(was ? 'Alerts changed' : 'Alerts on', { topics: topics.join('+') }); renderAll(key);
      }).catch(function (e) { if (e !== 'x') msg.textContent = 'That did not work. Please try again.'; });
    });
    var off = box.querySelector('.po-off');
    if (off) off.addEventListener('click', function () {
      navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (sub) {
        if (!sub) return;
        return post({ sub: sub.toJSON(), off: true }).then(function () { return sub.unsubscribe(); });
      }).then(function () { keep(null); track('Alerts off'); renderAll(key); }).catch(function () { msg.textContent = 'That did not work. Please try again.'; });
    });
  }
  function renderAll(key) { boxes.forEach(function (b) { render(b, key); }); }
  fetch(API).then(function (r) { return r.ok ? r.json() : {}; }).then(function (d) {
    if (!d || !d.key) return;          // alerts not set up on the server yet: show nothing
    if (can && Notification.permission === 'denied') keep(null);
    renderAll(d.key);
  }).catch(function () {});
})();
