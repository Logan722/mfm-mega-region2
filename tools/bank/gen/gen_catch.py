#!/usr/bin/env python3
"""Catch! (Dawn, Dec 2 2026: a game in place of Word of the Day; fun, not brain-taxing).

Words fall from the sky; move the basket to catch only the ones that belong to the round's list
(the fruit of the Spirit, the armour of God, the twelve apostles, the plagues of Egypt...).
After each round the player reads the passage the list comes from (exact KJV).

Checks, run 3 times over (Dawn's rule for Bible content):
  1. every passage verse is taken from VALL, where 3 KJV editions agree word for word;
  2. every "good" item's key words appear in its passage;
  3. no "bad" (decoy) item's key words appear in the passage, so a decoy is never secretly right;
  4. no label repeats inside a round, and each round has enough good and bad items for its levels.
Writes js/games/catch.json.
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import VALL, parse, ref, src, _n

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
OUT = os.path.join(ROOT, 'js', 'games', 'catch.json')

# (id, prompt, short, levels, passage refs, good [(label, key words that must be in the passage)], bad [(label, key words that must NOT be)], learn line)
R = [
    ('fruit', 'Catch the fruit of the Spirit', 'Fruit of the Spirit', 'kenc', ['Galatians 5:22', 'Galatians 5:23'],
     [('Love', 'love'), ('Joy', 'joy'), ('Peace', 'peace'), ('Longsuffering', 'longsuffering'), ('Gentleness', 'gentleness'),
      ('Goodness', 'goodness'), ('Faith', 'faith'), ('Meekness', 'meekness'), ('Temperance', 'temperance')],
     [('Hatred', 'hatred'), ('Wrath', 'wrath'), ('Strife', 'strife'), ('Envy', 'envy|envyings|envying'), ('Pride', 'pride'), ('Anger', 'anger'), ('Greed', 'greed')],
     'Nine kinds of fruit, one Spirit. The ones you let fall are works of the flesh (Galatians 5:19-21) and the like.'),
    ('armour', 'Catch the armour of God', 'The armour of God', 'enc', ['Ephesians 6:14', 'Ephesians 6:15', 'Ephesians 6:16', 'Ephesians 6:17'],
     [('Truth', 'truth'), ('Breastplate of righteousness', 'breastplate righteousness'), ('Gospel of peace', 'gospel peace'),
      ('Shield of faith', 'shield faith'), ('Helmet of salvation', 'helmet salvation'), ('Sword of the Spirit', 'sword spirit')],
     [('Spear of might', 'spear might'), ('Bow of wisdom', 'bow wisdom'), ('Gloves of grace', 'gloves grace'), ('Cloak of fame', 'cloak fame'),
      ('Crown of gold', 'crown gold'), ('Chariot of iron', 'chariot iron')],
     'Paul names six pieces. The word of God is the only one you hold in your hand.'),
    ('apostles', 'Catch the twelve apostles', 'The twelve apostles', 'enc', ['Matthew 10:2', 'Matthew 10:3', 'Matthew 10:4'],
     [('Peter', 'peter'), ('Andrew', 'andrew'), ('James', 'james'), ('John', 'john'), ('Philip', 'philip'), ('Bartholomew', 'bartholomew'),
      ('Thomas', 'thomas'), ('Matthew', 'matthew'), ('Thaddaeus', 'thaddaeus'), ('Simon the Canaanite', 'simon canaanite'), ('Judas Iscariot', 'judas iscariot')],
     [('Moses', 'moses'), ('Elijah', 'elijah'), ('Samuel', 'samuel'), ('David', 'david'), ('Daniel', 'daniel'), ('Abraham', 'abraham'), ('Noah', 'noah'), ('Jonah', 'jonah')],
     'Two of the twelve were called James: the son of Zebedee and the son of Alphaeus.'),
    ('jacob', 'Catch the sons of Jacob', 'The twelve sons of Jacob', 'nc', ['Genesis 35:23', 'Genesis 35:24', 'Genesis 35:25', 'Genesis 35:26'],
     [('Reuben', 'reuben'), ('Simeon', 'simeon'), ('Levi', 'levi'), ('Judah', 'judah'), ('Issachar', 'issachar'), ('Zebulun', 'zebulun'),
      ('Joseph', 'joseph'), ('Benjamin', 'benjamin'), ('Dan', 'dan'), ('Naphtali', 'naphtali'), ('Gad', 'gad'), ('Asher', 'asher')],
     [('Esau', 'esau'), ('Isaac', 'isaac'), ('Laban', 'laban'), ('Ishmael', 'ishmael'), ('Aaron', 'aaron'), ('Boaz', 'boaz'), ('Samson', 'samson')],
     'Their families became the twelve tribes of Israel.'),
    ('plagues', 'Catch the plagues of Egypt', 'The plagues of Egypt', 'kenc', ['Exodus 7:20', 'Exodus 8:6', 'Exodus 8:17', 'Exodus 8:24', 'Exodus 9:6', 'Exodus 9:10', 'Exodus 9:23', 'Exodus 10:13', 'Exodus 10:22', 'Exodus 12:29'],
     [('Blood', 'blood'), ('Frogs', 'frogs'), ('Lice', 'lice'), ('Flies', 'flies'), ('Cattle died', 'cattle died'), ('Boils', 'boil'),
      ('Hail', 'hail'), ('Locusts', 'locusts'), ('Darkness', 'darkness'), ('Death of the firstborn', 'firstborn')],
     [('Snow', 'snow'), ('Earthquake', 'earthquake'), ('Flood', 'flood'), ('Bees', 'bees'), ('Famine', 'famine'), ('Wolves', 'wolves'), ('Drought', 'drought')],
     'Ten plagues, and after the last one Pharaoh let God’s people go.'),
    ('psalm23', 'Catch what the Shepherd gives in Psalm 23', 'Psalm 23', 'ken', ['Psalm 23:2', 'Psalm 23:3', 'Psalm 23:4', 'Psalm 23:5', 'Psalm 23:6'],
     [('Green pastures', 'green pastures'), ('Still waters', 'still waters'), ('Paths of righteousness', 'paths righteousness'),
      ('Rod and staff', 'rod staff'), ('A table', 'table'), ('Oil', 'oil'), ('Goodness and mercy', 'goodness mercy')],
     [('Gold', 'gold'), ('Silver', 'silver'), ('Horses', 'horses'), ('Fame', 'fame'), ('Chariots', 'chariots'), ('Riches', 'riches')],
     'The Lord is my shepherd; I shall not want.'),
    ('beatitudes', 'Catch who Jesus called blessed', 'The Beatitudes', 'nc', ['Matthew 5:3', 'Matthew 5:4', 'Matthew 5:5', 'Matthew 5:6', 'Matthew 5:7', 'Matthew 5:8', 'Matthew 5:9', 'Matthew 5:10'],
     [('The poor in spirit', 'poor spirit'), ('They that mourn', 'mourn'), ('The meek', 'meek'), ('They that hunger for righteousness', 'hunger righteousness'),
      ('The merciful', 'merciful'), ('The pure in heart', 'pure heart'), ('The peacemakers', 'peacemakers'), ('The persecuted', 'persecuted')],
     [('The proud', 'proud'), ('The famous', 'famous'), ('The mighty', 'mighty'), ('The rich', 'rich'), ('The boastful', 'boastful'), ('The angry', 'angry')],
     'Jesus taught these on the mountain at the start of the Sermon on the Mount.'),
    ('creation', 'Catch what God made on the first three days', 'Creation, days 1 to 3', 'ke', ['Genesis 1:3', 'Genesis 1:6', 'Genesis 1:9', 'Genesis 1:10', 'Genesis 1:11'],
     [('Light', 'light'), ('The firmament', 'firmament'), ('Dry land', 'dry land'), ('Seas', 'seas'), ('Grass', 'grass'), ('Fruit trees', 'fruit tree')],
     [('Cars', 'cars'), ('Houses', 'houses'), ('Phones', 'phones'), ('Cities', 'cities'), ('Shoes', 'shoes'), ('Bicycles', 'bicycles')],
     'God spoke, and it was so. Read on to see days four to six.'),
]
GOSPELS = ('gospels', 'Catch the four Gospels', 'The four Gospels', 'ke')
BOOKS_GOOD = ['Matthew', 'Mark', 'Luke', 'John']
BOOKS_BAD = ['Genesis', 'Psalms', 'Acts', 'Romans', 'Ruth', 'Esther', 'Jude', 'Proverbs']
OT = ('oldtest', 'Catch the Old Testament books', 'Old Testament books', 'ken')
OT_GOOD = ['Genesis', 'Exodus', 'Ruth', 'Esther', 'Psalms', 'Proverbs', 'Isaiah', 'Daniel', 'Jonah', 'Malachi']
OT_BAD = ['Matthew', 'Mark', 'Acts', 'Romans', 'Hebrews', 'James', 'Jude', 'Revelation']


def words(text):
    return set(_n(text))


def check_once():
    out, errs = [], []
    for rid, prompt, short, lv, refs, good, bad, learn in R:
        ks = [parse(r) for r in refs]
        missing = [ref(k) for k in ks if k not in VALL]
        if missing:
            errs.append('%s: verse not agreed in 3 editions: %s' % (rid, missing)); continue
        text = ' '.join(VALL[k] for k in ks); W = words(text)
        for lab, kw in good:
            if not all(w in W for w in _n(kw)):
                errs.append('%s: good "%s" not in passage (%s)' % (rid, lab, kw))
        for lab, kw in bad:
            for a in kw.split('|'):
                if all(w in W for w in _n(a)):
                    errs.append('%s: decoy "%s" IS in the passage' % (rid, lab))
        labs = [g[0] for g in good] + [b[0] for b in bad]
        if len(labs) != len(set(labs)):
            errs.append('%s: repeated label' % rid)
        if len(good) < 6 or len(bad) < 6:
            errs.append('%s: needs 6+ good and 6+ bad' % rid)
        first, last = ks[0], ks[-1]
        span = ref(first) if len(ks) == 1 else (ref(first) + '-' + str(last[2]) if first[:2] == last[:2] else ref(first).split(' ')[0] + ' ' + str(first[1]) + '\u2013' + str(last[1]))
        url = src(first, last if first[:2] == last[:2] and len(ks) > 1 else None)['url'] if first[:2] == last[:2] else 'https://www.biblegateway.com/passage/?search=' + '%3B'.join(ref(k).replace(' ', '+') for k in ks) + '&version=KJV'
        vs = [{'r': ref(k), 'v': VALL[k]} for k in ks]
        out.append({'id': rid, 't': prompt, 's': short, 'lv': lv, 'ref': span, 'u': url, 'vs': vs,
                    'good': [g[0] for g in good], 'bad': [b[0] for b in bad], 'learn': learn})
    # book rounds: facts about the order of the Bible, no verse needed
    for (rid, prompt, short, lv), G_, B_, note in ((GOSPELS, BOOKS_GOOD, BOOKS_BAD, 'Matthew, Mark, Luke and John tell the life of Jesus. They open the New Testament.'),
                                                  (OT, OT_GOOD, OT_BAD, 'The Old Testament runs from Genesis to Malachi: 39 books.')):
        from common import BOOKS
        ot = BOOKS[:39]
        for b in G_ + B_:
            if b not in BOOKS:
                errs.append('%s: %s is not a book name' % (rid, b))
        if rid == 'oldtest':
            if not all(b in ot for b in G_) or any(b in ot for b in B_):
                errs.append('oldtest: wrong testament')
        if rid == 'gospels' and any(b in ('Matthew', 'Mark', 'Luke', 'John') for b in B_):
            errs.append('gospels: decoy is a gospel')
        out.append({'id': rid, 't': prompt, 's': short, 'lv': lv, 'ref': '', 'u': '', 'vs': [], 'good': G_, 'bad': B_, 'learn': note, 'books': 1})

    # ministry round (Dawn: ministry content in every game where it fits): books by Mummy G.O. vs books by Daddy G.O.,
    # titles exactly as listed on dkoebooks.com (tools/bank/gen/go_books.py)
    src_ = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'go_books.py'), encoding='utf-8').read()
    ns = {}
    exec('\n'.join(l for l in src_.splitlines() if re.match(r'^(WAR|DREAM|SERP|OTHER|SHADE|GO)=', l)), ns)
    shade = ns['SHADE']; go = [t for t in ns['GO'] if len(t) <= 24 and t not in shade]
    pick = ['Prayer Rain', 'Command The Morning', 'The Star in Your Sky', 'Family Deliverance', 'Steps to Greatness', 'The God of Elijah', 'Dream Pointer']
    for t in pick:
        if t not in go:
            errs.append('mummygo: %s is not a listed Daddy G.O. title' % t)
    if len(shade) != 5:
        errs.append('mummygo: expected 5 Mummy G.O. titles')
    out.append({'id': 'mummygo', 't': 'Catch the books by Mummy G.O.', 's': 'Books by Pastor (Mrs.) Shade Olukoya', 'lv': 'enc', 'ref': 'dkoebooks.com',
                'u': 'https://www.dkoebooks.com/index.php?module=ebooks&func=qsearch&sfld=3&stext=Mrs.+Shade+Olukoya', 'vs': [], 'good': shade, 'bad': pick,
                'learn': 'Those five are by Pastor (Mrs.) Shade Olukoya. The ones to let fall are by Dr. D.K. Olukoya, Daddy G.O.', 'books': 1, 'mfm': 1})
    return out, errs


def main():
    runs = [check_once() for _ in range(3)]
    for i, (_, errs) in enumerate(runs, 1):
        print('check %d: %s' % (i, 'OK' if not errs else '%d problems' % len(errs)))
        for e in errs:
            print('  -', e)
    if any(e for _, e in runs):
        sys.exit(1)
    data = {'v': 1, 'rounds': runs[0][0]}
    assert json.dumps(runs[0][0]) == json.dumps(runs[1][0]) == json.dumps(runs[2][0])
    with open(OUT, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, separators=(',', ':'))
    print('wrote', OUT, len(data['rounds']), 'rounds')


if __name__ == '__main__':
    main()
