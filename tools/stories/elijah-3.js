//@@meta
{"ch":"elijah-3","name":"Elijah","num":3,"ctitle":"The Still Small Voice","ref":"1 Kings 19","verses":"1 Kings 19:1–21","plain":true,"min":8,"desc":"Play Elijah’s story from 1 Kings 19 as an animated storybook: Elijah runs from Jezebel and sits under a juniper tree, an angel brings him food, he walks forty days to Horeb, and after the wind, the earthquake and the fire he hears a still small voice. Answer as the story unfolds and lift your branch on the Play &amp; Grow leaderboard.","seo":"Elijah and the Still Small Voice: Animated Bible Story (1 Kings 19)"}
//@@look
const COAT=['#c8312b','#e9a826','#2f6fd0','#2e9b57','#7a3fa0','#e8662a'];
const LOOK={
 elijah:{name:'Elijah',skin:'#a8714a',robe:'#7a5a3a',sash:'#3b2414',wrap:'#d2c19a',band:'#3b2414',beard:'long',bc:'#2e1d12',staff:1,cls:'b1'},
 elisha:{name:'Elisha',skin:'#9c6a47',robe:'#2f6f8f',sash:'#e9d9b0',wrap:'#e7dcc4',band:'#2f4f6f',beard:'short',bc:'#20150d',cls:'b2'},
 servant:{name:'Elijah’s servant',skin:'#b78457',robe:'#d9c9a3',sash:'#2f6fd0',wrap:'#e7dcc4',band:'#5a4026',cls:'b4'},
 msg:{name:'Jezebel’s messenger',skin:'#a26f4b',robe:'#7a1f2a',sash:'#e9a826',wrap:'#3b1f2a',band:'#e9a826',beard:'short',bc:'#20150d',cls:'b3'},
 angel:{name:'The angel',skin:'#c9966a',robe:'#fbfaf3',sash:'#e9c860',hair:'#3a2616',cls:'b3'}
};
const DEFS_X=`<radialGradient id="godL" cx=".5" cy=".3" r=".6"><stop offset="0" stop-color="#fff6d0" stop-opacity=".95"/><stop offset=".5" stop-color="#ffe08a" stop-opacity=".45"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient>`;
const END={num:3,verse:'“And after the earthquake a fire; but the LORD was not in the fire: and after the fire a still small voice.”',cite:'1 KINGS 19:12 · KJV',
 q:'when do you most need to hear God’s voice?',a:['When I am tired and afraid','When I feel all alone'],
 r:['Elijah was tired and afraid too. God did not send him away. He gave him food, He gave him rest, and He spoke to him. Bring your tired heart to the LORD today.','Elijah thought he was the only one left, but God had seven thousand more. You are not alone. Be quiet before the LORD, and listen for Him in His Word.'],
 pray:'Father, when I am tired, strengthen me. When I am afraid, speak to me. Quiet every other noise in my life, open my ears to Your voice, and send me back to the work You have for me, in the name of Jesus.',
 next:{ch:'elijah-4',label:'Chapter 4',title:'The Chariot of Fire',ready:1}};
