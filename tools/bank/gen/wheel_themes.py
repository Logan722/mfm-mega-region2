"""Bible Word Connect with a THEME on every wheel (Dawn, Dec 1 2026, 7:02 PM: "for each wheel, we should give a theme
so it's more targeted"). Each theme has its own word list; a wheel's main word and every answer come from that list,
so all the words you must find belong together (The Exodus: MOSES, SEA, ROD...). Every word is checked in the KJV.
Other real words the letters make still count as bonus words. Writes js/games/wheel.json (adds "th": the theme).

Run: MFM_KJV=/home/claude/kjv python3 tools/bank/gen/wheel_themes.py
"""
import json, re, collections, pathlib, os, random
from common import V, VALL, FAMOUS, UNSUITABLE, ref, parse

REPO = pathlib.Path(os.environ.get('MFM_REPO', pathlib.Path(__file__).resolve().parents[3]))
OUT = REPO / 'js' / 'games' / 'wheel.json'

THEMES = {
 'Creation': 'adam eve eden garden tree serpent fruit light earth heaven heavens fowl beast dust rib stars sun moon herb seed firmament darkness breath image cattle river onyx seventh rested',
 'Noah and the flood': 'noah ark dove raven flood rain shem ham japheth rainbow olive leaf ararat window pitch cubits bow covenant gopher altar forty',
 'Abraham and Sarah': 'abram abraham sarah sarai isaac lot hagar ishmael tent tents altar ram stars sand seed faith promise canaan haran mamre angels horns knife',
 'Jacob and his sons': 'jacob esau leah rachel laban israel ladder angels reuben levi judah dan gad asher joseph benjamin simeon dinah pillow wrestled',
 'Joseph in Egypt': 'joseph coat dream dreams egypt pharaoh corn famine pit brethren benjamin prison butler baker cup sack sacks kine ears ring chain',
 'The Exodus': 'moses aaron miriam pharaoh egypt manna quails rod rods staff plagues frogs hail locusts lamb passover cloud fire sinai tables law bush bricks straw',
 'Into the promised land': 'joshua caleb rahab jericho jordan walls trumpet trumpets canaan spies ark priests shout milk honey cord scarlet',
 'The judges': 'gideon samson delilah deborah barak jael lion honey fleece trumpet pitchers lamps jaw judge judges hair pillars',
 'Ruth and Naomi': 'ruth naomi boaz orpah moab bethlehem barley sheaves glean reapers reap corn field kinsman',
 'Samuel and Saul': 'samuel hannah eli saul lamp temple shiloh anoint oil horn king prayer vow speak ark',
 'David the shepherd king': 'david jesse goliath sling stone stones sheep lamb lion bear harp psalm saul jonathan king crown zion sword spear giant brook',
 'Solomon': 'solomon temple wisdom gold cedar cedars throne queen sheba ivory proverbs peacocks apes',
 'Elijah and Elisha': 'elijah elisha ahab carmel fire altar ravens widow oil meal mantle chariot horses jordan naaman rain cloud cruse barrel whirlwind',
 'Daniel in Babylon': 'daniel lions den king darius shadrach meshach furnace fire babylon dream image pray windows angel',
 'Esther the queen': 'esther mordecai haman king queen vashti sceptre fast fasted crown palace feast jews',
 'Jonah': 'jonah fish whale sea ship nineveh gourd lots repent tarshish joppa storm sackcloth ashes worm',
 'Psalms and praise': 'psalm psalms harp harps praise praises sing sang song songs hymn hymns amen selah alleluia trumpet cymbal cymbals organ shout dance timbrel psaltery',
 'The prophets': 'isaiah jeremiah ezekiel daniel hosea joel amos obadiah jonah micah nahum habakkuk haggai zechariah malachi elijah elisha samuel nathan prophet seer vision visions',
 'The tabernacle': 'altar ark veil lamp lamps laver candlestick incense priest priests ephod mitre gold brass tent temple holy oil bread table robe linen bells',
 'The disciples': 'peter andrew james john philip thomas matthew simon nets boat boats fish fishes fishers disciple disciples twelve follow',
 'Miracles of Jesus': 'water wine cana loaves fishes blind lame leper lepers lazarus storm heal healed raised bread walk calm wind',
 'Parables of Jesus': 'sower seed seeds tares wheat lamp talents talent pearl net sheep vineyard mustard leaven lost thorns rock rocks soil vines',
 'The cross and the empty tomb': 'cross tomb stone risen nails thorns crown pilate golgotha calvary lamb linen spices spear angel angels',
 'Pentecost and the early church': 'spirit fire tongues wind peter church apostles prayer grace power saints',
 "Paul's journeys": 'paul silas barnabas timothy titus luke tarsus rome athens corinth ephesus crete cyprus ship rhodes damascus antioch philippi troas',
 'Fruit of the Spirit': 'love joy peace faith meek meekness goodness gentle gentleness kindness temperance patience fruit spirit',
 'The armour of God': 'truth shield sword helmet faith gospel peace salvation girdle breastplate word spirit prayer loins',
 'Animals of the Bible': 'lion lions lamb lambs ram rams ox oxen camel camels dove doves raven ravens eagle eagles serpent whale fish goat goats sheep bear fox foxes horse horses mule colt locust hornet frogs bees sparrow sparrows ewe',
 'Trees and plants': 'cedar cedars olive olives fig figs palm palms vine vines myrtle almond willow oak oaks lily lilies rose hyssop thorn thorns wheat barley tares mustard reed reeds',
 'Gold and precious stones': 'gold silver pearl pearls jasper onyx emerald sapphire topaz rubies crystal brass jewels jewel',
 'Kings and queens': 'saul david solomon ahab hezekiah josiah herod pharaoh darius cyrus esther vashti sheba asa king queen crown throne sceptre kings',
 'Prayer and fasting': 'pray prayer prayers prayed fast fasted fasting amen altar knees seek ask watch cry tears knock',
 'Fire from heaven': 'fire flame flames burn burned bush altar elijah tongues coals pillar smoke',
 'Women of the Bible': 'eve sarah sarai rebekah rachel leah miriam rahab deborah ruth naomi hannah esther mary martha anna lydia dorcas tabitha abigail jael salome lois eunice dinah tamar hagar',
 'Names for the Lord': 'lord god christ jesus lamb shepherd king saviour messiah emmanuel alpha omega rock word light vine door bread way truth life lion',
 'Heaven': 'heaven throne angels angel crown crowns gate gates pearl gold harps saints glory amen elders glass',
 'Shepherds and sheep': 'shepherd shepherds sheep lamb lambs flock rod staff ewe ewes ram rams wool fold',
 'Places of the Bible': 'eden egypt zion sinai jordan jericho babel babylon canaan galilee nazareth bethany bethlehem samaria jerusalem rome tarsus gaza gath nineveh sodom hebron carmel ararat nebo horeb tyre sidon cana emmaus goshen moab edom shiloh nain joppa patmos crete ephesus athens olivet tabor hermon gilead sharon salem moriah siloam damascus israel',
}
# little-known or unsuitable words never used as answers
NEVER = {'ass', 'asses', 'satan', 'devil', 'baal'}
# Dawn, Dec 1 7:38 PM: the words you must find have to relate closely to the theme; simple everyday words only count as bonus
SIMPLE = set('''sea seas net nets lost soil ask cry watch knock tears wind calm walk sun moon dust herb sand rib ear ears cup way life
word door light rocks sack sacks name day days man men see eyes red dry made good god lord rest pray amen king kings asa
ewe ewes oak oaks fig figs lot ram rams'''.split())

