//@@meta
{"ch":"esther-4","name":"Esther","num":4,"ctitle":"Sorrow Turned to Joy","ref":"Esther 8–10","verses":"Esther 8:1–17, 9:1–5, 9:17–28 and 10:1–3","plain":true,"min":8,"desc":"Play the end of Esther’s story from Esther 8–10 as an animated storybook: Esther pleads again and the king lets a new decree be written, letters ride out to 127 provinces, Mordecai goes out in royal apparel, and the day of sorrow is turned into joy. Answer as the story unfolds and lift your branch on the Play &amp; Grow leaderboard.","seo":"Esther, Sorrow Turned to Joy: Animated Bible Story (Esther 8–10)"}
//@@look
const COAT=['#c8312b','#e9a826','#2f6fd0','#2e9b57','#7a3fa0','#e8662a'];
const LOOK={
 estherQ:{name:'Queen Esther',lash:1,skin:'#b98a5f',robe:'#5a1f6a',sash:'#e9a826',wrap:'#f4efe2',band:'#e9a826',crown:1,cls:'b2'},
 mordecai:{name:'Mordecai',skin:'#a87550',robe:'#3e6b46',sash:'#e9d9b0',wrap:'#efe3c8',band:'#3e6b46',beard:'short',bc:'#3a2a1c',cls:'b1'},
 mordecaiR:{name:'Mordecai',skin:'#a87550',robe:'#2f4f8f',sash:'#f4efe6',hair:'#3a2a1c',crown:1,beard:'short',bc:'#3a2a1c',cls:'b1'},
 king:{name:'King Ahasuerus',skin:'#a87550',robe:'#7a1f2a',sash:'#e9a826',hair:'#1d130c',crown:1,beard:'long',bc:'#1d130c',cls:'b3'},
 scribe:{name:'One of the king’s scribes',skin:'#9a6844',robe:'#d9c9a3',sash:'#2f4f8f',turban:'#e9d9b0',beard:'short',bc:'#2a1a10',cls:'b3'},
 j1:{name:'A man of Shushan',skin:'#9a6844',robe:'#8a6a3e',sash:'#3b2a1a',wrap:'#d2c19a',band:'#2a1d12',beard:'short',bc:'#20150d',cls:'b2'},
 j2:{name:'A woman of Shushan',lash:1,skin:'#a87550',robe:'#2f6f8f',sash:'#e9a826',wrap:'#efe3c8',band:'#c9952c',cls:'b3'},
 j3:{name:'A man of Shushan',skin:'#b07a52',robe:'#c46a2b',sash:'#e9d9b0',wrap:'#c9b78e',band:'#2a1d12',beard:'short',bc:'#2a1a10',cls:'b4'},
 poor:{name:'A poor neighbour',skin:'#8f603f',robe:'#8d8170',sash:'#5a4a3a',wrap:'#b9ad98',band:'#5a4a3a',beard:'short',bc:'#3a2a1c',cls:'b1'}
};
const DEFS_X=`<linearGradient id="roomG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3e3c2"/><stop offset="1" stop-color="#e2c99a"/></linearGradient>`;
const END={num:4,verse:'“…the month which was turned unto them from sorrow to joy, and from mourning into a good day…”',cite:'ESTHER 9:22 · KJV',
 q:'is there a sorrow you are asking God to turn into joy?',a:['Yes, there is','Not right now'],
 r:['The decree against the Jews was sealed and could not be changed. Yet God turned the very same day to the contrary. Nothing written against you is too hard for Him. Keep praying, as Esther kept asking.','Then do what the Jews did with their joy: they rested, they gave thanks, and they sent portions to one another and gifts to the poor. Share your good day with someone who needs one.'],
 pray:'Father, You turned sorrow into joy for Esther and her people. Turn every evil decree against my life and my family to the contrary. Give me light, and gladness, and joy, and honour, and make me a help to others, in the name of Jesus.',
 next:null,more:'Esther’s story is complete. New Bible Stories come every Monday.'};
