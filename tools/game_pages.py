"""Search landing pages for Play & Grow (Dawn, Nov 30 2026): /games lists every released game, and
/games/<slug> describes one game (what it is, how to play, a Play button) with structured data, so people
who search for a Bible game can find it. The games themselves still run on /play; these pages only point there.

A game appears here on the Monday it comes out (DEBUT, the same dates as js/gotw.js), and a Bible story chapter
appears on the day it is released (its `added` date in js/stories.js). Built by tools/build_site.py."""
import datetime, html as H, json, os, re
from pathlib import Path

ORIGIN = 'https://mfmmegaregion2usa.org'
SITE = 'MFM Mega Region 2 USA'

# id: (address slug, kind, search title)
SLUG = {
    'bquiz':    ('bible-quiz', 'Quiz', 'Bible Quiz: Daily Bible Trivia Questions'),
    'connect':  ('bible-connections', 'Puzzle', 'Bible Connections: Find the Four Hidden Groups'),
    'wheel':    ('bible-word-connect', 'Puzzle', 'Bible Word Connect: Swipe Letters to Make Bible Words'),
    # 'dverse' (Daily Verse) removed Dec 8 2026 (Dawn: never again); /games/daily-bible-verse-game redirects to /games
    'whoami':   ('who-am-i-bible-game', 'Quiz', 'Who Am I? Bible Character Guessing Game'),
    'build':    ('bible-verse-builder', 'Puzzle', 'Bible Verse Builder: Put the Verse Back in Order'),
    'imposter': ('bible-imposter-game', 'Party game', 'Bible Imposter: A Party Game for Church Groups'),
    'charades': ('bible-charades', 'Party game', 'Bible Charades: A Phone Game for Teams'),
    'pairs':    ('noahs-pairs', 'For children', "Noah's Pairs: A Bible Matching Game for Children"),
    'story':    ('bible-stories', 'Story', 'Animated Bible Stories for Kids: Play Along'),
    'emoji':    ('emoji-bible', 'Quiz', 'Emoji Bible: Guess the Bible Story from Emojis'),
    'tline':    ('bible-timeline', 'Quiz', 'Bible Timeline: Put the Story in Order'),
    'cross':    ('bible-crossword', 'Puzzle', 'Bible Mini Crossword: A Daily Bible Crossword'),
    'more':     ('bible-more-or-less', 'Quiz', 'More or Less: A Bible Numbers Game'),
    'said':     ('bible-who-said-it', 'Quiz', 'Who Said It? A Bible Quotes Game'),
    'sort':     ('bible-sort-it', 'Quiz', 'Sort It: A Bible Sorting Game'),
    'escape':   ('bible-escape-room', 'Puzzle', 'Bible Escape Room: Solve the Locks with Scripture'),
    'catch':    ('bible-catch', 'Arcade', 'Bible Catch: Catch the Fruit of the Spirit and More'),
}
# Bible Stories has no HOW list in the game scripts; these steps describe the storybook player.
STORY_HOW = ['Choose a Bible character or a great event, then a chapter.',
             'Watch the story unfold. When a question comes up, tap your answer and the story keeps going.',
             'Every chapter ends with a memory verse from the King James Bible.']
WHY = 'Every answer comes from the King James Bible or from our ministry’s books, so you learn as you play.'


def _today():
    now = os.environ.get('MFM_NOW')
    if now:
        return now[:10]
    return (datetime.datetime.utcnow() - datetime.timedelta(hours=6)).date().isoformat()


def _how(root):
    """How-to-play steps from js/games.js (HOW = {...}) and js/games2.js (X.HOW.<id> = [...])."""
    out = {}
    g1 = (root / 'js' / 'games.js').read_text(encoding='utf-8')
    m = re.search(r'var HOW = \{(.*?)\n  \};', g1, re.S)
    for gid, arr in re.findall(r"(\w+): (\[.*?\])(?:,\n|\n)", m.group(1) + '\n'):
        out[gid] = arr
    g2 = (root / 'js' / 'games2.js').read_text(encoding='utf-8')
    for gid, arr in re.findall(r"X\.HOW\.(\w+) = (\[.*?\]);", g2):
        out[gid] = arr
    res = {}
    for gid, arr in out.items():
        items = re.findall(r"'((?:[^'\\]|\\.)*)'", arr)
        res[gid] = [json.loads('"' + s.replace('"', '\\"').replace("\\'", "'") + '"') for s in items]
    res['story'] = STORY_HOW
    return res


