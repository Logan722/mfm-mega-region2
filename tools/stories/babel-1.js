//@@meta
{"ch":"babel-1","name":"The Tower of Babel","num":1,"ctitle":"A Name for Themselves","ref":"Genesis 11","verses":"Genesis 11:1–9","plain":true,"min":6,"event":1,"desc":"Play the Tower of Babel from Genesis 11 as an animated storybook: the whole earth speaks one language, the people build a city and a tower to make themselves a name, the LORD confounds their language, and they are scattered over all the earth. Answer as the story unfolds and lift your branch on the Play &amp; Grow leaderboard.","seo":"The Tower of Babel: Animated Bible Story for Kids (Genesis 11)"}
//@@look
const COAT=['#c8312b','#e9a826','#2f6fd0','#2e9b57','#7a3fa0','#e8662a'];
const LOOK={
 m1:{name:'A builder',skin:'#a8714a',robe:'#c46a2b',sash:'#3b2a1a',wrap:'#efe3c8',band:'#8a3b2a',beard:'long',bc:'#3a2616',cls:'b1'},
 m2:{name:'A builder',skin:'#8f603f',robe:'#2f6f8f',sash:'#e9d9b0',wrap:'#d2c19a',band:'#2a1d12',beard:'short',bc:'#1d130c',cls:'b2'},
 w1:{name:'A woman of Shinar',lash:1,skin:'#b98a5f',robe:'#7a3f6a',sash:'#e9a826',wrap:'#f0e2c0',band:'#c9952c',cls:'b3'},
 m3:{name:'A builder',skin:'#b07a52',robe:'#8a6a3e',sash:'#c8312b',turban:'#e2d6b8',beard:'short',bc:'#2a1a10',cls:'b4'}
};
const DEFS_X=`<radialGradient id="godL" cx=".5" cy=".3" r=".6"><stop offset="0" stop-color="#fff6d0" stop-opacity=".95"/><stop offset=".5" stop-color="#ffe08a" stop-opacity=".45"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient>`;
const END={num:1,verse:'“So the LORD scattered them abroad from thence upon the face of all the earth: and they left off to build the city.”',cite:'GENESIS 11:8 · KJV',
 q:'whose name are you building?',a:['Sometimes I build my own name','I want to lift up God’s name'],
 r:['The people of Shinar wanted a great name without God, and their work stopped. Give your plans to the LORD today. What He builds will stand.','That is a safe place to build. Put God first in your home, your work and your school, and let people see Him in what you do.'],
 pray:'Father, forgive me for every tower I have built without You. I lay down my pride. Let my work, my words and my family lift up Your name and not my own. Lead me in Your plan, in the name of Jesus.',
 next:null,more:'More Great Events are coming. New Bible Stories come every Monday.',done:'Story complete',again:'Play it again'};
