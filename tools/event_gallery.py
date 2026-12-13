#!/usr/bin/env python3
"""Build an event photo gallery page (gallery-<slug>.html) from a list of finished photos, and add its
preview card to gallery.html (Dec 2026: Couples Night + Thanksgiving Service).

Usage: event_gallery.py SPEC.json
SPEC = {"slug", "al" (2-letter album key), "dir" (img/gallery/<dir>), "eyebrow", "title", "intro",
        "card_k", "card_title", "card_sub", "share_text", "og_alt",
        "photos": [[source_path, caption], ...]   (first 10 = gallery.html preview, in that order)}
Images: <n>.jpg (1080 wide), -1080.webp, -800.webp, -800.jpg, -480.webp, like the other galleries.
The page is cloned from gallery-women-retreat-2026.html (same viewer, footer and scripts).
Re-running replaces the page, its images and its gallery.html card.
"""
import html, json, os, re, sys
from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
spec = json.load(open(sys.argv[1]))
slug, al, gdir = spec['slug'], spec['al'], spec['dir']
out_dir = os.path.join(ROOT, 'img/gallery', gdir)
os.makedirs(out_dir, exist_ok=True)
for f in os.listdir(out_dir):
    os.remove(os.path.join(out_dir, f))

def esc(t):
    return html.escape(t, quote=True)

items = []
for n, (src, cap) in enumerate(spec['photos'], 1):
    im = ImageOps.exif_transpose(Image.open(src)).convert('RGB')
    base = '%s-%02d' % (gdir, n)
    def sized(w):
        return im.resize((w, round(im.height * w / im.width)), Image.LANCZOS) if im.width > w else im
    full = sized(1080)
    full.save(os.path.join(out_dir, base + '.jpg'), quality=84, optimize=True, progressive=True)
    full.save(os.path.join(out_dir, base + '-1080.webp'), quality=80, method=6)
    m = sized(800)
    m.save(os.path.join(out_dir, base + '-800.webp'), quality=78, method=6)
    m.save(os.path.join(out_dir, base + '-800.jpg'), quality=80, optimize=True, progressive=True)
    sized(480).save(os.path.join(out_dir, base + '-480.webp'), quality=76, method=6)
    p = '/img/gallery/%s/%s' % (gdir, base)
    items.append(dict(src=p + '.jpg', cap=cap, w800=p + '-800.webp', w1600=p + '-1080.webp', jpg=p + '-800.jpg',
                      fw=full.width, fh=full.height, mw=m.width, mh=m.height, p=p))

def tile(i, it, eager):
    return ('<button type="button" class="gl-tile" data-al="%s" data-i="%d" aria-label="View photo: %s"><picture>'
            '<source type="image/webp" srcset="%s-480.webp 480w, %s-800.webp 800w" sizes="(max-width: 900px) 50vw, 300px">'
            '<img src="%s-800.jpg" alt="" width="%d" height="%d" loading="%s" decoding="async"></picture><span>%s</span></button>'
            % (al, i, esc(it['cap']), it['p'], it['p'], it['p'], it['mw'], it['mh'], 'eager' if eager else 'lazy', esc(it['cap'])))

data = [{k: it[k] for k in ('src', 'cap', 'w800', 'w1600', 'jpg', 'fw', 'fh')} for it in items]
share = {"title": spec['title'], "text": spec['share_text'], "url": "https://mfmmegaregion2usa.org/gallery-" + slug}

# ---- OG image: 4 photos side by side on navy, 1200x630
og = Image.new('RGB', (1200, 630), (20, 34, 64))
for k, it in enumerate(items[:4]):
    im = Image.open(os.path.join(ROOT, it['src'].lstrip('/')))
    tw, th = 285, 600
    r = max(tw / im.width, th / im.height)
    im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
    x0 = (im.width - tw) // 2; y0 = max(0, (im.height - th) // 4)
    og.paste(im.crop((x0, y0, x0 + tw, y0 + th)), (15 + k * 296, 15))
og.save(os.path.join(ROOT, 'img/og/gallery-%s.jpg' % slug), quality=84, optimize=True)

