//@@meta
{"ch":"daniel-2","name":"Daniel","num":2,"ctitle":"The King’s Dream","ref":"Daniel 2","min":7,"desc":"Play Daniel’s story from Daniel 2 as an animated storybook: King Nebuchadnezzar dreams a dream no wise man can tell, Daniel and his friends pray, God reveals the secret in a night vision, and Daniel tells the king of the great image and the stone cut out without hands. Answer as the story unfolds and lift your branch on the Play &amp; Grow leaderboard."}
//@@look
const COAT=['#c8312b','#e9a826','#2f6fd0','#2e9b57','#7a3fa0','#e8662a'];
const LOOK={
 daniel:{name:'Daniel',skin:'#b98a5f',robe:'#2f4f8f',sash:'#e9a826',hair:'#2a1a10',cls:'b1'},
 hananiah:{name:'Hananiah',skin:'#a87550',robe:'#2e9b57',sash:'#e9d9b0',hair:'#1d130c',cls:'b2'},
 mishael:{name:'Mishael',skin:'#c08a5f',robe:'#c46a2b',sash:'#2f4f8f',hair:'#3a2414',cls:'b3'},
 azariah:{name:'Azariah',skin:'#9c6a47',robe:'#7a3fa0',sash:'#e9a826',hair:'#20150d',cls:'b4'},
 king:{name:'King Nebuchadnezzar',skin:'#a87550',robe:'#7a1f2a',sash:'#e9a826',hair:'#1d130c',crown:1,beard:'long',bc:'#1d130c',cls:'b3'},
 w1:{name:'A wise man of Babylon',age:1,brow:'#d8d2c6',skin:'#9a6844',robe:'#3e2a5a',sash:'#e9a826',turban:'#7a3fa0',beard:'long',bc:'#d8d2c6',cls:'b2'},
 w2:{name:'A wise man of Babylon',skin:'#b07a52',robe:'#1f5a5a',sash:'#e9d9b0',turban:'#e9a826',beard:'long',bc:'#2a1a10',cls:'b4'},
 arioch:{name:'Arioch',skin:'#8f603f',robe:'#7a1f2a',sash:'#e9d9b0',wrap:'#d2c19a',band:'#2a1d12',beard:'short',bc:'#1d130c',cls:'b1'}
};
const DEFS_X=`<radialGradient id="visG" cx=".5" cy=".35" r=".6"><stop offset="0" stop-color="#fff6d0" stop-opacity=".9"/><stop offset=".6" stop-color="#ffe08a" stop-opacity=".3"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient>`;
const END={num:2,verse:'“But there is a God in heaven that revealeth secrets…”',cite:'DANIEL 2:28 · KJV',
 q:'is there a matter in your life only God can make known?',a:['Yes, I need God to show me','Not right now'],
 r:['Do what Daniel did: tell your praying friends, and ask for mercies of the God of heaven together. He revealeth the deep and secret things.','Then thank Him for what He has already shown you, as Daniel blessed the God of heaven before he went to the king.'],
 pray:'God of heaven, You reveal deep and secret things. Give me wisdom and understanding, show me what I need to know, and let my life point people to You, in the name of Jesus.',
 next:{ch:'daniel-3',label:'Chapter 3',title:'The Writing on the Wall',ready:1}};