//@@scenes
/* Elijah 3 props */
const TX=(x,k=.7,fx=640)=>portrait()?Math.round(fx+(x-fx)*k):x;
const voice=(id)=>`<g id="${id}" style="opacity:0;transition:opacity 1.4s"><ellipse cx="640" cy="200" rx="560" ry="330" fill="url(#godL)"/>${[...Array(9)].map((_,i)=>`<path d="M640 -40 L${360+i*70} 760" stroke="#fff1b8" stroke-width="10" opacity=".18"/>`).join('')}</g>`;
const fade=(id,g,ms=900)=>`<g id="${id}" style="opacity:0;transition:opacity ${ms}ms">${g}</g>`;
const on=(id,v=1)=>{$(id).style.opacity=v};
const hide=(...ids)=>ids.forEach(id=>{const e=$(id),t=e.style.transition;e.style.transition='none';e.style.opacity=0;void e.getBoundingClientRect();e.style.transition=t});
const cruse=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-10 -70 L10 -70 L8 -60 Q30 -48 28 -24 Q26 -4 0 0 Q-26 -4 -28 -24 Q-30 -48 -8 -60Z" fill="#c2703d" ${ol}/><path d="M28 -40 Q46 -40 44 -22" stroke="${OL}" stroke-width="5" fill="none"/><ellipse cy="-70" rx="12" ry="4" fill="#e9c860" ${sk(2)}/></g>`;
const mantle=(id,x,y)=>`<g id="${id}" style="transition:transform 1.6s ease-in,opacity .6s;transform:translate(${x}px,${y}px)"><path d="M-46 -14 Q-20 -34 8 -26 Q40 -34 52 -8 Q58 18 30 22 Q0 30 -34 22 Q-58 12 -46 -14Z" fill="#8a6a44" ${ol}/><path d="M-26 -20 Q-20 4 -30 18 M6 -24 Q12 0 4 24 M32 -20 Q36 0 28 18" stroke="#5a4026" stroke-width="4" fill="none"/></g>`;
const juniper=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 Q-14 -90 4 -170 M-4 -70 Q-50 -120 -84 -150 M0 -90 Q50 -140 88 -160" stroke="${OL}" stroke-width="24" fill="none" stroke-linecap="round"/><path d="M0 0 Q-14 -90 4 -170 M-4 -70 Q-50 -120 -84 -150 M0 -90 Q50 -140 88 -160" stroke="#7a5230" stroke-width="16" fill="none" stroke-linecap="round"/>${[[-96,-176,74,48],[92,-186,78,50],[-30,-236,86,54],[48,-240,70,46],[0,-186,92,46]].map(([a,b,c,d])=>`<ellipse cx="${a}" cy="${b}" rx="${c}" ry="${d}" fill="#7f9a55" ${ol}/>`).join('')}${[[-96,-176],[92,-186],[-10,-226],[30,-190]].map(([a,b])=>`<path d="M${a-30} ${b+8} l12 -18 M${a} ${b+4} l10 -20 M${a+26} ${b+8} l8 -18" stroke="#a9c078" stroke-width="5" stroke-linecap="round"/>`).join('')}</g>`;
const coals=(x,y)=>`<g transform="translate(${x} ${y})"><ellipse cy="0" rx="56" ry="14" fill="#3b3b44" ${ol}/>${[-34,-12,12,34].map((a,i)=>`<circle cx="${a}" cy="${i%2?-4:2}" r="9" fill="#ff6a1a" ${sk(2.4)}/>`).join('')}</g>`;
const loaf=(id,x,y)=>`<g id="${id}" style="transition:opacity .4s"><g transform="translate(${x} ${y})"><ellipse rx="42" ry="17" fill="#d9a45a" ${ol}/><path d="M-20 -6 Q0 -14 20 -6" stroke="#9a6a2e" stroke-width="4" fill="none"/></g></g>`;
const horeb=(cx)=>`<path d="M-40 720 L-40 420 Q160 300 330 180 Q520 40 700 70 Q920 60 1060 230 Q1200 340 1320 400 L1320 720Z" fill="#9a8468" ${ol}/><path d="M150 720 Q260 480 380 330 M1080 720 Q1010 480 960 300" stroke="#7d6a52" stroke-width="6" fill="none"/><path d="M${cx-190} 640 Q${cx-200} 330 ${cx} 316 Q${cx+200} 330 ${cx+190} 640Z" fill="#241a14" ${ol}/>`;
const windG=(id)=>fade(id,[[120,180],[360,120],[700,170],[960,130],[200,300],[900,300]].map(([x,y],i)=>`<path class="tw" style="animation-delay:${-i*.3}s" d="M${x} ${y} q80 -46 160 0 t160 0" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" opacity=".9"/>`).join('')+[[260,240],[560,150],[1000,230]].map(([x,y])=>`<path d="M${x} ${y} l22 -14 l20 10 l-6 22 l-28 4Z" fill="#7d6a52" ${sk(3)}/>`).join(''));
const quakeG=(id)=>fade(id,`<path d="M${TX(230,.55)} 720 L${TX(290,.55)} 560 L${TX(250,.55)} 470 L${TX(330,.55)} 360 M${TX(1050,.55)} 720 L${TX(990,.55)} 580 L${TX(1040,.55)} 480 L${TX(970,.55)} 370" stroke="#241a14" stroke-width="12" fill="none" stroke-linejoin="round"/>${rocks(TX(330,.6),606,.9,'#7d6a52')}${rocks(TX(960,.6),606,1,'#7d6a52')}`);
const fireG=(id)=>fade(id,[[210,640,1.5],[330,600,1.1],[960,600,1.1],[1080,640,1.5]].map(([x,y,s])=>`<g transform="translate(${TX(x,.62)} ${y}) scale(${s})"><g class="fl"><path d="M-44 0 Q-60 -70 -18 -120 Q-12 -76 6 -98 Q18 -150 40 -106 Q66 -54 44 0Z" fill="#ff8a2a" ${sk(4)}/><path d="M-20 0 Q-28 -40 -4 -68 Q0 -40 10 -54 Q30 -28 20 0Z" fill="#ffd23f"/></g></g>`).join(''));
const mark=(id,x,y,g)=>`<g id="${id}"><circle cx="${x}" cy="${y}" r="50" fill="#fff" ${sk(3.4)}/><g transform="translate(${x} ${y})">${g}</g></g>`;
const mWind=`<path d="M-28 -10 q14 -14 28 0 t28 0 M-28 10 q14 -14 28 0 t28 0" stroke="#2f6fd0" stroke-width="7" fill="none" stroke-linecap="round"/>`;
const mQuake=`<path d="M-28 -18 L-6 -4 L-14 8 L10 24 M4 -26 L16 -8 L6 2 L28 14" stroke="#6b4a2b" stroke-width="7" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
const mFire=`<path d="M0 -30 C6 -14 22 -8 22 10 A22 20 0 0 1 -22 10 C-22 -2 -12 -8 -8 -20 C-4 -10 0 -10 0 -30Z" fill="#ff8a2a" ${sk(3)}/>`;
const ox=(x,y,s=1,c='#8a5a35')=>`<g transform="translate(${x} ${y}) scale(${s})">${[-44,-24,30,48].map(a=>`<rect x="${a}" y="-46" width="13" height="48" rx="5" fill="${shade(c,-18)}" ${sk(3)}/>`).join('')}<ellipse cx="4" cy="-72" rx="74" ry="36" fill="${c}" ${ol}/><circle cx="86" cy="-92" r="25" fill="${c}" ${ol}/><ellipse cx="102" cy="-84" rx="13" ry="11" fill="${shade(c,40)}" ${sk(3)}/><path d="M74 -112 Q64 -132 52 -128 M92 -114 Q102 -134 114 -130" stroke="#efe3c8" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="90" cy="-97" r="4" fill="${OL}"/><path d="M-70 -78 Q-90 -60 -84 -34" stroke="${OL}" stroke-width="6" fill="none" stroke-linecap="round"/></g>`;

S({id:'message',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${sun(1080,120)}${cloud(240,.7,-20)}${hills(DRY,650)}${road(650,'#d9b77a')}${acacia(150,640,.9)}${rocks(1150,650,.8)}
 ${put([['elijah',{x:TX(500),y:664,s:1.08,f:1}],['servant',{x:TX(360),y:668,s:1.0,f:1}],['msg',{x:1480,y:664,s:1.04,f:-1}]])}`,
 run:async()=>{
  walkTo('msg',TX(800),664,2600);
  await narr('King Ahab told Queen Jezebel everything Elijah had done on Mount Carmel. Then Jezebel sent a messenger to Elijah.','',6200);
  expr('msg','angry');
  await say('msg','By this time tomorrow, the queen will take your life!',{});
  expr('elijah','surprised');expr('servant','surprised');
  await narr('When Elijah saw that, he got up and ran for his life. He came to Beer-sheba in Judah, and he left his servant there.','',6000);
  expr('elijah','sad');flip('elijah',-1);walkTo('elijah',-260,664,2800);await wait(2200,true);
 }});

