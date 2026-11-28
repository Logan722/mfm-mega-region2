//@@meta
{"ch":"daniel-4","name":"Daniel","num":4,"ctitle":"The Lions’ Den","ref":"Daniel 6","min":7,"desc":"Play Daniel’s story from Daniel 6 as an animated storybook: jealous princes trap Daniel with a thirty-day decree, Daniel keeps praying three times a day with his windows open toward Jerusalem, he is cast into the den of lions, and God sends his angel and shuts the lions’ mouths. Answer as the story unfolds and lift your branch on the Play &amp; Grow leaderboard."}
//@@look
const COAT=['#c8312b','#e9a826','#2f6fd0','#2e9b57','#7a3fa0','#e8662a'];
const LOOK={
 daniel:{name:'Daniel',age:1,brow:'#e6e2da',skin:'#b98a5f',robe:'#2f4f8f',sash:'#e9a826',wrap:'#efe3c8',band:'#2f4f8f',beard:'long',bc:'#eceae4'},
 darius:{name:'King Darius',age:1,brow:'#d8d2c6',skin:'#a87550',robe:'#7a1f2a',sash:'#e9a826',hair:'#cfc8bb',crown:1,beard:'long',bc:'#cfc8bb',cls:'b3'},
 p1:{name:'A jealous prince',skin:'#9a6844',robe:'#1f5a5a',sash:'#e9d9b0',turban:'#e9a826',beard:'short',bc:'#2a1a10',cls:'b2'},
 p2:{name:'A jealous prince',skin:'#b07a52',robe:'#8a3b2a',sash:'#e9a826',turban:'#e9d9b0',beard:'long',bc:'#2a1a10',cls:'b4'},
 p3:{name:'A jealous president',skin:'#8f603f',robe:'#3e2a5a',sash:'#e9a826',turban:'#7a3fa0',beard:'short',bc:'#1d130c',cls:'b1'}
};
const DEFS_X=`<radialGradient id="angelL" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#fff6d0" stop-opacity=".95"/><stop offset=".55" stop-color="#ffe08a" stop-opacity=".4"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient>
<radialGradient id="denG" cx=".5" cy=".3" r=".8"><stop offset="0" stop-color="#7a6248"/><stop offset="1" stop-color="#2a1f16"/></radialGradient>`;
const END={num:4,verse:'“…no manner of hurt was found upon him, because he believed in his God.”',cite:'DANIEL 6:23 · KJV',
 q:'is something trying to stop you from praying?',a:['Yes, it is hard right now','No, I keep praying'],
 r:['Daniel knew the decree was signed, and he still kneeled and prayed as he did before. Keep your window open toward God. The God who shut the lions’ mouths is able to deliver you.','Then keep going, three times a day if you can, as Daniel did. Prayer was his habit long before the lions came, and God was faithful.'],
 pray:'Father, You are the living God, stedfast for ever. Give me a faithful heart like Daniel’s, that I will pray and give thanks no matter what. Shut every lion’s mouth against me and my house, and deliver me, in the name of Jesus.',
 next:null,more:'More Bible Stories come every Monday.'};
