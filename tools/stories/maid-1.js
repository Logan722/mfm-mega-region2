//@@meta
{"ch":"maid-1","name":"The Little Maid","num":1,"ctitle":"The Little Maid","ref":"2 Kings 5:1–15","min":6,"desc":"Play the story of Naaman’s little maid from 2 Kings 5 as an animated storybook: a young girl taken from Israel tells her mistress about the prophet in Samaria, Naaman goes to Elisha, and after dipping seven times in Jordan he is made clean and knows there is no God in all the earth but in Israel. Answer as the story unfolds and lift your branch on the Play &amp; Grow leaderboard."}
//@@look
const COAT=['#c8312b','#e9a826','#2f6fd0','#2e9b57','#7a3fa0','#e8662a'];
const LOOK={
 maid:{name:'The little maid',lash:1,child:1.24,skin:'#b98a5f',robe:'#d9c9a3',sash:'#2f6fd0',wrap:'#f4efe2',band:'#2f6fd0',cls:'b2'},
 wife:{name:'Naaman’s wife',lash:1,skin:'#a87550',robe:'#7a1f2a',sash:'#e9a826',wrap:'#5a1f6a',band:'#e9a826',cls:'b3'},
 naaman:{name:'Naaman',skin:'#a87550',robe:'#2f4f6f',sash:'#e9a826',turban:'#c8312b',beard:'short',bc:'#1d130c',cls:'b1'},
 servant:{name:'Naaman’s servant',skin:'#9a6844',robe:'#8a6a3e',sash:'#3b2a1a',wrap:'#d2c19a',band:'#2a1d12',beard:'short',bc:'#20150d',cls:'b2'},
 messenger:{name:'Elisha’s messenger',skin:'#b07a52',robe:'#c8a36a',sash:'#7a5230',wrap:'#efe3c8',band:'#7a5230',beard:'short',bc:'#2a1a10',cls:'b4'},
 elisha:{name:'Elisha',skin:'#b07a52',robe:'#5a3e6e',sash:'#c9952c',wrap:'#efe3c8',band:'#5a3e6e',beard:'long',bc:'#3a2414',staff:1,cls:'b3'}
};
const DEFS_X=``;
const END={num:1,verse:'“Would God my lord were with the prophet that is in Samaria! for he would recover him of his leprosy.”',cite:'2 KINGS 5:3 · KJV',
 q:'is there someone you could tell about what God can do?',a:['Yes, I know someone','I am not sure how'],
 r:['The little maid was far from home and only a servant, but she spoke up, and a great man was healed and came to know the true God. Tell them what God has done. He can use your words.','Start small, as she did: one sentence about the God you serve. She did not heal Naaman; she pointed him to the man of God. God did the rest.'],
 pray:'Father, make me bold like the little maid. Wherever You have put me, help me to speak up for You with love, and use my words to bring people to know that there is no God in all the earth like You, in the name of Jesus.',
 next:null,more:'More Bible Stories come every Monday.'};