S({id:'juniper',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyE)"/>${sun(1060,160)}${hills(DRYE,640)}${rocks(140,650,.9)}${rocks(1160,660,.8)}${juniper(TX(450),600,1.45)}
 ${put([['angel',{x:TX(1000),y:640,s:1.1,f:-1}],['elijah',{x:TX(560),y:672,s:1.02,f:1,expr:'sad'}]])}
 <path d="M-40 606 Q640 586 1320 606 V760 H-40Z" fill="#e2a56a" ${sk(3)}/>
 <g id="lap" style="transition:opacity .4s"><path d="M${TX(560)-58} 604 Q${TX(560)-50} 566 ${TX(560)+10} 566 Q${TX(560)+104} 556 ${TX(560)+112} 604 Q${TX(560)+30} 620 ${TX(560)-58} 604Z" fill="#7a5a3a" ${ol}/><ellipse cx="${TX(560)+122}" cy="600" rx="20" ry="10" fill="#a8714a" ${sk(3)}/></g>
 ${fade('meal',coals(TX(790),596)+loaf('lf',TX(790),576)+`<g id="cr" style="transition:opacity .4s">${cruse(TX(890),602,1.15)}</g>`)}`,
 run:async()=>{
  hide('mv-angel');$('mv-angel').style.transition='opacity 1s';
  const E=$('mv-elijah'),lie=()=>{on('lap',0);pose('elijah','stand');expr('elijah','sleep');E.style.transition='transform .9s ease-in-out';E.style.transform=`translate(${TX(700)}px,560px) rotate(-90deg)`},sit=()=>{E.style.transform=`translate(${TX(560)}px,672px)`;on('lap')};
  await narr('Elijah went a day’s journey into the wilderness. He came and sat down under a juniper tree.','',5400);
  await narr('He was so tired and so sad that he asked the LORD to take his life away. “It is enough,” he said. Then he lay down and slept.','',3400);
  lie();await wait(1600);
  await ask({tag:'Bible question',q:'Where did Elijah sit down in the wilderness?',o:['Under a juniper tree','On a great rock','Beside a well'],a:0,
   yes:'Right! “But he himself went a day’s journey into the wilderness, and came and sat down under a juniper tree…”',ref:'1 Kings 19:4'});
  $('mv-angel').style.opacity=1;on('meal');
  await narr('But God did not leave him. As Elijah slept, an angel touched him.','',4600);
  pose('angel','reach');sit();expr('elijah','surprised');
  await say('angel','Get up and eat.',{});
  pose('angel','stand');
  await ask({tag:'Bible question',q:'What did the angel tell Elijah to do?',o:['“Go back to Jezebel”','“Arise and eat”','“Sleep a little longer”'],a:1,
   yes:'Right! “…behold, then an angel touched him, and said unto him, Arise and eat.”',ref:'1 Kings 19:5'});
  await tapGame({ids:['lf','cr'],hint:'Tap the bread on the coals and the jar of water to give Elijah strength.',fx:640,
   onTap:(el)=>{el.style.opacity=0;pose('elijah','receive');expr('elijah','smile')}});
  lie();
  await narr('He ate and drank and lay down again. The angel of the LORD came a second time and touched him.','',5400);
  on('lf');on('cr');sit();expr('elijah','neutral');
  await say('angel','Get up and eat, because the journey is too great for you.',{});
 }});

S({id:'journey',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${sun(200,120)}${cloud(900,.6,-30)}<path d="M${TX(760,.5)-300} 640 L${TX(760,.5)-60} 230 Q${TX(760,.5)} 180 ${TX(760,.5)+70} 240 L${TX(760,.5)+330} 640Z" fill="#9a8468" ${ol}/>${hills(DRY,660)}${road(650,'#d9b77a')}${rocks(1120,650,.8)}${bush(260,650,1)}
 <g id="cnt"><rect x="560" y="92" width="160" height="104" rx="20" fill="#142240" ${ol}/><text id="cnt-n" x="640" y="150" text-anchor="middle" font-family="Inter Tight,sans-serif" font-weight="800" font-size="50" fill="#fff">1</text><text x="640" y="180" text-anchor="middle" font-family="Inter Tight,sans-serif" font-weight="800" font-size="20" fill="#ffe08a">DAYS</text></g>
 ${put([['elijah',{x:portrait()?330:-160,y:660,s:1.08,f:1}]])}`,
 run:async()=>{
  const my=running;walkTo('elijah',TX(560),660,6000);
  for(let i=1;i<=40;i++)setTimeout(()=>{if(my===running&&$('cnt-n'))$('cnt-n').textContent=i},i*140);
  await narr('Elijah got up, and ate and drank. In the strength of that food he walked all the way to Horeb, the mountain of God.','',6600);
  $('cnt').style.opacity=0;
  await ask({tag:'Bible question',q:'How long did Elijah go in the strength of that food?',o:['Three days','Seven days','Forty days and forty nights'],a:2,
   yes:'Right! “And he arose, and did eat and drink, and went in the strength of that meat forty days and forty nights unto Horeb the mount of God.”',ref:'1 Kings 19:8'});
 }});

