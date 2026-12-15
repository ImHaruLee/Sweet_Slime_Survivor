/* V25.5: press anywhere on a scrolling list and drag to slide it, like a phone (skill row, slime list, slime detail, codex).
   Touch already pans natively (and a pan cancels the tap); mouse and pen are handled here.
   A short press without moving (under 6px) still counts as a click; after a drag the click is swallowed. */
(() => {
  'use strict';
  const DRAG_START = 6;
  window.sssDragScroll = (el, { onStart } = {}) => {
    if (!el || el.dataset.dragScroll) return;
    el.dataset.dragScroll = '1';
    let drag = null, swallowClick = false;
    /* the stage is CSS-scaled: a pointer move of N screen px is N / scale layout px */
    const scale = () => { const stage = document.getElementById('sssStage'); return (stage ? stage.getBoundingClientRect().width / stage.offsetWidth : 1) || 1; };
    const end = e => {
      if (!drag || (e && e.pointerId !== drag.id)) return;
      if (drag.moved) { swallowClick = true; setTimeout(() => { swallowClick = false; }, 0); }
      try { if (el.hasPointerCapture(drag.id)) el.releasePointerCapture(drag.id); } catch {}
      el.classList.remove('dragging'); drag = null;
    };
    el.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch' || e.button !== 0) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, left: el.scrollLeft, top: el.scrollTop, moved: false };
    });
    el.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved) {
        if (Math.hypot(dx, dy) < DRAG_START) return;
        drag.moved = true; el.classList.add('dragging');
        try { el.setPointerCapture(e.pointerId); } catch {} /* keeps the drag going outside the list; harmless if the pointer is already gone */
        if (onStart) onStart();
      }
      const k = scale(); el.scrollLeft = drag.left - dx / k; el.scrollTop = drag.top - dy / k;
    });
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('lostpointercapture', end);
    /* a drag must not also count as a click on the card or chip it started on */
    el.addEventListener('click', e => { if (swallowClick) { swallowClick = false; e.stopPropagation(); e.preventDefault(); } }, true);
  };
})();
