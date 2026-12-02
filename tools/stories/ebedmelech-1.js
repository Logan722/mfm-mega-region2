//@@meta
{"ch":"ebedmelech-1","name":"Ebed-melech","num":1,"ctitle":"Out of the Pit","ref":"Jeremiah 38–39","verses":"Jeremiah 38:1–13 and 39:15–18","plain":true,"min":7,"desc":"Play the story of Ebed-melech from Jeremiah 38 as an animated storybook: the princes throw Jeremiah into a muddy dungeon, Ebed-melech the Ethiopian speaks up to the king, and with thirty men, old rags and ropes he pulls the prophet out. Then God promises to save him, because he trusted in the LORD. Answer as the story unfolds and lift your branch on the Play &amp; Grow leaderboard.","seo":"Ebed-melech Rescues Jeremiah from the Pit: Animated Bible Story (Jeremiah 38)"}
//@@look
const COAT=['#c8312b','#e9a826','#2f6fd0','#2e9b57','#7a3fa0','#e8662a'];
const LOOK={
 ebed:{name:'Ebed-melech',skin:'#5e3b24',robe:'#e9dcc0',sash:'#2f6fd0',wrap:'#2f6fd0',band:'#e9a826',beard:'short',bc:'#1a100a',cls:'b1'},
 jeremiah:{name:'Jeremiah',age:1,brow:'#d8d2c6',skin:'#b07a52',robe:'#5a3e6e',sash:'#c9952c',wrap:'#efe3c8',band:'#5a3e6e',beard:'long',bc:'#d8d2c6',cls:'b3'},
 king:{name:'King Zedekiah',skin:'#a87550',robe:'#2f4f8f',sash:'#e9a826',hair:'#2a1a10',crown:1,beard:'short',bc:'#2a1a10',cls:'b2'},
 prince1:{name:'One of the princes',skin:'#a26f4b',robe:'#7a1f2a',sash:'#e9a826',turban:'#3b2a1a',beard:'short',bc:'#20150d',cls:'b4'},
 prince2:{name:'One of the princes',skin:'#b07a52',robe:'#3e6b46',sash:'#e9a826',turban:'#7a1f2a',beard:'short',bc:'#2a1a10',cls:'b2'},
 man1:{name:'One of the thirty men',skin:'#9a6844',robe:'#8a6a3e',sash:'#3b2a1a',wrap:'#d2c19a',band:'#2a1d12',beard:'short',bc:'#20150d',cls:'b3'},
 man2:{name:'One of the thirty men',skin:'#b78457',robe:'#c46a2b',sash:'#2f4f8f',wrap:'#e2d6b8',band:'#4a3420',cls:'b4'}
};
const DEFS_X=`<radialGradient id="godL" cx=".5" cy=".3" r=".6"><stop offset="0" stop-color="#fff6d0" stop-opacity=".95"/><stop offset=".5" stop-color="#ffe08a" stop-opacity=".45"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient>`;
const END={num:1,verse:'“For I will surely deliver thee… because thou hast put thy trust in me, saith the LORD.”',cite:'JEREMIAH 39:18 · KJV',
 q:'do you know someone who is “in a pit” right now?',a:['Yes, someone needs help','I am the one in the pit'],
 r:['Ebed-melech was not a prince or a prophet. He was a servant from far away, but he spoke up and he acted. Ask God how you can help them this week, even with something as small as old rags and a rope.','Then take heart. God sent Ebed-melech to Jeremiah, and He can send help to you. Keep trusting the LORD. Tell someone you trust, and let them help pull you out.'],
 pray:'Father, give me the courage of Ebed-melech, to speak up for what is right and to help people in trouble. And when I am in a pit, send help and lift me out, because I put my trust in You, in the name of Jesus.',
 next:null,more:'More Bible Stories come every Monday.'};
