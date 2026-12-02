//@@meta
{"ch":"jericho-1","name":"The Walls of Jericho","num":1,"ctitle":"The Walls Fall Down","ref":"Joshua 6","verses":"Joshua 6:1–27","plain":true,"min":7,"event":1,"desc":"Play the battle of Jericho from Joshua 6 as an animated storybook: the LORD gives Joshua the city, Israel marches around the walls once a day for six days with the ark and seven trumpets, then seven times on the seventh day, the people shout and the walls fall down flat, and Rahab’s family is saved. Answer as the story unfolds and lift your branch on the Play &amp; Grow leaderboard.","seo":"Joshua and the Walls of Jericho: Animated Bible Story for Kids (Joshua 6)"}
//@@look
const COAT=['#c8312b','#e9a826','#2f6fd0','#2e9b57','#7a3fa0','#e8662a'];
const LOOK={
 joshua:{name:'Joshua',skin:'#a8714a',robe:'#8a3b2a',sash:'#e9a826',wrap:'#d2c19a',band:'#5a3d22',beard:'short',bc:'#3a2414',cls:'b1'},
 pr1:{name:'A priest',skin:'#b07a52',robe:'#f2ecdc',sash:'#2f6fd0',turban:'#f2ecdc',beard:'short',bc:'#2a1a10',cls:'b2'},
 pr2:{name:'A priest',skin:'#9c6a47',robe:'#f2ecdc',sash:'#7a3fa0',turban:'#f2ecdc',beard:'short',bc:'#20150d',cls:'b3'},
 s1:{name:'A soldier of Israel',skin:'#a26f4b',robe:'#2f4f8f',sash:'#e9d9b0',wrap:'#d2c19a',band:'#2a1d12',beard:'short',bc:'#20150d',cls:'b4'},
 s2:{name:'A soldier of Israel',skin:'#b07a52',robe:'#3e6b46',sash:'#e9a826',wrap:'#d9c9a3',band:'#3b2a1a',beard:'short',bc:'#2a1a10',cls:'b1'},
 rahab:{name:'Rahab',lash:1,skin:'#a87550',robe:'#8a2a3a',sash:'#e9a826',wrap:'#5a1f2a',band:'#e9a826',cls:'b2'},
 spy:{name:'One of the two spies',skin:'#9a6844',robe:'#8a6a3e',sash:'#3b2a1a',wrap:'#d2c19a',band:'#2a1d12',beard:'short',bc:'#20150d',cls:'b3'}
};
const DEFS_X=`<radialGradient id="godL" cx=".5" cy=".3" r=".6"><stop offset="0" stop-color="#fff6d0" stop-opacity=".95"/><stop offset=".5" stop-color="#ffe08a" stop-opacity=".45"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient>`;
const END={num:1,verse:'“So the LORD was with Joshua, and his fame was noised throughout all the country.”',cite:'JOSHUA 6:27 · KJV',
 q:'is there a wall in your life that only God can bring down?',a:['Yes, I am facing one','Not right now'],
 r:['Israel did not knock the wall down. They obeyed God, kept marching and kept quiet until it was time to shout. Keep obeying and keep praying. The same God fights for you.','Then praise Him for the walls He has already brought down. And stand with someone who is facing one: march with them in prayer.'],
 pray:'Father, You gave Jericho into Joshua’s hand. Every wall standing against my life and my family, let it fall down flat today. Help me to obey You fully, and give me a shout of victory, in the name of Jesus.',
 next:null,more:'More Great Events are coming. New Bible Stories come every Monday.'};
