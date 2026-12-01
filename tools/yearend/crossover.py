"""The Crossover hero (Dawn, Dec 1 2026, 11:30 AM CT): it replaces the Home page hero for December and the first week of
January, and it is the top of /31-days.
  December 1-31 (Central time): "Midnight Crossover" — a gold midnight clock showing the real Central time, fireworks,
    a shiny 3D gold 2027, the congregation drawn in silhouette with hands lifted, and the countdown to the next door
    (on Dec 31, to midnight).
  January 1-7, 2027: "We have crossed over" — our own people praising God (Florida crusade photos), gold confetti,
    "Happy New Year", pointing to Command the Year 2027 (Jan 16-17).
  From January 8 the Home page shows its usual hero again; /31-days keeps the January look as a look back.
The choice is made by a small inline script straight after the section (Central time), so the page never flashes the
wrong hero. The private preview sets window.YE_PREVIEW (a day of December, or 'ny') to show other days.
Motion (fireworks, confetti, the clock's second hand) is drawn by js/crossover.js; none when the device asks for less."""
import math
import random

FONT = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,900;1,9..144,600&display=swap">'
ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>'

# decide which look to show (Central time); kept tiny because it runs before the page paints
MODE_JS = ("(function(s){var P=window.XO_PREVIEW||window.YE_PREVIEW,m,d=0;if(P==='ny'){m='ny'}else if(P){m='dec';d=+P||1}else{var p={};"
           "try{new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(new Date()).forEach(function(x){p[x.type]=+x.value})}"
           "catch(e){var t=new Date(Date.now()-216e5);p={year:t.getUTCFullYear(),month:t.getUTCMonth()+1,day:t.getUTCDate()}}"
           "if(p.year===2026&&p.month===12){m='dec';d=p.day}else if(p.year===2027&&p.month===1&&p.day<=7){m='ny'}else if(p.year<2026||p.year===2026&&p.month<12){m='pre'}else{m='post'}}"
           "s.setAttribute('data-mode',m);s.setAttribute('data-day',d);document.documentElement.setAttribute('data-xo',m);%s})(document.currentScript.previousElementSibling);")
HOME_SWITCH = ("if(m==='dec'||m==='ny'){s.hidden=false;var h=document.querySelector('[data-home-hero]');if(h){h.hidden=true;"
               "var v=h.querySelector('video');if(v)v.remove()}document.documentElement.classList.add('xo-on')}")


def _clock():
    ticks = ''.join('<line x1="200" y1="%d" x2="200" y2="%d" transform="rotate(%d 200 200)"/>' % (((22, 40) if k % 5 == 0 else (24, 32)) + (k * 6,)) for k in range(60))
    nums = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']
    txt = ''.join('<text x="%.1f" y="%.1f">%s</text>' % (200 + 136 * math.sin(math.radians(k * 30)), 200 - 136 * math.cos(math.radians(k * 30)) + 9, n) for k, n in enumerate(nums))
    return ('<svg class="xo-clk" viewBox="0 0 400 400" aria-hidden="true"><defs><radialGradient id="xoCf" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#22366a"/><stop offset="1" stop-color="#0b1328"/></radialGradient>'
            '<linearGradient id="xoCg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0c2"/><stop offset=".35" stop-color="#e2ad4a"/><stop offset=".6" stop-color="#8e5d12"/><stop offset="1" stop-color="#f3c45a"/></linearGradient></defs>'
            '<circle cx="200" cy="200" r="196" fill="url(#xoCg)"/><circle cx="200" cy="200" r="184" fill="url(#xoCf)"/><circle cx="200" cy="200" r="176" fill="none" stroke="rgba(255,214,140,.35)" stroke-width="1.5"/>'
            '<g class="tk">' + ticks + '</g><g class="rn">' + txt + '</g>'
            '<g class="hd" data-h><rect x="195" y="88" width="10" height="122" rx="5"/></g><g class="hd" data-m><rect x="197" y="44" width="6" height="166" rx="3"/></g>'
            '<g class="sc" data-s><rect x="199" y="34" width="2" height="190" rx="1"/></g><circle cx="200" cy="200" r="11" fill="url(#xoCg)"/></svg>')


