//@@meta
{"ch":"redsea-1","name":"Through the Sea","num":1,"ctitle":"Through the Sea","ref":"Exodus 14–15","verses":"Exodus 14:5 to 15:21","plain":true,"min":7,"event":1,"desc":"Play the crossing of the Red Sea from Exodus 14 and 15 as an animated storybook: Pharaoh’s chariots chase Israel to the sea, Moses says stand still and see the salvation of the LORD, the pillar of cloud stands between them, the waters divide, and Israel walks through on dry ground and sings. Answer as the story unfolds and lift your branch on the Play &amp; Grow leaderboard.","seo":"Moses and the Red Sea Crossing: Animated Bible Story (Exodus 14)"}
//@@look
const COAT=['#c8312b','#e9a826','#2f6fd0','#2e9b57','#7a3fa0','#e8662a'];
const LOOK={
 moses:{name:'Moses',age:1,brow:'#e6e2da',skin:'#b07a52',robe:'#7a3a2a',sash:'#e9a826',wrap:'#efe3c8',band:'#7a3a2a',beard:'long',bc:'#eceae4',staff:1},
 aaron:{name:'Aaron',age:1,brow:'#d8d2c6',skin:'#a87550',robe:'#2f4f8f',sash:'#e9a826',wrap:'#efe3c8',band:'#2f4f8f',beard:'long',bc:'#cfc8bb',cls:'b2'},
 miriam:{name:'Miriam',age:1,lash:1,skin:'#a87550',robe:'#2e6b5a',sash:'#e9a826',wrap:'#efe3c8',band:'#c9952c',cls:'b3'},
 pharaoh:{name:'Pharaoh',skin:'#9a6844',robe:'#f4efe2',sash:'#e9a826',nemes:1,collar:1,cls:'b1'},
 i1:{name:'A man of Israel',skin:'#9a6844',robe:'#8a6a3e',sash:'#3b2a1a',wrap:'#d2c19a',band:'#2a1d12',beard:'short',bc:'#20150d',cls:'b2'},
 i2:{name:'A woman of Israel',lash:1,skin:'#b07a52',robe:'#c46a2b',sash:'#2f4f8f',wrap:'#e2d6b8',band:'#2f4f8f',cls:'b4'},
 i3:{name:'A child of Israel',child:1.2,skin:'#b98a5f',robe:'#2e9b57',sash:'#e9d9b0',hair:'#2a1a10',cls:'b1'},
 i4:{name:'A man of Israel',age:1,brow:'#d8d2c6',skin:'#a26f4b',robe:'#5a3e6e',sash:'#e9a826',wrap:'#efe3c8',band:'#5a3e6e',beard:'long',bc:'#cfc8bb',cls:'b3'}
};
const DEFS_X=`<linearGradient id="seaW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fb4e4"/><stop offset="1" stop-color="#1f4f86"/></linearGradient>
<radialGradient id="pillarL" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#fff6d0" stop-opacity=".95"/><stop offset=".6" stop-color="#ffe08a" stop-opacity=".35"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient>
<linearGradient id="skyM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c2a4a"/><stop offset="1" stop-color="#4a5f86"/></linearGradient>`;
const END={num:1,verse:'“Fear ye not, stand still, and see the salvation of the LORD…”',cite:'EXODUS 14:13 · KJV',
 q:'is there a sea in front of you right now, something you cannot get past?',a:['Yes, I need a way through','Not right now'],
 r:['Israel had the sea in front and the chariots behind, and there was no way out, until God made one. Stand still and see His salvation. The LORD shall fight for you.','Then remember this story for the day you need it. The God who divided the sea is the same God today, and He still makes a way through.'],
 pray:'Father, You made a way through the sea for Your people. Where I see no way, make a way. Fight for me, go before me and stand behind me, and let every enemy that pursues me be seen no more, in the name of Jesus.',
 next:null,more:'More Great Events are coming. New Bible Stories come every Monday.'};