//@@scenes
/* Jericho props */
const TX=(x,k=.4,fx=640)=>portrait()?Math.round(fx+(x-fx)*k):x;   /* phones show only the middle of the scene: pull tap targets in */
const voice=(id)=>`<g id="${id}" style="opacity:0;transition:opacity 1.4s"><ellipse cx="640" cy="200" rx="560" ry="330" fill="url(#godL)"/>${[...Array(9)].map((_,i)=>`<path d="M640 -40 L${360+i*70} 760" stroke="#fff1b8" stroke-width="10" opacity=".18"/>`).join('')}</g>`;
const WALLC='#c9a46e';
const block=(i,x,y,w,h)=>`<g class="blk" id="wb${i}" style="transform-box:fill-box;transform-origin:50% 100%;transition:transform 1.4s cubic-bezier(.5,0,.75,0) ${(i%5)*.08}s"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${WALLC}" ${ol}/><path d="M${x} ${y+h/2} H${x+w}" stroke="#a8844e" stroke-width="4"/></g>`;
const city=(id,y,cord)=>`<g id="${id}">${[...Array(10)].map((_,i)=>block(i,40+i*120,y-230,120,230)).join('')}${[...Array(20)].map((_,i)=>`<rect class="blk" id="wt${i}" x="${48+i*60}" y="${y-262}" width="36" height="34" fill="${WALLC}" ${ol} style="transform-box:fill-box;transform-origin:50% 100%;transition:transform 1.2s ease-in ${(i%7)*.06}s"/>`).join('')}
 <g id="${id}-towers">${[[180,y-330],[640,y-360],[1100,y-330]].map(([x,t],k)=>`<rect class="blk" id="tw${k}" x="${x-60}" y="${t}" width="120" height="${y-t-200}" fill="#d4b07a" ${ol} style="transform-box:fill-box;transform-origin:50% 100%;transition:transform 1.4s ease-in ${k*.12}s"/>`).join('')}</g>
 ${cord?`<g id="rw"><rect x="880" y="${y-200}" width="70" height="60" rx="8" fill="#3b2a1a" ${ol}/><path d="M915 ${y-150} Q905 ${y-110} 920 ${y-70} Q930 ${y-40} 912 ${y-10}" stroke="#d6262b" stroke-width="7" fill="none" stroke-linecap="round"/></g>`:''}</g>`;
const dust=(id)=>`<g id="${id}" style="opacity:0;transition:opacity 1s">${[...Array(12)].map((_,i)=>`<ellipse cx="${80+i*105}" cy="${560-(i%3)*30}" rx="${90+(i%4)*20}" ry="${50+(i%3)*12}" fill="#e8d6b0" opacity=".75" ${sk(2)}/>`).join('')}</g>`;
const ark=(id,x,y,s=1)=>`<g class="mover" id="mv-${id}" style="transform:translate(${x}px,${y}px)"><g transform="scale(${s})"><path d="M-150 -20 H150" stroke="#8a5a35" stroke-width="12" stroke-linecap="round"/><path d="M-150 -20 H150" stroke="${OL}" stroke-width="2" opacity=".3"/><rect x="-70" y="-90" width="140" height="70" rx="6" fill="#e9a826" ${ol}/><rect x="-60" y="-80" width="120" height="50" rx="4" fill="none" stroke="#c9952c" stroke-width="4"/><path d="M-60 -90 Q-70 -130 -30 -126 L-6 -96 M60 -90 Q70 -130 30 -126 L6 -96" fill="#e9a826" ${sk(3)}/></g></g>`;
const horn=(id,x,y,flip)=>`<g id="${id}" style="transition:transform .3s"><g transform="translate(${x} ${y}) scale(${flip?-1.35:1.35} 1.35)"><circle cx="34" cy="-28" r="46" fill="#142240" opacity=".55"/><path d="M0 0 Q30 -6 60 -30 Q74 -44 70 -60 Q62 -40 34 -28 Q14 -20 0 -10Z" fill="#f4e2b0" ${ol}/><ellipse cx="66" cy="-52" rx="9" ry="12" fill="#c9a24a" ${sk(3)} transform="rotate(30 66 -52)"/></g></g>`;
const daySun=(id,x)=>`<g id="${id}"><circle cx="${x}" cy="90" r="30" fill="#ffd23f" ${sk(3)}/></g>`;
const notes=(id)=>`<g id="${id}" style="opacity:0;transition:opacity .4s">${[[300,300],[520,250],[760,280],[980,240]].map(([x,y])=>`<path d="M${x} ${y} q30 -20 60 0 M${x+20} ${y-30} q30 -20 60 0" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".85"/>`).join('')}</g>`;
const tent2=(x,y,s=1,c='#8a5a35')=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-110 0 L0 -130 L110 0Z" fill="${c}" ${ol}/><path d="M-30 0 L0 -130 L30 0Z" fill="${shade(c,-25)}" ${sk(3)}/></g>`;

