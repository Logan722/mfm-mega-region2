"""Branch pages: local text + state and metro hubs (growth plan step 2, Dec 2026).

Each /branches/<slug> page gets a "Find us in <City>" section built only from that branch's own facts (pastor, address,
services), its metro area, the three nearest MFM branches with distances, a short FAQ (visible, with FAQPage markup)
and links to its state/metro hub. Hubs: /churches/<state> (states with 2+ branches) and /churches/<metro> (metros with 3+),
listing every branch with address, pastor, times and directions. No Google Business Profiles or backlinks (Dawn).
Built by tools/build_site.py; idempotent (markers); returns hub paths for the sitemap."""
import html as H, json, math, re
from urllib.parse import quote_plus
import game_pages as G

ORIGIN = G.ORIGIN
STATES = {'TX': 'Texas', 'GA': 'Georgia', 'FL': 'Florida', 'TN': 'Tennessee', 'NC': 'North Carolina', 'OK': 'Oklahoma'}
METROS = [  # (slug, name, state, cities)
    ('houston-tx', 'Greater Houston', 'TX', {'Houston', 'Sugar Land', 'Pearland'}),
    ('dallas-fort-worth-tx', 'Dallas–Fort Worth', 'TX', {'Arlington', 'Richardson', 'Grand Prairie', 'Irving', 'Mansfield'}),
    ('atlanta-ga', 'Metro Atlanta', 'GA', {'Marietta', 'Duluth', 'Riverdale'}),
    ('south-florida-fl', 'South Florida', 'FL', {'Hollywood', 'Miami Gardens'}),
]
NO_TIMES = 'Weekly worship & midweek prayer'
S, E = '<!-- bl:start -->', '<!-- bl:end -->'
FS, FE = '<!-- bl-faq:start -->', '<!-- bl-faq:end -->'
e = lambda s: H.escape(s, quote=True)

def branches(root):
    out = []
    for p in sorted((root / 'branches').glob('*.html')):
        t = p.read_text(encoding='utf-8')
        ld = json.loads(re.search(r'<script type="application/ld\+json">(\{"@context": "https://schema.org", "@type": "Church".*?)</script>', t, re.S).group(1))
        sub = H.unescape(re.search(r'class="bp-sub">([^<]*)<', t).group(1))
        city, st = re.match(r'\s*(.+?), ([A-Z]{2})\s', sub).groups()
        role = sub.split('·')
        pastor = role[1].strip() if len(role) > 1 else ''
        title = role[2].strip() if len(role) > 2 else ''
        svc = re.search(r'<span class="bp-k">Services</span><span class="bp-v">([^<]*)<', t)
        svc = H.unescape(svc.group(1)).strip() if svc else ''
        out.append({'slug': p.stem, 'name': ld['name'], 'city': city, 'st': st, 'pastor': pastor, 'title': title,
                    'addr': ld['address']['streetAddress'], 'svc': '' if svc.startswith(NO_TIMES) else svc,
                    'lat': ld['geo']['latitude'], 'lng': ld['geo']['longitude'], 'tel': ld.get('telephone', '')})
    return out

def miles(a, b):
    R = 3958.8
    p1, p2 = math.radians(a['lat']), math.radians(b['lat'])
    dp, dl = p2 - p1, math.radians(b['lng'] - a['lng'])
    h = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * R * math.asin(math.sqrt(h))

def _dist(d):
    return 'under 1 mile away' if d < 1 else ('about 1 mile away' if round(d) == 1 else 'about %d miles away' % round(d))

def metro(b):
    for m in METROS:
        if b['st'] == m[2] and b['city'] in m[3]:
            return m
    return None

def directions(b):
    return 'https://maps.google.com/?q=' + quote_plus(b['addr'])

def _pobox(b):
    return b['addr'].upper().startswith('P.O.')

