//@@meta
{"ch":"furnace-1","name":"The Fiery Furnace","num":1,"ctitle":"Four Men in the Fire","ref":"Daniel 3","verses":"Daniel 3:1–30","plain":true,"min":7,"event":1,"desc":"Play the story of the fiery furnace from Daniel 3 as an animated storybook: King Nebuchadnezzar sets up a golden image, Shadrach, Meshach and Abed-nego will not bow, the furnace is heated seven times hotter, and the king sees four men walking loose in the fire with no hurt. Answer as the story unfolds and lift your branch on the Play &amp; Grow leaderboard.","seo":"Shadrach, Meshach and Abed-nego in the Fiery Furnace: Animated Bible Story (Daniel 3)"}
//@@look
const COAT=['#c8312b','#e9a826','#2f6fd0','#2e9b57','#7a3fa0','#e8662a'];
const LOOK={
 shadrach:{name:'Shadrach',skin:'#a87550',robe:'#2e9b57',sash:'#e9d9b0',turban:'#e9d9b0',beard:'short',bc:'#1d130c',cls:'b2'},
 meshach:{name:'Meshach',skin:'#c08a5f',robe:'#c46a2b',sash:'#2f4f8f',turban:'#2f4f8f',beard:'short',bc:'#3a2414',cls:'b3'},
 abednego:{name:'Abed-nego',skin:'#9c6a47',robe:'#7a3fa0',sash:'#e9a826',turban:'#e9a826',beard:'short',bc:'#20150d',cls:'b4'},
 king:{name:'King Nebuchadnezzar',skin:'#a87550',robe:'#7a1f2a',sash:'#e9a826',hair:'#1d130c',crown:1,beard:'long',bc:'#1d130c',cls:'b3'},
 herald:{name:'The herald',skin:'#9a6844',robe:'#2f4f8f',sash:'#e9a826',turban:'#c8312b',beard:'short',bc:'#2a1d12',cls:'b1'},
 chaldean:{name:'A Chaldean',skin:'#b07a52',robe:'#1f5a5a',sash:'#e9d9b0',turban:'#e9a826',beard:'long',bc:'#2a1a10',cls:'b2'},
 ruler:{name:'A ruler of the province',skin:'#9a6844',robe:'#8a3b2a',sash:'#e9a826',turban:'#e9d9b0',beard:'short',bc:'#2a1a10',cls:'b4'},
 soldier:{name:'A mighty man of the army',skin:'#a26f4b',robe:'#5b4a3f',sash:'#c8312b',turban:'#3b2a1a',beard:'short',bc:'#20150d',cls:'b1'}
};
const DEFS_X=`<linearGradient id="fireG" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffd23f"/><stop offset=".45" stop-color="#ff8a2a"/><stop offset="1" stop-color="#b8321f"/></linearGradient><radialGradient id="figG" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffffff" stop-opacity=".95"/><stop offset=".55" stop-color="#fff3b8" stop-opacity=".6"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient>`;
const END={num:1,verse:'“…our God whom we serve is able to deliver us from the burning fiery furnace, and he will deliver us out of thine hand, O king.”',cite:'DANIEL 3:17 · KJV',
 q:'is there a place where you are being pushed to bow to something that is not God?',a:['Yes, I feel the pressure','Not right now'],
 r:['Shadrach, Meshach and Abed-nego did not argue or fight. They simply would not bow, and they left the rest to God. Stand the same way. You will not be alone in the fire: the Lord Himself walks with those who trust Him.','Then settle it in your heart today, before the music plays. The three friends had already decided whom they served, so when the test came they did not need time to think.'],
 pray:'Father, You are able to deliver. Give me the heart of Shadrach, Meshach and Abed-nego, to serve You only and never bow to anything else. Walk with me in every fire, and bring me out without the smell of smoke, in the name of Jesus.',
 next:null,more:'More Great Events are coming. New Bible Stories come every Monday.',done:'Story complete',again:'Play it again'};
