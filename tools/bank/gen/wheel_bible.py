"""Bible Word Connect, rebuilt (Dawn, Dec 1 2026): every word you must find is a clearly Bible word
(a name, a place, a Bible thing or a faith word), checked against the KJV. Everyday words that happen to be
in the Bible (are, the, and, her...) only count as bonus words. Writes js/games/wheel.json.

Run: MFM_KJV=/home/claude/kjv python3 tools/bank/gen/wheel_bible.py
"""
import json, re, collections, pathlib, os, random
from common import V, VALL, FAMOUS, UNSUITABLE, ref

REPO = pathlib.Path(os.environ.get('MFM_REPO', pathlib.Path(__file__).resolve().parents[3]))
OUT = REPO / 'js' / 'games' / 'wheel.json'

# ---- the Bible word list (answers). Each must appear in the KJV, or it is dropped.
NAMES = '''adam eve abel cain seth enoch noah shem ham japheth abram abraham sarai sarah isaac rebekah jacob esau leah rachel
laban joseph judah levi reuben simeon dan gad asher benjamin moses aaron miriam joshua caleb rahab gideon samson delilah
ruth naomi boaz eli hannah samuel saul david jonathan goliath solomon elijah elisha ahab jezebel jonah daniel esther mordecai
ezra nehemiah job isaiah jeremiah ezekiel hosea joel amos micah nahum lot abner asa hagar ishmael jethro pharaoh naaman
uriah absalom mary jesus peter andrew james john philip thomas matthew mark luke paul silas timothy titus barnabas stephen
lazarus martha herod pilate judas elias anna simon lydia aquila apollos dorcas tabitha nathan gabriel michael abigail
deborah jesse obed ezra hezekiah josiah elkanah agabus mark annas caiaphas
omri jehu joab jude eber terah nahor lamech methuselah enos jared mahalaleel cainan zipporah tamar dinah zilpah bilhah
manasseh ephraim issachar zebulun naphtali korah balaam balak achan othniel ehud jael barak jephthah orpah ichabod
abiathar zadok nathan gad mephibosheth hiram rehoboam jeroboam asa jehoshaphat elisha gehazi naboth jonadab ahaz uzziah
isaiah baruch shadrach meshach abednego belshazzar darius cyrus haman vashti zechariah haggai malachi obadiah zephaniah
habakkuk elizabeth zacharias simeon anna salome joanna susanna bartimaeus jairus thaddaeus matthias ananias sapphira
saul aeneas eutychus festus felix agrippa bernice gamaliel onesimus philemon demas luke titus phoebe eunice lois mnason
nicodemus zacchaeus barabbas malchus cleopas'''
PLACES = '''eden egypt zion sinai jordan jericho bethel babel babylon canaan galilee nazareth bethany bethlehem samaria
jerusalem rome tarsus gaza gath nineveh sodom hebron carmel ararat nebo horeb tyre sidon cana emmaus golgotha goshen moab
edom assyria persia shiloh endor nain joppa patmos crete antioch ephesus corinth athens philippi olivet tabor hermon gilead
bashan sharon israel judah salem moriah bethesda siloam damascus
aram elam medes mesopotamia ethiopia arabia lebanon gilgal mizpeh ramah dothan beersheba zoar admah jabbok kidron
cyprus malta rhodes troas derbe lystra iconium berea galatia asia macedonia achaia spain'''
THINGS = '''altar altars ark manna lamp lamps oil bread wine cup tent tents temple veil robe robes crown crowns throne sceptre
sword swords shield spear harp harps trumpet trumpets cymbal censer incense myrrh gold silver brass stone stones rock scroll
tables staff rod rods sling net nets boat ship lamb lambs sheep flock goat goats ram rams oxen dove doves raven eagle eagles
lion lions serpent camel camels whale fish fishes locusts frogs hail manger star stars cloud fire rainbow flood river
rivers well cedar cedars olive olives fig figs vine vines palm palms wheat barley tares chaff seed seeds corn honey milk
salt leaven garment garments mantle sandals girdle helmet gate gates wall walls tower chariot chariots horses spices
ointment pearl pearls jasper emerald sapphire onyx talent talents tithe tithes offering blood cross tomb nails thorns
sackcloth ashes candle candlestick pillar pillars yoke plough sower harvest vineyard fountain shepherd shepherds manna
loaves crib stable feast feasts dew
aloes axe arrow arrows bow cord coat flax gall goad horn horns hyssop linen loaf mitre oak reed reeds roe seal seals sheaf
sheaves vial vials colt colts den ewe ewes hen mule ox hornet locust tares lamp ephod breastplate psaltery timbrel organ
cornet viol cymbals tabret pitcher pitchers basket baskets bowl bowls laver lavers ladder sling stones scales scroll
scrolls ink reed manna quails ravens sparrow sparrows lily lilies rose thorn briers myrtle almond almonds willow oaks
cedar hyssop spikenard frankincense purple scarlet linen sapphire topaz pearl crystal jewel jewels ring rings tunic
cloak bottles wineskins? oxen herd herds fold shepherd staff crook well wells cistern spring springs pool pools brook
brooks valley mount mountain mountains hill hills desert wilderness garden gardens river vine olive barn barns
threshing floor wine press winepress jar? cruse pot pots oven ovens bread loaf cakes figs dates? raisins grapes cluster
honeycomb locusts fishes leviathan behemoth'''
FAITH = '''god lord christ spirit holy ghost grace mercy faith hope love peace joy praise praises prayer prayers pray glory
power honour worship psalm psalms hymn hymns amen alleluia hosanna saviour saved save redeem redeemer salvation gospel word
truth light life heaven heavens angel angels saint saints prophet prophets priest priests apostle apostles disciple
disciples servant king kings kingdom blessed blessing bless church sabbath fast anoint anointed repent forgive heal healed
healing miracle miracles signs wonders covenant promise law wisdom righteous soul spirit baptism baptize tongues risen
easter passover pentecost jubile atonement zeal deliver victory triumph reward eternal mighty almighty sing song songs
psalmist vow vows reap sow hallowed holiness rejoice gospel elect chosen saints sanctify glorify behold selah ransom
abba rabbi rabboni messiah emmanuel immanuel levite levites elder elders deacon deacons bishop pastors preach
preached prayed praised sang sung sing hallow hosts host cherub cherubims seraphims baptist alms meek pure seer
amen selah lamb shepherd saviour master teacher comforter advocate redeemer creator maker almighty jehovah
abide grace graces glory mercy mercies blessed blessings gifts gift talent tongues fire spirit holy psalms
anointing kingdom crown throne heaven paradise manna hosanna righteousness holiness godliness praise trumpets
inn arise reign reigns sion heir heirs raiment vesture tabernacle synagogue parable parables epistle epistles
gentile gentiles pharisee pharisees scribe scribes sadducees nazarite hebrew hebrews israelite jew jews amen saint
lord lords tree vine branch branches fruit fruits harvest reaper reapers sower shine gentle meekness patience
goodness kindness temperance longsuffering charity forgiven forgiveness pardon cleanse washed born again
shalt thee thou thy'''
GENERIC = set('''well wells spring springs pool pools brook brooks valley mount hill hills desert garden gardens barn barns floor
press pot pots oven ovens cakes ring rings herd herds fold ink bowl bowls basket baskets ladder scales cup jar? dates? wineskins?
pitcher pitchers bottles river rivers boat ship wall walls tower sung host gift gifts graces hen den ox teacher master maker
pure seer
stable crib roe ham
elam aram enos nahor cainan jabbok lamech eber terah admah zoar mahalaleel jared zilpah bilhah mnason demas agabus
korah abiathar jonadab eutychus aeneas bernice mizpeh dothan gilgal zebulun issachar naphtali othniel ehud orpah annas'''.split())   # everyday or little-known words: bonus only
BIBLE = set((NAMES + ' ' + PLACES + ' ' + THINGS + ' ' + FAITH).split()) - {'shalt', 'thee', 'thou', 'thy'} - GENERIC
# Short words that are Bible words but too thin to be a wheel's main word
NOT_KEY = {'lot', 'ass', 'ram', 'dan', 'gad', 'asa', 'eli', 'ham', 'job', 'law', 'cup', 'net', 'rod', 'vow', 'sow', 'dew', 'god', 'joy', 'oil', 'fig', 'ark'}

