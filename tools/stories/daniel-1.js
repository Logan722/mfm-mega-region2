//@@meta
{"ch":"daniel-1","name":"Daniel","num":1,"ctitle":"The King’s Food","ref":"Daniel 1","verses":"Daniel 1","plain":true,"min":6,"desc":"Play Daniel’s story from Daniel 1 as an animated storybook: Daniel and his friends are taken to Babylon, Daniel purposes in his heart not to defile himself with the king’s meat, and after ten days of pulse and water God makes them ten times better. Answer as the story unfolds and lift your branch on the Play &amp; Grow leaderboard.","seo":"Daniel and the King’s Food: Animated Bible Story (Daniel 1)"}
//@@look
const COAT=['#c8312b','#e9a826','#2f6fd0','#2e9b57','#7a3fa0','#e8662a'];
const LOOK={
 daniel:{name:'Daniel',skin:'#b98a5f',robe:'#2f4f8f',sash:'#e9a826',hair:'#2a1a10',cls:'b1'},
 hananiah:{name:'Hananiah',skin:'#a87550',robe:'#2e9b57',sash:'#e9d9b0',hair:'#1d130c',cls:'b2'},
 mishael:{name:'Mishael',skin:'#c08a5f',robe:'#c46a2b',sash:'#2f4f8f',hair:'#3a2414',cls:'b3'},
 azariah:{name:'Azariah',skin:'#9c6a47',robe:'#7a3fa0',sash:'#e9a826',hair:'#20150d',cls:'b4'},
 king:{name:'King Nebuchadnezzar',skin:'#a87550',robe:'#7a1f2a',sash:'#e9a826',hair:'#1d130c',crown:1,beard:'long',bc:'#1d130c',cls:'b3'},
 melzar:{name:'Melzar',skin:'#9a6844',robe:'#8a6a3e',sash:'#3b2a1a',turban:'#e9d9b0',beard:'short',bc:'#2a1d12',cls:'b2'}
};
const DEFS_X=``;
const END={num:1,verse:'“But Daniel purposed in his heart that he would not defile himself with the portion of the king’s meat…”',cite:'DANIEL 1:8 · KJV',
 q:'is there something you need to purpose in your heart to say no to?',a:['Yes, there is','Not right now'],
 r:['Daniel was young and far from home, but he decided in his heart before the test came. Ask God for the strength to stand, and He will give you favour as He gave Daniel.','Then make your decision now, as Daniel did, before the test comes. A heart that is set on God is ready when the moment arrives.'],
 pray:'Father, like Daniel, I purpose in my heart to honour You and not defile myself. Give me courage to stand when others give in, give me favour with those over me, and fill me with Your wisdom, in the name of Jesus.',
 next:{ch:'daniel-2',label:'Chapter 2',title:'The King’s Dream',ready:1}};
