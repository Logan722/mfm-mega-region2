//@@meta
{"ch":"esther-3","name":"Esther","num":3,"ctitle":"The Golden Sceptre","ref":"Esther 5–7","verses":"Esther 5:1–14, 6:1–14 and 7:1–10","plain":true,"min":9,"desc":"Play Esther’s story from Esther 5–7 as an animated storybook: Esther goes in to the king and he holds out the golden sceptre, Haman builds a gallows for Mordecai, the king cannot sleep and honours Mordecai instead, and at the second banquet Esther pleads for her people. Answer as the story unfolds and lift your branch on the Play &amp; Grow leaderboard.","seo":"Esther, The Golden Sceptre: Animated Bible Story (Esther 5–7)"}
//@@look
const COAT=['#c8312b','#e9a826','#2f6fd0','#2e9b57','#7a3fa0','#e8662a'];
const LOOK={
 estherQ:{name:'Queen Esther',lash:1,skin:'#b98a5f',robe:'#5a1f6a',sash:'#e9a826',wrap:'#f4efe2',band:'#e9a826',crown:1,cls:'b2'},
 mordecai:{name:'Mordecai',skin:'#a87550',robe:'#3e6b46',sash:'#e9d9b0',wrap:'#efe3c8',band:'#3e6b46',beard:'short',bc:'#3a2a1c',cls:'b1'},
 mordecaiR:{name:'Mordecai',skin:'#a87550',robe:'#7a1f2a',sash:'#e9a826',hair:'#3a2a1c',crown:1,beard:'short',bc:'#3a2a1c',cls:'b1'},
 king:{name:'King Ahasuerus',skin:'#a87550',robe:'#7a1f2a',sash:'#e9a826',hair:'#1d130c',crown:1,beard:'long',bc:'#1d130c',cls:'b3'},
 kingN:{name:'King Ahasuerus',skin:'#a87550',robe:'#e9dcc0',sash:'#7a1f2a',hair:'#1d130c',beard:'long',bc:'#1d130c',cls:'b3'},
 haman:{name:'Haman',skin:'#b07a52',robe:'#2b2b3a',sash:'#c8312b',turban:'#c8312b',beard:'long',bc:'#1a100a',cls:'b4'},
 zeresh:{name:'Zeresh, Haman’s wife',lash:1,skin:'#b07a52',robe:'#6a2a3a',sash:'#e9a826',wrap:'#3b1f2a',band:'#e9a826',cls:'b2'},
 reader:{name:'One of the king’s servants',skin:'#9a6844',robe:'#2f4f8f',sash:'#e9a826',turban:'#e9d9b0',beard:'short',bc:'#2a1a10',cls:'b3'},
 harbonah:{name:'Harbonah',skin:'#9a6844',robe:'#1f5a5a',sash:'#e9d9b0',turban:'#e9d9b0',cls:'b4'}
};
const DEFS_X=`<linearGradient id="roomG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3e3c2"/><stop offset="1" stop-color="#e2c99a"/></linearGradient>`;
const END={num:3,verse:'“…let my life be given me at my petition, and my people at my request…”',cite:'ESTHER 7:3 · KJV',
 q:'is there something hard that you need to bring before God today?',a:['Yes, and I will ask Him','I am afraid to ask'],
 r:['Esther fasted first, and then she went in. The king held out the golden sceptre and heard her. Come boldly to God in prayer. He is far kinder than any king, and He hears His children.','Esther was afraid too. She said, “If I perish, I perish,” and still she went in. Bring your fear to God. He holds out His hand to you, and He will give you the right words at the right time.'],
 pray:'Father, thank You that I can come before You without fear. Give me favour, as You gave Esther. Turn every evil plan against me upside down, and let those who wait for my fall see Your hand lift me up, in the name of Jesus.',
 next:{ch:'esther-4',label:'Chapter 4',title:'Sorrow Turned to Joy',ready:1}};
