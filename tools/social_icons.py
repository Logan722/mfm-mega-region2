#!/usr/bin/env python3
"""One icon set for leader social links (Dawn, Dec 2 2026: some social icons were badly drawn / invisible).

Every <a> inside a .leader-socials group gets the same solid brand glyph for its network and a
spoken label "<Name> on <Network>". Run by build_site.py; safe to run again (idempotent).
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

ICONS = {
    'YouTube': '<svg class="si" viewBox="0 0 24 24" aria-hidden="true"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.6 15.6V8.4l6.2 3.6z"/></svg>',
    'Instagram': '<svg class="si" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.16c3.2 0 3.58.01 4.85.07 3.25.15 4.77 1.69 4.92 4.92.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.15 3.23-1.66 4.77-4.92 4.92-1.27.06-1.64.07-4.85.07s-3.58-.01-4.85-.07c-3.26-.15-4.77-1.7-4.92-4.92C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.15-3.23 1.66-4.77 4.92-4.92C8.42 2.17 8.8 2.16 12 2.16zM12 0C8.74 0 8.33.01 7.05.07 2.7.27.27 2.69.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.2 4.36 2.62 6.78 6.98 6.98C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c4.35-.2 6.78-2.62 6.98-6.98.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.2-4.35-2.62-6.78-6.98-6.98C15.67.01 15.26 0 12 0zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32zm0 10.16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.41-11.85a1.44 1.44 0 1 0 0 2.89 1.44 1.44 0 0 0 0-2.89z"/></svg>',
    'Facebook': '<svg class="si" viewBox="0 0 24 24" aria-hidden="true"><path d="M24 12a12 12 0 1 0-13.88 11.85v-8.38H7.08V12h3.04V9.36c0-3 1.79-4.66 4.53-4.66 1.31 0 2.68.24 2.68.24v2.95h-1.51c-1.49 0-1.95.92-1.95 1.87V12h3.32l-.53 3.47h-2.79v8.38A12 12 0 0 0 24 12z"/></svg>',
    'Website': '<svg class="si-o" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/><path d="M2.8 12h18.4M12 2.8c2.6 2.6 3.9 5.6 3.9 9.2s-1.3 6.6-3.9 9.2M12 2.8C9.4 5.4 8.1 8.4 8.1 12s1.3 6.6 3.9 9.2"/></svg>',
}
ORDER = ['Facebook', 'Instagram', 'YouTube', 'Website']


def network(href, label):
    h, l = href.lower(), label.lower()
    if 'youtube' in h or 'youtu.be' in h or l.endswith(' yt'):
        return 'YouTube'
    if 'instagram' in h or l.endswith(' ig'):
        return 'Instagram'
    if 'facebook' in h or 'fb.com' in h or l.endswith(' fb'):
        return 'Facebook'
    return 'Website'


def person(label, group_label):
    m = re.match(r'Official profiles for (.+)$', group_label or '')
    if m:
        return m.group(1)
    return re.sub(r'\s+(on\s+\w+|FB|IG|YT|website)$', '', label, flags=re.I).strip()


def fix_group(m):
    open_tag, inner = m.group(1), m.group(2)
    gl = re.search(r'aria-label="([^"]*)"', open_tag)
    links = []
    for a in re.finditer(r'<a\s([^>]*)>.*?</a>', inner, re.S):
        attrs = a.group(1)
        href = re.search(r'href="([^"]*)"', attrs).group(1)
        lab = (re.search(r'aria-label="([^"]*)"', attrs) or re.search(r'title="([^"]*)"', attrs))
        lab = lab.group(1) if lab else ''
        net = network(href, lab)
        who = person(lab, gl.group(1) if gl else '')
        links.append((ORDER.index(net), net, href, who))
    if not links:
        return m.group(0)
    links.sort()
    out = ''.join('<a href="%s" target="_blank" rel="noopener noreferrer" aria-label="%s">%s</a>'
                  % (href, (who + '\u2019s website') if net == 'Website' else (who + ' on ' + net), ICONS[net])
                  for _, net, href, who in links)
    return open_tag + out + '</div>'


def main():
    pat = re.compile(r'(<div class="leader-socials"[^>]*>)((?:(?!</div>).)*)</div>', re.S)
    changed = 0
    for f in list(ROOT.glob('*.html')) + list(ROOT.glob('*/*.html')):
        if any(p in f.parts for p in ('tools', 'node_modules', 'admin', 'archive')):
            continue
        t = f.read_text()
        if 'leader-socials' not in t:
            continue
        n = pat.sub(fix_group, t)
        if n != t:
            f.write_text(n)
            changed += 1
    print('social icons: %d page(s) updated' % changed)


if __name__ == '__main__':
    main()
