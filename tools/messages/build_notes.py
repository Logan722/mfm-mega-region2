"""Message notes (discoverability plan step 1, Dec 2026): adds a readable write-up of each message
(summary, key points, KJV scriptures, prayer points) under the video on /messages/<slug>, from tools/messages/notes.json.
Written from the YouTube transcript; scriptures are quoted from the KJV. Re-run after editing notes.json:
    python3 tools/messages/build_notes.py
"""
import json, re, html, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
NOTES = json.loads((ROOT / 'tools/messages/notes.json').read_text())
START, END = '<!-- msg-notes:start -->', '<!-- msg-notes:end -->'
e = lambda s: html.escape(s, quote=False)

def block(n):
    h = ['<article class="msg-notes" aria-labelledby="mnTitle">',
         '<h2 id="mnTitle" class="mn-h">About this message</h2>',
         '<p class="mn-lead">%s</p>' % e(n['summary']),
         '<h3 class="mn-h3">Key points</h3><ul class="mn-points">%s</ul>' % ''.join('<li>%s</li>' % e(p) for p in n['points'])]
    if n.get('note'):
        h.append('<p class="mn-note">%s</p>' % n['note'])
    h.append('<h3 class="mn-h3">Scriptures in this message <small>(KJV)</small></h3><div class="mn-scr">%s</div>' %
             ''.join('<blockquote><p>%s</p><cite>%s</cite></blockquote>' % (e(t), e(r)) for r, t in n['scriptures']))
    h.append('<h3 class="mn-h3">Pray these prayer points</h3><ol class="mn-pray">%s</ol>' % ''.join('<li>%s</li>' % e(p) for p in n['prayers']))
    h.append('<p class="mn-cta"><a class="btn btn--primary" href="/reach-out/prayer">Send a prayer request</a> <a class="btn btn--secondary" href="/live">Join us live this week</a></p>')
    h.append('</article>')
    return START + ''.join(h) + END

CSS = START.replace('msg-notes', 'msg-notes-css') + ('<style>.msg-notes{max-width:760px;margin:40px auto 8px;color:#2b3445;line-height:1.7}'
 '.msg-notes .mn-h{text-align:center;font-family:Fraunces,serif;font-size:clamp(1.6rem,4vw,2.1rem);color:#142240;margin:0 0 16px}'
 '.msg-notes .mn-lead{font-size:1.08rem;margin:0 0 8px}.msg-notes .mn-h3{text-align:center;font-family:Fraunces,serif;font-size:1.25rem;color:#142240;margin:28px 0 10px}'
 '.msg-notes .mn-h3 small{font-family:inherit;font-size:.8rem;color:#5a6270;font-weight:500}.msg-notes ul,.msg-notes ol{padding-left:1.3em;margin:0}.msg-notes ul li{list-style:disc}.msg-notes ol li{list-style:decimal}.msg-notes li::marker{color:#8a6a1f;font-weight:700}.msg-notes li{margin:0 0 8px}'
 '.msg-notes blockquote{margin:0 0 12px;padding:12px 16px;border-left:3px solid #c9952c;background:#faf8f2;border-radius:0 8px 8px 0}.msg-notes blockquote p{margin:0;font-style:italic}'
 '.msg-notes cite{display:block;margin-top:6px;font-style:normal;font-weight:600;font-size:.9rem;color:#6b4a0e}'
 '.msg-notes .mn-note{margin:18px 0 0;padding:12px 16px;background:#eef1f7;border-radius:8px;font-size:.95rem}.msg-notes .mn-note a{color:#142240;text-decoration:underline}'
 '.msg-notes .mn-cta{text-align:center;margin:28px 0 0;display:flex;flex-wrap:wrap;gap:10px;justify-content:center}</style>') + END.replace('msg-notes', 'msg-notes-css')

def apply(slug, n):
    p = ROOT / 'messages' / (slug + '.html')
    t = p.read_text()
    t = re.sub(re.escape(START) + '.*?' + re.escape(END) + r'\n[ \t]*', '', t, flags=re.S)
    cs, ce = START.replace('msg-notes', 'msg-notes-css'), END.replace('msg-notes', 'msg-notes-css')
    t = re.sub(r'\n?' + re.escape(cs) + '.*?' + re.escape(ce), '', t, flags=re.S)
    i = t.index('<h2 class="msg-related-h">')
    t = t[:i] + block(n) + '\n        ' + t[i:]
    t = t.replace('</head>', CSS + '\n</head>', 1)
    d = html.escape(n['description'], quote=True)
    t = re.sub(r'(<meta name="description" content=")[^"]*(")', lambda m: m.group(1) + d + m.group(2), t, count=1)
    t = re.sub(r'(<meta property="og:description" content=")[^"]*(")', lambda m: m.group(1) + d + m.group(2), t, count=1)
    t = re.sub(r'(<meta name="twitter:description" content=")[^"]*(")', lambda m: m.group(1) + d + m.group(2), t, count=1)
    def vo(m):
        o = json.loads(m.group(1))
        o['description'] = n['summary']
        return '<script type="application/ld+json">%s</script>' % json.dumps(o, ensure_ascii=False)
    t = re.sub(r'<script type="application/ld\+json">(\{"@context": "https://schema.org", "@type": "VideoObject".*?)</script>', vo, t, count=1, flags=re.S)
    p.write_text(t)
    return slug

if __name__ == '__main__':
    print('message notes:', [apply(s, n) for s, n in NOTES.items()])