S({id:'shut',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${sun(1100,110)}${cloud(260,.6,-20)}<rect y="560" width="1280" height="200" fill="#d8b06c" ${sk(4)}/>${city('ct',560,1)}${palm(60,600,.8)}${voice('vc')}
 ${put([['joshua',{x:-160,y:664,s:1.16,f:1}]])}`,
 run:async()=>{
  await narr('Jericho was shut up tight because of the people of Israel. No one went out of the city, and no one came in.','',5600);
  walkTo('joshua',420,664,3000);$('vc').style.opacity=1;pose('joshua','pray');
  await narr('Then the LORD said to Joshua, “See, I have given Jericho into your hand, with its king and its mighty soldiers.”','',6000,480);
  await ask({tag:'Bible question',q:'What did the LORD tell Joshua about Jericho?',o:['“Go back to Egypt.”','“See, I have given into thine hand Jericho.”','“Build a wall of your own.”'],a:1,
   yes:'Right! “See, I have given into thine hand Jericho, and the king thereof, and the mighty men of valour.”',ref:'Joshua 6:2'});
  pose('joshua','stand');
  await narr('“March around the city once with all the men of war. Do this for six days. Seven priests will carry seven trumpets of rams’ horns in front of the ark.”','',7000,480);
  await narr('“On the seventh day, march around the city seven times, and the priests will blow the trumpets. When you hear the long blast, all the people must shout with a great shout, and the wall of the city will fall down flat.”','',8400,480);
  $('vc').style.opacity=0;
 }});

S({id:'camp',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyE)"/>${sun(1080,170)}${hills(DRY,640)}${tent2(160,630,.9)}${tent2(1130,630,.8,'#7a4a2b')}${tent2(1000,620,.6)}
 ${put([['joshua',{x:640,y:660,s:1.14,f:-1}],['pr1',{x:420,y:662,s:1.0,f:1}],['pr2',{x:300,y:666,s:.98,f:1}],['s1',{x:860,y:662,s:1.0,f:-1}],['s2',{x:980,y:666,s:.98,f:-1}]])}`,
 run:async()=>{
  flip('joshua',-1);
  await say('joshua','Take up the ark of the covenant, and let seven priests carry seven trumpets of rams’ horns before the ark of the LORD.',{name:'Joshua, to the priests'});
  await ask({tag:'Bible question',q:'What did the seven priests carry in front of the ark?',o:['Seven lamps of gold','Seven trumpets of rams’ horns','Seven swords'],a:1,
   yes:'Right! “…let seven priests bear seven trumpets of rams’ horns before the ark of the LORD.”',ref:'Joshua 6:6'});
  flip('joshua',1);pose('joshua','point');
  await say('joshua','Do not shout or make any noise with your voice. Do not say a word until the day I tell you to shout. Then you shall shout!',{name:'Joshua, to the people'});
  pose('joshua','stand');
  await ask({tag:'Bible question',q:'What did Joshua tell the people not to do while they marched?',o:['Not to carry the ark','Not to shout or make any noise until he told them','Not to march on the seventh day'],a:1,
   yes:'Right! “Ye shall not shout, nor make any noise with your voice, neither shall any word proceed out of your mouth, until the day I bid you shout; then shall ye shout.”',ref:'Joshua 6:10'});
 }});

