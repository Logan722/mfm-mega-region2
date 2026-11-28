"""Emoji Bible (Dawn, Nov 28 2026): tools/bank/gen/data/emoji.txt -> js/games/emoji.json

Every puzzle is checked against the three KJV texts:
  * its reference must exist and the three texts must agree on that verse,
  * every key phrase must appear, word for word, in that verse in all three texts,
  * the verse shown to the player is the KJV text itself (never retyped).
Emojis must render on older phones (Unicode 13 or earlier) and follow the drawing rules (God is never drawn).
Run: python3 tools/bank/gen/gen_emoji.py   (exits 1 on any problem)
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import VALL, A, B, C, parse, ref, src, _n
import ministry

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
SRC = os.path.join(os.path.dirname(__file__), 'data', 'emoji.txt')
OUT = os.path.join(ROOT, 'js', 'games', 'emoji.json')

# Unicode 14/15 emojis that many phones still show as boxes
NEW = set(range(0x1FAC3, 0x1FAD0)) | set(range(0x1FAD7, 0x1FB00)) | set(range(0x1FA7B, 0x1FA80)) | set(range(0x1FAA9, 0x1FAB0)) | set(range(0x1FAB7, 0x1FAC0)) | {0x1FAE0, 0x1F6DD, 0x1F6DE, 0x1F6DF, 0x1F7F0, 0x1F979, 0x1F9CC, 0x1F6D7}
NEWZWJ = ['\U0001F426‍⬛', '\U0001F426‍\U0001F525']
# hand-picked verses skip the broad auto-filter (it flags e.g. 'went in unto Pharaoh'), but never show these words to children
AVOID = __import__('re').compile(r"\b(eunuchs?|\w*circumcis\w*|whore\w*|harlot\w*|naked\w*|fornicat\w*|adulter\w*|concubine\w*|rape\w*|ravish\w*|lust\w*|bastard\w*)\b", __import__('re').I)
LEVELS = {'k': 'Kids', 'e': 'Easy', 'n': 'Normal', 'c': 'Challenge'}


def has(words, key):
    k = _n(key)
    return any(words[i:i + len(k)] == k for i in range(len(words) - len(k) + 1))


def main():
    out, bad, seen_a, seen_id = [], [], set(), set()
    for ln, line in enumerate(open(SRC, encoding='utf-8'), 1):
        line = line.rstrip('\n')
        if not line.strip() or line.startswith('#'):
            continue
        p = line.split('|')
        if len(p) not in (7, 8):
            bad.append(f'{ln}: {len(p)} fields'); continue
        lv, kind, grp, emo, ans, r, keys = p[:7]
        note = p[7] if len(p) > 7 else ''
        if lv not in LEVELS or kind not in 'SVPB':
            bad.append(f'{ln}: level/kind'); continue
        if ans.lower() in seen_a:
            bad.append(f'{ln}: answer repeated: {ans}')
        seen_a.add(ans.lower())
        if any(ord(ch) in NEW for ch in emo) or any(z in emo for z in NEWZWJ):
            bad.append(f'{ln}: emoji too new for older phones: {emo}')
        if r.startswith('@'):   # a ministry book: the title must be in its bank item (which carries the source)
            q, pb = ministry.check(r, [ans] + [k for k in keys.split(';') if k], f'{ln}')
            bad += pb
            if not q: continue
            title, author = ministry.book_of(q)
            if q['pack'] == 'go-books' and not title: title, author = ans, 'Dr. D.K. Olukoya'
            if kind != 'B' or lv == 'k': bad.append(f'{ln}: a ministry book is kind B and never Kids level')
            pid = lv + '-' + grp
            out.append({'id': pid, 'l': lv, 'k': 'B', 'g': grp, 'e': emo, 'a': ans, 'r': ministry.src(q)['label'], 'v': f'“{ans}” is a book by {author}.', 'x': note, 'u': ministry.src(q)['url'], 'm': 1})
            seen_id.add(pid); continue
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
                    bad.append(f'{ln}: "{key}" not in {r} (text {name}): {VALL[k][:90]}'); break
        pid = lv + '-' + grp
        n = 2
        while pid in seen_id:
            pid = f'{lv}-{grp}{n}'; n += 1
        seen_id.add(pid)
        out.append({'id': pid, 'l': lv, 'k': kind, 'g': grp, 'e': emo, 'a': ans, 'r': ref(k), 'v': VALL[k], 'x': note, 'u': src(k)['url']})
    if bad:
        print('\n'.join(bad)); print(len(bad), 'problems'); sys.exit(1)
    json.dump(out, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    by = {l: sum(1 for x in out if x['l'] == l) for l in LEVELS}
    print('emoji:', len(out), 'puzzles', by, '->', os.path.relpath(OUT, ROOT))


if __name__ == '__main__':
    main()