//@@scenes
/* Esther chapter 4 props */
const TX=(x,k=.8,fx=640)=>portrait()?Math.round(fx+(x-fx)*k):x;
const throne=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-70" y="-200" width="140" height="200" rx="12" fill="#e9a826" ${ol}/><rect x="-52" y="-180" width="104" height="120" rx="8" fill="#7a1f2a" ${ol}/><rect x="-86" y="-70" width="172" height="40" rx="8" fill="#c9952c" ${ol}/><path d="M-30 -150 L0 -120 L30 -150" stroke="#e9a826" stroke-width="7" fill="none"/></g>`;
const pillar=(x,y,h)=>`<g transform="translate(${x} ${y})"><rect x="-26" y="${-h}" width="52" height="${h}" fill="#f4efe6" ${ol}/><rect x="-36" y="${-h-18}" width="72" height="22" rx="4" fill="#e2d9c8" ${ol}/><rect x="-36" y="-16" width="72" height="20" rx="4" fill="#e2d9c8" ${ol}/><path d="M-10 ${-h+10} V-20 M8 ${-h+10} V-20" stroke="#cfc6b4" stroke-width="3"/></g>`;
const hanging=(x1,x2,y,c)=>`<path d="M${x1} ${y} Q${(x1+x2)/2} ${y+90} ${x2} ${y} V${y+26} Q${(x1+x2)/2} ${y+130} ${x1} ${y+26}Z" fill="${c}" ${ol}/><circle cx="${x1}" cy="${y+6}" r="9" fill="#c9ccd3" ${sk(3)}/><circle cx="${x2}" cy="${y+6}" r="9" fill="#c9ccd3" ${sk(3)}/>`;
const marble=`<rect x="-40" y="640" width="1360" height="120" fill="#efe6d6" ${sk(4)}/>${[...Array(12)].map((_,i)=>`<rect x="${-40+i*116}" y="${i%2?690:644}" width="116" height="46" fill="${['#c8312b','#2f4f8f','#f4efe6','#3a2e27'][i%4]}" opacity=".5"/>`).join('')}`;
const gateK=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-300" y="-330" width="600" height="330" fill="#e2c99a" ${ol}/>${[...Array(9)].map((_,i)=>`<rect x="${-294+i*67}" y="-360" width="42" height="34" fill="#e2c99a" ${ol}/>`).join('')}<path d="M-110 0 V-180 Q0 -290 110 -180 V0Z" fill="#3b2a1a" ${ol}/><path d="M-110 -180 Q0 -290 110 -180" fill="none" stroke="#2f4f8f" stroke-width="12"/><rect x="-250" y="-250" width="80" height="90" rx="6" fill="#2f4f8f" ${sk(3)}/><rect x="170" y="-250" width="80" height="90" rx="6" fill="#2f4f8f" ${sk(3)}/></g>`;
const cityHouses=`${[[120,560,'#d9c49a'],[330,590,'#e2c48e'],[1000,580,'#d9c49a'],[1190,560,'#cdb589']].map(([x,y,c])=>`<g transform="translate(${x} ${y})"><rect x="-90" y="-150" width="180" height="150" fill="${c}" ${ol}/><rect x="-100" y="-166" width="200" height="22" rx="4" fill="${shade(c,-30)}" ${ol}/><rect x="-18" y="-70" width="36" height="70" rx="16" fill="#5a3d22" ${sk(3)}/><rect x="34" y="-116" width="30" height="28" rx="4" fill="#3b2a1a" ${sk(3)}/></g>`).join('')}`;
const longtable=(x,y,w)=>`<g transform="translate(${x} ${y})"><rect x="${-w/2}" y="-60" width="${w}" height="18" rx="6" fill="#8a5a35" ${ol}/><rect x="${-w/2+16}" y="-42" width="14" height="42" fill="#8a5a35" ${sk(3)}/><rect x="${w/2-30}" y="-42" width="14" height="42" fill="#8a5a35" ${sk(3)}/></g>`;
const house=(x,y,s=1,c='#d9c49a')=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-150" y="-220" width="300" height="220" fill="${c}" ${ol}/><rect x="-166" y="-240" width="332" height="28" rx="5" fill="${shade(c,-30)}" ${ol}/><rect x="-34" y="-110" width="68" height="110" rx="30" fill="#5a3d22" ${ol}/><rect x="60" y="-170" width="44" height="40" rx="5" fill="#3b2a1a" ${sk(3)}/><rect x="-104" y="-170" width="44" height="40" rx="5" fill="#3b2a1a" ${sk(3)}/></g>`;
const sceptreH=(id,x,y)=>`<g id="${id}" style="opacity:0;transition:opacity .8s"><g transform="translate(${x} ${y})"><rect x="-150" y="-6" width="170" height="12" rx="6" fill="#e9a826" ${sk(3)}/><circle cx="-160" cy="0" r="18" fill="#ffd23f" ${sk(3)}/></g></g>`;
const letter=(id,x,y)=>`<g id="${id}" style="transition:transform 1.4s ease-in,opacity 1.2s"><g transform="translate(${x} ${y})"><circle r="56" fill="#fff" opacity=".8" ${sk(3)}/><rect x="-38" y="-26" width="76" height="52" rx="5" fill="#f6e9c8" ${ol}/>${[-10,2].map(b=>`<path d="M-24 ${b} H24" stroke="#8a6a3e" stroke-width="4" stroke-linecap="round"/>`).join('')}<circle cx="22" cy="16" r="9" fill="#c8312b" ${sk(2.5)}/></g></g>`;
const desk=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-110" y="-70" width="220" height="16" rx="5" fill="#8a5a35" ${ol}/><rect x="-96" y="-54" width="14" height="54" fill="#8a5a35" ${sk(3)}/><rect x="82" y="-54" width="14" height="54" fill="#8a5a35" ${sk(3)}/><rect x="-60" y="-92" width="80" height="22" rx="4" fill="#f6e9c8" ${sk(3)}/><rect x="50" y="-100" width="18" height="30" rx="4" fill="#2b2b3a" ${sk(3)}/></g>`;
const basket=(id,x,y)=>`<g id="${id}" style="transition:transform 1.2s ease-in-out,opacity .4s"><g transform="translate(${x} ${y})"><circle r="56" fill="#fff" opacity=".8" ${sk(3)}/><path d="M-34 -6 H34 L26 30 H-26Z" fill="#c9952c" ${ol}/><path d="M-26 -6 Q0 -46 26 -6" fill="none" stroke="#8a5a35" stroke-width="7"/><circle cx="-12" cy="-10" r="10" fill="#c8312b" ${sk(2.5)}/><circle cx="10" cy="-12" r="10" fill="#e9a826" ${sk(2.5)}/></g></g>`;
const sunBurst=(id)=>`<g id="${id}" style="opacity:0;transition:opacity 1.2s">${[...Array(9)].map((_,i)=>`<path d="M640 -40 L${360+i*70} 760" stroke="#fff1b8" stroke-width="12" opacity=".28"/>`).join('')}</g>`;