//@@scenes
/* Through the Sea props */
const horse=`<g transform="translate(150 0)"><rect class="leg l2" x="-62" y="-70" width="14" height="72" rx="6" fill="#7a4a24" ${ol}/><rect class="leg" x="34" y="-70" width="14" height="72" rx="6" fill="#7a4a24" ${ol}/><ellipse cx="0" cy="-96" rx="80" ry="38" fill="#9a5f2e" ${ol}/><path d="M54 -110 Q80 -170 96 -190 L126 -178 Q110 -150 86 -96Z" fill="#9a5f2e" ${ol}/><ellipse cx="118" cy="-184" rx="30" ry="16" fill="#9a5f2e" ${ol} transform="rotate(24 118 -184)"/><circle cx="114" cy="-192" r="4" fill="${OL}"/><path d="M70 -160 Q80 -190 98 -198" stroke="#2b1a10" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M-78 -106 Q-110 -90 -104 -54" stroke="#2b1a10" stroke-width="12" fill="none" stroke-linecap="round"/><rect class="leg" x="-46" y="-70" width="14" height="72" rx="6" fill="#8a5a30" ${ol}/><rect class="leg l2" x="50" y="-70" width="14" height="72" rx="6" fill="#8a5a30" ${ol}/><path d="M-20 -130 L30 -130" stroke="#c8312b" stroke-width="10" stroke-linecap="round"/><path d="M90 -150 L-90 -80" stroke="#e9a826" stroke-width="5"/></g>`;
const chariotG=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${horse}<g transform="translate(-60 0)"><path d="M-70 -40 L60 -40 L76 -120 Q0 -140 -64 -120Z" fill="#e9a826" ${ol}/><rect x="-74" y="-90" width="150" height="54" rx="8" fill="#e9a826" ${ol}/><path d="M-60 -62 H60" stroke="#c8312b" stroke-width="7"/><g transform="translate(0 -26)"><g class="whl"><circle r="40" fill="#8a5a35" ${ol}/>${[0,60,120].map(a=>`<path d="M0 -36 V36" stroke="${OL}" stroke-width="6" transform="rotate(${a})"/>`).join('')}<circle r="10" fill="#e9a826" ${sk(3)}/></g></g></g></g>`;
const army=(id,x,y,n=3,s=.7)=>`<g id="${id}" style="transition:transform 4s ease-in-out,opacity 1s;transform:translate(${x}px,${y}px)">${[...Array(n)].map((_,i)=>chariotG(-i*240,(i%2)*16,s)).join('')}</g>`;
const waves=(w,y)=>[0,1,2,3].map(i=>`<path d="M${30+i*(w/4)} ${y} q24 -10 48 0 t48 0" stroke="#fff" stroke-width="4" fill="none" opacity=".7"/>`).join('');
/* the sea: two halves that part into walls (and come back together) */
const sea=(parted)=>`<g id="seaL" style="transition:transform 3.2s cubic-bezier(.6,0,.3,1);transform:translateX(${parted?-330:0}px)"><path d="M-40 ${parted?250:500} H650 V760 H-40Z" fill="url(#seaW)" ${ol}/>${waves(640,parted?290:540)}</g>
 <g id="seaR" style="transition:transform 3.2s cubic-bezier(.6,0,.3,1);transform:translateX(${parted?330:0}px)"><path d="M630 ${parted?250:500} H1320 V760 H630Z" fill="url(#seaW)" ${ol}/>${waves(640,parted?290:540).replace(/M(\d+)/g,(m,a)=>'M'+(+a+640))}</g>`;
const pillar=(id,x,fire)=>`<g id="${id}" style="transition:transform 3s ease-in-out,opacity 1s;transform:translateX(${x}px)"><ellipse cx="0" cy="360" rx="150" ry="360" fill="url(#pillarL)"/>
 <path d="M-60 720 Q-90 520 -50 360 Q-80 220 -40 40 Q0 -20 40 40 Q80 220 50 360 Q90 520 60 720Z" fill="${fire?'#ffb13b':'#f1ede4'}" opacity=".9" ${sk(3)}/>${fire?'':`${[120,260,420,560].map(y=>`<ellipse cx="${y%2?-20:20}" cy="${y}" rx="64" ry="40" fill="#fff" opacity=".85" ${sk(2)}/>`).join('')}`}</g>`;
const voice=(id)=>`<g id="${id}" style="opacity:0;transition:opacity 1.4s"><ellipse cx="640" cy="160" rx="560" ry="300" fill="url(#pillarL)"/>${[...Array(9)].map((_,i)=>`<path d="M640 -40 L${360+i*70} 760" stroke="#fff1b8" stroke-width="10" opacity=".16"/>`).join('')}</g>`;
const timbrel=(id,x,y)=>`<g id="${id}"><g transform="translate(${x} ${y})"><circle r="30" fill="#e9d9b0" ${ol}/><circle r="22" fill="#f4efe2" ${sk(2)}/>${[0,72,144,216,288].map(a=>`<circle cx="0" cy="-30" r="6" fill="#e9a826" ${sk(2)} transform="rotate(${a})"/>`).join('')}</g></g>`;
const people=['i1','i2','i3','i4'];

S({id:'pharaoh',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#lampG)"/>${column(80,600,430)}${column(1200,600,430)}
 <path d="M-40 600 H1320 V760 H-40Z" fill="#c9a46e" ${sk(4)}/>${chariotG(900,640,.95)}
 ${put([['pharaoh',{x:520,y:660,s:1.16,f:1}]])}`,
 run:async()=>{
  expr('pharaoh','angry');
  await narr('When the king of Egypt was told that the people had left, Pharaoh and his officials changed their minds about them.','',5400);
  await say('pharaoh','What have we done? We have let the Israelites go, and now they will not work for us!',{name:'Pharaoh and his servants'});
  walkTo('pharaoh',820,660,1800);
  await narr('So Pharaoh got his chariot ready and took his army with him: six hundred of his best chariots, and all the other chariots of Egypt.','',5600,760);
 }});

