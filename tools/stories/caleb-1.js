//@@meta
{"ch":"caleb-1","name":"Caleb","num":1,"ctitle":"Give Me This Mountain","ref":"Numbers 13–14 · Joshua 14","verses":"Numbers 13:1–33, 14:1–38 and Joshua 14:6–15","plain":true,"min":8,"desc":"Play Caleb’s story from Numbers 13–14 and Joshua 14 as an animated storybook: Moses sends men to search the land of Canaan, they bring back a cluster of grapes so big that two men carry it, ten are afraid of the giants but Caleb says “we are well able”, and forty-five years later, at eighty-five, he asks Joshua for the mountain God promised him. Answer as the story unfolds and lift your branch on the Play &amp; Grow leaderboard.","seo":"Caleb, Give Me This Mountain: Animated Bible Story (Numbers 13–14, Joshua 14)"}
//@@look
const COAT=['#c8312b','#e9a826','#2f6fd0','#2e9b57','#7a3fa0','#e8662a'];
const LOOK={
 caleb:{name:'Caleb',skin:'#a87550',robe:'#b8442f',sash:'#e9a826',wrap:'#efe3c8',band:'#b8442f',beard:'short',bc:'#1d130c',cls:'b1'},
 calebO:{name:'Caleb',age:1,brow:'#e6e2da',skin:'#a87550',robe:'#b8442f',sash:'#e9a826',wrap:'#efe3c8',band:'#b8442f',beard:'long',bc:'#eceae4',cls:'b1'},
 joshua:{name:'Joshua',skin:'#b98a5f',robe:'#2f4f8f',sash:'#e9d9b0',wrap:'#e9d9b0',band:'#2f4f8f',beard:'short',bc:'#2a1a10',cls:'b2'},
 joshuaO:{name:'Joshua',age:1,brow:'#d8d2c6',skin:'#b98a5f',robe:'#2f4f8f',sash:'#e9d9b0',wrap:'#e9d9b0',band:'#2f4f8f',beard:'long',bc:'#d8d2c6',cls:'b2'},
 moses:{name:'Moses',age:1,brow:'#e6e2da',skin:'#b07a52',robe:'#5a3e6e',sash:'#c9952c',wrap:'#efe3c8',band:'#5a3e6e',beard:'long',bc:'#eceae4',staff:1,cls:'b3'},
 spy1:{name:'One of the ten',skin:'#9a6844',robe:'#8a6a3e',sash:'#3b2a1a',wrap:'#d2c19a',band:'#2a1d12',beard:'short',bc:'#20150d',cls:'b3'},
 spy2:{name:'One of the ten',skin:'#b78457',robe:'#3e6b46',sash:'#e9d9b0',wrap:'#e2d6b8',band:'#4a3420',beard:'short',bc:'#2a1a10',cls:'b4'}
};
const DEFS_X=`<radialGradient id="godL" cx=".5" cy=".3" r=".6"><stop offset="0" stop-color="#fff6d0" stop-opacity=".95"/><stop offset=".5" stop-color="#ffe08a" stop-opacity=".45"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient>`;
const END={num:1,verse:'“Now therefore give me this mountain, whereof the LORD spake in that day…”',cite:'JOSHUA 14:12 · KJV',
 q:'is there a promise from God you have been waiting on for a long time?',a:['Yes, I am still waiting','I had almost given up'],
 r:['Caleb waited forty-five years, and he did not let the promise go. He kept following the LORD fully while he waited. Do the same: keep following, keep believing, and ask God for your mountain.','Then pick it up again today. At eighty-five Caleb was still saying, “Give me this mountain.” The God who kept him alive and strong has not forgotten what He said to you.'],
 pray:'Father, give me another spirit like Caleb, to follow You fully when others are afraid. Every promise You have spoken over my life, I will not let it go. Keep me strong, and give me my mountain, in the name of Jesus.',
 next:null,more:'More Bible Stories come every Monday.'};
