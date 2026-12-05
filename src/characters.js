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
    "desc": "특별한 위장을 가진 배고픈 떠돌이. 전투와 합체를 균형 있게 즐길 수 있습니다.",
    "playable": true,
    "start": "bolt",
    "bounce": 0.13,
    "wall": 0.3,
    "restitution": 0.52,
    "heal": 0,
    "geometry": "rect"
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
    "desc": "좌우로 넓게 디저트를 배치하는 대식가. 이동은 느리고 높이 관리가 중요합니다.",
    "playable": true,
    "start": "nova",
    "bounce": 0.13,
    "wall": 0.3,
    "restitution": 0.52,
    "heal": 0,
    "geometry": "rect"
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
    "desc": "빠르게 필드를 탐험하는 수집가. 좁은 공간에서 세로로 합체를 노립니다.",
    "playable": true,
    "start": "lightning",
    "bounce": 0.13,
    "wall": 0.3,
    "restitution": 0.52,
    "heal": 0,
    "geometry": "rect"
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
    "desc": "곡면을 따라 디저트가 중앙으로 모입니다. 홀케이크 2개 최종 합체로 자동 소화할 때 경험치의 12%만큼 체력을 회복합니다.",
    "playable": true,
    "start": "syrup",
    "bounce": 0.13,
    "wall": 0.3,
    "restitution": 0.52,
    "heal": 0.12,
    "geometry": "pouch"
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
    "desc": "좁고 얕은 위장에 모서리를 깎은 단단한 형태. 반발력이 낮고 체력이 높습니다.",
    "playable": true,
    "start": "orbit",
    "bounce": 0.08,
    "wall": 0.18,
    "restitution": 0.52,
    "heal": 0,
    "geometry": "chamfer"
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
    "desc": "경사진 곡면 벽과 높은 반발력으로 디저트가 통통 튑니다. 중앙으로 모이는 움직임을 활용하세요.",
    "playable": true,
    "start": "wafer",
    "bounce": 0.38,
    "wall": 0.65,
    "restitution": 0.68,
    "heal": 0,
    "geometry": "funnel"
  }
];
let activeCharacter=CHARACTERS[0];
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
function boundDessert(o,left,right,floor,ch){
  const g=stomachGeometry(right+left,floor+12,ch);
  // A disk lies inside every inward half-plane. Multiple projection passes
  // resolve contacts at corners; the open top has no ceiling.
  // Returns true when a floor or sloped wall holds the disk up (lands it).
  let supported=false;
  for(let pass=0;pass<5;pass++){
    let changed=false;
    for(const wall of g.walls){
      const {x,y,nx,ny}=wall,d=(o.x-x)*nx+(o.y-y)*ny,overlap=o.r-d;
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