S({id:'camp',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyE)"/>${sun(1080,170)}${cloud(220,.7,-20)}
 ${sea(0)}<path d="M-40 500 Q300 470 620 500 V760 H-40Z" fill="#d9b77a" ${sk(4)}/>${tent(120,520,.6)}${tent(300,512,.55)}
 ${army('arm',-200,520,3,.55)}
 ${put([['moses',{x:560,y:600,s:.95,f:-1}],['aaron',{x:450,y:604,s:.92,f:-1}],['i1',{x:300,y:620,s:.92,f:-1}],['i2',{x:200,y:624,s:.9,f:-1}],['i3',{x:120,y:628,s:.62,f:-1}],['i4',{x:40,y:620,s:.9,f:-1}]])}`,
 run:async()=>{
  $('arm').style.transform='translate(20px,520px)';
  await narr('The Egyptians chased after them with all Pharaoh’s horses, chariots, horsemen and soldiers, and caught up with them camping by the sea.','',6000);
  people.forEach(id=>{flip(id,-1);expr(id,'surprised')});
  await narr('As Pharaoh came near, the Israelites looked up and saw the Egyptians marching after them, and they were terrified.','',6000);
  people.forEach(id=>expr(id,'sad'));
  await say('i1','Did you bring us out here to die in the wilderness? Why did you do this to us and bring us out of Egypt?',{name:'The people, to Moses'});
  flip('moses',-1);pose('moses','point');
  await say('moses','Don’t be afraid! Stand still and watch how the LORD will save you today.',{});
  await say('moses','The LORD will fight for you. You just need to be still.',{});
  pose('moses','stand');
  await ask({tag:'Bible question',q:'What did Moses tell the frightened people?',o:['“Run back to Egypt.”','“Fear ye not, stand still, and see the salvation of the LORD.”','“Hide in the tents.”'],a:1,
   yes:'Right! “Fear ye not, stand still, and see the salvation of the LORD, which he will shew to you to day.”',ref:'Exodus 14:13'});
 }});

S({id:'cloud',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyM)"/>${star(160,90,10)}${star(1080,110,9)}
 ${sea(0)}<path d="M-40 500 Q300 470 620 500 V760 H-40Z" fill="#b89a6a" ${sk(4)}/>${army('arm2',20,520,3,.55)}${pillar('pil',900,0)}${voice('vc')}
 ${put([['moses',{x:560,y:600,s:.95,f:1}],['i1',{x:760,y:620,s:.92,f:1}],['i2',{x:860,y:624,s:.9,f:1}],['i3',{x:940,y:628,s:.62,f:1}]])}`,
 run:async()=>{
  $('vc').style.opacity=1;pose('moses','pray');
  await narr('Then the LORD said to Moses, “Why are you crying out to Me? Tell the people of Israel to move forward.”','',5600);
  $('vc').style.opacity=0;pose('moses','stand');
  $('pil').style.transform='translateX(360px)';
  await narr('The pillar of cloud moved from in front of them and stood behind them, between the camp of Egypt and the camp of Israel.','',6600);
  await narr('It was a dark cloud to the Egyptians, but it gave light to Israel all night, so neither side came near the other.','',5600);
  await ask({tag:'Bible question',q:'Where did the pillar of the cloud go that night?',o:['Back to Egypt','Behind Israel, between them and the Egyptians','Up into the sky and away'],a:1,
   yes:'Right! “…the pillar of the cloud went from before their face, and stood behind them: And it came between the camp of the Egyptians and the camp of Israel.”',ref:'Exodus 14:19–20'});
 }});