S({id:'voice',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyE)"/>${cloud(120,.7,-20)}${horeb(640)}${windG('wd')}${quakeG('qk')}${fireG('fr')}${voice('vc')}
 ${mark('k1',TX(400),190,mWind)}${mark('k2',640,150,mQuake)}${mark('k3',TX(880),190,mFire)}
 ${put([['elijah',{x:640,y:634,s:1.06,f:1}]])}${fade('wrap',`<path d="M590 398 Q640 380 694 396 Q704 440 690 470 Q640 500 592 472 Q578 440 590 398Z" fill="#8a6a44" ${ol}/><path d="M596 420 Q644 408 694 424 M598 448 Q644 438 690 450" stroke="#5a4026" stroke-width="4" fill="none"/>`)}`,
 run:async()=>{
  hide('k1','k2','k3');
  await narr('There Elijah came to a cave and stayed in it. And the word of the LORD came to him: “What are you doing here, Elijah?”','',6200);
  expr('elijah','sad');
  await say('elijah','The people of Israel have left Your covenant. I am the only one left, and they want to take my life.',{});
  await narr('The LORD told him to go out and stand on the mountain. And the LORD passed by.','',5000);
  ['k1','k2','k3'].forEach(k=>on(k));
  await tapGame({ids:['k1','k2','k3'],hint:'A great wind, an earthquake, a fire! Tap each one. Is the LORD in it?',fx:640,
   onTap:(el)=>{el.style.opacity=0;const g={k1:'wd',k2:'qk',k3:'fr'}[el.id];['wd','qk','fr'].forEach(x=>on(x,x===g?1:0));expr('elijah','surprised')},after:1500});
  on('fr',0);on('wd',0);on('qk',0);
  await narr('A strong wind broke the rocks, but the LORD was not in the wind. After it came an earthquake and then a fire, but the LORD was not in them.','',7000);
  on('vc');expr('elijah','neutral');
  await narr('And after the fire came a still small voice.','',4600);
  await ask({tag:'Bible question',q:'What came after the wind, the earthquake and the fire?',o:['A loud trumpet','A still small voice','A great rain'],a:1,
   yes:'Right! “And after the earthquake a fire; but the LORD was not in the fire: and after the fire a still small voice.”',ref:'1 Kings 19:12'});
  on('wrap');
  await narr('When Elijah heard it, he wrapped his face in his mantle, and went out and stood at the mouth of the cave.','',5600);
 }});

S({id:'seven',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyN)"/>${star(150,90,9,'tw',0)}${star(1120,110,8,'tw',-1)}${star(930,60,7,'tw',-.6)}${star(330,130,7,'tw',-1.3)}${horeb(640)}${voice('vc')}
 ${fade('lights',[...Array(26)].map((_,i)=>star(TX(170+(i*173)%940,.62),200+(i*67)%180,10+(i%3)*3,'tw',-(i%7)*.3)).join(''),1600)}
 ${put([['elijah',{x:640,y:640,s:1.08,f:1}]])}`,
 run:async()=>{
  on('vc');
  await narr('The LORD gave Elijah new work to do. He sent him back to anoint two kings, and to anoint Elisha to be a prophet after him.','',6600);
  on('lights');expr('elijah','surprised');
  await narr('And Elijah was not the only one left. God still had many people in Israel who had never bowed to Baal.','',5800);
  await ask({tag:'Bible question',q:'How many in Israel had not bowed to Baal?',o:['Seven','Seven hundred','Seven thousand'],a:2,
   yes:'Right! “Yet I have left me seven thousand in Israel, all the knees which have not bowed unto Baal…”',ref:'1 Kings 19:18'});
  expr('elijah','smile');pose('elijah','joy');
  await narr('Elijah was not alone. He went back down the mountain to do what God had said.','',4800);
 }});

