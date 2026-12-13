"""Gallery page (/gallery) index, approved by Dawn 2026-12-13.

Desktop and tablet (over 800px wide): a bento grid of every event, newest biggest ("Design 12").
Phone (800px and under): album cards, newest as a featured card ("Option A").
Both are written into gallery.html between <!-- gallery-index --> markers, from
tools/gallery-albums.json (newest first). Each album lists its covers by photo stem:
  cover_wide (landscape, for the big/wide bento tiles), cover_tall (portrait, for tall tiles),
  card (3 photos for the phone card).
Thumbnails keep faces in frame with img/gallery/focus.json (object-position per photo,
made by tools/gallery_focus.py). Photo counts come from each album page.
Called from tools/build_site.py; tools/event_gallery.py adds new albums to the json.
"""
import html as H
import json
import re

START, END = '<!-- gallery-index -->', '<!-- /gallery-index -->'
CHIPS = ['All', 'Services', 'Fellowship', 'Crusades & Dedications', 'Conferences & Retreats']
# bento tile sizes by position; the newest is always the big one
SIZES = ['xl', 'tall', 'tall', 'wide', 'wide', 'wide', 'wide']
MORE = ['wide', 'tall', 'wide', 'wide', 'tall', 'wide']


def _size(i):
    return SIZES[i] if i < len(SIZES) else MORE[(i - len(SIZES)) % len(MORE)]


def _count(root, href):
    p = root / (href.lstrip('/') + '.html')
    return len(re.findall(r'class="gl-tile"', p.read_text())) if p.exists() else 0


FACES = {}


def _faces(root):
    global FACES
    try:
        FACES = json.loads((root / 'img' / 'gallery' / 'faces.json').read_text())
    except Exception:
        FACES = {}


def face_attr(stem):
    f = FACES.get(stem)
    return f' data-face="{",".join(str(v) for v in f)}"' if f else ''


# Frames each thumbnail on its faces for whatever shape the tile has on this screen
FIT_JS = ("<script>(function(){function fit(i){var f=i.dataset.face;if(!f||!i.naturalWidth)return;f=f.split(',').map(Number);"
          "var W=i.naturalWidth,H=i.naturalHeight,w=i.clientWidth,h=i.clientHeight;if(!w||!h)return;var s=Math.max(w/W,h/H),vw=w/s,vh=h/s;"
          "var X=f[0]*W,Y=f[1]*H,X2=f[2]*W,Y2=f[3]*H,x0=(X+X2)/2-vw/2,y0=(Y2-Y<=vh)?(Y+Y2)/2-vh/2:Y;"
          "var q=i.parentNode,p=q.tagName==='PICTURE'?q.parentNode:q,bg=p.querySelector('.gi-bgb');if(X2-X>vw*1.02){i.style.objectFit='contain';i.style.objectPosition='50% 50%';"
          "if(!bg){bg=document.createElement('img');bg.className='gi-bgb';bg.alt='';bg.setAttribute('aria-hidden','true');bg.style.cssText=\'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:blur(16px) brightness(.85);transform:scale(1.12);z-index:-1\';p.style.isolation=\'isolate\';bg.src=i.currentSrc||i.src;p.style.overflow=\'hidden\';if(getComputedStyle(p).position===\'static\')p.style.position=\'relative\';p.insertBefore(bg,p.firstChild);}return;}"
          "i.style.objectFit='';if(bg)bg.remove();"
          "x0=Math.max(0,Math.min(W-vw,x0));y0=Math.max(0,Math.min(H-vh,y0));"
          "i.style.objectPosition=(W-vw>1?x0/(W-vw)*100:50)+'% '+(H-vh>1?y0/(H-vh)*100:50)+'%';}"
          "function all(){document.querySelectorAll('img[data-face]').forEach(function(i){if(i.complete)fit(i);else i.addEventListener('load',function(){fit(i)},{once:true});});}"
          "var t;window.addEventListener('resize',function(){clearTimeout(t);t=setTimeout(all,100)});"
          "if(document.readyState!=='loading')all();else document.addEventListener('DOMContentLoaded',all);})();</script>")


