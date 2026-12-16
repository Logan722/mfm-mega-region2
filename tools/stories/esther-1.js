//@@meta
{"ch":"esther-1","name":"Esther","num":1,"ctitle":"The Orphan Who Became Queen","ref":"Esther 1–2","verses":"Esther 1:1–22 and 2:1–23","plain":true,"min":8,"desc":"Play Esther’s story from Esther 1–2 as an animated storybook: King Ahasuerus rules a hundred and twenty-seven provinces, Mordecai brings up his orphaned cousin Esther as his own daughter, she finds favour in the palace at Shushan, and the king sets the royal crown on her head. Answer as the story unfolds and lift your branch on the Play &amp; Grow leaderboard.","seo":"Esther Becomes Queen: Animated Bible Story (Esther 1–2)"}
//@@look
const COAT=['#c8312b','#e9a826','#2f6fd0','#2e9b57','#7a3fa0','#e8662a'];
const LOOK={
 esther:{name:'Esther',lash:1,skin:'#b98a5f',robe:'#2f8fd0',sash:'#e9d9b0',wrap:'#f4efe2',band:'#2f8fd0',cls:'b2'},
 estherQ:{name:'Queen Esther',lash:1,skin:'#b98a5f',robe:'#5a1f6a',sash:'#e9a826',wrap:'#f4efe2',band:'#e9a826',crown:1,cls:'b2'},
 mordecai:{name:'Mordecai',skin:'#a87550',robe:'#3e6b46',sash:'#e9d9b0',wrap:'#efe3c8',band:'#3e6b46',beard:'short',bc:'#3a2a1c',cls:'b1'},
 king:{name:'King Ahasuerus',skin:'#a87550',robe:'#7a1f2a',sash:'#e9a826',hair:'#1d130c',crown:1,beard:'long',bc:'#1d130c',cls:'b3'},
 hegai:{name:'Hegai',skin:'#9a6844',robe:'#1f5a5a',sash:'#e9d9b0',turban:'#e9d9b0',cls:'b4'},
 officer:{name:'The king’s officer',skin:'#b07a52',robe:'#2f4f8f',sash:'#e9a826',turban:'#c8312b',beard:'short',bc:'#2a1a10',cls:'b3'},
 maid1:{name:'One of Esther’s maids',lash:1,skin:'#a87550',robe:'#c46a2b',sash:'#e9d9b0',wrap:'#e9d9b0',band:'#c46a2b',cls:'b1'},
 maid2:{name:'One of Esther’s maids',lash:1,skin:'#c08a5f',robe:'#7a3fa0',sash:'#e9d9b0',wrap:'#efe3c8',band:'#7a3fa0',cls:'b3'},
 bigthan:{name:'Bigthan',skin:'#9a6844',robe:'#8a3b2a',sash:'#3b2a1a',turban:'#3b2a1a',beard:'short',bc:'#20150d',cls:'b2'},
 teresh:{name:'Teresh',skin:'#b07a52',robe:'#5b4a3f',sash:'#c8312b',turban:'#7a1f2a',beard:'short',bc:'#2a1a10',cls:'b4'}
};
const DEFS_X=`<linearGradient id="roomG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3e3c2"/><stop offset="1" stop-color="#e2c99a"/></linearGradient>`;
const END={num:1,verse:'“And the king loved Esther above all the women, and she obtained grace and favour in his sight…”',cite:'ESTHER 2:17 · KJV',
 q:'do you ever feel that where you started in life is holding you back?',a:['Yes, sometimes','No, God has been good'],
 r:['Esther had no father or mother and lived far from her people’s land, yet God gave her favour everywhere she went. Your beginning does not decide your end. Ask Him for favour, and stay humble and teachable as she did.','Then thank Him, and remember the people who helped bring you up, as Mordecai did for Esther. Honour them, and look for someone you can help in the same way.'],
 pray:'Father, You gave Esther grace and favour in the sight of all who looked on her. Let Your favour rest on me wherever I go. Whatever my beginning was, lift me to the place You have prepared for me, and keep me humble there, in the name of Jesus.',
 next:{ch:'esther-2',label:'Chapter 2',title:'For Such a Time as This',ready:1}};