S({id:'elisha',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${sun(160,120)}${cloud(980,.7,-20)}${hills(DAY,600)}<path d="M-40 720 V596 H1320 V720Z" fill="#a8764a" ${ol}/>${[620,650,682].map(y=>`<path d="M-40 ${y} H1320" stroke="#7d5432" stroke-width="7"/>`).join('')}
 ${ox(TX(960,.62),640,portrait()?.8:1.05)}${portrait()?'':ox(1130,632,.95,'#6b4a2b')}
 ${put([['elijah',{x:-180,y:652,s:1.08,f:1}],['elisha',{x:TX(730),y:654,s:1.04,f:1}]])}${mantle('mt',TX(420)+70,440)}`,
 run:async()=>{
  hide('mt');
  walkTo('elijah',TX(420),652,3600);
  await narr('Elijah found Elisha, the son of Shaphat, ploughing with twelve yoke of oxen in front of him.','',5400);
  on('mt');pose('elijah','give');await wait(300,true);
  $('mt').style.transform=`translate(${TX(730)}px,456px) scale(1.25)`;
  await narr('Elijah passed by him and threw his mantle on him.','',4200);
  flip('elisha',-1);expr('elisha','surprised');pose('elijah','stand');
  await say('elisha','Let me kiss my father and my mother goodbye, and then I will follow you.',{});
  expr('elisha','happy');
  await narr('Elisha made a feast for the people. Then he got up, went after Elijah, and served him. God had given Elijah a helper.','',6400);
 }});
//@@moments
