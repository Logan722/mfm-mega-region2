"""Bible Stories text pages (discoverability plan step 6, Dec 2026): /bible-stories lists the characters and great events,
and /bible-stories/<id> tells that story in text, chapter by chapter, with the verses, a few Bible questions with answers,
and a Play button for each animated chapter (/stories/<chapter>). The text is the narration of the animated story itself
(tools/stories/<chapter>.js, the narr('...') lines of its scenes), so it says exactly what the story says.

A chapter appears on its release day (its `added` date in js/stories.js), like the story shelf. The Christmas story
is left out (Dawn: no Christmas content; the story itself may stay in Play & Grow). Built by tools/build_site.py."""
import datetime, html as H, json, os, re
import game_pages as G

ORIGIN = G.ORIGIN
SKIP = {'christmas'}

def _today():
    now = os.environ.get('MFM_NOW')
    return datetime.date.fromisoformat(now[:10]) if now else datetime.date.today()

def _js(s):
    return s.replace("\\'", "'").replace('\\\\', '\\')

def shelf(root):
    """[(item dict with chapters)] from js/stories.js SHELVES, in shelf order."""
    src = (root / 'js' / 'stories.js').read_text(encoding='utf-8')
    out = []
    for m in re.finditer(r"\{ id: '([\w-]+)', name: '((?:[^'\\]|\\.)*)', ref: '([^']*)', tag: '((?:[^'\\]|\\.)*)'.*?chapters: \[(.*?)\] \}", src, re.S):
        chs = [dict(id=c[0], title=_js(c[1]), ref=c[2], added=c[3]) for c in
               re.findall(r"\{ id: '([\w-]+)', title: '((?:[^'\\]|\\.)*)', ref: '([^']*)', ready: 1, added: '([\d-]+)' \}", m.group(5))]
        out.append(dict(id=m.group(1), name=_js(m.group(2)), ref=m.group(3), tag=_js(m.group(4)), chapters=chs))
    return out

def chapter(root, ch):
    """(meta, paragraphs, questions) from tools/stories/<ch>.js."""
    src = (root / 'tools' / 'stories' / (ch + '.js')).read_text(encoding='utf-8')
    meta = json.loads(re.search(r'//@@meta\n(.*?)\n//@@', src, re.S).group(1))
    scenes = src.split('//@@scenes', 1)[1].split('//@@moments', 1)[0]
    paras = []
    for block in re.split(r'\nS\(\{', scenes)[1:]:
        lines = [_js(x) for x in re.findall(r"narr\('((?:[^'\\]|\\.)*)'", block)]
        if lines:
            paras.append(' '.join(lines))
    qs = []
    for q, o, a in re.findall(r"ask\(\{tag:'Bible question',q:'((?:[^'\\]|\\.)*)',o:\[(.*?)\],a:(\d)", src):
        opts = [_js(x) for x in re.findall(r"'((?:[^'\\]|\\.)*)'", o)]
        qs.append((_js(q), opts, int(a)))
    return meta, paras, qs

CSS = '''<style>
.stp .st-ch{max-width:760px;margin:0 auto;text-align:left}
.stp .st-ch+.st-ch{margin-top:46px;padding-top:40px;border-top:1px solid #e7e0d2}
.stp .st-ch h2{text-align:center}
.stp .st-ref{text-align:center;margin:-6px 0 18px;color:#6b4a0e;font-weight:600;font-size:15px}
.stp .st-ch p.st-t{color:#2b3445;font-size:17px;line-height:1.75;margin:0 0 14px}
.stp .st-ch h3{text-align:center;font-family:Fraunces,serif;color:#142240;font-size:1.25rem;margin:28px 0 12px}
.stp .st-q{list-style:none;padding:0;margin:0}
.stp .st-q>li{background:#fff;border:1px solid #e7e0d2;border-radius:14px;padding:14px 18px;margin:0 0 10px}
.stp .st-q b.q{display:block;color:#142240;font-weight:600;margin-bottom:6px;line-height:1.45}
.stp .st-q ol{margin:0 0 6px;padding-left:1.4em;color:#3a4252}
.stp .st-q ol li{list-style:upper-alpha;margin:2px 0}
.stp details summary{cursor:pointer;display:inline-flex;align-items:center;min-height:32px;font-weight:600;font-size:14.5px;color:#142240;text-decoration:underline;text-underline-offset:3px}
.stp details:not([open])>*:not(summary){display:none}
.stp details p{margin:6px 0 0;padding:8px 12px;background:#faf8f2;border-left:3px solid #c9952c;border-radius:0 8px 8px 0;color:#142240;font-weight:600}
.stp .st-play{text-align:center;margin:22px 0 0}
</style>'''