TEXT = list(VALL.values())
_cache = {}
def in_kjv(w):
    if w not in _cache:
        rx = re.compile(r'\b' + re.escape(w) + r'\b', re.I)
        _cache[w] = any(rx.search(t) for t in TEXT)
    return _cache[w]

KEEP = {'Names for the Lord': {'lord', 'god', 'door', 'way', 'word', 'light', 'life', 'king'}, 'Prayer and fasting': {'pray', 'amen'},
        'Kings and queens': {'king', 'kings', 'asa'}, 'Abraham and Sarah': {'lot', 'ram'}, 'Shepherds and sheep': {'ewe', 'ewes', 'ram', 'rams'},
        'Animals of the Bible': {'ram', 'rams', 'ewe'}, 'Trees and plants': {'fig', 'figs', 'oak', 'oaks'}, 'Jonah': {'sea'}, 'Creation': {'sun', 'moon', 'dust', 'rib'},
        'Joseph in Egypt': {'sack', 'sacks', 'cup'}, 'The Exodus': {'red'}, 'Psalms and praise': {'amen'}, 'Heaven': {'amen'}}
THEME_WORDS = {th: sorted({w for w in ws.split() if w not in NEVER and (w not in SIMPLE or w in KEEP.get(th, set())) and in_kjv(w)}) for th, ws in THEMES.items()}
DROPPED = {th: sorted({w for w in ws.split() if not in_kjv(w)}) for th, ws in THEMES.items()}

