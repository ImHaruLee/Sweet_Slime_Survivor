/* Original ending SVG, no external images. Only trusted character colors and theme IDs are used. */
const endingArt=(()=>{
 const path=(d,f,s='none',w=2)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
 const ell=(x,y,rx,ry,f,s='none',w=2)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
 const circ=(x,y,r,f,s='none',w=2)=>ell(x,y,r,r,f,s,w);
 const rect=(x,y,w,h,rx,f,s='none',sw=2)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+sw+'"/>';
 const g=(x,y,k,b,a=0)=>'<g transform="translate('+x+' '+y+') rotate('+a+') scale('+k+')">'+b+'</g>';
 const star=(x,y,r,f='#fff9da')=>path('M'+x+' '+(y-r)+'Q'+x+' '+y+' '+(x+r)+' '+y+'Q'+x+' '+y+' '+x+' '+(y+r)+'Q'+x+' '+y+' '+(x-r)+' '+y+'Q'+x+' '+y+' '+x+' '+(y-r)+'Z',f);
 const heart=(x,y,k)=>g(x,y,k,path('M0 12 C-25 -3 -18 -22 -6 -16 Q0 -13 0 -8 Q0 -13 6 -16 C18 -22 25 -3 0 12Z','#f3a2bf','#d980a8',1.5));
 const candy=(x,y,k,a=0,color='#f5a6d0')=>g(x,y,k,path('M-19 0 L-33 -14 L-33 14Z M19 0 L33 -14 L33 14Z','#ffe0aa','#c99776',2)+ell(0,0,22,15,color,'#b977a3',2)+path('M-12 -10 L8 12 M0 -14 L19 5','none','#fff3ef',5),a);
 const cookie=(x,y,k,a=0)=>g(x,y,k,circ(0,0,25,'#e1aa70','#ac754c',2.5)+path('M-15 -15 Q-5 -23 7 -17','none','#fce0b0',4)+[[-9,-6],[9,-12],[14,7],[-12,12],[1,4]].map(([a,b])=>circ(a,b,3.6,'#8b5846')).join(''),a);
 const donut=(x,y,k,a=0)=>g(x,y,k,'<path d="M0 -30 A30 30 0 1 1 0 30 A30 30 0 1 1 0 -30 M0 -10 A10 10 0 1 0 0 10 A10 10 0 1 0 0 -10" fill="#dca470" fill-rule="evenodd" stroke="#b57a56" stroke-width="2.5"/><path d="M0 -27 A27 27 0 1 1 0 27 A27 27 0 1 1 0 -27 M0 -11 A11 11 0 1 0 0 11 A11 11 0 1 0 0 -11" fill="#f5a4c3" fill-rule="evenodd"/>'+[[0,-20,20],[17,-10,70],[18,9,-30],[0,20,20],[-17,10,60],[-17,-10,-30]].map(([x,y,a],i)=>g(x,y,1,rect(-3,-1.5,6,3,1,['#fff0b2','#fff','#b6dfd3'][i%3]),a)).join(''),a);
 const berry=(x,y,k=1)=>g(x,y,k,path('M-10 0 Q-15 -10 -5 -12 Q0 -15 5 -12 Q15 -10 10 0 Q0 14 -10 0Z','#ed6e96','#b85f83',1.8)+path('M0 -12 L-8 -17 L0 -15 L7 -19 L5 -11Z','#8cc69a','#609a75',1.4)+circ(-4,-5,1.2,'#ffeac2')+circ(4,-1,1.2,'#ffeac2'));
 const cupcake=(x,y,k,a=0)=>g(x,y,k,path('M-19 0 L19 0 L14 30 L-14 30Z','#dfae78','#ad8057',2)+[-8,0,8].map(x=>path('M'+x+' 4 L'+(x*.8)+' 26','none','#b7865d',1.5)).join('')+path('M-23 2 Q-30 -8 -16 -14 Q-22 -25 -7 -26 Q-10 -39 2 -42 Q15 -35 12 -26 Q27 -23 20 -13 Q34 -3 23 4 Q0 12 -23 2Z','#f5c7e2','#bd86aa',2.5)+berry(2,-40,.8),a);
 const cake=(x,y,k,a=0)=>g(x,y,k,ell(0,24,43,9,'#fff8ed','#d7a6b3',2)+rect(-35,-20,70,44,8,'#e3b17b','#bd8d6d',2)+rect(-34,-2,68,9,2,'#fff5de')+rect(-34,12,68,7,2,'#fff5de')+ell(0,-20,35,12,'#fff6eb','#d3a1ac',2)+path('M-35 -20 Q-28 -9 -20 -17 Q-12 -4 -4 -15 Q4 -4 12 -15 Q20 -5 28 -17 L35 -20 L35 -25 L-35 -25Z','#fff6eb')+[-20,0,20].map(x=>berry(x,-25,.7)).join(''),a);
 const slice=(x,y,k,a=0)=>g(x,y,k,path('M-32 -12 L20 -25 L34 -10 L34 23 L-32 23Z','#e7b380','#bd8d6d',2)+path('M-32 4 H34 V12 H-32Z','#fff3dc')+path('M-32 -12 L20 -25 L34 -10 L-32 -5Z','#fff4ed','#d3a1ac',2)+berry(16,-23,.85),a);
 function render(ch){
  const color=/^#[0-9a-f]{6}$/i.test(ch.color)?ch.color:'#a6d9b9',id=ch.id;
  let deco='';
  if(id==='berry')deco=berry(0,-83,1.45);
  else if(id==='pudding')deco=ell(0,-81,31,9,'#c58a4e','#a47148',2)+ell(-9,-84,15,3,'#ffe1a0');
  else if(id==='mint')deco=path('M0 -76 Q-37 -83 -24 -103 Q-3 -102 0 -84 Q7 -108 27 -103 Q38 -85 0 -76Z','#70c7a0','#509879',2.5)+path('M0 -81 L-18 -96 M0 -81 L19 -96','none','#d0f3ce',2);
  else if(id==='choco')deco=g(0,-85,.8,rect(-28,-16,56,32,5,'#80503f','#66413d',2)+[-20,2].map(x=>rect(x,-11,18,22,3,'#b27d5b')).join(''),-8);
  else if(id==='soda')deco=[[-21,-81,12],[5,-98,15],[25,-79,9]].map(([x,y,r])=>circ(x,y,r,'#d5f1ff','#88b5dc',2)+ell(x-r*.25,y-r*.3,r*.32,r*.22,'#fff')).join('');
  else deco=path('M0 -81 Q-29 -99 -25 -79 Q-22 -65 0 -77 Q22 -65 25 -79 Q29 -99 0 -81Z','#f59fc3','#bb6f99',2)+circ(0,-80,6,'#ffdeea','#bb6f99',1.5);
  let s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 420" role="img" aria-label="행복한 슬라임이 디저트 산을 쌓아 두고 즐겁게 먹는 모습"><defs><linearGradient id="endSky" x2="0" y2="1"><stop stop-color="#fff0ce"/><stop offset="1" stop-color="#f9dcea"/></linearGradient><radialGradient id="endSun"><stop stop-color="#fffbe2"/><stop offset="1" stop-color="#ffe3a8" stop-opacity=".05"/></radialGradient><linearGradient id="endSlime" x2=".2" y2="1"><stop stop-color="'+color+'"/><stop offset="1" stop-color="'+color+'"/><stop offset="1" stop-color="#80506c" stop-opacity=".14"/></linearGradient></defs><style>.end-chew{transform-box:fill-box;transform-origin:center 85%;animation:endChew 2s ease-in-out infinite}.end-bite{animation:endBite 4s ease-in-out infinite}.end-joy{transform-box:fill-box;transform-origin:center;animation:endJoy 3s ease-in-out infinite}.end-crumb{animation:endCrumb 4s ease-out infinite}@keyframes endChew{0%,100%{transform:scale(1)}25%,65%{transform:scale(1.035,.96)}45%{transform:scale(.98,1.025)}}@keyframes endBite{0%,22%{transform:translate(0,0);opacity:1}45%{transform:translate(-38px,-28px);opacity:1}58%,84%{transform:translate(-42px,-28px) scale(.25);opacity:0}85%,100%{transform:translate(0,0);opacity:1}}@keyframes endJoy{0%,100%{transform:translateY(0);opacity:.78}50%{transform:translateY(-8px);opacity:1}}@keyframes endCrumb{0%,42%,100%{opacity:0}47%{opacity:1;transform:translate(0,0)}65%{opacity:0;transform:translate(8px,-15px)}}@media(prefers-reduced-motion:reduce){.end-chew,.end-bite,.end-joy,.end-crumb{animation:none}.end-crumb{display:none}}</style>';
  s+=rect(0,0,680,420,24,'url(#endSky)')+circ(340,153,166,'url(#endSun)');
  // Soft distant candy kingdom and rolling hills; no enemy characters.
  s+=path('M0 245 Q86 166 172 222 Q266 156 347 218 Q455 147 542 211 Q620 170 680 215 V420 H0Z','#e5efcf')+path('M0 282 Q97 229 192 280 Q296 224 380 277 Q480 225 576 278 Q634 242 680 270 V420 H0Z','#f1d9c6');
  s+=g(340,116,.78,rect(-50,-5,100,71,7,'#f6c5da','#dfabc4',2)+rect(-82,-30,35,96,6,'#f9d8e6','#dfabc4',2)+rect(47,-30,35,96,6,'#f9d8e6','#dfabc4',2)+path('M-88 -28 L-64 -64 L-41 -28Z M41 -28 L64 -64 L88 -28Z','#e7a3c8','#ce94b3',2)+path('M-56 -5 L0 -51 L56 -5Z','#eeaed0','#ce94b3',2)+path('M-13 66 V38 Q0 17 13 38 V66Z','#d9a8c2')+circ(0,1,9,'#fff4d8'));
  s+=ell(340,346,295,56,'#d9b5a3','#e4c5b7',2)+ell(340,334,282,47,'#fff2dd','#e9c4ad',3);
  s+=path('M93 333 Q340 369 587 333','none','#e9bfae',2);
  // Dessert piles layered back to front.
  s+=ell(158,305,106,23,'#f9e6ef','#d5a6bc',2)+ell(524,305,109,23,'#f9e6ef','#d5a6bc',2);
  s+=cake(132,250,1.5)+cake(535,251,1.55)+slice(192,256,1.05,-8)+slice(483,269,1.05,6);
  s+=cupcake(89,210,.95,-8)+cupcake(573,205,.95,8)+donut(167,202,.98,-14)+donut(509,195,.9,12)+cookie(125,191,.82,9)+cookie(553,180,.86,-10)+candy(203,219,.83,12,'#b5dfca')+candy(470,215,.8,-17,'#c0b7eb');
  // Happy selected player with closed eyes and a chewing mouth. Head and body stay simple.
  const body=ell(0,68,101,16,'#956d8522')+path('M-90 42 Q-107 -3 -62 -48 Q-30 -72 0 -78 Q30 -72 62 -48 Q107 -3 90 42 Q76 71 0 72 Q-76 71 -90 42Z','url(#endSlime)','#8c687f',3.4)+path('M-84 44 Q0 82 84 44 Q68 68 0 68 Q-68 68 -84 44Z','#8e65871a')+path('M-57 -31 Q-39 -56 -14 -49','none','#ffffffb8',8)+star(58,-34,13,'#fffaf0')+deco+path('M-48 1 Q-35 -16 -22 1 M22 1 Q35 -16 48 1','none','#65465d',4.8)+ell(-61,18,15,7,'#f5a7c2')+ell(61,18,15,7,'#f5a7c2')+path('M-15 19 Q0 10 15 19 Q13 40 0 40 Q-13 40 -15 19Z','#74465d')+ell(0,32,8,5,'#ef93b6');
  s+=g(340,236,1.25,'<g class="end-chew">'+body+'</g>');
  s+=ell(340,333,72,15,'#fffaf5','#d6a2b5',2)+slice(324,311,.86,-5)+berry(361,316,1)+cookie(377,320,.66,18);
  s+=cookie(109,298,1.02,-12)+donut(185,301,.87,9)+candy(66,320,.85,-18)+cupcake(223,301,.78,10)+cupcake(452,298,.79,-10)+donut(500,304,.84,-6)+cookie(577,301,1.03,12)+candy(619,320,.8,13,'#b6dfca');
  s+='<g class="end-bite">'+cookie(398,287,.68,-12)+'</g><g class="end-crumb">'+circ(360,265,3,'#d4a17b')+circ(368,260,2.5,'#e9c19a')+circ(352,258,2,'#d4a17b')+'</g>';
  s+='<g class="end-joy">'+heart(276,130,.8)+heart(408,139,1.1)+heart(449,111,.65)+star(247,172,11)+star(432,177,14)+star(72,140,10)+star(608,134,12)+star(337,54,11)+'</g>';
  return s+'</svg>';
 }
 return {render};
})();