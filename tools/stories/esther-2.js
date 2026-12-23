//@@meta
{"ch":"esther-2","name":"Esther","num":2,"ctitle":"For Such a Time as This","ref":"Esther 3–4","verses":"Esther 3:1–15 and 4:1–17","plain":true,"min":8,"desc":"Play Esther’s story from Esther 3–4 as an animated storybook: Mordecai will not bow to Haman, Haman gets the king’s ring and a decree against all the Jews, Mordecai mourns in sackcloth, and Queen Esther calls a three-day fast before she goes in to the king: “if I perish, I perish.” Answer as the story unfolds and lift your branch on the Play &amp; Grow leaderboard.","seo":"Esther, For Such a Time as This: Animated Bible Story (Esther 3–4)"}
//@@look
const COAT=['#c8312b','#e9a826','#2f6fd0','#2e9b57','#7a3fa0','#e8662a'];
const LOOK={
 estherQ:{name:'Queen Esther',lash:1,skin:'#b98a5f',robe:'#5a1f6a',sash:'#e9a826',wrap:'#f4efe2',band:'#e9a826',crown:1,cls:'b2'},
 mordecai:{name:'Mordecai',skin:'#a87550',robe:'#3e6b46',sash:'#e9d9b0',wrap:'#efe3c8',band:'#3e6b46',beard:'short',bc:'#3a2a1c',cls:'b1'},
 mordecaiS:{name:'Mordecai',skin:'#a87550',robe:'#6b5a48',sash:'#3b2a1a',hair:'#3a2a1c',beard:'short',bc:'#3a2a1c',cls:'b1'},
 king:{name:'King Ahasuerus',skin:'#a87550',robe:'#7a1f2a',sash:'#e9a826',hair:'#1d130c',crown:1,beard:'long',bc:'#1d130c',cls:'b3'},
 haman:{name:'Haman',skin:'#b07a52',robe:'#2b2b3a',sash:'#c8312b',turban:'#c8312b',beard:'long',bc:'#1a100a',cls:'b4'},
 hatach:{name:'Hatach',skin:'#9a6844',robe:'#1f5a5a',sash:'#e9d9b0',turban:'#e9d9b0',cls:'b4'},
 s1:{name:'One of the king’s servants',skin:'#9a6844',robe:'#2f4f8f',sash:'#e9a826',turban:'#e9d9b0',beard:'short',bc:'#2a1a10',cls:'b3'},
 s2:{name:'One of the king’s servants',skin:'#b78457',robe:'#8a3b2a',sash:'#e9d9b0',turban:'#2f4f8f',beard:'short',bc:'#20150d',cls:'b2'},
 s3:{name:'One of the king’s servants',skin:'#a26f4b',robe:'#c46a2b',sash:'#3b2a1a',turban:'#3e6b46',beard:'short',bc:'#2a1a10',cls:'b1'},
 maid1:{name:'One of Esther’s maids',lash:1,skin:'#a87550',robe:'#c46a2b',sash:'#e9d9b0',wrap:'#e9d9b0',band:'#c46a2b',cls:'b1'}
};
const DEFS_X=`<linearGradient id="roomG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3e3c2"/><stop offset="1" stop-color="#e2c99a"/></linearGradient>`;
const END={num:2,verse:'“…and who knoweth whether thou art come to the kingdom for such a time as this?”',cite:'ESTHER 4:14 · KJV',
 q:'has God placed you somewhere so that you can help someone?',a:['Yes, I can think of a place','I am not sure yet'],
 r:['Esther could have stayed quiet and safe in the palace. Instead she fasted, and then she stepped forward. Your school, your job and your family are your “kingdom”. Pray first, then speak up for what is right.','Ask Him to show you. Esther did not know why she was queen until the day of trouble came. Stay close to God and ready, and when your moment comes you will know it.'],
 pray:'Father, You have put me where I am for such a time as this. Take away my fear, as You did for Esther. Teach me to fast and pray before I act, and use me to bring help and deliverance to others, in the name of Jesus.',
 next:{ch:'esther-3',label:'Chapter 3',title:'The Golden Sceptre',ready:1}};
