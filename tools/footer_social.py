#!/usr/bin/env python3
"""One social row in every site footer (Dawn, Dec 2 2026: "yes, you can add a footer").

Inserts the same centred "Follow us" row (Facebook, Instagram, YouTube, TikTok, WhatsApp channel; the
Mega Region 2 accounts from /links) just above .footer-bottom in every page's footer.site-footer.
The row sits between <!-- foot-social:start --> and <!-- foot-social:end -->, so running it again
replaces it (idempotent). Pages whose footer is drawn by js/nav.js (/subscribe, newsletter) get the
same row from there. Run by build_site.py.
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKIP = ('tools/', 'node_modules/', 'newsletter/', 'img/')

GLYPH = {
    'Facebook': 'M24 12a12 12 0 1 0-13.88 11.85v-8.38H7.08V12h3.04V9.36c0-3 1.79-4.66 4.53-4.66 1.31 0 2.68.24 2.68.24v2.95h-1.51c-1.49 0-1.95.92-1.95 1.87V12h3.32l-.53 3.47h-2.79v8.38A12 12 0 0 0 24 12z',
    'Instagram': 'M12 2.16c3.2 0 3.58.01 4.85.07 3.25.15 4.77 1.69 4.92 4.92.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.15 3.23-1.66 4.77-4.92 4.92-1.27.06-1.64.07-4.85.07s-3.58-.01-4.85-.07c-3.26-.15-4.77-1.7-4.92-4.92C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.15-3.23 1.66-4.77 4.92-4.92C8.42 2.17 8.8 2.16 12 2.16zM12 0C8.74 0 8.33.01 7.05.07 2.7.27.27 2.69.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.2 4.36 2.62 6.78 6.98 6.98C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c4.35-.2 6.78-2.62 6.98-6.98.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.2-4.35-2.62-6.78-6.98-6.98C15.67.01 15.26 0 12 0zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32zm0 10.16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.41-11.85a1.44 1.44 0 1 0 0 2.89 1.44 1.44 0 0 0 0-2.89z',
    'YouTube': 'M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.6 15.6V8.4l6.2 3.6z',
    'TikTok': 'M12.53.02C13.84 0 15.14.01 16.44 0c.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z',
    'WhatsApp': 'M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35M12.05 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.43 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.16-3.49-8.41',
}
LINKS = [
    ('Facebook', 'https://www.facebook.com/profile.php?id=61556716678081'),
    ('Instagram', 'https://instagram.com/mfmmegaregion2usa'),
    ('YouTube', 'https://youtube.com/@mfmmegaregion2usa'),
    ('TikTok', 'https://www.tiktok.com/@mfmmegaregion2usa'),
    ('WhatsApp', 'https://whatsapp.com/channel/0029VaO63PADJ6H057Ikrl3G'),
]
LABEL = {'Facebook': 'MFM Mega Region 2 USA on Facebook', 'Instagram': 'MFM Mega Region 2 USA on Instagram',
         'YouTube': 'MFM Mega Region 2 USA on YouTube', 'TikTok': 'MFM Mega Region 2 USA on TikTok', 'WhatsApp': 'MFM Mega Region 2 USA WhatsApp channel'}


def row():
    a = ''.join('<a href="%s" target="_blank" rel="noopener noreferrer" aria-label="%s"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="%s"/></svg></a>'
                % (href, LABEL[net], GLYPH[net]) for net, href in LINKS)
    return ('<!-- foot-social:start --><div class="foot-social wrap"><p>Follow Mega Region 2</p>'
            '<nav class="fs-row" aria-label="Mega Region 2 on social media">' + a + '</nav></div><!-- foot-social:end -->')


BLOCK = re.compile(r'<!-- foot-social:start -->.*?<!-- foot-social:end -->', re.S)
BOTTOM = re.compile(r'(<div class="footer-bottom[^"]*")')


def main():
    r, n = row(), 0
    for f in sorted(ROOT.rglob('*.html')):
        rel = f.relative_to(ROOT).as_posix()
        if rel.startswith(SKIP):
            continue
        s = f.read_text(encoding='utf-8')
        if 'site-footer' not in s or 'footer-bottom' not in s:
            continue
        t = BLOCK.sub('', s)
        i = t.find('<footer class="site-footer"')
        m = BOTTOM.search(t, i) if i >= 0 else None
        if not m:
            continue
        t = t[:m.start()] + r + t[m.start():]
        if t != s:
            f.write_text(t, encoding='utf-8'); n += 1
    print('footer social row:', n, 'pages changed')
    return r


if __name__ == '__main__':
    main()
