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
    get('v15CharacterType').textContent=ch.type+(ch.playable?' · 플레이 가능':' · 개발 예정');
    get('v15Desc').textContent=ch.desc;
    get('v15Hp').textContent=ch.hp;
    get('v15Speed').textContent=ch.speed+'%';
    get('v15Width').textContent=ch.w+'%';
    get('v15Height').textContent=ch.h+'%';
    get('v15StomachArt').innerHTML=stomach(ch);
    get('v15StomachName').textContent=ch.shape;
    get('v15Skill').textContent='시작 스킬 · '+ch.skill;
    get('v15PreviewNote').textContent='위장 특성과 기본 능력치는 한 판 동안 고정됩니다.';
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
    sound.unlock();selectCharacter(selected.id);menu.hidden=true;game.hidden=false;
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