S({id:'plead',focus:780,draw:()=>`<rect width="1280" height="720" fill="url(#roomG)"/>${marble}
 ${pillar(120,640,470)}${pillar(1200,640,470)}${hanging(120,660,160,'#2f6fd0')}${hanging(660,1200,160,'#f4efe6')}${dais(1010,614,300)}${throne(1040,620)}
 ${sceptreH('scp',1000,400)}
 ${put([['king',{x:1040,y:600,s:1.16,f:-1}],['estherQ',{x:TX(700,.8,780),y:664,s:1.0,f:1}],['mordecai',{x:TX(470,.8,780),y:664,s:1.04,f:1}]])}`,
 run:async()=>{
  await narr('On that day King Ahasuerus gave the house of Haman, the Jews’ enemy, to Esther the queen. And Mordecai came before the king, for Esther had told what he was to her.','',7200);
  pose('king','give');
  await narr('The king took off his ring, which he had taken back from Haman, and gave it to Mordecai. And Esther set Mordecai over the house of Haman.','',6600);
  pose('king','stand');expr('estherQ','sad');cls('estherQ','bowR',1);
  await narr('But the decree of Haman still stood. Esther spoke again before the king. She fell down at his feet and begged him with tears to put away the evil that Haman had planned against the Jews.','',7600);
  pose('king','point');$('scp').style.opacity=1;
  await narr('Then the king held out the golden sceptre toward Esther. So Esther arose and stood before the king.','',5600);
  cls('estherQ','bowR',0);
  await say('estherQ','If it please the king, and if I have found favour in his sight, let it be written to reverse the letters devised by Haman, which he wrote to destroy the Jews in all the king’s provinces.',{});
  await say('estherQ','For how can I endure to see the evil that shall come to my people? How can I endure to see the destruction of my kindred?',{});
  $('scp').style.opacity=0;pose('king','stand');expr('estherQ','neutral');
  await ask({tag:'Bible question',q:'What did Esther ask the king to have written?',o:['A song about the queen','Letters to reverse the letters devised by Haman','A list of the king’s riches'],a:1,
   yes:'Right! “…let it be written to reverse the letters devised by Haman the son of Hammedatha the Agagite, which he wrote to destroy the Jews…”',ref:'Esther 8:5'});
 }});