S({id:'march',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${daySun('d1',TX(180,.36))}${daySun('d2',TX(360,.36))}${daySun('d3',TX(540,.36))}${daySun('d4',TX(740,.36))}${daySun('d5',TX(920,.36))}${daySun('d6',TX(1100,.36))}<rect y="470" width="1280" height="300" fill="#d8b06c" ${sk(4)}/>${city('ct2',480,1)}
 <g id="cnt" style="opacity:0;transition:opacity .3s"><circle cx="640" cy="200" r="54" fill="#142240" ${ol}/><text id="cnt-n" x="640" y="220" text-anchor="middle" font-family="Inter Tight,sans-serif" font-weight="800" font-size="40" fill="#fff">Day 0</text></g>
 ${put([['s1',{x:-160,y:640,s:.96,f:1}],['pr1',{x:-320,y:644,s:.94,f:1}],['pr2',{x:-760,y:644,s:.94,f:1}],['s2',{x:-920,y:640,s:.96,f:1}]])}${ark('ark',-540,630,1)}`,
 run:async()=>{
  $('cnt').style.opacity=1;
  let busy=false;const lap=()=>{if(busy)return;busy=true;['s1','pr1','pr2','s2'].forEach((id,i)=>{walkTo(id,[1480,1320,880,720][i]+0,[640,644,644,640][i],4200)});const a=$('mv-ark');a.style.transition='transform 4200ms linear';a.style.transform='translate(1100px,630px)';
   setTimeout(()=>{['s1','pr1','pr2','s2'].forEach((id,i)=>{const m=$('mv-'+id);m.style.transition='none';m.style.transform=`translate(${[-160,-320,-760,-920][i]}px,${[640,644,644,640][i]}px)`});a.style.transition='none';a.style.transform='translate(-540px,630px)';busy=false},4300)};
  await tapGame({ids:['d1','d2','d3','d4','d5','d6'],hint:'Once around the city each day: the priests blow the trumpets, and the people stay silent. Tap each day’s sun to march!',fx:640,
   onTap:(el,k)=>{$('cnt-n').textContent='Day '+k;el.style.opacity=.3;lap()},after:2000});
  $('cnt').style.opacity=0;
  await narr('So they marched around the city once each day, with the priests blowing the trumpets as they went, and came back to the camp. They did this for six days.','',6800);
  await ask({tag:'Bible question',q:'How many times did Israel march around Jericho on each of the first six days?',o:['Once','Twice','Seven times'],a:0,
   yes:'Right! “And the second day they compassed the city once, and returned into the camp: so they did six days.”',ref:'Joshua 6:14'});
 }});

S({id:'seventh',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${sun(160,120)}<rect y="580" width="1280" height="200" fill="#d8b06c" ${sk(4)}/>${city('ct3',540,1)}${dust('ds')}${notes('nt')}
 ${horn('h1',TX(250),540)}${horn('h2',TX(390),590)}${horn('h3',TX(530),540)}${horn('h4',TX(670),590)}${horn('h5',TX(810),540)}${horn('h6',TX(950),590)}${horn('h7',TX(1090),540)}
 ${put([['pr1',{x:320,y:690,s:.96,f:1}],['pr2',{x:760,y:690,s:.96,f:1}],['joshua',{x:1100,y:686,s:1.1,f:-1}],['s1',{x:160,y:692,s:.94,f:1}],['s2',{x:940,y:694,s:.94,f:-1}]])}`,
 run:async()=>{
  ['h1','h2','h3','h4','h5','h6','h7'].forEach(h=>$(h).style.opacity=0);
  await narr('On the seventh day they got up early, at dawn, and marched around the city in the same way seven times.','',5400);
  ['h1','h2','h3','h4','h5','h6','h7'].forEach(h=>{$(h).style.transition='opacity .4s';$(h).style.opacity=1});
  pose('joshua','point');
  await say('joshua','Shout! For the LORD has given you the city!',{});
  await narr('“Only Rahab and everyone with her in her house shall live, because she hid the messengers we sent.” Her window had the scarlet cord tied in it.','',6600,900);
  pose('joshua','stand');
  await tapGame({ids:['h1','h2','h3','h4','h5','h6','h7'],hint:'Blow the trumpets! Tap all seven rams’ horns.',fx:640,
   onTap:(el)=>{el.style.transform='translateY(-12px)';$('nt').style.opacity=1;setTimeout(()=>el.style.transform='',300)}});
  ['pr1','pr2','s1','s2','joshua'].forEach(id=>{pose(id,'joy');expr(id,'happy')});
  await narr('The priests blew the trumpets, and the people shouted with a great shout…','',3600);
  $('rw').style.transition='transform 1.4s ease-in,opacity 1s';$('rw').style.transform='translateY(160px)';$('rw').style.opacity=0;document.querySelectorAll('#ct3 .blk').forEach((b,i)=>{b.style.transform=`translateY(${120+(i%4)*30}px) rotate(${(i%2?1:-1)*(20+(i%5)*12)}deg) scaleY(.2)`});
  setTimeout(()=>{$('ds').style.opacity=1},700);
  await wait(1600,true);
  await narr('…and the wall fell down flat! The people went straight up into the city, every one of them, and they took it.','',5600);
  await ask({tag:'Bible question',q:'What happened when the people gave a great shout?',o:['The gates opened slowly','The wall fell down flat','The king came out to fight'],a:1,
   yes:'Right! “…the people shouted with a great shout, that the wall fell down flat, so that the people went up into the city…”',ref:'Joshua 6:20'});
  ['pr1','pr2','s1','s2','joshua'].forEach(id=>pose(id,'stand'));
 }});

S({id:'rahab',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyE)"/>${sun(1080,170)}${hills(DRY,640)}${tent2(1100,630,.8)}${tent2(1230,620,.6,'#7a4a2b')}<path d="M-40 640 L380 640 L340 560 L240 600 L140 540 L40 590Z" fill="#c9a46e" ${ol}/>
 ${put([['joshua',{x:900,y:662,s:1.12,f:-1}],['spy',{x:-160,y:664,s:1.0,f:1}],['rahab',{x:-300,y:664,s:1.02,f:1}]])}`,
 run:async()=>{
  walkTo('spy',480,664,3200);walkTo('rahab',620,664,3400);
  await narr('Joshua sent the two young men who had spied out the land into Rahab’s house. They brought out Rahab, her father, her mother, her brothers and all she had, and kept them safe outside the camp of Israel.','',8200);
  expr('rahab','happy');pose('rahab','pray');
  await narr('Rahab lived among the people of Israel from that day on, because she hid the messengers Joshua had sent to spy out Jericho.','',6000);
  pose('rahab','stand');expr('joshua','smile');
  await narr('So the LORD was with Joshua, and his fame spread through all the land.','',4600);
 }});
//@@moments