# ---- page
donor = open(os.path.join(ROOT, 'gallery-women-retreat-2026.html')).read()
page = donor
head_end = page.index('<main')
head = page[:head_end]
desc = spec['intro']
head = re.sub(r'<title>.*?</title>', '<title>%s — Photo Gallery | MFM Mega Region 2 USA</title>' % esc(spec['title']), head, flags=re.S)
head = re.sub(r'(<meta name="description" content=")[^"]*', r'\g<1>' + esc(desc).replace('\\', ''), head)
head = re.sub(r'(<meta (?:property|name)="(?:og|twitter):description" content=")[^"]*', lambda m: m.group(1) + esc(desc), head)
head = re.sub(r'(<meta (?:property|name)="(?:og|twitter):title" content=")[^"]*', lambda m: m.group(1) + esc(spec['title']), head)
head = re.sub(r'(<meta (?:property|name)="(?:og|twitter):image:alt" content=")[^"]*', lambda m: m.group(1) + esc(spec['og_alt']), head)
head = head.replace('gallery-women-retreat-2026', 'gallery-' + slug)
assert 'Rekindling' not in head and 'women-retreat' not in head, [l for l in head.split('\n') if 'Rekindling' in l or 'women-retreat' in l]
main = ('<main id="content"><section class="gl-hero"><div class="gl-shaft"></div><div class="wrap"><p class="gl-ey">%s</p><h1>%s</h1><p>%s</p><div class="gl-fire"></div></div></section>'
        '<section class="gl-album white"><div class="wrap"><div class="gl-grid">%s</div><div style="text-align:center"><a class="gl-backlink" href="/gallery">&#8592; Back to all galleries</a></div></div></section>'
        % (esc(spec['eyebrow']), esc(spec['title']), esc(spec['intro']), ''.join(tile(i, it, i < 4) for i, it in enumerate(items))))
rest = page[page.index('</main>'):]
rest = re.sub(r'var DATA=\{.*?\};var SHARE=\{.*?\};', lambda m: 'var DATA=%s;var SHARE=%s;' % (
    json.dumps({al: data}, ensure_ascii=False), json.dumps({al: share}, ensure_ascii=False)), rest, count=1, flags=re.S)
assert 'var DATA={"%s"' % al in rest
open(os.path.join(ROOT, 'gallery-%s.html' % slug), 'w').write(head + main + rest)

# ---- gallery.html card
g = open(os.path.join(ROOT, 'gallery.html')).read()
g = re.sub(r'<section class="gl-album \w+" data-ev="%s">.*?</section>' % slug, '', g, flags=re.S)
card = ('<section class="gl-album white" data-ev="%s"><div class="wrap"><div class="gl-head"><div><p class="gl-k">%s</p><h2>%s</h2><p class="gl-sub">%s</p></div></div>'
        '<div class="gl-grid gl-prev">%s</div><div class="gl-seeall-wrap"><a class="gl-seeall" href="/gallery-%s">See all photos &#8594;</a></div></div></section>'
        % (slug, esc(spec['card_k']), esc(spec['card_title']), esc(spec['card_sub']),
           ''.join(tile(i, it, i < 4) for i, it in enumerate(items[:10])), slug))
anchor = spec.get('after')  # slug of a card to insert after; default = right after the hero
if anchor and ('data-ev="%s"' % anchor) in g:
    i = g.index('data-ev="%s"' % anchor); i = g.index('</section>', i) + len('</section>')
else:
    i = g.index('</section>', g.index('<section class="gl-hero"')) + len('</section>')
g = g[:i] + card + g[i:]
# alternate white / cream across all album cards
n = [0]
def alt(m):
    n[0] += 1
    return '<section class="gl-album %s"' % ('cream' if n[0] % 2 else 'white')
g = re.sub(r'<section class="gl-album \w+"', alt, g)
# DATA / SHARE entries
j = g.index('var DATA=') + len('var DATA=')
k = g.index(';var SHARE=', j)
D = json.loads(g[j:k]); D[al] = data
g = g[:j] + json.dumps(D, ensure_ascii=False) + g[k:]
j = g.index(';var SHARE=') + len(';var SHARE=')
k = g.index('};', j) + 1
S = json.loads(g[j:k]); S[al] = share
g = g[:j] + json.dumps(S, ensure_ascii=False) + g[k:]
open(os.path.join(ROOT, 'gallery.html'), 'w').write(g)
print('built gallery-%s.html with %d photos' % (slug, len(items)))