//@@scenes
/* Ebed-melech props */
const TX=(x,k=.4,fx=640)=>portrait()?Math.round(fx+(x-fx)*k):x;   /* phones show only the middle of the scene: pull tap targets in */
const throne=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-70" y="-200" width="140" height="200" rx="12" fill="#e9a826" ${ol}/><rect x="-52" y="-180" width="104" height="120" rx="8" fill="#2f4f8f" ${ol}/><rect x="-86" y="-70" width="172" height="40" rx="8" fill="#c9952c" ${ol}/><path d="M-30 -150 L0 -120 L30 -150" stroke="#e9a826" stroke-width="7" fill="none"/></g>`;
const voice=(id)=>`<g id="${id}" style="opacity:0;transition:opacity 1.4s"><ellipse cx="640" cy="200" rx="560" ry="330" fill="url(#godL)"/>${[...Array(9)].map((_,i)=>`<path d="M640 -40 L${360+i*70} 760" stroke="#fff1b8" stroke-width="10" opacity=".18"/>`).join('')}</g>`;
const gateB=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-260" y="-300" width="520" height="300" fill="#c9a46e" ${ol}/>${[...Array(8)].map((_,i)=>`<rect x="${-254+i*66}" y="-330" width="40" height="34" fill="#c9a46e" ${ol}/>`).join('')}<path d="M-90 0 V-160 Q0 -250 90 -160 V0Z" fill="#3b2a1a" ${ol}/></g>`;
const citywallE=(x,y,w,c='#b8925c')=>`<g transform="translate(${x} ${y})"><rect x="0" y="-150" width="${w}" height="150" fill="${c}" ${ol}/>${[...Array(Math.floor(w/60))].map((_,i)=>`<rect x="${i*60+8}" y="-178" width="36" height="30" fill="${c}" ${ol}/>`).join('')}<path d="M0 -100 H${w}" stroke="${shade(c,-25)}" stroke-width="4"/></g>`;
/* the dungeon, seen from the side: deep, with mud at the bottom */
const dungeon=(x,top)=>`<g><rect x="${x-150}" y="${top}" width="300" height="${740-top}" fill="#3a2614" ${ol}/><rect x="${x-132}" y="${top+8}" width="264" height="${740-top}" fill="#22160b"/>${[...Array(6)].map((_,i)=>`<ellipse cx="${x-132+(i%2?8:256)}" cy="${top+40+i*44}" rx="12" ry="8" fill="#5a3d22" ${sk(3)}/>`).join('')}<path d="M${x-132} 640 Q${x-60} 620 ${x} 640 T${x+132} 636 V740 H${x-132}Z" fill="#5a4630" ${sk(3)}/><path d="M${x-176} ${top} h352" stroke="${OL}" stroke-width="5"/>${[...Array(8)].map((_,i)=>`<ellipse cx="${x-170+i*48}" cy="${top-4}" rx="24" ry="12" fill="#9a8f80" ${sk(3.5)}/>`).join('')}</g>`;
const cord=(id,x,top,len)=>`<g id="${id}" style="transition:opacity .4s"><path id="${id}-p" d="M${x} ${top-30} V${top+len}" stroke="#c9a46e" stroke-width="6" stroke-linecap="round"/><path d="M${x} ${top-30} V${top+len}" stroke="${OL}" stroke-width="1.6" opacity=".5"/></g>`;
const rag=(id,x,y,c)=>`<g id="${id}" style="transition:transform 1s ease-in,opacity .4s"><g transform="translate(${x} ${y}) scale(1.35)"><path d="M-34 -10 Q-20 -24 0 -16 Q22 -26 34 -8 Q30 12 10 8 Q-6 18 -24 10Z" fill="${c}" ${ol}/><path d="M-20 -4 L-6 4 M8 -10 L18 0" stroke="${shade(c,-30)}" stroke-width="3" stroke-linecap="round"/></g></g>`;
const shelf=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-160" y="-16" width="320" height="16" fill="#8a5a35" ${ol}/><rect x="-150" y="0" width="14" height="80" fill="#7a4a2b" ${ol}/><rect x="136" y="0" width="14" height="80" fill="#7a4a2b" ${ol}/></g>`;
const hand=(id,x,y)=>`<g id="${id}"><circle cx="${x}" cy="${y}" r="34" fill="#fff" opacity=".22" ${sk(3)}/><path d="M${x} ${y-18} V${y+18} M${x-12} ${y+6} L${x} ${y+18} L${x+12} ${y+6}" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="rotate(180 ${x} ${y})"/></g>`;

S({id:'court',focus:640,draw:()=>`<rect width="1280" height="720" fill="#e9dcc0"/><rect y="600" width="1280" height="160" fill="#b89a6a" ${sk(4)}/>${column(160,600,520,1)}${column(1120,600,520,1)}${throne(980,600)}
 ${put([['king',{x:980,y:616,s:1.1,f:-1}],['prince1',{x:520,y:640,s:1.06,f:1}],['prince2',{x:380,y:646,s:1.04,f:1}]])}`,
 run:async()=>{
  await narr('Babylon’s army was all around Jerusalem. The prophet Jeremiah kept telling the people what the LORD had said: the city would be given into the hand of the king of Babylon.','',7000);
  expr('prince1','angry');expr('prince2','angry');
  await say('prince1','Please, let this man be put to death! He is making the soldiers and all the people lose heart with these words. This man is not looking for their good, but for their harm.',{name:'The princes, to the king'});
  expr('king','sad');
  await say('king','Look, he is in your hands. The king can do nothing against you.',{name:'King Zedekiah'});
 }});