S({id:'divide',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyM)"/>${star(200,90,10)}${star(1040,120,9)}
 <path d="M-40 500 H1320 V760 H-40Z" fill="#c9a46e" ${sk(4)}/>${sea(0)}
 <g id="wind" style="opacity:0;transition:opacity 1s">${[0,1,2,3,4].map(i=>`<path d="M${1300} ${140+i*60} q-200 -30 -420 0 t-420 0" stroke="#fff" stroke-width="5" fill="none" opacity=".45" stroke-linecap="round"/>`).join('')}</g>
 ${put([['moses',{x:640,y:500,s:.9,f:1}]])}`,
 run:async()=>{
  await tapGame({ids:['mv-moses'],hint:'Tap Moses to stretch out his hand over the sea.',fx:640,
   onTap:()=>{pose('moses','reach');$('wind').style.opacity=1}});
  $('seaL').style.transform='translateX(-330px)';$('seaR').style.transform='translateX(330px)';
  await narr('Moses stretched out his hand over the sea. All that night the LORD pushed the sea back with a strong east wind and turned it into dry land. The waters were split apart!','',7000);
  pose('moses','stand');
  await ask({tag:'Bible question',q:'What did the LORD use to make the sea go back?',o:['A strong east wind all that night','A great fire','A mighty earthquake'],a:0,
   yes:'Right! “…the LORD caused the sea to go back by a strong east wind all that night, and made the sea dry land.”',ref:'Exodus 14:21'});
 }});

S({id:'cross',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${sun(1100,110)}
 <path d="M-40 500 H1320 V760 H-40Z" fill="#c9a46e" ${sk(4)}/>${sea(1)}
 ${[['g1',420,560],['g2',560,590],['g3',720,560],['g4',860,590]].map(([id,x,y])=>`<g id="${id}"><circle cx="${x}" cy="${y}" r="30" fill="#fff" opacity=".25" ${sk(2)}/><path d="M${x-12} ${y} l12 -14 l12 14" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/></g>`).join('')}
 ${put([['moses',{x:640,y:640,s:.95,f:1}],['i1',{x:-120,y:660,s:.92,f:1}],['i2',{x:-240,y:664,s:.9,f:1}],['i3',{x:-330,y:666,s:.62,f:1}],['i4',{x:-430,y:660,s:.9,f:1}]])}`,
 run:async()=>{
  await narr('The Israelites walked through the middle of the sea on dry ground, with a wall of water on their right and on their left.','',6400);
  await tapGame({ids:['g1','g2','g3','g4'],hint:'Lead the people through on dry ground: tap each step.',fx:640,
   onTap:(el,n)=>{people.forEach((id,i)=>walkTo(id,[0,420,560,720,860][n]-i*90,660,900));el.style.opacity=.2}});
  people.forEach(id=>expr(id,'happy'));
  await ask({tag:'Bible question',q:'How did Israel go through the sea?',o:['In boats Moses built','Upon the dry ground, with the waters a wall on each side','By swimming across'],a:1,
   yes:'Right! “…the children of Israel went into the midst of the sea upon the dry ground: and the waters were a wall unto them on their right hand, and on their left.”',ref:'Exodus 14:22'});
  people.forEach((id,i)=>walkTo(id,1500+i*100,660,3600));walkTo('moses',1400,640,3600);await wait(2400,true);
 }});

