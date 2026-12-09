"""Bible quiz topic pages (discoverability plan step 2, Dec 2026): /bible-quiz lists topics and /bible-quiz/<topic>
shows up to 20 questions from js/quiz/bible.json with the answer, explanation and KJV reference, so people searching
for "<book> quiz questions and answers" can find us, then play the real game on /play.

Rules: no Christmas/nativity content (Matthew 1-2, Luke 1-2 and nativity words are left out); topics need at least
MIN questions; at most MAX_NEW new topic pages go live per week (the rest wait; see RELEASE). Built by tools/build_site.py."""
import datetime, html as H, json, os, re
from pathlib import Path
import game_pages as G

ORIGIN = G.ORIGIN
MIN, PER_PAGE = 15, 20
# Release plan: topic slug -> first day it goes live (about 12 a week so Google indexes them well)
RELEASE = {}
WEEK1 = ['matthew', 'luke', 'joshua', 'books-of-the-bible', 'john', 'jeremiah', 'psalms', 'mark', 'genesis', 'deuteronomy', 'isaiah', 'revelation']
WEEK2 = ['job', 'acts', 'proverbs', 'exodus', 'ecclesiastes', 'hebrews', 'philippians', 'romans', '2-corinthians', 'galatians', '1-corinthians']
for s in WEEK1: RELEASE[s] = '2026-12-09'
for s in WEEK2: RELEASE[s] = '2026-12-16'

NATIVITY = re.compile(r'manger|swaddl|wise men|magi\b|myrrh|frankincense|bethlehem|shepherds|\bborn\b|virgin|gabriel|nativity|star in the east|christmas|immanuel|emmanuel|\binn\b|census|herod', re.I)
LEVEL = {'easy': 'Easy', 'medium': 'Normal', 'hard': 'Challenge'}
ORDER = {'easy': 0, 'medium': 1, 'hard': 2}

def _today():
    now = os.environ.get('MFM_NOW')
    return datetime.date.fromisoformat(now[:10]) if now else datetime.date.today()

def _book(label):
    if label.startswith('Books of the Bible'):
        return 'Books of the Bible'
    m = re.match(r'((?:[123] )?[A-Z][a-z]+(?: of [A-Z][a-z]+)?)\s+\d', label)
    if not m:
        return None
    b = m.group(1)
    return 'Psalms' if b == 'Psalm' else b

def _slug(b):
    return re.sub(r'[^a-z0-9]+', '-', b.lower()).strip('-')

def _ok(x):
    lab = x['source']['label']
    if re.match(r'(Matthew|Luke) [12]:', lab):
        return False
    return not NATIVITY.search(' '.join([x['q'], x['explain'], lab] + x['options']))

def topics(root):
    d = json.loads((root / 'js' / 'quiz' / 'bible.json').read_text(encoding='utf-8'))
    by = {}
    for x in d:
        b = _book(x['source']['label'])
        if b and _ok(x):
            by.setdefault(b, []).append(x)
    out = {}
    for b, qs in by.items():
        if len(qs) >= MIN:
            # easy first, then Normal, then Challenge; stable by id so the page doesn't change every build
            qs = sorted(qs, key=lambda x: (ORDER.get(x['level'], 1), x['id']))
            pick = [q for q in qs if q['level'] == 'easy'][:8]
            pick += [q for q in qs if q['level'] == 'medium'][:7]
            pick += [q for q in qs if q['level'] == 'hard'][:PER_PAGE - len(pick)]
            if len(pick) < PER_PAGE:
                pick += [q for q in qs if q not in pick][:PER_PAGE - len(pick)]
            out[_slug(b)] = (b, pick, len(qs))
    return out


def _extra(q):
    """The explanation without what the card already shows (the answer and the KJV reference): '' if nothing is left."""
    REF = r'(?:[1-3] )?[A-Z][a-z]+(?: of [A-Z][a-z]+)? \d+(?::[\d,\- \u2013]+)?'
    ex = q['explain'].strip()
    ans = q['options'][q['answer']]
    if ex.lower().startswith(ans.lower()):
        ex = ex[len(ans):].lstrip(' .,:;')
    ex = re.sub(r'^\s*[\u2014\u2013-]?\s*' + REF + r'\.?\s*(?:[\u2014\u2013-]\s*)?', '', ex)      # a leading reference
    ex = re.sub(r'\s*[\u2014\u2013-]\s*' + REF + r'\.?$', '', ex).strip(' \u2014\u2013-')         # a trailing reference
    if not ex or re.fullmatch(r'[\d:,.\- ]*', ex):
        return ''
    ex = ex[0].upper() + ex[1:]
    return ex if ex[-1] in '.!?\u201d;' else ex + '.'