//@@scenes
/* Daniel chapter 1 props */
const throne=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-70" y="-200" width="140" height="200" rx="12" fill="#e9a826" ${ol}/><rect x="-52" y="-180" width="104" height="120" rx="8" fill="#2f4f8f" ${ol}/><rect x="-86" y="-70" width="172" height="40" rx="8" fill="#c9952c" ${ol}/><path d="M-30 -150 L0 -120 L30 -150" stroke="#e9a826" stroke-width="7" fill="none"/></g>`;
const ziggurat=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${[[260,70],[200,70],[140,70],[80,60]].map(([w,h],i)=>`<rect x="${-w/2}" y="${-70-i*70}" width="${w}" height="${h}" fill="${['#c9a46e','#b8925c','#c9a46e','#b8925c'][i]}" ${ol}/>`).join('')}<path d="M-14 0 V-280 H14 V0" fill="#8a6a3e" ${sk(3)}/></g>`;
const citywall=(x,y,w,c='#b8925c')=>`<g transform="translate(${x} ${y})"><rect x="0" y="-150" width="${w}" height="150" fill="${c}" ${ol}/>${[...Array(Math.floor(w/60))].map((_,i)=>`<rect x="${i*60+8}" y="-178" width="36" height="30" fill="${c}" ${ol}/>`).join('')}<path d="M0 -100 H${w}" stroke="${shade(c,-25)}" stroke-width="4"/></g>`;
const dish=(id,x,y,kind)=>`<g id="${id}" style="transition:opacity .5s"><g transform="translate(${x} ${y})">${kind==='meat'?`<ellipse cx="0" cy="0" rx="44" ry="14" fill="#e9d9b0" ${ol}/><ellipse cx="0" cy="-12" rx="30" ry="16" fill="#a0522d" ${sk(3)}/>`:kind==='wine'?`<path d="M-16 -46 H16 L10 -10 H-10Z" fill="#e9a826" ${ol}/><rect x="-4" y="-10" width="8" height="12" fill="#e9a826" ${sk(3)}/><ellipse cx="0" cy="4" rx="18" ry="6" fill="#e9a826" ${sk(3)}/><path d="M-13 -40 H13" stroke="#7a1f2a" stroke-width="7"/>`:kind==='pulse'?`<ellipse cx="0" cy="0" rx="44" ry="14" fill="#8a5a35" ${ol}/>${[-22,-8,6,20,-14,2,14].map((a,i)=>`<circle cx="${a}" cy="${-8-(i>3?8:0)}" r="7" fill="${['#9ac26a','#c9a46e','#7aa84a'][i%3]}" ${sk(2)}/>`).join('')}`:`<path d="M-18 -40 Q0 -52 18 -40 L14 0 H-14Z" fill="#c9b78e" ${ol}/><ellipse cx="0" cy="-40" rx="18" ry="6" fill="#7ab8e0" ${sk(2)}/>`}</g></g>`;
const longtable=(x,y,w)=>`<g transform="translate(${x} ${y})"><rect x="${-w/2}" y="-60" width="${w}" height="18" rx="6" fill="#8a5a35" ${ol}/><rect x="${-w/2+16}" y="-42" width="14" height="42" fill="#8a5a35" ${sk(3)}/><rect x="${w/2-30}" y="-42" width="14" height="42" fill="#8a5a35" ${sk(3)}/></g>`;
const book=(id,x,y)=>`<g id="${id}" style="opacity:0;transition:opacity .6s"><g transform="translate(${x} ${y})"><rect x="-40" y="-26" width="80" height="52" rx="6" fill="#efe3c8" ${ol}/><path d="M0 -26 V26" stroke="${OL}" stroke-width="4"/>${[-14,-2,10].map(b=>`<path d="M-30 ${b} H-8 M8 ${b} H30" stroke="#8a6a3e" stroke-width="3"/>`).join('')}</g></g>`;

S({id:'jerusalem',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyE)"/>${sun(1080,160)}${cloud(180,.7,-20)}${hills(EVE,650)}
 ${citywall(-20,640,700,'#c9a46e')}<rect x="300" y="420" width="90" height="140" rx="40" fill="#5a3d22" ${ol}/>
 ${put([['daniel',{x:860,y:660,s:1.0,f:1}],['hananiah',{x:980,y:664,s:.98,f:1}],['mishael',{x:1090,y:660,s:.98,f:1}],['azariah',{x:1200,y:664,s:.96,f:1}]])}`,
 run:async()=>{
  ['daniel','hananiah','mishael','azariah'].forEach(id=>expr(id,'sad'));
  await narr('In the third year that Jehoiakim was king of Judah, Nebuchadnezzar king of Babylon came to Jerusalem and surrounded it with his army.','',5200);
  await narr('He carried treasures from God’s house back to Babylon. Young men from Judah were taken there too, to learn the language of the Chaldeans.','',5600);
  await narr('Among these young men from Judah were Daniel, Hananiah, Mishael and Azariah.','',4400);
  ['daniel','hananiah','mishael','azariah'].forEach((id,i)=>walkTo(id,1500+i*110,660,5200));
  await wait(2600,true);
 }});