//@@scenes
/* Esther chapter 1 props */
const TX=(x,k=.8,fx=640)=>portrait()?Math.round(fx+(x-fx)*k):x;
const throne=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-70" y="-200" width="140" height="200" rx="12" fill="#e9a826" ${ol}/><rect x="-52" y="-180" width="104" height="120" rx="8" fill="#7a1f2a" ${ol}/><rect x="-86" y="-70" width="172" height="40" rx="8" fill="#c9952c" ${ol}/><path d="M-30 -150 L0 -120 L30 -150" stroke="#e9a826" stroke-width="7" fill="none"/></g>`;
/* marble pillars with hangings of white and blue, fastened with cords of purple (Esther 1:6) */
const pillar=(x,y,h)=>`<g transform="translate(${x} ${y})"><rect x="-26" y="${-h}" width="52" height="${h}" fill="#f4efe6" ${ol}/><rect x="-36" y="${-h-18}" width="72" height="22" rx="4" fill="#e2d9c8" ${ol}/><rect x="-36" y="-16" width="72" height="20" rx="4" fill="#e2d9c8" ${ol}/><path d="M-10 ${-h+10} V-20 M8 ${-h+10} V-20" stroke="#cfc6b4" stroke-width="3"/></g>`;
const hanging=(x1,x2,y,c)=>`<path d="M${x1} ${y} Q${(x1+x2)/2} ${y+90} ${x2} ${y} V${y+26} Q${(x1+x2)/2} ${y+130} ${x1} ${y+26}Z" fill="${c}" ${ol}/><circle cx="${x1}" cy="${y+6}" r="9" fill="#c9ccd3" ${sk(3)}/><circle cx="${x2}" cy="${y+6}" r="9" fill="#c9ccd3" ${sk(3)}/>`;
const marble=`<rect x="-40" y="640" width="1360" height="120" fill="#efe6d6" ${sk(4)}/>${[...Array(12)].map((_,i)=>`<rect x="${-40+i*116}" y="${i%2?690:644}" width="116" height="46" fill="${['#c8312b','#2f4f8f','#f4efe6','#3a2e27'][i%4]}" opacity=".5"/>`).join('')}`;
const longtable=(x,y,w)=>`<g transform="translate(${x} ${y})"><rect x="${-w/2}" y="-60" width="${w}" height="18" rx="6" fill="#8a5a35" ${ol}/><rect x="${-w/2+16}" y="-42" width="14" height="42" fill="#8a5a35" ${sk(3)}/><rect x="${w/2-30}" y="-42" width="14" height="42" fill="#8a5a35" ${sk(3)}/></g>`;
const cup=(x,y,c)=>`<g transform="translate(${x} ${y})"><path d="M-16 -46 H16 L10 -10 H-10Z" fill="${c}" ${ol}/><rect x="-4" y="-10" width="8" height="12" fill="${c}" ${sk(3)}/><ellipse cx="0" cy="4" rx="18" ry="6" fill="${c}" ${sk(3)}/></g>`;
const house=(x,y,s=1,c='#d9c49a')=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-150" y="-220" width="300" height="220" fill="${c}" ${ol}/><rect x="-166" y="-240" width="332" height="28" rx="5" fill="${shade(c,-30)}" ${ol}/><rect x="-34" y="-110" width="68" height="110" rx="30" fill="#5a3d22" ${ol}/><rect x="60" y="-170" width="44" height="40" rx="5" fill="#3b2a1a" ${sk(3)}/><rect x="-104" y="-170" width="44" height="40" rx="5" fill="#3b2a1a" ${sk(3)}/></g>`;
const palaceFar=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-200" y="-190" width="400" height="190" fill="#e9dcc0" ${ol}/>${[-170,-110,-50,10,70,130].map(a=>`<rect x="${a}" y="-150" width="30" height="150" fill="#f4efe6" ${sk(3)}/>`).join('')}<rect x="-220" y="-214" width="440" height="30" fill="#c9a46e" ${ol}/><path d="M-120 -214 L0 -290 L120 -214Z" fill="#2f4f8f" ${ol}/></g>`;
const crownT=(id,x,y)=>`<g id="${id}" style="transition:transform 1s cubic-bezier(.45,.05,.25,1),opacity .4s;transform:translate(${x}px,${y}px)"><circle r="62" fill="#fff" opacity=".8" ${sk(3)}/><path d="M-40 26 L-46 -24 L-22 -2 L0 -38 L22 -2 L46 -24 L40 26Z" fill="#e9a826" ${ol}/><circle cx="0" cy="6" r="7" fill="#c8312b" ${sk(2)}/><circle cx="-22" cy="12" r="5" fill="#2f6fd0" ${sk(2)}/><circle cx="22" cy="12" r="5" fill="#2f6fd0" ${sk(2)}/></g>`;
const gateK=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-300" y="-330" width="600" height="330" fill="#e2c99a" ${ol}/>${[...Array(9)].map((_,i)=>`<rect x="${-294+i*67}" y="-360" width="42" height="34" fill="#e2c99a" ${ol}/>`).join('')}<path d="M-110 0 V-180 Q0 -290 110 -180 V0Z" fill="#3b2a1a" ${ol}/><path d="M-110 -180 Q0 -290 110 -180" fill="none" stroke="#2f4f8f" stroke-width="12"/><rect x="-250" y="-250" width="80" height="90" rx="6" fill="#2f4f8f" ${sk(3)}/><rect x="170" y="-250" width="80" height="90" rx="6" fill="#2f4f8f" ${sk(3)}/></g>`;
const chron=(id,x,y)=>`<g id="${id}" style="opacity:0;transition:opacity .8s"><g transform="translate(${x} ${y})"><circle r="92" fill="#fff" opacity=".85" ${sk(3)}/><rect x="-64" y="-40" width="128" height="80" rx="6" fill="#f6e9c8" ${ol}/><rect x="-74" y="-46" width="14" height="92" rx="7" fill="#8a5a35" ${sk(3)}/><rect x="60" y="-46" width="14" height="92" rx="7" fill="#8a5a35" ${sk(3)}/>${[-20,-4,12].map(b=>`<path d="M-44 ${b} H44" stroke="#8a6a3e" stroke-width="4" stroke-linecap="round"/>`).join('')}</g></g>`;