def _img(stem, focus, sizes, eager=False, root=None):
    x, y = focus.get(stem, [50, 40])
    ws = [w for w in (480, 800, 1080, 1600) if root and (root / (stem.lstrip('/') + f'-{w}.webp')).exists()]
    src = ', '.join(f'{stem}-{w}.webp {w}w' for w in ws)
    s = f'<source type="image/webp" srcset="{src}" sizes="{sizes}">' if ws else ''
    return (f'<picture>{s}<img src="{stem}-800.jpg" alt="" loading="{"eager" if eager else "lazy"}" '
            f'decoding="async"{face_attr(stem)} style="object-position:{x}% {y}%"></picture>')


def _wide(root, stem):
    """Card leads with a landscape photo -> wide layout (whole width on top, two below), so nobody is cut."""
    try:
        from PIL import Image
        w, h = Image.open(root / (stem.lstrip('/') + '-800.jpg')).size
        return w > h * 1.2
    except Exception:
        return False


def section(root):
    albums = json.loads((root / 'tools' / 'gallery-albums.json').read_text())
    _faces(root)
    try:
        focus = json.loads((root / 'img' / 'gallery' / 'focus.json').read_text())
    except Exception:
        focus = {}
    years = sorted({a['year'] for a in albums}, reverse=True)
    chips = ''.join(f'<button type="button" class="gi-chip{" on" if i == 0 else ""}" data-f="{H.escape(c, True)}">{H.escape(c)}</button>'
                    for i, c in enumerate(CHIPS))
    ysel = ('<select class="gi-year" aria-label="Year"><option value="">All years</option>'
            + ''.join(f'<option>{y}</option>' for y in years) + '</select>')
    bento, cards = [], []
    for i, a in enumerate(albums):
        n = _count(root, a['href'])
        t, esc = a['title'], H.escape(a['title'], True)
        attrs = f'data-type="{H.escape(a["type"], True)}" data-year="{a["year"]}"'
        sz = _size(i)
        cov = a['cover_tall'] if sz == 'tall' else a['cover_wide']
        bento.append(
            f'<a class="gi-t gi-{sz}" href="{a["href"]}" {attrs} aria-label="{esc}: see the photos">'
            f'{_img(cov, focus, "(max-width: 1100px) 50vw, 600px" if sz in ("xl", "wide") else "300px", i < 3, root)}'
            f'<div class="gi-o"><p class="gi-k">{a["date"]}</p><h2>{t}</h2><span>See the photos &rarr;</span></div></a>')
        trio = ''.join(_img(s, focus, "(max-width: 600px) 66vw, 300px", i == 0 and k == 0, root) for k, s in enumerate(a['card'][:3]))
        new = '<span class="gi-new">NEWEST</span>' if i == 0 else ''
        cards.append(
            f'<a class="gi-c{" gi-feat" if i == 0 else ""}" href="{a["href"]}" {attrs}>'
            f'<div class="gi-cv{" gi-cvw" if _wide(root, a["card"][0]) else ""}">{trio}</div>'
            f'<div class="gi-tx">{new}<p class="gi-ty">{H.escape(a["type"])}</p><h3>{t}</h3>'
            f'<p class="gi-d">{a["date"]} &middot; {a["place"]}</p></div></a>')
    return (f'{START}<section class="gi" aria-label="Photo albums">'
            f'<div class="gi-bar"><div class="wrap"><div class="gi-hd"><p class="gi-ey">Ministry Moments</p><p class="gi-h1">Gallery</p></div>'
            f'<div class="gi-chips">{chips}{ysel}</div></div></div>'
            f'<div class="wrap"><div class="gi-bento">{"".join(bento)}</div><div class="gi-cards">{"".join(cards)}</div>'
            f'<p class="gi-none" hidden>No albums match this filter yet.</p></div></section>{END}')