CSS = '''<style>
.qzp .qz-list{list-style:none;padding:0;margin:26px auto 0;max-width:780px;text-align:left;counter-reset:q}
.qzp .qz-item{counter-increment:q;background:#fff;border:1px solid #e7e0d2;border-radius:16px;padding:18px 20px 16px;margin:0 0 14px}
.qzp .qz-item h3{font:600 17px/1.45 'Inter Tight',sans-serif;color:var(--ink,#142240);margin:0 0 10px}
.qzp .qz-item h3:before{content:counter(q) ". ";color:#8a6a1f}
.qzp .qz-lv{display:inline-block;margin-left:6px;padding:2px 8px;border-radius:6px;background:#f3efe6;color:#5a4a28;font:600 11px/1.6 'Inter Tight',sans-serif;letter-spacing:.06em;text-transform:uppercase;vertical-align:2px}
.qzp .qz-opts{list-style:none;padding:0;margin:0 0 10px;display:grid;grid-template-columns:1fr 1fr;gap:6px 14px;color:#3a4252;font-size:15.5px}
.qzp .qz-opts li:before{content:attr(data-l) ". ";font-weight:700;color:#142240}
@media(max-width:520px){.qzp .qz-opts{grid-template-columns:1fr}}
.qzp details summary{cursor:pointer;display:inline-flex;align-items:center;min-height:32px;font:600 14.5px 'Inter Tight',sans-serif;color:#142240;text-decoration:underline;text-underline-offset:3px}
.qzp details:not([open])>*:not(summary){display:none}
.qzp .qz-ans{margin:8px 0 0;padding:10px 14px;background:#faf8f2;border-left:3px solid #c9952c;border-radius:0 8px 8px 0;color:#2b3445;line-height:1.6}
.qzp .qz-ans b{color:#142240}
.qzp .qz-ans cite{display:block;font-style:normal;font-size:13.5px;color:#6b4a0e;margin-top:4px;font-weight:600}
.qzp .qz-play{margin:30px auto 0;text-align:center}
</style>'''