//@@scenes
/* Esther chapter 3 props */
const TX=(x,k=.8,fx=640)=>portrait()?Math.round(fx+(x-fx)*k):x;
const throne=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-70" y="-200" width="140" height="200" rx="12" fill="#e9a826" ${ol}/><rect x="-52" y="-180" width="104" height="120" rx="8" fill="#7a1f2a" ${ol}/><rect x="-86" y="-70" width="172" height="40" rx="8" fill="#c9952c" ${ol}/><path d="M-30 -150 L0 -120 L30 -150" stroke="#e9a826" stroke-width="7" fill="none"/></g>`;
const pillar=(x,y,h)=>`<g transform="translate(${x} ${y})"><rect x="-26" y="${-h}" width="52" height="${h}" fill="#f4efe6" ${ol}/><rect x="-36" y="${-h-18}" width="72" height="22" rx="4" fill="#e2d9c8" ${ol}/><rect x="-36" y="-16" width="72" height="20" rx="4" fill="#e2d9c8" ${ol}/><path d="M-10 ${-h+10} V-20 M8 ${-h+10} V-20" stroke="#cfc6b4" stroke-width="3"/></g>`;
const hanging=(x1,x2,y,c)=>`<path d="M${x1} ${y} Q${(x1+x2)/2} ${y+90} ${x2} ${y} V${y+26} Q${(x1+x2)/2} ${y+130} ${x1} ${y+26}Z" fill="${c}" ${ol}/><circle cx="${x1}" cy="${y+6}" r="9" fill="#c9ccd3" ${sk(3)}/><circle cx="${x2}" cy="${y+6}" r="9" fill="#c9ccd3" ${sk(3)}/>`;
const marble=`<rect x="-40" y="640" width="1360" height="120" fill="#efe6d6" ${sk(4)}/>${[...Array(12)].map((_,i)=>`<rect x="${-40+i*116}" y="${i%2?690:644}" width="116" height="46" fill="${['#c8312b','#2f4f8f','#f4efe6','#3a2e27'][i%4]}" opacity=".5"/>`).join('')}`;
const gateK=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-300" y="-330" width="600" height="330" fill="#e2c99a" ${ol}/>${[...Array(9)].map((_,i)=>`<rect x="${-294+i*67}" y="-360" width="42" height="34" fill="#e2c99a" ${ol}/>`).join('')}<path d="M-110 0 V-180 Q0 -290 110 -180 V0Z" fill="#3b2a1a" ${ol}/><path d="M-110 -180 Q0 -290 110 -180" fill="none" stroke="#2f4f8f" stroke-width="12"/><rect x="-250" y="-250" width="80" height="90" rx="6" fill="#2f4f8f" ${sk(3)}/><rect x="170" y="-250" width="80" height="90" rx="6" fill="#2f4f8f" ${sk(3)}/></g>`;
const longtable=(x,y,w)=>`<g transform="translate(${x} ${y})"><rect x="${-w/2}" y="-60" width="${w}" height="18" rx="6" fill="#8a5a35" ${ol}/><rect x="${-w/2+16}" y="-42" width="14" height="42" fill="#8a5a35" ${sk(3)}/><rect x="${w/2-30}" y="-42" width="14" height="42" fill="#8a5a35" ${sk(3)}/></g>`;
const cup=(x,y,c)=>`<g transform="translate(${x} ${y})"><path d="M-16 -46 H16 L10 -10 H-10Z" fill="${c}" ${ol}/><rect x="-4" y="-10" width="8" height="12" fill="${c}" ${sk(3)}/><ellipse cx="0" cy="4" rx="18" ry="6" fill="${c}" ${sk(3)}/></g>`;
const chron=(id,x,y)=>`<g id="${id}" style="opacity:0;transition:opacity .8s"><g transform="translate(${x} ${y})"><circle r="92" fill="#fff" opacity=".85" ${sk(3)}/><rect x="-64" y="-40" width="128" height="80" rx="6" fill="#f6e9c8" ${ol}/><rect x="-74" y="-46" width="14" height="92" rx="7" fill="#8a5a35" ${sk(3)}/><rect x="60" y="-46" width="14" height="92" rx="7" fill="#8a5a35" ${sk(3)}/>${[-20,-4,12].map(b=>`<path d="M-44 ${b} H44" stroke="#8a6a3e" stroke-width="4" stroke-linecap="round"/>`).join('')}</g></g>`;
const house=(x,y,s=1,c='#d9c49a')=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-150" y="-220" width="300" height="220" fill="${c}" ${ol}/><rect x="-166" y="-240" width="332" height="28" rx="5" fill="${shade(c,-30)}" ${ol}/><rect x="-34" y="-110" width="68" height="110" rx="30" fill="#5a3d22" ${ol}/><rect x="60" y="-170" width="44" height="40" rx="5" fill="#3b2a1a" ${sk(3)}/><rect x="-104" y="-170" width="44" height="40" rx="5" fill="#3b2a1a" ${sk(3)}/></g>`;
const horse=`<g transform="translate(150 0)"><rect class="leg l2" x="-62" y="-70" width="14" height="72" rx="6" fill="#7a4a24" ${ol}/><rect class="leg" x="34" y="-70" width="14" height="72" rx="6" fill="#7a4a24" ${ol}/><ellipse cx="0" cy="-96" rx="80" ry="38" fill="#9a5f2e" ${ol}/><path d="M54 -110 Q80 -170 96 -190 L126 -178 Q110 -150 86 -96Z" fill="#9a5f2e" ${ol}/><ellipse cx="118" cy="-184" rx="30" ry="16" fill="#9a5f2e" ${ol} transform="rotate(24 118 -184)"/><circle cx="114" cy="-192" r="4" fill="${OL}"/><path d="M70 -160 Q80 -190 98 -198" stroke="#2b1a10" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M-78 -106 Q-110 -90 -104 -54" stroke="#2b1a10" stroke-width="12" fill="none" stroke-linecap="round"/><rect class="leg" x="-46" y="-70" width="14" height="72" rx="6" fill="#8a5a30" ${ol}/><rect class="leg l2" x="50" y="-70" width="14" height="72" rx="6" fill="#8a5a30" ${ol}/><path d="M-20 -130 L30 -130" stroke="#c8312b" stroke-width="10" stroke-linecap="round"/><path d="M90 -150 L-90 -80" stroke="#e9a826" stroke-width="5"/></g>`;
const sceptreH=(id,x,y)=>`<g id="${id}" style="opacity:0;transition:opacity .8s"><g transform="translate(${x} ${y})"><rect x="-150" y="-6" width="170" height="12" rx="6" fill="#e9a826" ${sk(3)}/><circle cx="-160" cy="0" r="18" fill="#ffd23f" ${sk(3)}/></g></g>`;
const tapDot=(id,x,y)=>`<g id="${id}" style="opacity:0;transition:opacity .3s"><circle cx="${x}" cy="${y}" r="44" fill="#fff" opacity=".6" ${sk(3)}/><circle cx="${x}" cy="${y}" r="16" fill="#ffd23f" ${sk(3)}/></g>`;
const gallows=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-10" y="-400" width="20" height="400" fill="#7a5230" ${ol}/><rect x="-10" y="-400" width="120" height="18" fill="#7a5230" ${ol}/><path d="M10 -340 L70 -392" stroke="#5a3d22" stroke-width="10"/><rect x="-50" y="-10" width="100" height="14" rx="4" fill="#5a3d22" ${sk(3)}/></g>`;
const bed=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-170" y="-70" width="340" height="50" rx="12" fill="#7a1f2a" ${ol}/><rect x="-190" y="-110" width="36" height="110" rx="8" fill="#c9952c" ${ol}/><rect x="154" y="-90" width="36" height="90" rx="8" fill="#c9952c" ${ol}/><rect x="-150" y="-96" width="90" height="34" rx="14" fill="#f4efe6" ${ol}/></g>`;
const book=(id,x,y)=>`<g id="${id}" style="transition:opacity .4s"><g transform="translate(${x} ${y})"><circle r="56" fill="#fff" opacity=".8" ${sk(3)}/><rect x="-40" y="-26" width="80" height="52" rx="5" fill="#f6e9c8" ${ol}/><rect x="-48" y="-32" width="12" height="64" rx="6" fill="#8a5a35" ${sk(3)}/><rect x="36" y="-32" width="12" height="64" rx="6" fill="#8a5a35" ${sk(3)}/>${[-10,4].map(b=>`<path d="M-24 ${b} H24" stroke="#8a6a3e" stroke-width="4" stroke-linecap="round"/>`).join('')}</g></g>`;
const cityRow=`${[[110,590,'#d9c49a'],[1170,590,'#cdb589']].map(([x,y,c])=>house(x,y,.8,c)).join('')}`;

