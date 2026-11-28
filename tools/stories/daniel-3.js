//@@meta
{"ch":"daniel-3","name":"Daniel","num":3,"ctitle":"The Writing on the Wall","ref":"Daniel 5","min":6,"desc":"Play Daniel’s story from Daniel 5 as an animated storybook: King Belshazzar drinks from the vessels of God’s house, writing appears on the palace wall, no wise man can read it, and Daniel reads MENE, MENE, TEKEL, UPHARSIN. Answer as the story unfolds and lift your branch on the Play &amp; Grow leaderboard."}
//@@look
const COAT=['#c8312b','#e9a826','#2f6fd0','#2e9b57','#7a3fa0','#e8662a'];
const LOOK={
 daniel:{name:'Daniel',age:1,brow:'#e6e2da',skin:'#b98a5f',robe:'#2f4f8f',sash:'#e9a826',wrap:'#efe3c8',band:'#2f4f8f',beard:'long',bc:'#eceae4'},
 bel:{name:'King Belshazzar',skin:'#a87550',robe:'#5a1f6a',sash:'#e9a826',hair:'#1d130c',crown:1,beard:'short',bc:'#1d130c',cls:'b3'},
 queen:{name:'The queen',lash:1,skin:'#b07a52',robe:'#7a1f2a',sash:'#e9a826',wrap:'#5a1f6a',band:'#e9a826',crown:1,cls:'b2'},
 l1:{name:'A lord of Babylon',skin:'#9a6844',robe:'#1f5a5a',sash:'#e9d9b0',turban:'#e9a826',beard:'short',bc:'#2a1a10',cls:'b2'},
 l2:{name:'A lord of Babylon',skin:'#b07a52',robe:'#8a3b2a',sash:'#e9a826',turban:'#e9d9b0',beard:'long',bc:'#2a1a10',cls:'b4'},
 w1:{name:'A wise man of Babylon',age:1,brow:'#d8d2c6',skin:'#9a6844',robe:'#3e2a5a',sash:'#e9a826',turban:'#7a3fa0',beard:'long',bc:'#d8d2c6',cls:'b1'}
};
const DEFS_X=`<radialGradient id="wallG" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#fff6d0" stop-opacity=".9"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient>`;
const END={num:3,verse:'“…the God in whose hand thy breath is, and whose are all thy ways…”',cite:'DANIEL 5:23 · KJV',
 q:'is there anything holy in your life you have been treating lightly?',a:['Yes, I want to change','No, I honour God'],
 r:['Belshazzar made the vessels of God’s house into cups for a party. Your life is God’s house too. Give it back to Him today, and honour Him in it.','Then keep your heart humble, as Daniel did. He would not take the king’s gifts, but he told the truth. Honour God, and He will honour you.'],
 pray:'Father, my breath is in Your hand and all my ways are Yours. Forgive me for any holy thing I have treated lightly. Keep me humble, keep me true like Daniel, and let my life glorify You, in the name of Jesus.',
 next:{ch:'daniel-4',label:'Chapter 4',title:'The Lions’ Den',ready:1}};
//@@scenes
/* Daniel chapter 3 props */
const throne=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-70" y="-200" width="140" height="200" rx="12" fill="#e9a826" ${ol}/><rect x="-52" y="-180" width="104" height="120" rx="8" fill="#2f4f8f" ${ol}/><rect x="-86" y="-70" width="172" height="40" rx="8" fill="#c9952c" ${ol}/><path d="M-30 -150 L0 -120 L30 -150" stroke="#e9a826" stroke-width="7" fill="none"/></g>`;
const longtable=(x,y,w)=>`<g transform="translate(${x} ${y})"><rect x="${-w/2}" y="-60" width="${w}" height="18" rx="6" fill="#8a5a35" ${ol}/><rect x="${-w/2+16}" y="-42" width="14" height="42" fill="#8a5a35" ${sk(3)}/><rect x="${w/2-30}" y="-42" width="14" height="42" fill="#8a5a35" ${sk(3)}/></g>`;
const cup=(x,y,c)=>`<g transform="translate(${x} ${y})"><path d="M-16 -46 H16 L10 -10 H-10Z" fill="${c}" ${ol}/><rect x="-4" y="-10" width="8" height="12" fill="${c}" ${sk(3)}/><ellipse cx="0" cy="4" rx="18" ry="6" fill="${c}" ${sk(3)}/></g>`;
const plaster=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="#efe3c8" ${ol}/>`;
const candlestick=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-6" y="-150" width="12" height="150" fill="#e9a826" ${sk(3)}/><path d="M-50 -150 H50" stroke="#e9a826" stroke-width="10"/>${[-50,-25,0,25,50].map(a=>`<g class="fl"><path d="M${a-8} -156 Q${a} -190 ${a+8} -156Z" fill="#ffb13b" ${sk(2)}/></g>`).join('')}<ellipse cx="0" cy="0" rx="40" ry="10" fill="#c9952c" ${sk(3)}/></g>`;
const word=(id,x,y,t)=>`<g id="${id}" style="opacity:0;transition:opacity .8s"><text x="${x}" y="${y}" text-anchor="middle" font-family="Fraunces,Georgia,serif" font-weight="800" font-size="46" fill="#c8312b" stroke="#ffe08a" stroke-width="2" paint-order="stroke">${t}</text></g>`;

