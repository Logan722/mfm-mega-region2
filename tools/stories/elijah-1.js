//@@meta
{"ch":"elijah-1","name":"Elijah","num":1,"ctitle":"Fed by the Ravens","ref":"1 Kings 17","verses":"1 Kings 16:30 to 17:24","plain":true,"min":8,"desc":"Play Elijah’s story from 1 Kings 17 as an animated storybook: Elijah tells King Ahab there will be no rain, ravens feed him by the brook Cherith, the widow of Zarephath’s meal and oil do not run out, and her son is brought back to life. Answer as the story unfolds and lift your branch on the Play &amp; Grow leaderboard.","seo":"Elijah Fed by the Ravens and the Widow of Zarephath: Animated Bible Story (1 Kings 17)"}
//@@look
const COAT=['#c8312b','#e9a826','#2f6fd0','#2e9b57','#7a3fa0','#e8662a'];
const LOOK={
 elijah:{name:'Elijah',skin:'#a8714a',robe:'#7a5a3a',sash:'#3b2414',wrap:'#d2c19a',band:'#3b2414',beard:'long',bc:'#2e1d12',staff:1,cls:'b1'},
 ahab:{name:'King Ahab',skin:'#b98a5f',robe:'#7a1f2a',sash:'#e9a826',hair:'#2a1a10',crown:1,beard:'short',bc:'#2a1a10',cls:'b3'},
 widow:{name:'The widow of Zarephath',lash:1,skin:'#a87550',robe:'#4a4f6a',sash:'#c9b78e',wrap:'#2e3550',band:'#c9b78e',cls:'b2'},
 son:{name:'The widow’s son',child:1.24,skin:'#a87550',robe:'#c8a36a',sash:'#2f6fd0',hair:'#2a1a10',cls:'b4'}
};
const DEFS_X=`<radialGradient id="godL" cx=".5" cy=".3" r=".6"><stop offset="0" stop-color="#fff6d0" stop-opacity=".95"/><stop offset=".5" stop-color="#ffe08a" stop-opacity=".45"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient>`;
const END={num:1,verse:'“The barrel of meal shall not waste, neither shall the cruse of oil fail, until the day that the LORD sendeth rain upon the earth.”',cite:'1 KINGS 17:14 · KJV',
 q:'is there something you have only a little of right now?',a:['Yes, I need God to provide','No, God has been good to me'],
 r:['The widow had only a handful of meal and a little oil, but she trusted God’s word, and it did not run out. Give God your little. He can make it last.','Then thank Him, and be like the widow: ready to share what you have. God provided for Elijah through ravens and through a poor widow. He can use you to bless someone.'],
 pray:'Father, You fed Elijah by the brook and You kept the widow’s barrel full. Provide for me and my household today, and let what I have never run dry, in the name of Jesus.',
 next:{ch:'elijah-2',label:'Chapter 2',title:'Fire on Mount Carmel',ready:1}};
