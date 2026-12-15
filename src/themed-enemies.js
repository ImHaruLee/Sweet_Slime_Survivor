/* Eleven thematic ambient enemies. Existing tiers 0–8 and discovery IDs stay stable. */
const themedEnemies=(()=>{
 const types=[
 {name:'딸기 슬라임',r:12,hp:1.8,damage:10,speed:49,color:'#f18cae',edge:'#b55d83',icon:'🍓',stage:1,drop:0,count:2,desc:'사탕 2개 드롭'},
 {name:'초코칩 슬라임',r:19,hp:12,damage:14,speed:33,color:'#bb8b70',edge:'#80563f',icon:'🍫',stage:2,drop:1,armor:.72,desc:'받는 피해 28% 감소'},
 {name:'민트 아이스크림 슬라임',r:13,hp:7,damage:13,speed:75,color:'#91d8c5',edge:'#4e9788',icon:'🍦',stage:3,drop:0,desc:'짧은 예고 후 고속 추격'},
 {name:'푸딩 슬라임',r:25,hp:30,damage:19,speed:28,color:'#f4d17f',edge:'#b5874e',icon:'🍮',stage:4,drop:1,desc:'높은 체력, 느린 이동'},
 {name:'캐러멜 슬라임',r:17,hp:15,damage:15,speed:43,color:'#dca06a',edge:'#a37348',icon:'🍯',stage:4,drop:1,desc:'3초 동안 남는 시럽에 닿으면 이동 25% 감소'},
 {name:'소다 슬라임',r:15,hp:17,damage:17,speed:59,color:'#8ec9ef',edge:'#588eb9',icon:'🫧',stage:5,drop:1,desc:'짧은 예고 후 기포 도약'},
 {name:'팝핑캔디 슬라임',r:15,hp:14,damage:15,speed:51,color:'#b4b4f1',edge:'#8075bc',icon:'🍬',stage:5,drop:1,desc:'처치 0.7초 후 폭발 (반경 48, 피해 12)'},
 {name:'마카롱 슬라임',r:18,hp:25,damage:18,speed:45,color:'#d6a6e2',edge:'#9d70b2',icon:'🍬',stage:6,drop:1,desc:'거리를 유지하고 예고 후 느린 설탕탄 발사'},
 {name:'웨하스 슬라임',r:24,hp:42,damage:21,speed:34,color:'#edca83',edge:'#ab864d',icon:'🧇',stage:7,drop:1,desc:'방패 정면 피해 50% 감소, 측면/후면은 정상 피해'},
 {name:'컵케이크 슬라임',r:19,hp:32,damage:18,speed:40,color:'#efadd1',edge:'#b575a0',icon:'🧁',stage:8,drop:2,desc:'반경 105 내 일반 적 이동 속도 20% 증가 (중첩 없음)'},
 {name:'로열 생크림 슬라임',r:30,hp:62,damage:26,speed:36,color:'#fff0d9',edge:'#c7a3a3',icon:'👑',stage:8,drop:0,split:4,desc:'처치 시 소형 생크림 4마리로 분열, 자식은 사탕 1개 드롭'}
 ];
 const themes=[[9],[10],[11],[12,13],[14,15],[16],[17],[18,19]];
 // 15% early, 30–34% later. Preserve the distribution of the original enemies.
 const fractions=[.15,.30,.30,.32,.32,.30,.32,.34];
 function weights(stage,base,focus,mix){
  const list=Array(20).fill(0),f=fractions[stage-1],ts=themes[stage-1];
  for(let i=0;i<9;i++)list[i]=((base[i]||0)*(1-mix)+(i===focus?mix:0))*(1-f);
  // Preserve the old fallback-to-small probability.
  list[0]+=Math.max(0,1-f-list.reduce((a,b)=>a+b,0));
  for(const i of ts)list[i]=f/ts.length;
  return list;
 }
 let syrup=[],bursts=[],bolts=[];
 const reset=()=>{syrup=[];bursts=[];bolts=[];};
 const within=(a,b,r)=>Math.hypot(a.x-b.x,a.y-b.y)<r;
 const visible=(e,p,r=360)=>within(e,p,r);
 const norm=(a)=>Math.atan2(Math.sin(a),Math.cos(a));
 function init(e,player){if(e.tier<9||e.boss)return e;e.action=.8+Math.random()*1.4;e.facing=Math.atan2(player.y-e.y,player.x-e.x);e.wind=0;e.dash=0;return e;}
 function playerFactor(player){return syrup.some(q=>within(q,player,q.r+9))?.75:1;}
 function beforeMove(dt,es,player){
  for(const e of es)e.supported=false;
  for(const e of es)if(!e.boss&&e.tier===18&&e.hp>0&&visible(e,player,550))for(const q of es)if(q!==e&&!q.boss&&within(q,e,105))q.supported=true;
  for(const q of syrup)q.life-=dt;syrup=syrup.filter(q=>q.life>0);
  for(let i=bursts.length-1;i>=0;i--){const q=bursts[i];q.left-=dt;if(q.left<=0){bursts.splice(i,1);if(within(q,player,q.r+13))campaign.hurt(12);fx.push({x:q.x,y:q.y,r:8,max:q.r,life:.3,total:.3,c:'#ff8bb7'});}}
  for(let i=bolts.length-1;i>=0;i--){const q=bolts[i];q.x+=q.vx*dt;q.y+=q.vy*dt;q.life-=dt;if(within(q,player,q.r+13)){campaign.hurt(q.damage);bolts.splice(i,1);}else if(q.life<=0||q.x<0||q.y<0||q.x>WORLD_W||q.y>WORLD_H)bolts.splice(i,1);}
 }
 function motion(e,dt,player,dx,dy,d){
  let factor=e.supported?1.2:1,ux=dx/d,uy=dy/d;
  if(e.boss||e.tier<9)return {factor,ux,uy};
  const t=e.tier,angle=Math.atan2(dy,dx);
  e.facing+=norm(angle-e.facing)*Math.min(1,dt*(t===17?1.8:9));
  e.action=Math.max(0,e.action-dt);
  if(t===11||t===14){
   if(e.dash>0){e.dash=Math.max(0,e.dash-dt);factor*=t===11?1.9:2.3;ux=Math.cos(e.dashAngle);uy=Math.sin(e.dashAngle);}
   else if(e.wind>0){e.wind=Math.max(0,e.wind-dt);factor*=.36;if(e.wind<=0){e.dash=t===11?.48:.36;e.dashAngle=angle;e.action=t===11?3.0:3.5;}}
   else if(e.action<=0&&d<260){e.wind=.38;factor*=.36;}
  }else if(t===13&&e.action<=0&&d<330){e.action=1.5;if(syrup.length<32)syrup.push({x:e.x,y:e.y,r:25,life:3});}
  else if(t===16){
   if(d<135){ux=-ux;uy=-uy;factor*=.72;}else if(d<220)factor=0;
   if(e.wind>0){e.wind=Math.max(0,e.wind-dt);factor=0;if(e.wind<=0){e.action=3.5;if(bolts.length<40)bolts.push({x:e.x,y:e.y,vx:Math.cos(angle)*132,vy:Math.sin(angle)*132,r:5,damage:11,life:3});}}
   else if(e.action<=0&&d<275){e.wind=.65;factor=0;}
  }
  return {factor,ux,uy};
 }
 function armor(e,ox,oy){if(e.tier!==17||e.boss)return 1;const dx=ox-e.x,dy=oy-e.y,d=Math.hypot(dx,dy);return d>1&&(Math.cos(e.facing)*dx+Math.sin(e.facing)*dy)/d>.55?.5:1;}
 function onKill(e){if(e.tier===15&&bursts.length<24)bursts.push({x:e.x,y:e.y,r:48,left:.7,life:.7});}
 function child(e){e.mini=true;e.r=11;e.hp=e.max=2.7*difficulty().hp;e.speed=65+difficulty().speed;e.damage=12;return e;}
 // Compact original SVG sprites: native 256px textures; no emoji overlays in combat.
 const P=(d,f,s='none',w=2)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>';
 const E=(x,y,rx,ry,f,s='none',w=2)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
 const C=(x,y,r,f,s='none',w=2)=>E(x,y,r,r,f,s,w);
 const R=(x,y,w,h,f,s='none')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="3" fill="'+f+'" stroke="'+s+'" stroke-width="2"/>';
 const star=P('M88 39 Q88 49 98 49 Q88 49 88 59 Q88 49 78 49 Q88 49 88 39Z','#fff9eb');
 function source(tier,mini=false){
  const t=types[tier-9];if(!t)return '';let head='';
  switch(tier){
   case 9:head=P('M43 29 Q32 8 48 8 Q60 5 72 8 Q88 8 77 29 L60 43Z','#ed6182','#ad5073')+P('M60 12 L44 3 L59 5 L71 0 L72 10Z','#78b68a','#4b946c')+[[49,18],[65,20],[57,29],[74,15]].map(([x,y])=>E(x,y,1.5,2.6,'#ffe6b2')).join('');break;
   case 10:head=P('M38 31 L45 7 L63 11 L77 31Z','#754b3b','#53352e')+P('M64 31 L75 15 L88 22 L90 36Z','#8b5642','#53352e')+P('M48 11 L44 24','none','#c08e6a',3);break;
   case 11:head=P('M38 29 L83 29 L60 57Z','#e5b780','#b58b56')+P('M34 29 Q27 18 39 14 Q38 4 55 6 Q69 0 78 10 Q94 12 86 29Z','#c4eddd','#75b5a2')+[[45,14],[64,8],[75,22],[58,24]].map(([x,y])=>C(x,y,2.5,'#775847')).join('');break;
   case 12:head=P('M32 43 L39 10 Q60 3 81 10 L88 43 Q60 53 32 43Z','#ffe4a4','#bb8a51')+E(60,11,22,8,'#ba7841','#a66c3c')+P('M39 11 Q44 28 48 17 Q55 10 59 22 Q65 29 72 15 L81 11Z','#ba7841');break;
   case 13:head=P('M30 43 Q29 26 41 17 Q53 5 74 16 Q91 24 89 43 Q83 50 77 39 Q70 33 65 48 Q59 54 53 40 Q47 30 41 45 Q35 53 30 43Z','#ad6739','#925131')+P('M43 21 Q58 11 70 20','none','#ffdb93',5);break;
   case 14:head=[[38,26,12],[59,17,16],[83,29,11]].map(([x,y,r])=>C(x,y,r,'#d2f4ff','#8abedb')+C(x-r*.3,y-r*.35,r*.27,'#fff')).join('');break;
   case 15:head=[[32,25,'#f8a8ce'],[58,17,'#f8df86'],[80,28,'#9fdec8']].map(([x,y,c])=>'<g transform="translate('+x+' '+y+')">'+P('M-12 -8 L-3 -15 L12 -7 L14 8 L-5 13Z',c,'#927ba9')+'</g>').join('');break;
   case 16:head=P('M31 21 Q29 2 60 2 Q91 2 89 21Z','#f3a6cf','#ad729f')+R(30,21,60,9,'#fff3d4','#ad729f')+P('M31 30 H89 Q84 45 60 45 Q36 45 31 30Z','#e98fbe','#ad729f');break;
   case 17:head=R(36,5,48,34,'#ffe1a2','#b68a4d')+[44,52,60,68,76].map(x=>P('M'+x+' 8V36','none','#d1a361',1.7)).join('')+[13,21,29].map(y=>P('M39 '+y+'H81','none','#d1a361',1.7)).join('');break;
   case 18:head=P('M39 26 H81 L75 47 H45Z','#dcb27d','#b0845e')+P('M36 26 Q29 14 44 12 Q38 1 54 1 Q63 0 70 5 Q85 4 79 13 Q94 20 84 29 Q60 36 36 26Z','#f9dfef','#ce9ab9')+C(64,5,6,'#e8789d','#b96c8b');break;
   case 19:head=P('M30 37 Q21 22 40 19 Q30 9 49 9 Q43 1 61 3 Q75 2 73 14 Q93 10 90 26 Q105 38 84 45 Q60 53 30 37Z','#fffaf0','#d1a9a6')+(mini?'':P('M45 18 L41 3 L52 7 L60 1 L68 7 L79 3 L75 18Z','#f8ce76','#bc934d'));break;
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 120 120">'+E(60,101,43,8,'#80546722')+P('M18 82 C10 61 29 33 60 30 C91 33 110 61 102 82 Q94 101 60 101 Q26 101 18 82Z',t.color,t.edge,3)+P('M30 53 Q40 40 52 41','none','#ffffff99',6)+head+E(44,69,5,7,'#64465d')+E(76,69,5,7,'#64465d')+E(30,80,8,4,'#ed9fb9')+E(90,80,8,4,'#ed9fb9')+P('M54 82 Q60 88 66 82','none','#754b64')+star+'</svg>';
 }
 const imgs=new Map();
 function uri(tier,mini=false){return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(source(tier,mini));}
 if(typeof Image!=='undefined')for(let i=9;i<=20;i++){const tier=Math.min(i,19),img=new Image();img.onload=()=>imgs.set(i,img);img.src=uri(tier,i===20);}
 function drawGround(ctx){
  ctx.save();for(const q of syrup){ctx.globalAlpha=.35*Math.min(1,q.life);ctx.fillStyle='#b97842';ctx.strokeStyle='#a3653c';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(q.x,q.y,q.r,q.r*.72,0,0,Math.PI*2);ctx.fill();ctx.stroke();}
  ctx.globalAlpha=1;for(const q of bursts){ctx.fillStyle='#ff8ca92b';ctx.strokeStyle='#d75678';ctx.lineWidth=2;ctx.beginPath();ctx.arc(q.x,q.y,q.r,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(q.x,q.y,q.r*(1-q.left/q.life),0,Math.PI*2);ctx.stroke();}ctx.restore();
 }
 function drawAir(ctx){ctx.save();for(const q of bolts){ctx.fillStyle='#e9a4f5';ctx.strokeStyle='#935eb2';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(q.x,q.y,q.r,0,Math.PI*2);ctx.fill();ctx.stroke();}ctx.restore();}
 function draw(ctx,e,time,reduced,white){
  if(e.boss||e.tier<9)return false;
  const img=imgs.get(e.mini?20:e.tier);if(!img)return false;
  if(e.x<camera.x-e.r*2||e.x>camera.x+W+e.r*2||e.y<camera.y-e.r*3||e.y>camera.y+H+e.r*2)return true;
  const k=e.r/44,bob=reduced?0:Math.max(0,Math.sin(time*10+e.phase))*e.r*.12+(e.tier===14&&e.dash>0?Math.sin(e.dash/.36*Math.PI)*e.r*.55:0);
  ctx.save();ctx.translate(e.x,e.y-bob);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(img,-60*k,-66*k,120*k,120*k);
  if(e.supported||e.tier===18){ctx.strokeStyle='#e9a5cf';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,e.tier===18?105:e.r+3,0,Math.PI*2);ctx.stroke();}
  if(e.wind>0){ctx.strokeStyle='#ffe68c';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,e.r+5,0,Math.PI*2);ctx.stroke();if(e.tier===16){ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(e.facing)*e.r*2,Math.sin(e.facing)*e.r*2);ctx.stroke();}}
  if(e.tier===17){ctx.strokeStyle='#a57639';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,e.r+3,e.facing-.98,e.facing+.98);ctx.stroke();}
  if(white){ctx.strokeStyle='#fff8e6';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,e.r,0,Math.PI*2);ctx.stroke();}
  ctx.restore();return true;
 }
 return {types,weights,reset,init,playerFactor,beforeMove,motion,armor,onKill,child,source,uri,drawGround,drawAir,draw};
})();