//@@scenes
/* Daniel chapter 2 props */
const throne=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-70" y="-200" width="140" height="200" rx="12" fill="#e9a826" ${ol}/><rect x="-52" y="-180" width="104" height="120" rx="8" fill="#2f4f8f" ${ol}/><rect x="-86" y="-70" width="172" height="40" rx="8" fill="#c9952c" ${ol}/><path d="M-30 -150 L0 -120 L30 -150" stroke="#e9a826" stroke-width="7" fill="none"/></g>`;
const bed=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-150" y="-60" width="300" height="40" rx="10" fill="#8a5a35" ${ol}/><rect x="-150" y="-86" width="300" height="30" rx="12" fill="#e9d9b0" ${ol}/><rect x="-170" y="-120" width="30" height="120" rx="8" fill="#8a5a35" ${ol}/><rect x="-80" y="-92" width="200" height="34" rx="12" fill="#7a1f2a" ${ol}/></g>`;
const room=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-200" y="-300" width="400" height="300" fill="#d9c49a" ${ol}/><rect x="-60" y="-230" width="120" height="100" rx="50" fill="#1c2a4a" ${ol}/>${star(-20,-200,8)}${star(24,-170,7)}</g>`;
/* the great image of the dream: head of gold, breast and arms of silver, belly and thighs of brass, legs of iron, feet of iron and clay */
const image=(id,x,y,s=1)=>`<g id="${id}" style="transform:translate(${x}px,${y}px) scale(${s});transition:opacity 1.2s,transform 1.2s">
 <g class="pc" id="${id}-feet"><rect x="-58" y="-46" width="48" height="46" rx="8" fill="#8a7a6a" ${ol}/><rect x="10" y="-46" width="48" height="46" rx="8" fill="#8a7a6a" ${ol}/><path d="M-50 -24 H-18 M18 -24 H50" stroke="#b05a3a" stroke-width="8"/></g>
 <g class="pc"><rect x="-50" y="-210" width="36" height="166" rx="10" fill="#6a7180" ${ol}/><rect x="14" y="-210" width="36" height="166" rx="10" fill="#6a7180" ${ol}/></g>
 <g class="pc"><rect x="-66" y="-300" width="132" height="94" rx="20" fill="#b87333" ${ol}/></g>
 <g class="pc"><rect x="-80" y="-410" width="160" height="114" rx="18" fill="#c9ccd3" ${ol}/><rect x="-118" y="-406" width="36" height="120" rx="14" fill="#c9ccd3" ${ol}/><rect x="82" y="-406" width="36" height="120" rx="14" fill="#c9ccd3" ${ol}/></g>
 <g class="pc"><rect x="-44" y="-500" width="88" height="94" rx="30" fill="#e9b830" ${ol}/><path d="M-44 -486 L-30 -520 L-14 -496 L0 -528 L14 -496 L30 -520 L44 -486Z" fill="#e9b830" ${ol}/><circle cx="-16" cy="-456" r="6" fill="${OL}"/><circle cx="16" cy="-456" r="6" fill="${OL}"/></g></g>`;
const stone=(id,x,y)=>`<g id="${id}" style="transform:translate(${x}px,${y}px);transition:transform 1.6s cubic-bezier(.6,0,.4,1)"><path d="M-46 0 L-30 -50 L20 -60 L52 -20 L34 22 L-24 26Z" fill="#9a8f80" ${ol}/><path d="M-18 -30 L10 -36" stroke="#7d7466" stroke-width="5"/></g>`;
const mountain=(id)=>`<g id="${id}" style="opacity:0;transform-origin:640px 720px;transform:scale(.2);transition:transform 2.4s ease-out,opacity .6s"><path d="M-40 720 L340 260 L520 380 L700 160 L960 360 L1320 720Z" fill="#8a9a7a" ${ol}/><path d="M640 220 L700 160 L760 230 L720 214 L690 240Z" fill="#efe9dc" ${sk(3)}/></g>`;

