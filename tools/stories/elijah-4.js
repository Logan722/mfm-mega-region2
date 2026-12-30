//@@meta
{"ch":"elijah-4","name":"Elijah","num":4,"ctitle":"The Chariot of Fire","ref":"2 Kings 2","verses":"2 Kings 2:1–15","plain":true,"min":8,"desc":"Play the end of Elijah’s story from 2 Kings 2 as an animated storybook: Elisha will not leave Elijah, the Jordan divides, Elisha asks for a double portion, a chariot of fire appears, and Elijah goes up by a whirlwind into heaven. Answer as the story unfolds and lift your branch on the Play &amp; Grow leaderboard.","seo":"Elijah and the Chariot of Fire: Animated Bible Story (2 Kings 2)"}
//@@look
const COAT=['#c8312b','#e9a826','#2f6fd0','#2e9b57','#7a3fa0','#e8662a'];
const LOOK={
 elijah:{name:'Elijah',skin:'#a8714a',robe:'#7a5a3a',sash:'#3b2414',wrap:'#d2c19a',band:'#3b2414',beard:'long',bc:'#2e1d12',cls:'b1'},
 elisha:{name:'Elisha',skin:'#9c6a47',robe:'#2f6f8f',sash:'#e9d9b0',wrap:'#e7dcc4',band:'#2f4f6f',beard:'short',bc:'#20150d',cls:'b2'},
 s1:{name:'The sons of the prophets',skin:'#b07a52',robe:'#c46a2b',sash:'#3b2a1a',wrap:'#c9b78e',band:'#2a1d12',beard:'short',bc:'#2a1a10',cls:'b4'},
 s2:{name:'The sons of the prophets',skin:'#9a6844',robe:'#3e6b46',sash:'#e9d9b0',wrap:'#d2c19a',band:'#2a1d12',beard:'short',bc:'#20150d',cls:'b3'},
 s3:{name:'The sons of the prophets',skin:'#a87550',robe:'#7a3f5a',sash:'#e9a826',wrap:'#efe3c8',band:'#2a1d12',cls:'b2'}
};
const DEFS_X=`<radialGradient id="godL" cx=".5" cy=".3" r=".6"><stop offset="0" stop-color="#fff6d0" stop-opacity=".95"/><stop offset=".5" stop-color="#ffe08a" stop-opacity=".45"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient>`;
const END={num:4,verse:'“…behold, there appeared a chariot of fire, and horses of fire, and parted them both asunder; and Elijah went up by a whirlwind into heaven.”',cite:'2 KINGS 2:11 · KJV',
 q:'what will you ask God for today?',a:['More of His Spirit','Strength to stay faithful'],
 r:['Elisha did not ask for gold or for a great name. He asked for a double portion of the spirit that was on Elijah. Ask God for more of His Spirit, and keep your eyes on Him.','Three times Elisha could have stayed behind, and three times he said, “I will not leave thee.” God helps the one who keeps following. Do not stop now.'],
 pray:'LORD God of Elijah, fill me afresh with Your Spirit. Let me not turn back or grow weary in following You. Divide every Jordan in front of me, and let Your power rest on my life, in the name of Jesus.',
 next:null,more:'Elijah’s story is complete. New Bible Stories come every Monday.'};