def _crowd():
    """The congregation drawn in silhouette, hands lifted (two rows). Drawn, not a photo."""
    rr = random.Random(7)

    def row(base, rmin, rmax, fill, lift):
        parts = []
        x = -30
        while x < 1480:
            r = rr.uniform(rmin, rmax); y = base - rr.uniform(0, 14)
            parts.append('<circle cx="%.0f" cy="%.0f" r="%.0f"/><rect x="%.0f" y="%.0f" width="%.0f" height="300" rx="%.0f"/>' % (x, y, r, x - 2.3 * r, y + 1.15 * r, 4.6 * r, 1.7 * r))
            if rr.random() < lift:
                for sgn in (-1, 1):
                    if rr.random() < .85:
                        sx, sy = x + sgn * 1.75 * r, y + 1.9 * r
                        L = r * rr.uniform(4.6, 5.6); w = r * .78; ang = sgn * rr.uniform(10, 30)
                        parts.append('<g transform="rotate(%.0f %.0f %.0f)"><rect x="%.0f" y="%.0f" width="%.0f" height="%.0f" rx="%.0f"/><circle cx="%.0f" cy="%.0f" r="%.0f"/></g>'
                                     % (ang, sx, sy, sx - w / 2, sy - L, w, L, w / 2, sx, sy - L, w * .72))
            x += r * rr.uniform(4.2, 5.4)
        return '<g fill="%s">%s</g>' % (fill, ''.join(parts))
    return ('<svg class="xo-crowd" viewBox="0 0 1440 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">%s%s</svg>'
            % (row(190, 11, 14, '#0d1430', .55), row(232, 14, 18, '#03050b', .6)))


def _embers(n=46, seed=3):
    """Gold and orange embers drifting slowly up (Dawn, Dec 1 12:20: embers instead of fireworks)."""
    r = random.Random(seed)
    return '<div class="xo-em" aria-hidden="true">' + ''.join(
        '<i style="left:%.1f%%;bottom:%.1f%%;width:%dpx;height:%dpx;background:%s;animation-duration:%.1fs;animation-delay:-%.1fs"></i>'
        % (r.uniform(2, 98), r.uniform(-5, 45), *(lambda s: (s, s))(r.randint(3, 6)), r.choice(['#ffd27a', '#ffb35c', '#ff9a3c', '#fff3d6', '#f3c45a']), r.uniform(8, 16), r.uniform(0, 16))
        for _ in range(n)) + '</div>'


def _bokeh(n, seed):
    r = random.Random(seed)
    return ''.join('<i style="left:%.1f%%;top:%.1f%%;width:%dpx;height:%dpx;background:%s;opacity:%.2f;animation-delay:-%.1fs"></i>'
                   % (r.uniform(0, 100), r.uniform(0, 90), *(lambda s: (s, s))(r.randint(18, 90)), r.choice(['#ffd27a', '#e85d26', '#c9952c', '#fff3d6']), r.uniform(.08, .22), r.uniform(0, 9))
                   for _ in range(n))


def gold(text):
    return '<span class="xo-g3" data-t="%s"><span>%s</span></span>' % (text, text)


def cd(kicker):
    return ('<div class="xo-cd" data-xo-cd><p class="xo-cdk" data-xo-cdk>%s</p><div class="xo-cdr">'
            '<div data-uw="d" hidden><b data-u="d">00</b><span>Days</span></div><div><b data-u="h">00</b><span>Hours</span></div>'
            '<div><b data-u="m">00</b><span>Minutes</span></div><div><b data-u="s">00</b><span>Seconds</span></div></div></div>') % kicker


PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/></svg>'
DOOR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16"/><path d="M4 21h16"/><circle cx="14.5" cy="12" r="1" fill="currentColor"/></svg>'
BACK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>'
PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>'


