//@@meta
{"ch":"elijah-2","name":"Elijah","num":2,"ctitle":"Fire on Mount Carmel","ref":"1 Kings 18","verses":"1 Kings 18:1–46","plain":true,"min":9,"desc":"Play Elijah’s story from 1 Kings 18 as an animated storybook: Elijah meets Obadiah and King Ahab, calls Israel to choose on Mount Carmel, the prophets of Baal get no answer, the fire of the LORD falls on Elijah’s altar, and a little cloud like a man’s hand brings the rain. Answer as the story unfolds and lift your branch on the Play &amp; Grow leaderboard.","seo":"Elijah and the Fire on Mount Carmel: Animated Bible Story (1 Kings 18)"}
//@@look
const COAT=['#c8312b','#e9a826','#2f6fd0','#2e9b57','#7a3fa0','#e8662a'];
const LOOK={
 elijah:{name:'Elijah',skin:'#a8714a',robe:'#7a5a3a',sash:'#3b2414',wrap:'#d2c19a',band:'#3b2414',beard:'long',bc:'#2e1d12',staff:1,cls:'b1'},
 ahab:{name:'King Ahab',skin:'#b98a5f',robe:'#7a1f2a',sash:'#e9a826',hair:'#2a1a10',crown:1,beard:'short',bc:'#2a1a10',cls:'b3'},
 obadiah:{name:'Obadiah',skin:'#9c6a47',robe:'#2f4f6f',sash:'#e9d9b0',wrap:'#e2d6b8',band:'#2f4f6f',beard:'short',bc:'#20150d',cls:'b2'},
 servant:{name:'Elijah’s servant',skin:'#b78457',robe:'#d9c9a3',sash:'#2f6fd0',wrap:'#e7dcc4',band:'#5a4026',cls:'b4'},
 bp1:{name:'A prophet of Baal',skin:'#a26f4b',robe:'#5a2a6a',sash:'#e9a826',wrap:'#3b1f45',band:'#e9a826',beard:'short',bc:'#20150d',cls:'b3'},
 bp2:{name:'A prophet of Baal',skin:'#b07a52',robe:'#6a2a3a',sash:'#e9a826',wrap:'#45202c',band:'#e9a826',beard:'short',bc:'#2a1a10',cls:'b2'},
 bp3:{name:'A prophet of Baal',skin:'#8f603f',robe:'#4a2a5a',sash:'#c9952c',wrap:'#2e1d3a',band:'#c9952c',beard:'short',bc:'#1d130c',cls:'b4'},
 i1:{name:'A man of Israel',skin:'#9a6844',robe:'#8a6a3e',sash:'#3b2a1a',wrap:'#d2c19a',band:'#2a1d12',beard:'short',bc:'#20150d',cls:'b2'},
 i2:{name:'A woman of Israel',lash:1,skin:'#a87550',robe:'#2f6f8f',sash:'#e9a826',wrap:'#efe3c8',band:'#c9952c',cls:'b3'},
 i3:{name:'A man of Israel',skin:'#b07a52',robe:'#3e6b46',sash:'#e9d9b0',wrap:'#c9b78e',band:'#2a1d12',beard:'short',bc:'#2a1a10',cls:'b4'}
};
const DEFS_X=`<radialGradient id="godL" cx=".5" cy=".3" r=".6"><stop offset="0" stop-color="#fff6d0" stop-opacity=".95"/><stop offset=".5" stop-color="#ffe08a" stop-opacity=".45"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient>
<linearGradient id="fireG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".45" stop-color="#ffb13b"/><stop offset="1" stop-color="#ff6a1a"/></linearGradient>
<linearGradient id="skyR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#44506a"/><stop offset="1" stop-color="#7d889c"/></linearGradient>`;
const END={num:2,verse:'“The LORD, he is the God; the LORD, he is the God.”',cite:'1 KINGS 18:39 · KJV',
 q:'is anything trying to share God’s place in your heart?',a:['Yes, I need to choose God fully','No, the LORD is my God'],
 r:['Elijah asked the people, “How long halt ye between two opinions?” Today you can choose. Tell the LORD He alone is your God, and put Him first.','Then live it boldly, like Elijah. Pray, and expect God to answer. The God who answered by fire still hears His people.'],
 pray:'Father, You are the LORD; You alone are God. Turn my heart fully back to You. Let Your fire fall on my life and my prayers, and send showers of blessing, in the name of Jesus.',
 next:Date.now()>=Date.parse('2027-01-11T15:00:00Z')?{ch:'elijah-3',label:'Chapter 3',title:'The Still Small Voice',ready:1}:null,more:'More of Elijah’s story is coming.'};
