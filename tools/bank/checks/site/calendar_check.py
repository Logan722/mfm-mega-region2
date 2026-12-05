#!/usr/bin/env python3
"""Play & Grow calendar check (Dawn, Dec 4 2026: a new game must come out every week, automatically).
Fails (exit 1) when:
  - the next 2 Mondays have no new game (DEBUT) ready, or the next Monday has no new Bible Stories;
  - DEBUT differs between js/gotw.js and netlify/functions/leaderboard.mjs;
  - a debut game has no entry in G (js/gotw.js), its `from:` date is not its Monday, or its data/code is missing.
Warns (exit 0) when the 3rd Monday ahead has no game, or the 2nd Monday ahead has no stories (the Studio builds 3 weeks ahead).
Usage: python3 tools/bank/checks/site/calendar_check.py [repo]   (TODAY=YYYY-MM-DD to run as another day)"""
import re, os, sys, datetime, json
ROOT = sys.argv[1] if len(sys.argv) > 1 else os.path.abspath(os.path.join(os.path.dirname(__file__), '../../../..'))
rd = lambda p: open(os.path.join(ROOT, p), encoding='utf-8').read()
def debut(src):
    m = re.search(r"DEBUT\s*=\s*\{([^}]*)\}", src)
    return dict(re.findall(r"'(\d{4}-\d\d-\d\d)'\s*:\s*'(\w+)'", m.group(1))) if m else {}
gotw, lb = rd('js/gotw.js'), rd('netlify/functions/leaderboard.mjs')
D1, D2 = debut(gotw), debut(lb)
G = {}
for line in gotw.split('\n'):
    m = re.match(r"\s+(\w+): \{ name: '", line)
    if m: f = re.search(r"from: '(\d{4}-\d\d-\d\d)'", line); G[m.group(1)] = f.group(1) if f else ''
stories = rd('js/stories.js')
added = sorted(set(re.findall(r"added: '(\d{4}-\d\d-\d\d)'", stories)))
today = datetime.date.fromisoformat(os.environ['TODAY']) if os.environ.get('TODAY') else (datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=6)).date()
nxt = today + datetime.timedelta(days=(7 - today.weekday()) % 7 or 7)   # the next Monday after today
mondays = [(nxt + datetime.timedelta(weeks=i)).isoformat() for i in range(4)]
fails, warns, info = [], [], []
if D1 != D2: fails.append('DEBUT differs: gotw.js %s vs leaderboard.mjs %s' % (D1, D2))
for wk, gid in sorted(D1.items()):
    if gid not in G: fails.append('%s: game %r has no entry in G (js/gotw.js)' % (wk, gid)); continue
    if G[gid] != wk: fails.append('%s: %s has from: %r (must be its Monday)' % (wk, gid, G[gid] or None))
    if not (os.path.exists(os.path.join(ROOT, 'js/games/%s.json' % gid)) or re.search(r"X\.games\.%s\s*=" % gid, rd('js/games.js') + rd('js/games2.js'))):
        fails.append('%s: %s has no game code or data' % (wk, gid))
for i, wk in enumerate(mondays[:3]):
    if wk in D1: info.append('%s  game: %s' % (wk, D1[wk]))
    else: (fails if i < 2 else warns).append('%s  NO NEW GAME' % wk)
for i, wk in enumerate(mondays[:2]):
    if wk in added: info.append('%s  stories: %d chapter(s)' % (wk, stories.count("added: '%s'" % wk)))
    else: (fails if i < 1 else warns).append('%s  NO NEW BIBLE STORIES' % wk)
for x in info: print('OK  ', x)
for x in warns: print('WARN', x)
for x in fails: print('FAIL', x)
print('calendar check (today %s):' % today, 'NO ISSUES' if not fails else '%d failure(s)' % len(fails), ('(%d warning(s): the Studio fills these)' % len(warns)) if warns else '')
sys.exit(1 if fails else 0)