def hero(page):
    """page = 'home' or 'days'. Dawn's picks (Dec 1, 12:43 PM): December computer = A3 (glass plaque) with the clock and
    countdown on the LEFT and the plaque on the RIGHT; December phone = C5 (the clock is the 0 in 2027), spaced out and
    centred; January = B3 (wide banner, countdown fitted in its boxes); the small links = D5 (one split pill)."""
    home = page == 'home'
    H = 'h2'   # one h1 per page: the Home page keeps its own; /31-days gets the hidden one below
    LEAD = 'Walk through December with God. A new door opens every day with a verse, a question, a prayer point and a surprise, until we cross over into 2027 together.'
    SHORT = 'A new door opens every day of December, until we cross over into 2027 together.'
    if home:
        dec_btn = '<a class="xo-b1" href="/31-days" data-xo-go>Open today’s door</a><a class="xo-b2" href="/branches">Find a Church' + ARROW + '</a>'
        dec_pill = '<div class="xo-pill"><a href="/live">' + PLAY + 'Watch Live</a><a href="/31-days#xm-doors">' + DOOR + '31 doors</a></div>'
        ny_btn = '<a class="xo-b1" href="/events/command-the-year-2027">Command the Year 2027' + ARROW + '</a><a class="xo-b2" href="/branches">Find a Church' + ARROW + '</a>'
        ny_pill = '<div class="xo-pill"><a href="/live">' + PLAY + 'Watch Live</a><a href="/31-days">' + BACK + 'Look back</a></div>'
        mob_btn = dec_btn
    else:
        dec_btn = '<button type="button" class="xo-b1" id="xm-go" hidden>Open today’s door</button><a class="xo-b2" href="#xm-doors">See all 31 doors</a>'
        mob_btn = '<button type="button" class="xo-b1" data-xo-open>Open today’s door</button><a class="xo-b2" href="#xm-doors">See all 31 doors</a>'
        dec_pill = ny_pill = ''
        ny_btn = '<a class="xo-b1" href="/events/command-the-year-2027">Command the Year 2027' + ARROW + '</a><a class="xo-b2" href="#xm-doors">Look back at the 31 doors</a>'
    strip = ''.join('<i style="background-image:url(/img/crossover/%s-480.webp)"></i>' % p for p in ('purple', 'banner', 'joy', 'victory', 'arms'))
    clk = _clock()
    dec = ('<div class="xo-v xo-dec"><div class="xo-sky"></div><div class="xo-bk" aria-hidden="true">' + _bokeh(22, 4) + '</div>' + _embers() + _crowd() +
           # computers: the clock and countdown on the left, the glass plaque on the right
           '<div class="xo-in xo-dd"><div class="xo-time">' + clk + '<p class="xo-tz">Central Time</p>' + cd('Next door in') + '</div>'
           '<div class="xo-plq"><p class="xo-k xo-tab" data-xo-k>Door 1 is open</p>'
           '<' + H + ' class="xo-h"><span class="xo-xo">Cross over into</span> ' + gold('2027') + '</' + H + '>'
           '<p class="xo-ld" data-xo-ld>' + LEAD + '</p><div class="xo-ac">' + dec_btn + '</div>' + dec_pill + '</div></div>'
           # phones: the clock is the 0 in 2027
           '<div class="xo-in xo-mm"><p class="xo-k" data-xo-k>Door 1 is open</p><' + H + ' class="xo-sr">Cross over into 2027</' + H + '>'
           '<p class="xo-xo" aria-hidden="true">Cross over into</p><div class="xo-y20" aria-hidden="true">' + gold('2') + '<div class="xo-zero">' + clk.replace('xoCf', 'xoCfM').replace('xoCg', 'xoCgM') + '</div>' + gold('27') + '</div>'
           '<p class="xo-tz">Central Time</p>' + cd('Next door in') + '<p class="xo-ld" data-xo-sd>' + SHORT + '</p>'
           '<div class="xo-ac xo-col">' + mob_btn + '</div>' + dec_pill + '</div></div>')
    ny = ('<div class="xo-v xo-ny"><div class="xo-ph"></div><div class="xo-tint"></div><div class="xo-leak" aria-hidden="true"></div>'
          '<canvas class="xo-cf" data-xo-cf="150" aria-hidden="true"></canvas>'
          '<div class="xo-in xo-ban"><' + H + ' class="xo-h"><span class="xo-wide" data-xo-nk>Happy New Year</span><span class="xo-xo" data-xo-nh>We have crossed over into</span> ' + gold('2027') + '</' + H + '>'
          '<div class="xo-info"><blockquote class="xo-pq">“Thou crownest the year with thy goodness” <cite>Psalm 65:11</cite></blockquote>'
          + cd('Command the Year 2027 begins in') + '<div class="xo-ac">' + ny_btn + '</div></div>' + ny_pill + '</div>'
          '<div class="xo-strip" aria-hidden="true">' + strip + '</div></div>')
    top = ('<h1 class="xo-sr">MFM Mega Region 2 USA: come and cross over into 2027 with us</h1>' if home   # the usual hero (and its h1) is hidden while this shows
           else '<h1 class="xo-sr">31 Days to 2027: cross over into the new year</h1>')
    import json, html
    import days as _D   # tools/yearend/days.py: the 31 door titles, shown in the paragraph day by day (Dawn, Dec 1 1:01 PM)
    titles = html.escape(json.dumps([d['t'] for d in _D.DAYS], ensure_ascii=False), quote=True)
    sec = ('<section class="xo" data-xo data-page="%s" data-xo-titles="%s"%s aria-label="31 Days to 2027">%s%s%s</section>' % (page, titles, ' hidden' if home else '', top, dec, ny))
    return sec + '<script>' + (MODE_JS % (HOME_SWITCH if home else '')) + '</script>'


def inject_home(root, write):
    """Put the Crossover hero in front of the Home page hero (between markers), once per build."""
    p = root / 'index.html'
    t = p.read_text()
    a, b = '<!-- xo-home:start -->', '<!-- xo-home:end -->'
    block = a + hero('home') + b
    if a in t:
        i, j = t.index(a), t.index(b) + len(b)
        t = t[:i] + block + t[j:]
    else:
        k = t.index('<section class="home-hero"')
        t = t[:k] + block + t[k:]
    if 'css/crossover.css' not in t:
        t = t.replace('</head>', FONT + '<link rel="stylesheet" href="/css/crossover.css">\n</head>', 1)
    if 'js/crossover.js' not in t:
        t = t.replace('</body>', '<script src="/js/crossover.js" defer></script>\n</body>', 1)
    write('index.html', t)