S({id:'pit',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyE)"/>${sun(1100,140)}<rect y="300" width="1280" height="460" fill="#b89a6a" ${sk(4)}/>${citywallE(0,300,1280)}${dungeon(640,300)}${cord('c1',600,300,0)}${cord('c2',680,300,0)}
 ${put([['jeremiah',{x:640,y:300,s:.92,f:1}],['prince1',{x:360,y:330,s:.9,f:1}],['prince2',{x:920,y:334,s:.9,f:-1}]])}`,
 run:async()=>{
  expr('jeremiah','sad');
  await narr('So they took Jeremiah and let him down with ropes into the dungeon of Malchiah, in the court of the prison.','',5600);
  $('c1-p').setAttribute('d','M600 270 V560');$('c2-p').setAttribute('d','M680 270 V560');
  walkTo('jeremiah',640,672,3600);await wait(3600,true);
  $('c1').style.opacity=0;$('c2').style.opacity=0;walkTo('prince1',-200,330,2400);walkTo('prince2',1480,334,2400);
  await narr('There was no water in the dungeon, only mud, and Jeremiah sank down into the mud.','',5000,640);
  await ask({tag:'Bible question',q:'What happened to Jeremiah in the dungeon?',o:['He found water to drink','He sank in the mud','He climbed out by himself'],a:1,
   yes:'Right! “…and in the dungeon there was no water, but mire: so Jeremiah sunk in the mire.”',ref:'Jeremiah 38:6'});
 }});

S({id:'gate',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${sun(160,110)}<rect y="600" width="1280" height="160" fill="#d8b06c" ${sk(4)}/>${gateB(900,600)}${throne(900,600)}
 ${put([['king',{x:900,y:616,s:1.08,f:-1}],['ebed',{x:-160,y:650,s:1.08,f:1}]])}`,
 run:async()=>{
  await narr('Now Ebed-melech, an Ethiopian, an official in the king’s palace, heard that they had put Jeremiah in the dungeon. The king was sitting in the Gate of Benjamin.','',7000);
  walkTo('ebed',560,650,3400);await wait(3400,true);pose('ebed','give');
  await say('ebed','My lord the king, these men have done wrong in all they have done to Jeremiah the prophet. They have thrown him into the dungeon, and he will die of hunger there, for there is no more bread in the city.',{});
  pose('ebed','stand');
  await ask({tag:'Bible question',q:'Who spoke up to the king for Jeremiah?',o:['The princes','Ebed-melech the Ethiopian','The king of Babylon'],a:1,
   yes:'Right! “My lord the king, these men have done evil in all that they have done to Jeremiah the prophet…”',ref:'Jeremiah 38:9'});
  expr('king','neutral');pose('king','point');
  await say('king','Take thirty men from here with you, and lift Jeremiah the prophet out of the dungeon before he dies.',{name:'King Zedekiah'});
  pose('king','stand');expr('ebed','happy');
  await ask({tag:'Bible question',q:'How many men did the king tell Ebed-melech to take?',o:['Three','Twelve','Thirty'],a:2,
   yes:'Right! “Take from hence thirty men with thee, and take up Jeremiah the prophet out of the dungeon, before he die.”',ref:'Jeremiah 38:10'});
 }});

S({id:'store',focus:640,draw:()=>`<rect width="1280" height="720" fill="#cdb88e"/><rect y="560" width="1280" height="200" fill="#8a6a4a" ${sk(4)}/>${[0,1,2,3].map(i=>`<rect x="${80+i*320}" y="0" width="22" height="560" fill="#b9a376"/>`).join('')}${shelf(640,420)}${jar(560,404,.6)}${jar(720,404,.6,'#a85a3a')}
 ${rag('r1',TX(300),520,'#e2d2a8')}${rag('r2',TX(440),540,'#c7b6e0')}${rag('r3',TX(840),540,'#e8c49a')}${rag('r4',TX(980),520,'#b9d1c2')}
 ${put([['ebed',{x:640,y:660,s:1.08,f:1}],['man1',{x:160,y:666,s:1.0,f:1}],['man2',{x:1120,y:666,s:1.0,f:-1}]])}`,
 run:async()=>{
  await narr('Ebed-melech took the men with him and went into the king’s palace, to a room under the treasury. There he found old worn-out clothes and old rags.','',6600);
  await tapGame({ids:['r1','r2','r3','r4'],hint:'Help Ebed-melech gather the old rags: tap each one.',fx:640,
   onTap:(el)=>{el.style.transform='translate(0,60px) scale(.8)';hop('ebed');setTimeout(()=>el.style.opacity=0,700)}});
  pose('ebed','hold');
  await narr('He took them and carried them to the dungeon.','',3400);
  pose('ebed','stand');
 }});