S({id:'sceptre',focus:780,draw:()=>`<rect width="1280" height="720" fill="url(#roomG)"/>${marble}
 ${pillar(120,640,470)}${pillar(1200,640,470)}${hanging(120,660,160,'#f4efe6')}${hanging(660,1200,160,'#2f6fd0')}${dais(1010,614,300)}${throne(1040,620)}
 ${sceptreH('scp',1000,400)}${tapDot('tp',840,400)}
 ${put([['king',{x:1040,y:600,s:1.16,f:-1}],['estherQ',{x:TX(360,.8,780),y:664,s:1.0,f:1}]])}`,
 run:async()=>{
  await narr('On the third day Esther put on her royal apparel and stood in the inner court of the king’s house. The king sat on his royal throne.','',6600);
  expr('king','smile');pose('king','point');$('scp').style.opacity=1;
  await narr('When the king saw Queen Esther standing in the court, she obtained favour in his sight. He held out to her the golden sceptre that was in his hand.','',6800);
  walkTo('estherQ',TX(640,.8,780),664,2400);await wait(2400,true);
  $('tp').style.opacity=1;
  await tapGame({ids:['tp'],hint:'Esther drew near. Tap the top of the golden sceptre.',fx:780,
   onTap:(el)=>{el.style.opacity=0;pose('estherQ','reach')}});
  pose('estherQ','stand');
  await ask({tag:'Bible question',q:'What did the king hold out to Esther when he saw her in the court?',o:['A cup of wine','The golden sceptre','A sealed letter'],a:1,
   yes:'Right! “…and the king held out to Esther the golden sceptre that was in his hand. So Esther drew near, and touched the top of the sceptre.”',ref:'Esther 5:2'});
  $('scp').style.opacity=0;pose('king','stand');
  await say('king','What do you wish, Queen Esther? What is your request? It shall be given to you, even to the half of the kingdom.',{});
  await say('estherQ','If it seems good to the king, let the king and Haman come today to the banquet that I have prepared for him.',{});
  await say('king','Bring Haman quickly, so that he may do as Esther has said.',{});
 }});

