//@@meta
{"ch":"jabez-1","name":"Jabez","num":1,"ctitle":"The Prayer of Jabez","ref":"1 Chronicles 4:9–10","verses":"1 Chronicles 4:1 and 4:9–10","plain":true,"min":6,"desc":"Play the story of Jabez from 1 Chronicles 4 as an animated storybook: his mother named him for her sorrow, he was more honourable than his brethren, he called on the God of Israel, and God granted him that which he requested. Answer as the story unfolds and lift your branch on the Play &amp; Grow leaderboard.","seo":"The Prayer of Jabez: Animated Bible Story (1 Chronicles 4)"}
//@@look
const COAT=['#c8312b','#e9a826','#2f6fd0','#2e9b57','#7a3fa0','#e8662a'];
const LOOK={
 mother:{name:'The mother of Jabez',lash:1,skin:'#a87550',robe:'#2f5f7f',sash:'#e9d9b0',wrap:'#efe3c8',band:'#c9952c',cls:'b3'},
 jabez:{name:'Jabez',skin:'#a26f4b',robe:'#8a2f3a',sash:'#e9c860',wrap:'#f0e2c0',band:'#8a2f3a',beard:'short',bc:'#20150d',cls:'b1'},
 b1:{name:'A brother of Jabez',skin:'#9a6844',robe:'#8a6a3e',sash:'#3b2a1a',wrap:'#d2c19a',band:'#2a1d12',beard:'short',bc:'#20150d',cls:'b2'},
 b2:{name:'A brother of Jabez',skin:'#b07a52',robe:'#3e6b46',sash:'#e9d9b0',wrap:'#c9b78e',band:'#2a1d12',beard:'short',bc:'#2a1a10',cls:'b4'},
 b3:{name:'A brother of Jabez',skin:'#8f603f',robe:'#4a5a7a',sash:'#e9a826',wrap:'#e2d6b8',band:'#2a1d12',cls:'b3'}
};
const DEFS_X=`<radialGradient id="godL" cx=".5" cy=".3" r=".6"><stop offset="0" stop-color="#fff6d0" stop-opacity=".95"/><stop offset=".5" stop-color="#ffe08a" stop-opacity=".45"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient>`;
const END={num:1,verse:'“And Jabez called on the God of Israel, saying, Oh that thou wouldest bless me indeed, and enlarge my coast…”',cite:'1 CHRONICLES 4:10 · KJV',
 q:'what do you want to ask the God of Israel for?',a:['To bless me and enlarge my coast','To keep His hand with me'],
 r:['Jabez did not let the name he was given have the last word. He called on God, and God granted his request. Ask the LORD to bless you indeed, and make room for what He will do.','Jabez knew that he needed God’s hand every day. When God’s hand is with you, you can go anywhere He sends you. Ask Him to stay close and to keep you from evil.'],
 pray:'God of Israel, bless me indeed. Enlarge my coast. Let Your hand be with me, and keep me from evil, so that it may not grieve me. Turn every sorrow in my life into a testimony, in the name of Jesus.',
 next:null,more:'More Bible Stories come every Monday.'};