S({id:'morning',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyE)"/>${sun(160,180)}${cloud(1000,.7,-20)}
 <path d="M-40 500 H1320 V760 H-40Z" fill="#c9a46e" ${sk(4)}/>${army('arm3',360,600,2,.5)}${sea(1)}
 <path d="M980 520 Q1160 500 1320 520 V760 H980Z" fill="#d9b77a" ${sk(4)}/>
 ${put([['moses',{x:1120,y:640,s:.95,f:-1}],['i1',{x:1220,y:660,s:.9,f:-1}]])}`,
 run:async()=>{
  pose('moses','reach');
  $('seaL').style.transform='translateX(0px)';$('seaR').style.transform='translateX(0px)';setTimeout(()=>$('arm3').style.opacity=0,2400);
  await narr('When the Egyptians followed them in, Moses stretched out his hand over the sea again, and at daybreak the sea went back to its place.','',5600,900);
  pose('moses','stand');
  await narr('The water came back and covered the chariots, the horsemen and all Pharaoh’s army that had followed them into the sea.','',5800,900);
  await narr('That day the LORD saved Israel from the Egyptians.','',4600,900);
  await narr('When Israel saw the great power the LORD used against the Egyptians, the people feared the LORD and trusted in Him and in His servant Moses.','',6200,900);
 }});

S({id:'song',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${sun(1100,110)}${cloud(220,.7,-20)}
 ${sea(0)}<path d="M-40 520 Q640 490 1320 520 V760 H-40Z" fill="#d9b77a" ${sk(4)}/>${timbrel('tb',600,450)}
 ${put([['miriam',{x:640,y:660,s:1.0,f:1}],['moses',{x:900,y:660,s:1.04,f:-1}],['aaron',{x:1020,y:664,s:1.0,f:-1}],['i2',{x:420,y:664,s:.98,f:1}],['i1',{x:300,y:660,s:.98,f:1}],['i3',{x:200,y:668,s:.66,f:1}]])}
 <g id="praise" class="beam"><rect width="1280" height="720" fill="#ffe08a" opacity=".16"/>${[[500,300],[640,240],[780,310]].map(([x,y])=>glint(x,y)).join('')}</g>`,
 run:async()=>{
  $('praise').classList.add('on');['moses','aaron','i1','i2','i3'].forEach(id=>{pose(id,'joy');expr(id,'happy')});
  await say('moses','I will sing to the LORD, for He has won a glorious victory! He has thrown the horse and its rider into the sea.',{name:'Moses and the children of Israel sang'});
  await say('moses','The LORD is my strength and my song, and He has become my salvation.',{name:'Moses and the children of Israel sang'});
  await narr('Miriam the prophetess, Aaron’s sister, took a tambourine in her hand, and all the women followed her with tambourines and dancing.','',6000);
  pose('miriam','joy');expr('miriam','happy');
  await say('miriam','Sing to the LORD, for He has won a glorious victory!',{});
  await ask({tag:'Bible question',q:'What did Miriam take in her hand?',o:['A harp','A timbrel','A sword'],a:1,
   yes:'Right! “And Miriam the prophetess, the sister of Aaron, took a timbrel in her hand…”',ref:'Exodus 15:20'});
 }});
//@@moments