TEXT = list(VALL.values())
def in_kjv(w):
    rx = re.compile(r'\b' + re.escape(w) + r'\b', re.I)
    return any(rx.search(t) for t in TEXT)
dropped = sorted(w for w in BIBLE if not in_kjv(w))
BIBLE -= set(dropped)

# bonus words: any ordinary KJV word (lower-case use, family friendly), as before
low = collections.Counter(); cap = collections.Counter()
for t in V.values():
    for w in re.findall(r"(?<![-A-Za-z])[A-Za-z]+(?![-A-Za-z])", t): (cap if w[0].isupper() else low)[w.lower()] += 1
BAD = re.compile(r'^(sex|ass|asses|whore|harlot|dung|piss|naked|bastard|devil|devils|hell|kill|slay|slew|dead|death|die|died|blood)$')
def bonus_ok(w): return len(w) >= 3 and (low[w] >= 2 or cap[w] >= 2) and not UNSUITABLE.search(w) and not BAD.match(w)
ALLW = {w for w in set(low) | set(cap) if bonus_ok(w)} | BIBLE

def can(word, letters):
    c = collections.Counter(letters); return all(c[ch] >= n for ch, n in collections.Counter(word).items())

# better-known verses for some main words (used only if the verse really contains the word)
PREF = {'daniel': ['Daniel 6:23', 'Daniel 1:8', 'Daniel 6:16'], 'naaman': ['2 Kings 5:14', '2 Kings 5:1'], 'carmel': ['1 Kings 18:20', '1 Kings 18:19'],
        'hermon': ['Psalm 133:3'], 'sharon': ['Song of Solomon 2:1'], 'canaan': ['Genesis 17:8'], 'gilead': ['Jeremiah 8:22'],
        'mantle': ['2 Kings 2:13', '2 Kings 2:14'], 'esther': ['Esther 2:17', 'Esther 5:2'], 'jordan': ['Matthew 3:13', 'Joshua 3:17'],
        'simeon': ['Luke 2:25'], 'lords': ['Revelation 19:16', '1 Timothy 6:15'], 'whale': ['Matthew 12:40'], 'siloam': ['John 9:7'],
        'elders': ['Revelation 4:10'], 'loaves': ['Matthew 14:17', 'John 6:9'], 'camels': ['Genesis 24:10'], 'bashan': ['Psalm 22:12'],
        'jacob': ['Genesis 32:28'], 'isaac': ['Genesis 21:3'], 'jonah': ['Jonah 1:17'], 'eagles': ['Isaiah 40:31'], 'kings': ['Revelation 19:16'],
        'tables': ['Exodus 34:1', 'Habakkuk 2:2'], 'stones': ['1 Samuel 17:40'], 'lions': ['Daniel 6:22'], 'linen': ['Revelation 19:8'],
        'israel': ['Genesis 32:28', 'Deuteronomy 6:4'], 'manger': ['Luke 2:7'], 'andrew': ['John 1:40'], 'felix': ['Acts 24:25'], 'olives': ['Matthew 21:1', 'Luke 22:39'], 'robes': ['Revelation 7:14'], 'swords': ['Isaiah 2:4', 'Micah 4:3']}