//@@scenes
/* Daniel chapter 4 props */
const throne=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-70" y="-200" width="140" height="200" rx="12" fill="#e9a826" ${ol}/><rect x="-52" y="-180" width="104" height="120" rx="8" fill="#2f4f8f" ${ol}/><rect x="-86" y="-70" width="172" height="40" rx="8" fill="#c9952c" ${ol}/><path d="M-30 -150 L0 -120 L30 -150" stroke="#e9a826" stroke-width="7" fill="none"/></g>`;
const scroll=(id,x,y)=>`<g id="${id}" style="transition:opacity .5s"><g transform="translate(${x} ${y})"><rect x="-56" y="-34" width="112" height="68" rx="8" fill="#efe3c8" ${ol}/><circle cx="-56" cy="0" r="14" fill="#c9b78e" ${ol}/><circle cx="56" cy="0" r="14" fill="#c9b78e" ${ol}/>${[-14,0,14].map(b=>`<path d="M-36 ${b} H36" stroke="#8a6a3e" stroke-width="3"/>`).join('')}<circle id="${id}-seal" cx="30" cy="22" r="10" fill="#c8312b" ${sk(2)} style="opacity:0;transition:opacity .4s"/></g></g>`;
const lion=(id,x,y,s=1,f=1,shut=0)=>`<g id="${id}" transform="translate(${x} ${y}) scale(${f*s} ${s})"><g class="bob">
 <path d="M-90 -40 Q-130 -60 -120 -100" stroke="#b9823a" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="-122" cy="-104" r="10" fill="#7a4a1e" ${sk(2)}/>
 <ellipse cx="-20" cy="-50" rx="84" ry="40" fill="#d9a04a" ${ol}/>${[-80,-50,30,56].map(a=>`<rect x="${a}" y="-24" width="20" height="30" rx="8" fill="#c98f3a" ${sk(3)}/>`).join('')}
 <circle cx="62" cy="-82" r="50" fill="#a0602a" ${ol}/><circle cx="68" cy="-80" r="32" fill="#e3b25a" ${ol}/>
 <circle cx="58" cy="-88" r="4" fill="${OL}"/><circle cx="80" cy="-88" r="4" fill="${OL}"/><ellipse cx="70" cy="-74" rx="8" ry="6" fill="#5a3418"/>
 ${shut?`<path d="M58 -62 Q70 -56 82 -62" stroke="${OL}" stroke-width="4" fill="none" stroke-linecap="round"/>`:`<path d="M56 -64 Q70 -46 84 -64Z" fill="#7a1f2a" ${sk(3)}/>`}</g></g>`;