low = collections.Counter(); cap = collections.Counter()
for t in V.values():
    for w in re.findall(r"(?<![-A-Za-z])[A-Za-z]+(?![-A-Za-z])", t): (cap if w[0].isupper() else low)[w.lower()] += 1
BAD = re.compile(r'^(sex|ass|asses|whore|harlot|dung|piss|naked|bastard|devil|devils|hell|kill|slay|slew|dead|death|die|died|blood)$')
ALLW = {w for w in set(low) | set(cap) if len(w) >= 3 and (low[w] >= 2 or cap[w] >= 2) and not UNSUITABLE.search(w) and not BAD.match(w)}
ALLW |= {w for ws in THEME_WORDS.values() for w in ws}

def can(word, letters):
    c = collections.Counter(letters); return all(c[ch] >= n for ch, n in collections.Counter(word).items())

PREF = {'daniel': ['Daniel 6:23'], 'naaman': ['2 Kings 5:14'], 'carmel': ['1 Kings 18:20'], 'hermon': ['Psalm 133:3'], 'sharon': ['Song of Solomon 2:1'],
        'gilead': ['Jeremiah 8:22'], 'mantle': ['2 Kings 2:13'], 'esther': ['Esther 2:17'], 'jordan': ['Matthew 3:13', 'Joshua 3:17'], 'simeon': ['Luke 2:25'],
        'lords': ['Revelation 19:16'], 'whale': ['Matthew 12:40'], 'siloam': ['John 9:7'], 'elders': ['Revelation 4:10'], 'loaves': ['Matthew 14:17'],
        'jacob': ['Genesis 32:28'], 'isaac': ['Genesis 21:3'], 'jonah': ['Jonah 1:17'], 'eagles': ['Isaiah 40:31'], 'lions': ['Daniel 6:22'],
        'israel': ['Genesis 32:28'], 'andrew': ['John 1:40'], 'olives': ['Matthew 21:1'], 'robes': ['Revelation 7:14'], 'swords': ['Isaiah 2:4'],
        'stones': ['1 Samuel 17:40'], 'tables': ['Exodus 34:1'], 'moses': ['Exodus 3:4', 'Exodus 14:21'], 'david': ['1 Samuel 17:45'], 'samuel': ['1 Samuel 3:10'],
        'peter': ['Matthew 16:18'], 'thomas': ['John 20:28'], 'manna': ['Exodus 16:31'], 'psalm': ['Psalm 98:5'], 'praise': ['Psalm 150:6'], 'praises': ['Psalm 47:6'],
        'harps': ['Revelation 14:2'], 'sower': ['Matthew 13:3'], 'shield': ['Ephesians 6:16'], 'sword': ['Ephesians 6:17'], 'helmet': ['Ephesians 6:17'],
        'cedars': ['Psalm 104:16'], 'israel': ['Deuteronomy 6:4'], 'prayer': ['Matthew 21:22'], 'prayed': ['1 Kings 18:36', '2 Kings 6:17'],
        'flame': ['Exodus 3:2'], 'tongues': ['Acts 2:3'], 'spirit': ['Acts 2:4'], 'saviour': ['Luke 2:11'], 'shepherd': ['Psalm 23:1'], 'angels': ['Genesis 28:12'],
        'throne': ['Revelation 4:2'], 'crown': ['Revelation 2:10'], 'crowns': ['Revelation 4:10'], 'gates': ['Revelation 21:21'], 'pearls': ['Revelation 21:21'],
        'raven': ['Genesis 8:7'], 'ravens': ['1 Kings 17:6'], 'noah': ['Genesis 6:8'], 'ararat': ['Genesis 8:4'], 'jesse': ['Isaiah 11:1'], 'sling': ['1 Samuel 17:50'],
        'rahab': ['Hebrews 11:31'], 'jericho': ['Joshua 6:20'], 'walls': ['Joshua 6:20'], 'naomi': ['Ruth 1:16', 'Ruth 1:22'], 'sheaves': ['Psalm 126:6'],
        'hannah': ['1 Samuel 1:20'], 'temple': ['1 Kings 6:1', 'Habakkuk 2:20'], 'cross': ['1 Corinthians 1:18', 'Philippians 2:8'], 'risen': ['Matthew 28:6'],
        'tomb': ['Matthew 27:60'], 'thorns': ['Matthew 27:29'], 'water': ['John 2:9'], 'leper': ['Matthew 8:2'], 'talents': ['Matthew 25:15'], 'tares': ['Matthew 13:30'],
        'pearl': ['Matthew 13:46'], 'paul': ['Acts 16:25'], 'silas': ['Acts 16:25'], 'athens': ['Acts 17:22'], 'rome': ['Romans 1:7'], 'salem': ['Hebrews 7:1'],
        'eden': ['Genesis 2:8'], 'adam': ['Genesis 2:19'], 'serpent': ['Genesis 3:1'], 'earth': ['Genesis 1:1'], 'light': ['Genesis 1:3'], 'stars': ['Genesis 15:5'],
        'sarah': ['Genesis 21:2', 'Hebrews 11:11'], 'abram': ['Genesis 12:1'], 'altar': ['Genesis 12:7'], 'tents': ['Genesis 4:20'], 'ladder': ['Genesis 28:12'],
        'rachel': ['Genesis 29:18'], 'dreams': ['Genesis 37:5'], 'dream': ['Genesis 37:5'], 'coat': ['Genesis 37:3'], 'egypt': ['Genesis 45:9', 'Matthew 2:15'],
        'aaron': ['Exodus 4:14'], 'egypt': ['Exodus 20:2'], 'plagues': ['Exodus 9:14'], 'frogs': ['Exodus 8:6'], 'hail': ['Exodus 9:23'], 'locusts': ['Exodus 10:13'],
        'gideon': ['Judges 6:12'], 'samson': ['Judges 16:28'], 'fleece': ['Judges 6:37'], 'deborah': ['Judges 4:4'], 'lions': ['Daniel 6:22'], 'darius': ['Daniel 6:25'],
        'nineveh': ['Jonah 3:5'], 'gourd': ['Jonah 4:6'], 'whale': ['Matthew 12:40'], 'isaiah': ['Isaiah 6:8'], 'amos': ['Amos 7:14'], 'micah': ['Micah 1:1'],
        'mary': ['Luke 1:38'], 'martha': ['Luke 10:41'], 'lydia': ['Acts 16:14'], 'dorcas': ['Acts 9:36'], 'esther': ['Esther 4:16', 'Esther 2:17'],
        'ruth': ['Ruth 1:16'], 'boaz': ['Ruth 4:13'], 'glean': ['Ruth 2:2'], 'barley': ['Ruth 1:22', 'John 6:9'], 'shiloh': ['1 Samuel 1:3'], 'goliath': ['1 Samuel 17:4'],
        'solomon': ['1 Kings 3:12', '1 Kings 4:29'], 'sheba': ['1 Kings 10:1'], 'cedar': ['Psalm 92:12'], 'elijah': ['1 Kings 18:36'], 'elisha': ['2 Kings 2:15'],
        'chariot': ['2 Kings 2:11'], 'naaman': ['2 Kings 5:14'], 'widow': ['1 Kings 17:9'], 'shadrach': ['Daniel 3:28'], 'furnace': ['Daniel 3:17'], 'haman': ['Esther 7:10'],
        'sceptre': ['Esther 5:2'], 'mordecai': ['Esther 10:3'], 'fasting': ['Joel 2:12', 'Matthew 17:21'], 'knees': ['Daniel 6:10'], 'bush': ['Exodus 3:2'],
        'pillar': ['Exodus 13:21'], 'coals': ['Isaiah 6:6'], 'shield': ['Psalm 28:7', 'Ephesians 6:16'], 'truth': ['John 8:32'], 'gospel': ['Romans 1:16'],
        'faith': ['Hebrews 11:1'], 'peace': ['John 14:27'], 'love': ['1 Corinthians 13:13'], 'lamb': ['John 1:29'], 'rock': ['Psalm 18:2'], 'vine': ['John 15:5'],
        'flock': ['Luke 12:32', 'Psalm 100:3'], 'sheep': ['John 10:11'], 'staff': ['Psalm 23:4'], 'shepherds': ['Luke 2:8'], 'angel': ['Luke 2:10'],
        'saints': ['Revelation 5:8'], 'glory': ['Psalm 24:10'], 'elders': ['Revelation 4:10'], 'jasper': ['Revelation 21:18'], 'gold': ['Revelation 21:21'],
        'emerald': ['Revelation 4:3'], 'onyx': ['Exodus 28:9'], 'rubies': ['Proverbs 31:10'], 'jewels': ['Malachi 3:17'], 'silver': ['Psalm 12:6'],
        'olive': ['Psalm 52:8'], 'palm': ['Psalm 92:12'], 'lilies': ['Matthew 6:28'], 'mustard': ['Matthew 17:20'], 'figs': ['Matthew 7:16'], 'myrtle': ['Isaiah 55:13'],
        'eagle': ['Isaiah 40:31'], 'dove': ['Genesis 8:11', 'Matthew 3:16'], 'camel': ['Matthew 19:24'], 'lion': ['Revelation 5:5'], 'sparrows': ['Matthew 10:31'],
        'foxes': ['Luke 9:58', 'Song of Solomon 2:15'], 'horses': ['2 Kings 6:17'], 'nazareth': ['John 1:46'], 'bethany': ['John 11:1'], 'zion': ['Psalm 48:2'],
        'sinai': ['Exodus 19:20'], 'canaan': ['Genesis 17:8'], 'hebron': ['Genesis 13:18'], 'tabor': ['Psalm 89:12'], 'patmos': ['Revelation 1:9'], 'crete': ['Titus 1:5'],
        'gaza': ['Acts 8:26'], 'joppa': ['Acts 9:36', 'Jonah 1:3'], 'sidon': ['Matthew 11:21'], 'tyre': ['Matthew 11:21'], 'moab': ['Ruth 1:1'], 'edom': ['Psalm 60:8'],
        'pentecost': ['Acts 2:1'], 'church': ['Matthew 16:18'], 'apostles': ['Acts 2:42'], 'grace': ['Ephesians 2:8'], 'salvation': ['Ephesians 6:17']}

