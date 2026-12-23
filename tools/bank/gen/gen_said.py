"""Who Said It? (Play & Grow Studio, Dec 23 2026): tools/bank/gen/data/said.txt -> js/games/said.json

A line from the KJV appears; the player taps who said it (2, 3 or 4 choices by level), then reads the verse.
Every card is checked:
  * its reference exists and the three KJV texts agree on that verse,
  * the quoted words appear, word for word, in that verse in all three texts,
  * the verse shown to the player is the KJV text itself (never retyped); a long verse shows the quoted words only,
  * the speaker's name is not in the quote, and the three other choices are different people,
  * a ministry card points at a bank item (@<id>) that cites the same verse and carries the words named.
Run: python3 tools/bank/gen/gen_said.py   (exits 1 on any problem)
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import VALL, A, B, C, parse, ref, src, _n
import ministry

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
SRC = os.path.join(os.path.dirname(__file__), 'data', 'said.txt')
OUT = os.path.join(ROOT, 'js', 'games', 'said.json')
AVOID = re.compile(r"\b(eunuchs?|\w*circumcis\w*|whore\w*|harlot\w*|naked\w*|fornicat\w*|adulter\w*|concubine\w*|rape\w*|ravish\w*|lust\w*|bastard\w*|slew|slain|kill\w*)\b", re.I)
NATIVITY = re.compile(r"\b(manger|swaddling|wise men|Bethlehem|Herod|shepherds|Gabriel|Simeon|Elisabeth|Zacharias)\b", re.I)
LEVELS = ('e', 'n', 'c')
MAXQUOTE = 110   # the quote card on a 320 px phone
MAXVERSE = 220   # the answer pop-up on a small phone
MAXNAME = 32     # a choice button
MAXLINE = 130    # the line that teaches


def has(words, key):
    k = _n(key)
    return any(words[i:i + len(k)] == k for i in range(len(words) - len(k) + 1))


def main():
    out, bad, seen = [], [], set()
    for ln, line in enumerate(open(SRC, encoding='utf-8'), 1):
        line = line.rstrip('\n')
        if not line.strip() or line.startswith('#'): continue
        p = line.split('|')
        if len(p) not in (6, 7): bad.append(f'{ln}: {len(p)} fields'); continue
        lv, who, quote, r, teach, others = p[:6]
        if lv not in LEVELS: bad.append(f'{ln}: level'); continue
        others = [o.strip() for o in others.split(';') if o.strip()]
        if len(others) != 3 or len(set(o.lower() for o in others + [who])) != 4: bad.append(f'{ln}: needs three different other people')
        for name in others + [who]:
            if len(name) > MAXNAME: bad.append(f'{ln}: name too long ({len(name)}): {name}')
        first = _n(who.replace('The ', '').replace('King ', ''))
        if first and first[0] in _n(quote): bad.append(f'{ln}: the speaker\'s name is in the quote')
        if len(quote) > MAXQUOTE: bad.append(f'{ln}: quote too long ({len(quote)})')
        if len(teach) > MAXLINE: bad.append(f'{ln}: teaching line too long ({len(teach)})')
        if not teach.endswith(('.', '”', '!')): bad.append(f'{ln}: teaching line must be a full sentence')
        if quote.lower() in seen: bad.append(f'{ln}: quote repeated')
        seen.add(quote.lower())
        try: k = parse(r)
        except Exception: bad.append(f'{ln}: bad reference {r}'); continue
        if k not in VALL: bad.append(f'{ln}: {r} missing or the 3 texts disagree'); continue
        for t in (VALL[k], quote, teach):
            m = AVOID.search(t) or NATIVITY.search(t)
            if m: bad.append(f'{ln}: {r} has a word we do not show: {m.group(0)}'); break
        ok = True
        for name, T in (('A', A), ('B', B), ('C', C)):
            if not has(_n(T[k]), quote): bad.append(f'{ln}: quote not in {r} (text {name}): {VALL[k][:140]}'); ok = False; break
        if not ok: continue
        card = {'id': f'{lv}{len(out) + 1}', 'l': lv, 'w': who, 'q': quote, 'o': others, 'r': ref(k), 'x': teach, 'u': src(k)['url']}
        card['v'] = VALL[k] if len(VALL[k]) <= MAXVERSE else ''
        if len(p) == 7:
            if lv == 'e': bad.append(f'{ln}: ministry cards are Normal or Challenge')
            mp = p[6].split('~')
            if len(mp) != 3 or not mp[0].startswith('@'): bad.append(f'{ln}: ministry link must be @id~words~line'); continue
            q, pb = ministry.check(mp[0], [mp[1], ref(k)], f'{ln}'); bad += pb
            if not q: continue
            if mp[1].lower() not in mp[2].lower(): bad.append(f'{ln}: the ministry line must use the words checked in the bank item')
            if len(mp[2]) > MAXLINE: bad.append(f'{ln}: ministry line too long ({len(mp[2])})')
            card['m'] = 1; card['mn'] = mp[2]; card['b'] = mp[0][1:]
        out.append(card)
    by = {l: sum(1 for x in out if x['l'] == l) for l in LEVELS}
    for l in LEVELS:
        if by[l] < 16: bad.append(f'level {l}: only {by[l]} cards (16 or more needed for rounds of 8)')
    for l in ('n', 'c'):
        if not any(x.get('m') and x['l'] == l for x in out): bad.append(f'level {l}: no ministry card')
    if bad:
        print('\n'.join(bad)); print(len(bad), 'problems'); sys.exit(1)
    json.dump(out, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('said:', len(out), 'cards', by, 'ministry', sum(1 for x in out if x.get('m')), 'verse shown in full', sum(1 for x in out if x['v']), '->', os.path.relpath(OUT, ROOT))


if __name__ == '__main__':
    main()
