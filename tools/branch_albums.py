#!/usr/bin/env python3
"""Photo albums on the branch pages they belong to (Dawn, Dec 2 2026: photos that are in the gallery
should show on the pages they belong to). Four photos + "See all N photos" under "Connect with this branch".
Photos are read from the gallery hub's data, so new photos in an album flow through. Idempotent; run by build_site.py.
"""
import html, json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
START, END = '<!-- branch-album:start -->', '<!-- branch-album:end -->'

ALBUMS = {  # branch page -> (gallery key, album page, title)
    'branches/mfm-nashville.html': ('ns', '/gallery-nashville-2026', 'Nashville 2026 · Dedication & Deliverance Crusade'),
    'branches/mfm-breakthrough-and-solution-center.html': ('nc', '/gallery-north-carolina-2026', 'North Carolina 2026 · Burlington dedication'),
    'branches/mfm-tampa.html': ('fl', '/gallery-florida', 'Florida 2026 · Great Deliverance Crusade'),
}


def block_end(t, i):
    """Index just past the </div> that closes the <div ...> starting at i."""
    depth, j = 0, i
    for m in re.finditer(r'<div\b|</div>', t[i:]):
        depth += 1 if m.group(0) == '<div' else -1
        if depth == 0:
            return i + m.end()
    return -1


def album_html(pics, href, title):
    tiles = ''.join('<picture><source type="image/webp" srcset="%s"><img src="%s" alt="" width="400" height="400" loading="lazy" decoding="async"></picture>'
                    % (p['w800'], p['jpg']) for p in pics[:4])
    n = len(pics)
    return (START + '<div class="bp-album"><div class="bp-soc-lbl">Photos from this branch</div>'
            '<a class="bp-album-grid" href="%s" aria-label="See all %d photos: %s">%s<span class="bp-album-n" aria-hidden="true">+%d</span></a>'
            '<a class="bp-album-link" href="%s">%s &middot; see all %d photos &rarr;</a></div>' % (
                href, n, html.escape(title), tiles, n - 3, href, html.escape(title), n) + END)


def main():
    hub = (ROOT / 'gallery.html').read_text()
    m = re.search(r'var DATA=(\{.*?\});', hub, re.S)
    data = json.loads(m.group(1)) if m else {}
    done = 0
    for rel, (key, href, title) in ALBUMS.items():
        p = ROOT / rel
        pics = data.get(key, [])
        if not p.exists() or len(pics) < 4 or not (ROOT / (href.strip('/') + '.html')).exists():
            continue
        t = p.read_text()
        new = album_html(pics, href, title)
        if START in t:
            a, b = t.index(START), t.index(END) + len(END)
            t2 = t[:a] + new + t[b:]
        else:
            i = t.find('<div class="bp-soc">')
            if i < 0:
                i = t.find('<div class="bp-cta">')   # branches with no social links: after the buttons
            if i < 0:
                continue
            e = block_end(t, i)
            t2 = t[:e] + new + t[e:]
        if t2 != t:
            p.write_text(t2)
            done += 1
    print('branch albums: %d page(s) updated' % done)


if __name__ == '__main__':
    main()