//@@scenes
/* Caleb props */
const TX=(x,k=.8,fx=640)=>portrait()?Math.round(fx+(x-fx)*k):x;   /* phones show only the middle of the scene: pull tap targets in */
const voice=(id)=>`<g id="${id}" style="opacity:0;transition:opacity 1.4s"><ellipse cx="640" cy="200" rx="560" ry="330" fill="url(#godL)"/>${[...Array(9)].map((_,i)=>`<path d="M640 -40 L${360+i*70} 760" stroke="#fff1b8" stroke-width="10" opacity=".18"/>`).join('')}</g>`;
const grape=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -64 V-40" stroke="#6b4a2b" stroke-width="7" stroke-linecap="round"/><path d="M2 -52 Q26 -70 40 -50 Q22 -40 2 -52Z" fill="#5fa83f" ${sk(3)}/>${[[-22,-30],[0,-32],[22,-30],[-33,-10],[-11,-12],[11,-12],[33,-10],[-22,8],[0,6],[22,8],[-11,26],[11,26],[0,44]].map(([a,b])=>`<circle cx="${a}" cy="${b}" r="12.5" fill="#7a3fa0" ${sk(3)}/><circle cx="${a-4}" cy="${b-4}" r="3" fill="#c9a3e0"/>`).join('')}</g>`;
const pomeg=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><circle r="30" fill="#c8312b" ${ol}/><path d="M-10 -28 L-14 -44 L-4 -36 L0 -46 L4 -36 L14 -44 L10 -28Z" fill="#c8312b" ${sk(3)}/><path d="M-14 -8 Q-4 -18 8 -14" stroke="#f2a09a" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
const fig=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -34 Q30 -10 24 14 Q16 34 0 34 Q-16 34 -24 14 Q-30 -10 0 -34Z" fill="#5a3e6e" ${ol}/><path d="M0 -34 V-46" stroke="#6b4a2b" stroke-width="7" stroke-linecap="round"/><path d="M-10 4 Q-4 -10 6 -12" stroke="#a48cc0" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
const fruitT=(id,x,y,inner)=>`<g id="${id}" style="transition:opacity .4s"><circle cx="${x}" cy="${y}" r="58" fill="#fff" opacity=".82" ${sk(3)}/>${inner}</g>`;
const vine=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M0 0 V-170 M-90 -170 H90 M-90 -170 V0 M90 -170 V0" stroke="${OL}" stroke-width="15" stroke-linecap="round" fill="none"/><path d="M0 0 V-170 M-90 -170 H90 M-90 -170 V0 M90 -170 V0" stroke="#7a5230" stroke-width="8" stroke-linecap="round" fill="none"/>${[[-70,-178],[-20,-186],[34,-180],[76,-184]].map(([a,b])=>`<ellipse cx="${a}" cy="${b}" rx="34" ry="20" fill="#5fa83f" ${sk(3)}/>`).join('')}${grape(-46,-110,.5)}${grape(40,-112,.5)}</g>`;
/* the cluster of Eshcol, carried between two on a staff */
const carried=(id,x,y)=>`<g id="${id}" style="opacity:0;transition:opacity .8s"><path d="M${x-150} ${y} H${x+150}" stroke="${OL}" stroke-width="16" stroke-linecap="round"/><path d="M${x-150} ${y} H${x+150}" stroke="#7a5230" stroke-width="9" stroke-linecap="round"/>${grape(x,y+62,1.5)}</g>`;
const walledCity=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-120" y="-70" width="240" height="70" fill="#b8925c" ${ol}/>${[-112,-64,-16,32,80].map(a=>`<rect x="${a}" y="-92" width="32" height="26" fill="#b8925c" ${ol}/>`).join('')}<rect x="-150" y="-110" width="44" height="110" fill="#a8824c" ${ol}/><rect x="106" y="-110" width="44" height="110" fill="#a8824c" ${ol}/><path d="M-20 0 V-38 Q0 -58 20 -38 V0Z" fill="#3b2a1a" ${sk(3)}/></g>`;
const mountain=(x,y)=>`<path d="M${x-520} ${y} Q${x-300} ${y-180} ${x-150} ${y-380} Q${x-40} ${y-470} ${x+60} ${y-400} Q${x+260} ${y-240} ${x+520} ${y}Z" fill="#8fa86a" ${ol}/><path d="M${x-150} ${y-380} Q${x-60} ${y-330} ${x-40} ${y-250} M${x+60} ${y-400} Q${x+90} ${y-320} ${x+170} ${y-280}" stroke="${OL}" stroke-width="4" fill="none" opacity=".35"/>${walledCity(x-36,y-424,.8)}`;
const hopper=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="30" ry="11" fill="#7aa84a" ${sk(3)}/><circle cx="30" cy="-5" r="10" fill="#7aa84a" ${sk(3)}/><path d="M-8 2 L-30 -28 L-44 6" fill="none" stroke="${OL}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/><path d="M-8 2 L-30 -28 L-44 6" fill="none" stroke="#5f8f3a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M34 -14 q8 -14 18 -14" stroke="${OL}" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="33" cy="-7" r="2.4" fill="${OL}"/></g>`;
const think=(id,x,y)=>`<g id="${id}" style="opacity:0;transition:opacity .6s"><ellipse cx="${x}" cy="${y}" rx="96" ry="60" fill="#fff" ${ol}/><circle cx="${x-58}" cy="${y+66}" r="13" fill="#fff" ${sk(3)}/><circle cx="${x-76}" cy="${y+92}" r="7" fill="#fff" ${sk(3)}/>${hopper(x-4,y+6,1.3)}</g>`;