S({id:'banquet1',focus:640,draw:()=>`<rect width="1280" height="720" fill="#e9d2c4"/>${marble}
 ${pillar(90,640,470)}${pillar(1190,640,470)}${hanging(90,640,150,'#2f6fd0')}${hanging(640,1190,150,'#f4efe6')}${lamp(1080,470,1.2)}
 ${put([['king',{x:TX(640),y:640,s:1.08,f:1}],['haman',{x:TX(400),y:650,s:1.04,f:1,expr:'smile'}],['estherQ',{x:TX(900),y:650,s:1.0,f:-1}]])}
 ${longtable(640,676,520)}${cup(TX(520),616,'#e9a826')}${cup(640,616,'#e9a826')}${cup(TX(760),616,'#c9ccd3')}`,
 run:async()=>{
  await narr('So the king and Haman came to the banquet that Esther had prepared.','',4600);
  await say('king','What is your petition? It shall be granted to you. What is your request? Even to the half of the kingdom it shall be done.',{});
  await say('estherQ','If I have found favour in the sight of the king, let the king and Haman come to the banquet that I shall prepare for them. Tomorrow I will do as the king has said.',{});
  await narr('Haman went out that day joyful and with a glad heart.','',4200);
 }});

S({id:'gallows',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyE)"/>${sun(1090,180)}${cloud(260,.7,-20)}${hills(EVE,650)}${road(640,'#d9b77a')}
 ${house(250,640,1.0,'#cdb589')}${gallows(TX(1010),650)}
 ${put([['haman',{x:TX(520),y:664,s:1.06,f:1,expr:'angry'}],['zeresh',{x:TX(760),y:666,s:.98,f:-1}]])}`,
 run:async()=>{
  await narr('But when Haman saw Mordecai in the king’s gate, and he did not stand up or move for him, Haman was full of indignation. Still he held himself back and went home.','',7200);
  await narr('He called for his friends and Zeresh his wife. He told them of his riches, his many children, and how the king had promoted him above the princes.','',6600);
  await say('haman','Queen Esther let no man come in with the king to her banquet but me. And tomorrow I am invited again with the king.',{});
  await say('haman','Yet all this is worth nothing to me, so long as I see Mordecai the Jew sitting at the king’s gate.',{});
  await say('zeresh','Let a gallows be made, fifty cubits high. Tomorrow speak to the king, that Mordecai may be hanged on it. Then go in merrily with the king to the banquet.',{name:'Zeresh and all his friends'});
  expr('haman','smile');
  await narr('The thing pleased Haman, and he had the gallows made.','',4400,TX(900));
  await ask({tag:'Bible question',q:'How high was the gallows that Haman had made for Mordecai?',o:['Five cubits','Fifty cubits','Five hundred cubits'],a:1,
   yes:'Right! “Let a gallows be made of fifty cubits high, and to morrow speak thou unto the king that Mordecai may be hanged thereon…”',ref:'Esther 5:14'});
 }});

S({id:'sleepless',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyN)"/>${star(160,90,9,'tw',0)}${star(1130,110,8,'tw',-1)}${star(940,60,7,'tw',-.6)}
 <rect x="-40" y="640" width="1360" height="120" fill="#4a3a52" ${sk(4)}/>${pillar(110,640,430)}${pillar(1170,640,430)}${lamp(300,600,1.3)}${bed(TX(900),650)}
 ${book('b1',TX(430),250)}${book('b2',TX(590),200)}${book('b3',TX(750),250)}${chron('chr',640,230)}
 ${put([['kingN',{x:TX(860),y:640,s:1.08,f:-1}],['reader',{x:TX(500),y:664,s:1.0,f:1}],['haman',{x:-200,y:664,s:1.06,f:1}]])}`,
 run:async()=>{
  ['b1','b2','b3'].forEach(t=>$(t).style.opacity=0);
  await narr('That night the king could not sleep. He commanded that the book of records of the chronicles be brought, and they were read before the king.','',6600);
  ['b1','b2','b3'].forEach(t=>$(t).style.opacity=1);
  await tapGame({ids:['b1','b2','b3'],hint:'The records were read before the king. Tap each one to read it.',fx:640,
   onTap:(el,n)=>{el.style.opacity=0;if(n===3)$('chr').style.opacity=1}});
  await narr('It was found written that Mordecai had told of Bigthana and Teresh, two of the king’s chamberlains, who had sought to lay hand on King Ahasuerus.','',6800);
  await say('kingN','What honour and dignity has been done to Mordecai for this?',{});
  await say('reader','There is nothing done for him.',{name:'The king’s servants'});
  $('chr').style.opacity=0;
  await ask({tag:'Bible question',q:'What honour had been given to Mordecai for saving the king’s life?',o:['A house in Shushan','Nothing had been done for him','A chain of gold'],a:1,
   yes:'Right! “Then said the king’s servants that ministered unto him, There is nothing done for him.”',ref:'Esther 6:3'});
  walkTo('haman',TX(280),664,2600);
  await narr('Now Haman had come into the outward court, to speak to the king about hanging Mordecai on the gallows. The king said, “Let him come in.”','',6600);
  await say('kingN','What shall be done for the man whom the king delights to honour?',{name:'King Ahasuerus, to Haman'});
  expr('haman','smile');
  await narr('Haman thought in his heart, “To whom would the king delight to do honour more than to myself?”','',5400,TX(380));
  await say('haman','Let the royal apparel be brought which the king wears, and the horse that the king rides, and the royal crown. Let one of the king’s most noble princes lead him on horseback through the street of the city.',{});
  await say('kingN','Make haste. Take the apparel and the horse, as you have said, and do so to Mordecai the Jew, who sits at the king’s gate. Let nothing fail of all that you have spoken.',{});
  expr('haman','surprised');await wait(1200,true);
 }});

