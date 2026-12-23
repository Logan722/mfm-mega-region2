#!/usr/bin/env python3
"""MFM Mega Region 2 — static build step (run locally before each release; output is committed).

Writes every no-JavaScript fallback from the single source js/events-data.js so static HTML can
never disagree with the runtime (audit A-04, A-06, A-07, A-08, D-01, D-10, B-13 dock text):
  * Events page grid, Women + Gen218 programme grids, homepage "Next regional gathering" dock
  * Event detail pages: When line, schema.org Event, timed Add-to-Calendar, ticket button,
    expiry guard; creates a page for any upcoming event that has "page" but no file yet
  * Redirects (_redirects) for detail/share pages of programmes that have ended
  * sitemap.xml with real lastmod dates

Usage:  python3 tools/build_site.py [--now ISO8601]
Requires node (for tools/events-snapshot.js) and Pillow (image dimensions).
"""
import html, json, os, re, subprocess, sys, datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = 'https://mfmmegaregion2usa.org'
NOW = None
if '--now' in sys.argv:
    NOW = sys.argv[sys.argv.index('--now') + 1]

def snapshot():
    cmd = ['node', str(ROOT / 'tools' / 'events-snapshot.js')] + ([NOW] if NOW else [])
    return json.loads(subprocess.run(cmd, check=True, capture_output=True, text=True).stdout)

def esc(s):
    return html.escape(str(s or ''), quote=True)

def img_size(rel):
    try:
        from PIL import Image
        with Image.open(ROOT / rel) as im:
            return im.size
    except Exception:
        return None

def find_block(t, open_idx, tag='div'):
    """Return end index (exclusive) of the element starting at open_idx (balanced matching)."""
    depth, i = 0, open_idx
    rx = re.compile(r'<(/?)%s\b[^>]*>' % tag)
    for m in rx.finditer(t, open_idx):
        depth += -1 if m.group(1) else 1
        if depth == 0:
            return m.end()
    raise ValueError('unbalanced <%s>' % tag)

def replace_inner(t, start_tag_idx, new_inner, tag='div'):
    end = find_block(t, start_tag_idx, tag)
    open_end = t.index('>', start_tag_idx) + 1
    close_start = t.rindex('</%s>' % tag, start_tag_idx, end)
    return t[:open_end] + new_inner + t[close_start:]

ARROW = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'

def href_of(e):
    return e.get('page') or '/events'

def when_of(e):
    if e.get('dateLines'):
        return '; '.join(e['dateLines'])
    t = e.get('time') or ''
    d = e.get('dateDisplay') or e.get('date')
    return d + (' · ' + t if t and t not in d else '')

def card(e, badge):
    w_h = img_size(e['image'])
    dims = ' width="%d" height="%d"' % w_h if w_h else ''
    h = esc(href_of(e))
    return ('<article class="event-card"><a class="event-card-image" href="%s"><img src="%s" alt="%s" loading="lazy" decoding="async"%s%s><span>%s</span></a>'
            '<div><small>%s</small><h3><a href="%s">%s</a></h3><p>%s</p><div class="event-card-actions"><a class="inline-link" href="%s">Event details %s</a></div></div></article>'
            % (h, esc('/' + e['image'].lstrip('/')), esc(e.get('alt') or e['title']), dims, (' style="object-position:%s"' % esc(e['cardPos'])) if e.get('cardPos') else '', esc(badge), ('<br>'.join(esc(l) for l in e['dateLines']) if e.get('dateLines') else esc(e.get('dateDisplay') or e['date'])),
               h, esc(e['title']), esc(e.get('venue')), h, ARROW))

def dock_loc(e):
    v = e.get('venue') or ''
    if re.search(r'zoom|online', v, re.I):
        return 'Online'
    m = re.search(r"([A-Za-z.\-' ]+,\s*[A-Z]{2})", v)
    return m.group(1).strip() if m else ''

changed = []
def write(path, text):
    p = ROOT / path
    old = p.read_text() if p.exists() else None
    if old != text:
        p.write_text(text)
        changed.append(path)

FEATURE_CSS = ('<style>.ev-feature{background:#f8f6f1;padding:0 0 8px;position:relative;z-index:2}.ev-feature-card{margin-top:-120px!important}.ev-feature-card{max-width:940px;width:calc(100% - 56px);margin:0 auto;display:grid;grid-template-columns:300px 1fr;'
               'background:#fff;border:1px solid #e6dcc4;border-top:4px solid #c9952c;border-radius:0 0 18px 18px;overflow:hidden;box-shadow:0 14px 40px rgba(20,34,64,.10)}'
               '.ev-feature-img{display:block;background:#142240}.ev-feature-img img{display:block;width:100%;height:100%;min-height:290px;object-fit:cover;object-position:50% 0}'
               '.ev-feature-copy{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:30px 34px;gap:12px}'
               '.ev-feature-k{font:700 12px "Inter Tight",sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#8a6a1f}'
               '.ev-feature .ev-feature-title{font:600 1.6rem/1.15 Fraunces,serif!important;color:#142240;margin:0;text-wrap:balance}@media(min-width:1000px){.ev-feature .ev-feature-title{font-size:1.9rem!important;white-space:nowrap}}'
               '.ev-feature-when{margin:0;color:#3d4658;font:500 1rem/1.5 "Inter Tight",sans-serif}'
               '.ev-feature-btns{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;align-items:center;margin-top:6px}'
               '.ev-feature-go{display:inline-flex;align-items:center;justify-content:center;min-height:54px;padding:0 34px;border-radius:100px;background:#c9952c;color:#142240;'
               'font:800 1.05rem "Inter Tight",sans-serif;text-decoration:none;box-shadow:0 8px 20px rgba(201,149,44,.35)}.ev-feature-go:hover{background:#d9a73f}'
               '.ev-feature-more{display:inline-flex;align-items:center;min-height:44px;padding:0 8px;color:#142240;font:600 .95rem "Inter Tight",sans-serif;text-decoration:underline}'
               '.ev-feature-note{margin:0;color:#596170;font:500 .88rem "Inter Tight",sans-serif}'
               '@media(max-width:720px){.ev-feature-card{grid-template-columns:1fr;width:calc(100% - 32px);margin-top:-104px!important}'
               '.ev-feature-img{display:none}.ev-feature-copy{padding:20px 16px 20px;gap:8px}.ev-feature .ev-feature-title{font-size:1.42rem!important}.ev-feature-k{letter-spacing:.1em;font-size:11px}'
               '.ev-feature-go{width:100%;min-height:56px}.ev-feature-when{font-size:.95rem}}</style>')
