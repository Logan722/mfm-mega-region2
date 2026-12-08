// Standing check (Dawn, Dec 8 2026: "as long as it is readable"). Usage, server on :8095: node readability_qc.js <pages.txt> [out.tsv]   (needs pngjs: npm i pngjs in a scratch folder + NODE_PATH)
// Rows with "shadow" are helped by a text shadow: look at them by eye. Ignore span.yt-sr (screen-reader text).
// Readability scan: every visible text run measured against the real pixels behind it (photos, gradients, glass), WCAG 1.4.3.
// Two full-page shots: normal, then with all text made transparent. For each text element, the background is sampled
// from the second shot inside the element's text box; contrast is taken at the worst 10% of those pixels.
const { chromium } = require('playwright'); const fs = require('fs'); const { PNG } = require('pngjs');
const pages = fs.readFileSync(process.argv[2], 'utf8').trim().split('\n').filter(Boolean);
const sizes = [[390, 844, 'phone'], [1440, 900, 'desktop']];
const lum = (r, g, b) => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
const ratio = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
const url = p => 'http://localhost:8095' + (p === '/' ? '/index.html' : (p.endsWith('/') ? p + 'index.html' : (/\.\w+$/.test(p) ? p : p + '.html')));
const out = [];
(async () => {
  const b = await chromium.launch();
  for (const [w, h, t] of sizes) for (const pg of pages) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: t === 'phone', hasTouch: t === 'phone' });
    await ctx.addInitScript(() => { try { localStorage.setItem('mfm-newsletter-subscribed', '1'); } catch (e) {} });
    await ctx.route(/plausible|youtube\.com\/iframe|googletagmanager/, r => r.abort());
    const p = await ctx.newPage();
    try {
      await p.goto(url(pg), { waitUntil: 'load', timeout: 30000 }); await p.waitForTimeout(1500);
      await p.evaluate(async () => { await document.fonts.ready; for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise(r => setTimeout(r, 50)); } scrollTo(0, 0); });
      // freeze motion so both shots line up
      await p.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}' });
      await p.waitForTimeout(800);
      const items = await p.evaluate(() => {
        const vis = e => { for (let n = e; n && n !== document; n = n.parentElement) { const s = getComputedStyle(n); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .2) return false; } return true; };
        const res = []; let k = 0;
        for (const e of document.querySelectorAll('body *')) {
          if (/^(SCRIPT|STYLE|NOSCRIPT|SVG|PATH|OPTION|TEXTAREA|INPUT)$/i.test(e.tagName)) continue;
          const tn = [...e.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim().length > 1); if (!tn.length) continue;
          if (e.closest('.sr-only,.skip-link,[aria-hidden="true"]')) continue; if (!vis(e)) continue;
          const rg = document.createRange(); rg.selectNodeContents(tn[0]); const r0 = rg.getBoundingClientRect(); let L0 = r0.left, T0 = r0.top, R0 = r0.right, B0 = r0.bottom;
          for (let n = e.parentElement; n && n !== document.body; n = n.parentElement) { const cs = getComputedStyle(n); if (/(hidden|auto|scroll|clip)/.test(cs.overflowX + cs.overflowY)) { const q = n.getBoundingClientRect(); L0 = Math.max(L0, q.left); T0 = Math.max(T0, q.top); R0 = Math.min(R0, q.right); B0 = Math.min(B0, q.bottom); } }
          const r = { left: L0, top: T0, width: R0 - L0, height: B0 - T0 }; if (r.width < 6 || r.height < 6) continue;
          const s = getComputedStyle(e); let op = 1; for (let n = e; n && n !== document.documentElement; n = n.parentElement) op *= +getComputedStyle(n).opacity;
          const fill = s.webkitTextFillColor && s.webkitTextFillColor !== s.color ? s.webkitTextFillColor : s.color;
          if (/transparent|rgba\(0, 0, 0, 0\)/.test(fill) || s.backgroundClip === 'text' || s.webkitBackgroundClip === 'text') continue; // gradient text: judged by eye
          e.setAttribute('data-rq', k);
          const er = e.getBoundingClientRect(); res.push({ ex: er.left + scrollX, ey: er.top + scrollY, k: k++, x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height, c: fill, op, fs: parseFloat(s.fontSize), fw: +s.fontWeight || 400, sh: s.textShadow !== 'none', txt: tn[0].textContent.trim().replace(/\s+/g, ' ').slice(0, 45), tag: e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/)[0] : '') });
        }
        return res;
      });
      const H = await p.evaluate(() => document.documentElement.scrollHeight);
      if (H > 16000) { out.push(t + '\t' + pg + '\tSKIP very long page ' + H); await ctx.close(); continue; }
      const shot2 = PNG.sync.read(await (await p.evaluate(() => { for (const e of document.querySelectorAll('body, body *')) { e.style.setProperty('color', 'transparent', 'important'); e.style.setProperty('-webkit-text-fill-color', 'transparent', 'important'); e.style.setProperty('text-shadow', 'none', 'important'); e.style.setProperty('text-decoration-color', 'transparent', 'important'); } }), p.screenshot({ fullPage: true })));
      const moved = new Set(await p.evaluate((its) => its.filter(it => { const e = document.querySelector('[data-rq="' + it.k + '"]'); if (!e) return true; const r = e.getBoundingClientRect(); return Math.abs(r.left + scrollX - it.ex) > 2 || Math.abs(r.top + scrollY - it.ey) > 2; }).map(it => it.k), items));
      for (const it of items) { if (moved.has(it.k)) continue;
        const m = it.c.match(/[\d.]+/g).map(Number); const [r, g, bl, a = 1] = m; const alpha = a * it.op;
        const xs = Math.max(0, Math.floor(it.x)), xe = Math.min(shot2.width - 1, Math.ceil(it.x + it.w)), ys = Math.max(0, Math.floor(it.y)), ye = Math.min(shot2.height - 1, Math.ceil(it.y + it.h));
        if (xe <= xs || ye <= ys) continue; const L = [];
        const step = Math.max(1, Math.floor(Math.sqrt((xe - xs) * (ye - ys) / 400)));
        for (let y = ys; y <= ye; y += step) for (let x = xs; x <= xe; x += step) { const i = (y * shot2.width + x) * 4; const R = shot2.data[i], G = shot2.data[i + 1], B = shot2.data[i + 2];
          const fr = r * alpha + R * (1 - alpha), fg = g * alpha + G * (1 - alpha), fb = bl * alpha + B * (1 - alpha); L.push(ratio(lum(fr, fg, fb), lum(R, G, B))); }
        L.sort((x, y) => x - y); const worst = L[Math.floor(L.length * 0.2)], med = L[Math.floor(L.length / 2)];
        const large = it.fs >= 24 || (it.fs >= 18.66 && it.fw >= 700); const need = large ? 3 : 4.5;
        if (worst < need) out.push([t, pg, worst.toFixed(2), med.toFixed(2), need, it.sh ? 'shadow' : '', it.fs + 'px', it.tag, it.c, '"' + it.txt + '"'].join('\t'));
      }
    } catch (e) { out.push(t + '\t' + pg + '\tFAIL ' + e.message.slice(0, 100)); }
    await ctx.close(); process.stdout.write('.');
  }
  fs.writeFileSync(process.argv[3] || 'readability.tsv', out.join('\n')); console.log('\ndone', out.length); await b.close();
})();
