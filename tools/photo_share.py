"""Share one exact photo (Dawn, Dec 13 2026).

Every photo in every album page (gallery-*.html) gets its own link, /photo/<album>/<n>, whose link
preview (WhatsApp, Facebook, iMessage, X) is that photo. The preview image is 1200x630 with the WHOLE
photo on a soft blurred fill of itself, so no head or face is cut (her standing rule). Opening the
link takes the visitor into the album with that photo open (/gallery-<album>#p<n>).

The lightbox Share button on album pages shares that link; on phones it also attaches the photo file
itself (prepared while the photo is on screen so the share keeps the tap). Computers copy the link.

build(root, write) runs from build_site.py after gallery_index.album_pages(). Preview images are made
once and kept (img/share/<album>/<n>.jpg); delete one to remake it.
"""
import html as H, json, re
from pathlib import Path
from PIL import Image, ImageFilter, ImageOps

ORIGIN = 'https://mfmmegaregion2usa.org'
W, HH = 1200, 630
SKIP = ('design', 'preview')


def _albums(root):
    for f in sorted(Path(root).glob('gallery-*.html')):
        if any(k in f.stem for k in SKIP):
            continue
        t = f.read_text()
        m = re.search(r'var DATA=(\{.*?\});var SHARE=(\{.*?\});', t, re.S)
        if not m:
            continue
        data, share = json.loads(m.group(1)), json.loads(m.group(2))
        if not data:
            continue
        key = next(iter(data))
        yield f, t, key, data[key], share.get(key, {})


