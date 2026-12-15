/* Boss SVG art: transparent, self-contained vector sources, rasterized once for Canvas.
   Body center and nominal body radius are explicit anchors; decorations never change hitboxes. */
const bossArt=(()=>{
 const svg=(w,h,body,defs='')=>'<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'"><defs>'+defs+'</defs><g stroke-linejoin="round" stroke-linecap="round">'+body+'</g></svg>';
 const path=(d,fill,stroke='none',sw=3)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
 const ellipse=(cx,cy,rx,ry,fill,stroke='none',sw=2)=>'<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
 const circle=(cx,cy,r,fill,stroke='none',sw=2)=>ellipse(cx,cy,r,r,fill,stroke,sw);
 const rect=(x,y,w,h,rx,fill,stroke='none',sw=2)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
 const group=(transform,body)=>'<g transform="'+transform+'">'+body+'</g>';
 const star=(x,y,r,fill='#fff9e4',stroke='none')=>path('M'+x+' '+(y-r)+' Q'+x+' '+y+' '+(x+r)+' '+y+' Q'+x+' '+y+' '+x+' '+(y+r)+' Q'+x+' '+y+' '+(x-r)+' '+y+' Q'+x+' '+y+' '+x+' '+(y-r)+'Z',fill,stroke,1);
 const lin=(id,stops)=>'<linearGradient id="'+id+'" x1="0" y1="0" x2=".15" y2="1">'+stops.map(([offset,color])=>'<stop offset="'+offset+'" stop-color="'+color+'"/>').join('')+'</linearGradient>';
 const radial=(id,color)=>'<radialGradient id="'+id+'"><stop stop-color="'+color+'" stop-opacity=".83"/><stop offset="1" stop-color="'+color+'" stop-opacity="0"/></radialGradient>';
 const ring=(color='#e6af65',w=85)=>ellipse(110,179,w,13,'#77504722')+'<ellipse cx="110" cy="177" rx="'+(w+5)+'" ry="16" fill="none" stroke="'+color+'" stroke-width="2" stroke-dasharray="8 6"/>';
 const face=(color='#53334e',blush='#ffb3c8',angry=false,mouth='smile')=> (angry?path('M73 111 L95 119 M125 119 L147 111','none',color,5):'')+
 ellipse(87,128,8,12,color)+ellipse(133,128,8,12,color)+circle(85,124,2.5,'#fff')+circle(131,124,2.5,'#fff')+
 ellipse(64,142,12,5,blush)+ellipse(156,142,12,5,blush)+path(mouth==='frown'?'M100 145 Q110 137 120 145':mouth==='open'?'M97 145 Q110 161 123 145Z':'M101 145 Q110 154 119 145',mouth==='open'?color:'none',color,3);
 const strawberry=(x,y,scale=1)=>group('translate('+x+' '+y+') scale('+scale+')',path('M-27 4 Q-40 -17 -27 -30 Q-15 -42 0 -29 Q17 -42 30 -30 Q41 -17 27 4 L0 21Z','#f05d79','#a34f76',3)+path('M0 -26 Q-19 -33 -19 -45 Q-5 -45 0 -35 Q9 -53 20 -46 Q21 -33 0 -26Z','#75ba8b','#48866b',2.5)+[[-16,-18],[14,-19],[0,-4],[22,-4],[-22,-3]].map(([a,b])=>ellipse(a,b,2,3.5,'#fff0ad')).join(''));
 const crown=(x,y,scale=1)=>group('translate('+x+' '+y+') scale('+scale+')',path('M-43 26 L-55 -8 L-27 1 L0 -37 L27 1 L55 -8 L43 26 Q0 44 -43 26Z','#ffdb7c','#ad784c',3.5)+path('M-38 18 Q0 29 38 18','none','#fff4c9',6)+path('M0 -18 L17 4 L0 24 L-17 4Z','#f18ac4','#a95d91',2.5)+path('M0 -15 L0 21 L-14 4Z','#ffd7ec')+[[-55,-8],[0,-37],[55,-8]].map(([a,b])=>circle(a,b,6,'#fff3c7','#c59153',2)).join(''));
 const wafer=(x,y,angle=0,scale=1)=>group('translate('+x+' '+y+') rotate('+angle+') scale('+scale+')',rect(-17,-28,34,60,5,'#f3d599','#b58a50',3)+[-8,0,8].map(x=>path('M'+x+' -25V29','none','#c49a61',2)).join('')+[-17,-5,7,19].map(y=>path('M-14 '+y+'H14','none','#c49a61',2)).join(''));
 const sources={};
 const add=(id,body,r=75,cy=125)=>{sources[id]={svg:svg(220,210,body),w:220,h:210,cx:110,cy,r};};
 add('berryKing',ring()+path('M38 147 C24 112 48 70 82 65 Q110 49 138 65 C172 70 196 112 182 147 Q168 179 110 178 Q52 179 38 147Z','#ec779c','#a34f76',3.5)+path('M46 132 Q53 161 110 164 Q164 161 174 132 Q171 169 110 173 Q51 169 46 132Z','#d95383')+path('M73 88 Q87 68 112 80','none','#ffd6e7',9)+strawberry(110,61)+face('#53334e','#ffb3c8',true,'frown')+star(157,91,13));
 add('chocoLord',ring('#cf9b56',79)+path('M34 143 Q25 104 53 82 L77 58 Q111 40 145 59 L173 82 Q198 110 186 148 Q171 178 110 178 Q49 178 34 143Z','#a56e51','#67453c',4)+path('M38 142 Q61 155 110 155 Q159 155 182 142 Q171 174 110 174 Q49 174 38 142Z','#7f4e3e')+path('M40 105 L54 78 L81 70 L90 92 L66 111Z M180 105 L166 78 L139 70 L130 92 L154 111Z','#c68c64','#754b3e',3)+group('translate(110 49) rotate(-8)',rect(-35,-30,70,57,5,'#71443a','#4f3430',3)+[-23,1].flatMap(x=>[-20,4].map(y=>rect(x,y,20,20,3,'#b9815e','#88513e',2))).join(''))+face('#472d30','#d38b7c',true,'frown')+star(151,73,12,'#fff0bf'),80);
 add('mintElite',ring('#b4c77e',70)+path('M43 145 Q32 119 54 85 Q80 48 110 42 Q140 48 166 85 Q188 119 177 145 Q162 177 110 177 Q58 177 43 145Z','#72cdb4','#3b9185',3.5)+path('M46 142 Q71 161 110 159 Q149 161 174 142 Q163 174 110 174 Q57 174 46 142Z','#48b39e')+path('M53 98 Q60 59 101 49 L110 68 L119 49 Q160 59 167 98 L146 111 L110 90 L74 111Z','#e3f5e6','#5b9f99',3)+path('M110 58 Q67 45 79 18 Q105 20 110 45 Q116 14 142 13 Q151 42 110 58Z','#5ebf88','#3c876c',3)+path('M110 52 L86 26 M110 52 L135 22','none','#b8e9b8',3)+face('#324f59','#b3edd6',true)+star(164,78,13,'#fff'),70);
 add('puddingTitan',ring('#daa448',85)+path('M29 147 Q18 126 36 102 Q54 60 110 60 Q166 60 184 102 Q202 126 191 147 Q179 178 110 178 Q41 178 29 147Z','#ffe09a','#b77a48',3.5)+path('M31 142 Q65 161 110 158 Q155 161 189 142 Q180 174 110 174 Q40 174 31 142Z','#edbc6d')+path('M49 94 Q54 47 110 46 Q166 47 171 94 Q165 110 152 96 Q141 89 137 111 Q129 124 118 102 Q110 91 100 105 Q86 124 77 103 Q68 85 58 100 Q51 105 49 94Z','#bd753d','#9d5c37',3)+ellipse(110,63,45,14,'#d38d49')+ellipse(89,59,22,5,'#fff0c6')+face('#694938','#efad86',false,'open')+star(157,69,13),85);
 const bubble=(x,y,r)=>circle(x,y,r,'#c6ecff','#7dbbdf',2.5)+ellipse(x-r*.27,y-r*.35,r*.35,r*.2,'#fff');
 add('sodaDragon',ring('#8dc9e4',72)+path('M40 143 Q29 112 60 77 Q77 61 87 40 Q99 50 110 50 Q121 50 133 40 Q143 61 160 77 Q191 112 180 143 Q162 178 110 178 Q58 178 40 143Z','#86c8ef','#558fb9',3.5)+path('M43 140 Q68 159 110 160 Q152 159 177 140 Q164 174 110 174 Q56 174 43 140Z','#61a9dc')+[[87,43,19],[122,29,23],[154,62,14],[59,73,11]].map(p=>bubble(...p)).join('')+[[63,104,8],[156,112,9],[104,88,5],[139,154,6]].map(([x,y,r])=>circle(x,y,r,'#c6efff','#dff7ff',1.5)).join('')+face('#405570','#f8b7d7')+star(166,89,14,'#fff'),73);
 add('macaronWitch',ring('#bfa1db',77)+path('M35 140 Q27 111 58 83 Q80 56 110 58 Q140 56 162 83 Q193 111 185 140 Q178 177 110 178 Q42 177 35 140Z','#bf99e4','#8d63b6',3.5)+path('M36 139 Q69 158 110 158 Q151 158 184 139 Q178 174 110 174 Q42 174 36 139Z','#a97ad8')+group('translate(110 50) rotate(-9)',path('M-42 2 Q-47 -27 0 -30 Q47 -27 42 2Z','#f2a9d1','#ad709f',3)+rect(-43,0,86,12,6,'#fff1d2','#ad709f',2.5)+path('M-42 12 H42 Q38 32 0 32 Q-38 32 -42 12Z','#ed91c2','#ad709f',3)+path('M-22 -18 Q-4 -27 13 -22','none','#ffe4f5',5))+path('M49 100 Q38 103 26 91 Q21 115 45 123 M171 100 Q182 103 194 91 Q199 115 175 123','#eac7f7','#8d63b6',2.5)+face('#563e76','#efa9d4')+star(163,66,14,'#fff8cf')+star(38,59,9,'#fff8cf'),77);
 add('waferGuardian',ring('#dca441',84)+path('M32 146 Q20 112 48 82 Q74 53 110 49 Q146 53 172 82 Q200 112 188 146 Q171 178 110 178 Q49 178 32 146Z','#edc26d','#a77d3c',3.5)+path('M35 144 Q70 162 110 161 Q150 162 185 144 Q172 175 110 175 Q48 175 35 144Z','#d8a04f')+wafer(52,99,-18)+wafer(168,99,18)+crown(110,46,.88)+face('#634733','#efae80',true,'frown')+star(164,61,14,'#fff9df'),81);
 function queen(rage){
  const gold=rage?'#ff839c':'#e2ab60', jewel=rage?'#e62f62':'#cf559f', aura=rage?'#ff537c':'#fff4c5';
  const defs=radial('glow',aura)+lin('body',[[0,'#f8c2e5'],[.55,'#e895ce'],[1,'#c877c1']])+lin('gold',[[0,'#fff1b6'],[.48,'#ffdb7c'],[1,'#d7a14c']])+lin('cream',[[0,'#fffdf3'],[1,'#f6d6d8']])+lin('gem',[[0,'#fff0f9'],[.4,rage?'#ff688d':'#ff93cb'],[1,jewel]]);
  let b=circle(180,168,166,'url(#glow)')+'<circle cx="180" cy="166" r="138" fill="none" stroke="'+gold+'" stroke-width="2" stroke-dasharray="5 8"/><circle cx="180" cy="166" r="151" fill="none" stroke="'+(rage?'#ff9db9':'#fff8dd')+'" stroke-width="3"/>';
  for(let i=0;i<12;i++){const a=i*Math.PI/6;b+=group('translate('+(180+Math.cos(a)*151)+' '+(166+Math.sin(a)*151)+') rotate('+(a*180/Math.PI)+')',path('M-3 0 L0 -6 L3 0 L0 6Z',gold));}
  b+=ellipse(180,306,121,18,'#97558a22')+ellipse(180,301,137,24,'none',gold,3)+ellipse(180,301,126,18,'none','#fff6d2',2);
  b+=path('M81 248 C59 218 87 163 124 148 Q180 127 236 148 C273 163 301 218 279 248 Q263 295 180 295 Q97 295 81 248Z','url(#body)','#a65e9f',4)+path('M83 253 Q113 274 180 272 Q247 274 277 253 Q261 290 180 291 Q99 290 83 253Z','#c673b7')+path('M99 181 Q74 145 92 129 Q113 117 127 159 M261 181 Q286 145 268 129 Q247 117 233 159','#f5d0ed','#a65e9f',3);
  b+=path('M84 173 Q74 151 96 139 L264 139 Q286 151 276 173 Q268 188 256 174 Q244 157 235 181 Q227 205 211 183 Q200 162 192 182 Q180 204 168 182 Q160 162 149 183 Q133 205 125 181 Q116 157 104 174 Q92 188 84 173Z','url(#cream)','#cb93b4',3);
  b+=rect(100,112,160,43,17,'#e998bf','#b76d9b',3)+path('M102 127 Q124 137 144 127 T186 127 T228 127 Q246 136 258 127 L258 139 Q238 149 218 139 T176 139 T134 139 Q115 146 102 139Z','#fff4d7')+ellipse(180,112,80,21,'#fff2df','#cb93b4',3);
  b+=rect(120,81,120,37,14,'#f5b3d0','#bd80a9',3)+path('M122 95 Q137 106 151 95 T180 95 T209 95 Q226 106 238 95 L238 107 Q222 116 209 107 T180 107 T151 107 Q136 116 122 107Z','#fff9e6')+ellipse(180,81,60,17,'#fff5df','#cb93b4',3);
  for(const x of [110,133,156,180,204,227,250])b+=circle(x,153+Math.sin((x-110)/140*Math.PI)*5,5,'#fff6d9','#deb4b7',1.4);
  b+=path('M137 76 L125 42 L153 51 L180 13 L207 51 L235 42 L223 76 Q180 94 137 76Z','url(#gold)','#ad784c',3.5)+path('M142 68 Q180 79 218 68','none','#fff4c9',6)+path('M180 32 L197 54 L180 74 L163 54Z','url(#gem)','#a95d91',2.5)+path('M180 35 L180 71 L166 54Z',rage?'#ffb5cc':'#ffd7ec')+path('M180 35 L194 54 L180 54Z','#fff2f8');
  for(const [x,y] of [[125,42],[180,13],[235,42]])b+=circle(x,y,6,'#fff3c7','#c59153',2);
  b+=circle(145,61,4.5,'#f4a5cd','#b8788c')+circle(215,61,4.5,'#f4a5cd','#b8788c')+strawberry(104,115,.42)+strawberry(256,115,.42);
  b+=path(rage?'M132 188 L158 199 M202 199 L228 188':'M132 195 Q145 184 158 195 M202 195 Q215 184 228 195','none','#83517d',4)+ellipse(147,213,10,15,rage?'#a02e54':'#674060')+ellipse(213,213,10,15,rage?'#a02e54':'#674060')+ellipse(144,208,3.5,5,'#fff')+ellipse(210,208,3.5,5,'#fff')+ellipse(120,232,15,7,'#f9b5d3')+ellipse(240,232,15,7,'#f9b5d3')+path(rage?'M167 239 Q180 225 193 239':'M167 233 Q180 245 193 233','none','#83517d',3.5)+path('M103 192 Q110 181 122 182','none','#ffe0f5',7)+star(254,202,16,'#fffaf0');
  for(const [x,y,r] of [[62,74,13],[295,68,14],[46,224,10],[312,185,11],[286,274,9],[76,287,7],[273,32,8],[88,32,6]])b+=star(x,y,r,rage?'#ffe5ed':'#fff9dc',gold);
  return {svg:svg(360,350,b,defs),w:360,h:350,cx:180,cy:221,r:106};
 }
 sources.cakeQueen=queen(false);sources.cakeQueenRage=queen(true);
 const sprites=new Map(),loading=new Set();
 const RASTER_SCALE=4,CACHE_LIMIT=3;
 // Decode at the actual texture size, rather than magnifying an intrinsic
 // 220px/360px SVG image after the browser may have rasterized it.
 function load(id,src){
  if(!src||sprites.has(id)||loading.has(id)||typeof Image==='undefined')return;
  loading.add(id);
  const w=src.w*RASTER_SCALE,h=src.h*RASTER_SCALE,img=new Image();
  img.onerror=()=>{loading.delete(id);};
  img.onload=()=>{
   loading.delete(id);
   const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
   const ctx=canvas.getContext('2d');if(!ctx)return;
   ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,w,h);
   sprites.set(id,{canvas,flash:null,...src});
   while(sprites.size>CACHE_LIMIT){const key=sprites.keys().next().value,old=sprites.get(key);sprites.delete(key);old.canvas.width=old.canvas.height=1;if(old.flash)old.flash.width=old.flash.height=1;}
  };
  const sized=src.svg.replace(/(<svg[^>]*?\bwidth=")\d+(" height=")\d+(")/,(_,a,b,c)=>a+w+b+h+c);
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(sized);
 }
 function prepare(id){load(id,sources[id]);if(id==='cakeQueen')load('cakeQueenRage',sources.cakeQueenRage);}
 function flashFor(s){
  if(s.flash)return s.flash;
  const flash=document.createElement('canvas');flash.width=s.canvas.width;flash.height=s.canvas.height;
  const fc=flash.getContext('2d');if(!fc)return null;
  fc.drawImage(s.canvas,0,0);fc.globalCompositeOperation='source-in';fc.fillStyle='#fff7ed';fc.fillRect(0,0,flash.width,flash.height);s.flash=flash;return flash;
 }
 prepare('berryKing');
 function draw(ctx,e,time,reduced=false,white=false){
  const rage=e.final&&e.hp<=e.max*.5,key=rage?'cakeQueenRage':e.id;prepare(e.id);const cachedKey=sprites.has(key)?key:e.id,s=sprites.get(cachedKey);if(!s)return false;sprites.delete(cachedKey);sprites.set(cachedKey,s);
  const k=e.r/s.r,phase=e.phase||0,amp=e.id==='puddingTitan'?.075:e.id==='chocoLord'||e.id==='waferGuardian'?.022:e.id==='mintElite'?.055:.035;
  const squash=reduced?0:Math.sin(time*(e.id==='puddingTitan'?6:10)+phase)*amp;
  const bob=reduced?0:Math.max(0,Math.sin(time*(e.id==='mintElite'?13:8)+phase))*e.r*.055;
  ctx.save();ctx.translate(e.x,e.y-(e.lift||0)-bob);ctx.scale(k*(1+squash),k*(1-squash));
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(s.canvas,-s.cx,-s.cy,s.w,s.h);
  if(white){const flash=flashFor(s);if(flash){ctx.globalAlpha=.56;ctx.drawImage(flash,-s.cx,-s.cy,s.w,s.h);}}
  ctx.restore();return true;
 }
 return {prepare,draw,source:id=>sources[id]?.svg,metrics:id=>{const s=sources[id];return s&&{w:s.w,h:s.h,cx:s.cx,cy:s.cy,r:s.r};}};
})();