//@@scenes
/* Esther chapter 2 props */
const TX=(x,k=.8,fx=640)=>portrait()?Math.round(fx+(x-fx)*k):x;
const throne=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-70" y="-200" width="140" height="200" rx="12" fill="#e9a826" ${ol}/><rect x="-52" y="-180" width="104" height="120" rx="8" fill="#7a1f2a" ${ol}/><rect x="-86" y="-70" width="172" height="40" rx="8" fill="#c9952c" ${ol}/><path d="M-30 -150 L0 -120 L30 -150" stroke="#e9a826" stroke-width="7" fill="none"/></g>`;
const pillar=(x,y,h)=>`<g transform="translate(${x} ${y})"><rect x="-26" y="${-h}" width="52" height="${h}" fill="#f4efe6" ${ol}/><rect x="-36" y="${-h-18}" width="72" height="22" rx="4" fill="#e2d9c8" ${ol}/><rect x="-36" y="-16" width="72" height="20" rx="4" fill="#e2d9c8" ${ol}/><path d="M-10 ${-h+10} V-20 M8 ${-h+10} V-20" stroke="#cfc6b4" stroke-width="3"/></g>`;
const hanging=(x1,x2,y,c)=>`<path d="M${x1} ${y} Q${(x1+x2)/2} ${y+90} ${x2} ${y} V${y+26} Q${(x1+x2)/2} ${y+130} ${x1} ${y+26}Z" fill="${c}" ${ol}/><circle cx="${x1}" cy="${y+6}" r="9" fill="#c9ccd3" ${sk(3)}/><circle cx="${x2}" cy="${y+6}" r="9" fill="#c9ccd3" ${sk(3)}/>`;
const marble=`<rect x="-40" y="640" width="1360" height="120" fill="#efe6d6" ${sk(4)}/>${[...Array(12)].map((_,i)=>`<rect x="${-40+i*116}" y="${i%2?690:644}" width="116" height="46" fill="${['#c8312b','#2f4f8f','#f4efe6','#3a2e27'][i%4]}" opacity=".5"/>`).join('')}`;
const gateK=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-300" y="-330" width="600" height="330" fill="#e2c99a" ${ol}/>${[...Array(9)].map((_,i)=>`<rect x="${-294+i*67}" y="-360" width="42" height="34" fill="#e2c99a" ${ol}/>`).join('')}<path d="M-110 0 V-180 Q0 -290 110 -180 V0Z" fill="#3b2a1a" ${ol}/><path d="M-110 -180 Q0 -290 110 -180" fill="none" stroke="#2f4f8f" stroke-width="12"/><rect x="-250" y="-250" width="80" height="90" rx="6" fill="#2f4f8f" ${sk(3)}/><rect x="170" y="-250" width="80" height="90" rx="6" fill="#2f4f8f" ${sk(3)}/></g>`;
const tapRing=(id,x,y)=>`<g id="${id}" style="transition:opacity .3s"><circle cx="${x}" cy="${y}" r="46" fill="#fff" opacity=".78" ${sk(3)}/><path d="M${x-14} ${y-2} L${x} ${y+16} L${x+14} ${y-2} M${x} ${y+16} V${y-22}" fill="none" stroke="#142240" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const sealBig=(id,x,y)=>`<g id="${id}" style="opacity:0;transition:opacity .7s"><g transform="translate(${x} ${y})"><circle r="84" fill="#fff" opacity=".85" ${sk(3)}/><rect x="-50" y="-36" width="100" height="72" rx="6" fill="#f6e9c8" ${ol}/>${[-16,0].map(b=>`<path d="M-32 ${b} H32" stroke="#8a6a3e" stroke-width="4" stroke-linecap="round"/>`).join('')}<circle cx="24" cy="20" r="15" fill="#c8312b" ${sk(3)}/></g></g>`;
const decree=(id,x,y)=>`<g id="${id}" style="opacity:0;transition:opacity .7s"><g transform="translate(${x} ${y})"><rect x="-56" y="-40" width="112" height="80" rx="6" fill="#f6e9c8" ${ol}/>${[-18,-2,14].map(b=>`<path d="M-38 ${b} H38" stroke="#8a6a3e" stroke-width="4" stroke-linecap="round"/>`).join('')}<circle cx="34" cy="26" r="11" fill="#c8312b" ${sk(2.5)}/></g></g>`;
const cityHouses=`${[[120,560,'#d9c49a'],[330,590,'#e2c48e'],[1000,580,'#d9c49a'],[1190,560,'#cdb589']].map(([x,y,c])=>`<g transform="translate(${x} ${y})"><rect x="-90" y="-150" width="180" height="150" fill="${c}" ${ol}/><rect x="-100" y="-166" width="200" height="22" rx="4" fill="${shade(c,-30)}" ${ol}/><rect x="-18" y="-70" width="36" height="70" rx="16" fill="#5a3d22" ${sk(3)}/><rect x="34" y="-116" width="30" height="28" rx="4" fill="#3b2a1a" ${sk(3)}/></g>`).join('')}`;
const ashes=(x,y)=>`<g transform="translate(${x} ${y})"><ellipse cx="0" cy="0" rx="70" ry="14" fill="#8d8780" ${sk(3)}/><ellipse cx="-10" cy="-8" rx="36" ry="10" fill="#a9a39b"/></g>`;
const moon=(id,x,y)=>`<g id="${id}" style="opacity:.35;transition:opacity .4s"><g transform="translate(${x} ${y})"><circle r="50" fill="#142240" ${ol}/><path d="M10 -30 A32 32 0 1 0 10 30 A24 24 0 1 1 10 -30Z" fill="#ffe9a8" ${sk(3)}/></g></g>`;
const sceptre=(x,y)=>`<g transform="translate(${x} ${y}) rotate(24)"><rect x="-5" y="-120" width="10" height="130" rx="5" fill="#e9a826" ${sk(3)}/><circle cy="-128" r="15" fill="#ffd23f" ${sk(3)}/></g>`;
const thought=(id,x,y,inner)=>`<g id="${id}" style="opacity:0;transition:opacity .7s"><ellipse cx="${x}" cy="${y}" rx="120" ry="84" fill="#fff" ${ol}/><circle cx="${x-70}" cy="${y+92}" r="14" fill="#fff" ${sk(3)}/><circle cx="${x-92}" cy="${y+120}" r="8" fill="#fff" ${sk(3)}/>${inner}</g>`;

S({id:'bow',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${sun(170,120)}${cloud(1020,.7,-20)}${hills(DAY,650)}${gateK(640,650)}
 ${put([['haman',{x:-180,y:662,s:1.1,f:1}],['s1',{x:TX(490),y:664,s:1.0,f:-1}],['s2',{x:TX(630),y:664,s:1.0,f:-1}],['s3',{x:TX(770),y:664,s:1.0,f:-1}],['mordecai',{x:TX(930),y:664,s:1.04,f:-1}]])}
 ${tapRing('t1',TX(490),330)}${tapRing('t2',TX(630),330)}${tapRing('t3',TX(770),330)}`,
 run:async()=>{
  ['t1','t2','t3'].forEach(t=>$(t).style.opacity=0);
  await narr('After these things King Ahasuerus promoted Haman the Agagite and set his seat above all the princes who were with him.','',5800);
  walkTo('haman',TX(250),662,3000);await wait(3000,true);
  ['t1','t2','t3'].forEach(t=>$(t).style.opacity=1);
  await tapGame({ids:['t1','t2','t3'],hint:'The king commanded his servants to bow to Haman. Tap each servant in the gate.',fx:640,
   onTap:(el,n)=>{el.style.opacity=0;cls('s'+n,'bowL',1)}});
  expr('haman','smile');
  await narr('All the king’s servants in the king’s gate bowed down to Haman. But Mordecai did not bow, and he did not give him reverence.','',6200);
  await ask({tag:'Bible question',q:'Who would not bow down to Haman?',o:['Mordecai','The king’s servants','Hatach'],a:0,
   yes:'Right! “But Mordecai bowed not, nor did him reverence.”',ref:'Esther 3:2'});
  await say('s3','Why do you disobey the king’s command?',{name:'The king’s servants, to Mordecai'});
  await narr('They spoke to him day after day, but he would not listen. He had told them that he was a Jew. So they told Haman.','',6000);
  expr('haman','angry');
  await narr('When Haman saw that Mordecai did not bow, he was full of wrath.','',4400,TX(290));
 }});