S({id:'letters',focus:640,draw:()=>`<rect width="1280" height="720" fill="#e9d2c4"/>${marble}
 ${pillar(90,640,470)}${pillar(1190,640,470)}${hanging(90,640,150,'#f4efe6')}${hanging(640,1190,150,'#2f6fd0')}${desk(TX(760),664)}
 ${letter('l1',TX(440),230)}${letter('l2',640,180)}${letter('l3',TX(840),230)}
 ${put([['king',{x:TX(360),y:664,s:1.08,f:1}],['mordecai',{x:TX(560),y:664,s:1.04,f:1}],['scribe',{x:TX(930),y:664,s:1.0,f:-1}]])}`,
 run:async()=>{
  ['l1','l2','l3'].forEach(t=>$(t).style.opacity=0);
  await say('king','Write also for the Jews, as it pleases you, in the king’s name, and seal it with the king’s ring. What is written in the king’s name and sealed with the king’s ring, no man may reverse.',{name:'King Ahasuerus, to Esther and Mordecai'});
  await narr('Then the king’s scribes were called. It was written as Mordecai commanded, to the rulers of the provinces from India to Ethiopia, a hundred and twenty-seven provinces, to every people in their own language.','',8200);
  await narr('The king granted the Jews in every city to gather themselves together and to stand for their life on that one day, the thirteenth day of the twelfth month.','',7000);
  ['l1','l2','l3'].forEach(t=>$(t).style.opacity=1);
  await tapGame({ids:['l1','l2','l3'],hint:'The letters went out by posts on horseback, on mules and on camels. Tap each letter to send it.',fx:640,
   onTap:(el,n)=>{el.style.transform=`translate(${[-900,0,900][n-1]}px,-420px)`;el.style.opacity=0}});
  await ask({tag:'Bible question',q:'To how many provinces, from India to Ethiopia, were the letters sent?',o:['Twelve','Seventy','A hundred and twenty-seven'],a:2,
   yes:'Right! “…the provinces which are from India unto Ethiopia, an hundred twenty and seven provinces, unto every province according to the writing thereof…”',ref:'Esther 8:9'});
  await narr('So the posts rode out, hastened and pressed on by the king’s commandment. And the decree was given at Shushan the palace.','',6000);
 }});

