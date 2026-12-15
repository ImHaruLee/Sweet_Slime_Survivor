/* V25: separate, levelled fusion skills. Both ingredients must be Lv.5. */
const fusionExtras=[
 {a:'bolt',b:'cane',name:'왕실 설탕 포격',desc:'긴 관통 광선과 집중 포격.'},
 {a:'nova',b:'bomb',name:'캐러멜 대폭발',desc:'주변과 적 밀집 지점에 대형 폭발.'},
 {a:'orbit',b:'wafer',name:'쿠키 회전 톱니',desc:'주변과 원거리 적을 빠르게 공격.'},
 {a:'lightning',b:'mintwind',name:'빙뢰 폭풍',desc:'여러 적에게 번개와 냉기 폭발.'},
 {a:'syrup',b:'honey',name:'베리 허니 홍수',desc:'광범위 끈적한 장판을 생성.'},
 {a:'pudding',b:'cherry',name:'체리 푸딩 유성',desc:'강한 적을 중심으로 유성 폭발.'}
];
const fusionPatterns=[
 ['chain',1.05,16,4,'#b6eaff'],['pulse',1.55,21,5,'#9ae4fa'],['orbit',.24,5.8,1.7,'#f9d38f'],['field',2.15,24,6,'#e8a273'],
 ['boomerang',1.05,14,4,'#ffd79a'],['fortress',1.5,20,5,'#ef9bc2'],['cone',.95,16,4,'#e8a4ff'],['beam',1.15,25,6,'#ff83a4'],
 ['multi',1.45,14,4,'#ffdf88'],['fortress',1.25,18,5,'#fff1fd'],['frost',1.5,23,5,'#8de7d9'],['heal',1.6,31,8,'#ffcf77'],
 ['field',1.65,21,5,'#e9ba65'],['multi',1.55,20,5,'#f987a6'],['beam',.95,24,6,'#ffdca1'],['blast',1.65,27,7,'#f0aa75'],
 ['orbit',.24,6.5,1.8,'#f9cc96'],['frost',1.15,24,6,'#b3efff'],['field',1.4,24,6,'#f0a1bc'],['meteor',1.65,34,8,'#ed91ba']
];
const fusionRecipes=[];
/* V25.5: a passive used as a fusion ingredient is absorbed: its Lv.5 effect stays for the rest of the run.
   The passive can still be offered again from Lv.1, so it can be raised again for another fusion; its new levels add
   on top of the absorbed ones, up to an effective Lv.10. Passive formulas read plv(), offers and fusions read lv(). */
const absorbed={};
function resetAbsorbed(){for(const k in absorbed)delete absorbed[k];}
function plv(k){return Math.min(10,(build[k]||0)+(absorbed[k]||0));}
function initFusions(baseRecipes){
 [...baseRecipes,...fusionExtras].forEach((r,i)=>{
  const id='fusion_'+r.a+'_'+r.b,[pattern,cd,base,growth,color]=fusionPatterns[i];
  fusionRecipes.push({...r,id,pattern,cd,base,growth,color});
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
function fusionAttacks(dt){
 const haste=(1+plv('haste')*.15)*campaign.haste();
 for(const r of fusionRecipes){const l=lv(r.id);if(!l)continue;cool[r.id]=(cool[r.id]||0)-dt;if(cool[r.id]>0)continue;
  const targets=nearest(p.x,p.y,18,520),target=targets[0];if(!target)continue;
  const n=r.base+(l-1)*r.growth,range=150+l*16;cool[r.id]=r.cd/haste;
  const blast=(e,rr,damage=n,slow=0)=>area(e.x,e.y,rr,damage,r.color,slow);
  if(r.pattern==='chain'){zap(p.x,p.y,targets.slice(0,5+l),n);}
  else if(r.pattern==='pulse'){pulse(range+35,n,r.color,2+l*.25);}
  else if(r.pattern==='orbit'){for(const e of targets.filter(e=>dist(e.x-p.x,e.y-p.y)<105+l*12+e.r))damage(e,n);fx.push({x:p.x,y:p.y,r:80,max:120+l*12,life:.2,total:.2,c:r.color});}
  else if(r.pattern==='field'){blast(target,95+l*10,n);fields.push({kind:'syrup',source:r.id,x:target.x,y:target.y,r:85+l*10,life:3+l*.3,tick:0,damage:n*.28});}
  else if(r.pattern==='boomerang'){const ang=Math.atan2(target.y-p.y,target.x-p.x);for(let i=0;i<3+Math.floor(l/2);i++){const a=ang+(i-(2+Math.floor(l/2))/2)*.24;boomerangs.push({source:r.id,x:p.x,y:p.y,vx:Math.cos(a)*390,vy:Math.sin(a)*390,age:0,damage:n,r:22+l*3,hit:new Set(),back:false});}}
  else if(r.pattern==='fortress'){pulse(range,n,r.color,1.5);for(const e of targets){const dx=e.x-p.x,dy=e.y-p.y,d=dist(dx,dy)||1;if(!e.boss&&d<range){e.x=clamp(e.x+dx/d*35,e.r,WORLD_W-e.r);e.y=clamp(e.y+dy/d*35,e.r,WORLD_H-e.r);}}}
  else if(r.pattern==='cone'||r.pattern==='beam'){const dx=target.x-p.x,dy=target.y-p.y,d=dist(dx,dy)||1,ux=dx/d,uy=dy/d,len=r.pattern==='beam'?370+l*25:240+l*20;for(const e of [...enemies]){const x=e.x-p.x,y=e.y-p.y,t=x*ux+y*uy;if(t>=0&&t<=len&&Math.abs(x*uy-y*ux)<(r.pattern==='beam'?34+l*5:35+t*.7)+e.r)damage(e,n);}lines.push({x:p.x,y:p.y,ex:p.x+ux*len,ey:p.y+uy*len,life:.32,color:r.color,width:10+l*2});}
  else if(r.pattern==='multi'){for(const e of targets.slice(0,3+l))if(e.hp>0)blast(e,42+l*7,n);}
  else if(r.pattern==='frost'){blast(target,115+l*12,n,3);zap(p.x,p.y,targets.filter(e=>e.hp>0).slice(0,2+l),n*.45);}
  else if(r.pattern==='heal'){const e=targets.reduce((a,b)=>a.hp>=b.hp?a:b);blast(e,58+l*8,n);p.hp=Math.min(p.maxHp,p.hp+2+l*.6);}
  else if(r.pattern==='blast'){pulse(range,n,r.color);if(target.hp>0)blast(target,95+l*12,n);}
  else if(r.pattern==='meteor'){const e=targets.reduce((a,b)=>a.hp>=b.hp?a:b);blast(e,100+l*10,n);for(const v of targets.filter(v=>v!==e&&v.hp>0).slice(0,2+l))blast(v,42+l*6,n*.55);}
 }
}