//@@scenes
/* Elijah 1 props */
const TX=(x,k=.4,fx=640)=>portrait()?Math.round(fx+(x-fx)*k):x;   /* phones show only the middle of the scene: pull tap targets in */
const throne=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-70" y="-200" width="140" height="200" rx="12" fill="#e9a826" ${ol}/><rect x="-52" y="-180" width="104" height="120" rx="8" fill="#7a1f2a" ${ol}/><rect x="-86" y="-70" width="172" height="40" rx="8" fill="#c9952c" ${ol}/><path d="M-30 -150 L0 -120 L30 -150" stroke="#e9a826" stroke-width="7" fill="none"/></g>`;
const voice=(id)=>`<g id="${id}" style="opacity:0;transition:opacity 1.4s"><ellipse cx="640" cy="200" rx="560" ry="330" fill="url(#godL)"/>${[...Array(9)].map((_,i)=>`<path d="M640 -40 L${360+i*70} 760" stroke="#fff1b8" stroke-width="10" opacity=".18"/>`).join('')}</g>`;
const brook=(id,y,h)=>`<g id="${id}" style="transform-box:fill-box;transform-origin:50% 50%;transition:transform 3s ease-in-out,opacity 3s"><path d="M-40 ${y} Q320 ${y-14} 640 ${y} T1320 ${y} V${y+h} Q900 ${y+h+12} 640 ${y+h} T-40 ${y+h}Z" fill="#4fb0e0" ${sk(4)}/>${[0,1,2].map(i=>`<path d="M${150+i*400} ${y+h*.5} q30 -8 60 0 t60 0" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>`).join('')}</g>`;
const cracks=(id,y)=>`<g id="${id}" style="opacity:0;transition:opacity 3s"><path d="M-40 ${y} H1320 V${y+70} H-40Z" fill="#c9a46e" ${sk(4)}/>${[140,380,620,860,1100].map(x=>`<path d="M${x} ${y+10} l18 20 -12 16 20 18 M${x+60} ${y+8} l-14 26 16 22" stroke="#8a6a3e" stroke-width="4" fill="none" stroke-linecap="round"/>`).join('')}</g>`;
const raven=(id,x,y,s=1)=>`<g id="${id}" style="transition:transform 1.4s ease-in,opacity .4s;transform:translate(${x}px,${y}px) scale(${s})"><g class="flap"><path d="M0 0 Q-30 -32 -58 -10 Q-28 -6 0 0 Q28 -6 58 -10 Q30 -32 0 0Z" fill="#23232b" ${sk(3)}/><ellipse cx="0" cy="4" rx="18" ry="11" fill="#2b2b33" ${sk(3)}/><circle cx="14" cy="-2" r="9" fill="#2b2b33" ${sk(3)}/><path d="M22 -2 L36 2 L22 6Z" fill="#3b3b44" ${sk(2)}/><circle cx="16" cy="-4" r="2" fill="#fff"/></g><g transform="translate(26 14)"><ellipse rx="16" ry="9" fill="#c98a3f" ${sk(2.4)}/><path d="M-8 -3 Q0 -8 8 -3" stroke="#8a5a2a" stroke-width="2" fill="none"/></g></g>`;
const meal=(id,x,y)=>`<g id="${id}" style="opacity:0;transition:opacity .5s"><g transform="translate(${x} ${y})"><ellipse rx="34" ry="14" fill="#c98a3f" ${ol}/><ellipse cx="40" cy="6" rx="26" ry="12" fill="#a0602a" ${ol}/></g></g>`;
const sticks=(id,x,y)=>`<g id="${id}"><g transform="translate(${x} ${y})"><path d="M-40 0 L36 -14 M-36 -10 L40 4" stroke="#6b4a2b" stroke-width="9" stroke-linecap="round"/><path d="M-40 0 L36 -14 M-36 -10 L40 4" stroke="${OL}" stroke-width="2" opacity=".4"/></g></g>`;
const gate=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-230" y="-260" width="460" height="260" fill="#c9a46e" ${ol}/>${[...Array(7)].map((_,i)=>`<rect x="${-226+i*66}" y="-290" width="40" height="34" fill="#c9a46e" ${ol}/>`).join('')}<path d="M-80 0 V-140 Q0 -220 80 -140 V0Z" fill="#3b2a1a" ${ol}/><path d="M-230 -180 H230" stroke="#a8844e" stroke-width="5"/></g>`;
const barrel=(id,x,y,s=1)=>`<g id="${id}" style="transform-box:fill-box;transform-origin:50% 100%;transition:transform .25s"><g transform="translate(${x} ${y}) scale(${s})"><path d="M-46 0 Q-56 -60 -46 -120 L46 -120 Q56 -60 46 0Z" fill="#a0703c" ${ol}/><path d="M-52 -34 H52 M-52 -86 H52" stroke="#5a3d22" stroke-width="7"/><ellipse cy="-120" rx="46" ry="12" fill="#efe3c8" ${ol}/></g></g>`;
const cruse=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-10 -70 L10 -70 L8 -60 Q30 -48 28 -24 Q26 -4 0 0 Q-26 -4 -28 -24 Q-30 -48 -8 -60Z" fill="#c2703d" ${ol}/><path d="M28 -40 Q46 -40 44 -22" stroke="${OL}" stroke-width="5" fill="none"/><ellipse cy="-70" rx="12" ry="4" fill="#e9c860" ${sk(2)}/></g>`;
const cake=(id,x,y)=>`<g id="${id}" style="opacity:.5;transition:opacity .4s,transform .6s;transform:translate(${x}px,${y}px)"><ellipse id="${id}-c" rx="30" ry="11" fill="#f2e6c8" ${ol} style="transition:fill .4s"/><path d="M-16 -2 Q0 -8 16 -2" stroke="#b7853f" stroke-width="3" fill="none"/></g>`;
const room=(c='#d9c49a',wx=640)=>`<rect width="1280" height="720" fill="${c}"/><rect y="560" width="1280" height="200" fill="#8a6a4a" ${sk(4)}/>${[0,1,2,3].map(i=>`<rect x="${80+i*320}" y="0" width="22" height="560" fill="${shade(c,-14)}"/>`).join('')}<g transform="translate(${wx} 0)"><rect x="-90" y="150" width="180" height="150" rx="70" fill="#8fd0f2" ${ol}/><path d="M-90 260 Q-40 230 0 250 T90 244 V300 H-90Z" fill="#d8b06c"/><rect x="-90" y="150" width="180" height="150" rx="70" fill="none" ${ol}/><path d="M0 150 V300" stroke="${OL}" stroke-width="5"/></g>`;
const bed=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-150" y="-70" width="300" height="40" rx="10" fill="#8a5a35" ${ol}/><rect x="-140" y="-96" width="280" height="34" rx="14" fill="#efe3c8" ${ol}/><rect x="-158" y="-150" width="26" height="150" rx="8" fill="#7a4a2b" ${ol}/><rect x="132" y="-110" width="26" height="110" rx="8" fill="#7a4a2b" ${ol}/><ellipse cx="-110" cy="-104" rx="34" ry="16" fill="#c9952c" ${ol}/></g>`;
const cover=(id)=>`<g id="${id}" style="opacity:0;transition:opacity 1.6s"><path d="M-130 -96 Q-104 -138 -60 -132 Q20 -124 100 -100 L100 -80 L-130 -80Z" fill="#2f4f8f" ${ol}/><circle cx="-112" cy="-118" r="22" fill="#a87550" ${ol}/><path d="M-130 -126 Q-112 -150 -92 -128" fill="#2a1a10" ${sk(3)}/></g>`;
document.head.insertAdjacentHTML('beforeend','<style>.flap{animation:flap .35s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:center}@keyframes flap{to{transform:scaleY(.55)}}</style>');