//@@scenes
/* Elijah 2 props */
const TX=(x,k=.4,fx=640)=>portrait()?Math.round(fx+(x-fx)*k):x;   /* phones show only the middle of the scene: pull tap targets in */
const voice=(id)=>`<g id="${id}" style="opacity:0;transition:opacity 1.4s"><ellipse cx="640" cy="200" rx="560" ry="330" fill="url(#godL)"/>${[...Array(9)].map((_,i)=>`<path d="M640 -40 L${360+i*70} 760" stroke="#fff1b8" stroke-width="10" opacity=".18"/>`).join('')}</g>`;
const peak=(c='#8a9a7a')=>`<path d="M-40 720 L-40 470 Q200 380 420 400 Q640 330 860 400 Q1080 380 1320 470 L1320 720Z" fill="${c}" ${ol}/><path d="M-40 520 Q300 470 640 500 T1320 520" stroke="${shade(c,-18)}" stroke-width="5" fill="none"/>`;
const stoneAlt=(id,x,y,broken)=>`<g id="${id}" transform="translate(${x} ${y})">${(broken?[[-70,0],[30,0],[-10,-14]]:[[-80,0],[-40,0],[0,0],[40,0],[80,0],[-60,-34],[-20,-34],[20,-34],[60,-34],[-40,-68],[0,-68],[40,-68]]).map(([a,b],i)=>`<rect id="${id}-s${i}" x="${a-20}" y="${b-34}" width="40" height="34" rx="7" fill="#9a8f80" ${ol} style="transition:opacity .4s"/>`).join('')}</g>`;
const wood=(id,x,y)=>`<g id="${id}" style="transition:opacity .6s"><g transform="translate(${x} ${y})">${[-14,0,14].map((b,i)=>`<rect x="-66" y="${b-8}" width="132" height="14" rx="6" fill="#8a5a35" ${sk(3)} transform="rotate(${i%2?4:-4})"/>`).join('')}</g></g>`;
const bull=(id,x,y,s=1)=>`<g id="${id}" style="transition:opacity .6s"><g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="-30" rx="58" ry="26" fill="#8a5a35" ${ol}/><circle cx="58" cy="-40" r="20" fill="#8a5a35" ${ol}/><path d="M48 -58 Q40 -72 30 -70 M68 -58 Q76 -72 86 -70" stroke="#efe3c8" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="64" cy="-44" r="3" fill="${OL}"/></g></g>`;
const trench=(id,x,y,w)=>`<g id="${id}"><rect x="${x-w/2}" y="${y}" width="${w}" height="22" rx="10" fill="#6b5a44" ${sk(3)}/><rect id="${id}-w" x="${x-w/2+6}" y="${y+4}" width="${w-12}" height="14" rx="7" fill="#4fb0e0" style="opacity:0;transition:opacity .8s"/></g>`;
const pot=(id,x,y)=>`<g id="${id}" style="transition:transform .8s,opacity .4s"><g transform="translate(${x} ${y})"><path d="M-30 0 Q-40 -44 -30 -80 L30 -80 Q40 -44 30 0Z" fill="#c2703d" ${ol}/><ellipse cy="-80" rx="30" ry="8" fill="#4fb0e0" ${sk(3)}/><path d="M-36 -26 H36" stroke="#8a4a24" stroke-width="5"/></g></g>`;
const fire=(id,x,y)=>`<g id="${id}" style="opacity:0;transition:opacity .5s"><path d="M${x-150} ${y} Q${x-180} ${y-140} ${x-90} ${y-220} Q${x-60} ${y-150} ${x-30} ${y-200} Q${x} ${y-300} ${x+30} ${y-200} Q${x+70} ${y-150} ${x+90} ${y-230} Q${x+180} ${y-140} ${x+150} ${y}Z" fill="#ff8a2a" ${sk(4)}/><path d="M${x-80} ${y} Q${x-90} ${y-90} ${x-30} ${y-140} Q${x} ${y-190} ${x+30} ${y-140} Q${x+90} ${y-90} ${x+80} ${y}Z" fill="#ffd23f"/></g>`;
const fall=(id)=>`<g id="${id}" style="opacity:0;transition:opacity .4s"><path d="M560 -20 Q520 200 590 380 L690 380 Q760 200 720 -20Z" fill="url(#fireG)" opacity=".95" ${sk(3)}/><rect width="1280" height="720" fill="#ffd27a" opacity=".22"/></g>`;
const smoke=(id,x,y)=>`<g id="${id}" style="opacity:0;transition:opacity 1.2s,transform 4s ease-out;transform:translate(0,0)">${[0,1,2].map(i=>`<ellipse cx="${x+(i-1)*40}" cy="${y-i*50}" rx="${50-i*8}" ry="${30-i*4}" fill="#d9d4cc" opacity=".8" ${sk(2)}/>`).join('')}</g>`;
const seaBand=(y)=>`<rect x="-40" y="${y}" width="1360" height="${720-y+40}" fill="#3f86b8" ${sk(4)}/>${[0,1,2,3].map(i=>`<path d="M${60+i*320} ${y+40} q30 -10 60 0 t60 0" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>`).join('')}`;
const look=(id,x,y)=>`<g id="${id}"><circle cx="${x}" cy="${y}" r="30" fill="#fff" opacity=".22" ${sk(3)}/><path d="M${x-14} ${y} Q${x} ${y-12} ${x+14} ${y} Q${x} ${y+12} ${x-14} ${y}Z" fill="#fff" ${sk(2.4)}/><circle cx="${x}" cy="${y}" r="4" fill="${OL}"/></g>`;
const handCloud=(id,x,y)=>`<g id="${id}" style="opacity:0;transform-box:fill-box;transform-origin:50% 50%;transition:opacity 1s,transform 4s ease-in-out"><g transform="translate(${x} ${y})"><ellipse rx="34" ry="16" fill="#eef2f6" ${ol}/><ellipse cx="-22" cy="-10" rx="14" ry="12" fill="#eef2f6" ${sk(3)}/><ellipse cx="12" cy="-14" rx="16" ry="13" fill="#eef2f6" ${sk(3)}/></g></g>`;
const storm=(id)=>`<g id="${id}" style="opacity:0;transition:opacity 2s"><rect width="1280" height="460" fill="url(#skyR)"/>${[[180,90],[520,60],[860,100],[1150,70]].map(([x,y])=>`<g transform="translate(${x} ${y}) scale(1.6)"><ellipse rx="80" ry="34" fill="#6d7486" ${ol}/><ellipse cx="-50" cy="-20" rx="40" ry="30" fill="#6d7486" ${sk(3)}/><ellipse cx="40" cy="-26" rx="46" ry="34" fill="#6d7486" ${sk(3)}/></g>`).join('')}</g>`;
const rain=`<g id="rain" style="opacity:0;transition:opacity 1s">${[...Array(46)].map((_,i)=>`<path class="drop" d="M${(i*29)%1300} ${(i*67)%600} l-10 34" stroke="#cfe6ff" stroke-width="4" stroke-linecap="round" opacity=".75" style="animation:fall ${0.7+(i%5)*0.12}s linear infinite;animation-delay:-${(i%9)*0.1}s"/>`).join('')}</g>`;
const people=['i1','i2','i3'];
document.head.insertAdjacentHTML('beforeend','<style>@keyframes fall{to{transform:translate(-40px,180px)}}.fl2{animation:fl2 .5s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 100%}@keyframes fl2{to{transform:scale(1.06,.94)}}</style>');