def _debut(root):
    g = (root / 'js' / 'gotw.js').read_text(encoding='utf-8')
    m = re.search(r'var DEBUT = \{([^}]*)\}', g)
    return {gid: d for d, gid in re.findall(r"'(\d{4}-\d{2}-\d{2})': '(\w+)'", m.group(1))}


def released_games(root, GAMES, today=None):
    today = today or _today()
    deb = _debut(root)
    return [g for g in GAMES if g in SLUG and deb.get(g, '0000-00-00') <= today]


def released_stories(root, today=None):
    today = today or _today()
    rel = dict(re.findall(r"id: '([\w-]+)'[^{}]*?added: '(\d{4}-\d{2}-\d{2})'", (root / 'js' / 'stories.js').read_text(encoding='utf-8')))
    out = []
    for f in sorted((root / 'stories').glob('*.html')):
        if rel.get(f.stem, '9999') <= today:
            t = re.search(r'<title>(.*?)</title>', f.read_text(encoding='utf-8'), re.S)
            name = H.unescape(t.group(1).split(' | ')[0]).strip() if t else f.stem
            name = name.split(': ')[0]  # 'David and Goliath: Animated Bible Story...' -> 'David and Goliath'
            out.append((f.stem, name))
    return out


CSS = '''<style>
.gm .gm-in{max-width:1080px;margin:0 auto;padding:64px var(--edge) 72px}
.gm .gm-cream{background:var(--cream)}
.gm h2{font-size:clamp(28px,3.4vw,42px);font-weight:500;line-height:1.12;color:var(--ink);margin:14px 0 12px;text-wrap:balance}
.gm .gm-lead{color:var(--muted);font-size:17px;line-height:1.65;max-width:640px;margin:0 auto}
.gm .gm-grid{display:flex;flex-wrap:wrap;justify-content:center;gap:18px;margin-top:36px}
.gm .gm-card{flex:1 1 280px;max-width:330px}
.gm .gm-card{background:#fff;border:1px solid #e7e0d2;border-top:3px solid var(--gold);border-radius:16px;padding:24px 22px 22px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px}
.gm .gm-card h3{font-size:23px;font-weight:500;color:var(--ink);line-height:1.2}
.gm .gm-card p{color:var(--muted);line-height:1.55;margin:0;font-size:15px;flex:1}
.gm .gm-card .acts{margin-top:8px}
.gm .gm-how{counter-reset:s;list-style:none;padding:0;margin:30px auto 0;max-width:640px;display:grid;gap:14px}
.gm .gm-how li{counter-increment:s;background:#fff;border:1px solid #e7e0d2;border-radius:16px;padding:18px 20px 18px 66px;position:relative;text-align:left;line-height:1.6;color:var(--ink);font-size:16.5px}
.gm .gm-how li:before{content:counter(s);position:absolute;left:18px;top:16px;width:32px;height:32px;border-radius:50%;background:var(--navy);color:#fff;font:700 15px/32px 'Inter Tight',sans-serif;text-align:center}
.gm .gm-cta{margin-top:30px}
.gm .gm-list{list-style:none;padding:0;margin:28px auto 0;display:flex;flex-wrap:wrap;justify-content:center;gap:10px;max-width:900px}
.gm .gm-list a{display:inline-flex;align-items:center;min-height:44px;padding:0 18px;border-radius:100px;border:1.5px solid #d9d1c2;background:#fff;color:var(--ink);font:600 14.5px 'Inter Tight',sans-serif;text-decoration:none}
.gm .gm-list a:hover,.gm .gm-list a:focus-visible{border-color:var(--navy)}
.gm .th .acts{margin-top:26px}
</style>'''


