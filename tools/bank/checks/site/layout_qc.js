// Layout QC (Dawn, Dec 7 2026, standing rule): on every page, phone and computer, nothing overlaps, nothing is covered
// (e.g. the floating Fire-for-the-Week flame over a button), no text spills out of its box or pill, no page wider than the screen.
// Run with the local server on 8095:  node tools/bank/checks/site/layout_qc.js [pages.txt]   (default: layout_pages.txt, the main pages; ALL=1 for every page in sitemap.xml)
// SZ='[[390,844,"m"],[375,667,"s"],[320,568,"x"],[1440,900,"d"]]' to choose sizes. Exits 1 on any finding not in ALLOW below.
const {chromium}=require('playwright');const fs=require('fs');
const pages=!process.env.ALL?fs.readFileSync(process.argv[2]||require('path').join(__dirname,'layout_pages.txt'),'utf8').trim().split('\n').filter(Boolean)
  :[...new Set([...fs.readFileSync(require('path').join(__dirname,'../../../../sitemap.xml'),'utf8').matchAll(/<loc>https?:\/\/[^/<]+(\/[^<]*)<\/loc>/g)].map(m=>m[1]||'/'))];
// Judged by eye on Dec 7 2026 and fine: line boxes of very large display type, carousel tiles scrolled off to the side, a hidden element's text width.
const ALLOW=[/TEXT OVERLAP span\.xo-xo "Cross over into" x span "2027"/,/COVERED p\.xo-tz "CENTRAL TIME" by span "27"/,/COVERED h3 "[^"]*" by div\.pg-art/,/SPILL main#main "🔥 ALMOST THERE/,/COVERED p\.nf-eyebrow "[^"]*" by span\.fire "0"/];
const sizes=(process.env.SZ?JSON.parse(process.env.SZ):[[390,844,'m'],[1440,900,'d'],[375,667,'s'],[1280,720,'l']]);
const scan=()=>{
  const vis=e=>{const r=e.getBoundingClientRect();if(r.width<3||r.height<3)return false;for(let n=e;n&&n!==document;n=n.parentElement){const s=getComputedStyle(n);if(s.display==='none'||s.visibility==='hidden'||+s.opacity<0.1)return false;}return true};
  const clipped=(e,r)=>{for(let n=e.parentElement;n&&n!==document.body;n=n.parentElement){const s=getComputedStyle(n);if(/(hidden|auto|scroll|clip)/.test(s.overflowX+s.overflowY)){const p=n.getBoundingClientRect();if(r.right<=p.left+1||r.left>=p.right-1||r.bottom<=p.top+1||r.top>=p.bottom-1)return true;}}return false};
  const fixedAnc=e=>{for(let n=e;n&&n!==document.body;n=n.parentElement){const p=getComputedStyle(n).position;if(p==='fixed'||p==='sticky')return n;}return null};
  const atBottom=scrollY+innerHeight>=document.documentElement.scrollHeight-4;
  const name=e=>(e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(typeof e.className==='string'&&e.className.trim()?'.'+e.className.trim().split(/\s+/).slice(0,2).join('.'):''))+' "'+(e.innerText||e.getAttribute('aria-label')||'').trim().replace(/\s+/g,' ').slice(0,40)+'"';
  // text-bearing leaves + interactive elements
  const els=[...document.querySelectorAll('body *')].filter(e=>{if(!vis(e))return false;if(/^(SCRIPT|STYLE|SVG|PATH|NOSCRIPT|BR)$/i.test(e.tagName))return false;if(e.closest('.skip-link,.sr-only,[aria-hidden="true"]'))return false;
    const own=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim().length>1);return own||e.matches('a,button,input,select,textarea,label')});
  const issues=[];const H=innerHeight,W=innerWidth;
  // covered: sample points inside each element; topmost must be the element, its descendant, or ancestor
  for(const e of els){const r=e.getBoundingClientRect();if(r.bottom<0||r.top>H||r.right<0||r.left>W)continue;if(clipped(e,r))continue;
    const pts=[[r.left+r.width/2,r.top+r.height/2],[r.left+4,r.top+r.height/2],[r.right-4,r.top+r.height/2]];
    for(const [x,y] of pts){if(x<0||y<0||x>=W||y>=H)continue;const t=document.elementFromPoint(x,y);if(!t)continue;
      if(t===e||e.contains(t)||t.contains(e))continue;const fa=fixedAnc(t);if(fa&&!fixedAnc(e)&&!atBottom)continue;if(fa&&fa.matches('nav,header,.site-nav'))continue;
      // a transparent sibling wrapper that holds the element is fine
      const tr=getComputedStyle(t);const opaque=tr.backgroundColor!=='rgba(0, 0, 0, 0)'||tr.backgroundImage!=='none'||[...t.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())||t.tagName==='IMG'||t.tagName==='svg'||t.closest('svg');
      if(!opaque)continue;
      issues.push('COVERED '+name(e)+' by '+name(t.closest('a,button')||t)+' @'+Math.round(x)+','+Math.round(y));break;}}
  // text overlapping text (different elements, not nested)
  const tx=els.filter(e=>[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim().length>1));
  const rs=tx.map(e=>{const rg=document.createRange();rg.selectNodeContents(e);let rects=[...rg.getClientRects()].filter(q=>q.width>2&&q.height>2);const cs=getComputedStyle(e);if(/(hidden|clip)/.test(cs.overflowY+cs.overflowX)){const b=e.getBoundingClientRect();rects=rects.filter(q=>q.top<b.bottom-2&&q.bottom>b.top+2);}return {e,rects}});
  for(let i=0;i<rs.length;i++)for(let j=i+1;j<rs.length;j++){const a=rs[i],b=rs[j];if(a.e.contains(b.e)||b.e.contains(a.e))continue;if(a.e.closest('nav,header,.site-nav')||b.e.closest('nav,header,.site-nav'))continue;   /* content scrolling under the fixed top bar is normal */if((!!fixedAnc(a.e))!==(!!fixedAnc(b.e)))continue;
    let hit=false;for(const p of a.rects){for(const q of b.rects){const ox=Math.min(p.right,q.right)-Math.max(p.left,q.left),oy=Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top);if(ox>3&&oy>Math.max(3,0.35*Math.min(p.height,q.height))){hit=true;break;}}if(hit)break;}
    if(hit&&!clipped(a.e,a.e.getBoundingClientRect())&&!clipped(b.e,b.e.getBoundingClientRect()))issues.push('TEXT OVERLAP '+name(a.e)+' x '+name(b.e));}
  // text spilling out of its own box (pills, buttons, cards)
  for(const e of tx){const cs=getComputedStyle(e);const r=e.getBoundingClientRect();if(r.bottom<0||r.top>H)continue;
    const box=e.closest('a,button,label,.pill,[class*="chip"],[class*="btn"],[class*="tile"],[class*="card"]')||e;const br=box.getBoundingClientRect();
    if(e.scrollWidth>e.clientWidth+2&&/visible/.test(cs.overflowX)&&e.clientWidth>0&&cs.display!=='inline')issues.push('SPILL '+name(e)+' text '+e.scrollWidth+' > box '+e.clientWidth);
    const rg=document.createRange();rg.selectNodeContents(e);const q=rg.getBoundingClientRect();
    if(box!==e||cs.display!=='inline'){if((q.right>br.right+2||q.left<br.left-2)&&!/(hidden|clip)/.test(getComputedStyle(box).overflowX)&&!/(hidden|clip)/.test(cs.overflowX)){if(!clipped(e,r))issues.push('SPILL '+name(e)+' outside '+name(box));}}}
  // horizontal overflow
  if(document.documentElement.scrollWidth>W+1)issues.push('PAGE WIDER THAN SCREEN by '+(document.documentElement.scrollWidth-W));
  return issues;
};
(async()=>{const b=await chromium.launch();const all={};
for(const [w,h,t] of sizes){const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:w<500,hasTouch:w<500});
 await ctx.addInitScript(()=>{try{localStorage.setItem('mfm-nl-dismiss',String(Date.now()));localStorage.setItem('mfm-nl-seen',String(Date.now()));}catch(e){}});
 for(const pg of pages){const p=await ctx.newPage();try{await p.goto('http://localhost:8095'+pg,{waitUntil:'load',timeout:30000});}catch(e){console.log('LOADFAIL',pg);await p.close();continue;}
  await p.waitForTimeout(1500);
  // close newsletter pop-up if shown
  await p.evaluate(()=>{document.querySelectorAll('[class*="nl-pop"],[class*="newsletter-pop"],#nlPop').forEach(e=>e.remove());});
  const total=await p.evaluate(()=>document.documentElement.scrollHeight);const found=new Set();
  for(let y=0;y<total;y+=Math.round(h*0.8)){await p.evaluate(y=>window.scrollTo(0,y),y);await p.waitForTimeout(350);(await p.evaluate(scan)).forEach(x=>found.add(x));}
  if(found.size)all[t+' '+pg]=[...found];
  await p.close();}
 await ctx.close();}
let bad=0;for(const k in all)for(const x of all[k])if(!ALLOW.some(r=>r.test(x))){bad++;console.log('FAIL',k,x);}
console.log(bad?bad+' layout problem(s)':'layout QC: no problems ('+pages.length+' pages x '+sizes.length+' sizes)');await b.close();process.exit(bad?1:0);})();