def _preview(src, out):
    if out.exists():
        return
    im = ImageOps.exif_transpose(Image.open(src)).convert('RGB')
    bg = ImageOps.fit(im, (W, HH), Image.LANCZOS).filter(ImageFilter.GaussianBlur(38))
    bg = Image.blend(bg, Image.new('RGB', (W, HH), (20, 34, 64)), 0.35)     # calm it toward site navy
    fg = im.copy()
    fg.thumbnail((W - 40, HH - 30), Image.LANCZOS)                          # whole photo, never cropped
    bg.paste(fg, ((W - fg.width) // 2, (HH - fg.height) // 2))
    out.parent.mkdir(parents=True, exist_ok=True)
    bg.save(out, 'JPEG', quality=82, optimize=True, progressive=True)


PAGE = '''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="robots" content="noindex, follow">
<meta name="description" content="{desc}">
<link rel="canonical" href="{album_url}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="MFM Mega Region 2 USA">
<meta property="og:url" content="{url}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="{img}">
<meta property="og:image:secure_url" content="{img}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="{w}">
<meta property="og:image:height" content="{h}">
<meta property="og:image:alt" content="{alt}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{title}">
<meta name="twitter:description" content="{desc}">
<meta name="twitter:image" content="{img}">
<link rel="icon" href="/favicon.ico">
<style>
html,body{{margin:0;background:#142240;color:#fff;font-family:"Inter Tight",system-ui,sans-serif}}
main{{min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:24px;box-sizing:border-box;text-align:center}}
img{{max-width:min(92vw,720px);max-height:70vh;width:auto;height:auto;border-radius:14px;box-shadow:0 18px 50px rgba(0,0,0,.45)}}
h1{{font-family:Fraunces,Georgia,serif;font-weight:600;font-size:22px;margin:0}}
a.btn{{display:inline-block;background:#c9952c;color:#142240;font-weight:700;text-decoration:none;padding:12px 22px;border-radius:999px}}
</style>
</head>
<body>
<main>
<img src="{photo}" alt="{alt}" width="{pw}" height="{ph}">
<h1>{album_title}</h1>
<a class="btn" href="{album_path}#p{n}">See all {count} photos</a>
</main>
<script>location.replace({album_js});</script>
</body>
</html>
'''


def build(root, write):
    root = Path(root)
    n_pages = 0
    for f, t, key, items, share in _albums(root):
        slug = f.stem[len('gallery-'):]
        album_path = '/' + f.stem
        album_title = share.get('title') or slug.replace('-', ' ').title()
        for i, it in enumerate(items, 1):
            src = root / it['src'].lstrip('/')
            if not src.exists():
                continue
            prev = root / 'img' / 'share' / slug / ('%d.jpg' % i)
            _preview(src, prev)
            cap = (it.get('cap') or '').strip()
            title = album_title if not cap or cap == album_title else '%s · %s' % (cap, album_title)
            e = lambda s: H.escape(s, quote=True)
            page = PAGE.format(
                title=e(title + ' | MFM Mega Region 2 USA'),
                desc=e('A photo from %s. See all %d photos from MFM Mega Region 2 USA.' % (album_title, len(items))),
                album_url=ORIGIN + album_path, url='%s/photo/%s/%d' % (ORIGIN, slug, i),
                img='%s/img/share/%s/%d.jpg' % (ORIGIN, slug, i), w=W, h=HH,
                alt=e(cap or album_title), photo=e(it.get('jpg') or it['src']),
                pw=it.get('fw') or 800, ph=it.get('fh') or 800,
                album_title=e(album_title), album_path=album_path, n=i, count=len(items),
                album_js=json.dumps('%s#p%d' % (album_path, i)))
            (root / 'photo' / slug).mkdir(parents=True, exist_ok=True)
            write('photo/%s/%d.html' % (slug, i), page)
            n_pages += 1
        write(f.name, _wire(t, slug))
    print('photo share pages:', n_pages)


# --- lightbox: share THIS photo (link + the file on phones), open #p<n> on arrival
JS_MARK = '/* photo-share */'
JS = JS_MARK + r'''(function(){var SLUG=%s,ORIGIN='https://mfmmegaregion2usa.org',im=document.getElementById('glImg'),ct=document.getElementById('glCt'),btn=document.getElementById('glShare'),toast=document.getElementById('glToast'),file=null,fileFor=null;
function n(){var m=ct&&ct.textContent.match(/Photo (\d+) of/);return m?+m[1]:1;}
function link(){return ORIGIN+'/photo/'+SLUG+'/'+n();}
function say(m){if(!toast)return;toast.textContent=m;toast.classList.add('on');setTimeout(function(){toast.classList.remove('on');},2300);}
function prep(){var k=n(),src=im&&(im.getAttribute('src')||'').replace(/-800\.jpg$/,'.jpg');if(!src||fileFor===src||!navigator.canShare||!window.fetch)return;fileFor=src;file=null;
 fetch(src).then(function(r){return r.ok?r.blob():null;}).then(function(b){if(!b||fileFor!==src)return;var f=new File([b],SLUG+'-'+k+'.jpg',{type:b.type||'image/jpeg'});
 try{if(navigator.canShare({files:[f]}))file=f;}catch(e){}}).catch(function(){});}
if(im)im.addEventListener('load',prep);
if(btn){btn.setAttribute('aria-label','Share this photo');btn.onclick=function(){var u=link(),title=document.title.split(' | ')[0],alb=((document.querySelector('h1')||{}).textContent||'').trim(),cp=((document.getElementById('glCap')||{}).textContent||'').trim(),txt=(cp&&cp!==alb?cp+' \uD83D\uDE4C\n':'')+alb+' \u00B7 MFM Mega Region 2 USA\nAre you in this photo? Send it to family \uD83D\uDE4C';
 if(navigator.share){var d={title:title,text:txt,url:u};if(file&&fileFor===(im&&(im.getAttribute('src')||'').replace(/-800\.jpg$/,'.jpg'))){d.files=[file];d.text=txt+'\n'+u;delete d.url;}
  navigator.share(d).catch(function(err){if(d.files&&err&&err.name!=='AbortError'){delete d.files;d.text=txt;d.url=u;navigator.share(d).catch(function(){});}});return;}
 if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(u).then(function(){say('Photo link copied. Paste it anywhere to share');},function(){window.prompt('Copy this link to share:',u);});}
 else{window.prompt('Copy this link to share:',u);}};}
function arrive(){var m=location.hash.match(/^#p(\d+)$/);if(!m)return;var t=document.querySelector('.gl-tile[data-i="'+(+m[1]-1)+'"]');if(t){t.click();}
 try{history.replaceState(null,'',location.pathname+location.search);}catch(e){}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',arrive);else arrive();})();'''


def _wire(t, slug):
    t = re.sub(r'<script>' + re.escape(JS_MARK) + r'.*?</script>\n?', '', t, flags=re.S)
    t = t.replace('aria-label="Share this album"', 'aria-label="Share this photo"')
    return t.replace('</body>', '<script>' + JS % json.dumps(slug) + '</script>\n</body>', 1)
