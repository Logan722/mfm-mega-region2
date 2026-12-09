"""No Christmas or nativity content in any game or quiz (Dawn, Dec 7 2026, firm).
The one exception is the Christmas story in Bible Stories, which lives outside js/games and js/quiz.
Runs at the start of every tools/build_site.py, so a regenerated bank can never bring these items back.
An item is dropped when its reference is in the birth narratives (Luke 1:26-38 except 1:37, Luke 2:1-38,
Matthew 1:18-25, Matthew 2) or its text is about the birth itself."""
import glob, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
REF = re.compile(r'\b(?:Luke\s+1:(?:2[6-9]|3[0-68])|Luke\s+2:(?:[1-9]|[12]\d|3[0-8])\b|Matthew\s+1:(?:1[89]|2[0-5])|Matthew\s+2:\d)')
REF_URL = re.compile(r'search=(?:Luke%201%3A(?:2[6-9]|3[0-68])|Luke%202%3A(?:[1-9]|[12]\d|3[0-8])(?!\d)|Matthew%201%3A(?:1[89]|2[0-5])|Matthew%202%3A)')
TXT = re.compile(r'Jesus (?:was |is )?born|baby Jesus|\bmanger\b|swaddling|wise men (?:follow|bring|came|gave)|gifts? of the wise men|Christmas|nativity', re.I)


def bad(x):
    s = json.dumps(x, ensure_ascii=False)
    return bool(REF.search(s) or REF_URL.search(s) or TXT.search(s))


def leaf(x):
    return len(json.dumps(x, ensure_ascii=False)) < 1500


def clean(x, log):
    if isinstance(x, list):
        keep = []
        for v in x:
            if isinstance(v, (dict, list)) and leaf(v) and bad(v): log.append(json.dumps(v, ensure_ascii=False)[:90]); continue
            if isinstance(v, str) and TXT.search(v): log.append(v[:90]); continue
            clean(v, log); keep.append(v)
        x[:] = keep
    elif isinstance(x, dict):
        for k in list(x.keys()):
            v = x[k]
            if isinstance(v, (dict, list)) and leaf(v) and bad(v) and not isinstance(v, list) or (isinstance(v, list) and v and all(isinstance(i, str) for i in v) and len(v) <= 8 and bad(v)):
                log.append(k + ': ' + json.dumps(v, ensure_ascii=False)[:80]); del x[k]; continue
            clean(v, log)


def main():
    total = 0
    for f in sorted(glob.glob(os.path.join(ROOT, 'js/games/*.json')) + glob.glob(os.path.join(ROOT, 'js/quiz/*.json'))):
        raw = open(f, encoding='utf-8').read(); d = json.loads(raw); log = []
        if os.path.basename(f) == 'cross.json':   # grids use these words: never delete a clue, only say which to rewrite
            hits = [k for k, v in d.get('clues', {}).items() if bad(v)]
            if hits: print('strip_nativity: WARNING rewrite these crossword clues by hand:', ', '.join(hits))
            continue
        clean(d, log)
        if log:
            total += len(log)
            compact = '\n' not in raw.strip()
            out = json.dumps(d, ensure_ascii=False, separators=(',', ':')) if compact else json.dumps(d, ensure_ascii=False, indent=1)
            open(f, 'w', encoding='utf-8').write(out)
            print('strip_nativity:', os.path.relpath(f, ROOT), len(log), 'removed')
            if '-v' in sys.argv:
                for l in log: print('   ', l)
    return total


if __name__ == '__main__':
    main()
