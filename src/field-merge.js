/* V25.1: field-only triple merge. Stomach merge physics is independent.
   The donut band is one visible diameter thick: outer radius = 3*r.
   A neighbor qualifies when its center is inside the outer radius. */
const FIELD_MERGE_MIN=3,FIELD_MERGE_MAX=15,FIELD_MAX_TIER=5,FIELD_MERGE_STEP=.25,FIELD_MERGE_LIMIT=120;
const fieldMergeDelay=()=>FIELD_MERGE_MIN+Math.random()*(FIELD_MERGE_MAX-FIELD_MERGE_MIN);
const fieldReady=q=>q.age>=q.mergeDelay;
const FIELD_RADII=[10,15,21,29,39,50];
const fieldRadius=t=>FIELD_RADII[t],fieldMergeRadius=t=>fieldRadius(t)*3;
const fieldMerge=(()=>{
 let wait=FIELD_MERGE_STEP;
 function reset(){wait=FIELD_MERGE_STEP;}
 function resolve(drops,onMerge,limit=FIELD_MERGE_LIMIT){
  const cell=fieldMergeRadius(FIELD_MAX_TIER),grid=new Map(),alive=new Set(drops),ready=[];
  const key=(t,x,y)=>t+':'+Math.floor(x/cell)+':'+Math.floor(y/cell);
  function insert(q){const k=key(q.t,q.x,q.y);let bucket=grid.get(k);if(!bucket)grid.set(k,bucket=new Set());bucket.add(q);}
  function remove(q){alive.delete(q);grid.get(key(q.t,q.x,q.y))?.delete(q);}
  for(const q of drops){insert(q);if(q.t<FIELD_MAX_TIER&&fieldReady(q))ready.push(q);}
  ready.sort((a,b)=>b.age-a.age);let count=0;
  for(let i=0;i<ready.length&&count<limit;i++){
   const q=ready[i];if(!alive.has(q)||q.t>=FIELD_MAX_TIER)continue;
   const reach=fieldMergeRadius(q.t),cx=Math.floor(q.x/cell),cy=Math.floor(q.y/cell),near=[];
   for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
    const bucket=grid.get(q.t+':'+(cx+dx)+':'+(cy+dy));if(!bucket)continue;
    for(const v of bucket){if(v===q||!alive.has(v)||(v.merged&&!fieldReady(v)))continue;const d2=(v.x-q.x)**2+(v.y-q.y)**2;if(d2<=reach*reach)near.push({v,d2});}
   }
   if(near.length<2)continue;near.sort((a,b)=>a.d2-b.d2);
   const a=near[0].v,b=near[1].v,newTier=q.t+1;
   const next={x:(q.x+a.x+b.x)/3,y:(q.y+a.y+b.y)/3,t:newTier,age:0,merged:true,mergeDelay:fieldMergeDelay()};
   remove(q);remove(a);remove(b);alive.add(next);insert(next);count++;
   if(onMerge)onMerge(next);
  }
  return {drops:[...alive],count};
 }
 function tick(dt){wait-=dt;if(wait>0)return;wait=FIELD_MERGE_STEP;if(dessertDrops.length<3)return;
  const {drops}=resolve(dessertDrops,q=>{fx.push({x:q.x,y:q.y,r:5,max:fieldMergeRadius(q.t),life:.45,total:.45,c:'#ffdfa2'});progress.discover('dessert',q.t);if(dist(q.x-p.x,q.y-p.y)<400){sound.event('merge');lootText.push({x:q.x,y:q.y-18,text:names[q.t]+' · 필드 합체',life:1.1,total:1.1});}});
  dessertDrops=drops;
 }
 return {reset,resolve,tick};
})();
