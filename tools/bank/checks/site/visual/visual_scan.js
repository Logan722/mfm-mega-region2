// Intensive visual scan: screenshots + icon contrast + icon group consistency + broken images + overflow + axe contrast
const {chromium}=require('playwright');const fs=require('fs');
const axeSrc=fs.readFileSync(process.env.AXE||require.resolve('axe-core/axe.min.js'),'utf8');
const BASE='http://localhost:8095', OUT=process.env.OUT||'out';
const pages=fs.readFileSync('pages.txt','utf8').trim().split('\n');
const sizes=[['m',390,844,true],['d',1440,900,false]];
fs.mkdirSync(OUT,{recursive:true});
const check=()=>{
  const L=c=>{const m=c.match(/[\d.]+/g);if(!m)return null;const [r,g,b,a=1]=m.map(Number);const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return {l:.2126*f(r)+.7152*f(g)+.0722*f(b),a,c};};
  const ratio=(x,y)=>{const a=Math.max(x.l,y.l),b=Math.min(x.l,y.l);return (a+.05)/(b+.05)};
  const vis=e=>{const r=e.getBoundingClientRect();const s=getComputedStyle(e);return r.width>2&&r.height>2&&s.visibility!=='hidden'&&s.display!=='none'&&+s.opacity>0.05};
  const bgOf=e=>{let n=e;while(n&&n!==document.documentElement){const s=getComputedStyle(n);if(s.backgroundImage&&s.backgroundImage!=='none')return {complex:s.backgroundImage.slice(0,60),el:n};const c=L(s.backgroundColor);if(c&&c.a>0.6)return {c,el:n};n=n.parentElement;}return {c:L('rgb(255,255,255)'),el:document.body}};
  const path=e=>{const p=[];let n=e;for(let i=0;i<4&&n&&n!==document.body;i++){p.unshift(n.tagName.toLowerCase()+(n.id?'#'+n.id:'')+(n.className&&typeof n.className==='string'?'.'+n.className.trim().split(/\s+/).slice(0,2).join('.'):''));n=n.parentElement}return p.join('>')};
  const out={icons:[],groups:[],imgs:[],overflow:[],text:[]};
  // icons
  document.querySelectorAll('a svg, button svg').forEach(svg=>{if(!vis(svg))return;const sh=svg.querySelector('path,circle,rect,polygon,use');if(!sh)return;const st=getComputedStyle(sh);let paint=st.fill!=='none'&&!/url/.test(st.fill)?st.fill:st.stroke;if(!paint||paint==='none')return;const fg=L(paint);if(!fg)return;const bg=bgOf(svg.parentElement);const r=svg.getBoundingClientRect();
    if(bg.complex){out.icons.push({p:path(svg),w:Math.round(r.width),fg:paint,bg:'complex '+bg.complex,ratio:null});return}
    const rt=ratio(fg,bg.c);if(rt<3)out.icons.push({p:path(svg),w:Math.round(r.width),fg:paint,bg:bg.c.c,ratio:+rt.toFixed(2),y:Math.round(r.top+scrollY)})});
  // groups: containers with >=2 links containing svgs (social rows)
  const seen=new Set();document.querySelectorAll('a svg').forEach(svg=>{const a=svg.closest('a');const g=a&&a.parentElement;if(!g||seen.has(g))return;const as=[...g.children].filter(x=>x.tagName==='A'&&x.querySelector('svg')&&vis(x));if(as.length<2)return;seen.add(g);
    const rs=as.map(a=>{const s=a.querySelector('svg').getBoundingClientRect(),b=a.getBoundingClientRect();return{sw:Math.round(s.width),sh:Math.round(s.height),bw:Math.round(b.width),bh:Math.round(b.height),cy:Math.round(b.top+b.height/2),bg:getComputedStyle(a).backgroundColor,label:(a.getAttribute('aria-label')||a.textContent).trim().slice(0,30)}});
    const ws=rs.map(r=>r.sw),bw=rs.map(r=>r.bw),cy=rs.map(r=>r.cy);const sp=x=>Math.max(...x)-Math.min(...x);
    const bgs=new Set(rs.map(r=>r.bg));
    if(sp(ws)>3||sp(bw)>4||sp(cy)>3||bgs.size>1)out.groups.push({p:path(g),rs})});
  document.querySelectorAll('img').forEach(i=>{if(i.complete&&i.naturalWidth===0&&vis(i))out.imgs.push(i.currentSrc||i.src)});
  if(document.documentElement.scrollWidth>innerWidth+1)out.overflow.push(document.documentElement.scrollWidth);
  document.querySelectorAll('body *').forEach(e=>{if(e.children.length===0){const r=e.getBoundingClientRect();if(r.right>innerWidth+2&&r.width>0&&vis(e)&&getComputedStyle(e).position!=='fixed')out.overflow.push(path(e)+' right='+Math.round(r.right))}});
  const T=document.body.innerText;['coming soon','lorem','TODO','undefined','NaN','[object'].forEach(w=>{if(T.includes(w))out.text.push(w)});
  return out};
(async()=>{const b=await chromium.launch();const report={};
for(const [tag,w,h,mob] of sizes){const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:mob,hasTouch:mob});
 await c.addInitScript(()=>{try{localStorage.setItem('mfm-newsletter-subscribed','1')}catch(e){}});
 for(const pg of pages){const p=await c.newPage();const bad=[];p.on('response',r=>{if(r.status()>=400&&r.url().startsWith('http://localhost'))bad.push(r.status()+' '+r.url().replace('http://localhost:8095',''))});
  try{await p.goto(BASE+pg,{waitUntil:'networkidle',timeout:30000})}catch(e){}
  await p.evaluate(async()=>{await document.fonts.ready;for(let y=0;y<document.body.scrollHeight;y+=600){scrollTo(0,y);await new Promise(r=>setTimeout(r,60))}scrollTo(0,0)});await p.waitForTimeout(700);
  const r=await p.evaluate(check);await p.addScriptTag({content:axeSrc});
  r.axe=await p.evaluate(async()=>{const x=await axe.run(document,{runOnly:['color-contrast','image-alt','link-name','button-name']});return x.violations.map(v=>({id:v.id,n:v.nodes.length,t:v.nodes.slice(0,6).map(n=>n.target.join(' ')+' | '+(n.any[0]&&n.any[0].message||'').slice(0,110))}))});
  r.http=bad;const name=(pg.replace(/\//g,'_')||'_')+'_'+tag;
  await p.screenshot({path:`${OUT}/${name}.jpg`,fullPage:true,type:'jpeg',quality:70});
  report[name]=r;await p.close();process.stdout.write('.');}
 await c.close();}
fs.writeFileSync(OUT+'/report.json',JSON.stringify(report,null,1));await b.close();console.log('\ndone');})();
