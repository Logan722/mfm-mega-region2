"""Builds pray-your-way.html: Pray Your Way Into 2027 (Dawn, Dec 20 2026). Eight days of prayer, Dec 24-31, with the
booklet. Shows only 3 prayer points a day (the booklet is sold in print; never put all of it on the site) and sends
people to their branch or regional pastor for a copy. Same header and footer as /games. Called by tools/build_site.py.
The page body (scoped css + js, classes prefixed pyw-/pw-) is tools/prayyourway/body.html."""
import json
from pathlib import Path
import game_pages as G

TITLE = 'Pray Your Way Into 2027: 8 Days of Prayer'
DESC = ('Pray Your Way Into 2027 is the end of year prayer programme of Mountain of Fire and Miracles Ministries (MFM). From December 24 to 31, follow each day\'s Bible reading, '
        'confession and three prayer points from the Pray Your Way Into 2027 booklet, then cross over with your branch.')
PATH = '/pray-your-way'


def build(root, write, set_share):
    head, tail = G._chrome(root)
    body = (Path(__file__).resolve().parent / 'body.html').read_text(encoding='utf-8')
    lds = [{'@context': 'https://schema.org', '@type': 'WebPage', 'name': TITLE, 'url': G.ORIGIN + PATH, 'description': DESC,
            'inLanguage': 'en', 'isAccessibleForFree': True, 'publisher': G.PUB},
           G._crumbs(('Home', '/'), ('Pray Your Way Into 2027', PATH))]
    h = set_share(head, PATH, TITLE, DESC, '/img/og/pray-your-way.jpg', 'Pray Your Way Into 2027 and Prosperity Night, December 24 to 31', doc=True)
    ld = ''.join('\n<script type="application/ld+json">%s</script>' % json.dumps(o, ensure_ascii=False).replace('</', '<\\/') for o in lds)
    h = h.replace('</head>', ld + '\n</head>', 1)
    write('pray-your-way.html', h + body + tail)
    return PATH
