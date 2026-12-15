/* V25.5: each slime's stomach has its own feel. The plain physics numbers live in characters.js
   (gravity, slide = sideways damping per 1/60 s, bounce/wall/restitution, chainDelay); the engine's mergeStep
   and stomach drawing call these hooks for the behaviours that need code:
     jiggle (pudding)  a donut-or-bigger merge makes the jelly stomach wobble and shakes the desserts around it
     syrup  (berry)    landed desserts are drawn slowly toward the middle, over a pink syrup pool
     fizz   (soda)     every 3-4 s a bubble burst kicks a few low desserts upward (never near the danger line), with rising bubbles
   slick (mint) and solid (choco) are numbers only, plus a little look of their own. */
(() => {
  'use strict';
  const rnd = (a, b) => a + Math.random() * (b - a);
  const reduced = () => !!(window.juice && juice.reduced);
  const bubbles = [], sparks = [];
  let fizzIn = rnd(3, 4), wobble = 0, wobbleMax = 0, lastChar = null;

  function reset() { fizzIn = rnd(3, 4); wobble = wobbleMax = 0; bubbles.length = sparks.length = 0; }
  function bubble(g, burst, x) {
    return { x: x ?? rnd(g.left + 14, g.right - 14), y: burst ? g.floor - rnd(6, 60) : g.floor - 4, r: rnd(2, burst ? 6 : 4.5),
      vy: rnd(burst ? 90 : 40, burst ? 160 : 80), ph: rnd(0, 6.3), age: 0, life: rnd(1.5, 3.5) };
  }
  function fizz(orbs, g) {
    /* only desserts that sit well below the danger line, so a kick can never push one into it */
    const low = orbs.filter(o => o.landed && o.y - o.r > g.line + 95).sort((a, b) => b.y - a.y);
    const picks = low.slice(0, Math.max(1, Math.ceil(low.length / 2))).sort(() => Math.random() - .5).slice(0, 3);
    for (const o of picks) {
      o.vy -= rnd(190, 250); o.vx += rnd(-50, 50);
      if (!reduced()) for (let i = 0; i < 4; i++) bubbles.push(bubble(g, true, o.x + rnd(-o.r, o.r)));
    }
    if (!reduced()) for (let i = 0; i < 6; i++) bubbles.push(bubble(g, true));
  }

  window.stomachTraits = {
    reset,
    step(dt, orbs, g) {
      const ch = activeCharacter;
      if (ch !== lastChar) { lastChar = ch; reset(); }
      if (!orbs.length && (bubbles.length || wobble)) { wobble = 0; }
      wobble = Math.max(0, wobble - dt);
      if (ch.trait === 'syrup') {
        const cx = (g.left + g.right) / 2;
        const k = ch.syrupPull ?? .9, pool = g.floor - (g.floor - g.line) * .45; /* only the syrup pool near the bottom pulls, so the middle does not pile up into a tower */
        for (const o of orbs) if (o.landed && o.y > pool) o.vx += (cx - o.x) * k * dt;
      } else if (ch.trait === 'fizz') {
        fizzIn -= dt;
        if (fizzIn <= 0) { fizzIn = rnd(3, 4); if (orbs.length) fizz(orbs, g); }
        if (!reduced() && Math.random() < dt * 2.5) bubbles.push(bubble(g, false));
      } else if (ch.trait === 'slick') {
        if (!reduced() && Math.random() < dt * 1.6) sparks.push({ x: rnd(g.left + 10, g.right - 10), y: rnd(g.line + 20, g.floor - 10), age: 0, life: rnd(.6, 1.1) });
      }
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const q = bubbles[i]; q.age += dt; q.y -= q.vy * dt; q.x += Math.sin(q.age * 5 + q.ph) * 14 * dt;
        if (q.y < g.line - 30 || q.age > q.life) bubbles.splice(i, 1);
      }
      for (let i = sparks.length - 1; i >= 0; i--) if ((sparks[i].age += dt) > sparks[i].life) sparks.splice(i, 1);
    },
    merged(t, x, y, orbs) {
      if (activeCharacter.trait !== 'jiggle' || t < 2) return; /* t: 2 donut ... 5 whole cake */
      const k = Math.min(1, (t - 1) / 4);
      wobble = wobbleMax = .45 + .25 * k;
      for (const o of orbs) {
        if (!o.landed) continue;
        const f = Math.max(.25, 1 - Math.hypot(o.x - x, o.y - y) / 260);
        o.vx += rnd(-1, 1) * (35 + 55 * k) * f; o.vy -= (70 + 110 * k) * f * rnd(.6, 1);
      }
    },
    /* under the desserts: the syrup pool, the jelly shine wobble, chocolate chips on the walls */
    drawBack(ctx) {
      const ch = activeCharacter, g = stomachGeometry(MW, MH, ch);
      if (ch.trait === 'syrup') {
        ctx.save(); stomachPath(ctx, MW, MH, ch); ctx.clip();
        const h = 34, wave = reduced() ? 0 : Math.sin(performance.now() / 700) * 3;
        const grad = ctx.createLinearGradient(0, g.floor - h, 0, g.floor);
        grad.addColorStop(0, '#ff8fb400'); grad.addColorStop(1, '#ff8fb466');
        ctx.fillStyle = grad; ctx.beginPath(); ctx.moveTo(0, MH);
        for (let x = 0; x <= MW; x += 12) ctx.lineTo(x, g.floor - h + Math.sin(x / 40 + performance.now() / 900) * wave);
        ctx.lineTo(MW, MH); ctx.closePath(); ctx.fill(); ctx.restore();
      } else if (ch.trait === 'jiggle' && wobble > 0 && !reduced()) {
        const a = wobble / (wobbleMax || 1), s = Math.sin((wobbleMax - wobble) * 28) * a;
        ctx.save(); stomachPath(ctx, MW, MH, ch); ctx.clip();
        ctx.fillStyle = 'rgba(255,224,150,' + (.16 * a) + ')'; ctx.fillRect(0, 0, MW, MH);
        ctx.strokeStyle = 'rgba(255,240,200,' + (.55 * a) + ')'; ctx.lineWidth = 3; ctx.beginPath();
        for (let x = g.left; x <= g.right; x += 8) ctx.lineTo(x, g.top + 26 + Math.sin(x / 26) * 9 * s);
        ctx.stroke(); ctx.restore();
      } else if (ch.trait === 'solid') {
        ctx.save(); stomachPath(ctx, MW, MH, ch); ctx.clip(); ctx.fillStyle = '#3e231b33';
        for (let i = 0; i < 9; i++) { const x = g.left + 10 + (i * 37) % (g.right - g.left - 20), y = g.top + 40 + (i * 71) % (g.floor - g.top - 60); ctx.fillRect(x, y, 7, 7); }
        ctx.restore();
      }
    },
    /* over the desserts: soda bubbles, mint sparkles */
    drawFront(ctx) {
      if (reduced()) return;
      ctx.save();
      if (bubbles.length) {
        ctx.lineWidth = 1.5;
        for (const q of bubbles) {
          const a = Math.min(1, q.age * 4) * Math.max(0, 1 - q.age / q.life);
          ctx.strokeStyle = 'rgba(220,240,255,' + (.75 * a) + ')'; ctx.fillStyle = 'rgba(190,225,255,' + (.18 * a) + ')';
          ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
      }
      for (const s of sparks) {
        const a = Math.sin(Math.PI * s.age / s.life), r = 2 + 3 * a;
        ctx.strokeStyle = 'rgba(200,255,240,' + (.8 * a) + ')'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(s.x - r, s.y); ctx.lineTo(s.x + r, s.y); ctx.moveTo(s.x, s.y - r); ctx.lineTo(s.x, s.y + r); ctx.stroke();
      }
      ctx.restore();
    }
  };
})();
