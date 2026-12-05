#!/usr/bin/env python3
"""Explanations that teach (Dawn, Dec 4 2026: the answer pop-up "explains it").
An explanation that is only a reference ("Matthew 4:2.") becomes the verse itself in KJV words:
  “And when he had fasted forty days and forty nights, he was afterward an hungred.” (Matthew 4:2)
Only when all three KJV texts agree (common.V, which also drops unsuitable verses) and the verse is not
already printed in the question (then the reference alone is enough, the verse is on screen).
Ids, questions and answers are untouched. Safe to re-run. Writes js/quiz-bank.json and js/quiz/*.json in place
(same compact format), and updates the lazy-pack version hashes in the bank."""
import json, re, os, glob, hashlib, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import V, parse, norm
R = os.environ.get('MFM_REPO') or os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..'))
REF = re.compile(r"^\s*((?:\d\s)?[A-Z][a-z]+(?: of [A-Z][a-z]+| [A-Z][a-z]+)*)\s(\d+):(\d+)\.?\s*(?:\(KJV\))?\.?\s*$")
def teach(q):
    e = q.get('explain', ''); m = REF.match(e)
    if not m: return False
    ref = '%s %s:%s' % (m.group(1), m.group(2), m.group(3))
    try: k = parse(ref)
    except Exception: return False
    t = V.get(k)
    if not t: return False
    vw, qw = norm(t), set(norm(q.get('q', '')))
    if vw and sum(1 for w in vw if w in qw) / len(vw) >= 0.6:   # the verse is already in the question
        return False
    if len(t) > 260: return False                                  # keep the pop-up short
    q['explain'] = '“' + t.rstrip() + '” (' + ref + ')'
    return True
def dump(o): return json.dumps(o, ensure_ascii=False, separators=(',', ':'))
n = 0
bank_p = os.path.join(R, 'js/quiz-bank.json'); bank = json.load(open(bank_p))
for q in bank['questions']: n += teach(q)
for f in sorted(glob.glob(os.path.join(R, 'js/quiz/*.json'))):
    raw = open(f).read(); d = json.loads(raw)
    items = d['questions'] if isinstance(d, dict) and 'questions' in d else d
    if not isinstance(items, list): continue
    c = sum(teach(q) for q in items if isinstance(q, dict) and 'q' in q)
    if c:
        out = dump(d) if raw.lstrip()[:1] and '\n' not in raw.strip() else json.dumps(d, ensure_ascii=False, indent=1)
        open(f, 'w').write(out); n += c
        name = os.path.basename(f)[:-5]
        if name in bank.get('lazy', {}): bank['lazy'][name] = hashlib.sha1(out.encode()).hexdigest()[:8]
open(bank_p, 'w').write(dump(bank))
print('explanations now teaching with the verse:', n)