//@@scenes
/* Babel props */
const TX=(x,k=.7,fx=640)=>portrait()?Math.round(fx+(x-fx)*k):x;
const voice=(id)=>`<g id="${id}" style="opacity:0;transition:opacity 1.4s"><ellipse cx="640" cy="200" rx="560" ry="330" fill="url(#godL)"/>${[...Array(9)].map((_,i)=>`<path d="M640 -40 L${360+i*70} 760" stroke="#fff1b8" stroke-width="10" opacity=".18"/>`).join('')}</g>`;
const fade=(id,g,ms=900)=>`<g id="${id}" style="opacity:0;transition:opacity ${ms}ms">${g}</g>`;
const on=(id,v=1)=>{$(id).style.opacity=v};
const hide=(...ids)=>ids.forEach(id=>{const e=$(id),t=e.style.transition;e.style.transition='none';e.style.opacity=0;void e.getBoundingClientRect();e.style.transition=t});
const BR=['#c2703d','#b5653a','#cf8450'];
const tier=(x,y,w,h,i)=>`<g><rect x="${x-w/2}" y="${y-h}" width="${w}" height="${h}" fill="${BR[i%3]}" ${ol}/>${[1,2].map(r=>`<path d="M${x-w/2} ${y-h+r*h/3} H${x+w/2}" stroke="#8a4a24" stroke-width="3"/>`).join('')}${[...Array(Math.max(1,Math.round(w/90)))].map((_,k,a)=>`<path d="M${x-w/2+(k+.5)*w/a.length-13} ${y} v-${h*.42} a13 13 0 0 1 26 0 v${h*.42}Z" fill="#5a3018" ${sk(2.6)}/>`).join('')}</g>`;
const TIERS=[[470,86],[380,80],[296,74],[218,68],[146,60]];
const tower=(id,x,y,n,s=1)=>{let yy=y,o='';for(let i=0;i<n;i++){const [w,h]=TIERS[i];o+=`<g id="${id}${i}" style="transition:opacity .7s">${tier(x,yy,w*s,h*s,i)}</g>`;yy-=h*s}return o};
const brick=(id,x,y)=>`<g id="${id}" style="transition:transform .7s,opacity .4s"><g transform="translate(${x} ${y})"><path d="M-46 -34 H34 L50 -48 H-30Z" fill="#e2a070" ${ol}/><path d="M34 -34 L50 -48 V-14 L34 0Z" fill="#9a5228" ${ol}/><rect x="-46" y="-34" width="80" height="34" fill="#c2703d" ${ol}/></g></g>`;
const kiln=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-110 0 V-90 Q-100 -170 0 -176 Q100 -170 110 -90 V0Z" fill="#b08a62" ${ol}/><path d="M-46 0 V-54 Q-40 -92 0 -94 Q40 -92 46 -54 V0Z" fill="#3a1f12" ${ol}/><g class="fl"><path d="M-32 0 Q-42 -46 -12 -74 Q-8 -46 4 -60 Q26 -66 32 0Z" fill="#ff8a2a" ${sk(3)}/><path d="M-14 0 Q-18 -28 0 -42 Q16 -26 14 0Z" fill="#ffd23f"/></g></g>`;
const smallHouse=(x,y,s=1,c='#d9b98a')=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-70" y="-96" width="140" height="96" fill="${c}" ${ol}/><rect x="-78" y="-108" width="156" height="18" rx="4" fill="${shade(c,-30)}" ${ol}/><rect x="-16" y="-54" width="32" height="54" rx="14" fill="#5a3d22" ${sk(3)}/></g>`;
const plain=(c='#e6c98a')=>`<path d="M-40 520 Q320 500 640 512 T1320 508" fill="none" stroke="${OL}" stroke-width="4"/><path d="M-40 520 Q320 500 640 512 T1320 508 V760 H-40Z" fill="${c}"/><path d="M-40 600 Q300 580 640 596 T1320 590" stroke="${shade(c,-22)}" stroke-width="6" fill="none"/>`;
const arrow=(id,x,y,r)=>`<g id="${id}" style="transition:opacity .4s"><circle cx="${x}" cy="${y}" r="48" fill="#fff" ${sk(3.4)}/><path d="M-22 0 H20 M4 -17 L22 0 L4 17" transform="translate(${x} ${y}) rotate(${r})" stroke="#142240" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const ALL=['m1','m2','w1','m3'];

S({id:'plain',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${sun(1060,120)}${cloud(240,.7,-20)}${plain()}${palm(130,600,1)}${palm(1170,596,.9)}${tent(TX(250,.5),560,.6)}${tent(TX(1030,.5),556,.55)}
 ${put([['m1',{x:TX(340)-900,y:664,s:1.04,f:1}],['m2',{x:TX(500)-900,y:668,s:1.0,f:1}],['w1',{x:TX(760)-900,y:664,s:1.0,f:1}],['m3',{x:TX(920)-900,y:668,s:1.0,f:1}]])}`,
 run:async()=>{
  [['m1',340,664],['m2',500,668],['w1',760,664],['m3',920,668]].forEach(([p,x,y])=>walkTo(p,TX(x),y,4600));
  await narr('After the flood, the whole earth had one language. Everyone used the same words.','',5200);
  flip('w1',-1);flip('m3',-1);
  ALL.forEach(p=>expr(p,'happy'));
  await narr('As they travelled from the east, they found a plain, and they settled there.','',4800);
  await ask({tag:'Bible question',q:'Where did the people find a plain to live in?',o:['In the land of Egypt','In the land of Shinar','In the land of Canaan'],a:1,
   yes:'Right! “…they found a plain in the land of Shinar; and they dwelt there.”',ref:'Genesis 11:2'});
 }});