S({id:'feast',focus:700,draw:()=>`<rect width="1280" height="720" fill="url(#roomG)"/>${marble}
 ${pillar(120,640,470)}${pillar(480,640,470)}${pillar(840,640,470)}${pillar(1200,640,470)}${hanging(120,480,170,'#f4efe6')}${hanging(480,840,170,'#2f6fd0')}${hanging(840,1200,170,'#f4efe6')}
 ${dais(1010,614,300)}${throne(1040,620)}${longtable(480,690,560)}${cup(300,628,'#e9b830')}${cup(420,628,'#e9b830')}${cup(540,628,'#e9b830')}${cup(660,628,'#e9b830')}
 ${put([['king',{x:1040,y:600,s:1.16,f:-1,expr:'happy'}],['officer',{x:760,y:664,s:1.0,f:1}],['hegai',{x:200,y:664,s:1.0,f:1}]])}`,
 run:async()=>{
  await narr('In the days of King Ahasuerus, who reigned from India all the way to Ethiopia, the king sat on his throne in Shushan the palace.','',6000,900);
  await ask({tag:'Bible question',q:'Over how many provinces did King Ahasuerus reign?',o:['Twelve','Seventy','A hundred and twenty-seven'],a:2,
   yes:'Right! “…this is Ahasuerus which reigned, from India even unto Ethiopia, over an hundred and seven and twenty provinces.”',ref:'Esther 1:1'});
  await narr('In the third year of his reign he made a great feast. There were hangings of white and blue on pillars of marble, and drink in vessels of gold.','',6400,520);
  await narr('On the seventh day the king sent for Vashti the queen to come before him wearing the royal crown. But Queen Vashti refused to come.','',6200,900);
  expr('king','angry');
  await narr('The king was very angry. His wise men advised him, and it was written in the laws of the Persians and the Medes that Vashti would be queen no more.','',6600,900);
  expr('king','neutral');
  await say('officer','Let the king appoint officers in all the provinces, and let the young woman who pleases the king be queen instead of Vashti.',{name:'The king’s servants'});
  await narr('The idea pleased the king, and he did so.','',3400,900);
 }});