S({id:'road',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${sun(1080,120)}${hills(DRY,650)}${road(650,'#d9b77a')}${acacia(160,640,.8)}${rocks(1180,650,.8)}${voice('vc')}
 ${put([['elijah',{x:300,y:668,s:1.1,f:1}],['obadiah',{x:1460,y:664,s:1.04,f:-1}],['ahab',{x:1480,y:664,s:1.1,f:-1}]])}`,
 run:async()=>{
  $('vc').style.opacity=1;
  await narr('Many days later, in the third year with no rain, the LORD spoke to Elijah: “Go and show yourself to Ahab, and I will send rain on the earth.”','',6800);
  $('vc').style.opacity=0;walkTo('elijah',420,668,1600);walkTo('obadiah',900,664,3600);
  await narr('There was a terrible famine. Ahab had sent Obadiah, who was in charge of his palace, to look for grass for the animals. Obadiah feared the LORD greatly; when Jezebel was killing the LORD’s prophets, he hid a hundred of them in caves and fed them bread and water.','',9000,640);
  expr('obadiah','surprised');pose('obadiah','pray');
  await say('obadiah','Is it really you, my lord Elijah?',{});
  pose('obadiah','stand');
  await say('elijah','It is I. Go and tell your master, “Elijah is here.”',{});
  walkTo('obadiah',1500,664,2600);walkTo('ahab',840,664,3400);await wait(3400,true);
  expr('ahab','angry');
  await say('ahab','Is that you, you troubler of Israel?',{});
  await say('elijah','I have not troubled Israel. You and your father’s family have, because you turned away from the LORD’s commands and followed the Baals. Now gather all Israel to meet me on Mount Carmel, with the prophets of Baal.',{});
 }});

S({id:'carmel',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${sun(160,110)}${cloud(980,.6,-20)}${peak()}
 ${put([['elijah',{x:640,y:600,s:1.06,f:1}],['i1',{x:240,y:640,s:.94,f:1}],['i2',{x:120,y:650,s:.92,f:1}],['i3',{x:360,y:656,s:.92,f:1}],['bp1',{x:930,y:640,s:.96,f:-1}],['bp2',{x:1050,y:650,s:.94,f:-1}],['bp3',{x:1160,y:644,s:.94,f:-1}]])}`,
 run:async()=>{
  await narr('So Ahab gathered all the people of Israel and the prophets of Baal on Mount Carmel.','',4800);
  flip('elijah',-1);pose('elijah','point');
  await say('elijah','How long will you waver between two opinions? If the LORD is God, follow Him; but if Baal is God, follow him.',{});
  pose('elijah','stand');
  await narr('And the people did not say a word.','',3400);
  await ask({tag:'Bible question',q:'What did Elijah ask the people on Mount Carmel?',o:['“How long halt ye between two opinions?”','“Who will go up to the mountain?”','“Where is the king?”'],a:0,
   yes:'Right! “How long halt ye between two opinions? if the LORD be God, follow him: but if Baal, then follow him.”',ref:'1 Kings 18:21'});
  flip('elijah',1);
  await say('elijah','I am the only prophet of the LORD left, but Baal has four hundred and fifty prophets. Bring two bulls. Let them choose one and lay it on the wood, but put no fire under it. I will do the same with the other.',{});
  await say('elijah','You call on the name of your god, and I will call on the name of the LORD. The God who answers by fire, He is God.',{});
  people.forEach(id=>expr(id,'happy'));
  await say('i1','That is a good idea!',{name:'All the people'});
  await ask({tag:'Bible question',q:'How would everyone know who was the true God?',o:['The God who answered by fire','The god with the most prophets','The god with the biggest altar'],a:0,
   yes:'Right! “…the God that answereth by fire, let him be God. And all the people answered and said, It is well spoken.”',ref:'1 Kings 18:24'});
 }});

