"""Builds 31-days.html, "31 Days to 2027" (Dawn, Dec 1 2026: MFM does not celebrate Christmas, so the daily doors walk
through December into the new year instead). Same header and footer as /games. Called by tools/build_site.py.
The doors are drawn by js/yearend.js from js/yearend-data.json (built by build_data.py)."""
import json
import random
import game_pages as G

TITLE = '31 Days to 2027: Open a Door Each Day'
DESC = ('Walk through December with God and cross over into 2027. From December 1 to 31, open a door each day for a '
        'King James verse, a short question, a prayer point and a surprise. From MFM Mega Region 2 USA.')
PATH = '/31-days'

FLAME = ('<svg class="ye-flame" viewBox="0 0 120 120" aria-hidden="true"><defs>'
         '<radialGradient id="yeR" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff3d6"/><stop offset=".6" stop-color="#f3d38a"/><stop offset="1" stop-color="#c9952c"/></radialGradient>'
         '<linearGradient id="yeF" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#c9452a"/><stop offset=".45" stop-color="#e85d26"/><stop offset=".8" stop-color="#ffb35c"/><stop offset="1" stop-color="#ffe3a3"/></linearGradient></defs>'
         '<circle cx="60" cy="60" r="56" fill="#142240" stroke="url(#yeR)" stroke-width="4"/>'
         '<circle cx="60" cy="60" r="47" fill="none" stroke="#f3d38a" stroke-opacity=".35" stroke-width="1.5"/>'
         '<path d="M60 22 C 66 40 84 48 80 70 C 78 84 70 92 60 94 C 50 92 42 84 40 70 C 38 58 46 52 48 42 C 52 50 54 54 58 56 C 58 44 56 32 60 22 Z" fill="url(#yeF)"/>'
         '<path d="M60 58 C 63 66 70 70 68 80 C 66 87 63 90 60 90 C 57 90 54 87 52 80 C 51 74 54 70 56 66 C 57 70 59 71 60 71 C 60 66 59 62 60 58 Z" fill="#fff3d6" opacity=".9"/></svg>')


def embers(n=60, seed=31):
    """Gold sparks rising slowly through the hero (fixed positions; no motion when the device asks for less)."""
    r = random.Random(seed)
    out = []
    for _ in range(n):
        sz = r.randint(3, 7)
        out.append('<i style="left:%.1f%%;bottom:%.1f%%;width:%dpx;height:%dpx;background:%s;animation-duration:%.1fs;animation-delay:-%.1fs"></i>'
                   % (r.uniform(2, 98), r.uniform(-5, 60), sz, sz, r.choice(['#ffd27a', '#ffe3a3', '#f3c45a', '#ff9a3c', '#fff3d6']), r.uniform(9, 18), r.uniform(0, 18)))
    return '<div class="ye-embers" aria-hidden="true">' + ''.join(out) + '</div>'


def build(root, write, set_share):
    head, tail = G._chrome(root)
    cd = ('<div class="xm-cd" id="xm-cd" aria-live="off"><p class="xm-cd-k" id="xm-cd-k">The first door opens in</p>'
          '<div class="xm-cd-row">' + ''.join('<div class="u"><b data-u="%s">00</b><span>%s</span></div>' % (u, l) for u, l in
                                              (('d', 'Days'), ('h', 'Hours'), ('m', 'Minutes'), ('s', 'Seconds'))) + '</div></div>')
    body = ('<section class="xm-hero ye"><div class="ye-shaft" aria-hidden="true"></div><div class="ye-year" aria-hidden="true">2027</div>' + embers() +
            '<div class="xm-hero-in">' + FLAME + '<span class="ye-rib">December 1 to 31</span>'
            '<h1>31 Days to <em>2027</em></h1>'
            '<p class="lead">Walk through December with God. Each day a new door opens with a verse, a short question, a prayer point and a surprise, until we cross over into the new year.</p>'
            + cd +
            '<div class="acts"><button type="button" class="xm-btn" id="xm-go" hidden>Open today’s door</button>'
            '<a class="xm-btn glass" href="#xm-doors">See all 31 doors</a></div></div><div class="ye-line" aria-hidden="true"></div></section>'
            '<section class="xm-doors" id="xm-doors"><div class="xm-doors-in"><span class="xm-k">The doors</span><h2>A new door every day</h2>'
            '<p class="sub">Each door opens at midnight, Central time. Missed one? Earlier doors stay open, so you can catch up.</p>'
            '<p class="xm-prog" id="xm-prog" aria-live="polite"></p><ol class="xm-grid" id="xm-grid" aria-label="The 31 doors of December"></ol></div></section>'
            '<section class="xm-more"><span class="xm-k dk">Cross over together</span><h2>Bring someone <em>along</em></h2>'
            '<div class="xm-cards">'
            '<a class="xm-c" href="/subscribe?source=31days"><span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg></span><b>Get each door by email</b><span>A short note each morning with that day’s door.</span><i>Sign up →</i></a>'
            '<a class="xm-c" href="/events/command-the-year-2027"><span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg></span><b>Command the Year 2027</b><span>January 16–17 in Houston with Dr. D. K. Olukoya.</span><i>See the program →</i></a>'
            '<a class="xm-c" href="/play"><span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="7" width="19" height="11" rx="5.5"/><path d="M7 12.5h4M9 10.5v4"/><circle cx="16" cy="11.5" r="1"/><circle cx="18" cy="13.5" r="1"/></svg></span><b>Play the Bible games</b><span>Play together with family and friends.</span><i>Play &amp; Grow →</i></a>'
            '</div></section>'
            '<div class="xm-dlg" id="xm-dlg"><div class="xm-card" role="dialog" aria-modal="true"></div></div>')
    lds = [{'@context': 'https://schema.org', '@type': 'WebPage', 'name': TITLE, 'url': G.ORIGIN + PATH, 'description': DESC,
            'inLanguage': 'en', 'isAccessibleForFree': True, 'publisher': G.PUB},
           G._crumbs(('Home', '/'), ('31 Days to 2027', PATH))]
    h = set_share(head, PATH, TITLE, DESC, '/img/og/31-days.jpg', '31 Days to 2027', doc=True)
    ld = ''.join('\n<script type="application/ld+json">%s</script>' % json.dumps(o, ensure_ascii=False).replace('</', '<\\/') for o in lds)
    h = h.replace('</head>', '<link rel="stylesheet" href="/css/yearend.css">' + ld + '\n</head>', 1)
    tail = tail.replace('</body>', '<script src="/js/yearend.js" defer></script>\n</body>', 1)
    write('31-days.html', h + '<main id="content" class="dz">' + body + '</main>' + tail)
    return PATH
