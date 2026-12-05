#!/usr/bin/env python3
"""Question-wording lint (Dawn, Dec 4 2026): a question must ask about the fact itself, never about a website,
a page, a social account or what a source "says". E.g. NOT "How does mfmamerica.org describe Power Must Change Hands?"
but "What is Power Must Change Hands?". Scripture inside quotes is ignored (KJV wording like "according to" is fine).
Run on every build and by the weekly Play & Grow Studio. Exits 1 on any hit.
Usage: python3 tools/bank/checks/site/wording_lint.py [repo]"""
import json, re, sys, glob, os
ROOT = sys.argv[1] if len(sys.argv) > 1 else os.path.abspath(os.path.join(os.path.dirname(__file__), '../../../..'))
BAD = [
    (r'\b[\w-]+\.(org|com|net|tv)\b', 'names a website'),
    (r'\bwebsite\b|\bweb ?page\b|\bhome ?page\b', 'mentions a website'),
    (r'\bofficial (page|site|account|instagram|facebook|youtube|channel|website|mfm page)\b', 'asks about an official page/account'),
    (r'\b(the|its|their|this) (page|site|article|post|bio|caption)\b', 'asks about a page/post'),
    (r'\baccording to (mfm ?america|mfmamerica|mountainoffire|mfm international|the (page|site|website|article|post|source))', 'source framing ("according to …")'),
    (r'\bstatements? of beliefs?\b', 'asks about a document instead of the belief'),
    (r'\b(instagram|facebook|tiktok|twitter|youtube) (account|handle|page|channel)\b', 'social-media trivia'),
    (r'(^|\s)@[a-z0-9_.]{3,}', 'social-media handle'),
    (r'\b(describes? (itself|himself|herself|him|her|it)|as (it|the page|the site) describes)\b', 'asks how a source describes something'),
    (r'\bhow (does|do) [^?]{0,40}\b(describe|word|phrase|call)\b', 'asks how a source words something'),
]
QUOTE = re.compile(r'[“"][^”"]*[”"]')
def load():
    qs = []
    b = json.load(open(os.path.join(ROOT, 'js/quiz-bank.json')))
    qs += b['questions']
    for f in glob.glob(os.path.join(ROOT, 'js/quiz/*.json')):
        d = json.load(open(f))
        if isinstance(d, dict) and 'questions' in d: d = d['questions']
        if isinstance(d, list): qs += [x for x in d if isinstance(x, dict) and 'q' in x]
    return qs
def check(q):
    out = []
    text = QUOTE.sub(' ', q.get('q', ''))
    ans = ''
    try: ans = q['options'][q['answer']]
    except Exception: pass
    for pat, why in BAD:
        if re.search(pat, text, re.I) or (why.startswith('social') and re.search(pat, ans, re.I)):
            out.append(why)
    return out
if __name__ == '__main__':
    hits = [(q['id'], q.get('pack'), w, q['q']) for q in load() for w in check(q)]
    for h in hits: print('WORDING', *h, sep=' | ')
    print('wording lint:', 'NO ISSUES' if not hits else '%d issue(s)' % len(hits))
    sys.exit(1 if hits else 0)