//@@scenes
/* The little maid props */
const house=(x,y,s=1,c='#d9c49a')=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-150" y="-220" width="300" height="220" fill="${c}" ${ol}/><rect x="-166" y="-240" width="332" height="28" rx="5" fill="${shade(c,-30)}" ${ol}/><rect x="-34" y="-110" width="68" height="110" rx="30" fill="#5a3d22" ${ol}/><rect x="60" y="-170" width="44" height="40" rx="5" fill="#3b2a1a" ${sk(3)}/><rect x="-104" y="-170" width="44" height="40" rx="5" fill="#3b2a1a" ${sk(3)}/></g>`;
const horse=`<g transform="translate(150 0)"><rect class="leg l2" x="-62" y="-70" width="14" height="72" rx="6" fill="#7a4a24" ${ol}/><rect class="leg" x="34" y="-70" width="14" height="72" rx="6" fill="#7a4a24" ${ol}/><ellipse cx="0" cy="-96" rx="80" ry="38" fill="#9a5f2e" ${ol}/><path d="M54 -110 Q80 -170 96 -190 L126 -178 Q110 -150 86 -96Z" fill="#9a5f2e" ${ol}/><ellipse cx="118" cy="-184" rx="30" ry="16" fill="#9a5f2e" ${ol} transform="rotate(24 118 -184)"/><circle cx="114" cy="-192" r="4" fill="${OL}"/><path d="M70 -160 Q80 -190 98 -198" stroke="#2b1a10" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M-78 -106 Q-110 -90 -104 -54" stroke="#2b1a10" stroke-width="12" fill="none" stroke-linecap="round"/><rect class="leg" x="-46" y="-70" width="14" height="72" rx="6" fill="#8a5a30" ${ol}/><rect class="leg l2" x="50" y="-70" width="14" height="72" rx="6" fill="#8a5a30" ${ol}/><path d="M-20 -130 L30 -130" stroke="#c8312b" stroke-width="10" stroke-linecap="round"/><path d="M90 -150 L-90 -80" stroke="#e9a826" stroke-width="5"/></g>`;
const chariot=()=>`<g class="mover" id="mv-chariot" style="transform:translate(-520px,640px)">${horse}
 <g transform="translate(-60 0)"><path d="M-70 -40 L60 -40 L76 -120 Q0 -140 -64 -120Z" fill="#e9a826" ${ol}/><rect x="-74" y="-90" width="150" height="54" rx="8" fill="#e9a826" ${ol}/><path d="M-60 -62 H60" stroke="#2f4f8f" stroke-width="7"/>
 <g transform="translate(0 -26)"><g class="whl"><circle r="40" fill="#8a5a35" ${ol}/>${[0,60,120].map(a=>`<path d="M0 -36 V36" stroke="${OL}" stroke-width="6" transform="rotate(${a})"/>`).join('')}<circle r="10" fill="#e9a826" ${sk(3)}/></g></g></g></g>`;
const letter=(id,x,y)=>`<g id="${id}" style="opacity:0;transition:opacity .5s"><g transform="translate(${x} ${y})"><rect x="-40" y="-28" width="80" height="56" rx="6" fill="#efe3c8" ${ol}/>${[-10,4].map(b=>`<path d="M-26 ${b} H26" stroke="#8a6a3e" stroke-width="3"/>`).join('')}<circle cx="22" cy="16" r="8" fill="#c8312b" ${sk(2)}/></g></g>`;
const ripple=(id,x,y)=>`<g id="${id}"><ellipse cx="${x}" cy="${y}" rx="44" ry="14" fill="none" stroke="#fff" stroke-width="5" opacity=".85"/><ellipse cx="${x}" cy="${y}" rx="24" ry="7" fill="none" stroke="#fff" stroke-width="4" opacity=".7"/></g>`;
const count=(id)=>`<g id="${id}" style="opacity:0;transition:opacity .3s"><circle cx="640" cy="110" r="54" fill="#142240" ${ol}/><text id="${id}-n" x="640" y="130" text-anchor="middle" font-family="Inter Tight,sans-serif" font-weight="800" font-size="56" fill="#fff">0</text></g>`;