const house=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-260" y="-360" width="520" height="360" fill="#d9c49a" ${ol}/><rect x="-280" y="-380" width="560" height="28" rx="6" fill="#b89a6a" ${ol}/>
 ${[-150,0,150].map(a=>`<g><rect x="${a-50}" y="-300" width="100" height="120" rx="48" fill="#8fc4e8" ${ol}/><path d="M${a} -300 V-180 M${a-50} -240 H${a+50}" stroke="${OL}" stroke-width="4"/></g>`).join('')}</g>`;
const den=(open)=>`<rect width="1280" height="720" fill="url(#denG)"/><path d="M-40 0 H1320 V160 Q1100 110 900 170 Q700 110 460 160 Q260 110 -40 170Z" fill="#231812"/>
 <path d="M440 0 H840 V60 Q640 90 440 60Z" fill="${open?'#f3dca8':'#231812'}" ${ol}/><path d="M-40 620 Q640 600 1320 620 V760 H-40Z" fill="#4a3628" ${sk(4)}/>${rocks(140,630,1.1,'#5a463a')}${rocks(1120,630,1,'#5a463a')}`;
const sunAt=(id,x,y)=>`<g id="${id}"><circle cx="${x}" cy="${y}" r="34" fill="#ffd23f" ${ol}/>${[0,45,90,135,180,225,270,315].map(a=>`<path d="M${x} ${y-44} V${y-58}" stroke="#e9a826" stroke-width="6" stroke-linecap="round" transform="rotate(${a} ${x} ${y})"/>`).join('')}</g>`;

S({id:'court',focus:700,draw:()=>`<rect width="1280" height="720" fill="url(#lampG)"/>
 ${column(60,600,430)}${column(1220,600,430)}${dais(960,574,320)}${throne(1030,580)}
 ${put([['darius',{x:1030,y:560,s:1.16,f:-1}],['daniel',{x:700,y:660,s:1.04,f:1}],['p1',{x:360,y:660,s:1.0,f:1}],['p2',{x:240,y:664,s:1.0,f:1}],['p3',{x:120,y:660,s:1.0,f:1}]])}`,
 run:async()=>{
  await narr('“Then this Daniel was preferred above the presidents and princes, because an excellent spirit was in him; and the king thought to set him over the whole realm.”','DANIEL 6:3 · KJV',6000);
  ['p1','p2','p3'].forEach(id=>expr(id,'jealous'));
  await narr('“Then the presidents and princes sought to find occasion against Daniel concerning the kingdom; but they could find none occasion nor fault; forasmuch as he was faithful…”','DANIEL 6:4 · KJV',6200,300);
  flip('p1',-1);
  await say('p1','We shall not find any occasion against this Daniel, except we find it against him concerning the law of his God.',{name:'The princes, whispering',ref:'DANIEL 6:5'});
  flip('p1',1);
  await ask({tag:'Bible question',q:'Why could the princes find no fault in Daniel?',o:['He was faithful','He was always away from work','He was the king’s son'],a:0,
   yes:'Right! “…they could find none occasion nor fault; forasmuch as he was faithful…”',ref:'Daniel 6:4'});
 }});

S({id:'decree',focus:760,draw:()=>`<rect width="1280" height="720" fill="url(#lampG)"/>
 ${column(60,600,430)}${column(1220,600,430)}${dais(960,574,320)}${throne(1030,580)}${scroll('dec',860,470)}
 ${put([['darius',{x:1030,y:560,s:1.16,f:-1}],['p1',{x:700,y:660,s:1.0,f:1}],['p2',{x:570,y:664,s:1.0,f:1}],['p3',{x:440,y:660,s:1.0,f:1}]])}`,
 run:async()=>{
  await say('p1','King Darius, live for ever.',{name:'The presidents and princes',ref:'DANIEL 6:6'});
  await say('p1','…that whosoever shall ask a petition of any God or man for thirty days, save of thee, O king, he shall be cast into the den of lions.',{name:'The presidents and princes',ref:'DANIEL 6:7'});
  $('dec-seal').style.opacity=1;
  await narr('“Wherefore king Darius signed the writing and the decree.”','DANIEL 6:9 · KJV',3800,860);
  ['p1','p2','p3'].forEach(id=>expr(id,'smile'));
 }});

S({id:'window',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${cloud(180,.7,-20)}${house(640,660)}<path d="M-40 640 H1320 V760 H-40Z" fill="#c9a46e" ${sk(4)}/>
 ${sunAt('s1',430,150)}${sunAt('s2',640,90)}${sunAt('s3',850,150)}
 ${put([['daniel',{x:640,y:664,s:1.0,f:1,k:.9}],['p1',{x:1150,y:670,s:1.0,f:-1}],['p2',{x:1250,y:672,s:1.0,f:-1}]])}`,
 run:async()=>{
  await narr('“Now when Daniel knew that the writing was signed, he went into his house; and his windows being open in his chamber toward Jerusalem…”','DANIEL 6:10 · KJV',5800);
  pose('daniel','pray');
  await tapGame({ids:['s1','s2','s3'],hint:'Daniel prayed three times a day. Tap three times to pray with him.',fx:640,
   onTap:(el)=>{el.style.opacity=.45;burstAt(640,420)}});
  await narr('“…he kneeled upon his knees three times a day, and prayed, and gave thanks before his God, as he did aforetime.”','DANIEL 6:10 · KJV',5600);
  await ask({tag:'Bible question',q:'How many times a day did Daniel pray?',o:['Once a day','Seven times a day','Three times a day'],a:2,
   yes:'Right! “…he kneeled upon his knees three times a day, and prayed, and gave thanks before his God, as he did aforetime.”',ref:'Daniel 6:10'});
  ['p1','p2'].forEach(id=>expr(id,'jealous'));
  await narr('“Then these men assembled, and found Daniel praying and making supplication before his God.”','DANIEL 6:11 · KJV',4600,1100);
 }});

S({id:'den',focus:640,draw:()=>`${den(1)}${lion('L1',360,640,.9,1)}${lion('L2',920,640,.95,-1)}${lion('L3',1140,650,.8,-1)}
 ${put([['daniel',{x:640,y:-200,s:1.0,f:1}],['darius',{x:640,y:120,s:.7,f:1,k:1}]])}`,
 run:async()=>{
  expr('darius','sad');
  await narr('“Then the king, when he heard these words, was sore displeased with himself, and set his heart on Daniel to deliver him…”','DANIEL 6:14 · KJV',5400);
  place('daniel',640,640);
  await narr('“Then the king commanded, and they brought Daniel, and cast him into the den of lions.”','DANIEL 6:16 · KJV',4600);
  await say('darius','Thy God whom thou servest continually, he will deliver thee.',{ref:'DANIEL 6:16'});
  await ask({tag:'Bible question',q:'What did King Darius say to Daniel at the den?',o:['“I will change the law tomorrow.”','“Thy God whom thou servest continually, he will deliver thee.”','“Run as fast as you can.”'],a:1,
   yes:'Right! “Thy God whom thou servest continually, he will deliver thee.”',ref:'Daniel 6:16'});
  pose('daniel','pray');
  await narr('“And a stone was brought, and laid upon the mouth of the den; and the king sealed it with his own signet…”','DANIEL 6:17 · KJV',5000);
 }});