S({id:'send',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${sun(1090,120)}${cloud(210,.7,-20)}${hills(DRY,650)}${tent(170,648,1.1)}${tent(1130,648,.9)}${acacia(900,650,.9)}
 ${put([['moses',{x:380,y:662,s:1.08,f:1}],['caleb',{x:600,y:662,s:1.0,f:-1}],['joshua',{x:720,y:664,s:1.0,f:-1}],['spy1',{x:840,y:662,s:1.0,f:-1}],['spy2',{x:960,y:664,s:1.0,f:-1}]])}`,
 run:async()=>{
  await narr('Israel was camped in the wilderness of Paran, close to the land God had promised them. The LORD told Moses to send men to search the land of Canaan, one ruler from every tribe.','',7000);
  await narr('Among them were Caleb, of the tribe of Judah, and Joshua the son of Nun.','',4400,660);
  pose('moses','point');
  await say('moses','Go up into the mountain and see the land. See whether the people who live there are strong or weak, few or many, and whether they live in tents or in strong cities.',{});
  await say('moses','Be of good courage, and bring back some of the fruit of the land.',{});
  pose('moses','stand');
  await ask({tag:'Bible question',q:'What did Moses tell the men to bring back?',o:['Gold and silver','The fruit of the land','A king’s crown'],a:1,
   yes:'Right! “And be ye of good courage, and bring of the fruit of the land.”',ref:'Numbers 13:20'});
  ['caleb','joshua','spy1','spy2'].forEach((id,i)=>{flip(id,1);walkTo(id,1500+i*110,664,4200)});
  await narr('It was the season of the first ripe grapes. So they went up and searched the land.','',4600);
 }});

S({id:'eshcol',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${sun(170,120)}${cloud(1000,.7,-20)}${hills(DAY,560)}${tree(90,560,.9)}${tree(1200,560,.8)}${nile(566,60)}<rect x="-40" y="626" width="1360" height="134" fill="#e7b84f"/><path d="M-40 626 H1320" stroke="${OL}" stroke-width="4"/>${vine(250,650)}${vine(1040,650)}
 ${fruitT('fr1',TX(480),250,grape(TX(480),258,.8))}${fruitT('fr2',TX(640),200,pomeg(TX(640),206,1))}${fruitT('fr3',TX(800),250,fig(TX(800),252,1))}
 ${carried('cl',640,470)}
 ${put([['spy1',{x:490,y:664,s:1.0,f:1}],['spy2',{x:790,y:664,s:1.0,f:-1}],['caleb',{x:-160,y:664,s:1.0,f:1}],['joshua',{x:-280,y:664,s:1.0,f:1}]])}`,
 run:async()=>{
  walkTo('caleb',300,664,2600);walkTo('joshua',180,664,2600);
  await narr('They came to Hebron, where the children of Anak lived, and then to the brook of Eshcol.','',5200);
  await tapGame({ids:['fr1','fr2','fr3'],hint:'Gather the fruit of the land. Tap the grapes, the pomegranate and the fig.',fx:640,
   onTap:(el)=>{el.style.opacity=0}});
  $('cl').style.opacity=1;pose('spy1','reach');pose('spy2','reach');['caleb','joshua'].forEach(id=>expr(id,'happy'));
  await narr('There they cut down a branch with one cluster of grapes. Two of them carried it between them on a staff! They also brought pomegranates and figs.','',7000);
  await ask({tag:'Bible question',q:'How did they carry the cluster of grapes from Eshcol?',o:['In a small basket','Between two men on a staff','On the back of a camel'],a:1,
   yes:'Right! “…and cut down from thence a branch with one cluster of grapes, and they bare it between two upon a staff…”',ref:'Numbers 13:23'});
  await narr('After forty days of searching the land, they went back to Moses, Aaron and all the people.','',4800);
 }});