S({id:'syria',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${sun(1080,120)}${cloud(200,.7,-20)}${hills(DAY,650)}${house(330,650,1)}${palm(980,650,.9)}${palm(1160,650,.8)}
 ${put([['naaman',{x:760,y:660,s:1.1,f:-1}],['wife',{x:560,y:660,s:1.02,f:1}],['maid',{x:-120,y:664,s:.74,f:1}]])}`,
 run:async()=>{
  expr('naaman','sad');
  await narr('“Now Naaman, captain of the host of the king of Syria, was a great man with his master, and honourable… he was also a mighty man in valour, but he was a leper.”','2 KINGS 5:1 · KJV',6600);
  walkTo('maid',430,664,2800);
  await narr('“And the Syrians had gone out by companies, and had brought away captive out of the land of Israel a little maid; and she waited on Naaman’s wife.”','2 KINGS 5:2 · KJV',6000,430);
  expr('maid','smile');
  await say('maid','Would God my lord were with the prophet that is in Samaria! for he would recover him of his leprosy.',{name:'The little maid, to her mistress',ref:'2 KINGS 5:3'});
  expr('wife','surprised');
  await ask({tag:'Bible question',q:'Where did the little maid say Naaman should go?',o:['To the king of Egypt','To the prophet that is in Samaria','To the temple of his gods'],a:1,
   yes:'Right! “Would God my lord were with the prophet that is in Samaria! for he would recover him of his leprosy.”',ref:'2 Kings 5:3'});
 }});

S({id:'journey',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${sun(160,120)}${cloud(1000,.7,-20)}${hills(SAND,650)}${road(640,'#d9b77a')}${letter('lt',640,260)}${chariot()}
 ${put([['servant',{x:-300,y:672,s:1.0,f:1}]])}`,
 run:async()=>{
  $('lt').style.opacity=1;
  await narr('“And one went in, and told his lord, saying, Thus and thus said the maid that is of the land of Israel.”','2 KINGS 5:4 · KJV',5200);
  await narr('“And the king of Syria said, Go to, go, and I will send a letter unto the king of Israel.”','2 KINGS 5:5 · KJV',4800);
  $('lt').style.opacity=0;$('mv-chariot').style.transition='transform 5s linear';$('mv-chariot').style.transform='translate(1500px,640px)';walkTo('servant',1600,672,5400);
  await narr('When the king of Israel read the letter, he rent his clothes. But Elisha sent word to him: “…let him come now to me, and he shall know that there is a prophet in Israel.”','2 KINGS 5:7–8 · KJV',6400);
 }});

