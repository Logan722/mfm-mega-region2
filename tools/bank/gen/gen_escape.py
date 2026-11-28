"""Escape Room (Dawn, Nov 28 2026): tools/bank/gen/data/escape.json -> js/games/escape.json

Checks: every lock's verse exists and agrees in the 3 KJV texts; every key phrase is in that verse in all 3;
a word answer is in the verse; the right answer is the first choice and choices are unique; rooms start on Mondays,
one a week, in order. The verse text shown in the game comes from the KJV text itself. Exits 1 on any problem.
"""
import datetime, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import VALL, A, B, C, parse, ref, src, _n
from gen_emoji import has, AVOID
import ministry

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
SRC = os.path.join(os.path.dirname(__file__), 'data', 'escape.json')
OUT = os.path.join(ROOT, 'js', 'games', 'escape.json')


def main():
    d = json.load(open(SRC, encoding='utf-8')); bad = []; prev = None; out = []
    for room in d['rooms']:
        rid = room['id']; wk = datetime.date.fromisoformat(room['week'])
        if wk.weekday() != 0: bad.append(f'{rid}: week {wk} is not a Monday')
        if prev and (wk - prev).days != 7: bad.append(f'{rid}: rooms must be one week apart')
        prev = wk
        if len(room['locks']) != 4: bad.append(f'{rid}: needs 4 locks')
        locks = []
        for i, L in enumerate(room['locks'], 1):
            tag = f'{rid} lock {i}'
            if L.get('src'):   # a ministry lock: the answer must be in its bank item (which carries the source)
                q, pb = ministry.check(L['src'], [L['a'].lower()], tag)
                bad += pb
                if not q: continue
                if L['o'][0].lower() != L['a'].lower(): bad.append(f'{tag}: first choice must be the answer')
                if len(set(x.lower() for x in L['o'])) != len(L['o']) or len(L['o']) < 3: bad.append(f'{tag}: choices')
                v = ministry.show(q)
                locks.append({k2: v2 for k2, v2 in L.items() if k2 != 'src'} | {'ref': ministry.src(q)['label'], 'v': v, 'u': ministry.src(q)['url'], 'm': 1})
                continue
            try: k = parse(L['ref'])
            except Exception: bad.append(f'{tag}: bad reference'); continue
            if k not in VALL: bad.append(f'{tag}: {L["ref"]} missing or the 3 texts disagree'); continue
            if AVOID.search(VALL[k]): bad.append(f'{tag}: a word we do not show children')
            for key in L['key']:
                for name, T in (('A', A), ('B', B), ('C', C)):
                    if not has(_n(T[k]), key): bad.append(f'{tag}: "{key}" not in {L["ref"]} ({name}): {VALL[k][:100]}'); break
            if L['t'] == 'word':
                if not has(_n(VALL[k]), L['a'].lower()): bad.append(f'{tag}: {L["a"]} not in the verse')
                if L['o'][0].upper() != L['a']: bad.append(f'{tag}: first choice must be the answer')
            elif L['t'] == 'num':
                if not L['a'].isdigit() or L['o'][0] != L['a']: bad.append(f'{tag}: number answer / first choice')
            elif L['t'] == 'pick':
                if L['o'][0] != L['a']: bad.append(f'{tag}: first choice must be the answer')
            else: bad.append(f'{tag}: type {L["t"]}')
            if len(set(x.lower() for x in L['o'])) != len(L['o']) or len(L['o']) < 3: bad.append(f'{tag}: choices')
            locks.append(dict(L, ref=ref(k), v=VALL[k], u=src(k)['url'], key=None))
        for L in locks: L.pop('key', None)
        out.append(dict(room, locks=locks))
    if bad:
        print('\n'.join(bad)); print(len(bad), 'problems'); sys.exit(1)
    json.dump({'rooms': out}, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('escape:', len(out), 'rooms,', out[0]['week'], 'to', out[-1]['week'], '->', os.path.relpath(OUT, ROOT))


if __name__ == '__main__':
    main()
