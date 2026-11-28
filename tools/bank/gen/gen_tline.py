"""Timeline (Dawn, Nov 28 2026): tools/bank/gen/data/tline.txt -> js/games/tline.json

Checks: every verse exists and agrees in the 3 KJV texts, every key phrase is in that verse in all 3,
each set is in scripture order (book, chapter, verse strictly rising), and each set has enough cards for every level
it is used at (Kids 4, Easy 5, Normal 6, Challenge 7). Exits 1 on any problem.
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import VALL, A, B, C, parse, ref, src, _n
from gen_emoji import has, NEW, NEWZWJ, AVOID
import ministry

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
SRC = os.path.join(os.path.dirname(__file__), 'data', 'tline.txt')
OUT = os.path.join(ROOT, 'js', 'games', 'tline.json')
RANK = {'k': 0, 'e': 1, 'n': 2, 'c': 3}
NEED = {'k': 4, 'e': 5, 'n': 6, 'c': 7}


def main():
    sets, bad, cur = [], [], None
    for ln, line in enumerate(open(SRC, encoding='utf-8'), 1):
        line = line.rstrip('\n')
        if not line.strip() or line.startswith('#'):
            continue
        if line.startswith('@'):
            sid, title, lvs = line[1:].split('|')
            cur = {'id': sid, 't': title, 'lv': lvs, 'ev': [], '_k': []}; sets.append(cur); continue
        p = line.split('|')
        if len(p) != 5 or p[4] not in RANK:
            bad.append(f'{ln}: bad line'); continue
        emo, text, r, keys, lv = p
        if any(ord(ch) in NEW for ch in emo) or any(z in emo for z in NEWZWJ):
            bad.append(f'{ln}: emoji too new: {emo}')
        if r.startswith('@'):   # a ministry event: bank item + date; the date and key words must be in the item
            rid, iso, shown = r.split(';')
            q, pb = ministry.check(rid, [shown] + [k for k in keys.split(';') if k], f'{ln}')
            bad += pb
            if not q: continue
            if cur['_k'] and iso <= cur['_k'][-1]: bad.append(f'{ln}: {iso} is not after {cur["_k"][-1]} (set {cur["id"]})')
            cur['_k'].append(iso)
            cur['ev'].append({'e': emo, 't': text, 'r': shown, 'v': ministry.show(q), 'u': ministry.src(q)['url'], 's': ministry.src(q)['label'], 'l': lv, 'm': 1})
            continue
        try:
            k = parse(r)
        except Exception:
            bad.append(f'{ln}: bad reference {r}'); continue
        if k not in VALL:
            bad.append(f'{ln}: {r} missing or the 3 texts disagree'); continue
        if AVOID.search(VALL[k]):
            bad.append(f'{ln}: {r} has a word we do not show children: {AVOID.search(VALL[k]).group(0)}')
        for key in keys.split(';'):
            for name, T in (('A', A), ('B', B), ('C', C)):
                if not has(_n(T[k]), key):
                    bad.append(f'{ln}: "{key}" not in {r} ({name}): {VALL[k][:90]}'); break
        if cur['_k'] and k <= cur['_k'][-1]:
            bad.append(f'{ln}: {r} is not after {ref(cur["_k"][-1])} (set {cur["id"]} must be in scripture order)')
        cur['_k'].append(k)
        cur['ev'].append({'e': emo, 't': text, 'r': ref(k), 'v': VALL[k], 'u': src(k)['url'], 'l': lv})
    ids = set()
    for s in sets:
        if s['id'] in ids: bad.append('set repeated: ' + s['id'])
        ids.add(s['id'])
        for lv in s['lv']:
            n = sum(1 for e in s['ev'] if RANK[e['l']] <= RANK[lv])
            if n < NEED[lv]:
                bad.append(f'set {s["id"]}: only {n} cards for level {lv} (needs {NEED[lv]})')
        del s['_k']
    if bad:
        print('\n'.join(bad)); print(len(bad), 'problems'); sys.exit(1)
    json.dump({'sets': sets}, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('tline:', len(sets), 'sets,', sum(len(s['ev']) for s in sets), 'cards ->', os.path.relpath(OUT, ROOT),
          {lv: sum(1 for s in sets if lv in s['lv']) for lv in 'kenc'})


if __name__ == '__main__':
    main()