def verse_for(key):
    rx = re.compile(r'\b' + re.escape(key) + r'\b', re.I)
    for r in PREF.get(key, []):
        try: k = parse(r)
        except Exception: continue
        if k in V and rx.search(V[k]): return [ref(k), V[k]]
    k = next((k for k in FAMOUS if k in V and rx.search(V[k])), None) or next((k for k in sorted(V) if rx.search(V[k]) and len(V[k]) < 200), None)
    return [ref(k), V[k]] if k else None


# where each theme lives in the Bible: the wheel's verse comes from these chapters when one of its words is there
THEME_CHAPTERS = {
 'Creation': 'Genesis 1;Genesis 2', 'Noah and the flood': 'Genesis 6;Genesis 7;Genesis 8;Genesis 9',
 'Abraham and Sarah': 'Genesis 11;Genesis 12;Genesis 13;Genesis 15;Genesis 17;Genesis 18;Genesis 21;Genesis 22',
 'Jacob and his sons': 'Genesis 28;Genesis 29;Genesis 30;Genesis 32;Genesis 35;Genesis 49',
 'Joseph in Egypt': 'Genesis 37;Genesis 39;Genesis 40;Genesis 41;Genesis 42;Genesis 45',
 'The Exodus': 'Exodus 3;Exodus 4;Exodus 7;Exodus 8;Exodus 9;Exodus 10;Exodus 12;Exodus 14;Exodus 16;Exodus 19;Exodus 20;Exodus 34',
 'Into the promised land': 'Joshua 1;Joshua 2;Joshua 3;Joshua 6;Numbers 13', 'The judges': 'Judges 4;Judges 6;Judges 7;Judges 14;Judges 15;Judges 16',
 'Ruth and Naomi': 'Ruth 1;Ruth 2;Ruth 3;Ruth 4', 'Samuel and Saul': '1 Samuel 1;1 Samuel 2;1 Samuel 3;1 Samuel 9;1 Samuel 10;1 Samuel 16',
 'David the shepherd king': '1 Samuel 16;1 Samuel 17;Psalms 23;2 Samuel 5', 'Solomon': '1 Kings 3;1 Kings 4;1 Kings 6;1 Kings 10',
 'Elijah and Elisha': '1 Kings 17;1 Kings 18;1 Kings 19;2 Kings 2;2 Kings 4;2 Kings 5', 'Daniel in Babylon': 'Daniel 1;Daniel 2;Daniel 3;Daniel 6',
 'Esther the queen': 'Esther 2;Esther 4;Esther 5;Esther 7;Esther 8;Esther 9', 'Jonah': 'Jonah 1;Jonah 2;Jonah 3;Jonah 4',
 'Psalms and praise': 'Psalms 33;Psalms 95;Psalms 98;Psalms 100;Psalms 149;Psalms 150;Ephesians 5;Psalms 92',
 'The prophets': 'Isaiah 6;Jeremiah 1;Amos 7;Hosea 1;Joel 2;Micah 6;Habakkuk 2;1 Kings 18;2 Kings 2;Matthew 23',
 'The tabernacle': 'Exodus 25;Exodus 26;Exodus 27;Exodus 28;Exodus 30;Exodus 40',
 'The disciples': 'Matthew 4;Matthew 10;John 1;John 21;Luke 5;John 6',
 'Miracles of Jesus': 'John 2;John 6;John 9;John 11;Matthew 8;Matthew 14;Mark 4;Mark 10;Luke 7;Luke 4',
 'Parables of Jesus': 'Matthew 13;Matthew 25;Luke 15;John 15;Luke 19;Matthew 7', 'The cross and the empty tomb': 'Matthew 27;Matthew 28;John 19;John 20;Luke 23;Luke 24',
 'Pentecost and the early church': 'Acts 2;Acts 4', "Paul's journeys": 'Acts 9;Acts 13;Acts 16;Acts 17;Acts 27;Acts 28',
 'Fruit of the Spirit': 'Galatians 5', 'The armour of God': 'Ephesians 6',
 'Animals of the Bible': 'Genesis 1;Genesis 8;Isaiah 11;Isaiah 40;Daniel 6;1 Kings 17;Matthew 10;Luke 9;Job 39;Genesis 24',
 'Trees and plants': 'Psalms 1;Psalms 92;Psalms 104;Song of Solomon 2;Matthew 6;Matthew 13;Matthew 21;Isaiah 41;Isaiah 55;Habakkuk 3;Matthew 7',
 'Gold and precious stones': 'Revelation 21;Exodus 28;Proverbs 3;Proverbs 31;Job 28;Malachi 3',
 'Kings and queens': '1 Kings 10;Esther 5;Daniel 6;Ezra 1;Matthew 2;Revelation 19;2 Kings 22',
 'Prayer and fasting': 'Matthew 6;Matthew 7;Matthew 17;Daniel 6;Daniel 9;Joel 2;James 5;Luke 11;Luke 18;Acts 12;2 Kings 6',
 'Fire from heaven': 'Exodus 3;Exodus 13;1 Kings 18;Acts 2;Isaiah 6;Jeremiah 20;Jeremiah 23;Hebrews 12',
 'Women of the Bible': 'Ruth 1;Luke 1;Luke 10;Acts 9;Acts 16;Judges 4;Genesis 29;Joshua 2;1 Samuel 1;1 Samuel 25;Esther 4;Genesis 21;Hebrews 11',
 'Names for the Lord': 'John 1;John 6;John 8;John 10;John 11;John 14;John 15;Revelation 1;Revelation 5;Revelation 22;Isaiah 9;Psalms 18;Psalms 23',
 'Heaven': 'Revelation 4;Revelation 5;Revelation 7;Revelation 21;Revelation 22', 'Shepherds and sheep': 'Psalms 23;John 10;Luke 2;Luke 15;Genesis 31',
 'Places of the Bible': 'Psalms 48;Psalms 89;Psalms 133;Genesis 13;Genesis 17;Ruth 1;Luke 2;Acts 1;Song of Solomon 2;Jeremiah 8;John 2;John 9;John 11;Matthew 2;Matthew 21;Revelation 1',
}
from common import BOOKS
def _chap(s):
    m = re.match(r'(.+?) (\d+)$', s.strip()); return (BOOKS.index(m.group(1)), int(m.group(2)))