//@@scenes
/* Jabez chapter 1 props */
const TX=(x,k=.7,fx=640)=>portrait()?Math.round(fx+(x-fx)*k):x;
const voice=(id)=>`<g id="${id}" style="opacity:0;transition:opacity 1.4s"><ellipse cx="640" cy="200" rx="560" ry="330" fill="url(#godL)"/>${[...Array(9)].map((_,i)=>`<path d="M640 -40 L${360+i*70} 760" stroke="#fff1b8" stroke-width="10" opacity=".18"/>`).join('')}</g>`;
const fade=(id,g,ms=900)=>`<g id="${id}" style="opacity:0;transition:opacity ${ms}ms">${g}</g>`;
const on=(id,v=1)=>{$(id).style.opacity=v};
const hide=(...ids)=>ids.forEach(id=>{const e=$(id),t=e.style.transition;e.style.transition='none';e.style.opacity=0;void e.getBoundingClientRect();e.style.transition=t});
const room=(c='#d9c49a',wx=640)=>`<rect width="1280" height="720" fill="${c}"/><rect y="560" width="1280" height="200" fill="#8a6a4a" ${sk(4)}/>${[0,1,2,3].map(i=>`<rect x="${80+i*320}" y="0" width="22" height="560" fill="${shade(c,-14)}"/>`).join('')}<g transform="translate(${wx} 0)"><rect x="-90" y="150" width="180" height="150" rx="70" fill="#8fd0f2" ${ol}/><path d="M-90 260 Q-40 230 0 250 T90 244 V300 H-90Z" fill="#d8b06c"/><rect x="-90" y="150" width="180" height="150" rx="70" fill="none" ${ol}/><path d="M0 150 V300" stroke="${OL}" stroke-width="5"/></g>`;
const house=(x,y,s=1,c='#d9c49a')=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-150" y="-220" width="300" height="220" fill="${c}" ${ol}/><rect x="-166" y="-240" width="332" height="28" rx="5" fill="${shade(c,-30)}" ${ol}/><rect x="-34" y="-110" width="68" height="110" rx="30" fill="#5a3d22" ${ol}/><rect x="60" y="-170" width="44" height="40" rx="5" fill="#3b2a1a" ${sk(3)}/><rect x="-104" y="-170" width="44" height="40" rx="5" fill="#3b2a1a" ${sk(3)}/></g>`;
const cradle=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M-92 -70 Q-86 -4 -40 0 H40 Q86 -4 92 -70Z" fill="#8a5a35" ${ol}/><path d="M-84 -46 H84 M-74 -24 H74" stroke="#6b4a2b" stroke-width="5"/><ellipse cy="-70" rx="90" ry="22" fill="#e9d9b0" ${ol}/><path d="M-34 -72 Q-20 -104 26 -96 Q66 -92 72 -70 Q20 -56 -34 -72Z" fill="#8a2f3a" ${ol}/><circle cx="-42" cy="-88" r="23" fill="#a26f4b" ${ol}/><path d="M-52 -86 q5 4 10 0 M-38 -86 q5 4 10 0" stroke="${OL}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-46 -76 q5 4 10 0" stroke="#6a2a1c" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-62 -98 Q-44 -118 -22 -100" stroke="#20150d" stroke-width="8" fill="none" stroke-linecap="round"/></g>`;
const plate=(id,x,y,t)=>`<g id="${id}" style="opacity:0;transition:opacity 1s"><rect x="${x-120}" y="${y-44}" width="240" height="88" rx="18" fill="#fff" ${ol}/><text x="${x}" y="${y+17}" text-anchor="middle" font-family="Fraunces,Georgia,serif" font-weight="700" font-size="50" fill="#142240">${t}</text></g>`;
const wish=(id,x,y,t,g)=>`<g id="${id}" style="transition:opacity .4s"><circle cx="${x}" cy="${y}" r="58" fill="#fff" ${sk(3.6)}/><g transform="translate(${x} ${y-10})">${g}</g><text x="${x}" y="${y+42}" text-anchor="middle" font-family="Inter Tight,sans-serif" font-weight="800" font-size="19" fill="#142240">${t}</text></g>`;
const gBless=`<path d="M0 -34 L8 -12 L31 -11 L13 4 L19 26 L0 13 L-19 26 L-13 4 L-31 -11 L-8 -12Z" fill="#e9a826" ${sk(3)}/>`;
const gCoast=`<path d="M-28 16 L-10 -14 L4 4 L14 -8 L30 16Z" fill="#6ec25a" ${sk(3)}/><path d="M-32 -26 H32 M-32 -26 l9 -7 M-32 -26 l9 7 M32 -26 l-9 -7 M32 -26 l-9 7" stroke="#142240" stroke-width="5" stroke-linecap="round" fill="none"/>`;
const gHand=`<path d="M-4 24 Q-26 18 -26 -2 L-26 -8 Q-20 -14 -16 -6 L-14 0 V-26 Q-9 -33 -5 -26 V-6 V-30 Q0 -37 5 -30 V-6 V-26 Q10 -33 14 -26 V-2 V-16 Q19 -22 23 -16 V4 Q22 24 4 24Z" fill="#d9a06a" ${sk(3)}/>`;
const gKeep=`<path d="M0 -34 L28 -24 V0 Q26 20 0 30 Q-26 20 -28 0 V-24Z" fill="#2f6fd0" ${sk(3)}/><path d="M-12 -4 L-3 8 L14 -14" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const marker=(id,x,y)=>`<g id="${id}" style="transition:transform 2.6s ease-in-out;transform:translate(${x}px,${y}px)"><path d="M-22 0 Q-26 -58 -6 -74 Q20 -76 22 -40 L24 0Z" fill="#cfc6b4" ${ol}/><path d="M-10 -50 H10 M-12 -34 H12" stroke="#7d7466" stroke-width="4" stroke-linecap="round"/></g>`;
const wheat=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${[-24,-8,8,24].map((a,i)=>`<path d="M${a} 0 Q${a+3} -34 ${a+(i-1.5)*5} -58" stroke="#b7853f" stroke-width="5" fill="none"/><ellipse cx="${a+(i-1.5)*5}" cy="-66" rx="7" ry="15" fill="#f2c94c" ${sk(2.6)}/>`).join('')}</g>`;