S({id:'palace',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#lampG)"/>
 ${column(60,600,430)}${column(1220,600,430)}${dais(960,574,320)}${throne(1030,580)}${longtable(520,650,520)}
 ${dish('d1',360,586,'meat')}${dish('d2',470,594,'wine')}${dish('d3',580,586,'meat')}${dish('d4',690,594,'wine')}
 ${put([['king',{x:1030,y:560,s:1.16,f:-1}],['daniel',{x:220,y:660,s:1.0,f:1}],['hananiah',{x:110,y:664,s:.98,f:1}],['mishael',{x:-20,y:660,s:.98,f:1}],['azariah',{x:-130,y:664,s:.96,f:1}]])}`,
 run:async()=>{
  walkTo('mishael',30,660,1600);walkTo('azariah',-60,664,1600);
  await narr('The king ordered that every day they be given food and wine from his own table, to train them for three years.','',5600,560);
  await narr('The chief officer gave them new names: Daniel became Belteshazzar, Hananiah became Shadrach, Mishael became Meshach, and Azariah became Abed-nego.','',6200,300);
  pose('daniel','pray');expr('daniel','neutral');
  await narr('But Daniel made up his mind that he would not make himself unclean with the king’s food or the wine he drank.','',5800,260);
  pose('daniel','stand');
  await ask({tag:'Bible question',q:'What did Daniel purpose in his heart?',o:['Not to defile himself with the king’s meat and wine','To become the king’s chief wise man','To run away back to Jerusalem'],a:0,
   yes:'Right! “…Daniel purposed in his heart that he would not defile himself with the portion of the king’s meat, nor with the wine which he drank.”',ref:'Daniel 1:8'});
  await narr('And God made the officer in charge of Daniel kind and caring towards him.','',4600,300);
 }});

S({id:'steward',focus:600,draw:()=>`<rect width="1280" height="720" fill="url(#lampG)"/>
 ${column(80,600,430,.92)}${column(1200,600,430,.92)}${longtable(640,650,560)}
 ${dish('m1',470,586,'meat')}${dish('m2',560,594,'wine')}${dish('m3',720,586,'meat')}${dish('m4',810,594,'wine')}
 <g id="pul" style="opacity:0;transition:opacity .6s">${dish('p1',470,586,'pulse')}${dish('p2',560,590,'water')}${dish('p3',720,586,'pulse')}${dish('p4',810,590,'water')}</g>
 ${put([['melzar',{x:1010,y:660,s:1.04,f:-1}],['daniel',{x:260,y:660,s:1.0,f:1}],['hananiah',{x:150,y:664,s:.98,f:1}],['mishael',{x:50,y:660,s:.98,f:1}],['azariah',{x:-50,y:664,s:.96,f:1}]])}`,
 run:async()=>{
  walkTo('daniel',360,660,1400);expr('melzar','surprised');await wait(1400,true);
  await say('daniel','Please test us for ten days. Give us only vegetables to eat and water to drink.',{name:'Daniel, to Melzar'});
  await say('daniel','Then compare how we look with the young men who eat the king’s food, and treat us by what you see.',{name:'Daniel, to Melzar'});
  expr('melzar','smile');
  await narr('So he agreed, and tested them for ten days.','',3800);
  await tapGame({ids:['m1','m2','m3','m4'],hint:'Help Melzar take away the king’s meat and wine: tap each one.',fx:640,
   onTap:(el)=>{el.style.opacity=0}});
  $('pul').style.opacity=1;['daniel','hananiah','mishael','azariah'].forEach(id=>expr(id,'happy'));
  await ask({tag:'Bible question',q:'For how many days did Daniel ask to be proved?',o:['Forty days','Ten days','Three days'],a:1,
   yes:'Right! “Prove thy servants, I beseech thee, ten days; and let them give us pulse to eat, and water to drink.”',ref:'Daniel 1:12'});
 }});

S({id:'tendays',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${sun(1100,120)}${cloud(200,.7,-20)}${hills(DAY,650)}${ziggurat(1080,640,.9)}${palm(160,640,.9)}
 ${put([['melzar',{x:900,y:660,s:1.04,f:-1}],['daniel',{x:330,y:660,s:1.0,f:1}],['hananiah',{x:450,y:664,s:.98,f:1}],['mishael',{x:570,y:660,s:.98,f:1}],['azariah',{x:690,y:664,s:.96,f:1}]])}
 <g id="sun10" class="beam"><rect width="1280" height="720" fill="#ffe08a" opacity=".16"/>${[[380,330],[520,300],[640,340]].map(([x,y])=>glint(x,y)).join('')}</g>`,
 run:async()=>{
  ['daniel','hananiah','mishael','azariah'].forEach(id=>expr(id,'smile'));$('sun10').classList.add('on');expr('melzar','surprised');
  await narr('At the end of ten days they looked healthier and stronger than all the young men who ate the king’s food!','',6000);
  expr('melzar','smile');
  await narr('So Melzar took away the king’s food and wine and kept giving them vegetables.','',4800);
  await ask({tag:'Bible question',q:'At the end of the ten days, how did Daniel and his friends look?',o:['Thin and weak','Just the same as the others','Fairer and fatter than all the others'],a:2,
   yes:'Right! “…their countenances appeared fairer and fatter in flesh than all the children which did eat the portion of the king’s meat.”',ref:'Daniel 1:15'});
 }});

