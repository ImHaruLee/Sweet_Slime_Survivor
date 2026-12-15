/* V25: separate, levelled fusion skills. Both ingredients must be Lv.5. */
const fusionExtras=[
 {a:'bolt',b:'cane',name:'왕실 설탕 포격',desc:'긴 사탕 광선으로 관통하고, 체력이 높은 적 주변에 사탕 포탄을 집중 투하.'},
 {a:'nova',b:'bomb',name:'캐러멜 대폭발',desc:'주변과 적 밀집 지점에 대형 폭발.'},
 {a:'orbit',b:'wafer',name:'쿠키 회전 톱니',desc:'큰 톱니 쿠키가 주위를 돌며 베고, 먼 적에게는 톱니 부메랑을 던진다.'},
 {a:'lightning',b:'mintwind',name:'빙뢰 폭풍',desc:'여러 적에게 번개와 냉기 폭발.'},
 {a:'syrup',b:'honey',name:'베리 허니 홍수',desc:'광범위 끈적한 장판을 생성.'},
 {a:'pudding',b:'cherry',name:'체리 푸딩 유성',desc:'강한 적 위로 유성을 떨어뜨려 대형 폭발, 주변 적에게 파편 폭발.'}
];
/* [pattern, cooldown, damage at Lv.1, damage per level, color, falling object (src/skill-fx.js)] by recipe order:
   the six base recipes (index.html), the eight expansion recipes (skill-expansion.js), then fusionExtras above.
   V25.5: five fusions got patterns that match their descriptions (they used to share a generic one):
   sparkBolt (sparkling sugar bolt), cookieStorm, jellyFort, royalBombard, cookieSaw; field fusions aim where their
   description says (choco fondue at the densest spot, golden honey swamp on the slime's path). */
const fusionPatterns=[
 ['sparkBolt',.55,9,1.6,'#b6eaff'],['pulse',1.55,21,5,'#9ae4fa'],['cookieStorm',.2,6,1.2,'#f9d38f'],['fieldDense',2.15,24,6,'#8a5236'],
 ['boomerang',1.05,14,4,'#ffd79a'],['jellyFort',1.1,9,2.5,'#ef9bc2'],['cone',.95,16,4,'#e8a4ff'],['beam',1.15,25,6,'#ff83a4'],
 ['multi',1.45,14,4,'#ffdf88','star'],['fortress',1.25,18,5,'#fff1fd'],['frost',1.5,23,5,'#8de7d9'],['heal',1.6,31,8,'#ffcf77','pudding'],
 ['fieldPath',1.65,21,5,'#e9b93f'],['multi',1.55,20,5,'#f987a6','cherry'],['royalBombard',1.15,22,5,'#ff83a4','shell'],['blast',1.65,27,7,'#f0aa75'],
 ['cookieSaw',1.1,9,2.2,'#f9cc96'],['frost',1.15,24,6,'#b3efff'],['field',1.4,24,6,'#f0a1bc'],['meteor',1.65,34,8,'#ed91ba','meteor']
];
const fusionRecipes=[];
/* V25.5: a passive used as a fusion ingredient is absorbed: its Lv.5 effect stays for the rest of the run.
   The passive can still be offered again from Lv.1, so it can be raised again for another fusion; its new levels add
   on top of the absorbed ones, up to an effective Lv.10. Passive formulas read plv(), offers and fusions read lv(). */
