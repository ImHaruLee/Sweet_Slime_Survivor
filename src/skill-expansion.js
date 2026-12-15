/* V15 skill expansion: all new skills affect combat or exploration, not stomach physics. */
const extraSkills = {
  macaron:{name:'마카롱 부채',icon:'🌈',desc:'전방 부채꼴의 적에게 피해. 레벨에 따라 범위와 피해 증가.'},
  cane:{name:'사탕 지팡이',icon:'🍭',desc:'가장 가까운 적 방향으로 긴 직선 관통 공격.'},
  sprinkle:{name:'별사탕 소나기',icon:'🌟',desc:'주변 여러 적에게 각각 작은 범위 폭발.'},
  marsh:{name:'마시멜로 충격파',icon:'☁️',desc:'가까운 적을 밀쳐내는 광역 공격.'},
  mintwind:{name:'민트 바람',icon:'🌿',desc:'가장 가까운 적 주변에 냉기 폭발과 둔화.'},
  pudding:{name:'푸딩 낙하',icon:'🍮',desc:'주변에서 체력이 가장 높은 적을 집중 공격.'},
  honey:{name:'꿀 방울',icon:'🍯',desc:'이동 경로에 끈적한 지속 피해 장판을 생성.'},
  cherry:{name:'체리 쌍탄',icon:'🍒',desc:'서로 다른 방향의 적 두 곳에 폭발 공격.'},
  swift:{name:'민트 신발',icon:'👟',desc:'이동 속도 레벨당 6% 증가.'},
  power:{name:'농축 설탕',icon:'💎',desc:'모든 공격 피해 레벨당 8% 증가.'},
  radius:{name:'마법 스푼',icon:'🥄',desc:'광역 공격 범위 레벨당 7% 증가.'},
  regen:{name:'달콤한 우유',icon:'🥛',desc:'매초 레벨당 체력 0.35 회복.'}
};
const extraEvolutions = [
  {a:'macaron',b:'radius',name:'무지개 마카롱',desc:'부채꼴 범위가 크게 넓어지고 피해 증가.'},
  {a:'cane',b:'power',name:'왕실 사탕 광선',desc:'긴 관통 광선의 폭과 피해 증가.'},
  {a:'sprinkle',b:'lightning',name:'별사탕 유성우',desc:'폭발 대상이 추가되고 범위 확대.'},
  {a:'marsh',b:'shield',name:'마시멜로 성벽',desc:'더 넓은 충격파와 강한 밀쳐내기.'},
  {a:'mintwind',b:'swift',name:'극지 민트 폭풍',desc:'넓은 냉기 폭발과 긴 둔화.'},
  {a:'pudding',b:'regen',name:'황금 푸딩',desc:'강한 집중 피해와 적중 시 체력 회복.'},
  {a:'honey',b:'haste',name:'황금 꿀 늪',desc:'더 넓고 오래 유지되는 꿀 장판.'},
  {a:'cherry',b:'bomb',name:'체리 폭죽',desc:'추가 대상에게 광역 폭발.'}
];
function extraAttacks(dt) {
  const haste=(1+plv('haste')*.15)*campaign.haste(), scale=1+plv('radius')*.07;
  for(const k of ['macaron','cane','sprinkle','marsh','mintwind','pudding','honey','cherry']){
    const l=lv(k); if(!l)continue;
    cool[k]=(cool[k]||0)-dt;if(cool[k]>0)continue;
    const evo=has(k), targets=nearest(p.x,p.y,12,360), target=targets[0];
    if(k!=='marsh'&&k!=='honey'&&!target)continue;
    if(k==='macaron'){
      cool[k]=1.45/haste;const dir=Math.atan2(target.y-p.y,target.x-p.x),range=(125+l*15+(evo?45:0))*scale,half=evo?1.45:.67+l*.06;
      for(const e of [...enemies]){const dx=e.x-p.x,dy=e.y-p.y,ang=Math.atan2(Math.sin(Math.atan2(dy,dx)-dir),Math.cos(Math.atan2(dy,dx)-dir));if(dist(dx,dy)<range+e.r&&Math.abs(ang)<half)damage(e,(1.5+l*.85)*(evo?1.4:1));}
      for(const offset of [-half,0,half])lines.push({x:p.x,y:p.y,ex:p.x+Math.cos(dir+offset)*range,ey:p.y+Math.sin(dir+offset)*range,life:.25,color:'#ec78c7'});
    }else if(k==='cane'){
      cool[k]=1.85/haste;const dx=target.x-p.x,dy=target.y-p.y,d=dist(dx,dy)||1,ux=dx/d,uy=dy/d,len=(220+l*18+(evo?80:0))*scale,w=(13+l*3+(evo?13:0))*scale;
      for(const e of [...enemies]){const x=e.x-p.x,y=e.y-p.y,t=x*ux+y*uy;if(t>=0&&t<=len&&Math.abs(x*uy-y*ux)<w+e.r)damage(e,(2+l*.9)*(evo?1.6:1));}
      lines.push({x:p.x,y:p.y,ex:p.x+ux*len,ey:p.y+uy*len,life:.32,color:'#ff7698',width:Math.max(3,w*.45)});
    }else if(k==='sprinkle'){
      cool[k]=2.45/haste;for(const e of targets.slice(0,1+l+(evo?3:0)))area(e.x,e.y,24+l*4+(evo?12:0),.8+l*.4,'#ffce68');
    }else if(k==='marsh'){
      cool[k]=2.65/haste;const r=(76+l*10+(evo?38:0))*scale;
      for(const e of [...enemies]){const dx=e.x-p.x,dy=e.y-p.y,d=dist(dx,dy);if(d<r+e.r&&d>0){const push=24+l*4+(evo?30:0);e.x=clamp(e.x+dx/d*push,e.r,WORLD_W-e.r);e.y=clamp(e.y+dy/d*push,e.r,WORLD_H-e.r);damage(e,1.2+l*.65);}}
      fx.push({x:p.x,y:p.y,r:8,max:r,life:.45,total:.45,c:'#fdf2ff'});
    }else if(k==='mintwind'){
      cool[k]=2.9/haste;area(target.x,target.y,58+l*8+(evo?40:0),1+l*.65,'#78e0c3',1.5+l*.25+(evo?1.5:0));
    }else if(k==='pudding'){
      cool[k]=2.8/haste;const t=targets.reduce((a,b)=>a.hp>=b.hp?a:b);
      fx.push({x:t.x,y:t.y,r:8,max:34+l*5,life:.4,total:.4,c:'#eab651'});damage(t,(3+l*1.6)*(evo?1.65:1));
      if(evo)p.hp=Math.min(p.maxHp,p.hp+1.5+l*.5);
    }else if(k==='honey'){
      cool[k]=2.4/haste;fields.push({source:k,kind:'syrup',x:p.x,y:p.y,r:(38+l*8+(evo?20:0))*scale,life:3.2+l*.2+(evo?2:0),tick:0,damage:.5+l*.4});
    }else if(k==='cherry'){
      cool[k]=2.7/haste;const dir=Math.atan2(target.y-p.y,target.x-p.x);
      const others=targets.filter(e=>e!==target).sort((a,b)=>Math.cos(Math.atan2(a.y-p.y,a.x-p.x)-dir)-Math.cos(Math.atan2(b.y-p.y,b.x-p.x)-dir));
      for(const e of [target,...others.slice(0,evo?3:1)])area(e.x,e.y,35+l*6+(evo?12:0),1.3+l*.65,'#ef6085');
    }
  }
  if(plv('regen'))p.hp=Math.min(p.maxHp,p.hp+dt*plv('regen')*.35);
}
