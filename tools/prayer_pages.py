"""Prayer points for each program night (growth plan, Dec 2026): every Healing & Deliverance Hour (Tue 7 PM CT) and
Open Heaven Encounter (Thu 6 PM CT) night gets its own page, /prayer-points/<focus>-<date>, with the night's focus,
prayer points to pray along and KJV scriptures. /prayer-points lists them (newest first) and /tonight always opens
the current night's page (the short link said on air, put first in the live description and in the pinned comment).

Data: tools/prayer/nights.json, one entry per night:
  date (YYYY-MM-DD), prog ('hd'|'ohe'), focus (the live title's hook), live (YouTube id of the scheduled live),
  intro, scriptures [[ref, KJV text]], prayers [..]; after the night add replay (id) and/or notes (/messages slug).
Rules: no minister name (live-title rule); KJV only; prayer points end "in the name of Jesus".
Built by tools/build_site.py; returns the site paths for the sitemap."""
import datetime, html as H, json, re
import game_pages as G

ORIGIN = G.ORIGIN
PROG = {
    'hd': {'name': 'Healing & Deliverance Hour', 'day': 'Tuesday', 'time': '7:00 PM CT', 'h': 19},
    'ohe': {'name': 'Open Heaven Encounter', 'day': 'Thursday', 'time': '6:00 PM CT', 'h': 18},
}
IMG = '/img/og/prayer-points.jpg'

def slug(n):
    return re.sub(r'[^a-z0-9]+', '-', n['focus'].lower().replace('&', 'and')).strip('-') + '-' + n['date']

def nights(root):
    d = json.loads((root / 'tools' / 'prayer' / 'nights.json').read_text(encoding='utf-8'))
    return sorted(d, key=lambda n: n['date'], reverse=True)

def _long(date):
    d = datetime.date.fromisoformat(date)
    return d.strftime('%A, %B ') + str(d.day) + d.strftime(', %Y')

def _iso(n):   # start time with the Central offset (CST in winter, CDT Mar-Nov; close enough by month)
    m = int(n['date'][5:7])
    off = '-05:00' if 4 <= m <= 10 else '-06:00'
    return '%sT%02d:00:00%s' % (n['date'], PROG[n['prog']]['h'], off)

CSS = '''<style>
.ppn .pp-when{display:inline-block;margin:0 0 14px;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,.1);color:#fff;font:600 14px/1.5 'Inter Tight',sans-serif}
.ppn .pp-status{margin:14px auto 0;font:600 15px/1.5 'Inter Tight',sans-serif;color:#f3d79a;min-height:22px}
.ppn .pp-list{max-width:760px;margin:22px auto 0;padding:0;text-align:left;counter-reset:p;list-style:none}
.ppn .pp-list li{counter-increment:p;position:relative;background:#fff;border:1px solid #e7e0d2;border-radius:14px;padding:14px 18px 14px 58px;margin:0 0 10px;font-size:16.5px;line-height:1.6;color:#22293a}
.ppn .pp-list li:before{content:counter(p);position:absolute;left:16px;top:13px;width:30px;height:30px;border-radius:50%;background:#142240;color:#fff;font:700 14px/30px 'Inter Tight',sans-serif;text-align:center}
.ppn .pp-how{max-width:760px;margin:16px auto 0;color:#4f5868;font-size:15px;line-height:1.6}
.ppn .pp-scr{max-width:760px;margin:22px auto 0;text-align:left}
.ppn .pp-scr blockquote{margin:0 0 12px;padding:12px 16px;border-left:3px solid #c9952c;background:#faf8f2;border-radius:0 8px 8px 0}
.ppn .pp-scr blockquote p{margin:0;font-style:italic;color:#2b3445;line-height:1.65}
.ppn .pp-scr cite{display:block;margin-top:6px;font-style:normal;font-weight:600;font-size:14px;color:#6b4a0e}
.ppn .pp-nights{list-style:none;padding:0;margin:22px auto 0;max-width:760px;text-align:left}
.ppn .pp-nights li{margin:0 0 10px}
.ppn .pp-nights a{display:block;background:#fff;border:1px solid #e7e0d2;border-radius:14px;padding:14px 18px;color:#142240;text-decoration:none}
.ppn .pp-nights a b{display:block;font:600 17px/1.4 Fraunces,Georgia,serif}
.ppn .pp-nights a small{display:block;margin-top:2px;color:#4f5868;font-size:14px}
.ppn .pp-nights a:hover b{text-decoration:underline}
</style>'''

STATUS_JS = '''<script>(function(){var el=document.getElementById('ppStatus');if(!el)return;var s=new Date(el.getAttribute('data-start')).getTime(),n=Date.now(),
r=el.getAttribute('data-replay'),w=el.getAttribute('data-when');
if(n<s-12*36e5)el.textContent='Pray these points before and during the service.';
else if(n<s)el.textContent='Tonight at '+el.getAttribute('data-time')+'. Get ready to pray along.';
else if(n<s+2*36e5)el.textContent='We are live now. Open the stream and pray along.';
else el.textContent=r?'This service has ended. Watch the replay and pray these points again.':'This service has ended. You can still pray these points today.';})();</script>'''

