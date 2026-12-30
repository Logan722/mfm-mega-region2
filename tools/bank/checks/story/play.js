const { chromium } = require('playwright');
// AT=<ISO time> runs this check as if it were that moment (e.g. after the Play & Grow launch lock opens)
const __ctx = async (br, o) => { const c = await br.newContext(o); if (process.env.AT) await c.clock.install({ time: new Date(process.env.AT) }); return c; };

const OUTDIR=process.env.OUT||require('fs').mkdtempSync(require('path').join(require('os').tmpdir(),'story-shots-'));
const W=+process.env.W||1280,H=+process.env.H||900,tag=process.env.T||'d',CH=process.env.CH||'joseph-2';
const RIGHT={
 'furnace-1':['Fall down and worship the golden image','Our God whom we serve','Still not serve the king’s gods or worship the image','Seven times more','Four'],
 'caleb-1':['The fruit of the land','Between two men on a staff','“Let us go up at once, and possess it.”','He had another spirit and followed the LORD fully','Eighty-five years old'],
 'esther-1':['A hundred and twenty-seven','Mordecai','Nothing but what Hegai appointed','The royal crown','In the book of the chronicles before the king'],
 'esther-3':['The golden sceptre','Fifty cubits','Nothing had been done for him','Haman','Haman'],
 'esther-4':['Letters to reverse the letters devised by Haman','A hundred and twenty-seven','Blue and white','It was turned to the contrary','Joy'],
 'hur-1':['The rod of God','Aaron and Hur','Amalek prevailed','Until the going down of the sun','Jehovah-nissi'],
 'pentecost-1':['A rushing mighty wind','Cloven tongues like as of fire','Every man heard them speak in his own language','Joel','About three thousand'],
 'esther-2':['Mordecai','His ring','Sackcloth with ashes','“…for such a time as this?”','Three days, night and day'],
 'ebedmelech-1':['He sank in the mud','Ebed-melech the Ethiopian','Thirty','Old rags and worn-out clothes','Because he put his trust in the LORD'],
 'jericho-1':['“See, I have given into thine hand Jericho.”','Seven trumpets of rams’ horns','Not to shout or make any noise until he told them','Once','The wall fell down flat'],
 'elijah-3':['Under a juniper tree','“Arise and eat”','Forty days and forty nights','A still small voice','Seven thousand'],
 'elijah-4':['“I will not leave thee”','His mantle','A double portion of Elijah’s spirit','By a whirlwind','The waters parted'],
 'jabez-1':['Because she bare him with sorrow','He was more honourable than his brethren','The God of Israel','Enlarge it','He granted him that which he requested'],
 'babel-1':['In the land of Shinar','Brick','To make them a name','He confounded their language','Babel'],
 'elijah-2':['“How long halt ye between two opinions?”','The God who answered by fire','Twelve','The fire of the LORD fell and burned up everything, even the water','A little cloud out of the sea, like a man’s hand'],
 'elijah-1':['There would be no dew nor rain except at his word','The ravens','A handful of meal in a barrel and a little oil in a cruse','They would last until the LORD sent rain','“Now by this I know that thou art a man of God, and that the word of the LORD in thy mouth is truth.”'],
 'joseph-1':['He told his brothers','The sun, the moon and eleven stars','Reuben','Nothing. It was empty','Twenty pieces'],
 'joseph-2':['Potiphar, captain of the guard','The LORD blessed it for Joseph’s sake','He refused, because it would be sin against God','He put him into the prison','All the prisoners in the prison'],
 'christmas-1':['JESUS','Because he would save his people from their sins','In a manger','A babe wrapped in swaddling clothes, lying in a manger','In a house, with Mary his mother'],
 'joseph-3':['“Do not interpretations belong to God?”','The birds','No. He forgot him for two full years','“It is not in me: God shall give Pharaoh an answer of peace.”','Seven years of famine'],
 'joseph-4':['To buy corn, because of the famine','The dreams he had dreamed of them','Simeon','Stay as a bondman in Benjamin’s place','God'],
 'joseph-5':['Fear not to go down into Egypt','One hundred and thirty years','Ephraim, the younger','With his fathers, in the cave of Machpelah in Canaan','“God meant it unto good.”'],
 'david-1':['The heart','Out keeping the sheep','The Spirit of the LORD','His armourbearer','Saul was refreshed, and was well'],
 'david-2':['Forty days, morning and evening','The paw of the lion and the paw of the bear','Five','In the name of the LORD of hosts','A sling and a stone'],
 'david-3':['His robe, his sword and his bow','“Saul hath slain his thousands, and David his ten thousands.”','David slipped away, and the javelin went into the wall','Go thy way: for the LORD hath sent thee away','“Go in peace.”'],
 'david-4':['In the wilderness of En-gedi','The skirt of Saul’s robe','Saul was the LORD’s anointed','“Thou art more righteous than I.”','With good: he spared his life'],
 'noah-1':['An ark of gopher wood','Two and two, the male and the female','Forty days and forty nights','An olive leaf','God’s covenant: the waters shall no more become a flood'],
 'daniel-1':['Not to defile himself with the king’s meat and wine','Ten days','Fairer and fatter than all the others','God','Ten times better than all the magicians and astrologers'],
 'daniel-2':['Tell him the dream and its interpretation','They desired mercies of the God of heaven','There is a God in heaven that revealeth secrets','A great mountain that filled the whole earth','“Your God is a God of gods, and a Lord of kings”'],
 'daniel-3':['The golden and silver vessels from the temple in Jerusalem','No, they could not read it','The queen','“Let thy gifts be to thyself.”','Thou art weighed in the balances, and art found wanting'],
 'daniel-4':['He was faithful','Three times a day','“Thy God whom thou servest continually, he will deliver thee.”','God sent his angel','Because he believed in his God'],
 'maid-1':['To the prophet that is in Samaria','Go and wash in Jordan seven times','His servants','Seven times','“Now I know that there is no God in all the earth, but in Israel.”'],
 'redsea-1':['“Fear ye not, stand still, and see the salvation of the LORD.”','Behind Israel, between them and the Egyptians','A strong east wind all that night','Upon the dry ground, with the waters a wall on each side','A timbrel']}[CH];
