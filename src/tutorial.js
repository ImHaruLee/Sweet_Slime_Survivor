/* V25.5: "How to play" card viewer and a first-run guided tutorial that runs inside a real game. */
(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const stage = get('sssStage');
  const DONE_KEY = 'sss-tutorial-v1';
  const tutorialDone = () => { try { return localStorage.getItem(DONE_KEY) === 'done'; } catch { return false; } };
  const markDone = () => { try { localStorage.setItem(DONE_KEY, 'done'); } catch {} };
  const isTouch = () => document.body.classList.contains('touch-ui') || matchMedia('(hover:none) and (pointer:coarse)').matches;

  /* ---------- small SVG pieces for the illustrations (320x220) ---------- */
  const SLIME_BODY = 'M64 215Q37 154 110 96Q149 65 180 26Q211 65 250 96Q323 154 296 215Q274 263 180 266Q86 263 64 215Z';
  const slime = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s}) translate(-180 -150)"><path d="${SLIME_BODY}" fill="#a6d9b9" stroke="#6f9e89" stroke-width="6"/><path d="M78 142Q87 116 119 95" stroke="#fff" stroke-opacity=".7" stroke-width="13" stroke-linecap="round" fill="none"/><ellipse cx="140" cy="140" rx="11" ry="14" fill="#54394e"/><ellipse cx="220" cy="140" rx="11" ry="14" fill="#54394e"/><ellipse cx="112" cy="166" rx="16" ry="8" fill="#f0a0b9"/><ellipse cx="248" cy="166" rx="16" ry="8" fill="#f0a0b9"/><path d="M164 166Q180 182 196 166" stroke="#54394e" stroke-width="6" fill="none" stroke-linecap="round"/></g>`;
  const blob = (x, y, r, c) => `<g><ellipse cx="${x}" cy="${y + r * .85}" rx="${r * .9}" ry="${r * .22}" fill="#8a536b22"/><path d="M${x - r} ${y + r * .55}Q${x - r} ${y - r} ${x} ${y - r}Q${x + r} ${y - r} ${x + r} ${y + r * .55}Q${x} ${y + r * .95} ${x - r} ${y + r * .55}Z" fill="${c}" stroke="#8f627d" stroke-width="2"/><circle cx="${x - r * .35}" cy="${y - r * .1}" r="${r * .13}" fill="#54394e"/><circle cx="${x + r * .35}" cy="${y - r * .1}" r="${r * .13}" fill="#54394e"/></g>`;
  const emoji = (x, y, size, e) => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" dominant-baseline="central">${e}</text>`;
  const label = (x, y, text, size = 15, fill = '#5b3152') => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" dominant-baseline="central" fill="${fill}" font-family="Jua,system-ui,sans-serif">${text}</text>`;
  const pill = (x, y, w, h, fill, stroke = '#fff') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${fill}" stroke="${stroke}" stroke-width="3"/>`;
  const field = '<rect x="0" y="0" width="320" height="220" fill="#fbe9cf"/><g fill="#f6dbb6">' + Array.from({ length: 48 }, (_, i) => { const cx = i % 8, cy = Math.floor(i / 8); return (cx + cy) % 2 ? `<rect x="${cx * 40}" y="${cy * 40}" width="40" height="40"/>` : ''; }).join('') + '</g>';
  const pocket = (x, y, w, h) => `<path d="M${x} ${y}H${x + w}V${y + h - 24}Q${x + w} ${y + h} ${x + w - 24} ${y + h}H${x + 24}Q${x} ${y + h} ${x} ${y + h - 24}Z" fill="#7d4c70" stroke="#fff" stroke-width="6" stroke-linejoin="round"/><path d="M${x + 4} ${y + 26}H${x + w - 4}" stroke="#d78a9e" stroke-width="2.5" stroke-dasharray="6 5"/>`;
  const arrow = (x1, y1, x2, y2, c = '#f0609c') => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 8"/><circle cx="${x2}" cy="${y2}" r="5" fill="${c}"/>`;
  const svg = body => `<svg viewBox="0 0 320 220" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;

  const PAGES = [
    {
      title: '목표: 보스 8마리 격파',
      text: () => '디저트 왕국에 슬라임들이 몰려와요. 3,000마리 처치마다 보스가 나타나요. 24,000킬에 케이크 여왕 슬라임이 등장하면 일반 적의 신규 생성이 멈춰요. 여왕을 격파하면 행복한 엔딩이 나와요!',
      art: () => svg(field + blob(52, 64, 18, '#f6a0b5') + blob(270, 70, 16, '#a8a0e8') + blob(64, 176, 15, '#f3b875') + blob(262, 172, 19, '#f6a0b5') + slime(160, 128, .3) +
        pill(108, 12, 104, 34, '#fff', '#f2c4d8') + label(160, 30, '👑 3,000킬', 18, '#c83f7c') + emoji(280, 26, 26, '👑'))
    },
    {
      title: '움직이면 공격은 자동',
      text: t => (t ? '전투 화면의 조이스틱을 끌어서 슬라임을 움직여요.' : 'WASD 또는 방향키로 슬라임을 움직여요.') + ' 공격은 자동이라 가까운 적을 알아서 공격해요. 적에게 둘러싸이지 않게 피해 다니세요.',
      art: t => svg(field + blob(250, 70, 17, '#a8a0e8') + blob(266, 150, 15, '#f6a0b5') + `<g stroke="#ffd24d" stroke-width="5" stroke-linecap="round"><path d="M150 100L228 76"/><path d="M152 118L244 146"/></g>` + slime(126, 110, .28) +
        (t ? `<circle cx="62" cy="168" r="38" fill="#ffffff8c" stroke="#fff" stroke-width="3"/><circle cx="80" cy="156" r="16" fill="#ffd2e4" stroke="#fff" stroke-width="3"/>` + arrow(62, 168, 96, 144, '#c83f7c')
          : ['W', 'A', 'S', 'D'].map((k, i) => { const x = [62, 30, 62, 94][i], y = [140, 176, 176, 176][i]; return `<rect x="${x - 15}" y="${y - 15}" width="30" height="30" rx="8" fill="#fff" stroke="#e2a6c2" stroke-width="3"/>` + label(x, y + 1, k, 16); }).join('')))
    },
    {
      title: '디저트 줍기',
      text: () => '적을 쓰러뜨리면 디저트가 떨어져요. 가까이 가면 자동으로 주워서 위장 위 대기열(NEXT)에 쌓여요. 대기열은 최대 12개까지 쌓을 수 있어요.',
      art: () => svg(field + slime(84, 138, .26) + arrow(130, 140, 186, 140) + emoji(208, 140, 30, '🍬') + emoji(258, 168, 30, '🍪') +
        pill(150, 14, 160, 40, '#fff', '#f2c4d8') + label(184, 34, 'NEXT', 14, '#8a5f7e') + emoji(228, 34, 22, '🍬') + emoji(256, 34, 22, '🍪') + emoji(284, 34, 22, '🍬'))
    },
    {
      title: '위장에 삼키기',
      text: t => (t ? '위장 칸을 톡 누르면' : '위장 칸을 클릭하면') + ' 대기열 맨 앞 디저트를 그 위치에 떨어뜨려요. ' + (t ? '0.7초 넘게 꾹 누르고 있으면' : '마우스를 0.7초 넘게 누르고 있으면') + ' 0.2초마다 연속으로 삼켜요(폭식). 민트 슬라임은 0.1초마다 삼켜요.',
      art: t => svg('<rect width="320" height="220" fill="#fff4f8"/>' + pocket(100, 46, 120, 162) + emoji(182, 24, 22, '🍬') + label(144, 24, 'NEXT', 13, '#8a5f7e') +
        arrow(182, 52, 182, 120, '#ffd24d') + emoji(182, 136, 26, '🍬') + emoji(134, 184, 30, '🍪') + emoji(188, 186, 26, '🍬') +
        (t ? emoji(244, 70, 40, '👆') : `<path d="M232 56l0 34 9-8 7 15 7-3-7-15 12-1z" fill="#fff" stroke="#5b3152" stroke-width="2.5" stroke-linejoin="round"/>`) +
        pill(232, 150, 80, 30, '#ffe1ec', '#fff') + label(272, 165, t ? '꾹 0.7초' : '누르고 0.7초', 13, '#c83f7c'))
    },
    {
      title: '같은 디저트끼리 합체',
      text: () => '위장 안에서 같은 디저트 두 개가 닿으면 한 단계 위 디저트로 합체해요. 연달아 합쳐지면 연쇄 합체! 사탕 → 쿠키 → 도넛 → 컵케이크 → 조각 케이크 → 홀케이크 순서예요.',
      art: () => svg('<rect width="320" height="220" fill="#fff4f8"/>' + emoji(78, 80, 40, '🍬') + label(122, 80, '+', 30, '#c83f7c') + emoji(166, 80, 40, '🍬') + label(212, 80, '→', 30, '#c83f7c') + emoji(262, 80, 46, '🍪') +
        `<g fill="#ffd24d">${[[262, 40], [298, 70], [232, 50]].map(([x, y]) => `<path d="M${x} ${y - 7}l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>`).join('')}</g>` +
        '<rect x="14" y="140" width="292" height="62" rx="20" fill="#fff" stroke="#f2c4d8" stroke-width="3"/>' +
        ['🍬', '🍪', '🍩', '🧁', '🍰', '🎂'].map((e, i) => emoji(38 + i * 49, 171, 26, e) + (i < 5 ? label(62 + i * 49, 171, '›', 18, '#c83f7c') : '')).join(''))
    },
    {
      title: '소화하고 레벨업',
      text: t => '홀케이크 두 개를 합치면 자동으로 소화되어 경험치 +486! 반짝이는 설탕 부스러기도 하나 주울 때마다 경험치 0.2가 올라요. 경험치 바가 가득 차면 카드 3장 중 하나를 골라 스킬을 얻거나 강화해요' + (t ? '.' : '(1 / 2 / 3 키).'),
      art: () => svg('<rect width="320" height="220" fill="#fff4f8"/>' + emoji(56, 54, 34, '🎂') + label(90, 54, '+', 24, '#c83f7c') + emoji(124, 54, 34, '🎂') + label(208, 54, '+486 XP', 26, '#f0609c') +
        '<rect x="20" y="96" width="280" height="22" rx="11" fill="#fff" stroke="#f2c4d8" stroke-width="3"/><rect x="23" y="99" width="212" height="16" rx="8" fill="#ff9cc4"/>' + label(160, 108, 'EXP', 12, '#fff') +
        [0, 1, 2].map(i => `<rect x="${44 + i * 82}" y="134" width="66" height="74" rx="14" fill="#fff" stroke="${['#ff9cc4', '#7cc6ff', '#b393ff'][i]}" stroke-width="4"/>` + emoji(77 + i * 82, 166, 26, ['🍬', '⚡', '🍪'][i]) + label(77 + i * 82, 196, String(i + 1), 13, '#8a5f7e')).join(''))
    },
    {
      title: '이것만 조심하세요',
      text: () => '위장이 위쪽 점선까지 차면 더 삼킬 수 없고, 점선에 오래 걸친 디저트는 밖으로 튕겨 나가요. 3,000킬마다 보스가 나타나요. 보스를 격파하면 다음 스테이지로 바뀌고 화려한 유물 상자를 떨어뜨려요. 가까이 가서 유물 3개 중 하나를 고르거나 선택 안 함을 눌러요. 유물은 최대 2개예요. 이미 2개가 있다면 새 유물을 고르고 기존 유물 하나를 교체할 수 있어요. 위장이 막히면 위장 아래 "전부 뱉기"로 한 번에 비울 수 있어요(경험치는 없어요). 보물상자를 열면 디저트를 한꺼번에 얻어요.',
      art: () => svg('<rect width="320" height="220" fill="#fff4f8"/>' + pocket(24, 40, 120, 166) + '<path d="M28 66H140" stroke="#ff6b6b" stroke-width="3" stroke-dasharray="6 5"/>' +
        emoji(56, 184, 30, '🍰') + emoji(108, 184, 30, '🧁') + emoji(60, 140, 30, '🍩') + emoji(108, 134, 30, '🍰') + emoji(84, 90, 30, '🍩') + pill(46, 14, 76, 28, '#ff6b6b') + label(84, 28, 'FULL', 15, '#fff') +
        emoji(232, 70, 54, '👑') + ['3천','6천','9천','12천','15천','18천','21천','24천'].map((m,i)=>pill(162+(i%4)*38,116+Math.floor(i/4)*34,36,26,i===7?'#ffd24d':'#fff','#f2c4d8')+label(180+(i%4)*38,129+Math.floor(i/4)*34,m,11)).join(''))
    }
  ];

  /* ---------- How to play dialog ---------- */
  const howTo = document.createElement('div');
  howTo.id = 'howTo'; howTo.className = 'sss-menu tut-howto'; howTo.hidden = true;
  howTo.setAttribute('role', 'dialog'); howTo.setAttribute('aria-modal', 'true'); howTo.setAttribute('aria-labelledby', 'howToTitle');
  howTo.innerHTML = '<div class="sss-menu-card howto-card"><h2 id="howToTitle" class="ribbon ribbon-big">게임 방법</h2>' +
    '<button type="button" class="howto-skip" id="howToSkip">건너뛰기 ✕</button>' +
    '<div class="howto-page"><div class="howto-art" id="howToArt"></div><div class="howto-text"><span class="howto-count" id="howToCount"></span><h3 id="howToHeading"></h3><p id="howToBody"></p></div></div>' +
    '<div class="howto-dots" id="howToDots"></div>' +
    '<div class="howto-nav"><button type="button" class="pill pill-white" id="howToPrev">이전</button><button type="button" class="pill pill-mint" id="howToTutorial" hidden>따라하기 튜토리얼</button><button type="button" class="pill" id="howToNext">다음</button></div></div>';
  stage.append(howTo);
  let page = 0, context = 'title', opener = null;
  function renderPage() {
    const t = isTouch(), p = PAGES[page], last = page === PAGES.length - 1;
    get('howToArt').innerHTML = p.art(t);
    get('howToCount').textContent = (page + 1) + ' / ' + PAGES.length;
    get('howToHeading').textContent = p.title;
    get('howToBody').textContent = p.text(t);
    get('howToPrev').disabled = page === 0;
    get('howToNext').textContent = last ? (context === 'title' ? '닫기' : '게임으로') : '다음';
    get('howToTutorial').hidden = !(last && context === 'title');
    const dots = get('howToDots'); dots.innerHTML = '';
    PAGES.forEach((_, i) => { const d = document.createElement('button'); d.type = 'button'; d.setAttribute('aria-label', (i + 1) + '번째 장'); d.setAttribute('aria-current', String(i === page)); d.onclick = () => { page = i; renderPage(); }; dots.append(d); });
  }
  function openHowTo(where) { context = where; page = 0; opener = document.activeElement; howTo.hidden = false; renderPage(); get('howToNext').focus(); }
  function closeHowTo() { howTo.hidden = true; if (opener && opener.focus) opener.focus(); }
  get('howToSkip').onclick = closeHowTo;
  get('howToPrev').onclick = () => { if (page > 0) { page--; renderPage(); } };
  get('howToNext').onclick = () => { if (page < PAGES.length - 1) { page++; renderPage(); } else closeHowTo(); };
  get('howToTutorial').onclick = () => { closeHowTo(); playTutorial(); };
  get('howToOpen').addEventListener('click', () => openHowTo('title'));
  get('howToMenu').addEventListener('click', () => openHowTo('game'));
  addEventListener('keydown', e => {
    if (howTo.hidden) return;
    if (e.key === 'Escape') { closeHowTo(); }
    else if (e.key === 'ArrowRight') get('howToNext').click();
    else if (e.key === 'ArrowLeft') get('howToPrev').click();
    else return;
    e.preventDefault(); e.stopImmediatePropagation();
  }, true);

  /* ---------- guided tutorial inside a real run ---------- */
  const bubble = document.createElement('div');
  bubble.className = 'tut-bubble'; bubble.hidden = true; bubble.setAttribute('role', 'status'); bubble.setAttribute('aria-live', 'polite');
  bubble.innerHTML = '<div class="tut-head"><span class="tut-count"></span><b class="tut-title"></b><button type="button" class="tut-skip">건너뛰기</button></div><p class="tut-text"></p><button type="button" class="tut-next pill pill-small" hidden>모험 시작!</button>';
  get('battle').parentElement.append(bubble);
  const q = s => bubble.querySelector(s);
  const panel = s => document.querySelector('#gameRoot ' + s);
  const ensureQueue = n => { while (queue.length < n && addOrb(0)) {} };
  const focusBattle = () => get('battle').focus({ preventScroll: true });

  const STEPS = [
    { title: '움직여 보기', text: t => t ? '반짝이는 조이스틱을 끌어서 슬라임을 움직여 보세요.' : 'WASD나 방향키로 슬라임을 움직여 보세요.',
      target: t => t ? get('joystick') : panel('.sss-battle'),
      enter(s) { s.x = p.x; s.y = p.y; s.dist = 0; },
      tick(s) { s.dist += Math.hypot(p.x - s.x, p.y - s.y); s.x = p.x; s.y = p.y; return s.dist >= 160; } },
    { title: '자동 공격', text: () => '공격은 자동이에요! 적에게 다가가면 슬라임이 알아서 공격해요. 적 2마리를 쓰러뜨려 보세요. (튜토리얼 중에는 다치지 않아요)',
      target: () => panel('.sss-battle'),
      enter(s) { s.kills = kills; for (let i = 0; i < 3; i++) { const a = Math.PI * 2 * i / 3 + Math.random(); enemies.push(makeEnemy(p.x + Math.cos(a) * 150, p.y + Math.sin(a) * 150, 0)); } },
      tick(s) { if (!enemies.some(e => !e.boss) && kills < s.kills + 2) enemies.push(makeEnemy(p.x + 150, p.y, 0)); return kills >= s.kills + 2; } },
    { title: '디저트 줍기', text: () => '바닥에 떨어진 사탕 🍬에 다가가 주워 보세요. 주운 디저트는 위장 위 대기열(NEXT)에 쌓여요.',
      target: () => panel('.sss-battle'), event: 'eat',
      enter() { if (!dessertDrops.some(d => Math.hypot(d.x - p.x, d.y - p.y) < 260)) { const dir = p.x < WORLD_W / 2 ? 1 : -1; spawnDessert(Math.min(WORLD_W - 30, Math.max(30, p.x + dir * 120)), p.y, 0); } } },
    { title: '삼키기', text: t => (t ? '반짝이는 위장 칸을 톡 눌러 보세요.' : '반짝이는 위장 칸을 클릭해 보세요.') + ' 대기열 맨 앞 디저트가 누른 자리로 떨어져요.',
      target: () => panel('.sss-stomach'), event: 'drop', enter() { ensureQueue(3); } },
    { title: '합체', text: t => '같은 디저트 두 개가 닿으면 한 단계 위 디저트로 합체해요. 방금 떨어뜨린 사탕 위를 한 번 더 ' + (t ? '눌러' : '클릭해') + ' 쿠키 🍪를 만들어 보세요!',
      target: () => panel('.sss-stomach'), event: 'merge', enter() { ensureQueue(3); }, tick() { ensureQueue(2); return false; } },
    { title: '폭식 (연속 삼키기)', text: t => (t ? '위장 칸을 0.7초 넘게 꾹 누르고 있어 보세요.' : '위장 칸에서 마우스 버튼을 0.7초 넘게 꾹 누르고 있어 보세요.') + ' '+swallowRepeatInterval().toFixed(1)+'초마다 연속으로 삼켜요.',
      target: () => panel('.sss-stomach'), event: 'hold', enter() { ensureQueue(6); }, tick() { ensureQueue(3); return false; } },
    { title: '레벨업', text: () => '반짝이는 설탕 부스러기는 하나 주울 때마다 경험치 0.2가 올라요. 주변 부스러기를 모아 경험치 바를 채우고, 레벨업 카드 하나를 골라 보세요!',
      target: () => panel('.xp-gauge'),
      enter(s) { s.level = level; const n = Math.min(60, Math.max(10, Math.ceil((need() - xp) * 5) + 6)); for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, r = 50 + Math.random() * 110; addDust(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r); } },
      tick(s) { return level > s.level; } },
    { title: '준비 완료!', text: () => '홀케이크 두 개를 합치면 자동으로 소화되어 경험치 +486! 위장이 위쪽 점선을 넘지 않게 조심하고, 3,000킬마다 나오는 보스를 이기고 유물 상자를 여세요. 마지막 케이크 여왕 슬라임을 격파하면 승리예요.',
      target: () => null, info: true }
  ];
  let active = false, index = 0, stepState = {}, focused = null, advancing = 0;
  function setFocus(el) { if (focused) focused.classList.remove('tut-focus'); focused = el || null; if (focused) focused.classList.add('tut-focus'); }
  function showStep() {
    const s = STEPS[index], t = isTouch();
    stepState = {}; bubble.classList.remove('done');
    q('.tut-count').textContent = (index + 1) + ' / ' + STEPS.length;
    q('.tut-title').textContent = s.title;
    q('.tut-text').textContent = s.text(t);
    q('.tut-next').hidden = !s.info;
    q('.tut-skip').hidden = !!s.info;
    setFocus(s.target(t));
    if (s.enter) s.enter(stepState);
    bubble.classList.remove('pop'); void bubble.offsetWidth; bubble.classList.add('pop');
    syncBubble();
  }
  function complete() {
    if (advancing) return;
    bubble.classList.add('done'); q('.tut-text').textContent = '잘했어요!'; sound.event('pick');
    advancing = setTimeout(() => { advancing = 0; if (!active) return; index++; showStep(); }, 900);
  }
  function emit(name) {
    if (!active || advancing) return;
    const s = STEPS[index];
    if (s.event === name || (s.event === 'drop' && name === 'hold')) complete();
  }
  function start() { if (active) stop(); active = true; index = 0; showStep(); }
  function stop() { active = false; clearTimeout(advancing); advancing = 0; bubble.hidden = true; setFocus(null); }
  function finish() { markDone(); stop(); }
  function syncBubble() { bubble.hidden = !active || state !== 'run'; if (focused) focused.classList.toggle('tut-focus', !bubble.hidden); if (!bubble.hidden) dockBubble(); }
  /* Phone upright (ui.css sets --tut-dock:1): the bubble covers the whole boss/menu and stat rows (full width, at least down to the
     battle view) instead of the battle view, so the field and stomach stay visible and nothing peeks out from behind it.
     The EXP row above stays uncovered for the level-up step. Elsewhere it sits at the top of the battle view. */
  const arena = get('battle').parentElement, root = get('gameRoot');
  function dockBubble() {
    const tools = panel('.sss-tools'), stats = panel('.sss-stats'), dock = !!tools && getComputedStyle(root).getPropertyValue('--tut-dock').trim() === '1';
    const home = dock ? root : arena;
    if (bubble.parentElement !== home) home.append(bubble);
    bubble.classList.toggle('docked', dock);
    bubble.style.top = dock ? tools.offsetTop + 'px' : '';
    bubble.style.left = dock ? tools.offsetLeft + tools.offsetWidth / 2 + 'px' : '';
    bubble.style.width = dock ? tools.offsetWidth + 'px' : '';
    bubble.style.minHeight = dock && stats ? stats.offsetTop + stats.offsetHeight - tools.offsetTop + 'px' : '';
  }
  addEventListener('resize', () => { if (!bubble.hidden) dockBubble(); });
  addEventListener('orientationchange', () => setTimeout(() => { if (!bubble.hidden) dockBubble(); }, 300));
  q('.tut-skip').onclick = () => { finish(); say('튜토리얼을 건너뛰었어요. 메뉴 → 게임 방법에서 다시 볼 수 있어요.'); focusBattle(); };
  q('.tut-next').onclick = () => { finish(); say('모험 시작! 3,000킬마다 보스에 도전하세요.'); focusBattle(); };

  /* Hooks into the game: wrap a few global functions instead of editing the engine. */
  const origStep = step;
  step = function (dt) {
    origStep(dt);
    if (!active) return;
    elapsed = Math.max(0, elapsed - dt); /* tutorial time doesn't count toward the 15-minute run */
    const s = STEPS[index];
    if (!advancing && s.tick && s.tick(stepState)) complete();
  };
  const origDrop = drop;
  drop = function (now, repeating) { const r = origDrop(now, repeating); if (r === 'ok') emit(repeating ? 'hold' : 'drop'); return r; };
  const origMerged = progress.merged;
  progress.merged = function () { origMerged.apply(this, arguments); emit('merge'); };
  const origEat = juice.eat;
  juice.eat = function () { origEat.apply(this, arguments); emit('eat'); };
  const origHurt = campaign.hurt;
  campaign.hurt = function () { if (active) return; return origHurt.apply(this, arguments); };
  const origSetState = setState;
  setState = function (s) { origSetState(s); if (['ready', 'dead', 'win'].includes(s)) stop(); syncBubble(); };
  const origReset = reset;
  reset = function () { stop(); return origReset.apply(this, arguments); };

  /* First run from the slime select screen starts the tutorial. */
  get('v15Play').addEventListener('click', () => { if (state === 'run' && !tutorialDone()) start(); });
  function playTutorial() {
    sound.unlock(); selectCharacter('milky');
    get('v15Menu').hidden = true; get('gameRoot').hidden = false;
    reset(); setState('run'); start(); focusBattle();
  }
  window.sssTutorial = { start: playTutorial, openHowTo, done: tutorialDone };
})();
