#!/usr/bin/env python3
"""Fire for the Week: rebuild the page, the widget default and the PDF from data/fftw-current.json.

Weekly use:
  1. Edit data/fftw-current.json (week_of = that Monday, title, scripture, ref, theme_key, sections).
  2. python3 tools/fftw.py            (add --check to only validate)
  3. Add the set to data/fftw-archive.json happens automatically (themes are never reused).
Outputs: fire-for-the-week.html, js/fftw-widget.js (fallback theme), files/fire-for-the-week.pdf
"""
import datetime, html, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(ROOT, *a)


def load():
    d = json.load(open(P('data', 'fftw-current.json'), encoding='utf-8'))
    errs = []
    for k in ('week_of', 'title', 'scripture', 'ref', 'theme_key', 'sections'):
        if not d.get(k):
            errs.append('missing ' + k)
    if not errs:
        wk = datetime.date.fromisoformat(d['week_of'])
        if wk.weekday() != 0:
            errs.append('week_of must be a Monday')
        n = sum(len(s['points']) for s in d['sections'])
        if not 28 <= n <= 36:
            errs.append('expected 28-36 prayer points, found %d' % n)
        seen = set()
        for s in d['sections']:
            if not s.get('heading') or not s.get('points'):
                errs.append('empty section')
            for p in s.get('points', []):
                if p in seen:
                    errs.append('repeated point: ' + p[:40])
                seen.add(p)
                if len(p) > 150:
                    errs.append('point over 150 characters: ' + p[:40])
        arch = json.load(open(P('data', 'fftw-archive.json'), encoding='utf-8'))
        for a in arch:
            if a['week_of'] != d['week_of'] and (a['title'].lower() == d['title'].lower() or a['ref'].lower() == d['ref'].lower()):
                errs.append('theme or scripture already used on %s' % a['week_of'])
    if errs:
        sys.exit('fftw-current.json: ' + '; '.join(errs))
    return d


def week_label(d):
    wk = datetime.date.fromisoformat(d['week_of'])
    return 'Week of %s %d' % (wk.strftime('%B'), wk.day)


def split_columns(sections):
    """Left column takes sections until it holds at least half of the points."""
    total = sum(len(s['points']) for s in sections)
    left, n = [], 0
    for i, s in enumerate(sections):
        if n * 2 >= total:
            return left, sections[i:]
        left.append(s)
        n += len(s['points'])
    return left, []


def sub_once(pattern, repl, text, what):
    out, k = re.subn(pattern, lambda m: repl, text, count=1, flags=re.S)
    if k != 1:
        sys.exit('fftw.py: could not find ' + what)
    return out


def build_html(d):
    e = lambda s: html.escape(s, quote=False)
    n = sum(len(s['points']) for s in d['sections'])
    num = 1
    cols = []
    for col in split_columns(d['sections']):
        rows = ['        <div>']
        for s in col:
            start = '' if num == 1 else ' start="%d"' % num
            rows.append('          <h2 class="fftw-section-h">%s</h2>' % e(s['heading']))
            rows.append('          <ol class="fftw-list"%s>' % start)
            for p in s['points']:
                rows.append('            <li>%s</li>' % e(p))
                num += 1
            rows.append('          </ol>')
        rows.append('        </div>')
        cols.append('\n'.join(rows))
    grid = '<div class="fftw-grid">\n' + '\n'.join(cols) + '\n      </div>\n    </div>\n  </section>'
    path = P('fire-for-the-week.html')
    h = open(path, encoding='utf-8').read()
    h = sub_once(r'<h1 class="fftw-hero-title">.*?</h1>', '<h1 class="fftw-hero-title">%s</h1>' % e(d['title']), h, 'hero title')
    h = sub_once(r'<blockquote class="fftw-hero-sc">.*?</blockquote>', '<blockquote class="fftw-hero-sc">%s</blockquote>' % e(d['scripture']), h, 'hero scripture')
    h = sub_once(r'<div class="fftw-hero-ref">.*?</div>', '<div class="fftw-hero-ref">%s</div>' % e(d['ref']), h, 'hero ref')
    h = sub_once(r'<div class="fftw-note">.*?</div>', '<div class="fftw-note">%d prayer points · %s · new set every Monday</div>' % (n, week_label(d)), h, 'note')
    h = sub_once(r'<div class="fftw-grid">.*?</section>', grid, h, 'prayer grid')
    open(path, 'w', encoding='utf-8').write(h)