S({id:'name',focus:640,draw:()=>`${room('#d9c49a',TX(640))}${lamp(TX(980),470,1.2)}<rect x="${TX(980)-60}" y="470" width="120" height="92" rx="8" fill="#8a5a35" ${ol}/>
 ${cradle(TX(790),636)}${plate('nm',TX(790),440,'Jabez')}
 ${put([['mother',{x:TX(500),y:640,s:1.12,f:1,expr:'sad'}]])}`,
 run:async()=>{
  await narr('Long ago, in the family of Judah, a baby boy was born. His birth had brought his mother great pain and sorrow.','',6000);
  await say('mother','I will call him Jabez, because I gave birth to him with sorrow.',{});
  on('nm');
  await ask({tag:'Bible question',q:'Why did his mother call him Jabez?',o:['Because he was strong','Because she bare him with sorrow','Because he was born in the harvest'],a:1,
   yes:'Right! “…and his mother called his name Jabez, saying, Because I bare him with sorrow.”',ref:'1 Chronicles 4:9'});
  await narr('So every time someone called his name, it spoke of sorrow. But that was not the end of his story.','',5400);
 }});

S({id:'honour',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${sun(1080,120)}${cloud(240,.7,-20)}${hills(DRY,650)}${road(650,'#d9b77a')}${house(150,640,1)}${tree(1140,590,1.1)}
 ${put([['b1',{x:TX(300),y:660,s:.98,f:1}],['b2',{x:TX(440),y:668,s:.98,f:1}],['b3',{x:TX(980),y:664,s:.98,f:-1}],['jabez',{x:TX(700),y:660,s:1.14,f:1}]])}${fade('hl',sparks(TX(700),360))}`,
 run:async()=>{
  await narr('Jabez grew up and became a man. He had brothers, but the Bible tells us something special about him.','',5600);
  on('hl');burst();expr('jabez','smile');['b1','b2','b3'].forEach(p=>expr(p,'surprised'));
  await narr('Jabez was more honourable than his brothers.','',4000);
  await ask({tag:'Bible question',q:'What does the Bible say about Jabez and his brethren?',o:['He was taller than his brethren','He was richer than his brethren','He was more honourable than his brethren'],a:2,
   yes:'Right! “And Jabez was more honourable than his brethren…”',ref:'1 Chronicles 4:9'});
 }});

S({id:'call',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyN)"/>${star(150,90,9,'tw',0)}${star(1120,110,8,'tw',-1)}${star(930,60,7,'tw',-.6)}${star(330,160,7,'tw',-1.3)}${star(560,80,8,'tw',-.9)}${hills(['#5a6b7a','#4c5c6b','#7a7460','#6a6452'],650)}${voice('vc')}${rocks(1120,660,.9,'#6f6a5c')}
 ${put([['jabez',{x:640,y:660,s:1.16,f:1}]])}`,
 run:async()=>{
  await narr('Jabez had a hard name, but he knew where to turn.','',5400);
  pose('jabez','pray');on('vc');
  await narr('Jabez called on the God of Israel.','',3600);
  await ask({tag:'Bible question',q:'Who did Jabez call on?',o:['The God of Israel','The king of Judah','His brethren'],a:0,
   yes:'Right! “And Jabez called on the God of Israel, saying, Oh that thou wouldest bless me indeed…”',ref:'1 Chronicles 4:10'});
 }});