//@@scenes
/* Elijah 4 props */
const TX=(x,k=.7,fx=640)=>portrait()?Math.round(fx+(x-fx)*k):x;
const voice=(id)=>`<g id="${id}" style="opacity:0;transition:opacity 1.4s"><ellipse cx="640" cy="200" rx="560" ry="330" fill="url(#godL)"/>${[...Array(9)].map((_,i)=>`<path d="M640 -40 L${360+i*70} 760" stroke="#fff1b8" stroke-width="10" opacity=".18"/>`).join('')}</g>`;
const fade=(id,g,ms=900)=>`<g id="${id}" style="opacity:0;transition:opacity ${ms}ms">${g}</g>`;
const on=(id,v=1)=>{$(id).style.opacity=v};
const hide=(...ids)=>ids.forEach(id=>{const e=$(id),t=e.style.transition;e.style.transition='none';e.style.opacity=0;void e.getBoundingClientRect();e.style.transition=t});
const mantle=(id,x,y)=>`<g id="${id}" style="transition:transform 1.6s ease-in,opacity .6s;transform:translate(${x}px,${y}px)"><path d="M-46 -14 Q-20 -34 8 -26 Q40 -34 52 -8 Q58 18 30 22 Q0 30 -34 22 Q-58 12 -46 -14Z" fill="#8a6a44" ${ol}/><path d="M-26 -20 Q-20 4 -30 18 M6 -24 Q12 0 4 24 M32 -20 Q36 0 28 18" stroke="#5a4026" stroke-width="4" fill="none"/></g>`;
const post=(id,x,y,t)=>`<g id="${id}" style="transition:opacity .5s"><rect x="${x-7}" y="${y-90}" width="14" height="90" rx="4" fill="#7a5230" ${ol}/><rect x="${x-74}" y="${y-140}" width="148" height="58" rx="10" fill="#efe3c8" ${ol}/><text x="${x}" y="${y-102}" text-anchor="middle" font-family="Inter Tight,sans-serif" font-weight="800" font-size="27" fill="#142240">${t}</text></g>`;
/* the Jordan, seen from the bank: two halves that draw apart and leave dry ground */
const jordan=(open)=>`<rect x="-40" y="470" width="1360" height="260" fill="#dcae6c"/><path d="M430 720 L520 470 H760 L850 720Z" fill="#ebc98b" ${sk(3)}/>
 <g id="jl" style="transition:transform 2.6s ease-in-out;transform:translateX(${open?-250:0}px)"><path d="M-700 470 H642 V640 Q300 668 -40 640 H-700Z" fill="#4fa8d8" ${ol}/>${[60,240,420].map((x,i)=>`<path d="M${x} ${520+i*34} q28 -12 56 0 t56 0" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"/>`).join('')}</g>
 <g id="jr" style="transition:transform 2.6s ease-in-out;transform:translateX(${open?250:0}px)"><path d="M640 470 H1980 V640 H1320 Q980 668 640 640Z" fill="#4fa8d8" ${ol}/>${[700,880,1060].map((x,i)=>`<path d="M${x} ${588-i*34} q28 -12 56 0 t56 0" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"/>`).join('')}</g>`;
const seam=`<rect id="jm" x="632" y="473" width="17" height="164" fill="#4fa8d8"/>`;
const part=(o)=>{$('jm').style.opacity=o?0:1;$('jl').style.transform=`translateX(${o?-250:0}px)`;$('jr').style.transform=`translateX(${o?250:0}px)`};
const farHills=`<path d="M-40 480 Q160 390 380 430 T800 410 T1320 440 V480Z" fill="#b8a56a" ${ol}/>`;
const fhorse=(x,y)=>`<g transform="translate(${x} ${y})">${[-52,-30,34,54].map((a,i)=>`<path d="M${a} -60 L${a+(i%2?16:-12)} 0" stroke="${OL}" stroke-width="20" stroke-linecap="round"/><path d="M${a} -60 L${a+(i%2?16:-12)} 0" stroke="#ff8a2a" stroke-width="12" stroke-linecap="round"/>`).join('')}<ellipse cx="0" cy="-88" rx="80" ry="36" fill="#ff8a2a" ${ol}/><path d="M50 -104 Q78 -166 98 -186 L128 -172 Q108 -142 84 -88Z" fill="#ff8a2a" ${ol}/><ellipse cx="120" cy="-178" rx="30" ry="16" fill="#ff8a2a" ${ol} transform="rotate(24 120 -178)"/><circle cx="114" cy="-186" r="4.5" fill="${OL}"/><g class="fl"><path d="M44 -116 Q30 -170 60 -200 Q64 -178 82 -214 Q92 -190 100 -196 Q84 -150 66 -110Z" fill="#ffd23f" ${sk(3)}/><path d="M-76 -96 Q-124 -110 -140 -70 Q-116 -78 -120 -50 Q-90 -56 -72 -74Z" fill="#ffd23f" ${sk(3)}/></g></g>`;
const fchariot=(id)=>`<g id="${id}" style="transition:transform 3.4s ease-in-out,opacity .8s;transform:translate(-700px,330px) scale(.9)"><ellipse cx="60" cy="-80" rx="360" ry="190" fill="url(#godL)"/>${fhorse(190,-14)}${fhorse(150,10)}<path d="M150 -90 L-20 -60" stroke="#e9a826" stroke-width="8"/><g class="fl"><path d="M-150 -60 Q-190 -150 -120 -190 Q-120 -150 -90 -180 Q-60 -230 -30 -180 Q10 -210 20 -150 Q44 -120 30 -60Z" fill="#ff8a2a" ${ol}/><path d="M-110 -60 Q-130 -120 -80 -140 Q-60 -110 -40 -146 Q0 -120 -6 -60Z" fill="#ffd23f"/></g><path d="M-150 -40 H40 L52 -100 Q-50 -84 -140 -112Z" fill="#e9a826" ${ol}/><circle cx="-56" cy="-26" r="40" fill="#ffb13b" ${ol}/>${[0,60,120].map(a=>`<path d="M-56 -62 V10" stroke="${OL}" stroke-width="6" transform="rotate(${a} -56 -26)"/>`).join('')}</g>`;
const whirl=(id,x)=>fade(id,[0,1,2,3,4,5,6].map(i=>`<ellipse class="tw" style="animation-delay:${-i*.25}s" cx="${x+(i%2?10:-10)}" cy="${640-i*92}" rx="${56+i*20}" ry="${15+i*3}" fill="none" stroke="${i%2?'#fff':'#cfe0ee'}" stroke-width="11" opacity=".92"/>`).join(''),700);

S({id:'stay',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${sun(1080,120)}${cloud(240,.7,-20)}${hills(DRY,650)}${road(650,'#d9b77a')}
 ${post('p1',TX(380),420,'BETH-EL')}${post('p2',640,380,'JERICHO')}${post('p3',TX(900),420,'JORDAN')}
 ${put([['elijah',{x:TX(760),y:662,s:1.08,f:-1}],['elisha',{x:TX(500),y:664,s:1.04,f:1}]])}`,
 run:async()=>{
  hide('p1','p2','p3');
  await narr('The time came when the LORD would take Elijah up into heaven. Elijah and Elisha were walking together from Gilgal.','',6200);
  await say('elijah','Stay here, please. The LORD has sent me to Beth-el.',{});
  await say('elisha','As the LORD lives, I will not leave you.',{});
  ['p1','p2','p3'].forEach(p=>on(p));
  await tapGame({ids:['p1','p2','p3'],hint:'Beth-el, Jericho, Jordan! Tap each place. Will Elisha stay behind?',fx:640,
   onTap:(el)=>{el.style.opacity=.35;hop('elisha')}});
  await narr('At Beth-el, at Jericho and at the Jordan, Elisha gave the same answer every time.','',5000);
  await ask({tag:'Bible question',q:'What did Elisha keep saying to Elijah?',o:['“I will wait for thee here”','“I will not leave thee”','“I will go home”'],a:1,
   yes:'Right! “And Elisha said unto him, As the LORD liveth, and as thy soul liveth, I will not leave thee.”',ref:'2 Kings 2:2'});
 }});

