"""Mini Crossword (Dawn, Nov 28 2026): tools/bank/gen/data/cross.txt -> js/games/cross.json

1. Checks every clue: the answer word is in its verse in all 3 KJV texts (and the 3 texts agree on that verse).
2. Builds small crosswords per level from the checked words (fixed seed, so the same build gives the same puzzles):
     Kids 4 words in 5x5, Easy 5 words in 6x6, Normal 6 words in 7x7, Challenge 7 words in 7x7.
   Words only cross where letters match; no two words touch side by side; every word crosses another.
3. Checks every built grid again (each across/down run of 2+ letters is exactly one of the puzzle's answers).
Exits 1 on any problem.
"""
import json, os, random, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import VALL, A, B, C, parse, ref, src, _n
from gen_emoji import AVOID
import ministry
MSRC = os.path.join(os.path.dirname(__file__), 'data', 'cross_ministry.txt')

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
SRC = os.path.join(os.path.dirname(__file__), 'data', 'cross.txt')
OUT = os.path.join(ROOT, 'js', 'games', 'cross.json')
SPEC = {'k': (5, 4, 5), 'e': (6, 5, 6), 'n': (7, 6, 7), 'c': (7, 7, 7)}   # size, words, longest word
POOL = {'k': 'k', 'e': 'k', 'n': 'kn', 'c': 'knc'}
COUNT = 120   # puzzles per level (one a day)


def load_words():
    words, bad, seen = [], [], set()
    for ln, line in enumerate(open(SRC, encoding='utf-8'), 1):
        line = line.rstrip('\n')
        if not line.strip() or line.startswith('#'):
            continue
        p = line.split('|')
        if len(p) != 5 or p[4] not in 'knc':
            bad.append(f'{ln}: bad line'); continue
        ans, ce, ch, r, lv = p
        if not re.fullmatch(r'[A-Z]{3,7}', ans):
            bad.append(f'{ln}: answer must be 3-7 capital letters: {ans}'); continue
        if ans in seen:
            bad.append(f'{ln}: answer repeated: {ans}')
        seen.add(ans)
        try:
            k = parse(r)
        except Exception:
            bad.append(f'{ln}: bad reference {r}'); continue
        if k not in VALL:
            bad.append(f'{ln}: {r} missing or the 3 texts disagree'); continue
        if AVOID.search(VALL[k]):
            bad.append(f'{ln}: {r} has a word we do not show children')
        for name, T in (('A', A), ('B', B), ('C', C)):
            if _n(ans)[0] not in _n(T[k]):
                bad.append(f'{ln}: {ans} not in {r} ({name}): {VALL[k][:90]}'); break
        for c in (ce, ch):
            if ans.lower() in re.findall(r'[a-z]+', c.lower()):
                bad.append(f'{ln}: the clue gives the answer away: {c}')
        words.append({'a': ans, 'ce': ce, 'ch': ch, 'r': ref(k), 'v': VALL[k], 'u': src(k)['url'], 'l': lv})
    return words, bad


def build(pool, size, nwords, maxlen, rng, must=None):
    pool = [w for w in pool if len(w['a']) <= maxlen]
    longs = [w for w in pool if len(w['a']) >= min(5, maxlen)]
    if not longs or len(pool) < 12: return None
    first = must or rng.choice(longs)   # a ministry word goes in first, so every Normal/Challenge puzzle has one
    grid = {}
    dirs = {}   # cell -> directions of the words through it
    placed = []

    def cell(r, c): return grid.get((r, c))

    def fits(word, r, c, dr, dc):
        cross = new = 0
        for i, ch in enumerate(word):
            y, x = r + dr * i, c + dc * i
            g = cell(y, x)
            if g:
                if g != ch or (dr, dc) in dirs.get((y, x), ()): return None   # cross only at right angles
                cross += 1
            else:
                new += 1
                if cell(y + dc, x + dr) or cell(y - dc, x - dr): return None   # side neighbours of a new letter
        if cell(r - dr, c - dc) or cell(r + dr * len(word), c + dc * len(word)): return None   # before / after
        if placed and not cross: return None
        if not new: return None
        ys = [p[0] for p in grid] + [r, r + dr * (len(word) - 1)]
        xs = [p[1] for p in grid] + [c, c + dc * (len(word) - 1)]
        if max(ys) - min(ys) + 1 > size or max(xs) - min(xs) + 1 > size: return None
        return cross

    def put(w, r, c, dr, dc):
        for i, ch in enumerate(w['a']):
            grid[(r + dr * i, c + dc * i)] = ch
            dirs.setdefault((r + dr * i, c + dc * i), set()).add((dr, dc))
        placed.append((w, r, c, dr, dc))

    put(first, 0, 0, 0, 1)
    tries = 0
    cands = [w for w in pool if w is not first]
    rng.shuffle(cands)
    while len(placed) < nwords and tries < 400:
        tries += 1
        w = cands[tries % len(cands)]
        if any(p[0] is w for p in placed): continue
        best = []
        for (gy, gx), g in list(grid.items()):
            for i, ch in enumerate(w['a']):
                if ch != g: continue
                for dr, dc in ((0, 1), (1, 0)):
                    r, c = gy - dr * i, gx - dc * i
                    f = fits(w['a'], r, c, dr, dc)
                    if f: best.append((f, rng.random(), r, c, dr, dc))
        if best:
            best.sort(reverse=True)
            _, _, r, c, dr, dc = best[0]
            put(w, r, c, dr, dc)
    if len(placed) < nwords:
        return None
    # normalise to (0, 0)
    y0 = min(p[0] for p in grid); x0 = min(p[1] for p in grid)
    H = max(p[0] for p in grid) - y0 + 1; W = max(p[1] for p in grid) - x0 + 1
    rows = [''.join(grid.get((y + y0, x + x0), '.') for x in range(W)) for y in range(H)]
    ents = [(w, r - y0, c - x0, 'a' if dc else 'd') for (w, r, c, dr, dc) in placed]
    # numbering in reading order
    starts = sorted({(r, c) for (_, r, c, _) in ents})
    num = {s: i + 1 for i, s in enumerate(starts)}
    out = [{'n': num[(r, c)], 'd': d, 'r': r, 'c': c, 'a': w['a'], 'id': w['a']} for (w, r, c, d) in ents]
    out.sort(key=lambda e: (e['d'], e['n']))
    return {'w': W, 'h': H, 'g': rows, 'e': out}