S({id:'door',focus:560,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${sun(1100,120)}${cloud(220,.7,-20)}${hills(DAY,650)}${house(980,650,1,'#e2c48e')}${chariot()}
 ${put([['naaman',{x:-200,y:664,s:1.1,f:1}],['servant',{x:-360,y:668,s:1.0,f:1}],['messenger',{x:980,y:666,s:1.0,f:-1}]])}`,
 run:async()=>{
  $('mv-chariot').style.transition='transform 3s ease-out';$('mv-chariot').style.transform='translate(160px,640px)';walkTo('naaman',600,664,3200);walkTo('servant',460,668,3200);
  await narr('“So Naaman came with his horses and with his chariot, and stood at the door of the house of Elisha.”','2 KINGS 5:9 · KJV',5000);
  walkTo('messenger',820,666,1600);await wait(1600,true);
  await say('messenger','Go and wash in Jordan seven times, and thy flesh shall come again to thee, and thou shalt be clean.',{name:'Elisha’s messenger',ref:'2 KINGS 5:10'});
  await ask({tag:'Bible question',q:'What did Elisha send word for Naaman to do?',o:['Go and wash in Jordan seven times','Bring ten talents of silver','Go home to Syria'],a:0,
   yes:'Right! “Go and wash in Jordan seven times, and thy flesh shall come again to thee, and thou shalt be clean.”',ref:'2 Kings 5:10'});
  expr('naaman','angry');walkTo('messenger',1060,666,1400);
  await say('naaman','Behold, I thought, He will surely come out to me, and stand, and call on the name of the LORD his God, and strike his hand over the place, and recover the leper.',{ref:'2 KINGS 5:11'});
  await say('naaman','Are not Abana and Pharpar, rivers of Damascus, better than all the waters of Israel? may I not wash in them, and be clean?',{ref:'2 KINGS 5:12'});
  flip('naaman',-1);walkTo('naaman',380,664,1800);await wait(1800,true);
  await say('servant','My father, if the prophet had bid thee do some great thing, wouldest thou not have done it? how much rather then, when he saith to thee, Wash, and be clean?',{name:'Naaman’s servants',ref:'2 KINGS 5:13'});
  expr('naaman','neutral');
  await ask({tag:'Bible question',q:'Who talked Naaman into obeying the prophet?',o:['His servants','The king of Israel','His horses'],a:0,
   yes:'Right! “And his servants came near, and spake unto him, and said, My father, if the prophet had bid thee do some great thing, wouldest thou not have done it?”',ref:'2 Kings 5:13'});
 }});

S({id:'jordan',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyD)"/>${sun(1080,120)}${cloud(200,.7,-20)}${hills(DAY,500)}${tree(120,500,.8)}${tree(1180,500,.7)}${nile(500,260)}
 ${put([['naaman',{x:640,y:640,s:1.0,f:1}],['servant',{x:200,y:514,s:.86,f:1}]])}
 ${ripple('rp1',450,580)}${ripple('rp2',530,540)}${ripple('rp3',560,610)}${ripple('rp4',720,540)}${ripple('rp5',740,610)}${ripple('rp6',820,575)}${ripple('rp7',640,530)}${count('cnt')}
 <g id="clean" class="beam"><rect width="1280" height="720" fill="#ffe08a" opacity=".18"/>${[[560,330],[640,270],[720,340]].map(([x,y])=>glint(x,y)).join('')}</g>`,
 run:async()=>{
  expr('naaman','neutral');$('cnt').style.opacity=1;
  await tapGame({ids:['rp1','rp2','rp3','rp4','rp5','rp6','rp7'],hint:'Naaman dips himself in Jordan. Tap the water seven times!',fx:640,
   onTap:(el,n)=>{$('cnt-n').textContent=n;hop('naaman');el.style.opacity=.25;if(n===7){$('clean').classList.add('on');expr('naaman','happy')}}});
  await narr('“Then went he down, and dipped himself seven times in Jordan, according to the saying of the man of God: and his flesh came again like unto the flesh of a little child, and he was clean.”','2 KINGS 5:14 · KJV',7000);
  pose('naaman','joy');
  await ask({tag:'Bible question',q:'How many times did Naaman dip himself in Jordan?',o:['Once','Three times','Seven times'],a:2,
   yes:'Right! “Then went he down, and dipped himself seven times in Jordan, according to the saying of the man of God.”',ref:'2 Kings 5:14'});
  pose('naaman','stand');
 }});

S({id:'thanks',focus:640,draw:()=>`<rect width="1280" height="720" fill="url(#skyE)"/>${sun(1080,170)}${cloud(220,.7,-20)}${hills(EVE,650)}${house(1000,650,1,'#e2c48e')}
 ${put([['elisha',{x:860,y:662,s:1.06,f:-1}],['naaman',{x:540,y:664,s:1.1,f:1}],['servant',{x:400,y:668,s:1.0,f:1}]])}
 <g id="joyb" class="beam"><rect width="1280" height="720" fill="#ffe08a" opacity=".14"/></g>`,
 run:async()=>{
  expr('naaman','happy');$('joyb').classList.add('on');
  await narr('“And he returned to the man of God, he and all his company, and came, and stood before him…”','2 KINGS 5:15 · KJV',4800);
  await say('naaman','Behold, now I know that there is no God in all the earth, but in Israel…',{ref:'2 KINGS 5:15'});
  await ask({tag:'Bible question',q:'What did Naaman say after he was made clean?',o:['“Now I know that there is no God in all the earth, but in Israel.”','“The rivers of Damascus are better.”','“I will never come back here.”'],a:0,
   yes:'Right! “Behold, now I know that there is no God in all the earth, but in Israel.”',ref:'2 Kings 5:15'});
  expr('elisha','smile');
  await narr('A great captain was healed and came to know the true God, and it began with a little maid, far from home, who spoke up for the LORD.','2 KINGS 5:2–3',5600);
 }});
//@@moments