def build_widget(d):
    path = P('js', 'fftw-widget.js')
    js = open(path, encoding='utf-8').read()
    q = lambda s: "'" + s.replace('\\', '\\\\').replace("'", "\\'") + "'"
    line = '  var THEME = { title: %s, scripture: %s, ref: %s };' % (q(d['title']), q(d['scripture']), q(d['ref']))
    js = sub_once(r'  var THEME = \{.*?\};', line, js, 'widget THEME')
    open(path, 'w', encoding='utf-8').write(js)


def build_pdf(d, out=None):
    from reportlab.lib.colors import HexColor
    from reportlab.lib.utils import simpleSplit, ImageReader
    from reportlab.pdfgen import canvas
    NAVY, GOLD, CREAM, INK, MUTE = HexColor('#142240'), HexColor('#c9952c'), HexColor('#f0e6d0'), HexColor('#2a2f3a'), HexColor('#8a95a8')
    W, H = 612, 792
    HEAD, FOOT = 106, 56
    X = [(30, 292), (318, 580)]  # column left edge, right edge
    IND = 20
    top, bottom = H - HEAD - 18, FOOT + 8

    def layout(fs, draw=None, keep=True):
        """Flow the sections down two columns. Returns False if they do not fit.
        keep=True moves a whole section to the second column instead of splitting it."""
        lead, gap, hgap = fs * 1.36, fs * 0.5, fs * 1.55
        col, y, num = 0, top, 1
        for s in d['sections']:
            first = True
            if keep and col == 0:
                wid = X[0][1] - X[0][0] - IND
                need = fs + 1 + hgap * 0.75 + sum(len(simpleSplit(p, 'Helvetica', fs, wid)) * lead + gap for p in s['points'])
                if y - need < bottom:
                    col, y = 1, top
            for i, p in enumerate(s['points']):
                lines = simpleSplit(p, 'Helvetica', fs, X[col][1] - X[col][0] - IND)
                need = len(lines) * lead + gap + ((fs + 1 + hgap * 0.75) if first else 0)
                if y - need < bottom:
                    col, y = col + 1, top
                    if col > 1:
                        return False
                    if not first:
                        first = 'cont'
                    lines = simpleSplit(p, 'Helvetica', fs, X[col][1] - X[col][0] - IND)
                if first:
                    label = s['heading'].upper() + (' (cont.)' if first == 'cont' else '')
                    if draw:
                        draw.setFillColor(GOLD); draw.setFont('Helvetica-Bold', fs + 1)
                        draw.drawString(X[col][0], y - fs, label)
                        w = draw.stringWidth(label, 'Helvetica-Bold', fs + 1)
                        draw.setStrokeColor(GOLD); draw.setLineWidth(0.8)
                        draw.line(X[col][0], y - fs - 3, X[col][0] + w, y - fs - 3)
                    y -= fs + 1 + hgap * 0.75
                    first = False
                if draw:
                    draw.setFillColor(NAVY); draw.setFont('Helvetica-Bold', fs)
                    draw.drawString(X[col][0], y - fs, '%d.' % num)
                    draw.setFillColor(INK); draw.setFont('Helvetica', fs)
                    for k, ln in enumerate(lines):
                        draw.drawString(X[col][0] + IND, y - fs - k * lead, ln)
                y -= len(lines) * lead + gap
                num += 1
            y -= hgap * 0.45
        return True

    best = None
    for keep in (True, False):
        fs = 9.6
        while fs > 8.2 and not layout(fs, keep=keep):
            fs = round(fs - 0.1, 1)
        if layout(fs, keep=keep) and (best is None or fs > best[0] + 0.3):
            best = (fs, keep)
    if not best:
        sys.exit('fftw.py: the set does not fit on one PDF page at a readable size; shorten some points')
    fs, keep = best

    out = out or P('files', 'fire-for-the-week.pdf')
    c = canvas.Canvas(out, pagesize=(W, H))
    c.setTitle('Fire for the Week: ' + d['title']); c.setAuthor('MFM Mega Region 2 USA')
    c.setSubject('Prayer points, ' + week_label(d).lower())
    c.setFillColor(NAVY); c.rect(0, H - HEAD, W, HEAD, stroke=0, fill=1)
    c.setFillColor(GOLD); c.rect(0, FOOT, 3.5, H - HEAD - FOOT, stroke=0, fill=1)
    c.drawImage(ImageReader(P('img', 'logo.png')), 30, H - HEAD + 19, 68, 68, mask='auto')
    cx = W / 2
    c.setFillColor(GOLD); c.setFont('Helvetica-Bold', 9); c.drawCentredString(cx, H - 22, 'FIRE FOR THE WEEK')
    ts = 25
    while c.stringWidth(d['title'], 'Helvetica-Bold', ts) > 380:
        ts -= 0.5
    c.setFillColor(CREAM); c.setFont('Helvetica-Bold', ts); c.drawCentredString(cx, H - 49, d['title'])
    c.setStrokeColor(GOLD); c.setLineWidth(1.2); c.line(cx - 27, H - 63, cx + 27, H - 63)
    c.setFillColor(CREAM); sl = simpleSplit(d['scripture'], 'Helvetica-Oblique', 9, 400)
    for k, ln in enumerate(sl):
        c.setFont('Helvetica-Oblique', 9); c.drawCentredString(cx, H - 81 - k * 12, ln)
    c.setFillColor(GOLD); c.setFont('Helvetica-Bold', 7.5)
    c.drawCentredString(cx, H - 81 - len(sl) * 12 - 2, '%s  ·  %s' % (d['ref'], week_label(d).upper()))
    layout(fs, c, keep)
    c.setFillColor(NAVY); c.rect(0, 0, W, FOOT, stroke=0, fill=1)
    c.setFillColor(GOLD); c.rect(0, FOOT - 1.5, W, 1.5, stroke=0, fill=1)
    c.setFont('Helvetica-Bold', 8); c.drawCentredString(cx, FOOT - 17, 'NEW PRAYER POINTS EVERY MONDAY')
    c.setFillColor(CREAM); c.setFont('Helvetica', 8.5)
    c.drawCentredString(cx, FOOT - 32, 'mfmmegaregion2usa.org/fire-for-the-week')
    c.setFillColor(MUTE); c.setFont('Helvetica', 6.5)
    c.drawCentredString(cx, 9, 'Mountain of Fire and Miracles Ministries  ·  Mega Region 2 USA  ·  mfmmegaregion2usa.org')
    c.linkURL('https://mfmmegaregion2usa.org/fire-for-the-week', (cx - 110, FOOT - 36, cx + 110, FOOT - 22))
    c.showPage(); c.save()
    return fs


def archive(d):
    path = P('data', 'fftw-archive.json')
    arch = [a for a in json.load(open(path, encoding='utf-8')) if a['week_of'] != d['week_of']]
    arch.append({k: d[k] for k in ('week_of', 'title', 'ref', 'theme_key')})
    arch.sort(key=lambda a: a['week_of'])
    open(path, 'w', encoding='utf-8').write('[\n' + ',\n'.join('  ' + json.dumps(a, ensure_ascii=False) for a in arch) + '\n]\n')


if __name__ == '__main__':
    d = load()
    if '--check' in sys.argv:
        print('ok'); sys.exit()
    build_html(d); build_widget(d); fs = build_pdf(d); archive(d)
    print('Fire for the Week built: %s (%s), PDF body %.1f pt' % (d['title'], week_label(d), fs))