CSS = '''<style id="gi-css">
.gi{background:#f8f6f1;padding:0 0 80px}
@media(min-width:801px){.gi{padding-top:88px}}
.gi-bar{background:#f8f6f1;border-bottom:1px solid #e8e4da}
.gi-bar .wrap{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;padding-top:26px;padding-bottom:18px;flex-wrap:wrap}
.gi-ey{margin:0;font:700 12px 'Inter Tight',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#8a6a1f}
.gi-h1{margin:4px 0 0;font-family:Fraunces,serif;font-size:clamp(38px,5vw,60px);line-height:1;color:#142240}
.gi-chips{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:2px}
.gi-chip,.gi-year{flex:none;border:1px solid rgba(201,149,44,.6);background:#fff;color:#142240;border-radius:999px;padding:9px 16px;font:600 14px 'Inter Tight',sans-serif;cursor:pointer;white-space:nowrap}
.gi-chip.on{background:#c9952c;border-color:#c9952c;color:#142240}
.gi-chip:focus-visible,.gi-year:focus-visible,.gi a:focus-visible{outline:3px solid #e85d26;outline-offset:3px}
.gi-bento{display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:220px;gap:14px;grid-auto-flow:dense;margin-top:28px}
.gi-t{position:relative;display:block;border-radius:18px;overflow:hidden;color:#fff;text-decoration:none;box-shadow:0 10px 26px rgba(20,34,64,.14);background:#142240}
.gi-t img,.gi-cv img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.gi-t img{transition:transform .5s}.gi-t:hover img{transform:scale(1.05)}
.gi-o{position:absolute;left:0;right:0;bottom:0;padding:44px 18px 18px;background:linear-gradient(0deg,rgba(10,18,38,.95) 30%,rgba(10,18,38,0))}
.gi-k{margin:0;font:700 12px 'Inter Tight',sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#f1d38c}
.gi-o h2{margin:6px 0;font-family:Fraunces,serif;font-size:24px;line-height:1.1;color:#fff}
.gi-o span{font:700 13px 'Inter Tight',sans-serif}
.gi-xl{grid-column:span 2;grid-row:span 2}.gi-xl h2{font-size:38px}.gi-tall{grid-row:span 2}.gi-wide{grid-column:span 2}
@media(max-width:1100px){.gi-bento{grid-template-columns:repeat(3,1fr)}}
.gi-cards{display:none}
@media(max-width:800px){
.gi-bento{display:none}.gi-cards{display:grid;gap:18px;margin-top:20px}
.gi-bar .wrap{padding-top:12px;padding-bottom:12px}.gi-hd{display:none}.gi-chips{width:100%}
.gi-c{display:block;background:#fff;border-radius:16px;overflow:hidden;text-decoration:none;color:#142240;box-shadow:0 8px 26px rgba(20,34,64,.1);outline:1px solid #e8e4da}
.gi-cv{position:relative;display:grid;grid-template-columns:2fr 1fr;grid-template-rows:1fr 1fr;gap:3px;aspect-ratio:4/3;background:#142240}
.gi-cv picture{position:relative;overflow:hidden}.gi-cv picture:first-child{grid-row:1/3}
.gi-cv.gi-cvw{grid-template-columns:1fr 1fr;grid-template-rows:auto auto;aspect-ratio:auto}.gi-cvw picture:first-child{grid-row:auto;grid-column:1/3;aspect-ratio:3/2}.gi-cvw picture:not(:first-child){aspect-ratio:4/3}
.gi-n{position:absolute;left:12px;top:12px;background:rgba(20,34,64,.85);color:#fff;font:700 13px 'Inter Tight',sans-serif;padding:6px 11px;border-radius:999px}
.gi-tx{padding:16px 18px 20px}.gi-tx p{margin:0}
.gi-ty{font:700 12px 'Inter Tight',sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#8a6a1f}
.gi-tx h3{font-family:Fraunces,serif;font-size:24px;margin:4px 0 6px;line-height:1.15}
.gi-feat .gi-tx h3{font-size:30px}
.gi-d{font:500 14px 'Inter Tight',sans-serif;color:#5a6275}
.gi-new{display:inline-block;background:#e85d26;color:#fff;font:700 11px 'Inter Tight',sans-serif;letter-spacing:.1em;padding:4px 9px;border-radius:999px;margin-bottom:8px}}
@media(min-width:801px){.gl-hero{display:none}}
.gi-none{text-align:center;color:#5a6275;margin:40px 0}
</style>'''