def build(root, write, set_share, today=None):
    """Writes bible-stories.html and bible-stories/<id>.html; returns the site paths (for the sitemap)."""
    e = lambda s: H.escape(s, quote=True)
    today = today or _today()
    head, tail = G._chrome(root)
    (root / 'bible-stories').mkdir(exist_ok=True)
    items = []
    for it in shelf(root):
        if it['id'] in SKIP:
            continue
        chs = [c for c in it['chapters'] if datetime.date.fromisoformat(c['added']) <= today and (root / 'stories' / (c['id'] + '.html')).exists()]
        if chs:
            items.append(dict(it, chapters=chs))
    paths = []
    if not items:
        return paths
    def page(path, title, desc, img, lds, body):
        return G._page(head, tail, set_share, path, title, desc, img, 'Play & Grow Bible Stories', lds, body).replace(
            '</head>', CSS + '\n</head>', 1).replace('class="dz gm"', 'class="dz gm stp"', 1)
    def heading(it):
        n = len(it['chapters'])
        return ('%s in the Bible: his story in %d chapters' % (it['name'], n)) if n > 1 else ('%s: the Bible story' % it['name'])
    # ---- hub
    desc = 'Bible stories for kids and families, told in simple words from the King James Bible: Joseph, David, Daniel, Noah and more. Read each story, answer a few questions, then play it as an animated storybook.'
    body = ('<section class="navy th ctr"><div class="sp"></div><div class="ed in"><span class="k lt">Bible Stories</span>'
            '<h1>Bible stories <em>to read and play.</em></h1><p>Each story is told in simple words from the King James Bible, with a few questions to check '
            'what you remember and an animated version to play.</p><div class="acts"><a class="btn" href="/play?play=story">Play the stories</a></div></div></section>'
            '<section><div class="gm-in ctr"><span class="k">Stories</span><h2>Choose a story</h2><ul class="gm-list">' +
            ''.join('<li><a href="/bible-stories/%s">%s</a></li>' % (it['id'], e(it['name'])) for it in items) +
            '</ul><p class="gm-lead" style="margin-top:26px">New chapters are added most Mondays. ' + e(G.WHY) + '</p></div></section>'
            + '<div data-push-optin="games" class="po-host"></div><script src="/js/push-optin.js" defer></script>')
    lds = [{'@context': 'https://schema.org', '@type': 'CollectionPage', 'name': 'Bible Stories to Read and Play', 'url': ORIGIN + '/bible-stories',
            'description': desc, 'inLanguage': 'en', 'isAccessibleForFree': True, 'publisher': G.PUB,
            'mainEntity': {'@type': 'ItemList', 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'url': ORIGIN + '/bible-stories/' + it['id'],
                                                                      'name': it['name']} for i, it in enumerate(items)]}},
           G._crumbs(('Home', '/'), ('Bible Games', '/games'), ('Bible Stories', '/bible-stories'))]
    write('bible-stories.html', page('/bible-stories', 'Bible Stories for Kids to Read and Play (KJV)', desc, '/img/og/game-story.jpg', lds, body))
    paths.append('/bible-stories')
    # ---- one page per character or event
    for it in items:
        path = '/bible-stories/' + it['id']
        many = len(it['chapters']) > 1
        secs, parts, first = [], [], None
        for c in it['chapters']:
            meta, paras, qs = chapter(root, c['id'])
            first = first or meta
            h = ('Chapter %d: %s' % (meta['num'], c['title'])) if many else c['title']
            s = '<article class="st-ch" id="%s"><h2>%s</h2><p class="st-ref">%s (KJV)</p>' % (c['id'], e(h), e(meta.get('verses') or c['ref']))
            s += ''.join('<p class="st-t">%s</p>' % e(p) for p in paras)
            if qs:
                s += '<h3>Questions from this chapter</h3><ul class="st-q">' + ''.join(
                    '<li><b class="q">%s</b><ol>%s</ol><details><summary>Show answer</summary><p>%s</p></details></li>' % (
                        e(q), ''.join('<li>%s</li>' % e(o) for o in opts), e(opts[a])) for q, opts, a in qs[:4]) + '</ul>'
            s += '<div class="st-play"><a class="btn" href="/stories/%s">Play this chapter</a></div></article>' % c['id']
            secs.append(s)
            parts.append({'@type': 'LearningResource', 'name': '%s: %s' % (it['name'], c['title']), 'url': ORIGIN + '/stories/' + c['id'],
                          'learningResourceType': 'Interactive Bible story', 'isBasedOn': {'@type': 'Book', 'name': 'The Holy Bible (King James Version)', 'description': c['ref']}})
        title = heading(it)
        others = [o for o in items if o is not it]
        d = ('%s told in simple words from %s (KJV), with Bible questions and answers and an animated story to play. For kids, families and Sunday school.' % (
            ('The story of ' + it['name']) if not it['name'].startswith('The ') else it['name'], it['ref']))
        body = ('<section class="navy th ctr"><div class="sp"></div><div class="ed in"><span class="k lt">Bible Stories · %s</span><h1>%s</h1><p>%s.</p>'
                '<div class="acts"><a class="btn" href="/stories/%s">Play the story</a><a class="btn ghost" href="/bible-stories">All stories</a></div></div></section>') % (
            e(it['ref']), e(it['name']), e(it['tag'][0].upper() + it['tag'][1:]), it['chapters'][0]['id'])
        body += '<section class="gm-cream"><div class="gm-in ctr">' + ''.join(secs) + '</div></section>'
        body += ('<section><div class="gm-in ctr"><span class="k">More stories</span><h2>Read another story</h2><ul class="gm-list">%s</ul></div></section>') % ''.join(
            '<li><a href="/bible-stories/%s">%s</a></li>' % (o['id'], e(o['name'])) for o in others)
        lds = [{'@context': 'https://schema.org', '@type': 'Article', 'headline': title, 'name': title, 'url': ORIGIN + path, 'description': d, 'inLanguage': 'en',
                'about': {'@type': 'Thing', 'name': it['name']}, 'isAccessibleForFree': True, 'publisher': G.PUB, 'author': G.PUB,
                'image': ORIGIN + '/img/og/story-%s.jpg' % it['chapters'][0]['id'], 'hasPart': parts},
               G._crumbs(('Home', '/'), ('Bible Stories', '/bible-stories'), (it['name'], path))]
        write('bible-stories/%s.html' % it['id'], page(path, title, d, '/img/og/story-%s.jpg' % it['chapters'][0]['id'], lds, body))
        paths.append(path)
    keep = {it['id'] + '.html' for it in items}
    for f in (root / 'bible-stories').glob('*.html'):
        if f.name not in keep:
            f.unlink()
    return paths