S({id:'bricks',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${sun(180,110)}${cloud(900,.6,-20)}${plain()}${kiln(640,560,1.15)}
 ${brick('k1',TX(400),300)}${brick('k2',TX(560),240)}${brick('k3',TX(720),240)}${brick('k4',TX(880),300)}
 ${put([['m1',{x:TX(400),y:664,s:1.04,f:1}],['m2',{x:TX(880),y:666,s:1.02,f:-1}]])}`,
 run:async()=>{
  hide('k1','k2','k3','k4');
  await say('m1','Come, let us make bricks, and burn them well in the fire!',{});
  ['k1','k2','k3','k4'].forEach(k=>on(k));
  await tapGame({ids:['k1','k2','k3','k4'],hint:'Tap each brick to put it into the fire.',fx:640,
   onTap:(el)=>{const x={k1:400,k2:560,k3:720,k4:880}[el.id];el.style.transform=`translate(${640-TX(x)}px,240px)`;el.style.opacity=0;burstAt(640,500)}});
  await narr('They used brick for stone, and they used slime to hold the bricks together.','',4800);
  await ask({tag:'Bible question',q:'What did the people have for stone?',o:['Brick','Wood','Gold'],a:0,
   yes:'Right! “And they had brick for stone, and slime had they for morter.”',ref:'Genesis 11:3'});
 }});

S({id:'tower',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${sun(1090,110)}${cloud(120,.7,-20)}${plain()}${smallHouse(TX(210,.5),580,.8)}${smallHouse(TX(1070,.5),576,.8,'#cfa878')}${tower('t',640,580,5,portrait()?.86:1)}
 ${put([['m2',{x:TX(330),y:672,s:.96,f:1}],['m1',{x:portrait()?760:960,y:672,s:1.0,f:-1}],['w1',{x:portrait()?920:1140,y:676,s:.92,f:-1}]])}`,
 run:async()=>{
  hide('t1','t2','t3','t4');
  pose('m1','point');
  await say('m1','Come, let us build a city, and a tower whose top may reach to heaven!',{});
  for(let i=1;i<5;i++)setTimeout(()=>{if($('t'+i))on('t'+i)},i*900);
  await narr('Up and up went the tower. But the people did not ask God, and they did not build it for God.','',5800);
  pose('m1','joy');
  await say('m1','Let us make a name for ourselves, so that we will not be scattered over the whole earth!',{});
  await ask({tag:'Bible question',q:'Why did the people want to build the city and the tower?',o:['To make them a name','To keep the sheep safe','To thank God for the harvest'],a:0,
   yes:'Right! “…and let us make us a name, lest we be scattered abroad upon the face of the whole earth.”',ref:'Genesis 11:4'});
 }});

S({id:'confound',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyE)"/>${cloud(120,.7,-20)}${plain('#dcb878')}${tower('t',640,570,5,portrait()?.8:.94)}${voice('vc')}
 ${put([['m1',{x:TX(330),y:668,s:1.04,f:1}],['m2',{x:TX(500),y:674,s:1.02,f:-1}],['w1',{x:TX(790),y:674,s:1.0,f:1}],['m3',{x:TX(950),y:668,s:1.02,f:-1}]])}`,
 run:async()=>{
  on('vc');
  await narr('The LORD came down to see the city and the tower. He saw that the people were one, with one language, and that nothing would hold them back.','',7200);
  await narr('So the LORD mixed up their language, so that they could not understand one another’s speech.','',5400);
  on('vc',0);
  await say('m1','● ▲ ■ ▲ !',{});
  expr('m2','surprised');
  await say('m2','▲ ● ■ ▲ ?',{});
  expr('w1','surprised');
  await say('w1','◆ ◆ ★ ● !',{});
  ALL.forEach(p=>expr(p,'surprised'));
  await say('m3','■ ★ ▲ ■ ?',{});
  await ask({tag:'Bible question',q:'What did the LORD do so that they could not understand one another?',o:['He sent a flood','He confounded their language','He closed their ears'],a:1,
   yes:'Right! “Go to, let us go down, and there confound their language, that they may not understand one another’s speech.”',ref:'Genesis 11:7'});
 }});

S({id:'scatter',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${sun(180,120)}${cloud(900,.7,-20)}${plain()}${tower('t',640,560,3,portrait()?.66:.8)}
 ${arrow('a1',TX(380),250,180)}${arrow('a2',640,190,-90)}${arrow('a3',TX(900),250,0)}
 ${put([['m1',{x:TX(400),y:666,s:1.04,f:-1}],['w1',{x:640,y:650,s:1.0,f:1}],['m3',{x:TX(880),y:666,s:1.02,f:1}]])}`,
 run:async()=>{
  hide('a1','a2','a3');
  await narr('The people could not work together any more. They stopped building the city.','',4800);
  ['a1','a2','a3'].forEach(k=>on(k));
  await tapGame({ids:['a1','a2','a3'],hint:'The LORD scattered them over all the earth. Tap each arrow to see them go.',fx:640,
   onTap:(el)=>{el.style.opacity=0;if(el.id==='a1')walkTo('m1',-200,666,2600);if(el.id==='a3')walkTo('m3',1480,666,2600);
    if(el.id==='a2'){const m=$('mv-w1');m.style.transition='transform 2.6s linear,opacity 2.6s';m.style.transform=`translate(${TX(760)}px,520px) scale(.35)`;m.style.opacity=0}},after:2600});
  await narr('From there the LORD scattered them over the face of all the earth. The city was left behind.','',5200);
  await ask({tag:'Bible question',q:'What was the name of the city called?',o:['Babel','Jericho','Nineveh'],a:0,
   yes:'Right! “Therefore is the name of it called Babel; because the LORD did there confound the language of all the earth…”',ref:'Genesis 11:9'});
  await narr('They had wanted to make a great name for themselves. But only the name of the LORD is great for ever.','',5600);
 }});
//@@moments