S({id:'report',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyE)"/>${sun(1090,170)}${cloud(220,.7,-20)}${hills(DRYE,650)}${tent(120,648,1.0)}${tent(1180,648,.9)}
 ${think('th',860,250)}
 ${put([['moses',{x:260,y:662,s:1.08,f:1}],['caleb',{x:480,y:662,s:1.0,f:1}],['joshua',{x:1090,y:664,s:1.0,f:-1}],['spy1',{x:760,y:662,s:1.0,f:-1}],['spy2',{x:900,y:664,s:1.0,f:-1}]])}
 <g transform="translate(610 640) scale(.7)">${grape(0,-60,1.2)}</g>`,
 run:async()=>{
  await say('spy1','We went into the land you sent us to. It really does flow with milk and honey, and this is its fruit.',{});
  expr('spy1','sad');expr('spy2','sad');
  await say('spy2','But the people who live there are strong, and the cities are walled and very great. And we saw the children of Anak there!',{});
  flip('caleb',1);pose('caleb','point');expr('caleb','smile');
  await narr('Then Caleb quietened the people in front of Moses.','',3800,480);
  await say('caleb','Let us go up at once and take the land. We are well able to overcome it!',{});
  pose('caleb','stand');
  await ask({tag:'Bible question',q:'What did Caleb say to the people?',o:['“Let us go back to Egypt.”','“Let us go up at once, and possess it.”','“Let us wait another forty days.”'],a:1,
   yes:'Right! “Let us go up at once, and possess it; for we are well able to overcome it.”',ref:'Numbers 13:30'});
  await say('spy1','We are not able to go up against those people. They are stronger than we are.',{});
  $('th').style.opacity=1;
  await say('spy2','We saw the giants there, the sons of Anak. We felt as small as grasshoppers, and that is how we looked to them.',{});
  $('th').style.opacity=0;
 }});

S({id:'night',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyN)"/>${star(140,90,10,'tw',0)}${star(380,150,8,'tw',-1)}${star(900,80,9,'tw',-.5)}${star(1150,190,7,'tw',-1.4)}
 <path d="M-40 640 Q400 610 760 630 T1320 624 V760 H-40Z" fill="#4a3a52" ${sk(4)}/>${tent(150,650,1.0)}${tent(1160,650,.9)}${torch(980,600)}
 ${voice('glory')}
 ${put([['caleb',{x:520,y:662,s:1.0,f:1}],['joshua',{x:400,y:664,s:1.0,f:1}],['spy1',{x:800,y:662,s:1.0,f:-1,expr:'sad'}],['spy2',{x:930,y:664,s:1.0,f:-1,expr:'sad'}]])}`,
 run:async()=>{
  await narr('All the people lifted up their voices and wept that night. They grumbled against Moses and Aaron and said, “Let us choose a captain and go back to Egypt.”','',6800);
  expr('caleb','sad');expr('joshua','sad');
  await narr('Joshua and Caleb tore their clothes and spoke to all the people.','',4200,460);
  await say('joshua','The land we passed through is an exceedingly good land. If the LORD is pleased with us, He will bring us into it and give it to us.',{name:'Joshua and Caleb'});
  await say('caleb','Only do not rebel against the LORD, and do not be afraid of the people of the land. The LORD is with us. Do not fear them!',{name:'Joshua and Caleb'});
  expr('spy1','angry');expr('spy2','angry');
  await narr('But all the people talked of stoning them with stones. Then the glory of the LORD appeared at the tabernacle before all Israel.','',6000);
  $('glory').style.opacity=1;['caleb','joshua','spy1','spy2'].forEach(id=>expr(id,'surprised'));
  await narr('The LORD said that those who would not believe Him would not see the land. They would wander in the wilderness forty years, a year for each day the land was searched.','',7000);
  await narr('“But my servant Caleb,” said the LORD, “has another spirit in him and has followed Me fully. I will bring him into the land where he went.”','',6600,520);
  expr('caleb','smile');expr('joshua','smile');
  await ask({tag:'Bible question',q:'What did the LORD say about Caleb?',o:['He was as small as a grasshopper','He had another spirit and followed the LORD fully','He was the strongest man in Israel'],a:1,
   yes:'Right! “But my servant Caleb, because he had another spirit with him, and hath followed me fully, him will I bring into the land whereinto he went…”',ref:'Numbers 14:24'});
  $('glory').style.opacity=0;
  await narr('Of all the men who searched the land, only Joshua the son of Nun and Caleb the son of Jephunneh lived to enter it.','',5200,460);
 }});

