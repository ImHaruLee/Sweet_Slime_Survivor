/* V15 menu. Preview-only characters are intentionally not playable until V16–17. */
(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const menu = get('v15Menu'), game = get('gameRoot'), title = get('v15Title'), select = get('v15Select');
  const characters = [
    {id:'milky',name:'밀키 슬라임',type:'균형형',color:'#a6d9b9',emoji:'🥛',hp:100,speed:100,w:100,h:100,skill:'🍬 설탕탄',shape:'표준형 위장',desc:'특별한 위장을 가진 배고픈 떠돌이. 전투와 합체를 균형 있게 즐길 수 있습니다.',playable:true},
    {id:'pudding',name:'푸딩 슬라임',type:'대식가형',color:'#efd08a',emoji:'🍮',hp:120,speed:85,w:125,h:90,skill:'🍮 캐러멜 파동',shape:'넓고 얕은 위장',desc:'좌우로 넓게 디저트를 배치하는 대식가. 이동은 느리고 높이 관리가 중요합니다.'},
    {id:'mint',name:'민트 슬라임',type:'속도형',color:'#85d9cb',emoji:'🌿',hp:80,speed:125,w:80,h:120,skill:'⚡ 번개',shape:'좁고 깊은 위장',desc:'빠르게 필드를 탐험하는 수집가. 좁은 공간에서 세로로 합체를 노립니다.'},
    {id:'berry',name:'딸기 슬라임',type:'생존형',color:'#f2a0ba',emoji:'🍓',hp:100,speed:100,w:100,h:100,skill:'🍓 딸기 시럽',shape:'둥근 위장',desc:'소화 시 체력 회복을 계획한 생존형. 둥근 경계가 배치 방식에 영향을 줍니다.'},
    {id:'choco',name:'초코 슬라임',type:'방어형',color:'#bd8c6e',emoji:'🍫',hp:150,speed:85,w:85,h:90,skill:'🍪 회전 쿠키',shape:'작고 단단한 위장',desc:'튼튼한 몸 대신 위장이 작습니다. 공간을 신중하게 관리하는 방어형입니다.'},
    {id:'soda',name:'소다 슬라임',type:'물리 변수형',color:'#9abceb',emoji:'🫧',hp:90,speed:110,w:100,h:100,skill:'🧇 웨하스 부메랑',shape:'탄력 있는 위장',desc:'디저트의 반발력이 큰 위장을 계획한 캐릭터. 연쇄 합체와 배치 변수를 즐깁니다.'}
  ];
  let selected = characters[0];
  function portrait(ch) {
    return '<svg viewBox="0 0 100 78" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><ellipse cx="50" cy="70" rx="37" ry="5" fill="#794e6826"/><path d="M14 59Q4 36 29 20Q42 13 50 5Q58 13 71 20Q96 36 86 59Q78 72 50 72Q22 72 14 59Z" fill="'+ch.color+'" stroke="#8f627d" stroke-width="1.6"/><path d="M25 31Q30 23 40 20" stroke="#fff" stroke-opacity=".65" stroke-width="5" stroke-linecap="round" fill="none"/><ellipse cx="36" cy="44" rx="3.7" ry="5" fill="#53364d"/><ellipse cx="64" cy="44" rx="3.7" ry="5" fill="#53364d"/><ellipse cx="25" cy="51" rx="5" ry="2.5" fill="#ec94b0"/><ellipse cx="75" cy="51" rx="5" ry="2.5" fill="#ec94b0"/><path d="M45 52Q50 58 55 52" stroke="#53364d" stroke-width="2" fill="none" stroke-linecap="round"/><text x="50" y="25" font-size="19" text-anchor="middle">'+ch.emoji+'</text></svg>';
  }
  function stomach(ch) {
    let w=55*ch.w/100,h=51*ch.h/100,x=45-w/2,y=68-h;
    return '<svg viewBox="0 0 90 80" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(ch.id==='berry'?25:8)+'" fill="#f4d6e6" stroke="#a2698b" stroke-width="2"/><path d="M'+(x+3)+' '+(y+7)+'H'+(x+w-3)+'" stroke="#c36c89" stroke-dasharray="3 3"/><circle cx="38" cy="56" r="8" fill="#e7a6c1"/><circle cx="53" cy="57" r="7" fill="#c9986e"/><circle cx="45" cy="44" r="6" fill="#ac9cd7"/></svg>';
  }
  const roster=get('v15Roster');
  characters.forEach(ch=>{
    const b=document.createElement('button');
    b.type='button';b.className='v15-character';b.dataset.character=ch.id;
    b.setAttribute('aria-pressed','false');
    b.innerHTML=portrait(ch)+'<b>'+ch.name+'</b><small>'+(ch.playable?'플레이 가능':'개발 예정 · 미리보기')+'</small>';
    b.addEventListener('click',()=>showProfile(ch));roster.appendChild(b);
  });
  function showProfile(ch) {
    selected=ch;
    roster.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.character===ch.id)));
    get('v15Portrait').innerHTML=portrait(ch);
    get('v15CharacterName').textContent=ch.name;
    get('v15CharacterType').textContent=ch.type+(ch.playable?' · 기본 캐릭터':' · 개발 예정');
    get('v15Desc').textContent=ch.desc;
    get('v15Hp').textContent=ch.hp;
    get('v15Speed').textContent=ch.speed+'%';
    get('v15Width').textContent=ch.w+'%';
    get('v15Height').textContent=ch.h+'%';
    get('v15StomachArt').innerHTML=stomach(ch);
    get('v15StomachName').textContent=ch.shape;
    get('v15Skill').textContent='시작 스킬 · '+ch.skill;
    get('v15PreviewNote').textContent=ch.playable?'현재 V14.1 전투·위장 규칙으로 플레이할 수 있습니다.':'아래 능력치와 위장 특성은 기획값입니다. V16~V17에서 구현 예정입니다.';
    get('v15Play').disabled=!ch.playable;
    get('v15Play').textContent=ch.playable?'모험 시작 →':'개발 예정';
  }
  function showMenu(screen) {
    game.hidden=true;menu.hidden=false;
    title.hidden=screen!=='title';select.hidden=screen!=='select';
    if(screen==='title')get('v15Choose').focus();
    else {showProfile(selected);roster.querySelector('[aria-pressed="true"]').focus();}
  }
  get('v15Choose').addEventListener('click',()=>showMenu('select'));
  get('v15Back').addEventListener('click',()=>showMenu('title'));
  get('v15Play').addEventListener('click',()=>{
    if(!selected.playable)return;
    menu.hidden=true;game.hidden=false;
    reset();setState('run');get('battle').focus({preventScroll:true});
  });
  get('v15Return').addEventListener('click',()=>{
    if(['run','paused','level'].includes(state)&&!window.confirm('현재 플레이를 종료하고 타이틀로 돌아갈까요?'))return;
    setState('ready');keys.clear();touch=null;
    showMenu('title');
  });
  document.addEventListener('keydown',e=>{
    if(!menu.hidden&&!select.hidden&&e.key==='Escape'){e.preventDefault();showMenu('title');}
  });
  showProfile(selected);
  showMenu('title');
})();