(async()=>{const b=await chromium.launch();const c=await __ctx(b, {viewport:{width:W,height:H},isMobile:W<500,hasTouch:W<500});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto(process.env.BASE ? `${process.env.BASE}/stories/${CH}.html` : `file://${process.env.MFM_REPO||require("path").resolve(__dirname,"../../../..")}/stories/${CH}.html`);await p.waitForTimeout(600);
const box=p.locator('.box');let n=0;const shot=async(name)=>{await box.screenshot({path:OUTDIR+'/'+`${tag}-${String(++n).padStart(2,'0')}-${name}.png`})};
await shot('title');await p.click('#start');
let qn=0,t0=Date.now(),lastShot=0,miss=[];
while(Date.now()-t0<+(process.env.MAX||300000)){
 await p.waitForTimeout(350);
 const st=await p.evaluate(()=>({q:document.getElementById('q').classList.contains('on'),ans:!!document.querySelector('#q button[disabled]'),act:document.getElementById('act').classList.contains('on')?document.getElementById('act').textContent:'',end:document.getElementById('end').classList.contains('on'),cap:document.getElementById('cap').classList.contains('on')?document.getElementById('cap').textContent.slice(0,30):'',bub:document.getElementById('bub').classList.contains('on')?document.getElementById('bub').textContent.slice(0,30):'',tap:document.querySelectorAll('.tapme').length}));
 if(st.end){await p.waitForTimeout(800);await shot('end');await p.click('[data-r="1"]');await p.waitForTimeout(400);await shot('end-prayer');await p.click('#amen');await p.waitForTimeout(300);await shot('end-next');break}
 if(st.q&&!st.ans){qn++;await shot('q'+qn);
   const btns=p.locator('#q .opts button');const k=await btns.count();const texts=await btns.allTextContents();
   let idx=texts.findIndex(x=>RIGHT.includes(x));if(idx<0){miss.push(texts.join('|'));idx=0}if(qn===2)idx=(idx+1)%k;await btns.nth(idx).click();await p.waitForTimeout(700);await shot('q'+qn+'-fb');await p.waitForTimeout(1500);await p.mouse.click(W/2,60);continue}
 if(st.tap){await shot('tap');await p.waitForTimeout(1200);const els=p.locator('.tapme');const k=await els.count();if(k){await els.first().click({force:true});await p.waitForTimeout(700);if(k===3)await shot('tap-mid')}continue}
 if(st.act.includes('walk')){await shot('walk-start');const a=p.locator('#act');const bb=await a.boundingBox();await p.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2);await p.mouse.down();await p.waitForTimeout(3500);await shot('walk-mid');await p.mouse.up();await p.waitForTimeout(400);continue}
 if(st.act){await shot('act');await p.click('#act');await p.waitForTimeout(1300);await shot('act-after');continue}
 if((st.cap||st.bub)&&Date.now()-lastShot>2500){lastShot=Date.now();await shot((st.bub?'say':'nar'));}
 if(st.cap||st.bub){await p.waitForTimeout(900);await p.mouse.click(W/2,60)}
}
const fin=await p.evaluate(()=>document.querySelector('#end .score')?.textContent||'');
console.log(CH,'questions',qn,'final',fin,'miss',JSON.stringify(miss),'errors',JSON.stringify(errs),'secs',Math.round((Date.now()-t0)/1000));await b.close()})();