from common import parse
def verse_for(key):
    rx = re.compile(r'\b' + re.escape(key) + r'\b', re.I)
    for r in PREF.get(key, []):
        try: k = parse(r)
        except Exception: continue
        if k in V and rx.search(V[k]): return [ref(k), V[k]]
    k = next((k for k in FAMOUS if k in V and rx.search(V[k])), None) or next((k for k in sorted(V) if rx.search(V[k]) and len(V[k]) < 200), None)
    return [ref(k), V[k]] if k else None

cands = []
for key in sorted(BIBLE):
    if not (5 <= len(key) <= 6) or key in NOT_KEY: continue
    t = sorted({w for w in BIBLE if len(w) >= 3 and can(w, key)}, key=lambda w: (len(w), w))
    if len(t) < 3: continue
    v = verse_for(key)
    if not v: continue
    if len(t) > 7:   # keep the key and the longest words, up to 7
        rest = sorted([w for w in t if w != key], key=lambda w: (-len(w), w))[:6]
        t = sorted([key] + rest, key=lambda w: (len(w), w))
    b = sorted(w for w in ALLW if 3 <= len(w) <= len(key) and can(w, key) and w not in t)
    cands.append({'k': key.upper(), 't': [w.upper() for w in t], 'b': [w.upper() for w in b], 'v': v})

# don't let one letter set repeat (e.g. LAMBS / BLAMS): one wheel per letter set
# no near-twins (OLIVE / OLIVES / OLIVET): skip a wheel whose answers mostly repeat one already kept
puzzles = []
for p in sorted(cands, key=lambda p: (-len(p['t']), p['k'])):
    ts = set(p['t'])
    if any(len(ts & set(q['t'])) >= max(2, len(ts) - 1) for q in puzzles): continue
    puzzles.append(p)
random.Random('wheel-bible-order').shuffle(puzzles)

if __name__ == '__main__':
    OUT.write_text(json.dumps(puzzles, ensure_ascii=False, separators=(',', ':')))
    print('Bible words checked:', len(BIBLE), '| not in the KJV, dropped:', dropped)
    print('wheels:', len(puzzles), '| answer counts:', collections.Counter(len(p['t']) for p in puzzles))
    for p in puzzles[:12]: print(p['k'], p['t'], '| bonus', len(p['b']), '|', p['v'][0])
