/* Event pop-up layout (Dawn, Nov 29 2026): phones = "Bottom sheet" (design 2), desktop = "Split view" (design 1).
   events.html fills the pop-up as before and then calls window.MFMEvtLayout(e, backdrop). This adds:
   - date cards (navy): one per part / session; 3 or more become swipe cards with dots;
   - "where" and "who" lines with icons, and a "View full flyer" link;
   - the main button first (Register / Get Tickets / Watch Live, else Add to Calendar), then the others.
   Nothing is invented: every card comes from the event's own schedule, dateLines, dateDisplay and time. */
(function () {
  var I = {
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>',
    tick: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9a3 3 0 0 0 0 6v3.5h18V15a3 3 0 0 1 0-6V5.5H3z"/><path d="M14 6v12" stroke-dasharray="2 2.5"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M7.5 7.5L12 3l4.5 4.5"/><path d="M5 12v6.5A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V12"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>',
    expand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg>'
  };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var DAYS = /^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday),\s*/;

  /* [{k: small label, d: date, t: time, n: name}] */
  function cards(e) {
    var out = [];
    if (e.schedule && e.schedule.length) {
      e.schedule.forEach(function (s, i) {
        var lab = String(s.label || ''), m = lab.split(/\s+[—–-]\s+/), when = String(s.when || s.shortDate || '');
        var w = when.split(/\s+·\s+/);
        var k = m.length > 1 ? m[0] : (e.schedule.length > 1 ? 'Part ' + (i + 1) : '');
        var n = m.length > 1 ? m.slice(1).join(' — ') : lab;
        out.push({ k: k, d: (w[0] || '').replace(/,\s*\d{4}$/, '').replace(/^(\w{3})\w*day,/, '$1,'), t: w.slice(1).join(' · '), n: n });
      });
      return out;
    }
    var dd = String(e.dateDisplay || e.date || ''), t = String(e.time || '');
    if (e.recurring) return [{ k: 'Weekly', d: dd, t: t, n: '' }];
    var m = dd.match(DAYS);
    return [{ k: m ? m[1] : 'Date', d: m ? dd.replace(DAYS, '') : dd, t: t, n: '' }];
  }

  window.MFMEvtIcons = I;
  window.MFMEvtLayout = function (e, mb) {
    try {
      mb.classList.add('evm2'); mb.classList.remove('evm2-more');
      var modal = mb.querySelector('.event-modal'), copy = mb.querySelector('.event-modal-copy');
      if (!modal || !copy) return;
      if (!copy.querySelector('.evm2-scroll')) {
        var scr = document.createElement('div'); scr.className = 'evm2-scroll'; scr.tabIndex = 0; scr.setAttribute('role', 'region'); scr.setAttribute('aria-label', 'Event details');
        var acts0 = copy.querySelector('.event-modal-actions');
        [].slice.call(copy.children).forEach(function (c) { if (c !== acts0) scr.appendChild(c); });
        copy.insertBefore(scr, acts0);
      }
      copy.querySelector('.evm2-scroll').scrollTop = 0;
      if (!modal.querySelector('.evm2-grab')) { var g = document.createElement('div'); g.className = 'evm2-grab'; g.setAttribute('aria-hidden', 'true'); modal.insertBefore(g, modal.firstChild); }
      var flyer = mb.querySelector('.event-modal-flyer');
      if (flyer && e.image) flyer.style.setProperty('--evm2-bg', 'url("' + String(e.image).replace(/"/g, '').replace(/^(?!\/|https?:)/, '/') + '")');
      /* "View full flyer" opens the picture itself */
      var vf = mb.querySelector('.evm2-view');
      if (!vf && flyer) { vf = document.createElement('a'); vf.className = 'evm2-view'; vf.target = '_blank'; vf.rel = 'noopener'; flyer.appendChild(vf); }
      if (vf) { if (e.image) { vf.href = e.image; vf.innerHTML = I.expand + '<span>View full flyer</span>'; vf.hidden = false; } else vf.hidden = true; }

      /* date cards */
      var when = document.getElementById('evm2When');
      if (!when) { when = document.createElement('div'); when.id = 'evm2When'; var th = document.getElementById('evtTheme'); th.parentNode.insertBefore(when, th.nextSibling); }
      var cs = cards(e), many = cs.length >= 3;
      when.className = 'evm2-when' + (cs.length === 2 ? ' two' : '') + (many ? ' swipe' : '');
      var html = '<div class="evm2-cards"' + (many ? ' tabindex="0" aria-label="Dates: swipe for more"' : '') + '>' + cs.map(function (c) {
        return '<div class="evm2-card">' + (c.k ? '<b>' + esc(c.k) + '</b>' : '') + '<span class="d">' + esc(c.d) + '</span>' + (c.t ? '<span class="t">' + esc(c.t) + '</span>' : '') + (c.n ? '<span class="n">' + esc(c.n) + '</span>' : '') + '</div>';
      }).join('') + '</div>';
      /* Dawn, Dec 7: on a computer there was no way to move to the next night; arrows now sit with the dots */
      if (many) html += '<div class="evm2-dots"><button type="button" class="evm2-arr" data-dv="-1" aria-label="Previous date" disabled>&#8249;</button><span class="evm2-ds" aria-hidden="true">' + cs.map(function (_, i) { return '<i' + (i ? '' : ' class="on"') + '></i>'; }).join('') + '</span><button type="button" class="evm2-arr" data-dv="1" aria-label="Next date">&#8250;</button><span>1 of ' + cs.length + '</span></div>';
      /* Dawn, Dec 8: sold-out events show a tag and no ticket button */
      if (e.soldOut) html = '<p class="evm2-sold">Sold out</p>' + html;
      when.innerHTML = html;
      if (many) {
        var sc = when.querySelector('.evm2-cards'), dots = when.querySelectorAll('.evm2-dots i'), lab = when.querySelector('.evm2-dots>span:last-child'), arr = when.querySelectorAll('.evm2-arr');
        var step = function () { return sc.firstChild ? sc.firstChild.getBoundingClientRect().width + 12 : 1; };
        var at = function () { return sc.scrollLeft + sc.clientWidth >= sc.scrollWidth - 4 ? cs.length - 1 : Math.min(cs.length - 1, Math.round(sc.scrollLeft / step())); };
        var mark = function () {
          var k = at();
          for (var i = 0; i < dots.length; i++) dots[i].className = i === k ? 'on' : '';
          lab.textContent = (k + 1) + ' of ' + cs.length;
          arr[0].disabled = sc.scrollLeft <= 2; arr[1].disabled = sc.scrollLeft + sc.clientWidth >= sc.scrollWidth - 4;
        };
        sc.addEventListener('scroll', mark, { passive: true });
        for (var q = 0; q < arr.length; q++) arr[q].addEventListener('click', function () { sc.scrollBy({ left: +this.getAttribute('data-dv') * step(), behavior: 'smooth' }); });
        setTimeout(mark, 0);
      }

      /* where / who */
      var meta = document.getElementById('evtMeta'); if (meta) meta.hidden = true;
      var host = document.getElementById('evtHost'), mp = host && host.closest('.event-modal-minister'); if (mp) mp.hidden = true;
      var sch = document.getElementById('evtSchedule'); if (sch) sch.hidden = true;
      var who = document.getElementById('evm2Who');
      if (!who) { who = document.createElement('div'); who.id = 'evm2Who'; who.className = 'evm2-who'; when.parentNode.insertBefore(who, when.nextSibling); }
      var v = String(e.venue || ''), vp = v.split(/\s+[—–]\s+/);
      var rows = '';
      if (v) rows += '<div class="evm2-ln">' + I.pin + '<div><b>' + esc(vp[0]) + '</b>' + (vp.length > 1 ? '<span>' + esc(vp.slice(1).join(' — ')) + '</span>' : '') + '</div></div>';
      /* Dawn (Nov 30): the minister and the host were run together and read as one person; the host now has its own line */
      var split = function (x) { var p = String(x).split(/\s+[—–,·]\s+|,\s+/); return '<b>' + esc(p[0]) + '</b>' + (p.length > 1 ? '<span>' + esc(p.slice(1).join(', ')) + '</span>' : ''); };
      if (e.ministering) rows += '<div class="evm2-ln">' + I.mic + '<div><span class="evm2-lb">Ministering</span>' + String(e.ministering).split(/\s+·\s+/).map(split).join('') + '</div></div>';
      if (e.host && e.host !== e.ministering) rows += '<div class="evm2-ln evm2-host">' + I.home + '<div><span class="evm2-lb">Hosted by</span>' + split(String(e.host).replace(/\s*\((Host|Host Pastor)\)/g, '')) + '</div></div>';
      who.innerHTML = rows; who.hidden = !rows;

      /* buttons: main one first */
      var tk = document.getElementById('evtTickets'), cal = document.getElementById('evtCal'), sh = document.getElementById('evtShare');
      var acts = mb.querySelector('.event-modal-actions');
      function label(el, ic, txt) { if (el) el.innerHTML = ic + '<span>' + esc(txt) + '</span>'; }
      var tkOn = tk && !tk.hidden;
      if (tkOn) label(tk, /watch live/i.test(tk.textContent) ? I.play : I.tick, tk.textContent.replace(/\s+/g, ' ').trim() || 'Register');
      label(cal, I.cal, 'Add to calendar');
      if (sh) label(sh, I.share, 'Share');
      acts.classList.toggle('evm2-cal-main', !tkOn);
      if (tkOn) { acts.insertBefore(tk, acts.firstChild); } else if (cal) { acts.insertBefore(cal, acts.firstChild); }
      if (tk && !tkOn) acts.appendChild(tk);
      var shown = [].filter.call(acts.children, function (c) { return !c.hidden; }).length;
      acts.classList.toggle('evm2-one-sec', shown === 2);
      fit(mb);
      if (window.requestAnimationFrame) requestAnimationFrame(function () { fit(mb); });
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fit(mb); });
      /* the sheet slides in and the date cards settle a moment later: check again once they have */
      setTimeout(function () { fit(mb); }, 380); setTimeout(function () { fit(mb); }, 900);
    } catch (err) {}
  };
  /* Dawn (Nov 30): the details window should never need scrolling. Step by step, make it more compact until
     everything fits: tighter verse and title, a slimmer flyer strip, then the description shortened behind
     "Read more" and, on the shortest phones, the flyer strip tucked away too ("Read more" brings it all back;
     that is the only time the window scrolls). */
  var FITS = ['evm2-fit1', 'evm2-fit2', 'evm2-fit3', 'evm2-fit4', 'evm2-fit5', 'evm2-fit6'];
  function over(mb) { var s = mb.querySelector('.evm2-scroll'); return s ? s.scrollHeight - s.clientHeight > 2 : false; }
  function fit(mb) {
    try {
      if (!mb || mb.hidden || mb.classList.contains('evm2-more')) return;
      FITS.forEach(function (c) { mb.classList.remove(c); });
      var d = document.getElementById('evtDesc'), more = mb.querySelector('.evm2-more-btn');
      if (more) more.hidden = true;
      function btn() {
        if (!mb.classList.contains('evm2-fit4') || !d) return;
        if (!more) {
          more = document.createElement('button'); more.type = 'button'; more.className = 'evm2-more-btn';
          more.addEventListener('click', function () { FITS.forEach(function (c) { mb.classList.remove(c); }); mb.classList.add('evm2-more'); more.hidden = true; });
          d.parentNode.insertBefore(more, d.nextSibling);
        }
        more.textContent = mb.classList.contains('evm2-fit5') ? 'Read more & see the flyer' : 'Read more';
        more.hidden = false;
      }
      for (var i = 0; i < FITS.length && over(mb); i++) { mb.classList.add(FITS[i]); btn(); }
    } catch (err) {}
  }
  var rt;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { var mb = document.getElementById('evtModal'); if (mb && mb.classList.contains('evm2')) fit(mb); }, 150); });
  /* a new event opened: start fresh */
  window.MFMEvtFitReset = function () { var mb = document.getElementById('evtModal'); if (mb) mb.classList.remove('evm2-more'); };
})();