S({id:'court',focus:700,draw:()=>`<rect width="1280" height="720" fill="url(#lampG)"/>
 ${column(60,600,430)}${column(1220,600,430)}${dais(960,574,320)}${throne(1030,580)}
 ${book('bk1',340,420)}${book('bk2',480,400)}${book('bk3',620,420)}${book('bk4',760,400)}
 ${put([['king',{x:1030,y:560,s:1.16,f:-1}],['daniel',{x:340,y:660,s:1.0,f:1}],['hananiah',{x:480,y:664,s:.98,f:1}],['mishael',{x:620,y:660,s:.98,f:1}],['azariah',{x:760,y:664,s:.96,f:1}]])}
 <g id="wis" class="beam"><rect width="1280" height="720" fill="#ffe08a" opacity=".14"/></g>`,
 run:async()=>{
  $('wis').classList.add('on');['bk1','bk2','bk3','bk4'].forEach((b,i)=>setTimeout(()=>$(b).style.opacity=1,400+i*500));
  await narr('God gave these four young men knowledge and skill in all kinds of learning and wisdom. And Daniel could understand visions and dreams of every kind.','',6000);
  await ask({tag:'Bible question',q:'Who gave the four young men knowledge and skill?',o:['God','The king’s teachers','Melzar'],a:0,
   yes:'Right! “As for these four children, God gave them knowledge and skill in all learning and wisdom…”',ref:'Daniel 1:17'});
  ['daniel','hananiah','mishael','azariah'].forEach(id=>cls(id,'bowR',1));
  await narr('The king talked with them, and he found no one like Daniel, Hananiah, Mishael and Azariah. So they became the king’s servants.','',5600,800);
  ['daniel','hananiah','mishael','azariah'].forEach(id=>cls(id,'bowR',0));expr('king','happy');
  await narr('Whenever the king asked them about anything that needed wisdom and understanding, he found them ten times better than all the magicians and astrologers in his whole kingdom.','',6400,900);
  await ask({tag:'Bible question',q:'How did the king find Daniel and his friends?',o:['A little better than the others','Ten times better than all the magicians and astrologers','No better than the others'],a:1,
   yes:'Right! “…he found them ten times better than all the magicians and astrologers that were in all his realm.”',ref:'Daniel 1:20'});
  ['daniel','hananiah','mishael','azariah'].forEach(id=>expr(id,'happy'));
 }});
//@@moments