S({id:'jordan',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${sun(180,110)}${cloud(900,.6,-20)}${farHills}${jordan(0)}${seam}
 ${mantle('mt',TX(560),470)}
 ${put([['s1',{x:TX(170,.62),y:690,s:.84,f:1}],['s2',{x:TX(1110,.62),y:690,s:.84,f:-1}],['elijah',{x:TX(500),y:694,s:1.0,f:1}],['elisha',{x:TX(780),y:694,s:.98,f:-1}]])}`,
 run:async()=>{
  hide('mt');
  await narr('So the two of them stood by the Jordan. Fifty men of the sons of the prophets stood far off and watched.','',5800);
  on('mt');pose('elijah','give');await wait(500,true);
  $('mt').style.transform='translate(640px,560px)';await wait(900,true);
  part(1);['elisha','s1','s2'].forEach(p=>expr(p,'surprised'));
  await narr('Elijah took his mantle, rolled it up and struck the water. The river divided to one side and the other!','',5800);
  on('mt',0);pose('elijah','stand');
  await ask({tag:'Bible question',q:'What did Elijah strike the water with?',o:['His rod','A sword','His mantle'],a:2,
   yes:'Right! “And Elijah took his mantle, and wrapped it together, and smote the waters, and they were divided hither and thither…”',ref:'2 Kings 2:8'});
  walkTo('elijah',610,590,2600);walkTo('elisha',690,596,2800);
  await narr('And the two of them went over on dry ground.','',4200);
 }});

S({id:'portion',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyE)"/>${sun(1040,170)}${cloud(220,.7,-20)}${hills(DRYE,650)}${rocks(140,660,.9)}${acacia(1140,640,.9)}
 ${put([['elijah',{x:TX(480),y:660,s:1.1,f:1}],['elisha',{x:TX(790),y:662,s:1.06,f:-1}]])}`,
 run:async()=>{
  await say('elijah','Ask what I should do for you, before I am taken away from you.',{});
  pose('elisha','pray');
  await say('elisha','Please, let a double portion of your spirit be on me.',{});
  await ask({tag:'Bible question',q:'What did Elisha ask for?',o:['A double portion of Elijah’s spirit','A house by the Jordan','A crown of gold'],a:0,
   yes:'Right! “And Elisha said, I pray thee, let a double portion of thy spirit be upon me.”',ref:'2 Kings 2:9'});
  pose('elisha','stand');
  await say('elijah','You have asked a hard thing. But if you see me when I am taken from you, it will be yours.',{});
 }});