def _chrome(root):
    """Head + nav and footer from /testimonies (the current site chrome), with site-absolute paths."""
    t = (root / 'testimonies.html').read_text(encoding='utf-8')
    t = re.sub(r'((?:src|href|srcset)=")(?=(?:img|css|js)/)', r'\1/', t)
    head, rest = t.split('<main', 1)
    tail = rest[rest.index('</main>') + len('</main>'):]
    head = re.sub(r'\s*<link rel="preload" as="image"[^>]*>', '', head)
    tail = re.sub(r'<div class="dz-modal".*?</div></div>\s*', '', tail, count=1, flags=re.S)
    tail = re.sub(r'\s*<script src="/js/testimonies\.js[^"]*"[^>]*></script>', '', tail)
    return head, tail


def _page(head, tail, set_share, path, title, desc, img, alt, lds, body):
    h = set_share(head, path, title, desc, img, alt, doc=True)
    ld = ''.join('\n<script type="application/ld+json">%s</script>' % json.dumps(o, ensure_ascii=False).replace('</', '<\\/') for o in lds)
    h = h.replace('</head>', CSS + ld + '\n</head>', 1)
    return h + '<main id="content" class="dz gm">' + body + '</main>' + tail


def _crumbs(*items):
    return {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': ORIGIN + u} for i, (n, u) in enumerate(items)]}


PUB = {'@type': 'Organization', 'name': SITE, 'url': ORIGIN + '/', 'logo': ORIGIN + '/img/logo.png'}


def build(root, write, GAMES, set_share, today=None):
    """Writes games.html and games/<slug>.html; returns the site paths (for the sitemap)."""
    e = lambda s: H.escape(s, quote=True)
    head, tail = _chrome(root)
    how = _how(root)
    ids = released_games(root, GAMES, today)
    stories = released_stories(root, today)
    (root / 'games').mkdir(exist_ok=True)
    paths = ['/games']

    def card(gid):
        slug, kind, _ = SLUG[gid]
        name, line = GAMES[gid]
        return ('<article class="gm-card"><span class="tag">%s</span><h3>%s</h3><p>%s</p><div class="acts">'
                '<a class="btn" href="/play?play=%s">Play</a><a class="lnk" href="/games/%s">How to play</a></div></article>') % (
            e(kind), e(name), e(line), gid, slug)

    # ---- hub
    desc = 'Free Bible games from MFM Mega Region 2 USA: a Bible quiz, a daily Bible word game, Connections, animated Bible stories for kids and party games for church groups.'
    body = ('<section class="navy th ctr"><div class="sp"></div><div class="ed in"><span class="k lt">Play &amp; Grow</span>'
            '<h1>Free <em>Bible games.</em></h1><p>Quizzes, puzzles, party games and animated Bible stories. Free to play on your phone or computer, '
            'alone, with your family or with your church.</p><div class="acts"><a class="btn" href="/play">Open Play &amp; Grow</a></div></div></section>'
            '<section><div class="gm-in ctr"><span class="k">The games</span><h2>Pick a game</h2><p class="gm-lead">' + e(WHY) + '</p>'
            '<div class="gm-grid">' + ''.join(card(g) for g in ids) + '</div></div></section>')
    if stories:
        body += ('<section class="gm-cream"><div class="gm-in ctr"><span class="k">Bible Stories</span><h2>Animated Bible stories for kids</h2>'
                 '<p class="gm-lead">Play a Bible story as an animated storybook, told from the King James Bible. Answer as it unfolds, and the story keeps going.</p>'
                 '<ul class="gm-list">' + ''.join('<li><a href="/stories/%s">%s</a></li>' % (s, e(n)) for s, n in stories) + '</ul>'
                 '<div class="acts gm-cta"><a class="btn" href="/bible-stories">Read the stories</a></div></div></section>')
    body += ('<section%s><div class="gm-in ctr"><span class="k">Bible Quiz</span><h2>Bible quiz questions by book</h2>'
             '<p class="gm-lead">Practise with Bible quiz questions and answers from Genesis to Revelation, each with the King James verse it comes from.</p>'
             '<div class="acts gm-cta"><a class="btn" href="/bible-quiz">Browse the questions</a></div></div></section>') % ('' if stories else ' class="gm-cream"')
    body += '<div data-push-optin="games" class="po-host"></div><script src="/js/push-optin.js" defer></script>'   # opt-in alerts (Dec 9 2026)
    lds = [{'@context': 'https://schema.org', '@type': 'CollectionPage', 'name': 'Free Bible Games', 'url': ORIGIN + '/games', 'description': desc,
            'inLanguage': 'en', 'isAccessibleForFree': True, 'publisher': PUB,
            'mainEntity': {'@type': 'ItemList', 'itemListElement': [
                {'@type': 'ListItem', 'position': i + 1, 'url': ORIGIN + '/games/' + SLUG[g][0], 'name': GAMES[g][0]} for i, g in enumerate(ids)]}},
           _crumbs(('Home', '/'), ('Bible Games', '/games'))]
    write('games.html', _page(head, tail, set_share, '/games', 'Free Bible Games for Kids, Families and Churches', desc,
                              '/img/og/play.jpg' if (root / 'img/og/play.jpg').exists() else '/img/og/game-bquiz.jpg',
                              'Play & Grow: free Bible games', lds, body))

    # ---- one page per game
    for gid in ids:
        slug, kind, stitle = SLUG[gid]
        name, line = GAMES[gid]
        steps = how.get(gid) or []
        path = '/games/' + slug
        play = '/play?play=' + gid
        others = [g for g in ids if g != gid]
        d = (line + ' A free Bible game from MFM Mega Region 2 USA.')
        body = ('<section class="navy th ctr"><div class="sp"></div><div class="ed in"><span class="k lt">%s</span><h1>%s</h1><p>%s</p>'
                '<div class="acts"><a class="btn" href="%s">Play %s</a><a class="btn ghost" href="/games">All games</a></div></div></section>') % (
            e(kind), e(name), e(line), play, e(name))
        if steps:
            body += ('<section class="gm-cream"><div class="gm-in ctr"><span class="k">How to play</span><h2>How to play %s</h2>'
                     '<ol class="gm-how">%s</ol><div class="acts gm-cta"><a class="btn" href="%s">Play now</a></div></div></section>') % (
                e(name), ''.join('<li>%s</li>' % e(s) for s in steps), play)
        body += ('<section><div class="gm-in ctr"><span class="k">Play &amp; Grow</span><h2>Learn as you play</h2><p class="gm-lead">%s '
                 'Free to play on your phone or computer, with no download.</p>') % e(WHY)
        if gid == 'bquiz':
            body += '<div class="acts gm-cta"><a class="btn" href="/bible-quiz">Bible quiz questions by book</a></div>'
        if gid == 'story' and stories:
            body += '<ul class="gm-list">' + ''.join('<li><a href="/stories/%s">%s</a></li>' % (s, e(n)) for s, n in stories) + '</ul>'
            body += '<div class="acts gm-cta"><a class="btn" href="/bible-stories">Read the stories</a></div>'
        body += ('<h2 style="margin-top:44px">More Bible games</h2><ul class="gm-list">%s</ul></div></section>') % ''.join(
            '<li><a href="/games/%s">%s</a></li>' % (SLUG[g][0], e(GAMES[g][0])) for g in others)
        body += '<div data-push-optin="games" class="po-host"></div><script src="/js/push-optin.js" defer></script>'   # folded reminder line, so ad visitors can opt to come back (Dec 10 2026)
        game = {'@type': 'Game', 'name': name, 'description': line, 'url': ORIGIN + play, 'genre': kind, 'inLanguage': 'en',
                'isAccessibleForFree': True, 'publisher': PUB, 'audience': {'@type': 'PeopleAudience', 'audienceType': 'Children, families and churches'}}
        if gid in ('imposter', 'charades'):
            game['numberOfPlayers'] = {'@type': 'QuantitativeValue', 'minValue': 3}
        lds = [{'@context': 'https://schema.org', '@type': 'WebPage', 'name': stitle, 'url': ORIGIN + path, 'description': d, 'inLanguage': 'en',
                'isPartOf': {'@type': 'WebSite', 'name': SITE, 'url': ORIGIN + '/'}, 'mainEntity': game},
               _crumbs(('Home', '/'), ('Bible Games', '/games'), (name, path))]
        write('games/%s.html' % slug, _page(head, tail, set_share, path, stitle, d, '/img/og/game-%s.jpg' % gid, '%s, a Play & Grow game' % name, lds, body))
        paths.append(path)
    # a game page that is no longer released (or was renamed) is removed
    keep = {SLUG[g][0] + '.html' for g in ids}
    for f in (root / 'games').glob('*.html'):
        if f.name not in keep:
            f.unlink()
    return paths
