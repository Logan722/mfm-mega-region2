"""Builds js/yearend-data.json from days.py (31 Days to 2027). Each verse is copied from the KJV text (never typed by hand) and must
read the same in all three KJV editions; each answer's highlighted words must be in its verse. Run locally with
MFM_KJV set; the GitHub Action does not run it. (Dawn, Dec 1 2026: replaces the Christmas countdown, since MFM does not celebrate Christmas.)"""
import json, os, re, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(ROOT / 'tools/bank/gen'))
from kjvload import load, norm
from days import DAYS
names, A, B, C, o2, o3 = load()

SURPRISE = {
    'word':    ('Play today’s Bible Word', '/play?play=word'),
    'connect': ('Find the four groups in Bible Connections', '/play?play=connect'),
    'quiz':    ('Take today’s Bible Quiz', '/play?play=bquiz'),
    'whoami':  ('Play Who Am I?', '/play?play=whoami'),
    'build':   ('Build a verse in Verse Builder', '/play?play=build'),
    'pairs':   ('Play Noah’s Pairs with a child', '/play?play=pairs'),
    'cross':   ('Try the new Bible Mini Crossword', '/play?play=cross'),
    'tline':   ('Try the new Bible Timeline', '/play?play=tline'),
    'emoji':   ('Try the new Emoji Bible', '/play?play=emoji'),
    'escape':  ('Try the new Weekly Escape Room', '/play?play=escape'),
    'story':   ('Walk through a Bible Story', '/play?play=story'),
    'room':    ('Play together: open a live room for your family', '/play#pg-live'),
    'watch':   ('Join a live service with us', '/live'),
    'news':    ('Get each door in your email', '/subscribe?source=31days'),
    'testi':   ('Share what God did for you this year', '/reach-out/testimony'),
    'pray':    ('Send us your prayer request', '/reach-out/prayer'),
    'cty':     ('Register for Command the Year 2027 (Jan 16–17)', '/events/command-the-year-2027'),
    'share':   ('Send today’s verse to someone', 'SHARE'),
}
SPELL = {'cesar': 'caesar', 'cæsar': 'caesar', 'judea': 'judaea', 'judæa': 'judaea'}   # same spelling fixes as verify2.py
def nn(s): return [SPELL.get(w, w) for w in norm(s)]
def verse(ref):
    m = re.match(r'(.+) (\d+):(\d+)$', ref); b = names.index(m.group(1)); c, v = int(m.group(2)), int(m.group(3))
    t = A[(b, c, v)]
    # same words in the other two editions
    for D, order in ((B, o2), (C, o3)):
        k = (order.index(names[b]) if names[b] in order else b, c, v)
        assert nn(D[k]) == nn(t), ('edition mismatch', ref, D[k])
    return t

out = []
for i, d in enumerate(DAYS):
    v = verse(d['ref'])
    assert d['hit'] in v, ('hit not in verse', d['ref'], d['hit'])
    assert 0 <= d['ans'] < len(d['opts']) == 3
    lab, href = SURPRISE[d['s']]
    out.append({'day': i + 1, 'title': d['t'], 'ref': d['ref'].replace('Psalms ', 'Psalm '), 'verse': v, 'q': d['q'], 'opts': d['opts'], 'ans': d['ans'],
                'hit': d['hit'], 'pray': d['pray'], 'sk': d['s'], 'sl': lab, 'sh': href})
assert len(out) == 31
(ROOT / 'js/yearend-data.json').write_text(json.dumps({'year': 2026, 'days': out}, ensure_ascii=False, indent=1), encoding='utf-8')
print('31 days to 2027: verses checked in 3 KJV editions')
