// Bible Catch QC (Dec 2 2026): plays 3 rounds with a bot that chases the right words. LV=k|e|n|c TAG=d|m MISS=0..1 (share of moves toward a wrong word).
const { chromium } = require('playwright');
const OUT=require('os').tmpdir();
const LV=process.env.LV||'n', TAG=process.env.TAG||'d', MISS=+(process.env.MISS||0);
(async()=>{const b=await chromium.launch();const mob=TAG==='m';
const ctx=await b.newContext({viewport:mob?{width:390,height:844}:{width:1440,height:900},isMobile:mob,hasTouch:mob});
await ctx.addInitScript(()=>{try{localStorage.setItem('mfm-newsletter-subscribed','1')}catch(e){}});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/leaderboard|live-status|Failed to load/.test(m.text()))errs.push(m.text())});
await p.goto('http://localhost:8095/play.html',{waitUntil:'networkidle'});await p.waitForTimeout(700);
const tile=await p.$('.gt[data-game="catch"]'); console.log('tile', !!tile, tile? await tile.isVisible():'');
await p.evaluate(()=>{window.PG.set(null);window.PG.start('catch');});await p.waitForTimeout(500);
await p.screenshot({path:`${OUT}/ct-${TAG}-0.png`});
await p.click('#play-app [data-m=solo], #play-app .gx-mode:not(.team)');await p.waitForTimeout(400);
const sk=await p.$('#play-app .st-skip'); if(sk && await sk.isVisible() && !(await p.$('#play-app [data-lv]'))) {await sk.click();await p.waitForTimeout(300);}
await p.waitForSelector('#play-app [data-lv]');await p.screenshot({path:`${OUT}/ct-${TAG}-lv.png`});
await p.click(`#play-app [data-lv="${LV}"]`);await p.waitForSelector('#play-app .ct-go');await p.screenshot({path:`${OUT}/ct-${TAG}-ready.png`});
for(let r=0;r<3;r++){
  await p.click('#play-app .ct-go'); await p.waitForSelector('#play-app .ct-area');
  const good=await p.evaluate(()=>{const s=window.PG.get();return s.list[s.i].good;});
  let shot=false;const t0=Date.now();
  while(!(await p.$('#play-app .ct-rev')) && Date.now()-t0<90000){
    const st=await p.evaluate((good)=>{const a=document.querySelector('#play-app .ct-area');if(!a)return null;const ar=a.getBoundingClientRect();
      const ds=[...a.querySelectorAll('.ct-d')].map(d=>{const r=d.getBoundingClientRect();return {t:d.textContent,ok:good.includes(d.textContent),x:r.left+r.width/2,y:r.bottom}});
      return {ar:{l:ar.left,t:ar.top,w:ar.width,h:ar.height},ds};},good);
    if(!st)break;
    const tgt=st.ds.filter(d=>d.ok).sort((a,b)=>b.y-a.y)[0];
    let x= tgt? tgt.x : st.ar.l+st.ar.w/2;
    if(MISS && Math.random()<MISS){ const bad=st.ds.filter(d=>!d.ok).sort((a,b)=>b.y-a.y)[0]; if(bad) x=bad.x; }
    await p.mouse.move(x, st.ar.t+st.ar.h-30);
    if(!shot && st.ds.length>=3){await p.screenshot({path:`${OUT}/ct-${TAG}-play${r}.png`});shot=true;}
    await p.waitForTimeout(40);
  }
  await p.waitForTimeout(400); await p.screenshot({path:`${OUT}/ct-${TAG}-rev${r}.png`,fullPage:false});
  const s=await p.evaluate(()=>{const s=window.PG.get();return {got:s.round.gotN||0,n:s.round.nGood,wrong:s.round.wrong,pts:s.pts}});console.log('round',r,JSON.stringify(s));
  await p.click('#play-app .ct-next'); await p.waitForTimeout(400);
}
await p.waitForSelector('#play-app .gx-res'); await p.waitForTimeout(600); await p.screenshot({path:`${OUT}/ct-${TAG}-res.png`});
const s=await p.evaluate(()=>{const s=window.PG.get();return {score:s.score,n:s.n,pts:s.pts,lb:s.lb}});console.log('end',JSON.stringify(s),'errs',errs);
await b.close();})();