S({id:'honour',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${sun(180,120)}${cloud(1000,.7,-20)}${hills(DAY,650)}${cityRow}${road(640,'#d9b77a')}
 ${put([['mordecaiR',{x:TX(700)-6,y:544,s:.96,f:-1,expr:'smile'}]])}
 <g transform="translate(${TX(700)-218} 664) scale(1.45)">${horse}</g>
 ${put([['haman',{x:TX(420),y:664,s:1.06,f:1,expr:'sad'}]])}`,
 run:async()=>{
  pose('haman','give');
  await narr('So Haman took the apparel and the horse. He arrayed Mordecai and brought him on horseback through the street of the city.','',6400);
  pose('haman','stand');flip('haman',-1);
  await say('haman','Thus shall it be done to the man whom the king delights to honour!',{name:'Haman, proclaiming before Mordecai'});
  await ask({tag:'Bible question',q:'Who had to lead Mordecai through the city and proclaim his honour?',o:['Haman','Hatach','Harbonah'],a:0,
   yes:'Right! “Then took Haman the apparel and the horse, and arrayed Mordecai, and brought him on horseback through the street of the city…”',ref:'Esther 6:11'});
  await narr('Mordecai came again to the king’s gate. But Haman hurried to his house mourning, with his head covered.','',5800);
  await narr('His wise men and Zeresh his wife said to him, “If Mordecai is of the seed of the Jews, before whom you have begun to fall, you shall not prevail against him.”','',7200);
  await narr('While they were still talking, the king’s chamberlains came and hurried Haman to the banquet that Esther had prepared.','',5800);
 }});

S({id:'banquet2',focus:640,draw:()=>`<rect width="1280" height="720" fill="#e9d2c4"/>${marble}
 ${pillar(90,640,470)}${pillar(1190,640,470)}${hanging(90,640,150,'#f4efe6')}${hanging(640,1190,150,'#7a3fa0')}${lamp(200,470,1.2)}
 ${put([['king',{x:TX(640),y:640,s:1.08,f:1}],['haman',{x:TX(400),y:650,s:1.04,f:1}],['estherQ',{x:TX(900),y:650,s:1.0,f:-1}],['harbonah',{x:1500,y:664,s:1.0,f:-1}]])}
 ${longtable(640,676,520)}${cup(TX(520),616,'#e9a826')}${cup(640,616,'#e9a826')}${cup(TX(760),616,'#c9ccd3')}`,
 run:async()=>{
  await narr('So the king and Haman came to banquet with Esther the queen. On the second day the king asked her again.','',5600);
  await say('king','What is your petition, Queen Esther? It shall be granted to you. What is your request? It shall be done, even to the half of the kingdom.',{});
  pose('estherQ','pray');
  await say('estherQ','If I have found favour in your sight, O king, let my life be given me at my petition, and my people at my request.',{});
  await say('estherQ','For we are sold, I and my people, to be destroyed, to be slain, and to perish.',{});
  pose('estherQ','stand');expr('king','angry');
  await say('king','Who is he, and where is he, that dares presume in his heart to do so?',{});
  pose('estherQ','point');expr('haman','surprised');
  await say('estherQ','The adversary and enemy is this wicked Haman.',{});
  pose('estherQ','stand');
  await ask({tag:'Bible question',q:'Whom did Esther name as the adversary and enemy of her people?',o:['Mordecai','Haman','Harbonah'],a:1,
   yes:'Right! “And Esther said, The adversary and enemy is this wicked Haman. Then Haman was afraid before the king and the queen.”',ref:'Esther 7:6'});
  await narr('The king rose from the banquet in his wrath and went into the palace garden. Haman stood up to beg Queen Esther for his life.','',6400);
  walkTo('harbonah',TX(1100),664,2400);
  await say('harbonah','Look, the gallows fifty cubits high, which Haman made for Mordecai, who spoke good for the king, stands in the house of Haman.',{name:'Harbonah, one of the chamberlains'});
  $('mv-haman').style.transition='opacity .8s';$('mv-haman').style.opacity=0;
  await narr('So Haman was hanged on the gallows that he had prepared for Mordecai. Then the king’s wrath was pacified.','',6200);
  expr('king','neutral');
  await narr('The trap that Haman set for a servant of God closed on Haman himself.','',4800);
 }});
//@@moments