const absorbed={};
/* cookie blades of the cookie fusions: their own spin angles and the saw cookies' cut timer */
const fusionSpin={storm:0,saw:0,sawCut:0};
function resetAbsorbed(){for(const k in absorbed)delete absorbed[k];fusionSpin.storm=fusionSpin.saw=fusionSpin.sawCut=0;if(window.skillFx)skillFx.reset();}
function plv(k){return Math.min(10,(build[k]||0)+(absorbed[k]||0));}
function initFusions(baseRecipes){
 [...baseRecipes,...fusionExtras].forEach((r,i)=>{
  const id='fusion_'+r.a+'_'+r.b,[pattern,cd,base,growth,color,drop]=fusionPatterns[i];
  fusionRecipes.push({...r,id,pattern,cd,base,growth,color,drop});
  skills[id]={name:r.name,icon:skills[r.a].icon,desc:r.desc+' · 합성 Lv.1~5 독립 성장',fusion:true};
 });
}
const fusionInfo=id=>fusionRecipes.find(r=>r.id===id);
const eligibleFusions=()=>fusionRecipes.filter(r=>!lv(r.id)&&lv(r.a)===5&&lv(r.b)===5);
function applyFusion(id){
 const r=fusionInfo(id);if(!r||lv(id)||lv(r.a)!==5||lv(r.b)!==5)return false;
 const consumed=new Set([r.a,r.b]);for(const k of consumed){if(PASSIVE_SKILLS.includes(k))absorbed[k]=(absorbed[k]||0)+lv(k);delete build[k];delete cool[k];}
 shots=shots.filter(q=>!consumed.has(q.source));fields=fields.filter(q=>!consumed.has(q.source));boomerangs=boomerangs.filter(q=>!consumed.has(q.source));
 build[id]=1;cool[id]=0;evolved.add(id);progress.discover('evolution',id);juice.evolve();sound.event('evolve');return true;
}
/* cookies circling the slime for the cookie fusions (drawn and hit-tested like the plain rotating cookies) */
function fusionBlades(){
 const out=[],ls=lv('fusion_orbit_haste'),lw=lv('fusion_orbit_wafer');
 if(ls){const n=5+ls,r=80+ls*7;for(let i=0;i<n;i++){const t=fusionSpin.storm+i*Math.PI*2/n;out.push({x:p.x+Math.cos(t)*r,y:p.y+Math.sin(t)*r,src:'storm'});}}
 if(lw){const n=4+Math.floor(lw/2),r=98+lw*8;for(let i=0;i<n;i++){const t=fusionSpin.saw+i*Math.PI*2/n;out.push({x:p.x+Math.cos(t)*r,y:p.y+Math.sin(t)*r,src:'saw'});}}
 return out;
}
const bladeHits=(src,reach,amount)=>{for(const b of fusionBlades())if(b.src===src)for(const e of [...enemies])if(e.hp>0&&dist(e.x-b.x,e.y-b.y)<e.r+reach)damage(e,amount,b.x,b.y);};
/* something falls on (x, y) and then hits there (src/skill-fx.js draws it; without it the hit is immediate) */
function fusionDrop(kind,x,y,delay,r,color,hit){if(window.skillFx)skillFx.drop({kind,x,y,delay,r,color,spin:kind==='shell'?6:0,onLand:hit});else hit();}
function fusionAttacks(dt){
 const haste=(1+plv('haste')*.15)*campaign.haste();
 fusionSpin.storm+=dt*7.2;fusionSpin.saw+=dt*3.4;
 /* the saw cookies cut on their own fast timer, separate from the saw-boomerang throw below */
 const lw=lv('fusion_orbit_wafer');if(lw){fusionSpin.sawCut-=dt;if(fusionSpin.sawCut<=0){fusionSpin.sawCut=.2/haste;const r=fusionInfo('fusion_orbit_wafer');bladeHits('saw',17,(r.base+(lw-1)*r.growth)*.5);}}
 for(const r of fusionRecipes){const l=lv(r.id);if(!l)continue;cool[r.id]=(cool[r.id]||0)-dt;if(cool[r.id]>0)continue;
  const targets=nearest(p.x,p.y,18,520),target=targets[0];if(!target)continue;
  const n=r.base+(l-1)*r.growth,range=150+l*16;cool[r.id]=r.cd/haste;
  const blast=(e,rr,damage=n,slow=0)=>area(e.x,e.y,rr,damage,r.color,slow);
  const strongest=()=>targets.reduce((a,b)=>a.hp>=b.hp?a:b);
  if(r.pattern==='sparkBolt'){
   /* sugar bolts charged with lightning: each hit chains to nearby enemies (the chain is handled where shots hit, index.html) */
   const k=2+Math.floor(l/2);for(const e of targets.slice(0,k)){const dx=e.x-p.x,dy=e.y-p.y,d=dist(dx,dy)||1;shots.push({source:r.id,x:p.x,y:p.y,vx:dx/d*430,vy:dy/d*430,damage:n,life:1.8,chain:k,chainDamage:n*.7});}
  }
  else if(r.pattern==='cookieStorm'){bladeHits('storm',14,n);}
  else if(r.pattern==='cookieSaw'){
   /* toss spinning saw cookies at the farthest enemies in reach */
   const far=[...targets].sort((a,b)=>dist(b.x-p.x,b.y-p.y)-dist(a.x-p.x,a.y-p.y)).slice(0,2);
   for(const e of far){const a=Math.atan2(e.y-p.y,e.x-p.x);boomerangs.push({source:r.id,x:p.x,y:p.y,vx:Math.cos(a)*400,vy:Math.sin(a)*400,age:0,damage:n,r:18+l*2,hit:new Set(),back:false,saw:true});}
  }
  else if(r.pattern==='jellyFort'){
   /* big jelly mines on the slime's path (no stacking while standing still): they blow up wide and slow for long */
   if(!fields.some(f=>f.source===r.id&&dist(f.x-p.x,f.y-p.y)<46))fields.push({source:r.id,kind:'mine',x:p.x,y:p.y,r:92+l*12,life:12,damage:n,slow:2.2+l*.2,fort:true});
   else cool[r.id]=.25;
  }
  else if(r.pattern==='royalBombard'){
   const dx=target.x-p.x,dy=target.y-p.y,d=dist(dx,dy)||1,ux=dx/d,uy=dy/d,len=360+l*25,w=26+l*4;
   for(const e of [...enemies]){const x=e.x-p.x,y=e.y-p.y,t=x*ux+y*uy;if(t>=0&&t<=len&&Math.abs(x*uy-y*ux)<w+e.r)damage(e,n);}
   lines.push({x:p.x,y:p.y,ex:p.x+ux*len,ey:p.y+uy*len,life:.32,color:r.color,width:9+l*2,straight:true});
   const s=strongest(),shells=2+Math.floor(l/2);
   for(let i=0;i<shells;i++){const a=i*2.4,rr=i?28+Math.random()*26:0,x=s.x+Math.cos(a)*rr,y=s.y+Math.sin(a)*rr;fusionDrop('shell',x,y,.32+i*.11,34,r.color,()=>area(x,y,46+l*6,n*.6,r.color));}
  }
  else if(r.pattern==='field'||r.pattern==='fieldDense'||r.pattern==='fieldPath'){
   /* where the puddle goes: nearest enemy, the densest pack (choco fondue), or the slime's own path (golden honey swamp) */
   const at=r.pattern==='fieldPath'?p:r.pattern==='fieldDense'?targets.slice(0,12).reduce((best,e)=>enemies.filter(v=>dist(v.x-e.x,v.y-e.y)<90).length>enemies.filter(v=>dist(v.x-best.x,v.y-best.y)<90).length?e:best):target;
   const big=r.pattern==='fieldPath'?1.25:1;
   area(at.x,at.y,(95+l*10)*big,n,r.color);fields.push({kind:'syrup',source:r.id,x:at.x,y:at.y,r:(85+l*10)*big,life:(3+l*.3)*(r.pattern==='fieldPath'?1.6:1),tick:0,damage:n*.28,color:r.color});
  }
  else if(r.pattern==='pulse'){pulse(range+35,n,r.color,2+l*.25);}
  else if(r.pattern==='boomerang'){const ang=Math.atan2(target.y-p.y,target.x-p.x);for(let i=0;i<3+Math.floor(l/2);i++){const a=ang+(i-(2+Math.floor(l/2))/2)*.24;boomerangs.push({source:r.id,x:p.x,y:p.y,vx:Math.cos(a)*390,vy:Math.sin(a)*390,age:0,damage:n,r:22+l*3,hit:new Set(),back:false});}}
  else if(r.pattern==='fortress'){pulse(range,n,r.color,1.5);for(const e of targets){const dx=e.x-p.x,dy=e.y-p.y,d=dist(dx,dy)||1;if(!e.boss&&d<range){e.x=clamp(e.x+dx/d*35,e.r,WORLD_W-e.r);e.y=clamp(e.y+dy/d*35,e.r,WORLD_H-e.r);}}}
  else if(r.pattern==='cone'||r.pattern==='beam'){const dx=target.x-p.x,dy=target.y-p.y,d=dist(dx,dy)||1,ux=dx/d,uy=dy/d,len=r.pattern==='beam'?370+l*25:240+l*20;for(const e of [...enemies]){const x=e.x-p.x,y=e.y-p.y,t=x*ux+y*uy;if(t>=0&&t<=len&&Math.abs(x*uy-y*ux)<(r.pattern==='beam'?34+l*5:35+t*.7)+e.r)damage(e,n);}
   if(r.pattern==='cone'&&window.skillFx)skillFx.fan({x:p.x,y:p.y,dir:Math.atan2(uy,ux),half:Math.atan(.7)+.05,range:len,color:r.color});else lines.push({x:p.x,y:p.y,ex:p.x+ux*len,ey:p.y+uy*len,life:.32,color:r.color,width:10+l*2,straight:true});}
  else if(r.pattern==='multi'){for(const e of targets.slice(0,3+l))if(e.hp>0){const x=e.x,y=e.y;fusionDrop(r.drop||'star',x,y,.28+Math.random()*.18,30+l*4,r.color,()=>area(x,y,42+l*7,n,r.color));}}
  else if(r.pattern==='frost'){blast(target,115+l*12,n,3);zap(p.x,p.y,targets.filter(e=>e.hp>0).slice(0,2+l),n*.45);}
  else if(r.pattern==='heal'){const e=strongest(),x=e.x,y=e.y;fusionDrop('pudding',x,y,.34,40+l*5,r.color,()=>{area(x,y,58+l*8,n,r.color);p.hp=Math.min(p.maxHp,p.hp+2+l*.6);});}
  else if(r.pattern==='blast'){pulse(range,n,r.color);if(target.hp>0)blast(target,95+l*12,n);}
  else if(r.pattern==='meteor'){const e=strongest(),x=e.x,y=e.y,rest=targets.filter(v=>v!==e&&v.hp>0).slice(0,2+l).map(v=>({x:v.x,y:v.y}));
   fusionDrop('meteor',x,y,.45,70+l*6,r.color,()=>{area(x,y,100+l*10,n,r.color);for(const v of rest)area(v.x,v.y,42+l*6,n*.55,r.color);});}
 }
}