def check_grid(p):
    """every run of 2+ letters across and down must be exactly one answer"""
    rows = p['g']; H, W = len(rows), len(rows[0])
    want = {(e['d'], e['r'], e['c']): e['a'] for e in p['e']}
    got = {}
    for y in range(H):
        for m in re.finditer(r'[A-Z]{2,}', rows[y]): got[('a', y, m.start())] = m.group(0)
    for x in range(W):
        col = ''.join(rows[y][x] for y in range(H))
        for m in re.finditer(r'[A-Z]{2,}', col): got[('d', m.start(), x)] = m.group(0)
    return want == got


def load_ministry(bible):
    out, bad = [], []
    for ln, line in enumerate(open(MSRC, encoding='utf-8'), 1):
        line = line.rstrip('\n')
        if not line.strip() or line.startswith('#'): continue
        a, clue, r = line.split('|')
        if not re.fullmatch(r'[A-Z]{3,7}', a): bad.append(f'ministry {ln}: {a}'); continue
        if a in bible: bad.append(f'ministry {ln}: {a} is also a Bible answer')
        q, pb = ministry.check(r, [a.lower()], f'ministry {ln}')
        bad += pb
        if not q: continue
        if a.lower() in re.findall(r'[a-z]+', clue.lower()): bad.append(f'ministry {ln}: the clue gives the answer away')
        t = ministry.show(q)
        out.append({'a': a, 'ce': clue, 'ch': clue, 'r': ministry.src(q)['label'], 'v': t, 'u': ministry.src(q)['url'], 'l': 'n', 'm': 1})
    return out, bad


def main():
    words, bad = load_words()
    mwords, mbad = load_ministry({w['a'] for w in words})
    bad += mbad
    if bad:
        print('\n'.join(bad)); print(len(bad), 'problems'); sys.exit(1)
    by = {w['a']: w for w in words}
    out = {'clues': {}, 'p': {}}
    MW = {w['a'] for w in mwords}
    globals()['MW'] = MW
    for lv, (size, nw, ml) in SPEC.items():
        pool = [w for w in words if w['l'] in POOL[lv]]
        rng = random.Random('mfm-cross-' + lv)
        puzzles, keys, use = [], set(), {}
        guard = 0
        while len(puzzles) < COUNT and guard < 20000:
            guard += 1
            # spread the words: leave out the most used ones now and then
            busy = {a for a, n in use.items() if n >= 2 + len(puzzles) * nw // max(1, len(pool))}
            free = [w for w in pool if w['a'] not in busy]
            must = None
            if lv in 'nc':   # one ministry clue in every Normal and Challenge puzzle, spread evenly
                fit = [w for w in mwords if len(w['a']) <= ml]
                low = min(use.get(w['a'], 0) for w in fit)
                must = rng.choice([w for w in fit if use.get(w['a'], 0) == low])
            p = build(free if len(free) >= 25 else pool, size, nw, ml, rng, must)
            if not p: continue
            if must and sum(1 for e in p['e'] if e['a'] in MW) != 1: continue
            key = tuple(sorted(e['a'] for e in p['e']))
            if key in keys: continue
            if not check_grid(p):
                print('grid check failed', key); sys.exit(1)
            keys.add(key); puzzles.append(p)
            for e in p['e']: use[e['a']] = use.get(e['a'], 0) + 1
        if len(puzzles) < 60:
            print(f'level {lv}: only {len(puzzles)} puzzles (need 60)'); sys.exit(1)
        out['p'][lv] = puzzles
        print(f'cross {lv}: {len(puzzles)} puzzles from {len(pool)} words; {len(use)} words used; most used {max(use.values())}x')
    for w in words:
        out['clues'][w['a']] = [w['ce'], w['ch'], w['r'], w['v'], w['u']]
    for w in mwords:
        out['clues'][w['a']] = [w['ce'], w['ch'], w['r'], w['v'], w['u'], 'm']   # 'm' = ministry: the source is not the KJV
    json.dump(out, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('->', os.path.relpath(OUT, ROOT), os.path.getsize(OUT) // 1024, 'KB')


if __name__ == '__main__':
    main()