S({id:'royal',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${sun(170,120)}${cloud(1020,.7,-20)}${hills(DAY,650)}${gateK(640,650)}
 ${put([['mordecaiR',{x:640,y:664,s:1.08,f:1,expr:'smile'}],['j1',{x:TX(300),y:664,s:1.0,f:1}],['j2',{x:TX(960),y:666,s:.96,f:-1}],['j3',{x:TX(1120),y:664,s:1.0,f:-1}]])}`,
 run:async()=>{
  await narr('Mordecai went out from the presence of the king in royal apparel of blue and white, with a great crown of gold, and with a garment of fine linen and purple.','',7000);
  ['j1','j2','j3'].forEach(j=>{pose(j,'joy');expr(j,'happy')});
  await narr('And the city of Shushan rejoiced and was glad. The Jews had light, and gladness, and joy, and honour.','',5800);
  await ask({tag:'Bible question',q:'In what colours of royal apparel did Mordecai go out from the king?',o:['Blue and white','Red and black','Green and brown'],a:0,
   yes:'Right! “And Mordecai went out from the presence of the king in royal apparel of blue and white, and with a great crown of gold…”',ref:'Esther 8:15'});
  ['j1','j2','j3'].forEach(j=>pose(j,'stand'));
  await narr('In every province and every city where the king’s decree came, the Jews had joy and gladness, a feast and a good day. And many of the people of the land became Jews.','',7200);
 }});

S({id:'turned',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyE)"/>${sun(1100,170)}${cloud(240,.7,-20)}${hills(EVE,650)}${cityHouses}${road(640,'#d9b77a')}${sunBurst('sb')}
 ${put([['j1',{x:TX(470),y:664,s:1.0,f:1}],['j3',{x:TX(640),y:664,s:1.02,f:1}],['j2',{x:TX(810),y:666,s:.96,f:-1}]])}`,
 run:async()=>{
  await narr('Then came the twelfth month, the month Adar, and the thirteenth day of it. It was the day that the enemies of the Jews had hoped to have power over them.','',7000);
  $('sb').style.opacity=1;
  await narr('But it was turned to the contrary. The Jews gathered themselves together in their cities, and no man could withstand them.','',6200);
  await narr('All the rulers of the provinces and the officers of the king helped the Jews, because the fear of Mordecai fell upon them. For Mordecai grew greater and greater.','',7000);
  ['j1','j2','j3'].forEach(j=>{pose(j,'joy');expr(j,'happy')});
  await ask({tag:'Bible question',q:'What happened on the day the enemies of the Jews hoped to have power over them?',o:['It was turned to the contrary','The Jews fled from Shushan','The king changed his mind again'],a:0,
   yes:'Right! “…in the day that the enemies of the Jews hoped to have power over them, (though it was turned to the contrary, that the Jews had rule over them that hated them;)”',ref:'Esther 9:1'});
  ['j1','j2','j3'].forEach(j=>pose(j,'stand'));
 }});

S({id:'joy',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${sun(1090,130)}${cloud(240,.7,-20)}${hills(DAY,650)}${house(150,640,.9,'#d9c49a')}${house(1130,640,.9,'#cdb589')}${road(640,'#d9b77a')}
 ${basket('k1',TX(440),250)}${basket('k2',640,200)}${basket('k3',TX(840),250)}
 ${put([['j2',{x:TX(400),y:666,s:.96,f:1,expr:'happy'}],['j1',{x:TX(560),y:664,s:1.0,f:1,expr:'happy'}],['mordecaiR',{x:TX(740),y:664,s:1.06,f:-1,expr:'smile'}],['poor',{x:TX(920),y:664,s:1.0,f:-1}]])}
 ${longtable(640,690,360)}`,
 run:async()=>{
  ['k1','k2','k3'].forEach(t=>$(t).style.opacity=0);
  await narr('Then the Jews rested from their enemies, and made it a day of feasting and gladness.','',5200);
  await narr('Mordecai wrote these things and sent letters to all the Jews, near and far, to keep these days every year: days of feasting and joy, of sending portions one to another, and gifts to the poor.','',8200);
  ['k1','k2','k3'].forEach(t=>$(t).style.opacity=1);
  await tapGame({ids:['k1','k2','k3'],hint:'They sent portions one to another, and gifts to the poor. Tap each basket to send it.',fx:640,
   onTap:(el,n)=>{el.style.transform=`translate(${[-200,0,200][n-1]}px,300px)`;el.style.opacity=0;if(n===3){expr('poor','happy');pose('poor','receive')}}});
  await ask({tag:'Bible question',q:'The month was turned for the Jews from sorrow to what?',o:['Joy','Fear','Silence'],a:0,
   yes:'Right! “…the month which was turned unto them from sorrow to joy, and from mourning into a good day…”',ref:'Esther 9:22'});
  pose('poor','stand');
  await narr('They called these days Purim, after the name of Pur, the lot that Haman had cast against them. His wicked plan had returned upon his own head.','',7000);
  await narr('And Mordecai the Jew was next to King Ahasuerus, great among the Jews, seeking the good of his people and speaking peace to all his seed.','',6800);
  await narr('An orphan girl who prayed and fasted had been set in the palace for such a time as this, and a whole people was saved.','',5800);
 }});
//@@moments