def build(root, write, set_share, today=None):
    e = lambda s: H.escape(s, quote=True)
    head, tail = G._chrome(root)
    all_n = nights(root)
    (root / 'prayer-points').mkdir(exist_ok=True)
    if not all_n:
        return []
    page = lambda path, title, desc, lds, body: G._page(head, tail, set_share, path, title, desc, IMG, 'Prayer points for tonight, MFM Mega Region 2 USA',
                                                      lds, body).replace('</head>', CSS + '\n</head>', 1).replace('class="dz gm"', 'class="dz gm ppn"', 1)
    remind = '<div data-push-optin="prayer" class="po-host"></div><script src="/js/push-optin.js" defer></script>'
    paths = []

    def item(n):
        p = PROG[n['prog']]
        return '<li><a href="/prayer-points/%s"><b>%s</b><small>%s &middot; %s</small></a></li>' % (slug(n), e(n['focus']), e(p['name']), e(_long(n['date'])))

    # ---- one page per night
    for i, n in enumerate(all_n):
        p, s = PROG[n['prog']], slug(n)
        path = '/prayer-points/' + s
        watch = 'https://www.youtube.com/watch?v=' + (n.get('replay') or n['live'])
        title = 'Prayer Points for %s | %s, %s' % (n['focus'], p['name'], datetime.date.fromisoformat(n['date']).strftime('%b ') + str(int(n['date'][8:])))
        desc = '%d prayer points for %s with KJV scriptures, to pray along with the %s on %s at %s.' % (
            len(n['prayers']), n['focus'], p['name'], _long(n['date']), p['time'])
        acts = '<a class="btn" href="%s" target="_blank" rel="noopener">%s</a>' % (e(watch), 'Watch the replay' if n.get('replay') else 'Join live on YouTube')
        if n.get('notes'):
            acts += '<a class="btn ghost" href="/messages/%s">Read the message notes</a>' % e(n['notes'])
        else:
            acts += '<a class="btn ghost" href="/live">All the ways to watch</a>'
        others = [o for o in all_n if o is not n][:6]
        body = ('<section class="navy th ctr"><div class="sp"></div><div class="ed in"><span class="k lt">%s</span>'
                '<h1>%s</h1><span class="pp-when">%s &middot; %s</span><p>%s</p><div class="acts">%s</div>'
                '<p class="pp-status" id="ppStatus" data-start="%s" data-time="%s" data-when="%s" data-replay="%s" role="status"></p></div></section>'
                '<section class="gm-cream"><div class="gm-in ctr"><span class="k">Pray along</span><h2>Pray these prayer points</h2>'
                '<ol class="pp-list">%s</ol><p class="pp-how">Pray each point aloud with faith, more than once if you are led to, and add your own needs. '
                'You can pray them before the service, during it, or again later in the week.</p></div></section>'
                '<section><div class="gm-in ctr"><span class="k">The Word</span><h2>Scriptures for tonight <small style="font-size:.6em;color:#5a6270">(KJV)</small></h2>'
                '<div class="pp-scr">%s</div><div class="acts gm-cta"><a class="btn" href="/reach-out/prayer">Send a prayer request</a></div></div></section>'
                '%s') % (
            e(p['name']), e(n['focus']), e(_long(n['date'])), e(p['time']), e(n['intro']), acts,
            _iso(n), e(p['time']), e(_long(n['date']) + ' at ' + p['time']), '1' if n.get('replay') else '',
            ''.join('<li>%s</li>' % e(x) for x in n['prayers']),
            ''.join('<blockquote><p>%s</p><cite>%s</cite></blockquote>' % (e(t), e(r)) for r, t in n['scriptures']),
            remind)
        if others:
            body += ('<section class="gm-cream"><div class="gm-in ctr"><span class="k">Keep praying</span><h2>Prayer points from other nights</h2>'
                     '<ul class="pp-nights">%s</ul><div class="acts gm-cta"><a class="btn ghost" href="/prayer-points">All prayer points</a></div></div></section>') % ''.join(item(o) for o in others)
        body += STATUS_JS
        ev = {'@context': 'https://schema.org', '@type': 'Event', 'name': '%s: %s' % (p['name'], n['focus']), 'description': desc,
              'startDate': _iso(n), 'eventStatus': 'https://schema.org/EventScheduled',
              'eventAttendanceMode': 'https://schema.org/OnlineEventAttendanceMode', 'isAccessibleForFree': True,
              'location': {'@type': 'VirtualLocation', 'url': watch}, 'image': ORIGIN + IMG,
              'organizer': G.PUB, 'url': ORIGIN + path}
        lds = [ev, G._crumbs(('Home', '/'), ('Prayer points', '/prayer-points'), (n['focus'], path))]
        write('prayer-points/%s.html' % s, page(path, title, desc, lds, body))
        paths.append(path)

    # ---- hub
    cur = current(all_n, today)
    desc = 'Prayer points for every Healing & Deliverance Hour (Tuesday 7 PM CT) and Open Heaven Encounter (Thursday 6 PM CT), with KJV scriptures. Pray along with us live.'
    cp = PROG[cur['prog']]
    body = ('<section class="navy th ctr"><div class="sp"></div><div class="ed in"><span class="k lt">Pray along with us</span>'
            '<h1>Prayer points <em>for tonight.</em></h1><p>Every Tuesday and Thursday we pray together live. Each night has its own prayer points and scriptures, '
            'ready before the service starts, so you can pray along from wherever you are.</p>'
            '<div class="acts"><a class="btn" id="ppCur" href="/prayer-points/%s" title="%s: %s">See the prayer points</a><a class="btn ghost" href="/live">Watch live</a></div></div></section>'
            '<section class="gm-cream"><div class="gm-in ctr"><span class="k">Every week</span><h2>Two nights of prayer</h2>'
            '<p class="gm-lead">The Healing &amp; Deliverance Hour is every Tuesday at 7:00 PM CT. Open Heaven Encounter is every Thursday at 6:00 PM CT. '
            'Both are live on YouTube and Instagram, and the link <b>mfmmegaregion2usa.org/tonight</b> always opens the prayer points for the next service.</p>'
            '<h2 style="margin-top:36px">All prayer points</h2><ul class="pp-nights">%s</ul></div></section>%s') % (
        slug(cur), e(cp['name'] if cur['date'] >= _today(today) else 'Latest'), e(cur['focus']), ''.join(item(n) for n in all_n), remind)
    lds = [{'@context': 'https://schema.org', '@type': 'CollectionPage', 'name': 'Prayer points for tonight', 'url': ORIGIN + '/prayer-points',
            'description': desc, 'inLanguage': 'en', 'publisher': G.PUB,
            'mainEntity': {'@type': 'ItemList', 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'url': ORIGIN + '/prayer-points/' + slug(n),
                                                                      'name': n['focus']} for i, n in enumerate(all_n)]}},
           G._crumbs(('Home', '/'), ('Prayer points', '/prayer-points'))]
    write('prayer-points.html', page('/prayer-points', 'Prayer Points for Tonight: Healing & Deliverance Hour and Open Heaven Encounter', desc, lds, body))
    paths.insert(0, '/prayer-points')

    # ---- /tonight: opens the current night's page (picked in the browser, so it stays right between builds)
    lst = json.dumps([[n['date'], slug(n)] for n in sorted(all_n, key=lambda n: n['date'])])
    write('tonight.html', ('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex">'
        '<meta name="viewport" content="width=device-width,initial-scale=1"><title>Prayer points for tonight | MFM Mega Region 2 USA</title>'
        '<link rel="canonical" href="%s/prayer-points"><script>(function(){var L=%s,d;try{d=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Chicago"}).format(new Date());}'
        'catch(e){d=new Date().toISOString().slice(0,10);}var p=L[L.length-1][1];for(var i=0;i<L.length;i++){if(L[i][0]>=d){p=L[i][1];break;}}'
        'location.replace("/prayer-points/"+p+location.search);})();</script></head><body style="font-family:sans-serif;padding:24px">'
        '<p><a href="/prayer-points">Open tonight&rsquo;s prayer points</a></p></body></html>\n') % (ORIGIN, lst))

    # stale night pages go
    keep = {slug(n) + '.html' for n in all_n}
    for f in (root / 'prayer-points').glob('*.html'):
        if f.name not in keep:
            f.unlink()
    _link_from_live(root, write, cur)
    return paths

def _today(today=None):
    return today.isoformat() if today else G._today()

def current(all_n, today=None):
    t = _today(today)
    up = [n for n in all_n if n['date'] >= t]
    return min(up, key=lambda n: n['date']) if up else all_n[0]

PL_START, PL_END = '<!-- pp-link:start -->', '<!-- pp-link:end -->'

def _link_from_live(root, write, cur):
    """A 'prayer points for tonight' line under the next-service bar on /live."""
    p = root / 'live.html'
    t = p.read_text(encoding='utf-8')
    t = re.sub(re.escape(PL_START) + '.*?' + re.escape(PL_END), '', t, flags=re.S)
    block = (PL_START + '<p class="pp-live" style="text-align:center;margin:14px 20px 0;font:600 15.5px/1.5 \'Inter Tight\',sans-serif">'
             '<a href="/tonight" style="color:#142240;text-decoration:underline;text-underline-offset:3px;display:inline-block;min-height:24px">'
             'Open tonight&rsquo;s prayer points &rarr;</a></p>' + PL_END)
    anchor = '<div data-push-optin="prayer" class="po-host"></div>'
    if anchor in t:
        t = t.replace(anchor, block + anchor, 1)
        write('live.html', t)
