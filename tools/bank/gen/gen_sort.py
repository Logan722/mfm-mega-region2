"""Sort It (Play & Grow Studio, Dec 30 2026): tools/bank/gen/data/sort.txt -> js/games/sort.json

A card appears and the player taps the group it belongs to (two groups a set), then reads the verse.
Every card is checked:
  * its reference exists and the three KJV texts agree on that verse,
  * the KJV words named for it appear, word for word, in that verse in all three texts,
  * the verse shown to the player is the KJV text itself (never retyped); a long verse shows the named words only,
  * a card that shows KJV words (~) shows exactly the words that were checked,
  * a ministry card points at a bank item (@<id>) that cites the same verse and carries the words named.
Run: python3 tools/bank/gen/gen_sort.py   (exits 1 on any problem)
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import VALL, A, B, C, parse, ref, src, _n
import ministry

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
SRC = os.path.join(os.path.dirname(__file__), 'data', 'sort.txt')
OUT = os.path.join(ROOT, 'js', 'games', 'sort.json')
AVOID = re.compile(r"\b(eunuchs?|\w*circumcis\w*|whore\w*|harlot\w*|naked\w*|fornicat\w*|adulter\w*|concubine\w*|rape\w*|ravish\w*|lust\w*|bastard\w*|slew|slain|kill\w*)\b", re.I)
NATIVITY = re.compile(r"\b(manger|swaddling|wise men|Bethlehem|Herod|shepherds|Gabriel|Simeon|Elisabeth|Zacharias)\b", re.I)
LEVELS = ('e', 'n', 'c')
MAXCARD = 60     # the card on a 320 px phone
MAXQUOTE = 80    # a card that shows KJV words
MAXVERSE = 220   # the answer pop-up on a small phone
MAXLABEL = 20    # a group button
MAXLINE = 130    # the note or ministry line


def has(words, key):
    k = _n(key)
    return bool(k) and any(words[i:i + len(k)] == k for i in range(len(words) - len(k) + 1))


def main():
    sets, bad, cur = [], [], None
    for ln, line in enumerate(open(SRC, encoding='utf-8'), 1):
        line = line.rstrip('\n')
        if not line.strip() or line.startswith('#'): continue
        if line.startswith('='):
            p = line[1:].split('|')
            if len(p) not in (5, 6) or p[1] not in LEVELS: bad.append(f'{ln}: set line must be =id|level|question|group A|group B|optional note'); cur = None; continue
            for lab in p[3:5]:
                if len(lab) > MAXLABEL: bad.append(f'{ln}: group name too long ({len(lab)}): {lab}')
            cur = {'id': p[0], 'l': p[1], 'q': p[2], 'a': [p[3], p[4]], 'cards': []}
            if len(p) == 6:
                if len(p[5]) > MAXLINE: bad.append(f'{ln}: note too long ({len(p[5])})')
                cur['x'] = p[5]
            if any(s['id'] == cur['id'] for s in sets): bad.append(f'{ln}: set id repeated')
            sets.append(cur); continue
        if cur is None: bad.append(f'{ln}: card before any set'); continue
        p = line.split('|')
        if len(p) not in (4, 5) or p[0] not in ('A', 'B'): bad.append(f'{ln}: card line must be A or B|text|reference|KJV words|optional ministry link'); continue
        side, text, r, key = p[:4]
        quote = text == '~'
        if quote: text = key
        if len(text) > (MAXQUOTE if quote else MAXCARD): bad.append(f'{ln}: card too long ({len(text)}): {text}')
        if any(c['t'].lower() == text.lower() for c in cur['cards']): bad.append(f'{ln}: card repeated in its set: {text}')
        try: k = parse(r)
        except Exception: bad.append(f'{ln}: bad reference {r}'); continue
        if k not in VALL: bad.append(f'{ln}: {r} missing or the 3 texts disagree'); continue
        for t in (VALL[k], text):
            m = AVOID.search(t) or NATIVITY.search(t)
            if m: bad.append(f'{ln}: {r} has a word we do not show: {m.group(0)}'); break
        ok = True
        for name, T in (('A', A), ('B', B), ('C', C)):
            if not has(_n(T[k]), key): bad.append(f'{ln}: words not in {r} (text {name}): "{key}" / {VALL[k][:160]}'); ok = False; break
        if not ok: continue
        card = {'t': text, 'k': 0 if side == 'A' else 1, 'r': ref(k), 'u': src(k)['url'], 'w': key, 'v': VALL[k] if len(VALL[k]) <= MAXVERSE else ''}
        if quote: card['qt'] = 1
        if len(p) == 5:
            if cur['l'] == 'e': bad.append(f'{ln}: ministry cards are Normal or Challenge')
            if not quote: bad.append(f'{ln}: a ministry card shows the KJV words (~)')
            mp = p[4].split('~')
            if len(mp) != 3 or not mp[0].startswith('@'): bad.append(f'{ln}: ministry link must be @id~words~line'); continue
            q, pb = ministry.check(mp[0], [mp[1], ref(k)], f'{ln}'); bad += pb
            if not q: continue
            if mp[1].lower() not in mp[2].lower(): bad.append(f'{ln}: the ministry line must use the words checked in the bank item')
            if len(mp[2]) > MAXLINE: bad.append(f'{ln}: ministry line too long ({len(mp[2])})')
            card['m'] = 1; card['mn'] = mp[2]; card['b'] = mp[0][1:]
        cur['cards'].append(card)
    for s in sets:
        n = [sum(1 for c in s['cards'] if c['k'] == i and not c.get('m')) for i in (0, 1)]
        if min(n) < 7: bad.append(f"set {s['id']}: each group needs 7 or more cards (has {n})")
    for l in LEVELS:
        if sum(1 for s in sets if s['l'] == l) < 3: bad.append(f'level {l}: 3 or more sets needed')
    mins = [c for s in sets for c in s['cards'] if c.get('m')]
    if len(mins) < 4: bad.append('4 or more ministry cards needed')
    if any(c.get('m') for s in sets if s['id'] != 'verse' for c in s['cards']): bad.append('ministry cards belong to the set "verse" (its groups are used for the bonus card)')
    if bad:
        print('\n'.join(bad)); print(len(bad), 'problems'); sys.exit(1)
    json.dump({'sets': sets}, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('sort:', len(sets), 'sets', {l: sum(1 for s in sets if s['l'] == l) for l in LEVELS}, 'cards', sum(len(s['cards']) for s in sets), 'ministry', len(mins),
          'verse shown in full', sum(1 for s in sets for c in s['cards'] if c['v']), '->', os.path.relpath(OUT, ROOT))


if __name__ == '__main__':
    main()