S({id:'rescue',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${sun(1100,120)}<rect y="300" width="1280" height="460" fill="#b89a6a" ${sk(4)}/>${citywallE(0,300,1280)}${dungeon(640,300)}${cord('c3',620,300,330)}${cord('c4',660,300,330)}
 ${rag('rd1',620,330,'#b9a68a')}${rag('rd2',660,330,'#9a8a7a')}${hand('hd1',555,430)}${hand('hd2',725,480)}${hand('hd3',555,540)}<g id="up" class="beam"><rect width="1280" height="720" fill="#ffe08a" opacity=".12"/></g>
 ${put([['jeremiah',{x:640,y:672,s:.92,f:1}],['ebed',{x:430,y:332,s:.92,f:1}],['man1',{x:830,y:334,s:.9,f:-1}],['man2',{x:960,y:336,s:.88,f:-1}]])}`,
 run:async()=>{
  expr('jeremiah','sad');
  $('rd1').style.transform='translate(0,250px)';$('rd2').style.transform='translate(0,250px)';
  await narr('He let the old rags down by ropes into the dungeon to Jeremiah.','',4400,640);
  await say('ebed','Put these old rags and clothes under your arms, under the ropes.',{name:'Ebed-melech, to Jeremiah'});
  $('rd1').style.opacity=0;$('rd2').style.opacity=0;expr('jeremiah','neutral');
  await narr('And Jeremiah did so.','',2600,640);
  await ask({tag:'Bible question',q:'What did Ebed-melech send down for Jeremiah to put under his arms?',o:['Old rags and worn-out clothes','A golden chain','A ladder'],a:0,
   yes:'Right! “Put now these old cast clouts and rotten rags under thine armholes under the cords. And Jeremiah did so.”',ref:'Jeremiah 38:12'});
  let k=0;
  await tapGame({ids:['hd1','hd2','hd3'],hint:'Pull! Tap three times to help the men lift Jeremiah out of the pit.',fx:640,
   onTap:(el,n)=>{k=n;el.style.opacity=.2;hop('ebed');hop('man1');const y=672-[0,130,250,345][n];walkTo('jeremiah',640,y,900);$('c3-p').setAttribute('d',`M620 270 V${y-120}`);$('c4-p').setAttribute('d',`M660 270 V${y-120}`)}});
  walkTo('jeremiah',560,330,1200);await wait(1200,true);
  $('c3').style.opacity=0;$('c4').style.opacity=0;$('up').classList.add('on');expr('jeremiah','happy');expr('ebed','happy');
  await narr('So they pulled Jeremiah up with the ropes and lifted him out of the dungeon. And Jeremiah stayed in the court of the prison.','',6000,560);
 }});

S({id:'promise',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyE)"/>${sun(1080,170)}<rect y="600" width="1280" height="160" fill="#c9a878" ${sk(4)}/>${citywallE(0,600,1280)}${voice('vc')}
 ${put([['jeremiah',{x:500,y:650,s:1.06,f:1}],['ebed',{x:820,y:652,s:1.08,f:-1}]])}`,
 run:async()=>{
  $('vc').style.opacity=1;
  await narr('While Jeremiah was still shut up in the court of the prison, the word of the LORD came to him for Ebed-melech.','',5600);
  $('vc').style.opacity=.3;
  await say('jeremiah','This is what the LORD says to you: When the city falls, I will rescue you. You will not be handed over to the men you fear. I will surely save you, because you put your trust in Me.',{name:'Jeremiah, to Ebed-melech'});
  expr('ebed','happy');pose('ebed','pray');
  await ask({tag:'Bible question',q:'Why did the LORD promise to save Ebed-melech?',o:['Because he was rich','Because he put his trust in the LORD','Because he was a prince'],a:1,
   yes:'Right! “For I will surely deliver thee… because thou hast put thy trust in me, saith the LORD.”',ref:'Jeremiah 39:18'});
  pose('ebed','stand');
  await narr('One servant from far away spoke up for what was right, and God saw it and kept him safe.','',5000);
 }});
//@@moments
