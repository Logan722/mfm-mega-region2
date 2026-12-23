//@@meta
{"ch":"hur-1","name":"Hur","num":1,"ctitle":"Hands Held High","ref":"Exodus 17:8–16","verses":"Exodus 17:8–16","plain":true,"min":6,"desc":"Play the story of Hur from Exodus 17 as an animated storybook: Amalek fights Israel at Rephidim, Moses stands on the hill with the rod of God, and when his hands grow heavy Aaron and Hur hold them up until the going down of the sun. Answer as the story unfolds and lift your branch on the Play &amp; Grow leaderboard.","seo":"Hur, Hands Held High: Animated Bible Story (Exodus 17)"}
//@@look
const COAT=['#c8312b','#e9a826','#2f6fd0','#2e9b57','#7a3fa0','#e8662a'];
const LOOK={
 moses:{name:'Moses',skin:'#a8714a',robe:'#8a3b2a',sash:'#e9d9b0',wrap:'#efe3c8',band:'#8a3b2a',beard:'long',bc:'#d9d4cc',cls:'b1'},
 aaron:{name:'Aaron',skin:'#a87550',robe:'#2f4f8f',sash:'#e9a826',wrap:'#f4efe2',band:'#e9a826',beard:'long',bc:'#bdb7ad',cls:'b3'},
 hur:{name:'Hur',skin:'#9c6a47',robe:'#3e6b46',sash:'#e9d9b0',wrap:'#e2d6b8',band:'#3e6b46',beard:'short',bc:'#2a1a10',cls:'b2'},
 joshua:{name:'Joshua',skin:'#a26f4b',robe:'#8a6a3e',sash:'#3b2a1a',wrap:'#d2c19a',band:'#c8312b',beard:'short',bc:'#20150d',cls:'b4'},
 i1:{name:'A man of Israel',skin:'#9a6844',robe:'#2f6f8f',sash:'#e9d9b0',wrap:'#d2c19a',band:'#2a1d12',beard:'short',bc:'#20150d',cls:'b2'},
 i2:{name:'A man of Israel',skin:'#b07a52',robe:'#c46a2b',sash:'#3b2a1a',wrap:'#c9b78e',band:'#2a1d12',beard:'short',bc:'#2a1a10',cls:'b4'},
 a1:{name:'A man of Amalek',skin:'#a26f4b',robe:'#3a2e3a',sash:'#c8312b',turban:'#5a2a2a',beard:'short',bc:'#1d130c',cls:'b3'},
 a2:{name:'A man of Amalek',skin:'#8f603f',robe:'#4a3a2a',sash:'#c8312b',turban:'#3a2e3a',beard:'short',bc:'#1d130c',cls:'b1'}
};
const DEFS_X=`<radialGradient id="godL" cx=".5" cy=".3" r=".6"><stop offset="0" stop-color="#fff6d0" stop-opacity=".95"/><stop offset=".5" stop-color="#ffe08a" stop-opacity=".45"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient>`;
const END={num:1,verse:'“…and Aaron and Hur stayed up his hands, the one on the one side, and the other on the other side; and his hands were steady until the going down of the sun.”',cite:'EXODUS 17:12 · KJV',
 q:'whose hands can you hold up this week?',a:['I know someone I can help','I am the one who is tired'],
 r:['Hur did not hold the rod and he did not lead the army. He held up a tired man’s hands, and Israel won. Pray for your pastor, your parents and your friends. Stand beside them until the work is done.','Even Moses grew tired. God sent Aaron and Hur to stand on each side of him. Do not carry it alone. Ask someone to pray with you, and let God send you help.'],
 pray:'Father, thank You for those who hold up my hands in prayer. Make me a helper like Hur. Strengthen every tired hand in my family and in my church, and give us victory in every battle until the work is done, in the name of Jesus.',
 next:null,more:'More Bible Stories come every Monday.'};