S({id:'dream',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyN)"/>${star(160,90,10)}${star(380,150,8)}${star(980,110,9)}${star(1160,200,7)}
 ${column(80,600,430,.9)}${column(1200,600,430,.9)}${bed(640,640)}
 ${put([['king',{x:560,y:640,s:1.1,f:1,k:.86,expr:'sleep'}]])}`,
 run:async()=>{
  await narr('“…Nebuchadnezzar dreamed dreams, wherewith his spirit was troubled, and his sleep brake from him.”','DANIEL 2:1 · KJV',5000);
  expr('king','surprised');place('king',560,640,1);await wait(600,true);
  await narr('“Then the king commanded to call the magicians, and the astrologers, and the sorcerers, and the Chaldeans, for to shew the king his dreams.”','DANIEL 2:2 · KJV',5600);
 }});

S({id:'wisemen',focus:700,draw:()=>`<rect width="1280" height="720" fill="url(#lampG)"/>
 ${column(60,600,430)}${column(1220,600,430)}${dais(960,574,320)}${throne(1030,580)}
 ${put([['king',{x:1030,y:560,s:1.16,f:-1}],['w1',{x:520,y:660,s:1.02,f:1}],['w2',{x:380,y:664,s:1.0,f:1}],['arioch',{x:150,y:660,s:1.04,f:1}]])}`,
 run:async()=>{
  await say('king','I have dreamed a dream, and my spirit was troubled to know the dream.',{ref:'DANIEL 2:3'});
  await say('w1','O king, live for ever: tell thy servants the dream, and we will shew the interpretation.',{name:'The Chaldeans',ref:'DANIEL 2:4'});
  expr('king','angry');
  await say('king','…if ye will not make known unto me the dream, with the interpretation thereof…',{ref:'DANIEL 2:5'});
  expr('w1','sad');expr('w2','sad');
  await say('w2','There is not a man upon the earth that can shew the king’s matter…',{name:'The Chaldeans',ref:'DANIEL 2:10'});
  await ask({tag:'Bible question',q:'What did the king ask the wise men to do?',o:['Tell him the dream and its interpretation','Build him a new palace','Count the stars of heaven'],a:0,
   yes:'Right! The king said, “…if ye will not make known unto me the dream, with the interpretation thereof…”',ref:'Daniel 2:5'});
  await narr('“For this cause the king was angry and very furious… And the decree went forth that the wise men should be slain; and they sought Daniel and his fellows…”','DANIEL 2:12–13 · KJV',6000);
 }});

S({id:'pray',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyN)"/>${star(160,90,10)}${star(1080,120,9)}${room(640,640)}
 <path d="M-40 640 H1320 V760 H-40Z" fill="#8a6a3e" ${sk(4)}/>
 ${put([['daniel',{x:420,y:660,s:1.0,f:1}],['hananiah',{x:560,y:664,s:.98,f:-1}],['mishael',{x:720,y:660,s:.98,f:-1}],['azariah',{x:860,y:664,s:.96,f:-1}]])}
 <rect id="vis" width="1280" height="720" fill="url(#visG)" style="opacity:0;transition:opacity 1.4s"/>`,
 run:async()=>{
  await narr('“Then Daniel went to his house, and made the thing known to Hananiah, Mishael, and Azariah, his companions…”','DANIEL 2:17 · KJV',5000);
  ['daniel','hananiah','mishael','azariah'].forEach(id=>pose(id,'pray'));
  await narr('“That they would desire mercies of the God of heaven concerning this secret…”','DANIEL 2:18 · KJV',4600);
  $('vis').style.opacity=1;['daniel','hananiah','mishael','azariah'].forEach(id=>expr(id,'surprised'));
  await narr('“Then was the secret revealed unto Daniel in a night vision. Then Daniel blessed the God of heaven.”','DANIEL 2:19 · KJV',5000);
  ['daniel','hananiah','mishael','azariah'].forEach(id=>{pose(id,'joy');expr(id,'happy')});
  await say('daniel','Blessed be the name of God for ever and ever: for wisdom and might are his…',{ref:'DANIEL 2:20'});
  await say('daniel','He revealeth the deep and secret things: he knoweth what is in the darkness, and the light dwelleth with him.',{ref:'DANIEL 2:22'});
  await ask({tag:'Bible question',q:'What did Daniel and his friends do when the king’s decree went out?',o:['They ran away from Babylon','They desired mercies of the God of heaven','They hid in the palace'],a:1,
   yes:'Right! “That they would desire mercies of the God of heaven concerning this secret…”',ref:'Daniel 2:18'});
 }});