TV = {th: sorted(k for k in V if (k[0], k[1]) in {_chap(c) for c in chs.split(';')} and len(V[k]) <= 240) for th, chs in THEME_CHAPTERS.items()}
def theme_verse(th, words):
    for w in words:   # longest word first
        rx = re.compile(r'\b' + re.escape(w) + r'\b', re.I)
        for r in PREF.get(w, []):
            try: k = parse(r)
            except Exception: continue
            if k in V and (k[0], k[1]) in {_chap(c) for c in THEME_CHAPTERS.get(th, '').split(';') if c} and rx.search(V[k]): return w, [ref(k), V[k]]
        k = next((k for k in TV.get(th, []) if rx.search(V[k])), None)
        if k: return w, [ref(k), V[k]]
    w = words[0]; return w, verse_for(w)

import itertools
cands = []
for th, words in THEME_WORDS.items():
    words = [w for w in words if len(w) >= 3]
    best = {}
    # the wheel's letters: two theme words joined (5 to 7 letters in all; the theme is the hint), so every answer can come from the theme
    for a, b in itertools.combinations_with_replacement(words, 2):
        c = collections.Counter(a) | collections.Counter(b); n = sum(c.values())
        if not 5 <= n <= 7: continue
        letters = ''.join(sorted(c.elements()))
        tw = [w for w in words if can(w, letters)]
        if len(tw) >= 3 and (letters not in best or len(tw) > len(best[letters])): best[letters] = tw
    for letters, tw in best.items():
        tw = sorted(tw, key=lambda w: (-len(w), w))[:7]
        main, v = theme_verse(th, tw)
        if not v: continue
        # the letters spell a word when they can (MANNA, not AAMNN): use the main word if it uses every letter
        k = main if sorted(main) == sorted(letters) else letters
        b_ = sorted(w for w in ALLW if 3 <= len(w) <= len(letters) and can(w, letters) and w not in tw)
        cands.append({'k': k.upper(), 'm': main.upper(), 'th': th, 't': [w.upper() for w in sorted(tw, key=lambda w: (len(w), w))], 'b': [w.upper() for w in b_], 'v': v})