S({id:'baal',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${sun(640,90)}${peak('#93a37f')}${stoneAlt('ba',640,560)}${wood('bw',640,462)}${bull('bb',600,452,.8)}
 ${put([['bp1',{x:420,y:640,s:1.0,f:1}],['bp2',{x:860,y:644,s:.98,f:-1}],['bp3',{x:300,y:652,s:.96,f:1}],['elijah',{x:1130,y:640,s:1.04,f:-1}]])}`,
 run:async()=>{
  pose('bp1','joy');pose('bp2','joy');pose('bp3','joy');
  await narr('The prophets of Baal took their bull, prepared it, and called on the name of Baal from morning until noon:','',5400);
  await say('bp1','O Baal, hear us!',{name:'The prophets of Baal'});
  hop('bp1');hop('bp2');hop('bp3');await wait(900,true);hop('bp1');hop('bp2');hop('bp3');
  await narr('But there was no voice, and no one answered. They leaped about on the altar they had made.','',5000);
  expr('elijah','smile');
  await say('elijah','Shout louder! Surely he is a god! Maybe he is busy, or he has gone away on a journey. Maybe he is asleep and must be woken up!',{});
  pose('bp1','stand');pose('bp2','stand');pose('bp3','stand');['bp1','bp2','bp3'].forEach(id=>expr(id,'sad'));
  await narr('They cried louder and kept on until the time of the evening sacrifice. But there was no voice, no one answered, and no one paid attention.','',6400);
 }});

S({id:'altar',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyE)"/>${sun(1080,170)}${peak('#9a9a72')}${trench('tr',640,560,420)}${stoneAlt('ra',640,560,1)}<g id="whole" style="opacity:0;transition:opacity .8s">${stoneAlt('wa',640,560)}${wood('ew',640,458)}${bull('eb',600,448,.8)}</g>
 ${pot('j1',TX(300,.45),690)}${pot('j2',TX(400,.45),700)}${pot('j3',TX(880,.45),700)}${pot('j4',TX(980,.45),690)}
 ${put([['elijah',{x:1150,y:640,s:1.06,f:-1}],['i1',{x:180,y:660,s:.9,f:1}],['i2',{x:80,y:664,s:.9,f:1}]])}`,
 run:async()=>{
  flip('elijah',-1);
  await say('elijah','Come near to me.',{name:'Elijah, to all the people'});
  walkTo('elijah',1120,640,600);
  await narr('The altar of the LORD had been broken down, so Elijah repaired it. He took twelve stones, one for each of the tribes of the sons of Jacob, and built an altar in the name of the LORD.','',7600);
  $('ra').style.opacity=0;$('whole').style.opacity=1;
  await narr('He dug a trench around the altar, put the wood in order, cut the bull in pieces and laid it on the wood.','',5400);
  await ask({tag:'Bible question',q:'How many stones did Elijah use to build the altar?',o:['Seven','Ten','Twelve'],a:2,
   yes:'Right! “And Elijah took twelve stones, according to the number of the tribes of the sons of Jacob…”',ref:'1 Kings 18:31'});
  await say('elijah','Fill four large jars with water and pour it on the offering and on the wood. Do it again! Do it a third time!',{});
  let n=0;
  await tapGame({ids:['j1','j2','j3','j4'],hint:'Four jars of water, three times over! Tap each jar to pour the water on the altar.',fx:640,
   onTap:(el)=>{n++;el.style.transform='translate(0,-120px)';setTimeout(()=>el.style.opacity=0,800);if(n>=2)$('tr-w').style.opacity=1;burstAt(640,430)}});
  await narr('The water ran down around the altar, and he filled the trench with water too.','',4400);
 }});