S({id:'image',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#lampG)"/>
 ${column(60,600,430)}${column(1220,600,430)}${dais(1040,574,240)}${throne(1080,580)}
 <g id="dreamfx" style="opacity:0;transition:opacity 1.2s"><rect x="300" y="40" width="560" height="620" rx="40" fill="#1c2a4a" opacity=".88" ${ol}/>${mountain('mtn')}${image('img',580,600,1)}${stone('st',1040,140)}</g>
 ${put([['king',{x:1080,y:560,s:1.16,f:-1}],['daniel',{x:200,y:660,s:1.0,f:1}],['arioch',{x:90,y:660,s:1.0,f:1}]])}`,
 run:async()=>{
  await say('king','Art thou able to make known unto me the dream which I have seen, and the interpretation thereof?',{ref:'DANIEL 2:26'});
  pose('daniel','point');
  await say('daniel','But there is a God in heaven that revealeth secrets, and maketh known to the king Nebuchadnezzar what shall be in the latter days.',{ref:'DANIEL 2:28'});
  pose('daniel','stand');
  await ask({tag:'Bible question',q:'Who did Daniel say revealeth secrets?',o:['The wise men of Babylon','Daniel himself','There is a God in heaven that revealeth secrets'],a:2,
   yes:'Right! “But there is a God in heaven that revealeth secrets…”',ref:'Daniel 2:28'});
  $('dreamfx').style.opacity=1;
  await say('daniel','Thou, O king, sawest, and behold a great image. This great image, whose brightness was excellent, stood before thee…',{ref:'DANIEL 2:31'});
  await say('daniel','This image’s head was of fine gold, his breast and his arms of silver, his belly and his thighs of brass, his legs of iron, his feet part of iron and part of clay.',{ref:'DANIEL 2:32–33'});
  await tapGame({ids:['img-feet'],hint:'In the dream a stone was cut out without hands. Tap the feet of the image to see where it struck.',fx:580,
   onTap:()=>{$('st').style.transform='translate(600px,560px)'}});
  await wait(1400,true);$('img').style.opacity=0;$('mtn').style.opacity=1;$('mtn').style.transform='scale(1)';
  await say('daniel','…and the stone that smote the image became a great mountain, and filled the whole earth.',{ref:'DANIEL 2:35'});
  await ask({tag:'Bible question',q:'In the king’s dream, what did the stone that smote the image become?',o:['A great river','A great mountain that filled the whole earth','A tall tower'],a:1,
   yes:'Right! “…the stone that smote the image became a great mountain, and filled the whole earth.”',ref:'Daniel 2:35'});
  await say('daniel','And in the days of these kings shall the God of heaven set up a kingdom, which shall never be destroyed…',{ref:'DANIEL 2:44'});
 }});

S({id:'honour',focus:700,draw:()=>`<rect width="1280" height="720" fill="url(#lampG)"/>
 ${column(60,600,430)}${column(1220,600,430)}${dais(960,574,320)}${throne(1030,580)}
 ${put([['king',{x:860,y:660,s:1.16,f:-1}],['daniel',{x:560,y:660,s:1.0,f:1}],['hananiah',{x:400,y:664,s:.98,f:1}],['mishael',{x:270,y:660,s:.98,f:1}],['azariah',{x:140,y:664,s:.96,f:1}]])}
 <g id="hon" class="beam"><rect width="1280" height="720" fill="#ffe08a" opacity=".16"/>${[[560,300],[700,260],[840,320]].map(([x,y])=>glint(x,y)).join('')}</g>`,
 run:async()=>{
  expr('king','surprised');
  await say('king','Of a truth it is, that your God is a God of gods, and a Lord of kings, and a revealer of secrets, seeing thou couldest reveal this secret.',{ref:'DANIEL 2:47'});
  $('hon').classList.add('on');expr('king','happy');expr('daniel','smile');
  await narr('“Then the king made Daniel a great man, and gave him many great gifts, and made him ruler over the whole province of Babylon…”','DANIEL 2:48 · KJV',5800,560);
  await ask({tag:'Bible question',q:'What did the king say about Daniel’s God?',o:['“Your God is a God of gods, and a Lord of kings”','“Your God is just like our gods”','“Your God cannot help you here”'],a:0,
   yes:'Right! “Of a truth it is, that your God is a God of gods, and a Lord of kings, and a revealer of secrets…”',ref:'Daniel 2:47'});
  ['daniel','hananiah','mishael','azariah'].forEach(id=>expr(id,'happy'));
 }});
//@@moments