FEATURE_GUARD = ('<script>(function(){var s=document.querySelector(".ev-feature[data-ends]");'
                 'if(s&&Date.now()>Date.parse(s.getAttribute("data-ends")))s.remove();})();</script>')

def feature_block(ev):
    """Top-of-page register banner for the one event flagged "featured" in events-data.js.
    Leaves the page on its own when the event ends (build drops it; the guard hides it until then)."""
    e = next((x for x in ev if x.get('featured') and x.get('_ticket') and not x.get('soldOut')), None)
    if not e:
        return ''
    w_h = img_size(e['image'])
    dims = ' width="%d" height="%d"' % w_h if w_h else ''
    go = e['_ticket'] + ('&' if '?' in e['_ticket'] else '?') + 'aff=mr2eventstop'
    f = e['featured'] if isinstance(e['featured'], dict) else {}
    return ('<section class="ev-feature" data-ends="%s" aria-labelledby="evFeatureTitle"><div class="ev-feature-card">'
            '<a class="ev-feature-img" href="%s"><img src="%s" alt="%s" decoding="async"%s%s></a>'
            '<div class="ev-feature-copy"><span class="ev-feature-k">%s</span><p class="ev-feature-title" id="evFeatureTitle" role="heading" aria-level="2">%s</p>'
            '<p class="ev-feature-when">%s</p>'
            '<div class="ev-feature-btns"><a class="ev-feature-go" href="%s" target="_blank" rel="noopener">%s</a>'
            '<a class="ev-feature-more" href="%s">Event details</a></div>'
            '<p class="ev-feature-note">%s</p></div></div></section>'
            % (esc(e['_end']), esc(href_of(e)), esc('/' + e['image'].lstrip('/')), esc(e.get('alt') or e['title']), dims,
               '',
               esc(f.get('kicker') or 'Register now'), esc(f.get('title') or e['title']),
               '<br>'.join(esc(l) for l in (f.get('lines') or [e.get('dateDisplay') or e['date'], e.get('venue') or ''])),
               esc(go), esc(f.get('button') or 'Register free'), esc(href_of(e)), esc(f.get('note') or ''))) + FEATURE_CSS + FEATURE_GUARD

