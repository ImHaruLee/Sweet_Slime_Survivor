/* V21–22: timed bosses and late-run relics. */
const RUN_DURATION=900;
const BOSS_SCHEDULE=[
 {id:'berryKing',name:'거대 딸기 슬라임',icon:'🍓',at:300,r:38,hp:110,speed:39,damage:16,color:'#e56b99',radius:75,interval:4.5,patternLabel:'8방향 원형 탄막'},
 {id:'chocoLord',name:'초콜릿 골렘',icon:'🍫',at:600,r:42,hp:420,speed:38,damage:24,color:'#986346',radius:95,interval:4.2,relic:true,patternLabel:'조준 부채꼴 탄막'},
 {id:'mintElite',name:'민트 기사',icon:'🌿',at:780,r:32,hp:350,speed:75,damage:23,color:'#4cbf9b',radius:72,interval:3.4,relic:true,patternLabel:'회전 교차 탄막'},
 {id:'cakeQueen',name:'케이크 여왕',icon:'👑',at:900,r:52,hp:800,speed:46,damage:30,color:'#d38adf',radius:115,interval:3.6,final:true,patternLabel:'원형·조준 교대 탄막 / 50% 강화'}
];
const RELICS={
 crown:{name:'설탕 왕관',icon:'👑',desc:'합성 스킬 1종마다 모든 공격 피해 +10% (최대 +50%).'},
 feather:{name:'천사의 깃털',icon:'🪶',desc:'피해를 받을 때 20% 확률로 회피.'},
 crystal:{name:'마력 결정',icon:'💎',desc:'공격 스킬 재사용 대기시간 20% 감소.'},
 candle:{name:'불멸의 촛불',icon:'🕯️',desc:'한 번 치명상을 막고 최대 체력의 30% 회복.'},
 moon:{name:'달빛 사탕',icon:'🌙',desc:'체력 30% 이하일 때 공격 피해 +50%.'},
 bell:{name:'황금 종',icon:'🔔',desc:'유물 획득 후 적 25마리 처치할 때마다 충격파.'},
 rainbow:{name:'무지개 보석',icon:'🌈',desc:'보유 기본 스킬 1종마다 공격 피해 +2% (최대 +30%).'},
 wings:{name:'요정의 날개',icon:'🪽',desc:'이동 속도 +15%, 설탕과 디저트 자석 범위 +45.'}
};
const campaign=(()=>{
 let next=0,boss=null,hazards=[],projectiles=[],volleys=[],relics=[],pending=0,options=[],spent=false,bellKills=0,bellPending=false,finalDefeated=false,defeated=0;
 const hasRelic=k=>relics.includes(k);
 function reset(){next=0;boss=null;hazards=[];projectiles=[];volleys=[];relics=[];pending=0;options=[];spent=false;bellKills=0;bellPending=false;finalDefeated=false;defeated=0;renderRelics();}
 function renderRelics(){const el=$('relicSlots');el.innerHTML=Array.from({length:2},(_,i)=>{const k=relics[i],r=RELICS[k];return r?'<span class="relic-slot owned" title="'+r.name+' · '+r.desc+(k==='candle'&&spent?' (사용 완료)':'')+'">'+r.icon+'</span>':'<span class="relic-slot" title="후반 보상">◇</span>';}).join('');$('relicCount').textContent=relics.length+' / 2';}
 function spawnBoss(spec){
  const x=clamp(p.x+((p.x<WORLD_W/2)?190:-190),spec.r,WORLD_W-spec.r),y=clamp(p.y-100,spec.r,WORLD_H-spec.r);
  boss={...spec,boss:true,tier:0,x,y,max:spec.hp,hp:spec.hp,phase:0,attackTimer:2.3,volleyTimer:1.8,volleyCount:0,slow:0};
  enemies.push(boss);progress.discover('boss',spec.id);say('⚠ '+spec.name+' 등장!');sound.event('level');
 }
 function queueVolley(e){
  const target=Math.atan2(p.y-e.y,p.x-e.x),n=e.volleyCount++,rage=e.final&&e.hp<=e.max*.5;
  let angles=[],speed=130,r=6;
  if(e.id==='berryKing'){angles=Array.from({length:8},(_,i)=>i*Math.PI/4+n*.23);speed=115;}
  else if(e.id==='chocoLord'){angles=Array.from({length:7},(_,i)=>target+(i-3)*.20);speed=175;r=7;}
  else if(e.id==='mintElite'){angles=Array.from({length:6},(_,i)=>n*.38+i*Math.PI/3);speed=205;r=5;}
  else if(n%2===0){angles=Array.from({length:rage?16:12},(_,i)=>i*2*Math.PI/(rage?16:12)+n*.19);speed=rage?185:150;r=6;}
  else{angles=Array.from({length:rage?9:7},(_,i)=>target+(i-(rage?4:3))*.19);speed=rage?225:190;r=6;}
  volleys.push({boss:e,angles,speed,r,left:.65,damage:e.damage*.55,color:e.id==='mintElite'?'#8ce9f7':e.final?'#ffadf3':'#ffd06f'});
 }
 function updateProjectiles(dt){
  for(let i=volleys.length-1;i>=0;i--){const v=volleys[i];v.left-=dt;if(v.left>0)continue;volleys.splice(i,1);if(v.boss!==boss)continue;
   for(const ang of v.angles){if(projectiles.length>=180)break;projectiles.push({x:boss.x+Math.cos(ang)*(boss.r+12),y:boss.y+Math.sin(ang)*(boss.r+12),vx:Math.cos(ang)*v.speed,vy:Math.sin(ang)*v.speed,r:v.r,damage:v.damage,color:v.color,life:4.5});}
  }
  for(let i=projectiles.length-1;i>=0;i--){const q=projectiles[i];q.x+=q.vx*dt;q.y+=q.vy*dt;q.life-=dt;if(q.life<=0||q.x<0||q.x>WORLD_W||q.y<0||q.y>WORLD_H){projectiles.splice(i,1);continue;}if(dist(q.x-p.x,q.y-p.y)<q.r+12){hurt(q.damage);projectiles.splice(i,1);}}
 }
 function tick(dt){
  if(!boss&&next<BOSS_SCHEDULE.length&&elapsed>=BOSS_SCHEDULE[next].at){spawnBoss(BOSS_SCHEDULE[next++]);}
  if(boss&&boss.hp>0){
   if(dist(boss.x-p.x,boss.y-p.y)>650){boss.x=clamp(p.x+(p.x<WORLD_W/2?250:-250),boss.r,WORLD_W-boss.r);boss.y=clamp(p.y-120,boss.r,WORLD_H-boss.r);}
   boss.volleyTimer-=dt;if(boss.volleyTimer<=0){queueVolley(boss);boss.volleyTimer=boss.final&&boss.hp<=boss.max*.5?2.15:boss.id==='berryKing'?4.2:boss.id==='chocoLord'?3.2:2.65;}boss.attackTimer-=dt;
   if(boss.attackTimer<=0){boss.attackTimer=boss.interval;hazards.push({x:p.x,y:p.y,r:boss.radius,left:1.15,life:1.15,damage:boss.damage});if(boss.final){for(const dx of [-140,140])hazards.push({x:clamp(p.x+dx,10,WORLD_W-10),y:p.y,r:70,left:1.65,life:1.65,damage:boss.damage*.8});}}
  }
  for(let i=hazards.length-1;i>=0;i--){const q=hazards[i];q.left-=dt;if(q.left<=0){if(dist(p.x-q.x,p.y-q.y)<q.r+12)hurt(q.damage);fx.push({x:q.x,y:q.y,r:8,max:q.r,life:.35,total:.35,c:'#ff7e87'});hazards.splice(i,1);}}
  updateProjectiles(dt);if(bellPending){bellPending=false;pulse(135,7,'#ffda76');}
 }
 function killed(e){
  if(hasRelic('bell')&&++bellKills>=25){bellKills=0;bellPending=true;}
  if(!e.boss)return false;
  defeated++;boss=null;hazards=[];projectiles=[];volleys=[];progress.discover('boss',e.id);
  if(e.final){finalDefeated=true;return true;}
  p.hp=Math.min(p.maxHp,p.hp+p.maxHp*.18);xp+=8+defeated*5;
  for(let i=0;i<8;i++)spawnDessert(clamp(e.x+Math.cos(i*Math.PI/4)*30,15,WORLD_W-15),clamp(e.y+Math.sin(i*Math.PI/4)*30,15,WORLD_H-15),0);
  if(e.relic&&elapsed>=600&&stageFor(level)>=5&&relics.length+pending<2)pending++;
  say(e.name+' 격파!');sound.event('chest');return true;
 }
 function offer(){if(!pending||relics.length>=2||state!=='run')return false;options=Object.keys(RELICS).filter(k=>!relics.includes(k));for(let i=options.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[options[i],options[j]]=[options[j],options[i]];}options=options.slice(0,3);setState('relic');return true;}
 function renderOffer(){const root=$('choices');root.innerHTML='';options.forEach((k,i)=>{const r=RELICS[k],btn=document.createElement('button');btn.className='choice-card evolution';btn.style.setProperty('--order',i);btn.innerHTML='<div class="choice-row"><div class="choice-rarity">유물 <span class="choice-key">'+(i+1)+'</span></div><div class="choice-icon">'+r.icon+'</div><div class="choice-meta"><strong>'+r.name+'</strong><small>'+r.desc+'</small></div></div>';btn.onclick=()=>choose(i);root.append(btn);});}
 function choose(i){if(state!=='relic'||!pending||relics.length>=2||!options[i])return;const k=options[i];if(relics.includes(k))return;relics.push(k);pending--;options=[];progress.discover('relic',k);renderRelics();sound.event('evolve');setState('run');checkLevel();sync();}
 function hurt(n){if(p.inv>0||p.hp<=0)return;if(hasRelic('feather')&&Math.random()<.2){p.inv=.35;say('회피!');return;}p.hp-=n*(1-lv('shield')*.08);p.inv=.7;juice.playerHit();sound.event('hurt');if(p.hp<=0&&hasRelic('candle')&&!spent){spent=true;p.hp=p.maxHp*.3;p.inv=2;renderRelics();say('불멸의 촛불!');}}
 function damageFactor(){return (hasRelic('crown')?1+Math.min(5,evolved.size)*.1:1)*(hasRelic('moon')&&p.hp/p.maxHp<=.3?1.5:1)*(hasRelic('rainbow')?1+Math.min(15,Object.keys(build).filter(k=>!skills[k]?.fusion).length)*.02:1);}
 function renderWorld(ctx){for(const q of hazards){ctx.save();ctx.fillStyle='#ed58684d';ctx.strokeStyle='#b72f4d';ctx.lineWidth=3;ctx.beginPath();ctx.arc(q.x,q.y,q.r,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(q.x,q.y,q.r*Math.max(0,1-q.left/q.life),0,Math.PI*2);ctx.stroke();ctx.restore();}if(boss){ctx.save();ctx.strokeStyle='#ffe17d';ctx.lineWidth=3;ctx.beginPath();ctx.arc(boss.x,boss.y,boss.r+5,0,Math.PI*2);ctx.stroke();ctx.restore();}}
 function drawBoss(ctx,e){
  ctx.save();ctx.translate(e.x,e.y);const r=e.r;
  ctx.strokeStyle='#ffe17d';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,r+8,0,Math.PI*2);ctx.stroke();
  ctx.fillStyle='#ffdf89';ctx.strokeStyle='#754258';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-r*.66,-r*.82);ctx.lineTo(-r*.85,-r*1.43);ctx.lineTo(-r*.3,-r*1.18);ctx.lineTo(0,-r*1.65);ctx.lineTo(r*.3,-r*1.18);ctx.lineTo(r*.85,-r*1.43);ctx.lineTo(r*.66,-r*.82);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.font='bold '+Math.round(r*.56)+'px system-ui';ctx.textAlign='center';ctx.fillText(e.icon,0,-r*.5);
  ctx.font='bold 14px system-ui';ctx.lineWidth=4;ctx.strokeStyle='#432638';ctx.fillStyle='#fff2bb';ctx.strokeText(e.name,0,-r*1.85);ctx.fillText(e.name,0,-r*1.85);
  if(e.final&&e.hp<=e.max*.5){ctx.font='bold 12px system-ui';ctx.strokeText('격노',0,r+24);ctx.fillStyle='#ff81a8';ctx.fillText('격노',0,r+24);}
  ctx.restore();
 }
 function drawProjectiles(ctx){
  ctx.save();for(const v of volleys){if(v.boss!==boss)continue;ctx.strokeStyle='#fff1b6';ctx.lineWidth=2;ctx.setLineDash([5,5]);ctx.globalAlpha=.75;for(const ang of v.angles){ctx.beginPath();ctx.moveTo(boss.x+Math.cos(ang)*boss.r,boss.y+Math.sin(ang)*boss.r);ctx.lineTo(boss.x+Math.cos(ang)*(boss.r+65),boss.y+Math.sin(ang)*(boss.r+65));ctx.stroke();}}
  ctx.globalAlpha=1;ctx.setLineDash([]);for(const q of projectiles){ctx.beginPath();ctx.arc(q.x,q.y,q.r+2,0,Math.PI*2);ctx.fillStyle='#60314e';ctx.fill();ctx.beginPath();ctx.arc(q.x,q.y,q.r,0,Math.PI*2);ctx.fillStyle=q.color;ctx.fill();ctx.strokeStyle='#fff8ef';ctx.lineWidth=1.5;ctx.stroke();}ctx.restore();
 }
 function sync(){const bar=$('bossHud');bar.hidden=!boss;if(boss){$('bossName').textContent=boss.icon+' '+boss.name;$('bossHp').style.width=Math.max(0,boss.hp/boss.max*100)+'%';$('bossValue').textContent=Math.max(0,Math.ceil(boss.hp))+' / '+boss.max;}$('nextBoss').textContent=boss?'보스 전투 중':next<BOSS_SCHEDULE.length?'다음 보스 '+Math.max(0,Math.ceil(BOSS_SCHEDULE[next].at-elapsed))+'초':'최종 전투';}
 return {reset,tick,killed,offer,renderOffer,choose,hurt,damageFactor,renderWorld,drawBoss,drawProjectiles,sync,hasRelic, speed:()=>hasRelic('wings')?1.15:1,magnet:()=>hasRelic('wings')?45:0,haste:()=>hasRelic('crystal')?1.25:1,won:()=>finalDefeated,summary:()=>({bosses:defeated,relics:[...relics]})};
})();