//@@scenes
/* Hur chapter 1 props */
const TX=(x,k=.7,fx=640)=>portrait()?Math.round(fx+(x-fx)*k):x;
const voice=(id)=>`<g id="${id}" style="opacity:0;transition:opacity 1.4s"><ellipse cx="640" cy="200" rx="560" ry="330" fill="url(#godL)"/>${[...Array(9)].map((_,i)=>`<path d="M640 -40 L${360+i*70} 760" stroke="#fff1b8" stroke-width="10" opacity=".18"/>`).join('')}</g>`;
const peak=(c='#8a9a7a')=>`<path d="M-40 720 L-40 470 Q200 380 420 400 Q640 330 860 400 Q1080 380 1320 470 L1320 720Z" fill="${c}" ${ol}/><path d="M-40 520 Q300 470 640 500 T1320 520" stroke="${shade(c,-18)}" stroke-width="5" fill="none"/>`;
const rod=(id,x,y)=>`<g id="${id}" style="transition:transform .9s ease-in-out;transform-box:fill-box;transform-origin:50% 100%;transform:translate(${x}px,${y}px)"><rect x="-6" y="-190" width="12" height="190" rx="6" fill="#7a5230" ${sk(3)}/></g>`;
const spear=(x,y,f=1)=>`<g transform="translate(${x} ${y}) scale(${f} 1)"><rect x="-4" y="-250" width="8" height="250" rx="4" fill="#7a5230" ${sk(3)}/><path d="M-12 -250 L0 -290 L12 -250Z" fill="#c9ccd3" ${sk(3)}/></g>`;
const shield=(x,y,c)=>`<g transform="translate(${x} ${y})"><ellipse rx="34" ry="46" fill="${c}" ${ol}/><circle r="10" fill="#e9a826" ${sk(3)}/></g>`;
const stoneSeat=(id,x,y)=>`<g id="${id}" style="opacity:0;transition:opacity .8s"><path d="M${x-80} ${y} Q${x-84} ${y-62} ${x-20} ${y-70} Q${x+60} ${y-76} ${x+84} ${y-30} L${x+80} ${y}Z" fill="#a89a86" ${ol}/></g>`;
const upMark=(id,x,y)=>`<g id="${id}" style="transition:opacity .3s"><circle cx="${x}" cy="${y}" r="46" fill="#fff" opacity=".8" ${sk(3)}/><path d="M${x-14} ${y+2} L${x} ${y-16} L${x+14} ${y+2} M${x} ${y-16} V${y+22}" fill="none" stroke="#142240" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const altar=(id,x,y)=>`<g id="${id}" style="opacity:0;transition:opacity 1s"><g transform="translate(${x} ${y})">${[[-70,0],[0,0],[70,0],[-36,-46],[36,-46],[0,-92]].map(([a,b])=>`<rect x="${a-36}" y="${b-46}" width="72" height="46" rx="10" fill="#a89a86" ${ol}/>`).join('')}</g></g>`;
const valley=`<path d="M-40 720 L-40 600 Q320 560 640 600 T1320 600 L1320 720Z" fill="#d8b06c" ${ol}/>`;
const sunLow=(id,x,y)=>`<g id="${id}" style="transition:transform 6s linear;transform:translate(${x}px,${y}px)"><circle r="56" fill="#ffd23f" ${ol}/></g>`;

S({id:'rephidim',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${sun(170,120)}${cloud(1000,.7,-20)}${hills(DRY,650)}${tent(200,640,1.0)}${tent(1090,640,.9)}${rocks(900,660,1.0)}
 ${put([['moses',{x:TX(520),y:664,s:1.06,f:1}],['joshua',{x:TX(760),y:664,s:1.02,f:-1}],['a1',{x:1500,y:664,s:1.0,f:-1}],['a2',{x:1620,y:664,s:1.0,f:-1}]])}
 ${rod('rd',TX(470),664)}`,
 run:async()=>{
  await narr('Israel was camped at Rephidim, on the journey out of Egypt. Then came Amalek, and fought with Israel.','',6000);
  await say('moses','Choose us out men, and go out, fight with Amalek.',{name:'Moses, to Joshua'});
  pose('moses','point');
  await say('moses','Tomorrow I will stand on the top of the hill with the rod of God in my hand.',{name:'Moses, to Joshua'});
  pose('moses','stand');
  await ask({tag:'Bible question',q:'What did Moses say he would hold in his hand on the top of the hill?',o:['A sword','The rod of God','A trumpet'],a:1,
   yes:'Right! “…to morrow I will stand on the top of the hill with the rod of God in mine hand.”',ref:'Exodus 17:9'});
  flip('joshua',1);walkTo('joshua',1500,664,3200);
  await narr('So Joshua did as Moses had said to him, and went out to fight with Amalek.','',5000);
 }});