S({id:'morning',focus:640,draw:()=>`${den(0)}<rect id="ang" width="1280" height="720" fill="url(#angelL)" style="opacity:0;transition:opacity 1.6s"/>
 ${lion('L1',330,640,.9,1,1)}${lion('L2',940,640,.95,-1,1)}${lion('L3',1150,650,.8,-1,1)}
 <g id="stoneTop" style="transition:transform 1.4s,opacity 1s"><path d="M440 20 H840 V80 Q640 108 440 80Z" fill="#8a7a6a" ${ol}/><circle cx="700" cy="60" r="14" fill="#c8312b" ${sk(2)}/></g>
 ${put([['daniel',{x:640,y:640,s:1.0,f:1}],['darius',{x:640,y:-120,s:.7,f:1}]])}`,
 run:async()=>{
  $('ang').style.opacity=1;pose('daniel','pray');expr('daniel','smile');
  await narr('“Then the king went to his palace, and passed the night fasting… and his sleep went from him.” In the den, all was still.','DANIEL 6:18 · KJV',5200);
  await narr('“Then the king arose very early in the morning, and went in haste unto the den of lions.”','DANIEL 6:19 · KJV',4600);
  await tapGame({ids:['stoneTop'],hint:'The king has come! Tap the stone to open the mouth of the den.',fx:640,
   onTap:(el)=>{el.style.transform='translate(520px,-40px)';el.style.opacity=.3;place('darius',640,120)}});
  await say('darius','O Daniel, servant of the living God, is thy God, whom thou servest continually, able to deliver thee from the lions?',{ref:'DANIEL 6:20'});
  pose('daniel','stand');
  await say('daniel','O king, live for ever.',{ref:'DANIEL 6:21'});
  await say('daniel','My God hath sent his angel, and hath shut the lions’ mouths, that they have not hurt me…',{ref:'DANIEL 6:22'});
  await ask({tag:'Bible question',q:'Who shut the lions’ mouths?',o:['Daniel fought them off','The king fed the lions','God sent his angel'],a:2,
   yes:'Right! “My God hath sent his angel, and hath shut the lions’ mouths, that they have not hurt me.”',ref:'Daniel 6:22'});
  expr('darius','happy');walkTo('daniel',640,300,2600);
  await narr('“So Daniel was taken up out of the den, and no manner of hurt was found upon him, because he believed in his God.”','DANIEL 6:23 · KJV',5400);
  await ask({tag:'Bible question',q:'Why was no hurt found on Daniel?',o:['Because he believed in his God','Because the lions were asleep','Because the den was empty'],a:0,
   yes:'Right! “…no manner of hurt was found upon him, because he believed in his God.”',ref:'Daniel 6:23'});
 }});

S({id:'decree2',focus:760,draw:()=>`<rect width="1280" height="720" fill="url(#lampG)"/>
 ${column(60,600,430)}${column(1220,600,430)}${dais(960,574,320)}${throne(1030,580)}${scroll('dec2',820,460)}
 ${put([['darius',{x:1030,y:560,s:1.16,f:-1}],['daniel',{x:560,y:660,s:1.04,f:1}]])}
 <g id="glory" class="beam"><rect width="1280" height="720" fill="#ffe08a" opacity=".16"/>${[[560,300],[700,250],[840,320]].map(([x,y])=>glint(x,y)).join('')}</g>`,
 run:async()=>{
  $('dec2-seal').style.opacity=1;$('glory').classList.add('on');expr('darius','happy');expr('daniel','smile');
  await say('darius','I make a decree, That in every dominion of my kingdom men tremble and fear before the God of Daniel: for he is the living God, and stedfast for ever…',{ref:'DANIEL 6:26'});
  await say('darius','He delivereth and rescueth, and he worketh signs and wonders in heaven and in earth, who hath delivered Daniel from the power of the lions.',{ref:'DANIEL 6:27'});
  await narr('“So this Daniel prospered in the reign of Darius, and in the reign of Cyrus the Persian.”','DANIEL 6:28 · KJV',4800);
 }});
//@@moments