def build(root, write, set_share, today=None):
    """Writes bible-quiz.html and bible-quiz/<topic>.html; returns the site paths (for the sitemap)."""
    e = lambda s: H.escape(s, quote=True)
    today = today or _today()
    head, tail = G._chrome(root)
    all_t = topics(root)
    live = [s for s in all_t if s in RELEASE and datetime.date.fromisoformat(RELEASE[s]) <= today]
    live.sort(key=lambda s: (s != 'books-of-the-bible', -all_t[s][2]))
    (root / 'bible-quiz').mkdir(exist_ok=True)
    paths = []
    if not live:
        return paths
    page = lambda path, title, desc, lds, body: G._page(head, tail, set_share, path, title, desc, '/img/og/game-bquiz.jpg',
                                                      'Bible quiz from MFM Mega Region 2 USA', lds, body).replace('</head>', CSS + '\n</head>', 1).replace('class="dz gm"', 'class="dz gm qzp"', 1)
    name = lambda s: all_t[s][0] if s == 'books-of-the-bible' else 'Book of ' + all_t[s][0]
    # ---- hub
    desc = 'Free Bible quiz questions with answers from the King James Bible, by book of the Bible. Read the questions, check the answers, then play the quiz.'
    body = ('<section class="navy th ctr"><div class="sp"></div><div class="ed in"><span class="k lt">Bible quiz</span>'
            '<h1>Bible quiz questions <em>with answers.</em></h1><p>Questions by book of the Bible, each with its answer and KJV reference. '
            'Read them, test yourself, then play the timed quiz with friends.</p><div class="acts"><a class="btn" href="/play?play=bquiz">Play the Bible quiz</a></div></div></section>'
            '<section><div class="gm-in ctr"><span class="k">Topics</span><h2>Pick a book of the Bible</h2>'
            '<ul class="gm-list">' + ''.join('<li><a href="/bible-quiz/%s">%s quiz</a></li>' % (s, e(all_t[s][0])) for s in live) + '</ul>'
            '<p class="gm-lead" style="margin-top:26px">More topics are added every week. ' + e(G.WHY) + '</p></div></section>')
    lds = [{'@context': 'https://schema.org', '@type': 'CollectionPage', 'name': 'Bible Quiz Questions with Answers', 'url': ORIGIN + '/bible-quiz',
            'description': desc, 'inLanguage': 'en', 'isAccessibleForFree': True, 'publisher': G.PUB,
            'mainEntity': {'@type': 'ItemList', 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'url': ORIGIN + '/bible-quiz/' + s,
                                                                      'name': all_t[s][0] + ' Bible quiz'} for i, s in enumerate(live)]}},
           G._crumbs(('Home', '/'), ('Bible Games', '/games'), ('Bible Quiz', '/bible-quiz'))]
    write('bible-quiz.html', page('/bible-quiz', 'Bible Quiz Questions and Answers (KJV), by Book', desc, lds, body))
    paths.append('/bible-quiz')
    # ---- one page per topic
    for s in live:
        b, qs, total = all_t[s]
        path = '/bible-quiz/' + s
        title = '%s Quiz: %d Questions and Answers (KJV)' % (b if s == 'books-of-the-bible' else b + ' Bible', len(qs))
        d = '%d %s quiz questions with answers from the King James Bible, from easy to challenge. Check each answer, then play the free Bible quiz.' % (len(qs), b if s == 'books-of-the-bible' else 'Book of ' + b)
        items = []
        for q in qs:
            opts = ''.join('<li data-l="%s">%s</li>' % ('ABCD'[i], e(o)) for i, o in enumerate(q['options']))
            ans = q['options'][q['answer']]
            items.append('<li class="qz-item"><h3>%s<span class="qz-lv">%s</span></h3><ul class="qz-opts">%s</ul><details><summary>Show answer</summary>'
                         '<p class="qz-ans"><b>%s. %s</b>%s<cite>%s</cite></p></details></li>' % (
                             e(q['q']), LEVEL.get(q['level'], 'Normal'), opts, 'ABCD'[q['answer']], e(ans), ('<br>' + e(_extra(q))) if _extra(q) else '', e(q['source']['label'])))
        others = [o for o in live if o != s]
        body = ('<section class="navy th ctr"><div class="sp"></div><div class="ed in"><span class="k lt">Bible quiz</span><h1>%s quiz</h1>'
                '<p>%d questions with answers from the King James Bible, from Easy to Challenge. Tap &ldquo;Show answer&rdquo; to check yourself.</p>'
                '<div class="acts"><a class="btn" href="/play?play=bquiz">Play the timed quiz</a><a class="btn ghost" href="/bible-quiz">All topics</a></div></div></section>'
                '<section class="gm-cream"><div class="gm-in ctr"><span class="k">Questions</span><h2>%s questions and answers</h2>'
                '<ol class="qz-list">%s</ol><div class="qz-play"><a class="btn" href="/play?play=bquiz">Play the Bible quiz</a></div></div></section>'
                '<section><div class="gm-in ctr"><span class="k">Keep going</span><h2>More Bible quizzes</h2><ul class="gm-list">%s</ul>'
                '<h2 style="margin-top:40px">Play &amp; Grow</h2><p class="gm-lead">%s</p><ul class="gm-list"><li><a href="/games">All Bible games</a></li><li><a href="/games/bible-stories">Animated Bible stories</a></li></ul></div></section>') % (
            e(name(s)), len(qs), e(b), ''.join(items), ''.join('<li><a href="/bible-quiz/%s">%s</a></li>' % (o, e(all_t[o][0])) for o in others), e(G.WHY))
        quiz = {'@context': 'https://schema.org', '@type': 'Quiz', 'name': title, 'url': ORIGIN + path, 'description': d, 'inLanguage': 'en',
                'educationalLevel': 'Beginner to advanced', 'about': {'@type': 'Thing', 'name': b if s == 'books-of-the-bible' else 'Book of ' + b},
                'isAccessibleForFree': True, 'publisher': G.PUB,
                'hasPart': [{'@type': 'Question', 'name': q['q'], 'eduQuestionType': 'Multiple choice',
                             'acceptedAnswer': {'@type': 'Answer', 'text': q['options'][q['answer']]},
                             'suggestedAnswer': [{'@type': 'Answer', 'text': o} for i, o in enumerate(q['options']) if i != q['answer']]} for q in qs]}
        lds = [quiz, G._crumbs(('Home', '/'), ('Bible Quiz', '/bible-quiz'), (b + ' quiz', path))]
        write('bible-quiz/%s.html' % s, page(path, title, d, lds, body))
        paths.append(path)
    keep = {s + '.html' for s in live}
    for f in (root / 'bible-quiz').glob('*.html'):
        if f.name not in keep:
            f.unlink()
    return paths