S({id:'climb',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${cloud(240,.7,-20)}${cloud(900,.6,-40)}${peak('#b9a77c')}${rocks(260,640,1.1)}${rocks(1040,650,.9)}${acacia(1120,560,.9)}
 ${put([['moses',{x:-200,y:640,s:1.0,f:1}],['aaron',{x:-330,y:644,s:1.0,f:1}],['hur',{x:-460,y:648,s:1.0,f:1}]])}`,
 run:async()=>{
  walkTo('moses',TX(760),560,4200);walkTo('aaron',TX(600),580,4200);walkTo('hur',TX(450),600,4200);
  await narr('And Moses, Aaron and Hur went up to the top of the hill.','',4600);
  await ask({tag:'Bible question',q:'Who went up to the top of the hill with Moses?',o:['Joshua and Caleb','Aaron and Hur','Nadab and Abihu'],a:1,
   yes:'Right! “So Joshua did as Moses had said to him, and fought with Amalek: and Moses, Aaron, and Hur went up to the top of the hill.”',ref:'Exodus 17:10'});
  await narr('Below them, in the valley, the battle began.','',3800);
 }});

S({id:'hands',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${sun(1090,130)}${cloud(220,.7,-20)}${valley}
 <g id="armyI" style="transition:transform 1.6s ease-in-out;transform:translate(0px,0px)">${shield(380,640,'#2f6f8f')}${spear(420,690)}${shield(470,650,'#c46a2b')}${spear(330,690)}</g>
 <g id="armyA" style="transition:transform 1.6s ease-in-out;transform:translate(0px,0px)">${shield(820,640,'#3a2e3a')}${spear(790,690,-1)}${shield(910,650,'#4a3a2a')}${spear(960,690,-1)}</g>
 <path d="M300 720 L300 430 Q640 330 980 430 L980 720Z" fill="#b9a77c" ${ol}/>
 ${upMark('u1',TX(500),150)}${upMark('u2',640,110)}${upMark('u3',TX(780),150)}
 ${put([['aaron',{x:TX(450),y:470,s:.96,f:1}],['moses',{x:640,y:440,s:1.04,f:1}],['hur',{x:TX(830),y:470,s:.96,f:-1}]])}`,
 run:async()=>{
  const army=(dx)=>{$('armyI').style.transform=`translate(${dx}px,0px)`;$('armyA').style.transform=`translate(${dx}px,0px)`};
  ['u1','u2','u3'].forEach(t=>$(t).style.opacity=0);
  pose('moses','joy');army(90);
  await narr('And it came to pass, when Moses held up his hand, that Israel prevailed.','',5200);
  pose('moses','stand');army(-90);expr('aaron','surprised');expr('hur','surprised');
  await narr('And when he let down his hand, Amalek prevailed.','',4600);
  await ask({tag:'Bible question',q:'What happened when Moses let down his hand?',o:['Israel prevailed','Amalek prevailed','The battle stopped'],a:1,
   yes:'Right! “And it came to pass, when Moses held up his hand, that Israel prevailed: and when he let down his hand, Amalek prevailed.”',ref:'Exodus 17:11'});
  ['u1','u2','u3'].forEach(t=>$(t).style.opacity=1);
  await tapGame({ids:['u1','u2','u3'],hint:'Help Moses lift his hands again. Tap each arrow.',fx:640,
   onTap:(el,n)=>{el.style.opacity=0;if(n===3){pose('moses','joy');army(60)}}});
  expr('aaron','neutral');expr('hur','neutral');
  await narr('Up went his hands, and Israel pressed forward again. But the battle was long, and Moses’ hands were heavy.','',6000);
  pose('moses','stand');army(-40);
 }});