def faq(b, near):
    qs = []
    where = ('%s meets in the %s, %s area. Message the office for the meeting address.' % (b['name'], b['city'], b['st']) if _pobox(b)
             else '%s is at %s.' % (b['name'], b['addr']))
    lead = ' Its pastor is %s.' % b['pastor'] if b['pastor'] else ''
    qs.append(('Is there a Mountain of Fire and Miracles church in %s, %s?' % (b['city'], STATES[b['st']]),
               'Yes. %s%s' % (where, lead)))
    qs.append(('What time are services at %s?' % b['name'],
               ('Services: %s. Times can change on special program days, so you can message the office before your first visit.' % b['svc']) if b['svc']
               else 'The branch holds weekly worship and midweek prayer. Message the office for this week’s service times before your first visit.'))
    qs.append(('Which other MFM churches are near %s?' % b['name'],
               'The nearest Mega Region 2 branches are ' + ', '.join('%s in %s, %s (%s)' % (n['name'], n['city'], n['st'], _dist(d).replace(' away', '')) for d, n in near) + '.'))
    return qs

CSS = '''<style>.bl{max-width:900px;margin:44px auto 0;color:#2b3445;line-height:1.7}
.bl h2{font-family:Fraunces,Georgia,serif;font-size:clamp(1.5rem,4vw,2rem);color:#142240;margin:0 0 12px;text-align:center}
.bl h3{font-family:Fraunces,Georgia,serif;font-size:1.2rem;color:#142240;margin:28px 0 10px;text-align:center}
.bl p{margin:0 0 12px;font-size:1.02rem}
.bl .bl-near{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px}
.bl .bl-near a{display:block;min-height:44px;padding:12px 16px;border:1px solid #e7e0d2;border-radius:12px;background:#faf8f2;color:#142240;text-decoration:none!important}
.bl .bl-near a b{display:block;font-weight:600}.bl .bl-near a small{color:#4f5868;font-size:.9rem}.bl .bl-near a:hover b{text-decoration:underline}.bl summary{list-style-position:outside}
.bl details{border-bottom:1px solid #e7e0d2;padding:10px 0}.bl summary{cursor:pointer;font-weight:600;color:#142240;min-height:28px}
.bl .bl-a{margin:8px 0 0}.bl details:not([open])>*:not(summary){display:none}.bl .bl-links{text-align:center;margin:22px 0 0}.bl .bl-links a{color:#142240;text-decoration:underline;text-underline-offset:3px;display:inline-block;min-height:24px;margin:0 6px}
</style>'''

def section(b, all_b, near):
    m = metro(b)
    st = STATES[b['st']]
    p1 = '%s is a Mountain of Fire and Miracles Ministries (MFM) church in %s, %s, and part of MFM Mega Region 2 USA.' % (b['name'], b['city'], st)
    if b['pastor']:
        p1 += ' The branch is led by %s%s.' % (b['pastor'], (', ' + b['title']) if b['title'] else '')
    p1 += (' It meets in the %s area; message the office for the address.' % b['city']) if _pobox(b) else (' You will find us at %s.' % b['addr'])
    if b['svc']:
        p1 += ' Services: %s.' % b['svc']
    if m:
        same = [x for x in all_b if metro(x) == m]
        p2 = ('Looking for a Mountain of Fire church near you in %s? %s is one of %d MFM branches across the area, so there is a church close to home wherever you live.' %
              (m[1], b['name'], len(same)))
    else:
        p2 = ('Looking for a Mountain of Fire church near you in or around %s? %s is the Mega Region 2 branch for %s and the nearby communities.' %
              (b['city'], b['name'], b['city']))
    p2 += ' Everyone is welcome: come as you are, and the branch will pray with you.'
    near_html = ''.join('<li><a href="/branches/%s"><b>%s</b><small>%s, %s &middot; %s</small></a></li>' % (
        n['slug'], e(n['name']), e(n['city']), e(n['st']), _dist(d)) for d, n in near)
    faqs = ''.join('<details><summary>%s</summary><div class="bl-a">%s</div></details>' % (e(q), e(a)) for q, a in faq(b, near))
    links = []
    if m and sum(1 for x in all_b if metro(x) == m) >= 3:   # a metro hub page exists only for 3+ branches (see build)
        links.append('<a href="/churches/%s">MFM churches in %s</a>' % (m[0], e(m[1])))
    if sum(1 for x in all_b if x['st'] == b['st']) >= 2:
        links.append('<a href="/churches/%s">All MFM churches in %s</a>' % (_sslug(b['st']), e(st)))
    links.append('<a href="/tonight">Pray with us online on Tuesdays and Thursdays</a>')
    return (S + '<div class="bl"><h2>Find us in %s, %s</h2><p>%s</p><p>%s</p><h3>Nearest MFM branches</h3><ul class="bl-near">%s</ul>'
            '<h3>Questions about visiting</h3>%s<p class="bl-links">%s</p></div>' + E) % (
        e(b['city']), e(b['st']), e(p1), e(p2), near_html, faqs, ' &middot; '.join(links))