S({id:'hebron',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${sun(150,120)}${cloud(420,.7,-20)}${mountain(900,650)}${hills(DAY,650).split('<rect')[0]}<rect x="-40" y="650" width="1360" height="110" fill="#e7b84f"/><path d="M-40 650 H1320" stroke="${OL}" stroke-width="4"/>${tent(120,650,.9)}
 ${put([['joshuaO',{x:420,y:664,s:1.04,f:1}],['calebO',{x:-160,y:664,s:1.04,f:1}]])}
 <g id="joyb" class="beam"><rect width="1280" height="720" fill="#ffe08a" opacity=".14"/>${[[820,150],[900,110],[960,170]].map(([x,y])=>glint(x,y)).join('')}</g>`,
 run:async()=>{
  await narr('Forty-five years went by. Israel had crossed the Jordan, and Joshua was dividing the land among the tribes at Gilgal.','',5600);
  flip('joshuaO',-1);walkTo('calebO',250,664,2800);await wait(2800,true);
  await say('calebO','You know what the LORD said to Moses about me and you at Kadesh-barnea. I was forty years old when Moses sent me to spy out the land, and I wholly followed the LORD my God.',{});
  await say('calebO','Now look: the LORD has kept me alive these forty-five years, just as He said. Today I am eighty-five years old.',{});
  await ask({tag:'Bible question',q:'How old was Caleb when he came to Joshua at Gilgal?',o:['Forty years old','Sixty-five years old','Eighty-five years old'],a:2,fx:400,
   yes:'Right! Fourscore is eighty: “…and now, lo, I am this day fourscore and five years old.”',ref:'Joshua 14:10'});
  await say('calebO','I am as strong today as I was the day Moses sent me. My strength now is as my strength was then.',{});
  flip('calebO',1);pose('calebO','point');
  await say('calebO','So now, give me this mountain that the LORD spoke of that day. The Anakims are there, and the cities are great and fenced. But if the LORD is with me, I shall drive them out, as the LORD said.',{});
  pose('calebO','stand');expr('joshuaO','happy');pose('joshuaO','give');$('joyb').classList.add('on');
  await narr('And Joshua blessed him and gave Hebron to Caleb for an inheritance, because he wholly followed the LORD God of Israel.','',6000);
  pose('joshuaO','stand');pose('calebO','joy');expr('calebO','happy');
  await narr('The promise took forty-five years, but God kept every word of it.','',4200);
  pose('calebO','stand');
 }});
//@@moments