S({id:'steady',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyE)"/>${sunLow('sl',1040,150)}${cloud(220,.7,-20)}${valley}
 <g id="armyI" style="transition:transform 2.4s ease-in-out;transform:translate(-40px,0px)">${shield(380,640,'#2f6f8f')}${spear(420,690)}${shield(470,650,'#c46a2b')}${spear(330,690)}</g>
 <g id="armyA" style="transition:transform 2.4s ease-in-out,opacity 2s;transform:translate(-40px,0px)">${shield(820,640,'#3a2e3a')}${spear(790,690,-1)}${shield(910,650,'#4a3a2a')}${spear(960,690,-1)}</g>
 <path d="M300 720 L300 430 Q640 330 980 430 L980 720Z" fill="#b39a6c" ${ol}/>
 ${stoneSeat('st',640,452)}
 ${upMark('h1',TX(470),150)}${upMark('h2',TX(810),150)}
 ${put([['aaron',{x:TX(480),y:470,s:.96,f:1}],['moses',{x:640,y:440,s:1.04,f:1,expr:'sad'}],['hur',{x:TX(800),y:470,s:.96,f:-1}]])}`,
 run:async()=>{
  ['h1','h2'].forEach(t=>$(t).style.opacity=0);
  $('st').style.opacity=1;
  await narr('So they took a stone and put it under him, and he sat on it.','',4600);
  ['h1','h2'].forEach(t=>$(t).style.opacity=1);
  await tapGame({ids:['h1','h2'],hint:'Aaron and Hur held up his hands, one on each side. Tap each helper’s arrow.',fx:640,
   onTap:(el,n)=>{el.style.opacity=0;if(el.id==='h1')pose('aaron','reach');else pose('hur','reach');if(n===2){pose('moses','joy');expr('moses','smile')}}});
  $('armyI').style.transform='translate(120px,0px)';$('armyA').style.transform='translate(260px,0px)';
  $('sl').style.transform='translate(1040px,520px)';
  await narr('Aaron and Hur stayed up his hands, the one on the one side and the other on the other side. And his hands were steady until the going down of the sun.','',7600);
  await ask({tag:'Bible question',q:'Until when were Moses’ hands steady?',o:['Until the middle of the day','Until the going down of the sun','Until the third day'],a:1,
   yes:'Right! “…and Aaron and Hur stayed up his hands, the one on the one side, and the other on the other side; and his hands were steady until the going down of the sun.”',ref:'Exodus 17:12'});
  $('armyA').style.opacity=0;
  await narr('And Joshua discomfited Amalek and his people with the edge of the sword. The battle was won.','',5600);
 }});

S({id:'banner',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyN)"/>${star(150,90,9,'tw',0)}${star(1120,110,8,'tw',-1)}${star(930,60,7,'tw',-.6)}${star(330,160,7,'tw',-1.3)}${peak('#6f6a5c')}${voice('vc')}
 ${altar('al',TX(820),600)}
 ${put([['moses',{x:TX(560),y:600,s:1.06,f:1}],['aaron',{x:TX(380),y:620,s:1.0,f:1}],['hur',{x:TX(1040),y:620,s:1.0,f:-1}],['joshua',{x:TX(230),y:640,s:1.0,f:1}]])}`,
 run:async()=>{
  $('vc').style.opacity=1;
  await narr('And the LORD said to Moses, “Write this for a memorial in a book, and rehearse it in the ears of Joshua.” The LORD Himself would deal with Amalek.','',7200);
  $('vc').style.opacity=0;$('al').style.opacity=1;pose('moses','give');
  await narr('And Moses built an altar, and called the name of it Jehovah-nissi.','',5200);
  pose('moses','stand');
  await ask({tag:'Bible question',q:'What name did Moses give to the altar he built?',o:['Jehovah-jireh','Jehovah-nissi','Beth-el'],a:1,
   yes:'Right! “And Moses built an altar, and called the name of it Jehovah-nissi…”',ref:'Exodus 17:15'});
  ['moses','aaron','hur','joshua'].forEach(p=>pose(p,'joy'));
  await narr('Jehovah-nissi means “The LORD my banner”. Joshua fought in the valley, Moses lifted the rod, and Aaron and Hur held up his hands. God gave the victory through all of them together.','',8200);
  ['moses','aaron','hur','joshua'].forEach(p=>pose(p,'stand'));
 }});
//@@moments