def build_grids(ev):
    # Women + Gen218 programme grids (section is hidden at runtime when empty)
    for page, ministry, badge in (('women.html', 'women', 'Women'), ('gen218.html', 'gen218', 'Gen218')):
        t = (ROOT / page).read_text()
        i = t.index('Upcoming programmes')
        g = t.index('<div class="events-grid"', i)
        items = [e for e in ev if e.get('ministry') == ministry]
        inner = ''.join(card(e, badge) for e in items) or \
            '<p class="dept-empty">No upcoming programmes are scheduled right now — please check back soon. <a href="/events">See all events</a>.</p>'
        write(page, replace_inner(t, g, inner))
    # Events page grid: truthful no-JS list (the runtime re-renders it with modal buttons)
    t = (ROOT / 'events.html').read_text()
    g = t.index('<div class="events-grid"')
    inner = ''.join(card(e, 'Sold out' if e.get('soldOut') else 'Happening now' if e['_live'] else 'Upcoming') for e in ev)
    t = replace_inner(t, g, inner)
    t = re.sub(r'(<div class="filter-summary"><b>Upcoming &amp; ongoing</b><span>)[^<]*(</span>)',
               lambda m: m.group(1) + '%d event%s' % (len(ev), '' if len(ev) == 1 else 's') + m.group(2), t)
    t = re.sub(r'<!-- feature:start -->.*?<!-- feature:end -->', '', t, flags=re.S)
    t = t.replace('<section class="section wrap"><div class="filter-summary">',
                  '<!-- feature:start -->' + feature_block(ev) + '<!-- feature:end --><section class="section wrap"><div class="filter-summary">', 1)
    write('events.html', t)
    # Homepage dock static text (runtime refreshes it)
    t = (ROOT / 'index.html').read_text()
    e = ev[0]
    loc = dock_loc(e)
    dock = '<span><i></i> Coming up next</span><b>%s</b><small>%s</small><a href="%s">See details %s</a>' % (
        esc(e['title']), esc((e.get('dateDisplay') or e['date']) + (' · ' + loc if loc else '')), esc(href_of(e)),
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"></path><path d="m13 6 6 6-6 6"></path></svg>')
    i = t.find('<div class="service-dock"')
    if i >= 0:  # the Nov 2026 homepage shows the next gathering in the hero chip (runtime), not a dock
        write('index.html', replace_inner(t, i, dock))

DETAIL_GUARD = ('<script>(function(){var c=document.querySelector(".ev-cta[data-ends]");if(!c)return;'
                'if(Date.now()>Date.parse(c.getAttribute("data-ends"))){[].forEach.call(c.querySelectorAll("[data-live-only]"),function(a){a.remove();});'
                'var n=document.createElement("p");n.className="ev-ended";n.textContent="This programme has ended. See what\\u2019s coming up next.";c.parentNode.insertBefore(n,c);}})();</script>')

def detail_cta(e):
    btns = ''
    if e.get('soldOut'):
        btns += '<span class="ev-soldout" data-live-only style="display:inline-flex;align-items:center;align-self:center;min-height:32px;padding:0 14px;border-radius:6px;background:#f3e9d4;color:#6b4a0e;font-weight:700;letter-spacing:.1em;text-transform:uppercase;font-size:.78rem;cursor:default">Sold out</span>'
    if e.get('_ticket'):
        btns += '<a class="btn btn--fire" data-live-only href="%s" target="_blank" rel="noopener">%s</a>' % (esc(e['_ticket']), esc(e.get('linkLabel') or 'Register / Get Tickets'))
    btns += '<a class="btn btn--primary" data-live-only href="%s" target="_blank" rel="noopener">Add to Calendar</a>' % esc(e['_gcal'])
    btns += '<a class="btn btn--secondary" href="/events">All events</a>'
    return '<div class="ev-cta" data-ends="%s">%s</div>' % (esc(e['_end']), btns)

def schema_tag(e):
    return '<script type="application/ld+json">%s</script>' % json.dumps(e['_schema'], ensure_ascii=False)

def share_image(e):
    """1200x630 link-preview picture for an event (Dawn, Nov 28 2026): the whole flyer on a soft blurred copy of
    itself, under 300 KB so WhatsApp shows it. img/share/<slug>.jpg, remade when the flyer changes."""
    src = ROOT / e['image'].lstrip('/')
    out = ROOT / 'img' / 'share' / (e['page'].rstrip('/').split('/')[-1] + '.jpg')
    if not src.exists():
        return None
    if out.exists() and out.stat().st_mtime >= src.stat().st_mtime:
        return out
    try:
        from PIL import Image, ImageFilter, ImageEnhance
    except ImportError:
        return out if out.exists() else None
    W, H = 1200, 630
    im = Image.open(src).convert('RGB')
    bg = im.copy(); r = max(W / bg.width, H / bg.height)
    bg = bg.resize((int(bg.width * r) + 1, int(bg.height * r) + 1)); bg = bg.crop(((bg.width - W) // 2, (bg.height - H) // 2, (bg.width - W) // 2 + W, (bg.height - H) // 2 + H))
    bg = ImageEnhance.Brightness(bg.filter(ImageFilter.GaussianBlur(28))).enhance(0.45)
    r = min((W - 80) / im.width, (H - 52) / im.height); fg = im.resize((int(im.width * r), int(im.height * r)), Image.LANCZOS)
    bg.paste(fg, ((W - fg.width) // 2, (H - 8 - fg.height) // 2))
    bar = Image.new('RGB', (W, 8), (201, 149, 44)); bg.paste(bar, (0, H - 8))
    out.parent.mkdir(parents=True, exist_ok=True)
    for q in (84, 76, 68, 60):
        bg.save(out, 'JPEG', quality=q, optimize=True, progressive=True)
        if out.stat().st_size < 290 * 1024:
            break
    return out

def build_detail(e, template):
    path = e['page'].lstrip('/') + '.html'
    p = ROOT / path
    t = p.read_text() if p.exists() else template
    title = e.get('pageTitle') or e['title']
    when = when_of(e)
    desc_meta = (e['title'] + ' — ' + when + '. ' + (e.get('description') or ''))[:300]
    url = ORIGIN + e['page']
    img = ORIGIN + '/' + e['image'].lstrip('/')
    if not p.exists():
        # new page from the template: rewrite every content field
        t = re.sub(r'<title>.*?</title>', '<title>%s — MFM Mega Region 2 USA</title>' % esc(title), t, flags=re.S)
        for prop in ('og:title', 'twitter:title'):
            t = re.sub(r'(<meta (?:property|name)="%s" content=")[^"]*(")' % prop, lambda m: m.group(1) + esc(title) + m.group(2), t)
        for prop in ('og:url',):
            t = re.sub(r'(<meta property="%s" content=")[^"]*(")' % prop, lambda m: m.group(1) + url + m.group(2), t)
        for prop in ('og:image', 'twitter:image'):
            t = re.sub(r'(<meta (?:property|name)="%s" content=")[^"]*(")' % prop, lambda m: m.group(1) + img + m.group(2), t)
        t = re.sub(r'(<link rel="canonical" href=")[^"]*(")', lambda m: m.group(1) + url + m.group(2), t)
        t = re.sub(r'(<script type="application/ld\+json">\{"@context": "https://schema.org", "@type": "BreadcrumbList".*?"position": 3, "name": ")[^"]*(", "item": ")[^"]*(")',
                   lambda m: m.group(1) + e['title'].replace('"', '\\"') + m.group(2) + url + m.group(3), t, flags=re.S)
        t = re.sub(r'<span class="ev-badge \w+">[^<]*</span>', '<span class="ev-badge %s">Event</span>' % esc(e.get('badgeStyle') or 'gold'), t)
        t = re.sub(r'<h1 class="ev-title">.*?</h1>', '<h1 class="ev-title">%s</h1>' % esc(e['title']), t, flags=re.S)
        theme = '<p class="ev-theme">%s</p>' % esc(e['theme']) if e.get('theme') else ''
        t = re.sub(r'(<p class="ev-date">.*?</p>)<p class="ev-theme">.*?</p>', lambda m: m.group(1) + theme, t, flags=re.S)
        rows = '<div class="ev-row"><span class="ev-k">When</span><span class="ev-v">%s</span></div>' % esc(when)
        rows += '<div class="ev-row"><span class="ev-k">Where</span><span class="ev-v">%s</span></div>' % esc(e.get('venue'))
        if e.get('ministering'):
            rows += '<div class="ev-row"><span class="ev-k">Ministering</span><span class="ev-v">%s</span></div>' % esc(e['ministering'])
        if e.get('host'):
            rows += '<div class="ev-row"><span class="ev-k">Host</span><span class="ev-v">%s</span></div>' % esc(e['host'])
        body = rows + '\n          <p class="ev-desc">%s</p>\n          ' % esc(e.get('description'))
        if e.get('scripture'):
            q, _, ref = e['scripture'].partition('|')
            body += '<div class="ev-scripture">“%s”<cite>— %s</cite></div>\n          ' % (esc(q), esc(ref))
        t = re.sub(r'(<div class="ev-card">\s*).*?(?=<div class="ev-cta")', lambda m: m.group(1) + body, t, flags=re.S)
    # always refreshed (existing + new pages)
    # the flyer follows the data on every build, so a new flyer reaches pages that already exist (Nov 28)
    w_h = img_size(e['image']) or (1080, 1350)
    flyer = '<img width="%d" height="%d" src="/%s" alt="%s" loading="eager">' % (w_h[0], w_h[1], esc(e['image'].lstrip('/')), esc(e.get('alt') or e['title']))
    _wp = re.sub(r'\.(jpe?g|png)$', '.webp', e['image'].lstrip('/'))
    if _wp != e['image'].lstrip('/') and (ROOT / _wp).exists():
        flyer = '<picture><source type="image/webp" srcset="/%s">%s</picture>' % (esc(_wp), flyer)
    flyer = '<div class="ev-flyer">' + flyer + '</div>'
    t = re.sub(r'<div class="ev-flyer">.*?</div>\s*(?=<div class="ev-card">)', lambda m: flyer + '\n        ', t, flags=re.S)
    si = share_image(e)
    if si:
        simg = ORIGIN + '/img/share/' + si.name
        for prop in ('og:image', 'twitter:image'):
            t = re.sub(r'(<meta (?:property|name)="%s" content=")[^"]*(")' % prop, lambda m: m.group(1) + simg + m.group(2), t)
        t = re.sub(r'\s*<meta property="og:image:(?:width|height)" content="[^"]*">', '', t)
        t = re.sub(r'(<meta property="og:image" content="[^"]*">)', r'\1\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">', t, count=1)
    for name in ('description', 'og:description', 'twitter:description'):
        attr = 'property' if name.startswith('og:') else 'name'
        t = re.sub(r'(<meta %s="%s" content=")[^"]*(")' % (attr, re.escape(name)), lambda m: m.group(1) + esc(desc_meta) + m.group(2), t)
    # multi-night programmes: one line per night on the page (a run-on "; " line was hard to read on a real iPhone, Dec 3);
    # the meta descriptions above keep the one-line form
    when_html = '<br>'.join(esc(l) for l in e['dateLines']) if e.get('dateLines') else esc(when)
    t = re.sub(r'<p class="ev-date">.*?</p>', lambda m: '<p class="ev-date">%s</p>' % when_html, t, count=1, flags=re.S)
    t = re.sub(r'(<span class="ev-k">When</span><span class="ev-v">).*?(</span>)', lambda m: m.group(1) + when_html + m.group(2), t, count=1, flags=re.S)
    t = re.sub(r'<script type="application/ld\+json">\{"@context": "https://schema.org", "@type": "Event".*?</script>', lambda m: schema_tag(e), t, count=1, flags=re.S)
    t = re.sub(r'<div class="ev-cta"[^>]*>.*?</div>', lambda m: detail_cta(e), t, count=1, flags=re.S)
    t = t.replace('<a class="ev-back" href="/events.html">', '<a class="ev-back" href="/events">')
    t = t.replace('"item": "%s/events.html"' % ORIGIN, '"item": "%s/events"' % ORIGIN)
    if DETAIL_GUARD not in t:
        t = t.replace('</main>', '</main>\n' + DETAIL_GUARD, 1)
    if '.ev-ended{' not in t:
        t = t.replace('</style>', '    .ev-ended{ margin:22px 0 0; padding:12px 16px; border-left:3px solid var(--gold); background:#faf8f2; color:#5a6270; font-size:0.92rem; }\n  </style>', 1)
    write(path, t)
    return path

def build_details(ev):
    template = (ROOT / 'events' / 'womens-retreat.html').read_text()
    live_pages = set()
    for e in ev:
        if e.get('page', '').startswith('/events/'):   # an event may point at a page of its own (e.g. /pray-your-way, Dec 20)
            live_pages.add(build_detail(e, template))
    return live_pages

REDIR_START = '# --- build_site.py: ended programmes (do not edit by hand) ---'
REDIR_END = '# --- end build_site.py ---'

def build_redirects(live_pages, ev):
    """Detail + share pages of programmes that have ended -> /events (standing rule: never show past programmes)."""
    live_anchors = {e['anchor'] for e in ev}
    lines = []
    for p in sorted((ROOT / 'events').glob('*.html')):
        rel = 'events/' + p.name
        if rel not in live_pages:
            slug = p.stem
            lines += ['/events/%s  /events  301!' % slug, '/events/%s.html  /events  301!' % slug]
    for p in sorted((ROOT / 'share').glob('*.html')):
        if p.stem not in live_anchors:
            lines += ['/share/%s  /events  301!' % p.stem, '/share/%s.html  /events  301!' % p.stem]
    t = (ROOT / '_redirects').read_text()
    t = re.sub(re.escape(REDIR_START) + '.*?' + re.escape(REDIR_END) + '\n?', '', t, flags=re.S)
    block = REDIR_START + '\n' + '\n'.join(lines) + '\n' + REDIR_END + '\n'
    # ended-programme rules go FIRST so they win over any later generic rule
    write('_redirects', block + t)
    return [l.split()[0] for l in lines]

def build_latest_video():
    """Static fallback for 'Watch & grow' = the same atomic object the runtime function returns."""
    js = "require('./netlify/functions/latest-video.js').handler().then(r=>process.stdout.write(r.body))"
    try:
        v = json.loads(subprocess.run(['node', '-e', js], cwd=ROOT, capture_output=True, text=True, timeout=30).stdout)
    except Exception:
        v = {}
    if not v.get('ok'):
        print('latest video: feed unavailable, static fallback left unchanged')
        return
    t = (ROOT / 'index.html').read_text()
    t = re.sub(r'(<img width="1280" height="720" id="rf-latest-thumb" src=")[^"]*(" alt=")[^"]*(")',
               lambda m: m.group(1) + 'https://i.ytimg.com/vi/%s/maxresdefault.jpg' % v['id'] + m.group(2) + esc(v['title']) + m.group(3), t)
    t = re.sub(r'(<h2 id="rf-latest-title">)[^<]*(</h2>)', lambda m: m.group(1) + esc(v.get('headline') or v['title']) + m.group(2), t)
    t = re.sub(r'(<p id="rf-latest-by">)[^<]*(</p>)', lambda m: m.group(1) + esc(v.get('by') or 'Latest message') + m.group(2), t)
    write('index.html', t)


# ---------------------------------------------------------------- release systems (audit E-01..E-07, C-12)
SKIP_DIRS = ('admin/', 'newsletter/', 'tools/', 'node_modules/', 'img/')

def html_files():
    for f in sorted(ROOT.rglob('*.html')):
        rel = f.relative_to(ROOT).as_posix()
        if rel.startswith(SKIP_DIRS):
            continue
        yield rel

def stamp_assets():
    """Fingerprint every local CSS/JS reference: /css/x.css?v=<hash> (safe long-term caching, C-12)."""
    import hashlib
    cache = {}
    def h(path):
        if path not in cache:
            fp = ROOT / path
            cache[path] = hashlib.sha256(fp.read_bytes()).hexdigest()[:10] if fp.exists() else None
        return cache[path]
    rx = re.compile(r'((?:href|src)=")(/?)((?:css|js)/[\w.\-]+\.(?:css|js))(?:\?v=[\w]+)?(")')
    for rel in html_files():
        t = (ROOT / rel).read_text()
        def sub(m):
            v = h(m.group(3))
            return m.group(1) + '/' + m.group(3) + ('?v=' + v if v else '') + m.group(4) if v else m.group(0)
        write(rel, rx.sub(sub, t))

CSP_META = ("default-src 'self'; script-src 'self' 'unsafe-inline' https://plausible.io https://unpkg.com https://cdnjs.cloudflare.com; "
            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://unpkg.com https://cdnjs.cloudflare.com; "
            "font-src 'self' data: https://fonts.gstatic.com https://cdnjs.cloudflare.com; "
            "img-src 'self' data: blob: https://mfmmegaregion2usa.org https://www.mfmmegaregion2usa.org https://mfmmegaregion2yc.org https://www.mfmmegaregion2yc.org https://i.ytimg.com https://img.youtube.com https://*.tile.openstreetmap.org https://unpkg.com; "
            "media-src 'self' blob:; frame-src https://www.youtube-nocookie.com https://www.youtube.com; "
            "connect-src 'self' https://ingesteer.services-prod.nsvcs.net https://plausible.io https://nominatim.openstreetmap.org; "
            "worker-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'")

def ensure_csp_meta():
    """Enforced CSP on public pages (E-11). Delivered as a meta tag so the CMS at /admin keeps only the
    report-only header. frame-ancestors is covered by the X-Frame-Options header."""
    tag = '<meta http-equiv="Content-Security-Policy" content="%s">' % CSP_META
    for rel in html_files():
        t = (ROOT / rel).read_text()
        t2 = re.sub(r'<meta http-equiv="Content-Security-Policy" content="[^"]*">', tag, t)
        if t2 == t and 'http-equiv="Content-Security-Policy"' not in t:
            m = re.search(r'<meta charset="[^"]*"\s*/?>', t, re.I)
            if not m:
                continue
            t2 = t[:m.end()] + tag + t[m.end():]
        write(rel, t2)

def ensure_touch_icon():
    """Same home-screen icon tag on every page (E-05)."""
    tag = '<link rel="apple-touch-icon" href="/img/apple-touch-icon.png">'
    for rel in html_files():
        t = (ROOT / rel).read_text()
        if 'rel="apple-touch-icon"' in t or '</head>' not in t:
            continue
        write(rel, t.replace('</head>', tag + '\n</head>', 1))

def ensure_sw_registration():
    tag = '<script src="/js/sw-register.js" defer></script>'
    for rel in html_files():
        t = (ROOT / rel).read_text()
        if 'sw-register.js' in t or 'mobile-nav.js' not in t:
            continue
        i = t.find('<script src="/js/mobile-nav.js')
        write(rel, t[:i] + tag + '\n' + t[i:])

# Plausible (Dawn's own account, Nov 30 2026): the site's own script from the Plausible dashboard, plus its queue/init snippet
PLAUSIBLE_ID = 'pa-2lyptzyKAMqi7UhcH0X6Z'
PLAUSIBLE_TAG = ('<script async src="https://plausible.io/js/%s.js"></script>'
                 '<script>window.plausible=window.plausible||function(){(plausible.q=plausible.q||[]).push(arguments)},'
                 'plausible.init=plausible.init||function(i){plausible.o=i||{}};plausible.init()</script>') % PLAUSIBLE_ID
OLD_PLAUSIBLE = re.compile(r'[ \t]*<script defer data-domain="mfmmegaregion2usa\.org" src="https://plausible\.io/js/script\.js"></script>\n?')
TRACK_TAG = '<script defer src="/js/track.js"></script>'
NO_ANALYTICS = ('_template.html', 'share/', 'present.html')

def ensure_analytics():
    """Dawn, Nov 30 2026: every visitor page is counted (Plausible) and sends engagement events (js/track.js):
    game start/finish, story start/finish, shares, live rooms, newsletter sign-ups. Instant-redirect pages are skipped."""
    for rel in html_files():
        if rel.startswith(NO_ANALYTICS):
            continue
        t = (ROOT / rel).read_text()
        if '</head>' not in t or 'http-equiv="refresh"' in t or "location.replace('/" in t:
            continue
        t2 = OLD_PLAUSIBLE.sub('', t)               # the old shared script (before Dawn's own Plausible site)
        if t2 != t:
            write(rel, t2); t = t2
        add = ''
        if PLAUSIBLE_ID not in t:
            add += PLAUSIBLE_TAG + '\n'
        if '/js/track.js' not in t:
            add += TRACK_TAG + '\n'
        if add:
            write(rel, t.replace('</head>', add + '</head>', 1))

# Page-to-page transitions (Dawn, Dec 1 2026): moving between pages of the site, the menu bar stays put while the
# page content fades and rises in (about a quarter of a second). Browsers that can't do this simply change page as
# before; people who ask their device for less motion get no animation. Inline so it is there before the first paint.
VT_TAG = ('<style id="mfm-vt">@media (prefers-reduced-motion:no-preference){@view-transition{navigation:auto}'
          '.site-nav{view-transition-name:mfm-header}'
          '::view-transition-group(mfm-header){animation-duration:0s}'
          '::view-transition-old(mfm-header){animation:none;opacity:0}::view-transition-new(mfm-header){animation:none}'
          '::view-transition-old(root){animation:none}'   # the old page stays underneath while the new one fades in (no white flash)
          '::view-transition-new(root){animation:mfmVtIn .28s cubic-bezier(.2,.8,.2,1) both}'
          '@keyframes mfmVtIn{from{opacity:0;transform:translateY(12px)}}}</style>')

def ensure_page_transitions():
    for rel in html_files():
        if rel.startswith(('admin/', 'share/')) or rel in ('_template.html', 'present.html'):
            continue
        t = (ROOT / rel).read_text()
        if '</head>' not in t or 'http-equiv="refresh"' in t:
            continue
        t2 = re.sub(r'<style id="mfm-vt">.*?</style>\n?', '', t, flags=re.S)
        write(rel, t2.replace('</head>', VT_TAG + '\n</head>', 1))

LEGACY_START = '# --- build_site.py: legacy .html -> clean URLs (do not edit by hand) ---'
LEGACY_END = '# --- end legacy ---'
RENAMED = [('/watch', '/live'), ('/branches/mfm-revival-and-solution-center', '/branches/mfm-breakthrough-and-solution-center')]  # Nov 29 2026: NC branch renamed
NO_LEGACY = {'thanks.html', '404.html', 'give.html', '_template.html', 'present.html', 'subscribe.html'}

def build_legacy_redirects(ended):
    """One permanent redirect from every legacy .html route to its clean URL (E-04)."""
    lines = ['/index.html  /  301!']
    # renamed pages: old address -> new address (Oct 14 2026: Watch page is now /live)
    for old, new in RENAMED:
        lines += ['%s  %s  301!' % (old, new), '%s/  %s  301!' % (old, new), '%s.html  %s  301!' % (old, new)]
    # retired pages (Oct 27 2026: message pages of YouTube Shorts, which are no longer on Media) -> tools/retired-pages.json
    rp = ROOT / 'tools' / 'retired-pages.json'
    retired = json.loads(rp.read_text()) if rp.exists() else []
    # a retired message page that exists again (a deleted video re-uploaded under the same title, Nov 27) must not redirect any more
    live_again = [r for r in retired if r['from'].startswith('/messages/') and (ROOT / (r['from'].lstrip('/') + '.html')).exists()]
    if live_again:
        retired = [r for r in retired if r not in live_again]
        rp.write_text(json.dumps(retired, indent=1) + '\n')
        print('redirects: message page is back, redirect dropped:', ', '.join(r['from'] for r in live_again))
    for r in retired:
        lines += ['%s  %s  301!' % (r['from'], r['to']), '%s.html  %s  301!' % (r['from'], r['to'])]
    for rel in html_files():
        if rel in NO_LEGACY or rel == 'index.html' or rel.startswith('share/'):
            continue
        clean = '/' + rel[:-5]
        if clean in ended:
            continue
        lines.append('/%s  %s  301!' % (rel, clean))
    t = (ROOT / '_redirects').read_text()
    t = re.sub(re.escape(LEGACY_START) + '.*?' + re.escape(LEGACY_END) + '\n?', '', t, flags=re.S)
    write('_redirects', t.rstrip('\n') + '\n' + LEGACY_START + '\n' + '\n'.join(lines) + '\n' + LEGACY_END + '\n')

SITEMAP_TOP = [('/', 'index.html', 'weekly', '1.0'), ('/about', 'about.html', 'monthly', '0.8'), ('/events', 'events.html', 'weekly', '0.9'),
               ('/branches', 'branches.html', 'monthly', '0.8'), ('/gallery', 'gallery.html', 'monthly', '0.7'), ('/media', 'media.html', 'weekly', '0.8'),
               ('/live', 'live.html', 'weekly', '0.8'), ('/ministries', 'ministries.html', 'monthly', '0.7'), ('/women', 'women.html', 'monthly', '0.7'),
               ('/gen218', 'gen218.html', 'monthly', '0.7'), ('/links', 'links.html', 'monthly', '0.5'),
               ('/play', 'play.html', 'daily', '0.7'), ('/testimonies', 'testimonies.html', 'monthly', '0.6'), ('/reach-out', 'reach-out.html', 'yearly', '0.6'),
               ('/reach-out/prayer', 'reach-out/prayer.html', 'yearly', '0.6'), ('/reach-out/testimony', 'reach-out/testimony.html', 'yearly', '0.6'), ('/reach-out/contact', 'reach-out/contact.html', 'yearly', '0.6'),
               # Dec 3 SEO code scan: these indexable pages were missing from the sitemap
               ('/fire-for-the-week', 'fire-for-the-week.html', 'weekly', '0.7'), ('/subscribe', 'subscribe.html', 'monthly', '0.6'), ('/privacy', 'privacy.html', 'yearly', '0.3')]
# Gallery album pages ('See all') — picked up automatically
SITEMAP_TOP += [('/' + Path(f).stem, Path(f).name, 'monthly', '0.6') for f in sorted(Path(__file__).resolve().parent.parent.glob('gallery-*.html'))]

def build_sitemap(live_pages):
    """Sitemap with truthful lastmod: today for pages changed since the published baseline, otherwise the previous date (E-01, E-02)."""
    import hashlib
    old = (ROOT / 'sitemap.xml').read_text()
    prev = dict(re.findall(r'<loc>https://mfmmegaregion2usa\.org([^<]*)</loc>\s*<lastmod>([^<]+)</lastmod>', old))
    # Each page's content hash (asset ?v= stamps ignored) from the last build: lastmod moves only when a page really
    # changes, so IndexNow (pages with lastmod in the last 2 days) stops resending every page on every publish (Dec 9 2026).
    base_file = ROOT / 'tools' / 'sitemap-hashes.json'
    base = json.loads(base_file.read_text()) if base_file.exists() else {}
    seen = {}
    today = (NOW or datetime.date.today().isoformat())[:10]
    def lastmod(loc, rel):
        data = re.sub(rb'\?v=[0-9a-f]{6,}', b'', (ROOT / rel).read_bytes())
        h = hashlib.sha1(data).hexdigest()
        seen[rel] = h
        if base.get(rel) == h and loc in prev:
            return prev[loc]
        if not base and loc in prev:       # first run: keep the dates we have
            return prev[loc]
        return today
    urls = list(SITEMAP_TOP)
    urls += [('/branches/' + Path(f).stem, 'branches/' + Path(f).name, 'monthly', '0.6') for f in sorted((ROOT / 'branches').glob('*.html'))]
    urls += [('/messages/' + Path(f).stem, 'messages/' + Path(f).name, 'yearly', '0.5') for f in sorted((ROOT / 'messages').glob('*.html'))]
    # Play & Grow Bible Stories chapters: only chapters already released (js/stories.js "added" date, US Central)
    rel_at = dict(re.findall(r"id: '([\w-]+)'[^{}]*?added: '(\d{4}-\d{2}-\d{2})'", (ROOT / 'js' / 'stories.js').read_text()))
    ct_today = (datetime.datetime.utcnow() - datetime.timedelta(hours=6)).date().isoformat() if not NOW else NOW[:10]
    urls += [('/stories/' + Path(f).stem, 'stories/' + Path(f).name, 'monthly', '0.6') for f in sorted((ROOT / 'stories').glob('*.html'))
             if rel_at.get(Path(f).stem, '0000') <= ct_today]
    # Daily declaration pages (Dawn, Nov 30: they were missing from the sitemap)
    urls += [('/declaration/' + Path(f).stem, 'declaration/' + Path(f).name, 'never', '0.5') for f in sorted((ROOT / 'declaration').glob('2*.html')) if Path(f).stem <= ct_today]
    urls += [('/' + p[:-5], p, 'weekly', '0.7') for p in sorted(live_pages)]
    out = ['<?xml version="1.0" encoding="UTF-8"?>', '<!-- build: %s — generated by tools/build_site.py (current/upcoming events only) -->' % today,
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for loc, rel, freq, pri in urls:
        out.append('  <url>\n    <loc>%s%s</loc>\n    <lastmod>%s</lastmod>\n    <changefreq>%s</changefreq>\n    <priority>%s</priority>\n  </url>' % (ORIGIN, loc, lastmod(loc, rel), freq, pri))
    out.append('</urlset>')
    write('sitemap.xml', '\n'.join(out) + '\n')
    base_file.write_text(json.dumps(seen, sort_keys=True, indent=0) + '\n')
    return len(urls)

def main():
    # Dawn, Dec 7 2026 (firm): no Christmas or nativity content in any game or quiz; a regenerated bank can't bring it back
    import subprocess, sys as _sys
    subprocess.run([_sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bank', 'strip_nativity.py')], check=False)
    # Media library <- YouTube channel (new uploads get a card + message page; skip with MFM_NO_FEED=1)
    if not os.environ.get('MFM_NO_FEED'):
        subprocess.run([sys.executable, str(ROOT / 'tools' / 'sync_media.py')], check=False)
    try:                                           # Play & Grow "Our messages" questions <- new sermons (Nov 27 2026)
        import quiz_messages
        quiz_messages.build()
    except Exception as e:                         # never let the quiz stop a site build
        print('quiz messages: skipped (%s)' % e)
    try:                                           # one icon set for leader social links (Dec 2 2026)
        import social_icons, branch_albums, footer_social
        social_icons.main()
        branch_albums.main()
        footer_social.main()           # one 'Follow Mega Region 2' row in every footer (Dec 2 2026)
    except Exception as e:
        print('social icons: skipped (%s)' % e)
    ev = snapshot()
    build_latest_video()
    import newsletter_hub                          # /newsletter: latest issue + archive from Brevo sends
    newsletter_hub.build(ROOT, write)
    import gallery_index                           # /gallery: bento (desktop) + album cards (phone) <- tools/gallery-albums.json
    gallery_index.build(ROOT, write)
    gallery_index.album_pages(ROOT, write)
    import photo_share                             # /photo/<album>/<n>: share one exact photo with its own preview (Dec 13)
    photo_share.build(ROOT, write)
    import home_gallery                            # homepage gallery section <- /gallery albums (newest first)
    home_gallery.build(ROOT, write)
    build_grids(ev)
    import share_meta                              # link previews + /reach-out/prayer|testimony|contact
    share_meta.build_share(ROOT, write)
    (ROOT / 'reach-out').mkdir(exist_ok=True)
    share_meta.build_reach_pages(ROOT, write)
    live = build_details(ev)
    import game_pages                              # /games + /games/<slug>: search pages for each released game (Nov 30)
    sys.path.insert(0, str(ROOT / 'tools' / 'og'))
    import pages as OG
    games = game_pages.build(ROOT, write, OG.GAMES, share_meta.set_share)
    import quiz_pages                              # /bible-quiz + /bible-quiz/<book>: questions by book of the Bible (Dec 9 discoverability step 2)
    games += quiz_pages.build(ROOT, write, share_meta.set_share)
    import story_text_pages                        # /bible-stories + /bible-stories/<character>: the stories in text (Dec 9 discoverability step 6)
    games += story_text_pages.build(ROOT, write, share_meta.set_share)
    import branch_local                            # branch pages: local text + nearest branches + FAQ; /churches/<state|metro> hubs (Dec 9 growth plan)
    games += branch_local.build(ROOT, write, share_meta.set_share)
    import prayer_pages                            # /prayer-points + /prayer-points/<night> + /tonight: prayer points per HD/OHE night (Dec 9 growth plan)
    games += prayer_pages.build(ROOT, write, share_meta.set_share)
    sys.path.insert(0, str(ROOT / 'tools' / 'yearend'))
    import page as ye_page                         # /31-days: 31 Days to 2027 (Dec 1; replaces the Christmas countdown, since MFM does not celebrate Christmas)
    games.append(ye_page.build(ROOT, write, share_meta.set_share))
    sys.path.insert(0, str(ROOT / 'tools' / 'prayyourway'))
    import pyw_page                        # /pray-your-way: Pray Your Way Into 2027, Dec 24-31 (Dawn, Dec 20 2026)
    games.append(pyw_page.build(ROOT, write, share_meta.set_share))
    import crossover as xo_hero                    # Home page: the Crossover hero replaces the usual hero Dec 1-Jan 7 (Dawn, Dec 1 2026)
    xo_hero.inject_home(ROOT, write)
    gone = build_redirects(live, ev)
    ended = {g.replace('.html', '') for g in gone}
    build_legacy_redirects(ended)
    n = build_sitemap(live | {p.lstrip('/') + '.html' for p in games})
    ensure_sw_registration()
    ensure_touch_icon()
    ensure_csp_meta()
    ensure_analytics()
    ensure_page_transitions()
    stamp_assets()           # last: hashes reflect the final file contents
    print('sitemap urls:', n)
    print('upcoming events:', len(ev))
    print('detail pages live:', sorted(live))
    print('redirected (ended):', len(gone))
    print('files changed:', changed)

if __name__ == '__main__':
    main()
