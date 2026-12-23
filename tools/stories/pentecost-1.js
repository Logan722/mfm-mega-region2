//@@meta
{"ch":"pentecost-1","name":"Pentecost","num":1,"ctitle":"Tongues of Fire","ref":"Acts 2","verses":"Acts 1:13–15 and 2:1–47","plain":true,"min":8,"desc":"Play the day of Pentecost from Acts 2 as an animated storybook: the disciples pray with one accord, a sound like a rushing mighty wind fills the house, tongues like as of fire sit upon each of them, Peter preaches, and about three thousand souls are added in one day. Answer as the story unfolds and lift your branch on the Play &amp; Grow leaderboard.","seo":"Pentecost, Tongues of Fire: Animated Bible Story (Acts 2)"}
//@@look
const COAT=['#c8312b','#e9a826','#2f6fd0','#2e9b57','#7a3fa0','#e8662a'];
const LOOK={
 peter:{name:'Peter',skin:'#a8714a',robe:'#2f4f6f',sash:'#e9d9b0',hair:'#3a2a1c',beard:'short',bc:'#3a2a1c',cls:'b1'},
 john:{name:'John',skin:'#b98a5f',robe:'#8a3b2a',sash:'#e9d9b0',hair:'#2a1a10',cls:'b2'},
 james:{name:'James',skin:'#9c6a47',robe:'#3e6b46',sash:'#e9d9b0',hair:'#20150d',beard:'short',bc:'#20150d',cls:'b3'},
 mary:{name:'One of the women',lash:1,skin:'#b98a5f',robe:'#2f6f8f',sash:'#e9d9b0',wrap:'#f4efe2',band:'#2f6f8f',cls:'b4'},
 c1:{name:'A man from Parthia',skin:'#9a6844',robe:'#7a3fa0',sash:'#e9a826',turban:'#e9d9b0',beard:'long',bc:'#1d130c',cls:'b3'},
 c2:{name:'A man from Egypt',skin:'#8f603f',robe:'#f4efe6',sash:'#2f6fd0',wrap:'#e9a826',band:'#2f6fd0',beard:'short',bc:'#1d130c',cls:'b2'},
 c3:{name:'A visitor from Rome',skin:'#c69a72',robe:'#c8312b',sash:'#f4efe6',hair:'#3a2a1c',cls:'b4'},
 c4:{name:'A man from Arabia',skin:'#a26f4b',robe:'#c46a2b',sash:'#3b2a1a',wrap:'#efe3c8',band:'#3b2a1a',beard:'short',bc:'#20150d',cls:'b1'}
};
const DEFS_X=`<radialGradient id="godL" cx=".5" cy=".3" r=".6"><stop offset="0" stop-color="#fff6d0" stop-opacity=".95"/><stop offset=".5" stop-color="#ffe08a" stop-opacity=".45"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient>
<linearGradient id="roomU" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9d6b4"/><stop offset="1" stop-color="#d6bb8c"/></linearGradient>`;
const END={num:1,verse:'“For the promise is unto you, and to your children, and to all that are afar off, even as many as the Lord our God shall call.”',cite:'ACTS 2:39 · KJV',
 q:'do you want the fire and power of the Holy Ghost in your life?',a:['Yes, I want to be filled','I want to understand more first'],
 r:['The promise is unto you. The disciples waited in prayer with one accord, and God sent the fire. Ask Him today, and keep praying. He gives the Holy Ghost to those who ask.','Do what the crowd did: listen to the word. Peter told them to repent and call on the name of the Lord. Read Acts 2 for yourself, and ask God to open your heart.'],
 pray:'Father, thank You for the promise of the Holy Ghost. Let Your fire fall on me as it fell on the day of Pentecost. Fill me, give me boldness like Peter, and use me to bring many to Jesus, in the name of Jesus.',
 next:null,more:'More Great Events are coming. New Bible Stories come every Monday.',done:'Story complete',again:'Play it again'};
