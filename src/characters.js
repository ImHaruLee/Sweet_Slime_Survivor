/* V16–17: character data is fixed for the entire run. */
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
    "corner": 0,
    "bounce": 0.13,
    "wall": 0.3,
    "restitution": 0.52,
    "heal": 0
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
    "corner": 0,
    "bounce": 0.13,
    "wall": 0.3,
    "restitution": 0.52,
    "heal": 0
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
    "corner": 0,
    "bounce": 0.13,
    "wall": 0.3,
    "restitution": 0.52,
    "heal": 0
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
    "shape": "아래 모서리가 둥근 위장",
    "desc": "디저트 소화 시 경험치의 12%만큼 체력을 회복합니다. 둥근 바닥 모서리가 디저트를 중앙으로 모읍니다.",
    "playable": true,
    "start": "syrup",
    "corner": 88,
    "bounce": 0.13,
    "wall": 0.3,
    "restitution": 0.52,
    "heal": 0.12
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
    "shape": "작고 단단한 위장",
    "desc": "튼튼한 몸 대신 위장이 작습니다. 공간을 신중하게 관리하는 방어형입니다.",
    "playable": true,
    "start": "orbit",
    "corner": 0,
    "bounce": 0.08,
    "wall": 0.18,
    "restitution": 0.52,
    "heal": 0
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
    "shape": "탄력 있는 위장",
    "desc": "위장 속 디저트의 반발력이 높습니다. 통통 튀는 물리 변수를 활용하세요.",
    "playable": true,
    "start": "wafer",
    "corner": 0,
    "bounce": 0.38,
    "wall": 0.65,
    "restitution": 0.68,
    "heal": 0
  }
];
let activeCharacter=CHARACTERS[0];
function characterDimensions(ch){return {width:Math.round(324*ch.w/100)+16,height:Math.round(452*ch.h/100)+108};}
function selectCharacter(id){activeCharacter=CHARACTERS.find(c=>c.id===id)||CHARACTERS[0];}
function boundDessert(o,left,right,floor,ch){
  if(o.x-o.r<left){o.x=left+o.r;if(o.vx<0)o.vx=-o.vx*ch.wall;}
  if(o.x+o.r>right){o.x=right-o.r;if(o.vx>0)o.vx=-o.vx*ch.wall;}
  if(o.y+o.r>floor){o.y=floor-o.r;if(o.vy>0)o.vy=o.vy>45?-o.vy*ch.bounce:0;}
  const R=ch.corner;
  if(R>o.r&&o.y>floor-R){
    const cx=o.x<left+R?left+R:o.x>right-R?right-R:null;
    if(cx!==null){const cy=floor-R,dx=o.x-cx,dy=o.y-cy,d=Math.hypot(dx,dy),limit=R-o.r;
      if(d>limit&&d>0){const nx=dx/d,ny=dy/d;o.x=cx+nx*limit;o.y=cy+ny*limit;const v=o.vx*nx+o.vy*ny;if(v>0){o.vx-=v*(1+ch.bounce)*nx;o.vy-=v*(1+ch.bounce)*ny;}}}
  }
}
function stomachPath(ctx,w,h,ch){const r=ch.corner, left=8,right=w-8,floor=h-12;ctx.beginPath();ctx.moveTo(left,96);ctx.lineTo(left,floor-r);if(r)ctx.quadraticCurveTo(left,floor,left+r,floor);ctx.lineTo(right-r,floor);if(r)ctx.quadraticCurveTo(right,floor,right,floor-r);ctx.lineTo(right,96);}