S({id:'fire',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyE)"/>${sun(1080,170)}${peak('#9a9a72')}${trench('tr2',640,560,420)}<g id="alt2" style="transition:opacity 1.2s">${stoneAlt('wa2',640,560)}${wood('ew2',640,458)}${bull('eb2',600,448,.8)}</g>
 ${fall('ff')}<g class="fl2">${fire('fx',640,560)}</g>${smoke('sm',640,300)}
 ${put([['elijah',{x:900,y:640,s:1.06,f:-1}],['i1',{x:220,y:660,s:.9,f:1}],['i2',{x:110,y:664,s:.9,f:1}],['i3',{x:330,y:668,s:.9,f:1}],['bp1',{x:1160,y:648,s:.92,f:-1}]])}`,
 run:async()=>{
  $('tr2-w').style.opacity=1;pose('elijah','pray');
  await narr('At the time of the evening sacrifice, Elijah the prophet came near and prayed:','',4400);
  await say('elijah','LORD, the God of Abraham, Isaac and Israel, let it be known today that You are God in Israel and that I am Your servant, and that I have done all these things at Your word.',{});
  await say('elijah','Answer me, O LORD, answer me, so these people will know that You, LORD, are God, and that You are turning their hearts back again.',{});
  $('ff').style.opacity=1;await wait(700,true);$('fx').style.opacity=1;$('alt2').style.opacity=0;$('tr2-w').style.opacity=0;
  pose('elijah','joy');people.forEach(id=>{expr(id,'surprised')});expr('bp1','surprised');
  await narr('Then the fire of the LORD fell! It burned up the offering, the wood, the stones and the dust, and licked up the water in the trench.','',6400);
  $('ff').style.opacity=0;$('sm').style.opacity=1;$('sm').style.transform='translate(0,-120px)';
  await ask({tag:'Bible question',q:'What happened when Elijah prayed?',o:['Nothing happened','The fire of the LORD fell and burned up everything, even the water','A great wind blew the altar away'],a:1,
   yes:'Right! “Then the fire of the LORD fell, and consumed the burnt sacrifice, and the wood, and the stones, and the dust, and licked up the water that was in the trench.”',ref:'1 Kings 18:38'});
  pose('elijah','stand');people.forEach(id=>{pose(id,'pray');expr(id,'happy')});
  await say('i1','The LORD, He is God! The LORD, He is God!',{name:'All the people'});
  people.forEach(id=>pose(id,'stand'));
 }});

S({id:'cloud',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${storm('st')}${seaBand(330)}${look('l1',TX(200,.32),380)}${look('l2',TX(380,.32),430)}${look('l3',TX(560,.32),370)}${look('l4',TX(740,.32),430)}${look('l5',TX(920,.32),380)}${look('l6',TX(1100,.32),430)}${look('l7',TX(1200,.32),360)}${handCloud('hc',640,290)}
 <path d="M-40 720 L-40 560 Q300 500 640 530 Q980 500 1320 560 L1320 720Z" fill="#8a9a7a" ${ol}/>${rain}
 <g id="cnt" style="opacity:0;transition:opacity .3s"><circle cx="640" cy="110" r="54" fill="#142240" ${ol}/><text id="cnt-n" x="640" y="130" text-anchor="middle" font-family="Inter Tight,sans-serif" font-weight="800" font-size="52" fill="#fff">0</text></g>
 ${put([['elijah',{x:420,y:640,s:1.04,f:1}],['servant',{x:780,y:644,s:1.0,f:1}]])}`,
 run:async()=>{
  await say('elijah','Go up now, eat and drink, for I hear the sound of heavy rain.',{name:'Elijah, to Ahab'});
  pose('elijah','pray');
  await narr('Elijah went up to the top of Carmel. He bent down to the ground and put his face between his knees.','',5400,420);
  await say('elijah','Go up and look toward the sea.',{name:'Elijah, to his servant'});
  $('cnt').style.opacity=1;
  await tapGame({ids:['l1','l2','l3','l4','l5','l6','l7'],hint:'“There is nothing.” “Go again!” Tap the sea seven times to help the servant look.',fx:640,
   onTap:(el,k)=>{$('cnt-n').textContent=k;el.style.opacity=.2;hop('servant');if(k===7){$('hc').style.opacity=1}}});
  $('cnt').style.opacity=0;expr('servant','surprised');
  await say('servant','Look! A little cloud as small as a man’s hand is rising out of the sea!',{});
  await ask({tag:'Bible question',q:'What did the servant see the seventh time?',o:['A ship with sails','A little cloud out of the sea, like a man’s hand','A great fish'],a:1,
   yes:'Right! “Behold, there ariseth a little cloud out of the sea, like a man’s hand.”',ref:'1 Kings 18:44'});
  pose('elijah','stand');$('hc').style.transform='scale(3)';$('st').style.opacity=1;
  await narr('Soon the sky grew black with clouds and wind, and there was a great rain!','',4600);
  $('rain').style.opacity=1;pose('elijah','joy');expr('elijah','happy');expr('servant','happy');
  await narr('The hand of the LORD came on Elijah. He tucked his cloak into his belt and ran ahead of Ahab’s chariot all the way to Jezreel.','',6400);
  walkTo('elijah',1500,640,3200);await wait(1600,true);
 }});
//@@moments
