const {chromium}=require('playwright');const fs=require('fs');const {execFileSync}=require('child_process');
const pages=fs.readFileSync(process.env.PAGES||'pages.txt','utf8').trim().split('\n');const OUT=process.env.OUT||'st';fs.mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch();
for(const [tag,w,h,mob] of [['m',390,844,true],['d',1440,900,false]]){const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:mob,hasTouch:mob,reducedMotion:'reduce'});
 await c.addInitScript(()=>{try{localStorage.setItem('mfm-newsletter-subscribed','1')}catch(e){}});
 for(const pg of pages){const p=await c.newPage();try{await p.goto('http://localhost:8095'+pg,{waitUntil:'networkidle',timeout:25000})}catch(e){}
  await p.waitForTimeout(500);const H=await p.evaluate(()=>document.documentElement.scrollHeight);const name=(pg.replace(/\//g,'_')||'_')+'_'+tag;const parts=[];
  for(let y=0,i=0;y<H&&i<14;y+=h-60,i++){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(450);const f=`${OUT}/${name}_${String(i).padStart(2,'0')}.jpg`;await p.screenshot({path:f,type:'jpeg',quality:70});parts.push(f)}
  fs.writeFileSync(`${OUT}/${name}.list`,parts.join('\n'));await p.close();process.stdout.write('.')}
 await c.close()}await b.close();console.log('done')})();