S({id:'home',focus:560,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${sun(1100,120)}${cloud(240,.7,-20)}${hills(DAY,650)}${palaceFar(1040,560,.7)}${house(300,650,1)}${palm(640,650,.8)}
 ${put([['mordecai',{x:520,y:662,s:1.04,f:1}],['esther',{x:700,y:664,s:.94,f:-1,expr:'smile'}],['officer',{x:1500,y:664,s:1.0,f:-1}]])}`,
 run:async()=>{
  await narr('In Shushan there lived a Jew named Mordecai, of the tribe of Benjamin. His family was among those carried away from Jerusalem in the days of Nebuchadnezzar king of Babylon.','',6800);
  await narr('Mordecai brought up his uncle’s daughter Hadassah, that is, Esther. She had neither father nor mother, so Mordecai took her as his own daughter.','',6600);
  await ask({tag:'Bible question',q:'Who brought Esther up when her father and mother were dead?',o:['Mordecai','King Ahasuerus','Queen Vashti'],a:0,
   yes:'Right! “…whom Mordecai, when her father and mother were dead, took for his own daughter.”',ref:'Esther 2:7'});
  walkTo('officer',940,664,2800);
  await narr('When the king’s command was heard, many young women were gathered to Shushan the palace, and Esther was brought to the king’s house too.','',6200,700);
  await say('mordecai','Esther, do not tell anyone who your people are or what family you come from.',{});
  expr('esther','neutral');
  await narr('And Esther did as Mordecai told her, just as when she was growing up in his house.','',4600);
  flip('esther',1);walkTo('esther',1400,664,3600);flip('officer',1);walkTo('officer',1560,664,3600);expr('mordecai','sad');
  await wait(2400,true);
 }});

S({id:'women',focus:640,draw:()=>`<rect width="1280" height="720" fill="#e9d2c4"/>${marble}
 ${pillar(90,640,470)}${pillar(1190,640,470)}${hanging(90,640,150,'#f4efe6')}${hanging(640,1190,150,'#2f6fd0')}${jar(240,640,1.1)}${jar(1050,640,1.0,'#b5653a')}${lamp(1120,470,1.2)}
 ${put([['hegai',{x:380,y:664,s:1.04,f:1}],['esther',{x:640,y:664,s:.96,f:-1}],['maid1',{x:860,y:664,s:.94,f:-1}],['maid2',{x:980,y:666,s:.94,f:-1}]])}`,
 run:async()=>{
  expr('hegai','smile');
  await narr('Esther was put in the care of Hegai, the keeper of the women. She pleased him, and he was kind to her.','',5600);
  await narr('He quickly gave her everything she needed, with seven maids chosen from the king’s house, and moved her and her maids to the best place in the house of the women.','',6800);
  await narr('Every day Mordecai walked in front of the court of the women’s house, to find out how Esther was doing.','',5400);
  await narr('When Esther’s turn came to go in to the king, each young woman could take with her whatever she wanted. Esther asked for nothing except what Hegai advised.','',7000);
  expr('esther','smile');expr('maid1','smile');expr('maid2','smile');
  await ask({tag:'Bible question',q:'What did Esther ask to take with her when she went to the king?',o:['All the gold she could carry','Nothing but what Hegai appointed','A new crown'],a:1,
   yes:'Right! “…she required nothing but what Hegai the king’s chamberlain, the keeper of the women, appointed.”',ref:'Esther 2:15'});
  await narr('And Esther obtained favour in the sight of all who looked on her.','',4200);
 }});

S({id:'crown',focus:760,draw:()=>`<rect width="1280" height="720" fill="url(#roomG)"/>${marble}
 ${pillar(120,640,470)}${pillar(1200,640,470)}${hanging(120,660,160,'#2f6fd0')}${hanging(660,1200,160,'#f4efe6')}${dais(1010,614,300)}${throne(1040,620)}
 ${put([['king',{x:940,y:662,s:1.14,f:-1,expr:'smile'}],['esther',{x:-160,y:664,s:.98,f:1}],['estherQ',{x:700,y:664,s:.98,f:1,expr:'happy'}],['hegai',{x:260,y:664,s:1.0,f:1}]])}
 ${crownT('crn',TX(760,.8,760),250)}
 <g id="joyb" class="beam"><rect width="1280" height="720" fill="#ffe08a" opacity=".16"/>${[[600,300],[700,240],[800,300]].map(([x,y])=>glint(x,y)).join('')}</g>`,
 run:async()=>{
  $('mv-estherQ').style.opacity=0;
  walkTo('esther',700,664,3200);
  await narr('So Esther was taken to King Ahasuerus in his royal house, in the tenth month, in the seventh year of his reign.','',5600);
  expr('king','happy');
  await narr('The king loved Esther more than all the other women. She obtained grace and favour in his sight.','',5200);
  await tapGame({ids:['crn'],hint:'The king sets the royal crown on Esther’s head. Tap the crown!',fx:760,
   onTap:(el)=>{el.style.opacity=0;$('mv-esther').style.opacity=0;$('mv-estherQ').style.opacity=1;$('joyb').classList.add('on')}});
  await ask({tag:'Bible question',q:'What did the king set on Esther’s head?',o:['A veil of blue','The royal crown','A chain of gold'],a:1,
   yes:'Right! “…so that he set the royal crown upon her head, and made her queen instead of Vashti.”',ref:'Esther 2:17'});
  await narr('Then the king made a great feast for all his princes and servants. It was called Esther’s feast, and he made a release to the provinces and gave gifts.','',6000);
 }});

S({id:'gate',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyE)"/>${sun(170,160)}${cloud(1040,.7,-20)}${hills(EVE,650)}${gateK(640,650)}
 ${chron('bk',640,160)}
 ${put([['mordecai',{x:330,y:664,s:1.04,f:1}],['bigthan',{x:900,y:662,s:1.0,f:1,expr:'angry'}],['teresh',{x:1030,y:664,s:1.0,f:-1,expr:'angry'}]])}`,
 run:async()=>{
  await narr('In those days Mordecai sat in the king’s gate. And Esther still had not told anyone who her people were, just as Mordecai had told her.','',6200);
  await narr('Two of the king’s chamberlains who kept the door, Bigthan and Teresh, became angry and looked for a way to harm King Ahasuerus.','',6200,960);
  expr('mordecai','surprised');
  await narr('Mordecai found out about it.','',3000,330);
  await narr('He told it to Esther the queen, and Esther told the king in Mordecai’s name. The matter was looked into, and it was found to be true.','',6400,330);
  walkTo('bigthan',1500,662,2600);walkTo('teresh',1600,664,2600);$('bk').style.opacity=1;
  await narr('And it was all written down in the book of the chronicles, in front of the king.','',5000);
  await ask({tag:'Bible question',q:'Where was Mordecai’s good deed written down?',o:['On the palace wall','In the book of the chronicles before the king','In a letter to Jerusalem'],a:1,
   yes:'Right! “…and it was written in the book of the chronicles before the king.”',ref:'Esther 2:23'});
  await narr('Remember that book. It will matter later in Esther’s story.','',5000);
 }});
//@@moments