S({id:'ring',focus:760,draw:()=>`<rect width="1280" height="720" fill="url(#roomG)"/>${marble}
 ${pillar(120,640,470)}${pillar(1200,640,470)}${hanging(120,660,160,'#2f6fd0')}${hanging(660,1200,160,'#f4efe6')}${dais(1010,614,300)}${throne(1040,620)}
 ${sealBig('rg',760,250)}
 ${put([['king',{x:1040,y:600,s:1.16,f:-1}],['haman',{x:700,y:662,s:1.1,f:1,expr:'jealous'}]])}`,
 run:async()=>{
  await narr('Haman thought it too small a thing to punish Mordecai alone. He looked for a way to destroy all the Jews in the whole kingdom, the people of Mordecai.','',6600);
  await say('haman','There is a certain people scattered through all the provinces of your kingdom. Their laws are different from everyone else’s, and they do not keep the king’s laws.',{});
  await say('haman','If it please the king, let it be written that they be destroyed. And I will pay ten thousand talents of silver into the king’s treasuries.',{});
  pose('king','give');$('rg').style.opacity=1;
  await narr('The king took his ring from his hand and gave it to Haman, the enemy of the Jews.','',5200);
  pose('king','stand');
  await ask({tag:'Bible question',q:'What did the king take from his hand and give to Haman?',o:['His sceptre','His ring','His crown'],a:1,
   yes:'Right! “And the king took his ring from his hand, and gave it unto Haman the son of Hammedatha the Agagite, the Jews’ enemy.”',ref:'Esther 3:10'});
  $('rg').style.opacity=0;
  await narr('The decree was written in the king’s name and sealed with the king’s ring. Letters went out by posts to every province, naming one day: the thirteenth day of the twelfth month.','',7200);
  await narr('The king and Haman sat down to drink. But the city of Shushan was troubled.','',4600);
 }});

