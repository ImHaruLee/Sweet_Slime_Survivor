/* Bosses follow cumulative kills; each drops a distinct relic chest. */
const RUN_DURATION=900; // Difficulty scaling cap, not a victory timer.
const BOSS_KILL_INTERVAL=3000, MAX_RELICS=2;
const BOSS_SCHEDULE=[
 {id:'berryKing',name:'거대 딸기 슬라임',icon:'🍓',atKills:BOSS_KILL_INTERVAL*1,r:76,hp:900,speed:44,damage:20,color:'#e56b99',radius:95,interval:3.8,patternLabel:'12방향 원형 탄막'},
 {id:'chocoLord',name:'초콜릿 골렘 슬라임',icon:'🍫',atKills:BOSS_KILL_INTERVAL*2,r:84,hp:4000,speed:45,damage:30,color:'#986346',radius:120,interval:3.4,patternLabel:'9발 조준 부채꼴 탄막'},
 {id:'mintElite',name:'민트 기사 슬라임',icon:'🌿',atKills:BOSS_KILL_INTERVAL*3,r:64,hp:6500,speed:85,damage:34,color:'#4cbf9b',radius:105,interval:3,patternLabel:'10방향 회전 교차 탄막'},
 {id:'puddingTitan',name:'거대 푸딩 슬라임',icon:'🍮',atKills:BOSS_KILL_INTERVAL*4,r:92,hp:11000,speed:38,damage:35,color:'#d9a34d',radius:130,interval:3.5,patternLabel:'8방향 이중 탄막 · 연속 충격파'},
 {id:'sodaDragon',name:'탄산 소다 슬라임',icon:'🫧',atKills:BOSS_KILL_INTERVAL*5,r:80,hp:18000,speed:76,damage:36,color:'#79b8ee',radius:110,interval:2.9,patternLabel:'나선형 기포 탄막 · 3연속 추적 범위'},
 {id:'macaronWitch',name:'마카롱 마법 슬라임',icon:'🍬',atKills:BOSS_KILL_INTERVAL*6,r:88,hp:27000,speed:60,damage:38,color:'#b78fdf',radius:125,interval:3.0,patternLabel:'양방향 부채꼴 탄막 · 십자 마법진'},
 {id:'waferGuardian',name:'황금 웨하스 슬라임',icon:'🧇',atKills:BOSS_KILL_INTERVAL*7,r:98,hp:40000,speed:50,damage:40,color:'#d9ae62',radius:150,interval:3.2,patternLabel:'16방향 교대 탄막 · 주변 4방향 충격파'},
 {id:'cakeQueen',name:'케이크 여왕 슬라임',icon:'👑',atKills:BOSS_KILL_INTERVAL*8,r:104,hp:55000,speed:54,damage:42,color:'#d38adf',radius:145,interval:3.1,final:true,patternLabel:'18방향·11발 교대 / 50% 이하 24방향·13발 격노'}
];
const CAMPAIGN_STAGES=[
 {name:'딸기 설탕 평원',palette:['#f4d9ba','#f9e3c8'],accent:'#d99b86',enemy:0},
 {name:'초콜릿 요새',palette:['#d4b49e','#e8ccb3'],accent:'#a77c68',enemy:4},
 {name:'민트 정원',palette:['#c5e3d2','#deefe0'],accent:'#79aa96',enemy:3},
 {name:'캐러멜 푸딩 호수',palette:['#f1d6a1','#fae9bc'],accent:'#ce9d53',enemy:2},
 {name:'탄산 소다 협곡',palette:['#c5dfef','#e0effa'],accent:'#83b7d3',enemy:7},
 {name:'마카롱 마법 숲',palette:['#e0c8eb','#f3e1f5'],accent:'#b694cd',enemy:1},
 {name:'황금 웨하스 성채',palette:['#e5cd9d','#f5e4b8'],accent:'#bc9b5b',enemy:6},
 {name:'케이크 왕궁',palette:['#ebc5d7','#f9e2eb'],accent:'#ce8eaf',enemy:8}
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
 let next=0,boss=null,hazards=[],projectiles=[],volleys=[],relics=[],relicChests=[],pending=null,options=[],replacement=null,spent=false,bellKills=0,bellPending=false,finalDefeated=false,finalCleared=false,finalEncounter=false,defeated=0,warned=-1,warnLeft=0,slowT=0,cheerT=0;
 const hasRelic=k=>relics.includes(k);
 function reset(){next=0;boss=null;hazards=[];projectiles=[];volleys=[];relics=[];relicChests=[];pending=null;options=[];replacement=null;spent=false;bellKills=0;bellPending=false;finalDefeated=false;finalCleared=false;finalEncounter=false;defeated=0;warned=-1;warnLeft=0;slowT=0;cheerT=0;clearFx();renderRelics();}
 /* V25.5 boss show: a 2.4 s WARNING (red edges + banner), the boss drops in from above with a growing shadow and lands with a shake
    that shoves the small fry back; on defeat a white flash, shake, short slow motion and a banner with the reward. */
 const BOSS_WARN=2.4,BOSS_DROP=.75,BOSS_LIFT=320;
 const arena=()=>$('battle').parentElement;
 function pulseClass(el,cls,ms){if(!el)return;el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);clearTimeout(el['_'+cls]);el['_'+cls]=setTimeout(()=>el.classList.remove(cls),ms);}
 function banner(kind,top,title,sub,ms){let el=$('bossBanner');if(!el){el=document.createElement('div');el.id='bossBanner';el.setAttribute('role','status');el.setAttribute('aria-live','assertive');arena().append(el);}
  el.className='boss-banner '+kind;el.innerHTML='<small>'+top+'</small><b>'+title+'</b><span>'+sub+'</span>';void el.offsetWidth;el.classList.add('show');clearTimeout(el._hide);el._hide=setTimeout(()=>el.classList.remove('show'),ms);}
 function clearFx(){const el=$('bossBanner');if(el)el.classList.remove('show');if($('battle'))arena().classList.remove('boss-alert','boss-flash');}
 function warn(spec){banner('warn','WARNING',spec.icon+' '+spec.name,spec.patternLabel,2600);pulseClass(arena(),'boss-alert',BOSS_WARN*1000);sound.event('level');}
 function land(b){b.enter=0;b.lift=0;b.speed=b.baseSpeed;pulseClass($('battle'),'boss-shake',520);sound.event('kill');
  fx.push({x:b.x,y:b.y,r:b.r,max:b.r+200,life:.55,total:.55,c:'#fff0c4'},{x:b.x,y:b.y,r:b.r*.6,max:b.r+120,life:.4,total:.4,c:b.color});
  for(const e of enemies){if(e===b||e.boss)continue;const dx=e.x-b.x,dy=e.y-b.y,d=Math.hypot(dx,dy)||1;if(d<b.r+220){const push=110*(1-d/(b.r+220))+30;e.x=clamp(e.x+dx/d*push,e.r,WORLD_W-e.r);e.y=clamp(e.y+dy/d*push,e.r,WORLD_H-e.r);}}}
 function timeScale(real){if(cheerT>0)cheerT-=real;if(slowT>0){slowT-=real;return .3;}return 1;}

 function renderRelics(){const el=$('relicSlots');el.innerHTML=Array.from({length:MAX_RELICS},(_,i)=>{const k=relics[i],r=RELICS[k];return r?'<span class="relic-slot owned" title="'+r.name+' · '+r.desc+(k==='candle'&&spent?' (사용 완료)':'')+'">'+r.icon+'</span>':'<span class="relic-slot" title="보스 유물 상자">◇</span>';}).join('');$('relicCount').textContent=relics.length+' / '+MAX_RELICS;}
 function spawnBoss(spec){
  if(spec.final)finalEncounter=true;
  const offset=spec.r+170,x=clamp(p.x+(p.x<WORLD_W/2?offset:-offset),spec.r,WORLD_W-spec.r),y=clamp(p.y+(p.y<WORLD_H/2?100:-100),spec.r,WORLD_H-spec.r);
  boss={...spec,boss:true,tier:0,x,y,max:spec.hp,hp:spec.hp,phase:0,attackTimer:2.3+BOSS_DROP,volleyTimer:1.8+BOSS_DROP,volleyCount:0,slow:0,baseSpeed:spec.speed,speed:0,enter:BOSS_DROP,lift:BOSS_LIFT};
  enemies.push(boss);progress.discover('boss',spec.id);say('⚠ '+spec.name+' 등장!');
 }
 /* Is the boss (crown and name included) inside the camera view plus margin m? */
 function bossVisible(e,m){return e.x+e.r+m>camera.x&&e.x-e.r-m<camera.x+W&&e.y+e.r*1.9+m>camera.y&&e.y-e.r-m<camera.y+H;}
 /* Bring a boss the player outran back to just outside the view, on the side with more room, so it walks back in. */
 function leash(e){const gap=e.r+40;e.x=clamp(p.x<WORLD_W/2?camera.x+W+gap:camera.x-gap,e.r,WORLD_W-e.r);e.y=clamp(p.y+(p.y<WORLD_H/2?80:-80),e.r,WORLD_H-e.r);}
 function queueVolley(e){
  const target=Math.atan2(p.y-e.y,p.x-e.x),n=e.volleyCount++,rage=e.final&&e.hp<=e.max*.5;
  let angles=[],speed=145,r=7;
  if(e.id==='berryKing'){angles=Array.from({length:12},(_,i)=>i*Math.PI/6+n*.23);speed=145;}
  else if(e.id==='chocoLord'){angles=Array.from({length:9},(_,i)=>target+(i-4)*.19);speed=190;r=8;}
  else if(e.id==='mintElite'){angles=Array.from({length:10},(_,i)=>n*.38+i*Math.PI/5);speed=225;r=6;}
  else if(e.id==='puddingTitan'){angles=Array.from({length:16},(_,i)=>(i%8)*Math.PI/4+(i>=8?.16:0)+n*.12);speed=160;r=9;}
  else if(e.id==='sodaDragon'){angles=Array.from({length:18},(_,i)=>n*.65+i*Math.PI/9);speed=220;r=6;}
  else if(e.id==='macaronWitch'){angles=Array.from({length:14},(_,i)=>target+(i>=7?Math.PI:0)+(i%7-3)*.20);speed=205;r=7;}
  else if(e.id==='waferGuardian'){angles=Array.from({length:16},(_,i)=>i*Math.PI/8+(n%2)*Math.PI/16);speed=210;r=9;}
  else if(n%2===0){angles=Array.from({length:rage?24:18},(_,i)=>i*2*Math.PI/(rage?24:18)+n*.19);speed=rage?215:175;r=8;}
  else{angles=Array.from({length:rage?13:11},(_,i)=>target+(i-(rage?6:5))*.17);speed=rage?250:215;r=8;}
  volleys.push({boss:e,angles,speed,r,left:.75,damage:e.damage*.55,color:e.id==='mintElite'||e.id==='sodaDragon'?'#8ce9f7':e.id==='macaronWitch'?'#deb1ff':e.final?'#ffadf3':'#ffd06f'});
 }
 function updateProjectiles(dt){
  for(let i=volleys.length-1;i>=0;i--){const v=volleys[i];v.left-=dt;if(v.left>0)continue;volleys.splice(i,1);if(v.boss!==boss)continue;
   for(const ang of v.angles){if(projectiles.length>=180)break;projectiles.push({x:boss.x+Math.cos(ang)*(boss.r+12),y:boss.y+Math.sin(ang)*(boss.r+12),vx:Math.cos(ang)*v.speed,vy:Math.sin(ang)*v.speed,r:v.r,damage:v.damage,color:v.color,life:4.5});}
  }
  for(let i=projectiles.length-1;i>=0;i--){const q=projectiles[i];q.x+=q.vx*dt;q.y+=q.vy*dt;q.life-=dt;if(q.life<=0||q.x<0||q.x>WORLD_W||q.y<0||q.y>WORLD_H){projectiles.splice(i,1);continue;}if(dist(q.x-p.x,q.y-p.y)<q.r+12){hurt(q.damage);projectiles.splice(i,1);}}
 }
 function tick(dt){
  if(!boss&&next<BOSS_SCHEDULE.length&&cheerT<=0){
   if(warned!==next&&kills>=BOSS_SCHEDULE[next].atKills){warned=next;warnLeft=BOSS_WARN;if(typeof bossArt!=='undefined')bossArt.prepare(BOSS_SCHEDULE[next].id);warn(BOSS_SCHEDULE[next]);}
   else if(warned===next){warnLeft=Math.max(0,warnLeft-dt);if(warnLeft<=0)spawnBoss(BOSS_SCHEDULE[next++]);}
  }
  if(boss&&boss.enter>0){boss.enter-=dt;const u=1-Math.max(0,boss.enter/BOSS_DROP);boss.lift=BOSS_LIFT*(1-u*u);/* falls from rest and speeds up into the landing */boss.speed=0;if(boss.enter<=0)land(boss);}
  else if(boss&&boss.hp>0){
   if(dist(boss.x-p.x,boss.y-p.y)>650&&!bossVisible(boss,60))leash(boss);
   boss.volleyTimer-=dt;if(boss.volleyTimer<=0){queueVolley(boss);boss.volleyTimer=boss.final&&boss.hp<=boss.max*.5?1.8:boss.id==='berryKing'?3.5:boss.id==='chocoLord'?2.8:2.3;}boss.attackTimer-=dt;
   if(boss.attackTimer<=0){boss.attackTimer=boss.final&&boss.hp<=boss.max*.5?boss.interval*.8:boss.interval;hazards.push({x:p.x,y:p.y,r:boss.radius,left:1.15,life:1.15,damage:boss.damage});if(boss.id==='puddingTitan'){hazards.push({x:p.x,y:p.y,r:boss.radius+45,left:1.85,life:1.85,damage:boss.damage*.7});}
   else if(boss.id==='sodaDragon'){const a=Math.atan2(p.y-boss.y,p.x-boss.x);for(let j=1;j<=2;j++){const x=clamp(p.x+Math.cos(a)*j*88,10,WORLD_W-10),y=clamp(p.y+Math.sin(a)*j*88,10,WORLD_H-10);hazards.push({x,y,r:70,left:1.15+j*.35,life:1.15+j*.35,damage:boss.damage*.7});}}
   else if(boss.id==='macaronWitch'||boss.id==='waferGuardian'){const gap=boss.id==='macaronWitch'?115:180;for(const [dx,dy] of [[gap,0],[-gap,0],[0,gap],[0,-gap]])hazards.push({x:clamp(p.x+dx,10,WORLD_W-10),y:clamp(p.y+dy,10,WORLD_H-10),r:boss.id==='macaronWitch'?55:82,left:1.55,life:1.55,damage:boss.damage*.7});}
   if(boss.final){for(const dx of [-180,180])hazards.push({x:clamp(p.x+dx,10,WORLD_W-10),y:p.y,r:90,left:1.65,life:1.65,damage:boss.damage*.8});}}
  }
  for(let i=hazards.length-1;i>=0;i--){const q=hazards[i];q.left-=dt;if(q.left<=0){if(dist(p.x-q.x,p.y-q.y)<q.r+12)hurt(q.damage);fx.push({x:q.x,y:q.y,r:8,max:q.r,life:.35,total:.35,c:'#ff7e87'});hazards.splice(i,1);}}
  updateProjectiles(dt);if(bellPending){bellPending=false;pulse(135,7,'#ffda76');}
 }
 function cakeReward(n){let c=5;for(let k=1;k<n;k++)c+=k+2;return c;}
 function killed(e){
  if(hasRelic('bell')&&++bellKills>=25){bellKills=0;bellPending=true;}
  if(!e.boss)return false;
  defeated++;boss=null;hazards=[];projectiles=[];volleys=[];progress.discover('boss',e.id);
  slowT=.9;cheerT=1.6;pulseClass(arena(),'boss-flash',460);pulseClass($('battle'),'boss-shake',520);sound.event('evolve');
  for(let i=0;i<3;i++)fx.push({x:e.x,y:e.y,r:e.r*(.4+i*.3),max:e.r+140+i*90,life:.5+i*.2,total:.5+i*.2,c:i===1?'#fff6d8':e.color});
  if(e.final){finalCleared=true;finalDefeated=true;clearFx();say('달콤한 왕국에 평화가 찾아왔어요!');return true;}
  relicChests.push({x:clamp(e.x,32,WORLD_W-32),y:clamp(e.y,32,WORLD_H-32)});
  p.hp=Math.min(p.maxHp,p.hp+p.maxHp*.18);xp+=8+defeated*5;
  /* reward: a whole-cake party that grows with every boss: 5, 8, 12, 17, 23 ... (+3, +4, +5, ...). Each pair dropped into the
     stomach digests for the big XP bonus. The cakes pop out in a spiral around the boss so they do not pile on each other. */
  const cakes=cakeReward(defeated);
  for(let i=0;i<cakes;i++){const a=i*2.39996,d=62+58*Math.sqrt(i);spawnDessert(clamp(e.x+Math.cos(a)*d,40,WORLD_W-40),clamp(e.y+Math.sin(a)*d,40,WORLD_H-40),5);}
  banner('win','BOSS CLEAR',e.icon+' '+e.name+' 격파!','STAGE '+stage()+' · '+CAMPAIGN_STAGES[stage()-1].name+' · 홀케이크 ×'+cakes+' · 유물 상자',2400);
  lootText.push({x:p.x,y:p.y-55,text:'STAGE '+stage()+' · '+CAMPAIGN_STAGES[stage()-1].name,life:3,total:3});
  say('다음 스테이지: '+CAMPAIGN_STAGES[stage()-1].name+' · 홀케이크 '+cakes+'개와 유물 상자');sound.event('chest');return true;

 }
 function offer(){if(pending||state!=='run'||cheerT>0)return false;const i=relicChests.findIndex(q=>dist(p.x-q.x,p.y-q.y)<42);if(i<0)return false;pending=relicChests.splice(i,1)[0];replacement=null;fx.push({x:pending.x,y:pending.y,r:12,max:90,life:.65,total:.65,c:'#ffe496'});sound.event('chest');options=Object.keys(RELICS).filter(k=>!relics.includes(k));for(let i=options.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[options[i],options[j]]=[options[j],options[i]];}options=options.slice(0,3);setState('relic');return true;}
 function relicCard(k,i,replace){const r=RELICS[k],btn=document.createElement('button');btn.type='button';btn.className='choice-card '+(replace?'rare':'evolution');btn.style.setProperty('--order',i);btn.setAttribute('aria-label',(replace?'교체할 유물: ':'선택할 유물: ')+r.name);btn.innerHTML='<div class="choice-row"><div class="choice-rarity">'+(replace?'교체 대상':'유물')+' <span class="choice-key">'+(i+1)+'</span></div><div class="choice-icon">'+r.icon+'</div><div class="choice-meta"><strong>'+r.name+'</strong><small>'+r.desc+(k==='candle'&&spent?' (이번 판 사용 완료)':'')+'</small></div></div>';btn.onclick=()=>{if(replace?replacement!==null&&relics[i]===k:replacement===null&&options[i]===k)choose(i);};return btn;}
 function renderOffer(){const root=$('choices'),full=relics.length>=MAX_RELICS,replace=replacement!==null;root.innerHTML='';root.classList.toggle('relic-replacing',replace);$('ot').textContent=replace?'✦ 교체할 유물 선택':'✦ 유물 선택';$('od').textContent=replace?RELICS[replacement].icon+' '+RELICS[replacement].name+' 획득 · 내보낼 기존 유물 1개를 선택하세요.':full?'유물 2개 보유 중 · 새 유물을 고른 후 교체할 유물을 선택하세요.':'유물 3개 중 하나를 선택하거나 건너뛸 수 있어요. (최대 2개)';$('relicSkip').hidden=false;$('relicSkip').onclick=skip;$('relicBack').hidden=!replace;$('relicBack').onclick=back;const list=replace?relics:options;list.forEach((k,i)=>root.append(relicCard(k,i,replace)));}
 function finishOffer(){pending=null;options=[];replacement=null;$('choices').classList.remove('relic-replacing');setState('run');checkLevel();sync();}
 function acquire(k,i){if(relics.includes(k))return false;if(i===undefined){if(relics.length>=MAX_RELICS)return false;relics.push(k);}else{if(!Number.isInteger(i)||i<0||i>=relics.length)return false;if(relics[i]==='bell'){bellKills=0;bellPending=false;}relics[i]=k;}if(k==='bell'){bellKills=0;bellPending=false;}/* Candle's once-per-run guard is not refreshed by swapping. */progress.discover('relic',k);renderRelics();sound.event('evolve');finishOffer();return true;}
 function choose(i){if(state!=='relic'||!pending||!Number.isInteger(i)||i<0)return false;if(replacement!==null){if(i>=relics.length)return false;return acquire(replacement,i);}const k=options[i];if(!k||relics.includes(k))return false;if(relics.length>=MAX_RELICS){replacement=k;renderOffer();return true;}return acquire(k);}
 function back(){if(state!=='relic'||!pending||replacement===null)return false;replacement=null;renderOffer();return true;}
 function skip(){if(state!=='relic'||!pending)return false;finishOffer();return true;}
 function hurt(n){if(finalCleared||p.inv>0||p.hp<=0)return;if(hasRelic('feather')&&Math.random()<.2){p.inv=.35;say('회피!');return;}p.hp-=n*(1-Math.min(.6,plv('shield')*.08));/* absorbed + regrown shield can reach Lv.10: cap damage reduction at 60% */p.inv=.7;juice.playerHit();sound.event('hurt');if(p.hp<=0&&hasRelic('candle')&&!spent){spent=true;p.hp=p.maxHp*.3;p.inv=2;renderRelics();say('불멸의 촛불!');}}
 function damageFactor(){return (hasRelic('crown')?1+Math.min(5,evolved.size)*.1:1)*(hasRelic('moon')&&p.hp/p.maxHp<=.3?1.5:1)*(hasRelic('rainbow')?1+Math.min(15,Object.keys(build).filter(k=>!skills[k]?.fusion).length)*.02:1);}
 function drawRelicChests(ctx){
  const time=performance.now()/1000;
  for(const q of relicChests){if(q.x<camera.x-80||q.x>camera.x+W+80||q.y<camera.y-80||q.y>camera.y+H+100)continue;
   ctx.save();ctx.translate(q.x,q.y);const phase=juice.reduced?0:Math.sin(time*3)*.5+.5;
   const glow=ctx.createRadialGradient(0,0,8,0,0,58);glow.addColorStop(0,'#fff1a8aa');glow.addColorStop(1,'#ffd65c00');ctx.fillStyle=glow;ctx.fillRect(-58,-58,116,116);
   const beam=ctx.createLinearGradient(0,-94,0,10);beam.addColorStop(0,'#ffe08400');beam.addColorStop(1,'#ffe08488');ctx.fillStyle=beam;ctx.beginPath();ctx.moveTo(-8,10);ctx.lineTo(-22,-94);ctx.lineTo(22,-94);ctx.lineTo(8,10);ctx.closePath();ctx.fill();
   ctx.strokeStyle='#ffdf82';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,15,30+phase*3,10,0,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#56355a66';ctx.beginPath();ctx.ellipse(0,16,28,7,0,0,Math.PI*2);ctx.fill();
   const body=ctx.createLinearGradient(0,-16,0,18);body.addColorStop(0,'#c28bf0');body.addColorStop(.5,'#8353b4');body.addColorStop(1,'#593777');ctx.fillStyle=body;ctx.strokeStyle='#ffe3a1';ctx.lineWidth=3;ctx.fillRect(-25,-8,50,27);ctx.strokeRect(-25,-8,50,27);
   ctx.fillStyle='#ac75d8';ctx.beginPath();ctx.moveTo(-27,-8);ctx.quadraticCurveTo(-27,-24,-12,-24);ctx.lineTo(12,-24);ctx.quadraticCurveTo(27,-24,27,-8);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.fillStyle='#ffdb77';ctx.fillRect(-19,-8,5,26);ctx.fillRect(14,-8,5,26);ctx.fillRect(-5,-9,10,13);ctx.strokeStyle='#fff5ca';ctx.lineWidth=1.5;ctx.strokeRect(-5,-9,10,13);
   ctx.fillStyle='#f4d8ff';ctx.beginPath();ctx.moveTo(0,-15);ctx.lineTo(7,-7);ctx.lineTo(0,1);ctx.lineTo(-7,-7);ctx.closePath();ctx.fill();ctx.stroke();
   for(let i=0;i<5;i++){const ang=i*Math.PI*2/5+(juice.reduced?0:time*.8),x=Math.cos(ang)*38,y=-8+Math.sin(ang)*30,sz=3+phase*2;ctx.fillStyle=i%2?'#fff9e1':'#ffdf83';ctx.beginPath();ctx.moveTo(x,y-sz);ctx.lineTo(x+sz*.38,y-sz*.38);ctx.lineTo(x+sz,y);ctx.lineTo(x+sz*.38,y+sz*.38);ctx.lineTo(x,y+sz);ctx.lineTo(x-sz*.38,y+sz*.38);ctx.lineTo(x-sz,y);ctx.lineTo(x-sz*.38,y-sz*.38);ctx.closePath();ctx.fill();}
   ctx.font='bold 14px Jua,system-ui';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#593777';ctx.fillStyle='#fff4b6';ctx.strokeText('유물 상자',0,-37);ctx.fillText('유물 상자',0,-37);ctx.restore();
  }
 }
 function drawRelicMarkers(ctx,x,y,w,h){for(const q of relicChests){const xx=x+q.x/WORLD_W*w,yy=y+q.y/WORLD_H*h;ctx.save();ctx.fillStyle='#e6b2ff';ctx.strokeStyle='#ffe18a';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(xx,yy-4);ctx.lineTo(xx+4,yy);ctx.lineTo(xx,yy+4);ctx.lineTo(xx-4,yy);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}}
 function renderWorld(ctx){for(const q of hazards){ctx.save();ctx.fillStyle='#ed58684d';ctx.strokeStyle='#b72f4d';ctx.lineWidth=3;ctx.beginPath();ctx.arc(q.x,q.y,q.r,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(q.x,q.y,q.r*Math.max(0,1-q.left/q.life),0,Math.PI*2);ctx.stroke();ctx.restore();}if(boss){ctx.save();if(boss.enter>0){const f=boss.enter/BOSS_DROP;ctx.fillStyle='rgba(70,30,60,'+(.45-.3*f)+')';ctx.beginPath();ctx.ellipse(boss.x,boss.y+boss.r*.75,boss.r*(1.1-.6*f),boss.r*(.32-.18*f),0,0,Math.PI*2);ctx.fill();}else{ctx.strokeStyle='#ffe17d';ctx.lineWidth=3;ctx.beginPath();ctx.arc(boss.x,boss.y,boss.r+5,0,Math.PI*2);ctx.stroke();}ctx.restore();}}
 function drawBoss(ctx,e,customArt=false){
  ctx.save();ctx.translate(e.x,e.y-(e.lift||0));const r=e.r;
  if(!customArt){ctx.strokeStyle='#ffe17d';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,r+8,0,Math.PI*2);ctx.stroke();
  // All bosses retain the same round slime body. Distinct dessert accessories sit on its head.
  ctx.strokeStyle='#754258';ctx.lineWidth=2;
  if(e.id==='puddingTitan'){
   ctx.fillStyle='#c47a39';ctx.beginPath();ctx.ellipse(0,-r*.83,r*.55,r*.19,0,0,Math.PI*2);ctx.fill();ctx.stroke();
   ctx.fillStyle='#ffe6a6';ctx.beginPath();ctx.ellipse(-r*.15,-r*.9,r*.23,r*.055,-.1,0,Math.PI*2);ctx.fill();
  }else if(e.id==='sodaDragon'){
   for(const [x,y,s] of [[-.34,-1.02,.18],[.09,-1.25,.23],[.37,-.91,.15]]){ctx.fillStyle='#c9f0ff';ctx.strokeStyle='#f4fcff';ctx.beginPath();ctx.arc(x*r,y*r,s*r,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#ffffffbb';ctx.beginPath();ctx.arc((x-s*.28)*r,(y-s*.28)*r,s*r*.25,0,Math.PI*2);ctx.fill();}
  }else if(e.id==='macaronWitch'){
   ctx.fillStyle='#e6a3db';ctx.beginPath();ctx.ellipse(0,-r*.94,r*.42,r*.20,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.strokeStyle='#fff0c9';ctx.lineWidth=r*.085;ctx.beginPath();ctx.moveTo(-r*.36,-r*.94);ctx.lineTo(r*.36,-r*.94);ctx.stroke();ctx.fillStyle='#fff9f4';ctx.beginPath();ctx.ellipse(-r*.14,-r*1.04,r*.13,r*.035,-.12,0,Math.PI*2);ctx.fill();
  }else if(e.id==='waferGuardian'){
   ctx.save();ctx.translate(0,-r*.99);ctx.rotate(-.22);ctx.fillStyle='#ffe2a1';ctx.strokeStyle='#a77748';ctx.lineWidth=r*.025;ctx.fillRect(-r*.29,-r*.23,r*.58,r*.46);ctx.strokeRect(-r*.29,-r*.23,r*.58,r*.46);ctx.beginPath();for(let i=-2;i<=2;i++){ctx.moveTo(i*r*.105,-r*.23);ctx.lineTo(i*r*.105,r*.23);}for(let i=-1;i<=1;i++){ctx.moveTo(-r*.29,i*r*.12);ctx.lineTo(r*.29,i*r*.12);}ctx.stroke();ctx.restore();
  }else{
   ctx.fillStyle='#ffdf89';ctx.beginPath();ctx.moveTo(-r*.66,-r*.82);ctx.lineTo(-r*.85,-r*1.43);ctx.lineTo(-r*.3,-r*1.18);ctx.lineTo(0,-r*1.65);ctx.lineTo(r*.3,-r*1.18);ctx.lineTo(r*.85,-r*1.43);ctx.lineTo(r*.66,-r*.82);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.font='bold '+Math.round(r*.56)+'px system-ui';ctx.textAlign='center';ctx.fillText(e.icon,0,-r*.5);
  }
  }
  ctx.textAlign='center';
  // Put labels and local HP below the body, not over its tall headpiece. The top HUD remains unchanged.
  const labelY=customArt?r*1.06:-r*1.85;
  ctx.font='bold 17px system-ui';ctx.lineWidth=5;ctx.strokeStyle='#432638';ctx.fillStyle='#fff2bb';ctx.strokeText(e.name,0,labelY);ctx.fillText(e.name,0,labelY);
  if(customArt){ctx.fillStyle='#20232d';ctx.fillRect(-r,labelY+7,r*2,5);ctx.fillStyle='#f8a097';ctx.fillRect(-r,labelY+7,r*2*Math.max(0,e.hp/e.max),5);}
  if(e.final&&e.hp<=e.max*.5){ctx.font='bold 12px system-ui';ctx.strokeText('격노',0,customArt?labelY+27:r+24);ctx.fillStyle='#ff81a8';ctx.fillText('격노',0,customArt?labelY+27:r+24);}
  ctx.restore();
 }
 function drawProjectiles(ctx){
  ctx.save();for(const v of volleys){if(v.boss!==boss)continue;ctx.strokeStyle='#fff1b6';ctx.lineWidth=2;ctx.setLineDash([5,5]);ctx.globalAlpha=.75;for(const ang of v.angles){ctx.beginPath();ctx.moveTo(boss.x+Math.cos(ang)*boss.r,boss.y+Math.sin(ang)*boss.r);ctx.lineTo(boss.x+Math.cos(ang)*(boss.r+65),boss.y+Math.sin(ang)*(boss.r+65));ctx.stroke();}}
  ctx.globalAlpha=1;ctx.setLineDash([]);for(const q of projectiles){ctx.beginPath();ctx.arc(q.x,q.y,q.r+2,0,Math.PI*2);ctx.fillStyle='#60314e';ctx.fill();ctx.beginPath();ctx.arc(q.x,q.y,q.r,0,Math.PI*2);ctx.fillStyle=q.color;ctx.fill();ctx.strokeStyle='#fff8ef';ctx.lineWidth=1.5;ctx.stroke();}ctx.restore();
 }
 function stage(){return Math.min(CAMPAIGN_STAGES.length,defeated+1);}
 function sync(){const bar=$('bossHud');bar.hidden=!boss;if(boss){$('bossName').textContent=boss.icon+' '+boss.name;$('bossHp').style.width=Math.max(0,boss.hp/boss.max*100)+'%';$('bossValue').textContent=Math.max(0,Math.ceil(boss.hp))+' / '+boss.max;}const target=BOSS_SCHEDULE[next]?.atKills;const text=boss?'보스 전투 중':finalCleared?'모험 완료!':warnLeft>0?'보스 등장 임박':target?'다음 보스 '+Math.max(0,target-kills).toLocaleString('ko-KR')+'킬':'최종 전투';if($('nextBoss').textContent!==text)$('nextBoss').textContent=text;}
 return {reset,tick,killed,stage,normalSpawnsAllowed:()=>!finalEncounter,timeScale,celebrating:()=>cheerT>0||finalCleared,offer,renderOffer,choose,back,skip,hurt,damageFactor,renderWorld,drawRelicChests,drawRelicMarkers,drawBoss,drawProjectiles,sync,hasRelic, speed:()=>hasRelic('wings')?1.15:1,magnet:()=>hasRelic('wings')?45:0,haste:()=>hasRelic('crystal')?1.25:1,won:()=>finalDefeated,summary:()=>({bosses:defeated,relics:[...relics]})};
})();