S({id:'chariot',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyE)"/>${cloud(120,.7,-20)}${hills(DRYE,650)}${voice('vc')}${fchariot('fc')}${whirl('wh',portrait()?438:310)}
 ${put([['elijah',{x:TX(500),y:660,s:1.08,f:1}],['elisha',{x:TX(780),y:664,s:1.04,f:-1}]])}`,
 run:async()=>{
  await narr('They were still walking and talking together, when suddenly something wonderful appeared.','',4800);
  on('vc');$('fc').style.transform=`translate(${portrait()?600:590}px,${portrait()?520:560}px) scale(${portrait()?.5:.95})`;walkTo('elijah',portrait()?438:310,660,1500);walkTo('elisha',portrait()?842:1010,664,1500);
  ['elijah','elisha'].forEach(p=>expr(p,'surprised'));
  await narr('A chariot of fire and horses of fire! They came between the two of them and parted them.','',5600);
  $('fc').style.transform='translate(1500px,-160px) scale(.8)';
  on('wh');pose('elijah','joy');expr('elijah','happy');await wait(900,true);
  $('mv-elijah').style.transition='transform 5s ease-in,opacity 1s';$('mv-elijah').style.transform=`translate(${portrait()?438:310}px,-120px) scale(.7)`;
  pose('elisha','reach');
  await narr('And Elijah went up into heaven!','',4400);
  await ask({tag:'Bible question',q:'How did Elijah go up into heaven?',o:['By a whirlwind','By a ladder','On the wings of a bird'],a:0,
   yes:'Right! “…behold, there appeared a chariot of fire, and horses of fire, and parted them both asunder; and Elijah went up by a whirlwind into heaven.”',ref:'2 Kings 2:11'});
  on('wh',0);
  await say('elisha','My father, my father! The chariot of Israel, and its horsemen!',{});
  expr('elisha','sad');pose('elisha','hold');
  await narr('Elisha saw him no more. He took hold of his own clothes and tore them in two, for he was very sad.','',5400);
 }});

S({id:'mantle',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${sun(1080,110)}${cloud(300,.6,-20)}${farHills}${jordan(0)}${seam}
 ${rocks(TX(470),668,1.5)}
 ${put([['elisha',{x:TX(760),y:694,s:1.02,f:-1,expr:'sad'}]])}${mantle('mt',TX(470),-80)}`,
 run:async()=>{
  $('mt').style.transform=`translate(${TX(470)}px,556px) scale(1.2)`;
  await narr('But Elijah’s mantle had fallen from him, and Elisha went to pick it up.','',4600);
  await tapGame({ids:['mt'],hint:'Tap the mantle so that Elisha can take it up.',fx:640,
   onTap:(el)=>{el.style.transform=`translate(${TX(680)}px,540px)`;pose('elisha','give');expr('elisha','neutral')}});
  await narr('He went back and stood by the bank of the Jordan. He struck the water with the mantle, as Elijah had done.','',5400);
  $('mt').style.transform='translate(640px,560px)';await wait(700,true);
  await say('elisha','Where is the LORD God of Elijah?',{});
  part(1);expr('elisha','surprised');await wait(2600,true);
  await ask({tag:'Bible question',q:'What happened when Elisha struck the water?',o:['Nothing happened','The waters parted','The river dried up for ever'],a:1,
   yes:'Right! “…and when he also had smitten the waters, they parted hither and thither: and Elisha went over.”',ref:'2 Kings 2:14'});
  on('mt',0);pose('elisha','joy');expr('elisha','happy');await wait(1000,true);
 }});

S({id:'rest',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${sun(180,120)}${hills(DAY,650)}${palm(120,650,1)}${palm(1170,650,.9)}${voice('vc')}
 ${put([['elisha',{x:-160,y:662,s:1.1,f:1}],['s1',{x:TX(740),y:660,s:1.0,f:-1}],['s2',{x:TX(870),y:666,s:.98,f:-1}],['s3',{x:TX(1000),y:662,s:.96,f:-1}]])}`,
 run:async()=>{
  walkTo('elisha',TX(440),662,3200);
  await narr('The sons of the prophets at Jericho saw Elisha coming.','',4200);
  ['s1','s2','s3'].forEach(p=>expr(p,'surprised'));on('vc');
  await say('s1','The spirit of Elijah rests on Elisha!',{});
  ['s1','s2','s3'].forEach(p=>{const m=$('mv-'+p),c=cast[p];pose(p,'hold');expr(p,'happy');m.style.transition='transform 1s ease-in-out';m.style.transform=`translate(${c.x+40}px,${c.y}px) rotate(-34deg)`});expr('elisha','smile');
  await narr('They came to meet him and bowed down to the ground before him. The God of Elijah was with Elisha too.','',6000);
 }});
//@@moments