S({id:'feast',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#lampG)"/>
 ${column(60,600,430)}${column(1220,600,430)}${dais(1040,574,240)}${throne(1080,580)}${longtable(560,650,640)}
 <g id="cups" style="opacity:0;transition:opacity .8s">${cup(330,588,'#e9b830')}${cup(450,588,'#c9ccd3')}${cup(570,588,'#e9b830')}${cup(690,588,'#c9ccd3')}${cup(800,588,'#e9b830')}</g>
 ${put([['bel',{x:1080,y:560,s:1.16,f:-1}],['l1',{x:300,y:660,s:1.0,f:1}],['l2',{x:180,y:664,s:1.0,f:1}]])}`,
 run:async()=>{
  expr('bel','happy');expr('l1','smile');expr('l2','smile');
  await narr('“Belshazzar the king made a great feast to a thousand of his lords, and drank wine before the thousand.”','DANIEL 5:1 · KJV',5000);
  await narr('“Belshazzar, whiles he tasted the wine, commanded to bring the golden and silver vessels which his father Nebuchadnezzar had taken out of the temple which was in Jerusalem…”','DANIEL 5:2 · KJV',6200,800);
  $('cups').style.opacity=1;
  await narr('“They drank wine, and praised the gods of gold, and of silver, of brass, of iron, of wood, and of stone.”','DANIEL 5:4 · KJV',5200);
  await ask({tag:'Bible question',q:'What did Belshazzar bring out to drink from at his feast?',o:['New cups made of clay','The golden and silver vessels from the temple in Jerusalem','Cups sent from Egypt'],a:1,
   yes:'Right! He “commanded to bring the golden and silver vessels which his father Nebuchadnezzar had taken out of the temple which was in Jerusalem.”',ref:'Daniel 5:2'});
 }});

S({id:'writing',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#lampG)"/>
 ${column(60,600,430)}${column(1220,600,430)}${plaster(300,90,680,300)}${candlestick(220,600)}
 <ellipse id="wglow" cx="640" cy="240" rx="420" ry="190" fill="url(#wallG)" style="opacity:0;transition:opacity 1s"/>
 ${word('ww1',520,210,'MENE')}${word('ww2',760,210,'MENE')}${word('ww3',500,310,'TEKEL')}${word('ww4',790,310,'UPHARSIN')}
 ${put([['bel',{x:980,y:660,s:1.16,f:-1}],['l1',{x:420,y:660,s:1.0,f:1}],['l2',{x:300,y:664,s:1.0,f:1}],['w1',{x:-160,y:660,s:1.02,f:1}]])}`,
 run:async()=>{
  $('wglow').style.opacity=1;['ww1','ww2','ww3','ww4'].forEach((w,i)=>setTimeout(()=>$(w).style.opacity=1,600+i*900));
  ['bel','l1','l2'].forEach(id=>expr(id,'surprised'));
  await narr('“In the same hour came forth fingers of a man’s hand, and wrote over against the candlestick upon the plaister of the wall of the king’s palace…”','DANIEL 5:5 · KJV',6200);
  expr('bel','sad');
  await narr('“Then the king’s countenance was changed, and his thoughts troubled him… and his knees smote one against another.”','DANIEL 5:6 · KJV',5000);
  await say('bel','Whosoever shall read this writing, and shew me the interpretation thereof, shall be clothed with scarlet, and have a chain of gold about his neck, and shall be the third ruler in the kingdom.',{ref:'DANIEL 5:7'});
  walkTo('w1',180,660,2400);await wait(2400,true);expr('w1','sad');
  await narr('“Then came in all the king’s wise men: but they could not read the writing, nor make known to the king the interpretation thereof.”','DANIEL 5:8 · KJV',5400);
  await ask({tag:'Bible question',q:'Could the king’s wise men read the writing on the wall?',o:['No, they could not read it','Yes, easily','Only the oldest one'],a:0,
   yes:'Right! “…they could not read the writing, nor make known to the king the interpretation thereof.”',ref:'Daniel 5:8'});
 }});