S({id:'court',focus:640,draw:()=>`<rect width="1280" height="720" fill="#e9dcc0"/><rect y="600" width="1280" height="160" fill="#b89a6a" ${sk(4)}/>${column(170,600,520,1)}${column(1110,600,520,1)}<path d="M200 600 L1080 600 L1040 640 L240 640Z" fill="#7a1f2a" ${ol}/>${throne(900,600)}
 ${put([['ahab',{x:900,y:616,s:1.12,f:-1}],['elijah',{x:-140,y:640,s:1.14,f:1}]])}`,
 run:async()=>{
  expr('ahab','neutral');walkTo('elijah',470,640,3200);
  await narr('Ahab was king over Israel, and he did more evil in the sight of the LORD than all the kings before him. He served the idol Baal.','',6200);
  await narr('Then Elijah the Tishbite, from Gilead, came and spoke to King Ahab.','',4600,470);
  pose('elijah','point');
  await say('elijah','As surely as the LORD, the God of Israel, lives, whom I serve, there will be no dew or rain in the next few years, except when I say so.',{name:'Elijah, to King Ahab'});
  pose('elijah','stand');expr('ahab','angry');
  await ask({tag:'Bible question',q:'What did Elijah tell King Ahab?',o:['There would be a great flood','There would be no dew nor rain except at his word','Ahab would win every battle'],a:1,
   yes:'Right! “…there shall not be dew nor rain these years, but according to my word.”',ref:'1 Kings 17:1'});
 }});

