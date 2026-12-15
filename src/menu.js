/* Character selection and menu navigation. */
(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const menu = get('v15Menu'), game = get('gameRoot'), title = get('v15Title'), select = get('v15Select');
  const characters = CHARACTERS;
  let selected = characters[0];
  function portrait(ch) {
    return '<svg viewBox="0 0 100 78" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><ellipse cx="50" cy="70" rx="37" ry="5" fill="#794e6826"/><path d="M14 59Q4 36 29 20Q42 13 50 5Q58 13 71 20Q96 36 86 59Q78 72 50 72Q22 72 14 59Z" fill="'+ch.color+'" stroke="#8f627d" stroke-width="1.6"/><path d="M25 31Q30 23 40 20" stroke="#fff" stroke-opacity=".65" stroke-width="5" stroke-linecap="round" fill="none"/><ellipse cx="36" cy="44" rx="3.7" ry="5" fill="#53364d"/><ellipse cx="64" cy="44" rx="3.7" ry="5" fill="#53364d"/><ellipse cx="25" cy="51" rx="5" ry="2.5" fill="#ec94b0"/><ellipse cx="75" cy="51" rx="5" ry="2.5" fill="#ec94b0"/><path d="M45 52Q50 58 55 52" stroke="#53364d" stroke-width="2" fill="none" stroke-linecap="round"/><text x="50" y="25" font-size="19" text-anchor="middle">'+ch.emoji+'</text></svg>';
  }
  function stomach(ch) {
    const {width,height}=characterDimensions(ch),g=stomachGeometry(width,height,ch);
    const path=g.points.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join(' ');
    const a=g.points[0],b=g.points[g.points.length-1];
    return '<svg viewBox="0 0 445 680" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><g transform="translate('+((445-width)/2)+' 12)"><path d="'+path+'" fill="#f4d6e6" stroke="'+ch.color+'" stroke-width="9" stroke-linejoin="round"/><path d="M'+a[0]+' '+a[1]+'L'+b[0]+' '+b[1]+'" stroke="#c36c89" stroke-width="6" stroke-dasharray="14 10"/><circle cx="'+(width/2)+'" cy="'+(g.floor-33)+'" r="26" fill="#c9986e"/><circle cx="'+(width/2)+'" cy="'+(g.floor-77)+'" r="16" fill="#e7a6c1"/></g></svg>';
  }
  const roster=get('v15Roster');
  /* drag to slide the slime list, the slime detail and the codex with a mouse too (src/drag-scroll.js); a short click still picks a slime */
  if(window.sssDragScroll){sssDragScroll(roster);sssDragScroll(document.querySelector('#v15Menu .v15-profile'));sssDragScroll(document.querySelector('#v15Menu .codex-grid'));sssDragScroll(document.getElementById('choices'));}
  function renderRoster(){roster.innerHTML='';characters.forEach(ch=>{
    const b=document.createElement('button');
    b.type='button';b.className='v15-character';b.dataset.character=ch.id;
    b.setAttribute('aria-pressed','false');
    b.style.setProperty('--c',ch.color);b.dataset.locked=String(!progress.unlocked(ch.id));b.innerHTML='<span class="card-art">'+portrait(ch)+'</span><b>'+ch.name+'</b><small>'+(progress.unlocked(ch.id)?'플레이 가능':'🔒 '+UNLOCKS[ch.id].label)+'</small>';
    b.addEventListener('click',()=>showProfile(ch));roster.appendChild(b);
  });}
  function showProfile(ch) {
    selected=ch;
    roster.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.character===ch.id)));
    get('v15Portrait').innerHTML=portrait(ch);get('v15Portrait').style.setProperty('--c',ch.color);
    get('v15CharacterName').textContent=ch.name;
    get('v15CharacterType').textContent=ch.type+(progress.unlocked(ch.id)?' · 플레이 가능':' · 잠김');
    get('v15Desc').textContent=ch.desc;
    get('v15Hp').textContent=ch.hp;
    get('v15Speed').textContent=ch.speed+'%';
    
    
    get('v15StomachArt').innerHTML=stomach(ch);
    get('v15StomachName').textContent=ch.shape;get('v15StomachTrait').textContent=ch.traitName?'✨ '+ch.traitName:'';
    get('v15Skill').textContent='시작 스킬 · '+ch.skill;
    get('v15PreviewNote').textContent=progress.unlocked(ch.id)?'위장 특성과 기본 능력치는 한 판 동안 고정됩니다.':'해금 조건: '+UNLOCKS[ch.id].label;
    get('v15Play').disabled=!progress.unlocked(ch.id);
    get('v15Play').textContent=progress.unlocked(ch.id)?'모험 시작!':'🔒 잠김';
  }
  function showMenu(screen) {
    game.hidden=true;menu.hidden=false;
    title.hidden=screen!=='title';select.hidden=screen!=='select';get('codexScreen').hidden=screen!=='codex';
    if(screen==='title')get('v15Choose').focus();
    else if(screen==='select'){renderRoster();showProfile(selected);roster.querySelector('[aria-pressed="true"]').focus();}else{renderCodex();get('codexBack').focus();}
  }
  get('v15Choose').addEventListener('click',()=>showMenu('select'));
  get('v15Back').addEventListener('click',()=>showMenu('title'));
  get('v15Play').addEventListener('click',()=>{
    if(!progress.unlocked(selected.id))return;
    sound.unlock();selectCharacter(selected.id);menu.hidden=true;game.hidden=false;
    reset();setState('run');get('battle').focus({preventScroll:true});
  });
  get('v15Return').addEventListener('click',()=>{
    const go=()=>{progress.finish(false);setState('ready');keys.clear();touch=null;showMenu('title');};if(['run','paused','level','relic'].includes(state)){if(typeof askConfirm==='function')askConfirm('현재 플레이를 종료하고 타이틀로 돌아갈까요? 지금까지의 기록은 저장됩니다.',go);else if(window.confirm('현재 플레이를 종료하고 타이틀로 돌아갈까요?'))go();return;}
    progress.finish(false);setState('ready');keys.clear();touch=null;
    showMenu('title');
  });
  document.addEventListener('keydown',e=>{
    if(!menu.hidden&&(!select.hidden||!get('codexScreen').hidden)&&e.key==='Escape'){e.preventDefault();showMenu('title');}
  });
  const tabs=[['character','캐릭터'],['dessert','디저트'],['skill','스킬'],['evolution','합성'],['enemy','슬라임'],['boss','보스'],['relic','유물']];
  let activeTab='character';
  const enemyNames=['소형 슬라임','중형 슬라임','대형 슬라임','민트 슬라임','초콜릿 슬라임','왕관 슬라임','흑초콜릿 수호자','극지 민트 추격자','왕실 케이크 군집'];
  const dessertIcons=['🍬','🍪','🍩','🧁','🍰','🎂'];
  function entries(tab){
    if(tab==='character')return CHARACTERS.map(c=>({id:c.id,icon:c.emoji,name:c.name,desc:c.shape+(c.traitName?' (' +c.traitName+')':'')+' · '+c.skill+' · '+UNLOCKS[c.id].label,seen:progress.unlocked(c.id)}));
    if(tab==='dessert')return names.map((n,i)=>({id:i,icon:dessertIcons[i],name:(i+1)+'단계 · '+n,desc:i===5?'위장 홀케이크 2개 합체 시 자동 소화 · 486 XP':'합체 재료 · 직접 소화 불가'}));
    if(tab==='skill')return Object.entries(skills).filter(([id,r])=>!r.fusion).map(([id,r])=>({id,icon:r.icon,name:r.name,desc:r.desc+' · 최대 Lv.5'}));
    if(tab==='evolution')return fusionRecipes.map(e=>({id:e.id,icon:skills[e.id].icon,name:e.name,desc:skills[e.a].name+' Lv.5 + '+skills[e.b].name+' Lv.5 → 합성 Lv.1 (최대 Lv.5) · '+e.desc}));
    if(tab==='enemy')return [...enemyNames,...themedEnemies.types.map(t=>t.name)].map((name,id)=>({id,icon:id>=9?'<img src="'+themedEnemies.uri(id)+'" alt="" width="48" height="48">':enemyTypes[id].icon||'🟣',name,desc:id>=9?'STAGE '+enemyTypes[id].stage+' · 기본 HP '+enemyTypes[id].hp+' · '+enemyTypes[id].desc+(enemyTypes[id].split?'':' · '+names[enemyTypes[id].drop]+' '+(enemyTypes[id].count||1)+'개'):'기본 HP '+enemyTypes[id].hp+' · '+([1,2,5,8].includes(id)?'분열 시 드롭 없음':'드롭 '+names[[0,0,0,0,1,0,1,1,2][id]]+' 1개')+' · '+(id>=6?enemyTypes[id].desc:id===1?'소형 3마리로 분열':id===2?'중형 5마리로 분열':id===5?'대형 3마리로 분열':'일반 적')}));
    if(tab==='boss')return BOSS_SCHEDULE.map(r=>({id:r.id,icon:r.icon,name:r.name,desc:r.atKills.toLocaleString('ko-KR')+'킬 이후 등장 · HP '+r.hp+' · '+r.patternLabel+' · '+(r.final?'격파 시 해피 엔딩 · 신규 일반 적 생성 중단':'유물 상자 보상')}));
    return Object.entries(RELICS).map(([id,r])=>({id,icon:r.icon,name:r.name,desc:r.desc}));
  }
  function renderCodex(){
    const d=progress.record(),summary=get('recordSummary');
    summary.textContent='플레이 '+d.runs+'회 · 클리어 '+d.wins+'회 · 누적 '+d.kills+'킬 · 최고 Lv.'+d.bestLevel+' · 최장 '+Math.floor(d.bestTime/60)+'분 '+d.bestTime%60+'초 · 최고 연쇄 ×'+d.bestChain+' · 해금 '+CHARACTERS.filter(c=>progress.unlocked(c.id)).length+'/6'+(progress.available()?'':' · 로컬 저장 사용 불가');
    const root=get('codexTabs');root.innerHTML='';for(const [id,label] of tabs){const btn=document.createElement('button');btn.type='button';btn.textContent=label;btn.setAttribute('aria-pressed',String(id===activeTab));btn.addEventListener('click',()=>{activeTab=id;renderCodex();});root.append(btn);}
    const grid=get('codexGrid');grid.innerHTML='';for(const r of entries(activeTab)){const seen=r.seen??progress.seen(activeTab,r.id),el=document.createElement('article');el.className='codex-card'+(seen?'':' unseen');el.innerHTML='<span class="codex-icon">'+r.icon+'</span><b>'+r.name+'</b><small>'+r.desc+'</small><small class="seen">'+(seen?'✓ 발견 / 해금':'미발견 / 미해금')+'</small>';grid.append(el);}
  }
  get('codexOpen').addEventListener('click',()=>showMenu('codex'));
  get('codexBack').addEventListener('click',()=>showMenu('title'));
  get('resetRecord').addEventListener('click',()=>{if(window.confirm('모든 모험 기록과 캐릭터 해금을 초기화할까요?')){progress.reset();selected=CHARACTERS[0];renderCodex();}});
  renderRoster();showProfile(selected);
  showMenu('title');
})();
