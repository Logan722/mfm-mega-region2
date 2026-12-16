"""More or Less (Play & Grow Studio, Dec 16 2026): tools/bank/gen/data/more.txt -> js/games/more.json

Two number cards from the Bible (or the ministry); the player taps the one that is more (on Challenge, sometimes less).
Every card is checked:
  * its reference exists and the three KJV texts agree on that verse,
  * the KJV words for the number appear, word for word, in that verse in all three texts,
  * those words really spell the number on the card (KJV number words are read by num(), e.g. 'fourscore and five' = 85),
  * the verse shown to the player is the KJV text itself (never retyped),
  * a ministry card points at a bank item (@<id>) that carries the number.
Run: python3 tools/bank/gen/gen_more.py   (exits 1 on any problem)
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import VALL, A, B, C, parse, ref, src, _n
import ministry

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
SRC = os.path.join(os.path.dirname(__file__), 'data', 'more.txt')
OUT = os.path.join(ROOT, 'js', 'games', 'more.json')
AVOID = re.compile(r"\b(eunuchs?|\w*circumcis\w*|whore\w*|harlot\w*|naked\w*|fornicat\w*|adulter\w*|concubine\w*|rape\w*|ravish\w*|lust\w*|bastard\w*|slew|slain|kill\w*)\b", re.I)
NATIVITY = re.compile(r"\b(manger|swaddling|wise men|Bethlehem|Herod|shepherds|Gabriel|Simeon|Elisabeth|Zacharias)\b", re.I)
LEVELS = ('e', 'n', 'c')
MAXLABEL = 62   # two lines on a 320 px phone

ONES = {'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10, 'eleven': 11, 'twelve': 12,
        'thirteen': 13, 'fourteen': 14, 'fifteen': 15, 'sixteen': 16, 'seventeen': 17, 'eighteen': 18, 'nineteen': 19,
        'twenty': 20, 'thirty': 30, 'forty': 40, 'fifty': 50, 'sixty': 60, 'seventy': 70, 'eighty': 80, 'ninety': 90,
        'threescore': 60, 'fourscore': 80, 'sixscore': 120}


def num(words):
    """KJV number words -> int ('an hundred and seven and twenty' = 127); None if a word is not a number word"""
    total = cur = 0
    for w in words.lower().replace(',', ' ').split():
        if w in ('and',): continue
        if w in ('a', 'an'): continue
        if w in ONES: cur += ONES[w]
        elif w == 'hundred': cur = (cur or 1) * 100
        elif w == 'thousand': total += (cur or 1) * 1000; cur = 0
        else: return None
    return total + cur


def has(words, key):
    k = _n(key)
    return any(words[i:i + len(k)] == k for i in range(len(words) - len(k) + 1))


def main():
    out, bad, seen = [], [], set()
    for ln, line in enumerate(open(SRC, encoding='utf-8'), 1):
        line = line.rstrip('\n')
        if not line.strip() or line.startswith('#'): continue
        p = line.split('|')
        if len(p) != 5: bad.append(f'{ln}: {len(p)} fields'); continue
        lv, label, n, r, key = p
        if lv not in LEVELS: bad.append(f'{ln}: level'); continue
        if not n.isdigit() or int(n) < 1: bad.append(f'{ln}: number'); continue
        n = int(n)
        if len(label) > MAXLABEL: bad.append(f'{ln}: label too long ({len(label)}): {label}')
        if label.lower() in seen: bad.append(f'{ln}: label repeated: {label}')
        seen.add(label.lower())
        if NATIVITY.search(label): bad.append(f'{ln}: nativity word in label')
        cid = f'{lv}{len(out) + 1}'
        if r.startswith('@'):
            if lv == 'e': bad.append(f'{ln}: ministry cards are Normal or Challenge')
            q, pb = ministry.check(r, [key], f'{ln}'); bad += pb
            if not q: continue
            if int(re.sub(r'\D', '', key) or 0) != n: bad.append(f'{ln}: "{key}" does not carry the number {n}')
            out.append({'id': cid, 'l': lv, 't': label, 'n': n, 'r': ministry.src(q)['label'], 'v': ministry.show(q), 'u': ministry.src(q)['url'], 'm': 1})
            continue
        try: k = parse(r)
        except Exception: bad.append(f'{ln}: bad reference {r}'); continue
        if k not in VALL: bad.append(f'{ln}: {r} missing or the 3 texts disagree'); continue
        if AVOID.search(VALL[k]) or NATIVITY.search(VALL[k]):
            bad.append(f'{ln}: {r} has a word we do not show: {(AVOID.search(VALL[k]) or NATIVITY.search(VALL[k])).group(0)}')
        for name, T in (('A', A), ('B', B), ('C', C)):
            if not has(_n(T[k]), key): bad.append(f'{ln}: "{key}" not in {r} (text {name}): {VALL[k][:110]}'); break
        if num(' '.join(w for w in key.split() if w.lower() in ONES or w.lower() in ('a','an','and','hundred','thousand'))) != n: bad.append(f'{ln}: "{key}" spells {num(key)}, the card says {n}')
        if len(VALL[k]) > 220: bad.append(f'{ln}: {r} is too long for the answer pop-up on a small phone ({len(VALL[k])})')
        out.append({'id': cid, 'l': lv, 't': label, 'n': n, 'r': ref(k), 'v': VALL[k], 'u': src(k)['url']})
    by = {l: sum(1 for x in out if x['l'] == l) for l in LEVELS}
    for l in LEVELS:
        if by[l] < 16: bad.append(f'level {l}: only {by[l]} cards (16 or more needed for a round of 8 pairs)')
    if not any(x.get('m') for x in out): bad.append('no ministry card')
    if bad:
        print('\n'.join(bad)); print(len(bad), 'problems'); sys.exit(1)
    json.dump(out, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('more:', len(out), 'cards', by, 'ministry', sum(1 for x in out if x.get('m')), '->', os.path.relpath(OUT, ROOT))


if __name__ == '__main__':
    main()