S({id:'brook',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${sun(1080,120)}${cloud(220,.6,-20)}${hills(DRY,560)}${rocks(160,600,1.1)}${rocks(1150,600,.9)}${acacia(1010,560,.8)}
 ${brook('bk',548,44)}${cracks('dry',546)}${voice('vc')}${rocks(600,622,.5,'#b9ab95')}${meal('ml',590,594)}
 ${raven('r1',TX(260,.36),170,1.35)}${raven('r2',TX(660,.36),120,1.35)}${raven('r3',TX(1010,.36),190,1.35)}
 ${put([['elijah',{x:-140,y:666,s:1.08,f:1}]])}`,
 run:async()=>{
  $('vc').style.opacity=1;
  await narr('Then the LORD spoke to Elijah: “Leave here, go east, and hide by the brook Cherith, near the Jordan. You will drink from the brook, and I have commanded the ravens to feed you there.”','',7600);
  $('vc').style.opacity=0;walkTo('elijah',440,666,3200);
  await narr('So Elijah did what the LORD said. He went and lived by the brook Cherith.','',4600,440);
  expr('elijah','smile');
  let n=0;
  await tapGame({ids:['r1','r2','r3'],hint:'Here come the ravens! Tap each raven to bring Elijah his food.',fx:640,
   onTap:(el)=>{n++;el.style.transform='translate(560px,560px) scale(.7)';setTimeout(()=>{el.style.opacity=0;$('ml').style.opacity=1;hop('elijah')},1300)}});
  await narr('The ravens brought him bread and meat in the morning, and bread and meat in the evening, and he drank from the brook.','',6000,500);
  await ask({tag:'Bible question',q:'Who brought Elijah his food by the brook Cherith?',o:['An angel','The ravens','King Ahab’s servants'],a:1,
   yes:'Right! “And the ravens brought him bread and flesh in the morning, and bread and flesh in the evening; and he drank of the brook.”',ref:'1 Kings 17:6'});
  $('ml').style.opacity=0;$('bk').style.transform='scaleY(.05)';$('bk').style.opacity=0;$('dry').style.opacity=1;expr('elijah','sad');
  await narr('But after a while the brook dried up, because there had been no rain in the land.','',5000);
  $('vc').style.opacity=1;expr('elijah','neutral');
  await narr('Then the LORD said to Elijah, “Get up and go to Zarephath. Stay there. I have commanded a widow there to feed you.”','',6000);
  $('vc').style.opacity=0;
 }});

S({id:'gate',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${sun(160,120)}${cloud(1040,.6,-30)}${hills(DRY,640)}${gate(980,650)}${sticks('st1',560,668)}${sticks('st2',700,676)}
 ${put([['widow',{x:640,y:664,s:1.04,f:-1}],['elijah',{x:-160,y:666,s:1.1,f:1}]])}`,
 run:async()=>{
  walkTo('elijah',330,666,3400);
  await narr('So Elijah went to Zarephath. When he came to the gate of the city, a widow was there gathering sticks.','',5600,480);
  flip('widow',-1);
  await say('elijah','Please bring me a little water in a cup, so I can drink.',{});
  flip('widow',1);walkTo('widow',760,664,1200);await wait(1200,true);flip('widow',-1);
  await say('elijah','And please bring me a piece of bread too.',{});
  expr('widow','sad');
  await say('widow','As surely as the LORD your God lives, I have no bread, only a handful of flour in a jar and a little oil in a jug. I am gathering two sticks to go home and bake it for my son and me, so that we can eat it, and die.',{name:'The widow'});
  await ask({tag:'Bible question',q:'What did the widow have left?',o:['Ten loaves and two fishes','A handful of meal in a barrel and a little oil in a cruse','Nothing at all'],a:1,
   yes:'Right! “I have not a cake, but an handful of meal in a barrel, and a little oil in a cruse…”',ref:'1 Kings 17:12'});
  expr('elijah','smile');
  await say('elijah','Don’t be afraid. Go and do as you said, but first make me a small cake and bring it to me. Then make some for yourself and your son.',{});
  await say('elijah','For the LORD, the God of Israel, says: The jar of flour will not run out and the jug of oil will not run dry until the day the LORD sends rain on the earth.',{});
  expr('widow','surprised');
  await ask({tag:'Bible question',q:'What did the LORD promise about the meal and the oil?',o:['They would last until the LORD sent rain','They would last for seven days','They would be sold for silver'],a:0,
   yes:'Right! “The barrel of meal shall not waste, neither shall the cruse of oil fail, until the day that the LORD sendeth rain upon the earth.”',ref:'1 Kings 17:14'});
 }});

S({id:'house',focus:640,draw:()=>`${room('#e2cfa6',760)}${lamp(70,560,1)}${barrel('br',420,620,1)}${cruse(560,620,1)}<path d="M700 600 H980 V626 H700Z" fill="#8a5a35" ${ol}/>
 ${cake('c1',760,588)}${cake('c2',840,588)}${cake('c3',920,588)}<g id="cnt" style="opacity:0;transition:opacity .3s"><circle cx="640" cy="110" r="54" fill="#142240" ${ol}/><text id="cnt-n" x="640" y="130" text-anchor="middle" font-family="Inter Tight,sans-serif" font-weight="800" font-size="52" fill="#fff">0</text></g>
 ${put([['widow',{x:300,y:650,s:1.04,f:1}],['son',{x:1020,y:654,s:.72,f:-1}],['elijah',{x:1150,y:652,s:1.1,f:-1}]])}`,
 run:async()=>{
  expr('widow','smile');
  await narr('She went and did just what Elijah said. She made the first small cake for him.','',4800,500);
  $('cnt').style.opacity=1;let k=0;
  await tapGame({ids:['c1','c2','c3'],hint:'Day after day there is still flour and oil! Tap each cake to bake it.',fx:840,
   onTap:(el)=>{k++;$('cnt-n').textContent=k;el.style.opacity=1;$(el.id+'-c').style.fill='#e8c27a';const b=$('br');b.style.transform='scale(1.05)';setTimeout(()=>b.style.transform='',250);hop('son')}});
  $('cnt').style.opacity=0;expr('son','happy');expr('elijah','smile');
  await narr('And she, and Elijah, and her household ate for many days. The jar of flour did not run out and the jug of oil did not run dry, just as the LORD had said.','',7000);
 }});