def _sslug(st):
    return STATES[st].lower().replace(' ', '-')

def apply_branch(root, write, b, all_b):
    p = root / 'branches' / (b['slug'] + '.html')
    t = p.read_text(encoding='utf-8')
    near = sorted(((miles(b, x), x) for x in all_b if x is not b and x['addr'] != b['addr']), key=lambda z: z[0])[:3]
    t = re.sub(re.escape(S) + '.*?' + re.escape(E), '', t, flags=re.S)
    t = re.sub(re.escape(FS) + '.*?' + re.escape(FE) + r'\n?', '', t, flags=re.S)
    t = t.replace('<p class="bp-find">', section(b, all_b, near) + '<p class="bp-find">', 1)
    ld = {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [
        {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in faq(b, near)]}
    t = t.replace('</head>', FS + CSS + '<script type="application/ld+json">%s</script>' % json.dumps(ld, ensure_ascii=False).replace('</', '<\\/') + FE + '\n</head>', 1)
    write('branches/%s.html' % b['slug'], t)

HUB_CSS = '''<style>@media(max-width:430px){h1.ch-h1{font-size:clamp(1.8rem,9vw,2.3rem)!important}h1.ch-h1 em{white-space:normal!important}}.chb .ch-city{max-width:900px;margin:0 auto;text-align:left}
.chb .ch-city h3{font-family:Fraunces,Georgia,serif;font-size:1.3rem;color:#142240;margin:30px 0 12px}
.chb .ch-card{background:#fff;border:1px solid #e7e0d2;border-radius:16px;padding:16px 20px;margin:0 0 12px}
.chb .ch-card h4{margin:0 0 4px;font:600 18px/1.4 Fraunces,Georgia,serif}.chb .ch-card h4 a{color:#142240}
.chb .ch-card p{margin:0 0 4px;color:#3a4252;font-size:15.5px;line-height:1.55}
.chb .ch-card .ch-acts{margin-top:8px;display:flex;flex-wrap:wrap;gap:6px 16px}
.chb .ch-card .ch-acts a{color:#142240;font-weight:600;text-decoration:underline;text-underline-offset:3px;display:inline-block;min-height:24px}
</style>'''

def build(root, write, set_share):
    all_b = branches(root)
    for b in all_b:
        apply_branch(root, write, b, all_b)
    head, tail = G._chrome(root)
    (root / 'churches').mkdir(exist_ok=True)
    hubs = []
    for st, name in STATES.items():
        bs = [b for b in all_b if b['st'] == st]
        if len(bs) >= 2:
            hubs.append((_sslug(st), name, bs, 'state'))
    for slug, name, st, cities in METROS:
        bs = [b for b in all_b if b['st'] == st and b['city'] in cities]
        if len(bs) >= 3:
            hubs.append((slug, name, bs, 'metro'))
    paths = []
    for slug, name, bs, kind in hubs:
        path = '/churches/' + slug
        cities = {}
        for b in sorted(bs, key=lambda b: (b['city'] != 'Houston', b['city'], b['slug'] != 'mfm-usa-prayer-city', b['name'])):
            cities.setdefault('%s, %s' % (b['city'], b['st']), []).append(b)
        title = 'Mountain of Fire (MFM) Churches in %s' % name
        desc = '%d Mountain of Fire and Miracles Ministries (MFM) churches in %s: addresses, pastors, service times and directions. Find the MFM church nearest you.' % (len(bs), name)
        def card(b):
            return ('<article class="ch-card"><h4><a href="/branches/%s">%s</a></h4><p>%s</p>%s%s<div class="ch-acts">'
                    '<a href="/branches/%s">Branch page</a><a href="%s" target="_blank" rel="noopener">Directions</a></div></article>') % (
                b['slug'], e(b['name']), e(('Meets in %s; message the office for the address' % b['city']) if _pobox(b) else b['addr']),
                ('<p>%s%s</p>' % (e(b['pastor']), (', ' + e(b['title'])) if b['title'] else '')) if b['pastor'] else '',
                ('<p>Services: %s</p>' % e(b['svc'])) if b['svc'] else '<p>Weekly worship and midweek prayer; message the office for times.</p>',
                b['slug'], e(directions(b)))
        listing = ''.join('<div class="ch-city"><h3>%s</h3>%s</div>' % (e(c), ''.join(card(b) for b in lst)) for c, lst in cities.items())
        other = [h for h in hubs if h[0] != slug]
        intro = ('There are %d Mountain of Fire and Miracles Ministries churches in %s, all part of MFM Mega Region 2 USA, in %s. '
                 'Each branch below has its address, pastor and service times. Pick the one closest to you and come and pray with us.') % (
            len(bs), name, _join(list(cities.keys())))
        body = ('<section class="navy th ctr"><div class="sp"></div><div class="ed in"><span class="k lt">Find a church</span>'
                '<h1 class="ch-h1">MFM churches in <em>%s</em></h1><p>%s</p><div class="acts"><a class="btn" href="/branches">Search all branches</a>'
                '<a class="btn ghost" href="/live">Watch live online</a></div></div></section>'
                '<section class="gm-cream"><div class="gm-in ctr"><span class="k">%d branches</span><h2>Mountain of Fire churches near you</h2>%s</div></section>'
                '<section><div class="gm-in ctr"><span class="k">Online</span><h2>Pray with us from anywhere</h2><p class="gm-lead">The Healing &amp; Deliverance Hour is live every Tuesday '
                'at 7:00 PM CT and Open Heaven Encounter every Thursday at 6:00 PM CT, with prayer points for each night.</p>'
                '<div class="acts gm-cta"><a class="btn" href="/tonight">Tonight&rsquo;s prayer points</a></div>'
                '<h2 style="margin-top:36px">More MFM churches</h2><ul class="gm-list">%s<li><a href="/branches">All 34 branches</a></li></ul></div></section>') % (
            e(name), e(intro), len(bs), listing, ''.join('<li><a href="/churches/%s">%s</a></li>' % (h[0], e(h[1])) for h in other))
        lds = [{'@context': 'https://schema.org', '@type': 'CollectionPage', 'name': title, 'url': ORIGIN + path, 'description': desc, 'publisher': G.PUB,
                'mainEntity': {'@type': 'ItemList', 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'item': {
                    '@type': 'Church', 'name': b['name'], 'url': ORIGIN + '/branches/' + b['slug'],
                    'address': {'@type': 'PostalAddress', 'streetAddress': b['addr'], 'addressLocality': b['city'], 'addressRegion': b['st'], 'addressCountry': 'US'}}}
                    for i, b in enumerate(x for l in cities.values() for x in l)]}},
               G._crumbs(('Home', '/'), ('Find a Church', '/branches'), (name, path))]
        h = G._page(head, tail, set_share, path, title, desc, '/img/og/branches.jpg', 'MFM churches in ' + name, lds, body)
        write('churches/%s.html' % slug, h.replace('</head>', HUB_CSS + '\n</head>', 1).replace('class="dz gm"', 'class="dz gm chb"', 1))
        paths.append(path)
    _link_from_directory(root, write, hubs)
    return paths

def _join(xs):
    xs = [x.split(',')[0] for x in xs]
    return xs[0] if len(xs) == 1 else ', '.join(xs[:-1]) + ' and ' + xs[-1]

DS, DE = '<!-- ch-hubs:start -->', '<!-- ch-hubs:end -->'

def _link_from_directory(root, write, hubs):
    p = root / 'branches.html'
    t = p.read_text(encoding='utf-8')
    t = re.sub(re.escape(DS) + '.*?' + re.escape(DE), '', t, flags=re.S)
    row = (DS + '<nav class="ch-hubs" aria-label="Browse by area" style="max-width:900px;margin:0 auto 14px;padding:0 20px;text-align:center;font:500 15px/1.8 \'Inter Tight\',sans-serif;color:#4f5868">'
           'Browse by area: ' + ' &middot; '.join('<a href="/churches/%s" style="color:#142240;text-decoration:underline;text-underline-offset:3px;display:inline-block;min-height:24px">%s</a>' % (h[0], e(h[1])) for h in hubs) + '</nav>' + DE)
    anchor = '<section class="wrap location-layout">'
    if anchor in t:
        write('branches.html', t.replace(anchor, row + anchor, 1))
