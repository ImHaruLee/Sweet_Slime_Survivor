/* V20.1: shared convex wall geometry for collision, drawing and menu previews. */
const CHARACTERS = [
  {
    "id": "milky",
    "name": "밀키 슬라임",
    "type": "균형형",
    "color": "#a6d9b9",
    "emoji": "🥛",
    "hp": 100,
    "speed": 100,
    "w": 100,
    "h": 100,
    "skill": "🍬 설탕탄",
    "shape": "표준형 위장",
    "desc": "특별한 위장을 가진 배고픈 떠돌이. 위장 물리가 기준값이라 전투와 합체를 균형 있게 즐길 수 있습니다.",
    "playable": true,
    "start": "bolt",
    "bounce": 0.13,
    "wall": 0.3,
    "restitution": 0.52,
    "heal": 0,
    "geometry": "rect",
    "traitName": "기준 위장",
    "trait": "standard"
  },
  {
    "id": "pudding",
    "name": "푸딩 슬라임",
    "type": "대식가형",
    "color": "#efd08a",
    "emoji": "🍮",
    "hp": 120,
    "speed": 85,
    "w": 125,
    "h": 90,
    "skill": "🍮 캐러멜 파동",
    "shape": "넓고 얕은 위장",
    "desc": "좌우로 넓게 디저트를 배치하는 대식가. 말랑한 위장이라 디저트가 잘 미끄러지지 않고 놓은 자리에 머물며, 도넛 이상 합체가 나면 위장이 출렁여 주변 디저트가 흔들립니다. 이동은 느립니다.",
    "playable": true,
    "start": "nova",
    "bounce": 0.1,
    "wall": 0.24,
    "restitution": 0.42,
    "heal": 0,
    "geometry": "rect",
    "traitName": "말랑 출렁",
    "trait": "jiggle",
    "slide": 0.8
  },
  {
    "id": "mint",
    "name": "민트 슬라임",
    "type": "속도형",
    "color": "#85d9cb",
    "emoji": "🌿",
    "hp": 80,
    "speed": 125,
    "w": 80,
    "h": 120,
    "skill": "⚡ 번개",
    "shape": "좁고 깊은 위장",
    "desc": "빠르게 필드를 탐험하는 수집가. 시원하고 매끄러운 위장이라 디저트가 빨리 떨어지고 잘 미끄러져 빈틈을 찾아 들어가며, 연쇄 합체가 더 빨리 이어집니다. 폭식 시 0.1초마다 연속으로 삼킵니다(다른 슬라임의 2배 속도).",
    "playable": true,
    "start": "lightning",
    "bounce": 0.13,
    "wall": 0.3,
    "restitution": 0.52,
    "heal": 0,
    "geometry": "rect",
    "traitName": "시원한 미끄럼",
    "trait": "slick",
    "slide": 0.92,
    "gravity": 920,
    "chainDelay": 0.65,
    "repeatInterval": 0.1
  },
  {
    "id": "berry",
    "name": "딸기 슬라임",
    "type": "생존형",
    "color": "#f2a0ba",
    "emoji": "🍓",
    "hp": 100,
    "speed": 100,
    "w": 100,
    "h": 100,
    "skill": "🍓 딸기 시럽",
    "shape": "둥근 주머니형 위장",
    "desc": "시럽처럼 끈적한 위장이라 디저트가 덜 튀고, 바닥에 고인 시럽이 디저트를 가운데로 살살 모읍니다. 홀케이크 2개 최종 합체로 자동 소화할 때 경험치의 12%만큼 체력을 회복합니다.",
    "playable": true,
    "start": "syrup",
    "bounce": 0.08,
    "wall": 0.2,
    "restitution": 0.38,
    "heal": 0.12,
    "geometry": "pouch",
    "traitName": "시럽 점성",
    "trait": "syrup",
    "syrupPull": 0.5
  },
  {
    "id": "choco",
    "name": "초코 슬라임",
    "type": "방어형",
    "color": "#bd8c6e",
    "emoji": "🍫",
    "hp": 150,
    "speed": 85,
    "w": 85,
    "h": 90,
    "skill": "🍪 회전 쿠키",
    "shape": "작고 각진 위장",
    "desc": "모서리를 깎은 작고 단단한 위장. 모든 디저트가 단단한 볼링공처럼 묵직하게 떨어져 다른 디저트를 옆으로 밀어내며 굴러갑니다. 거의 튀거나 납작해지지 않고, 종류에 따른 무게 차이는 없습니다. 체력이 높습니다.",
    "playable": true,
    "start": "orbit",
    "bounce": 0.05,
    "wall": 0.12,
    "restitution": 0.54,
    "heal": 0,
    "geometry": "chamfer",
    "traitName": "단단하고 묵직한 충돌",
    "trait": "solid",
    "gravity": 1500,
    "slide": 0.94
  },
  {
    "id": "soda",
    "name": "소다 슬라임",
    "type": "물리 변수형",
    "color": "#9abceb",
    "emoji": "🫧",
    "hp": 90,
    "speed": 110,
    "w": 100,
    "h": 100,
    "skill": "🧇 웨하스 부메랑",
    "shape": "위가 넓고 아래가 좁은 위장",
    "desc": "경사진 벽과 높은 반발력으로 디저트가 통통 튀고 살짝 둥실합니다. 3~4초마다 탄산이 보글 터져 아래쪽 디저트가 위로 톡 튀어 올라 뜻밖의 합체가 일어납니다.",
    "playable": true,
    "start": "wafer",
    "bounce": 0.38,
    "wall": 0.65,
    "restitution": 0.68,
    "heal": 0,
    "geometry": "funnel",
    "traitName": "탄산 기포",
    "trait": "fizz",
    "gravity": 680
  }
];
let activeCharacter=CHARACTERS[0];
function swallowRepeatInterval(ch=activeCharacter){return ch.repeatInterval??0.2;}
function characterDimensions(ch){return {width:Math.round(324*ch.w/100)+16,height:Math.round(452*ch.h/100)+108};}
function selectCharacter(id){activeCharacter=CHARACTERS.find(c=>c.id===id)||CHARACTERS[0];}
const wallCache=new Map();
function stomachGeometry(w,h,ch){
  const key=ch.id+':'+w+':'+h;
  if(wallCache.has(key))return wallCache.get(key);
  const left=8,right=w-8,top=96,floor=h-12,span=right-left,depth=floor-top,cx=w/2;
  let points;
  if(ch.geometry==='pouch'){
    // An open elliptical pouch: the widest part is below the opening.
    const a=.42,rx=span/2,ry=depth/(1+Math.sin(a)),cy=floor-ry;
    points=Array.from({length:41},(_,i)=>{const t=Math.PI+a-(Math.PI+2*a)*i/40;return [cx+rx*Math.cos(t),cy+ry*Math.sin(t)];});
  }else if(ch.geometry==='chamfer'){
    const cut=26;
    points=[[left,top],[left,floor-cut],[left+cut,floor],[right-cut,floor],[right,floor-cut],[right,top]];
  }else if(ch.geometry==='funnel'){
    // Gradually steeper convex side slopes, with softened lower shoulders.
    const half=[[left,top],[left+span*.025,top+depth*.25],[left+span*.064,top+depth*.5],[left+span*.12,top+depth*.75],[left+span*.17,floor-34],[left+span*.21,floor-9],[left+span*.25,floor]];
    points=[...half,...half.slice().reverse().map(([x,y])=>[w-x,y])];
  }else points=[[left,top],[left,floor],[right,floor],[right,top]];
  const walls=points.slice(0,-1).map(([x,y],i)=>{const [xx,yy]=points[i+1],dx=xx-x,dy=yy-y,len=Math.hypot(dx,dy);return {x,y,nx:dy/len,ny:-dx/len};});
  const result={points,walls,top,floor,left,right};wallCache.set(key,result);return result;
}
// One axis-aligned ellipse is shared by physics, rendering and overflow.
// r remains the nominal dessert tier radius; rx/ry are the current physical axes.
const dessertRX=o=>o.rx??o.r,dessertRY=o=>o.ry??o.r;
const dessertTop=o=>o.y-dessertRY(o);
function dessertSupport(o,nx,ny){const rx=dessertRX(o),ry=dessertRY(o);return rx===ry?rx:Math.hypot(rx*nx,ry*ny);}
function refreshDessertShape(o,ch){
  const oldRY=o.ry, sq=Math.max(-.32,Math.min(.38,o._sq||0));
  const slide=ch.trait==='slick'&&o.landed?Math.min(.12,Math.abs(o.vx)/1100):0;
  const r=o.popped?popRadius(o.r,o.stomachAge??1):o.r;
  o.rx=r*(1+sq*.85)*(1+slide);o.ry=r*(1-sq)/(1+slide);
  // Preserve bottom contact through a change of height; the solver resolves other contacts.
  if(o.landed&&oldRY!==undefined)o.y+=oldRY-o.ry;
}
// Ellipse contact (Perram-Wertheim contact function), with a circle fast path.
// Return the contact normal from u toward v and signed penetration; null when separated.
function dessertContact(u,v,tolerance=0){
  const ax=dessertRX(u),ay=dessertRY(u),bx=dessertRX(v),by=dessertRY(v),dx=v.x-u.x,dy=v.y-u.y;
  if(Math.abs(dx)>ax+bx+tolerance||Math.abs(dy)>ay+by+tolerance)return null;
  const dd=dx*dx+dy*dy,maxR=Math.max(ax,ay)+Math.max(bx,by)+tolerance;if(dd>maxR*maxR)return null;
  if(ax===ay&&bx===by){const dist=Math.sqrt(dd),depth=ax+bx-dist;if(depth < -tolerance)return null;return {nx:dist>1e-6?dx/dist:1,ny:dist>1e-6?dy/dist:0,depth};}
  if(dd<1e-10){return ax+bx<=ay+by?{nx:1,ny:0,depth:ax+bx}:{nx:0,ny:1,depth:ay+by};}
  const a2=ax*ax,b2=ay*ay,da=bx*bx-a2,db=by*by-b2,x2=dx*dx,y2=dy*dy;
  let lo=0,hi=1;
  for(let i=0;i<10;i++){const k=(lo+hi)*.5,A=a2+k*da,B=b2+k*db;
    const g=(1-2*k)*(x2/A+y2/B)-k*(1-k)*(x2*da/(A*A)+y2*db/(B*B));
    if(g>0)lo=k;else hi=k;
  }
  const k=(lo+hi)*.5,xx=dx/(a2+k*da),yy=dy/(b2+k*db),len=Math.hypot(xx,yy),nx=xx/len,ny=yy/len;
  const depth=dessertSupport(u,nx,ny)+dessertSupport(v,nx,ny)-dx*nx-dy*ny;
  return depth>=-tolerance?{nx,ny,depth}:null;
}
function boundDessert(o,left,right,floor,ch){
  const g=stomachGeometry(right+left,floor+12,ch);
  // An ellipse lies inside every inward half-plane. Multiple projection passes
  // resolve contacts at corners; the open top has no ceiling.
  // Returns true when a floor or sloped wall holds the disk up (lands it).
  let supported=false;
  for(let pass=0;pass<5;pass++){
    let changed=false;
    for(const wall of g.walls){
      const {x,y,nx,ny}=wall,d=(o.x-x)*nx+(o.y-y)*ny,overlap=dessertSupport(o,nx,ny)-d;
      if(overlap<=1e-5)continue;
      changed=true;o.x+=nx*overlap;o.y+=ny*overlap;if(ny<-.2)supported=true;
      const v=o.vx*nx+o.vy*ny;
      if(v<0){
        const bounce=(ch.wall*Math.abs(nx)+ch.bounce*Math.abs(ny))/(Math.abs(nx)+Math.abs(ny));
        const restitution=Math.abs(ny)>.85&&-v<=45?0:bounce;
        o.vx-=(1+restitution)*v*nx;o.vy-=(1+restitution)*v*ny;
      }
    }
    if(!changed)break;
  }
  return supported;
}
function stomachDropX(aim,r,w,h,ch){
  const g=stomachGeometry(w,h,ch);let low=g.left+r+1,high=g.right-r-1;
  for(const y of [49,g.top])for(const wall of g.walls){
    if(Math.abs(wall.nx)<1e-7)continue;
    const x=wall.x+(r+1-(y-wall.y)*wall.ny)/wall.nx;
    if(wall.nx>0)low=Math.max(low,x);else high=Math.min(high,x);
  }
  return low<=high?Math.max(low,Math.min(high,aim)):w/2;
}
function stomachGuideEnd(x,r,w,h,ch){
  const g=stomachGeometry(w,h,ch);let end=g.floor-r;
  for(const wall of g.walls)if(wall.ny< -1e-7)end=Math.min(end,wall.y+(r-(x-wall.x)*wall.nx)/wall.ny);
  return Math.max(49,end);
}
function stomachPath(ctx,w,h,ch){
  const {points}=stomachGeometry(w,h,ch);ctx.beginPath();ctx.moveTo(...points[0]);for(const pt of points.slice(1))ctx.lineTo(...pt);
}