//@@scenes
/* The fiery furnace props */
const TX=(x,k=.5,fx=640)=>portrait()?Math.round(fx+(x-fx)*k):x;   /* phones show only the middle of the scene: pull tap targets in */
const throne=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-70" y="-200" width="140" height="200" rx="12" fill="#e9a826" ${ol}/><rect x="-52" y="-180" width="104" height="120" rx="8" fill="#2f4f8f" ${ol}/><rect x="-86" y="-70" width="172" height="40" rx="8" fill="#c9952c" ${ol}/><path d="M-30 -150 L0 -120 L30 -150" stroke="#e9a826" stroke-width="7" fill="none"/></g>`;
/* the image of gold: sixty cubits high and six wide, so it is drawn very tall and narrow */
const image=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-90" y="-50" width="180" height="50" fill="#b8925c" ${ol}/><rect x="-66" y="-84" width="132" height="36" fill="#c9a46e" ${ol}/><path d="M-40 -84 L-46 -400 Q-48 -440 0 -444 Q48 -440 46 -400 L40 -84Z" fill="#e9b830" ${ol}/><path d="M-46 -330 L-78 -210 M46 -330 L78 -210" stroke="${OL}" stroke-width="30" stroke-linecap="round"/><path d="M-46 -330 L-78 -210 M46 -330 L78 -210" stroke="#e9b830" stroke-width="21" stroke-linecap="round"/><circle cx="0" cy="-492" r="52" fill="#f2c94c" ${ol}/><path d="M-40 -530 L-28 -576 L-10 -540 L0 -584 L10 -540 L28 -576 L40 -530Z" fill="#e9b830" ${ol}/><path d="M-24 -300 H24 M-26 -230 H26 M-28 -160 H28" stroke="#c9952c" stroke-width="6"/><path d="M-14 -420 L4 -120" stroke="#fff6c8" stroke-width="9" opacity=".5" stroke-linecap="round"/></g>`;
const disc=`<circle r="52" fill="#142240" ${ol}/>`;
const instr=(id,x,y,kind)=>`<g id="${id}" style="transition:opacity .4s"><g transform="translate(${x} ${y})">${disc}${kind==='horn'?`<path d="M-30 14 Q-6 16 10 -4 Q22 -20 30 -22 L34 6 Q16 8 2 20 Q-14 30 -30 26Z" fill="#e9b830" ${sk(3)}/><ellipse cx="32" cy="-8" rx="6" ry="15" fill="#c9952c" ${sk(3)}/>`:kind==='harp'?`<path d="M-22 26 L-18 -28 Q8 -34 24 -12 L-22 26Z" fill="none" stroke="${OL}" stroke-width="13" stroke-linejoin="round"/><path d="M-22 26 L-18 -28 Q8 -34 24 -12 L-22 26Z" fill="none" stroke="#e9b830" stroke-width="7" stroke-linejoin="round"/><path d="M-14 -22 V18 M-5 -24 V11 M4 -22 V4 M13 -17 V-3" stroke="#fff" stroke-width="2.6"/>`:`<rect x="-34" y="-7" width="68" height="14" rx="7" fill="#d9a06a" ${sk(3)} transform="rotate(-18)"/>${[-16,-2,12].map(a=>`<circle cx="${a}" cy="${-a*.32}" r="3.4" fill="${OL}"/>`).join('')}`}</g></g>`;
const note=(id,x,y)=>`<g id="${id}" style="opacity:0;transition:opacity .5s"><g transform="translate(${x} ${y})"><ellipse cx="-6" cy="14" rx="11" ry="8" fill="#fff" ${sk(3)}/><path d="M4 14 V-22 L22 -14" fill="none" stroke="${OL}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 14 V-22 L22 -14" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></g></g>`;
/* the furnace: a great brick kiln with an open mouth */
const flame=(x,y,s=1,c='#ff8a2a',line=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><g class="fl"><path d="M-34 0 Q-46 -50 -14 -86 Q-10 -54 4 -70 Q14 -110 30 -78 Q50 -40 34 0Z" fill="${c}" ${line?sk(3.5):''}/><path d="M-16 0 Q-22 -30 -4 -50 Q0 -30 8 -40 Q24 -20 16 0Z" fill="#ffd23f"/></g></g>`;
const kiln=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M-230 0 V-330 Q-230 -420 -140 -420 H140 Q230 -420 230 -330 V0Z" fill="url(#brk)" ${ol}/><rect x="-250" y="-28" width="500" height="34" fill="#4a3c33" ${ol}/><path d="M-120 -4 V-200 Q0 -310 120 -200 V-4Z" fill="#2b1208" ${ol}/><path d="M-104 -6 V-190 Q0 -286 104 -190 V-6Z" fill="url(#fireG)"/>${flame(-52,-10,.85)}${flame(4,-10,1.1,'#ff9a2a')}${flame(56,-10,.8)}<rect x="-70" y="-470" width="140" height="56" fill="#4a3c33" ${ol}/></g>`;
const hot=(id,x,y,s)=>`<g id="${id}" style="opacity:.3;transition:opacity .4s">${flame(x,y,s,'#ff6a1f')}</g>`;
/* the fourth, "like the Son of God": shown only as a form of light, never as a face */
const lightForm=(id,x,y,s=1)=>`<g id="${id}" style="opacity:0;transition:opacity 1.6s"><g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="-150" rx="170" ry="230" fill="url(#figG)"/><path d="M-40 0 Q-52 -150 -30 -206 Q0 -226 30 -206 Q52 -150 40 0Z" fill="#fffbe6" opacity=".95"/><circle cx="0" cy="-250" r="38" fill="#fffbe6" opacity=".95"/><path d="M-34 -190 L-74 -110 M34 -190 L74 -110" stroke="#fffbe6" stroke-width="24" stroke-linecap="round" opacity=".9"/></g></g>`;
const inferno=`<rect width="1280" height="720" fill="url(#fireG)"/>${[60,250,470,700,930,1150].map((x,i)=>flame(x,740,3.2+(i%3)*.5,i%2?'#ff7a1f':'#ffa23a',0)).join('')}${[160,420,640,860,1080].map((x,i)=>flame(x,120+(i%2)*40,1.6,'#ffb13b',0)).join('')}`;

S({id:'dura',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${sun(170,120)}${cloud(240,.7,-20)}${hills(SAND,650)}${palm(60,650,.8)}${image(1010,650)}
 ${instr('in1',TX(470,.8,620),260,'horn')}${instr('in2',TX(620,.8,620),210,'harp')}${instr('in3',TX(770,.8,620),260,'flute')}
 ${note('n1',400,150)}${note('n2',640,110)}${note('n3',860,160)}
 ${put([['ruler',{x:150,y:664,s:1.0,f:1}],['herald',{x:330,y:660,s:1.04,f:1}],['shadrach',{x:520,y:662,s:1.0,f:1}],['meshach',{x:640,y:664,s:1.0,f:1}],['abednego',{x:760,y:662,s:1.0,f:1}],['chaldean',{x:1200,y:664,s:1.0,f:-1}]])}`,
 run:async()=>{
  await narr('King Nebuchadnezzar made an image of gold, sixty cubits high and six cubits wide, and set it up on the plain of Dura in the province of Babylon.','',6400,900);
  await narr('He called the princes, governors, captains, judges and all the rulers of the provinces to come to the dedication of the image.','',5600);
  pose('herald','point');
  await say('herald','People of every nation and language! When you hear the sound of the music, you must fall down and worship the golden image.',{});
  await say('herald','Whoever does not fall down and worship will be thrown that same hour into a burning fiery furnace.',{});
  pose('herald','stand');
  await ask({tag:'Bible question',q:'What were the people commanded to do when they heard the music?',o:['Fall down and worship the golden image','Sing a song to the king','Bring gold to the palace'],a:0,
   yes:'Right! “…ye fall down and worship the golden image that Nebuchadnezzar the king hath set up.”',ref:'Daniel 3:5'});
  await tapGame({ids:['in1','in2','in3'],hint:'The music begins. Tap the cornet, the harp and the flute.',fx:620,
   onTap:(el,n)=>{el.style.opacity=.45;$('n'+n).style.opacity=1}});
  ['ruler','herald','chaldean'].forEach(id=>cls(id,id==='chaldean'?'bowL':'bowR',1));
  await narr('When the people heard the music, all the nations and languages fell down and worshipped the golden image.','',5200);
  ['shadrach','meshach','abednego'].forEach(id=>expr(id,'neutral'));
  await narr('But three men of Judah stayed on their feet: Shadrach, Meshach and Abed-nego. They would worship no god but their own God.','',6000,640);
 }});

S({id:'accuse',focus:700,draw:()=>`<rect width="1280" height="720" fill="url(#lampG)"/>
 ${column(60,600,430)}${column(1220,600,430)}${dais(980,574,320)}${throne(1040,580)}${torch(330,470)}${torch(700,470)}
 ${put([['king',{x:1040,y:560,s:1.16,f:-1}],['chaldean',{x:760,y:662,s:1.0,f:1}],['shadrach',{x:-420,y:662,s:1.0,f:1}],['meshach',{x:-300,y:664,s:1.0,f:1}],['abednego',{x:-180,y:662,s:1.0,f:1}]])}`,
 run:async()=>{
  await narr('At that time certain Chaldeans came to the king and accused the Jews.','',4400,880);
  await say('chaldean','O king, live for ever! There are certain Jews you have set over the affairs of Babylon: Shadrach, Meshach and Abed-nego.',{});
  await say('chaldean','These men have not obeyed you, O king. They do not serve your gods or worship the golden image you have set up.',{});
  expr('king','angry');walkTo('chaldean',1220,662,1800);
  await narr('In rage and fury Nebuchadnezzar commanded that the three men be brought before him.','',4800,900);
  walkTo('shadrach',380,662,2600);walkTo('meshach',500,664,2600);walkTo('abednego',620,662,2600);await wait(2600,true);
  await say('king','Is it true that you do not serve my gods or worship the golden image? If you will not worship, you will be thrown into the burning fiery furnace. And who is the God that can deliver you out of my hands?',{});
  await say('shadrach','O Nebuchadnezzar, we do not need to defend ourselves before you in this matter.',{name:'Shadrach, Meshach and Abed-nego'});
  await say('meshach','If it be so, our God whom we serve is able to deliver us from the burning fiery furnace, and He will deliver us out of your hand, O king.',{name:'Shadrach, Meshach and Abed-nego'});
  await ask({tag:'Bible question',q:'Who did the three friends say was able to deliver them?',o:['The king’s army','Our God whom we serve','The wise men of Babylon'],a:1,fx:560,
   yes:'Right! “…our God whom we serve is able to deliver us from the burning fiery furnace, and he will deliver us out of thine hand, O king.”',ref:'Daniel 3:17'});
  await say('abednego','But even if He does not, let it be known to you, O king, that we will not serve your gods or worship the golden image you have set up.',{name:'Shadrach, Meshach and Abed-nego'});
  await ask({tag:'Bible question',q:'What did they say they would do even if God did not deliver them?',o:['Bow down just this once','Run away from Babylon','Still not serve the king’s gods or worship the image'],a:2,fx:560,
   yes:'Right! “But if not, be it known unto thee, O king, that we will not serve thy gods, nor worship the golden image which thou hast set up.”',ref:'Daniel 3:18'});
 }});

S({id:'furnace',focus:760,draw:()=>`<rect width="1280" height="720" fill="url(#skyE)"/>${hills(DRYE,650)}${kiln(900,650)}
 ${hot('h1',TX(700,.6,860),250,1.1)}${hot('h2',TX(790,.6,860),190,1.3)}${hot('h3',TX(880,.6,860),150,1.5)}${hot('h4',TX(970,.6,860),190,1.3)}${hot('h5',TX(1060,.6,860),250,1.1)}${hot('h6',TX(820,.6,860),300,1.0)}${hot('h7',TX(940,.6,860),300,1.0)}
 ${put([['king',{x:150,y:662,s:1.12,f:1,expr:'angry'}],['soldier',{x:330,y:664,s:1.06,f:1}],['shadrach',{x:470,y:662,s:1.0,f:1}],['meshach',{x:570,y:664,s:1.0,f:1}],['abednego',{x:670,y:662,s:1.0,f:1}]])}`,
 run:async()=>{
  await narr('Then Nebuchadnezzar was full of fury, and the look on his face changed towards Shadrach, Meshach and Abed-nego.','',5200,400);
  pose('king','point');
  await say('king','Heat the furnace seven times hotter than it has ever been heated!',{});
  pose('king','stand');
  await tapGame({ids:['h1','h2','h3','h4','h5','h6','h7'],hint:'The furnace is heated seven times hotter. Tap the seven flames!',fx:860,
   onTap:(el)=>{el.style.opacity=1}});
  await ask({tag:'Bible question',q:'How much hotter did the king command the furnace to be heated?',o:['Twice as hot','Seven times more','Ten times more'],a:1,fx:760,
   yes:'Right! He “commanded that they should heat the furnace one seven times more than it was wont to be heated.”',ref:'Daniel 3:19'});
  ['shadrach','meshach','abednego'].forEach(id=>pose(id,'cross'));
  await narr('The king commanded the mightiest men in his army to bind Shadrach, Meshach and Abed-nego. They were bound in their coats, their hosen, their hats and their other garments.','',6600,560);
  ['shadrach','meshach','abednego'].forEach((id,i)=>{walkTo(id,860+i*40,650,2600);setTimeout(()=>{$('mv-'+id).style.opacity=0},2300)});
  ['shadrach','meshach','abednego'].forEach(id=>{$('mv-'+id).style.transition='transform 2600ms linear, opacity .5s'});
  await narr('And these three men fell down bound into the midst of the burning fiery furnace.','',5200,860);
 }});

S({id:'inside',focus:800,draw:()=>`${inferno}
 <path d="M-40 -20 H300 V760 H-40Z" fill="url(#brk)" ${ol}/><path d="M300 -20 Q380 360 300 760" fill="none" stroke="${OL}" stroke-width="10"/>
 ${lightForm('fourth',portrait()?975:1110,640,portrait()?.92:1.05)}
 ${put([['king',{x:150,y:664,s:1.1,f:1,expr:'surprised'}],['shadrach',{x:560,y:640,s:.96,f:1,pose:'cross'}],['meshach',{x:720,y:646,s:.96,f:1,pose:'cross'}],['abednego',{x:880,y:640,s:.96,f:1,pose:'cross'}]])}`,
 run:async()=>{
  await wait(900,true);
  ['shadrach','meshach','abednego'].forEach(id=>{pose(id,'stand');expr(id,'smile')});
  $('fourth').style.opacity=1;
  const px=portrait()?[660,760,860]:[620,760,900];walkTo('shadrach',px[0],640,3000);walkTo('meshach',px[1],646,3000);walkTo('abednego',px[2],640,3000);
  await narr('Inside the fire, the three men were no longer bound. They were loose, walking about in the middle of the flames.','',5600,800);
  await narr('Then King Nebuchadnezzar was astonished and rose up in a hurry.','',4200,300);
  await say('king','Did we not throw three men, bound, into the middle of the fire?',{});
  await say('king','Look! I see four men loose, walking in the middle of the fire, and they are not hurt. And the form of the fourth is like the Son of God!',{});
  ['shadrach','meshach','abednego'].forEach(id=>{pose(id,'joy');expr(id,'happy')});
  await ask({tag:'Bible question',q:'How many men did the king see walking in the fire?',o:['Three','Four','None'],a:1,fx:800,
   yes:'Right! “Lo, I see four men loose, walking in the midst of the fire, and they have no hurt; and the form of the fourth is like the Son of God.”',ref:'Daniel 3:25'});
  ['shadrach','meshach','abednego'].forEach(id=>pose(id,'stand'));
 }});

S({id:'out',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyE)"/>${sun(170,140)}${hills(DRYE,650)}${kiln(1110,650)}
 ${put([['king',{x:300,y:662,s:1.12,f:1}],['ruler',{x:150,y:664,s:1.0,f:1}],['shadrach',{x:1060,y:650,s:1.0,f:-1}],['meshach',{x:1100,y:652,s:1.0,f:-1}],['abednego',{x:1140,y:650,s:1.0,f:-1}]])}
 <g id="joyb" class="beam"><rect width="1280" height="720" fill="#ffe08a" opacity=".14"/>${[[560,300],[690,260],[820,310]].map(([x,y])=>glint(x,y)).join('')}</g>`,
 run:async()=>{
  pose('king','reach');
  await say('king','Shadrach, Meshach and Abed-nego, servants of the most high God, come out and come here!',{});
  pose('king','stand');
  walkTo('shadrach',560,662,2800);walkTo('meshach',690,664,3000);walkTo('abednego',820,662,3200);await wait(3200,true);
  ['shadrach','meshach','abednego'].forEach(id=>expr(id,'happy'));$('joyb').classList.add('on');expr('ruler','surprised');
  await narr('The princes, governors, captains and the king’s counsellors gathered round and looked at them. The fire had no power over their bodies.','',6000);
  await narr('Not a hair of their heads was singed, their coats were not changed, and there was not even the smell of fire on them.','',5800);
  expr('king','happy');
  await say('king','Blessed be the God of Shadrach, Meshach and Abed-nego, who has sent His angel and delivered His servants that trusted in Him!',{});
  await say('king','They would not serve or worship any god except their own God. There is no other God that can deliver like this.',{});
  ['shadrach','meshach','abednego'].forEach(id=>pose(id,'joy'));
  await narr('Then the king promoted Shadrach, Meshach and Abed-nego in the province of Babylon.','',4800);
  ['shadrach','meshach','abednego'].forEach(id=>pose(id,'stand'));
 }});
//@@moments
