/* V25.5: tap or click an owned skill (or relic) in the sidebar to read what it does. */
(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const stage = get('sssStage');
  const pop = document.createElement('div');
  pop.className = 'skill-pop'; pop.hidden = true; pop.setAttribute('role', 'tooltip');
  stage.append(pop);
  let anchor = null;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function skillHtml(k) {
    const r = skills[k]; if (!r) return '';
    const l = lv(k), info = r.fusion ? fusionInfo(k) : null;
    const combos = r.fusion ? [] : fusionRecipes.filter(e => e.a === k || e.b === k).map(e => esc(e.name) + ': ' + esc(skills[e.a].name) + ' Lv.5 + ' + esc(skills[e.b].name) + ' Lv.5');
    return '<div class="skill-pop-head"><span class="skill-pop-icon">' + displaySkillIcon(k) + '</span><div><b>' + esc(displaySkillName(k)) + '</b><small>' + (r.fusion ? '✦ 합성 스킬 · ' : '') + 'Lv.' + l + ' / 5' + (l >= 5 ? ' (최대)' : '') + '</small></div></div>' +
      '<p>' + esc(r.desc) + '</p>' +
      (info ? '<p class="skill-pop-note">재료: ' + esc(skills[info.a].name) + ' Lv.5 + ' + esc(skills[info.b].name) + ' Lv.5</p>' : '') +
      (combos.length ? '<p class="skill-pop-note">합성 가능: ' + combos.join('<br>') + '</p>' : '');
  }
  function relicHtml(el) {
    const t = el.getAttribute('title') || '', i = t.indexOf(' · ');
    return '<div class="skill-pop-head"><span class="skill-pop-icon">' + esc(el.textContent) + '</span><div><b>' + esc(i < 0 ? t : t.slice(0, i)) + '</b><small>유물</small></div></div><p>' + esc(i < 0 ? '' : t.slice(i + 3)) + '</p>';
  }
  function close() { if (anchor) anchor.classList.remove('is-open'); anchor = null; pop.hidden = true; }
  function open(el) {
    const html = el.dataset.skill ? skillHtml(el.dataset.skill) : relicHtml(el);
    if (!html) return;
    if (anchor) anchor.classList.remove('is-open');
    anchor = el; el.classList.add('is-open');
    pop.innerHTML = html; pop.hidden = false;
    /* Position in stage units (the stage is CSS-scaled): above the chip, or below when there is no room. */
    const sr = stage.getBoundingClientRect(), k = sr.width / stage.offsetWidth || 1, r = el.getBoundingClientRect();
    const cx = (r.left + r.width / 2 - sr.left) / k, top = (r.top - sr.top) / k, bottom = (r.bottom - sr.top) / k;
    const w = pop.offsetWidth, h = pop.offsetHeight, gap = 14;
    pop.style.left = Math.max(10, Math.min(stage.offsetWidth - w - 10, cx - w / 2)) + 'px';
    pop.style.top = (top - h - gap >= 10 ? top - h - gap : Math.min(stage.offsetHeight - h - 10, bottom + gap)) + 'px';
  }
  const chipOf = t => t.closest && t.closest('#build .skill-chip[data-skill], #relicSlots .relic-slot.owned');
  document.addEventListener('click', e => {
    const chip = chipOf(e.target);
    if (chip) { if (chip === anchor) close(); else open(chip); return; }
    if (!pop.hidden && !pop.contains(e.target)) close();
  });
  document.addEventListener('keydown', e => {
    if (!pop.hidden && e.key === 'Escape') { close(); e.preventDefault(); e.stopImmediatePropagation(); return; }
    const chip = (e.key === 'Enter' || e.key === ' ') && chipOf(e.target);
    if (chip) { e.preventDefault(); e.stopImmediatePropagation(); if (chip === anchor) close(); else open(chip); }
  }, true);
  /* The sidebar re-renders on level up, fusion and relic pick: drop a card whose chip is gone. */
  const watch = new MutationObserver(() => { if (anchor && !anchor.isConnected) close(); });
  for (const id of ['build', 'relicSlots']) if (get(id)) watch.observe(get(id), { childList: true });
  addEventListener('resize', close);
})();