JS = FIT_JS.replace('<script>', '<script id="gi-fit">') + '''<script id="gi-js">(function(){var f='All',y='';
function run(){var any=0;document.querySelectorAll('.gi [data-type]').forEach(function(e){var ok=(f==='All'||e.dataset.type===f)&&(!y||e.dataset.year===y);e.style.display=ok?'':'none';if(ok)any=1});
document.querySelector('.gi-none').hidden=!!any;}
document.querySelectorAll('.gi-chip').forEach(function(c){c.addEventListener('click',function(){document.querySelectorAll('.gi-chip').forEach(function(z){z.classList.toggle('on',z===c)});f=c.dataset.f;run();});});
var s=document.querySelector('.gi-year');if(s)s.addEventListener('change',function(){y=s.value;run();});})();</script>'''


def build(root, write):
    p = root / 'gallery.html'
    t = p.read_text()
    if START not in t or END not in t:
        return
    i, j = t.index(START), t.index(END) + len(END)
    t = t[:i] + section(root) + t[j:]
    t = re.sub(r'<style id="gi-css">.*?</style>', '', t, flags=re.S).replace('</head>', CSS + '</head>', 1)
    t = re.sub(r'<script id="gi-(?:js|fit)">.*?</script>', '', t, flags=re.S).replace('</body>', JS + '</body>', 1)
    write('gallery.html', t)


# ---- album pages (gallery-*.html): whole photos in justified rows, so no thumbnail crops a face (Dawn, Dec 13 2026)
ALBUM_CSS = '''<style id="gi-album-css">
.gl-grid.jg{display:flex!important;flex-wrap:wrap;gap:12px;--rh:230px}
.gl-grid.jg .gl-tile{aspect-ratio:var(--ar)!important;flex:calc(var(--ar)*1000) 1 calc(var(--ar)*var(--rh));min-width:0;width:auto}
.gl-grid.jg .gl-tile img{object-fit:cover}
.gl-grid.jg::after{content:"";flex:999999 1 0}
@media(max-width:1100px){.gl-grid.jg{--rh:180px}}
@media(max-width:600px){.gl-grid.jg{--rh:120px;gap:8px}}
</style>'''


def album_pages(root, write):
    for p in sorted(root.glob('gallery-*.html')):
        if p.name.startswith(('gallery-design-', 'gallery-preview-')):
            continue
        t = p.read_text()
        if 'class="gl-tile' not in t:
            continue
        def tile(m):
            b = m.group(0)
            wh = re.search(r'<img[^>]*?width="(\d+)" height="(\d+)"', b)
            if not wh:
                return b
            ar = int(wh.group(1)) / int(wh.group(2))
            b = re.sub(r' style="--ar:[^"]*"', '', b, count=1)
            return b.replace('class="gl-tile"', f'class="gl-tile" style="--ar:{ar:.3f}"', 1)
        t2 = re.sub(r'<button type="button" class="gl-tile".*?</button>', tile, t, flags=re.S)
        t2 = re.sub(r'<div class="gl-grid(?: jg)?">', '<div class="gl-grid jg">', t2)
        t2 = re.sub(r'<style id="gi-album-css">.*?</style>', '', t2, flags=re.S).replace('</head>', ALBUM_CSS + '</head>', 1)
        if t2 != t:
            write(p.name, t2)