# no near-twins: skip a wheel whose answers mostly repeat one already kept, and one main word only once
puzzles, keys = [], set()
for p in sorted(cands, key=lambda p: (-len(p['t']), -(p['k'] == p['m']), p['k'])):
    ts = set(p['t'])
    if p['m'] in keys or any(len(ts & set(q['t'])) >= max(2, len(ts) - 1) for q in puzzles): continue
    keys.add(p['m']); puzzles.append(p)
# order: mix the themes so the 3 wheels of a day are different themes
by = collections.defaultdict(list)
for p in puzzles: by[p['th']].append(p)
rnd = random.Random('wheel-theme-order')
for v in by.values(): rnd.shuffle(v)
order, ths = [], sorted(by, key=lambda th: -len(by[th]))
while any(by.values()):
    rnd.shuffle(ths)
    for th in ths:
        if by[th]: order.append(by[th].pop())
puzzles = order

if __name__ == '__main__':
    OUT.write_text(json.dumps(puzzles, ensure_ascii=False, separators=(',', ':')))
    print('themes:', len(THEMES), '| wheels:', len(puzzles), '| answers:', collections.Counter(len(p['t']) for p in puzzles))
    print('wheels per theme:', dict(collections.Counter(p['th'] for p in puzzles)))
    print('words not in the KJV (dropped):', {k: v for k, v in DROPPED.items() if v})