S({id:'queen',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#lampG)"/>
 ${column(60,600,430)}${column(1220,600,430)}${plaster(300,90,680,300)}
 <g style="opacity:.55">${word('qw1',520,210,'MENE').replace('opacity:0','opacity:1')}${word('qw2',760,210,'MENE').replace('opacity:0','opacity:1')}${word('qw3',500,310,'TEKEL').replace('opacity:0','opacity:1')}${word('qw4',790,310,'UPHARSIN').replace('opacity:0','opacity:1')}</g>
 ${put([['bel',{x:900,y:660,s:1.16,f:-1,expr:'sad'}],['queen',{x:-160,y:660,s:1.04,f:1}],['l1',{x:1100,y:664,s:1.0,f:-1,expr:'sad'}]])}`,
 run:async()=>{
  walkTo('queen',520,660,2800);await wait(2800,true);
  await say('queen','O king, live for ever: let not thy thoughts trouble thee, nor let thy countenance be changed…',{ref:'DANIEL 5:10'});
  await say('queen','There is a man in thy kingdom, in whom is the spirit of the holy gods; and in the days of thy father light and understanding and wisdom… was found in him…',{ref:'DANIEL 5:11'});
  await say('queen','…now let Daniel be called, and he will shew the interpretation.',{ref:'DANIEL 5:12'});
  expr('bel','neutral');
  await ask({tag:'Bible question',q:'Who told the king to call for Daniel?',o:['The wise men','The queen','Daniel himself'],a:1,
   yes:'Right! The queen said, “…now let Daniel be called, and he will shew the interpretation.”',ref:'Daniel 5:12'});
 }});

S({id:'read',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#lampG)"/>
 ${column(60,600,430)}${column(1220,600,430)}${plaster(300,90,680,300)}
 <ellipse cx="640" cy="240" rx="420" ry="190" fill="url(#wallG)" opacity=".6"/>
 ${word('r1',520,210,'MENE').replace('opacity:0','opacity:.45')}${word('r2',760,210,'MENE').replace('opacity:0','opacity:.45')}${word('r3',500,310,'TEKEL').replace('opacity:0','opacity:.45')}${word('r4',790,310,'UPHARSIN').replace('opacity:0','opacity:.45')}
 ${put([['bel',{x:980,y:660,s:1.16,f:-1}],['daniel',{x:-160,y:660,s:1.04,f:1}],['queen',{x:1140,y:660,s:1.02,f:-1}]])}`,
 run:async()=>{
  walkTo('daniel',420,660,2800);await wait(2800,true);
  await say('bel','…if thou canst read the writing, and make known to me the interpretation thereof, thou shalt be clothed with scarlet, and have a chain of gold about thy neck, and shalt be the third ruler in the kingdom.',{ref:'DANIEL 5:16'});
  await say('daniel','Let thy gifts be to thyself, and give thy rewards to another; yet I will read the writing unto the king, and make known to him the interpretation.',{ref:'DANIEL 5:17'});
  await ask({tag:'Bible question',q:'What did Daniel say about the king’s gifts?',o:['“I will take them all.”','“Give me twice as much.”','“Let thy gifts be to thyself.”'],a:2,
   yes:'Right! “Let thy gifts be to thyself, and give thy rewards to another; yet I will read the writing unto the king…”',ref:'Daniel 5:17'});
  pose('daniel','point');
  await tapGame({ids:['r1','r2','r3','r4'],hint:'Help Daniel read the writing: tap each word.',fx:640,
   onTap:(el)=>{el.style.opacity=1}});
  await say('daniel','And this is the writing that was written, MENE, MENE, TEKEL, UPHARSIN.',{ref:'DANIEL 5:25'});
  await say('daniel','This is the interpretation of the thing: MENE; God hath numbered thy kingdom, and finished it.',{ref:'DANIEL 5:26'});
  await say('daniel','TEKEL; Thou art weighed in the balances, and art found wanting.',{ref:'DANIEL 5:27'});
  await say('daniel','PERES; Thy kingdom is divided, and given to the Medes and Persians.',{ref:'DANIEL 5:28'});
  pose('daniel','stand');expr('bel','sad');
  await ask({tag:'Bible question',q:'What did TEKEL mean?',o:['Thou art weighed in the balances, and art found wanting','Thou shalt live for ever','Thou art the greatest king on earth'],a:0,
   yes:'Right! “TEKEL; Thou art weighed in the balances, and art found wanting.”',ref:'Daniel 5:27'});
 }});

S({id:'night',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyN)"/>${star(160,90,10)}${star(420,150,8)}${star(1000,110,9)}${star(1180,200,7)}
 <path d="M-40 640 H1320 V760 H-40Z" fill="#5a4630" ${sk(4)}/>${column(120,640,420,.9)}${column(1160,640,420,.9)}
 ${put([['daniel',{x:640,y:660,s:1.04,f:1}]])}`,
 run:async()=>{
  await narr('“Then commanded Belshazzar, and they clothed Daniel with scarlet, and put a chain of gold about his neck, and made a proclamation concerning him…”','DANIEL 5:29 · KJV',5800);
  await narr('That same night, just as Daniel had said, the kingdom was taken from Belshazzar. “And Darius the Median took the kingdom, being about threescore and two years old.”','DANIEL 5:30–31 · KJV',6400);
  expr('daniel','smile');pose('daniel','pray');
  await narr('God had spoken, and His word came to pass. The most high God rules in the kingdom of men.','DANIEL 5:21',4200);
  pose('daniel','stand');
 }});
//@@moments