S({id:'sackcloth',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyE)"/>${sun(1100,170)}${cloud(240,.7,-20)}${hills(EVE,650)}${cityHouses}${road(640,'#d9b77a')}${ashes(640,676)}
 ${decree('dc',640,240)}
 ${put([['mordecaiS',{x:640,y:664,s:1.04,f:1,expr:'sad'}],['hatach',{x:1500,y:664,s:1.0,f:-1}]])}`,
 run:async()=>{
  pose('mordecaiS','joy');
  await narr('When Mordecai learned all that had been done, he tore his clothes and put on sackcloth with ashes. He went out into the middle of the city and cried with a loud and bitter cry.','',7200);
  pose('mordecaiS','stand');
  await ask({tag:'Bible question',q:'What did Mordecai put on when he heard about the decree?',o:['Royal robes','Sackcloth with ashes','A soldier’s armour'],a:1,
   yes:'Right! “…Mordecai rent his clothes, and put on sackcloth with ashes, and went out into the midst of the city, and cried with a loud and a bitter cry.”',ref:'Esther 4:1'});
  await narr('He came as far as the king’s gate, for no one dressed in sackcloth could go in. In every province the Jews mourned, fasted and wept.','',6200);
  await narr('When Queen Esther heard, she was deeply grieved. She sent clothes for Mordecai to wear instead of his sackcloth, but he would not take them.','',6400);
  walkTo('hatach',860,664,2800);
  await narr('So Esther sent Hatach, one of the king’s chamberlains, to find out what was wrong and why.','',5000,760);
  flip('mordecaiS',1);$('dc').style.opacity=1;pose('mordecaiS','give');
  await say('mordecaiS','Here is a copy of the decree. Show it to Esther. Tell her to go in to the king and plead with him for her people.',{name:'Mordecai, to Hatach'});
  pose('mordecaiS','stand');$('dc').style.opacity=0;
 }});

S({id:'message',focus:640,draw:()=>`<rect width="1280" height="720" fill="#e9d2c4"/>${marble}
 ${pillar(90,640,470)}${pillar(1190,640,470)}${hanging(90,640,150,'#f4efe6')}${hanging(640,1190,150,'#2f6fd0')}${jar(1070,640,1.0,'#b5653a')}${lamp(200,470,1.2)}
 ${thought('thk',860,200,sceptre(866,262))}
 ${put([['estherQ',{x:700,y:664,s:.98,f:-1,expr:'sad'}],['hatach',{x:460,y:664,s:1.0,f:1}],['maid1',{x:960,y:666,s:.94,f:-1,expr:'sad'}]])}`,
 run:async()=>{
  await narr('Hatach came back and told Esther everything Mordecai had said.','',4200);
  $('thk').style.opacity=1;
  await say('estherQ','Everyone knows the law: any man or woman who goes to the king in the inner court without being called is put to death, unless the king holds out the golden sceptre.',{});
  await say('estherQ','And I have not been called to go in to the king for thirty days.',{});
  $('thk').style.opacity=0;
  await narr('They told Mordecai what Esther had said. And Mordecai sent this answer back to her.','',4800);
  await say('hatach','Do not think that you will escape in the king’s house any more than all the other Jews.',{name:'Mordecai’s answer'});
  await say('hatach','If you keep silent at this time, help and deliverance will come to the Jews from another place. And who knows whether you have come to the kingdom for such a time as this?',{name:'Mordecai’s answer'});
  expr('estherQ','neutral');
  await ask({tag:'Bible question',q:'Mordecai asked, “Who knoweth whether thou art come to the kingdom…”',o:['“…to wear a crown of gold?”','“…for such a time as this?”','“…to forget thy people?”'],a:1,
   yes:'Right! “…and who knoweth whether thou art come to the kingdom for such a time as this?”',ref:'Esther 4:14'});
 }});

S({id:'fast',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyN)"/>${star(140,90,10,'tw',0)}${star(1140,120,8,'tw',-1)}${star(980,60,7,'tw',-.6)}${star(300,170,7,'tw',-1.3)}
 <rect x="-40" y="640" width="1360" height="120" fill="#4a3a52" ${sk(4)}/>${pillar(150,640,430)}${pillar(1130,640,430)}${lamp(1010,600,1.3)}
 ${moon('mn1',TX(500),200)}${moon('mn2',TX(640),150)}${moon('mn3',TX(780),200)}
 ${put([['estherQ',{x:640,y:664,s:1.0,f:1}],['maid1',{x:860,y:666,s:.94,f:-1}],['hatach',{x:380,y:664,s:1.0,f:1}]])}`,
 run:async()=>{
  flip('estherQ',-1);
  await say('estherQ','Go, gather all the Jews who are in Shushan, and fast for me. Do not eat or drink for three days, night or day.',{name:'Queen Esther’s answer to Mordecai'});
  await say('estherQ','My maids and I will fast as well. Then I will go in to the king, though it is against the law. And if I perish, I perish.',{name:'Queen Esther’s answer to Mordecai'});
  flip('estherQ',1);pose('estherQ','pray');
  await tapGame({ids:['mn1','mn2','mn3'],hint:'Three days of fasting, night and day. Tap each night as it passes.',fx:640,
   onTap:(el)=>{el.style.opacity=1}});
  await ask({tag:'Bible question',q:'For how long did Esther ask the Jews in Shushan to fast for her?',o:['One day','Three days, night and day','Forty days'],a:1,
   yes:'Right! “…fast ye for me, and neither eat nor drink three days, night or day: I also and my maidens will fast likewise…”',ref:'Esther 4:16'});
  flip('hatach',-1);walkTo('hatach',-200,664,3000);
  await narr('So Mordecai went his way and did everything that Esther had commanded him.','',5000);
  await narr('The queen who had kept quiet about her people was now ready to stand up for them.','',4600);
  pose('estherQ','stand');pose('maid1','stand');
 }});
//@@moments