S({id:'sick',focus:640,draw:()=>`${room('#d8c29a',820)}${lamp(70,560,1)}${barrel('br3',220,620,.9)}${cruse(330,620,.9)}
 ${put([['widow',{x:640,y:650,s:1.04,f:-1}],['elijah',{x:1000,y:652,s:1.1,f:-1}]])}`,
 run:async()=>{
  expr('widow','sad');
  await narr('Some time later the widow’s son became sick. He grew worse and worse, until there was no breath left in him.','',6000);
  await say('widow','What do you have against me, man of God? Did you come to remind me of my sin and to kill my son?',{name:'The widow'});
  expr('elijah','sad');
  await say('elijah','Give me your son.',{});
  await narr('Elijah took the boy from her arms and carried him up to the upper room where he was staying, and laid him on his own bed.','',6000);
 }});

S({id:'loft',focus:640,draw:()=>`<rect width="1280" height="720" fill="#2a2440"/><rect y="560" width="1280" height="200" fill="#4a3a2e" ${sk(4)}/>${lamp(160,560,1)}<circle cx="190" cy="520" r="160" fill="#ffb24a" opacity=".12"/>
 <g transform="translate(700 640)">${bed(0,0)}${cover('cv')}</g><g id="life" class="beam"><rect width="1280" height="720" fill="#ffe08a" opacity=".16"/></g>
 ${put([['elijah',{x:420,y:650,s:1.1,f:1}],['son',{x:880,y:656,s:.72,f:-1}]])}`,
 run:async()=>{
  P('son').style.opacity=0;$('cv').style.opacity=1;expr('elijah','sad');
  await narr('Elijah stretched himself out over the child three times, and cried out to the LORD:','',5200,640);
  pose('elijah','pray');
  await say('elijah','O LORD my God, I pray, let this child’s life come back into him!',{});
  $('life').classList.add('on');$('cv').style.opacity=0;P('son').style.opacity=1;expr('son','happy');pose('elijah','joy');expr('elijah','happy');
  await narr('The LORD heard Elijah’s voice. The life of the child came back into him, and he lived!','',5200,640);
  pose('elijah','stand');
 }});

S({id:'mother',focus:640,draw:()=>`${room('#e2cfa6',940)}${lamp(70,560,1)}${barrel('br2',220,620,.9)}${cruse(330,620,.9)}<g id="joy" class="beam"><rect width="1280" height="720" fill="#ffe08a" opacity=".14"/></g>
 ${put([['widow',{x:820,y:650,s:1.04,f:-1}],['elijah',{x:-120,y:652,s:1.1,f:1}],['son',{x:-240,y:656,s:.72,f:1}]])}`,
 run:async()=>{
  expr('widow','sad');walkTo('elijah',470,652,3000);walkTo('son',600,656,3000);
  await narr('Elijah brought the child down from the upper room into the house and gave him to his mother.','',4800,600);
  await say('elijah','Look, your son is alive!',{});
  $('joy').classList.add('on');expr('widow','happy');pose('widow','joy');hop('son');
  await say('widow','Now I know that you are a man of God, and that the word of the LORD you speak is true.',{name:'The widow'});
  pose('widow','stand');
  await ask({tag:'Bible question',q:'What did the widow say when her son was alive again?',o:['“Now by this I know that thou art a man of God, and that the word of the LORD in thy mouth is truth.”','“Go back to the brook Cherith.”','“We have no more meal.”'],a:0,
   yes:'Right! “Now by this I know that thou art a man of God, and that the word of the LORD in thy mouth is truth.”',ref:'1 Kings 17:24'});
  await narr('God provided for Elijah by the brook, and for the widow in her house, and He showed His power over life itself. Next, Elijah meets King Ahab again.','',6200);
 }});
//@@moments