S({id:'asks',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyE)"/>${sun(640,120)}${hills(EVE,650)}${voice('vc')}
 ${wish('w1',TX(360,.62),250,'BLESS',gBless)}${wish('w2',TX(545,.7),180,'COAST',gCoast)}${wish('w3',TX(735,.7),180,'HAND',gHand)}${wish('w4',TX(920,.62),250,'KEEP',gKeep)}
 ${put([['jabez',{x:640,y:660,s:1.14,f:1,pose:'pray'}]])}`,
 run:async()=>{
  hide('w1','w2','w3','w4');on('vc');
  await say('jabez','Oh, that You would bless me indeed, and make my land larger!',{name:'Jabez, praying'});
  await say('jabez','Let Your hand be with me, and keep me from evil, so that it will not grieve me!',{name:'Jabez, praying'});
  ['w1','w2','w3','w4'].forEach(k=>on(k));
  await tapGame({ids:['w1','w2','w3','w4'],hint:'Jabez asked God for four things. Tap each one: bless me, enlarge my coast, be with me, keep me from evil.',fx:640,
   onTap:(el)=>{el.style.opacity=.35;hop('jabez')}});
  await ask({tag:'Bible question',q:'What did Jabez ask God to do with his coast, his land?',o:['Sell it','Enlarge it','Hide it'],a:1,
   yes:'Right! “Oh that thou wouldest bless me indeed, and enlarge my coast, and that thine hand might be with me…”',ref:'1 Chronicles 4:10'});
 }});

S({id:'granted',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${sun(180,120)}${cloud(900,.7,-20)}${hills(DAY,620)}${house(TX(1010,.66),600,.8)}${voice('vc')}
 ${fade('fld',[[260,590],[360,600],[470,590],[820,592],[930,602],[1040,592]].map(([x,y])=>wheat(TX(x,.62),y,1.05)).join('')+flock([[TX(300,.62),560,1.2],[TX(420,.62),552,1.1]]),1600)}
 ${marker('m1',TX(500),592)}${marker('m2',TX(780),592)}
 ${put([['jabez',{x:640,y:660,s:1.12,f:1}]])}`,
 run:async()=>{
  await narr('And what did God do? He heard Jabez.','',3600);
  on('vc');
  await tapGame({ids:['m1','m2'],hint:'These stones mark the edge of his land. Tap each stone to see God enlarge his coast.',fx:640,
   onTap:(el,n)=>{el.style.transform=el.id==='m1'?`translate(${TX(170,.45)}px,592px)`:`translate(${TX(1110,.45)}px,592px)`;expr('jabez','surprised');if(n===2)on('fld')},after:2400});
  await narr('God gave Jabez what he asked for!','',4200);
  expr('jabez','happy');pose('jabez','joy');burst();
  await ask({tag:'Bible question',q:'What did God do about the prayer of Jabez?',o:['He told him to wait','He granted him that which he requested','He gave it to his brethren'],a:1,
   yes:'Right! “And God granted him that which he requested.”',ref:'1 Chronicles 4:10'});
  await narr('His name spoke of sorrow, but his prayer is remembered to this day. The God of Israel still answers those who call on Him.','',6400);
 }});
//@@moments