//@@scenes
/* Pentecost props */
const TX=(x,k=.7,fx=640)=>portrait()?Math.round(fx+(x-fx)*k):x;
const voice=(id)=>`<g id="${id}" style="opacity:0;transition:opacity 1.4s"><ellipse cx="640" cy="200" rx="560" ry="330" fill="url(#godL)"/>${[...Array(9)].map((_,i)=>`<path d="M640 -40 L${360+i*70} 760" stroke="#fff1b8" stroke-width="10" opacity=".18"/>`).join('')}</g>`;
const house=(x,y,s=1,c='#d9c49a')=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-150" y="-220" width="300" height="220" fill="${c}" ${ol}/><rect x="-166" y="-240" width="332" height="28" rx="5" fill="${shade(c,-30)}" ${ol}/><rect x="-34" y="-110" width="68" height="110" rx="30" fill="#5a3d22" ${ol}/><rect x="60" y="-170" width="44" height="40" rx="5" fill="#3b2a1a" ${sk(3)}/><rect x="-104" y="-170" width="44" height="40" rx="5" fill="#3b2a1a" ${sk(3)}/></g>`;
const flame=(x,y,s=1,c='#ff8a2a',line=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><g class="fl"><path d="M-34 0 Q-46 -50 -14 -86 Q-10 -54 4 -70 Q14 -110 30 -78 Q50 -40 34 0Z" fill="${c}" ${line?sk(3.5):''}/><path d="M-16 0 Q-22 -30 -4 -50 Q0 -30 8 -40 Q24 -20 16 0Z" fill="#ffd23f"/></g></g>`;
const upper=`<rect width="1280" height="720" fill="url(#roomU)"/><rect x="-40" y="640" width="1360" height="120" fill="#b8925e" ${sk(4)}/>${[200,1000].map(x=>`<g transform="translate(${x} 300)"><rect x="-70" y="-110" width="140" height="200" rx="60" fill="#8fd0f5" ${ol}/><path d="M0 -110 V90 M-70 0 H70" stroke="${OL}" stroke-width="6"/></g>`).join('')}`;
const wind=(id)=>`<g id="${id}" style="opacity:0;transition:opacity .8s">${[[160,250],[420,330],[700,230],[960,320],[300,450],[820,470]].map(([x,y],i)=>`<path class="tw" style="animation-delay:${-i*.4}s" d="M${x} ${y} q70 -40 140 0 t140 0" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".85"/>`).join('')}</g>`;
const tongue=(id,x,y)=>`<g id="${id}" style="opacity:0;transition:opacity .6s">${flame(x,y,.62,'#ff8a2a')}</g>`;
const tapRing=(id,x,y)=>`<g id="${id}" style="transition:opacity .3s"><circle cx="${x}" cy="${y}" r="46" fill="#fff" opacity=".78" ${sk(3)}/><path d="M${x-14} ${y-2} L${x} ${y+16} L${x+14} ${y-2} M${x} ${y+16} V${y-22}" fill="none" stroke="#142240" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const street=`<rect width="1280" height="720" fill="url(#skyD)"/>${sun(170,120)}${cloud(1000,.7,-20)}${hills(DAY,650)}${house(170,640,1.0,'#d9c49a')}${house(1110,640,1.0,'#cdb589')}${road(640,'#d9b77a')}`;
const water=(id)=>`<g id="${id}" style="opacity:0;transition:opacity 1s"><path d="M-40 720 L-40 640 Q160 610 320 640 T640 640 T960 640 T1320 640 L1320 720Z" fill="#5fb6e6" ${ol}/><path d="M80 676 q40 -16 80 0 M520 684 q40 -16 80 0 M980 676 q40 -16 80 0" stroke="#fff" stroke-width="5" fill="none" opacity=".8"/></g>`;
const heads=[['peter',470],['john',600],['mary',730],['james',860]];

S({id:'accord',focus:640,draw:()=>`${upper}${lamp(640,470,1.2)}${wind('wd')}
 ${put(heads.map(([id,x])=>[id,{x:TX(x),y:664,s:id==='mary'?.96:1.0,f:id==='peter'||id==='john'?1:-1,pose:'pray'}]))}`,
 run:async()=>{
  await narr('After Jesus was taken up into heaven, His disciples went up into an upper room in Jerusalem. They all continued with one accord in prayer and supplication, with the women. There were about a hundred and twenty of them.','',9000);
  await narr('And when the day of Pentecost was fully come, they were all with one accord in one place.','',5600);
  $('wd').style.opacity=1;heads.forEach(([id])=>{expr(id,'surprised');pose(id,'stand')});
  await narr('Suddenly there came a sound from heaven as of a rushing mighty wind, and it filled all the house where they were sitting.','',6600);
  await ask({tag:'Bible question',q:'What was the sound from heaven like?',o:['A rushing mighty wind','A trumpet','Many waters'],a:0,
   yes:'Right! “And suddenly there came a sound from heaven as of a rushing mighty wind, and it filled all the house where they were sitting.”',ref:'Acts 2:2'});
 }});

S({id:'fire',focus:640,draw:()=>`${upper}${voice('vc')}
 ${heads.map(([id,x],i)=>tongue('f'+(i+1),TX(x),id==='mary'?338:326)).join('')}
 ${heads.map(([id,x],i)=>tapRing('t'+(i+1),TX(x),230)).join('')}
 ${put(heads.map(([id,x])=>[id,{x:TX(x),y:664,s:id==='mary'?.96:1.0,f:id==='peter'||id==='john'?1:-1,expr:'surprised'}]))}`,
 run:async()=>{
  ['t1','t2','t3','t4'].forEach(t=>$(t).style.opacity=0);
  $('vc').style.opacity=1;
  await narr('And there appeared to them cloven tongues like as of fire.','',4600);
  ['t1','t2','t3','t4'].forEach(t=>$(t).style.opacity=1);
  await tapGame({ids:['t1','t2','t3','t4'],hint:'The fire sat upon each of them. Tap each one.',fx:640,
   onTap:(el)=>{el.style.opacity=0;const i=el.id.slice(1);$('f'+i).style.opacity=1;const id=heads[i-1][0];expr(id,'happy');pose(id,'joy')}});
  await ask({tag:'Bible question',q:'What appeared and sat upon each of them?',o:['Doves of silver','Cloven tongues like as of fire','Crowns of gold'],a:1,
   yes:'Right! “And there appeared unto them cloven tongues like as of fire, and it sat upon each of them.”',ref:'Acts 2:3'});
  await narr('And they were all filled with the Holy Ghost, and began to speak with other tongues, as the Spirit gave them utterance.','',6600);
  $('vc').style.opacity=0;heads.forEach(([id])=>pose(id,'stand'));
 }});

S({id:'crowd',focus:640,draw:()=>`${street}
 ${put([['peter',{x:TX(420),y:664,s:1.0,f:1,expr:'happy'}],['john',{x:TX(300),y:664,s:1.0,f:1,expr:'happy'}],['c1',{x:TX(700),y:664,s:1.02,f:-1}],['c2',{x:TX(840),y:664,s:1.0,f:-1}],['c3',{x:TX(980),y:664,s:1.0,f:-1}],['c4',{x:1500,y:664,s:1.0,f:-1}]])}`,
 run:async()=>{
  await narr('Now there were dwelling at Jerusalem Jews, devout men, out of every nation under heaven. When this was noised abroad, the multitude came together.','',7000);
  ['c1','c2','c3'].forEach(c=>expr(c,'surprised'));
  await say('c1','Are not all these who speak Galilaeans? How is it that we hear, every man in our own tongue in which we were born?',{name:'The multitude'});
  await say('c2','Parthians and Medes, dwellers in Egypt, strangers of Rome, Cretes and Arabians: we hear them speak in our tongues the wonderful works of God.',{name:'The multitude'});
  await ask({tag:'Bible question',q:'Why was the multitude confounded?',o:['The house was shaking','Every man heard them speak in his own language','The sun was turned into darkness'],a:1,
   yes:'Right! “…the multitude came together, and were confounded, because that every man heard them speak in his own language.”',ref:'Acts 2:6'});
  await say('c3','What does this mean?',{name:'The multitude, amazed and in doubt'});
  walkTo('c4',TX(1110),664,2400);
  await say('c4','These men are full of new wine.',{name:'Others, mocking'});
 }});

S({id:'peter',focus:640,draw:()=>`${street}${voice('vc')}
 <rect x="${TX(330)-70}" y="640" width="140" height="30" rx="6" fill="#cdb589" ${ol}/>
 ${put([['peter',{x:TX(330),y:644,s:1.06,f:1}],['john',{x:TX(170),y:664,s:1.0,f:1}],['james',{x:TX(50),y:664,s:1.0,f:1}],['c1',{x:TX(640),y:664,s:1.02,f:-1}],['c2',{x:TX(790),y:664,s:1.0,f:-1}],['c3',{x:TX(940),y:664,s:1.0,f:-1}],['c4',{x:TX(1090),y:664,s:1.0,f:-1}]])}`,
 run:async()=>{
  pose('peter','point');
  await narr('But Peter, standing up with the eleven, lifted up his voice.','',4400);
  await say('peter','You men of Judaea, and all you who dwell at Jerusalem, listen to my words. These are not drunken, as you suppose. It is but the third hour of the day.',{});
  pose('peter','joy');$('vc').style.opacity=1;
  await say('peter','This is what was spoken by the prophet Joel. It shall come to pass in the last days, says God, I will pour out of my Spirit upon all flesh.',{});
  await say('peter','Your sons and your daughters shall prophesy. And whoever shall call on the name of the Lord shall be saved.',{});
  $('vc').style.opacity=0;pose('peter','point');
  await ask({tag:'Bible question',q:'Which prophet did Peter say had spoken of this day?',o:['Joel','Jonah','Elijah'],a:0,
   yes:'Right! “But this is that which was spoken by the prophet Joel…”',ref:'Acts 2:16'});
  await say('peter','Jesus of Nazareth, a man approved of God among you by miracles and wonders and signs, you have taken and crucified. This Jesus God has raised up, and we all are witnesses.',{});
  await say('peter','Let all the house of Israel know for certain that God has made that same Jesus both Lord and Christ.',{});
  pose('peter','stand');['c1','c2','c3','c4'].forEach(c=>expr(c,'sad'));
  await narr('When they heard this, they were pricked in their heart.','',4200);
 }});

S({id:'added',focus:640,draw:()=>`${street}${water('wt')}
 ${tapRing('g1',TX(640),230)}${tapRing('g2',TX(790),230)}${tapRing('g3',TX(940),230)}
 ${put([['peter',{x:TX(330),y:664,s:1.06,f:1}],['john',{x:TX(170),y:664,s:1.0,f:1}],['c1',{x:TX(640),y:664,s:1.02,f:-1,expr:'sad'}],['c2',{x:TX(790),y:664,s:1.0,f:-1,expr:'sad'}],['c3',{x:TX(940),y:664,s:1.0,f:-1,expr:'sad'}]])}`,
 run:async()=>{
  ['g1','g2','g3'].forEach(t=>$(t).style.opacity=0);
  await say('c1','Men and brethren, what shall we do?',{name:'The multitude, to Peter and the apostles'});
  pose('peter','give');
  await say('peter','Repent, and be baptized every one of you in the name of Jesus Christ for the remission of sins, and you shall receive the gift of the Holy Ghost.',{});
  await say('peter','For the promise is to you, and to your children, and to all who are far off, as many as the Lord our God shall call.',{});
  pose('peter','stand');
  ['g1','g2','g3'].forEach(t=>$(t).style.opacity=1);
  await tapGame({ids:['g1','g2','g3'],hint:'They gladly received his word. Tap each one who believed.',fx:640,
   onTap:(el)=>{el.style.opacity=0;const id='c'+el.id.slice(1);expr(id,'happy');pose(id,'joy')}});
  $('wt').style.opacity=1;
  await narr('Then they that gladly received his word were baptized. And the same day there were added to them about three thousand souls.','',7000);
  await ask({tag:'Bible question',q:'About how many souls were added that same day?',o:['About three hundred','About three thousand','About thirty thousand'],a:1,
   yes:'Right! “Then they that gladly received his word were baptized: and the same day there were added unto them about three thousand souls.”',ref:'Acts 2:41'});
  ['c1','c2','c3'].forEach(c=>pose(c,'stand'));
  await narr('They continued steadfastly in the apostles’ doctrine and fellowship, in breaking of bread, and in prayers. And the Lord added to the church daily such as should be saved.','',8000);
  await narr('The fire that fell in one upper room has never gone out.','',4400);
 }});
//@@moments
