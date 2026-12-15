/* V25.5: each slime's stomach has its own feel. The plain physics numbers live in characters.js
   (gravity, slide = sideways damping per 1/60 s, bounce/wall/restitution, chainDelay); the engine's mergeStep
   and stomach drawing call these hooks for the behaviours that need code:
     jiggle (pudding)  a donut-or-bigger merge makes the jelly stomach wobble and shakes the desserts around it
     syrup  (berry)    landed desserts are drawn slowly toward the middle, over a pink syrup pool
     fizz   (soda)     every 3-4 s a bubble burst kicks a few low desserts upward (never near the danger line), with rising bubbles
   slick (mint) is a numbers-only trait; solid (choco) transmits equal per-dessert weight down the stack.
   Every stomach also animates its desserts differently (squash spring, roll, stretch): see ANIM below. */
(() => {
  'use strict';
  const rnd = (a, b) => a + Math.random() * (b - a);
  const reduced = () => !!(window.juice && juice.reduced);
  const bubbles = [], sparks = [];
  let fizzIn = rnd(3, 4), wobble = 0, wobbleMax = 0, lastChar = null;

  function reset() { fizzIn = rnd(3, 4); wobble = wobbleMax = 0; bubbles.length = sparks.length = 0; }

  /* Dessert animation per stomach: soft desserts that touch and push each other.
     Every dessert carries a squash spring (o._sq: + flattened, - stretched tall), always drawn straight up and down standing on
     its bottom (squashing along the contact direction looked like being crushed diagonally). Each step looks at what it
     touches - other desserts and the stomach walls (this runs before the engine separates overlapping desserts, so the overlap
     is the push between them):
       press   resting contacts flatten it a little; desserts under others carry their weight and flatten more
       hit     desserts that bump into each other (or land) kick the spring
       couple  a dessert's wobble spreads into the desserts touching it, so a pile jiggles together
     k is the spring stiffness, c its damping.
       standard  light squash that settles quickly
       jiggle    big, slow, wobbly squash that spreads through the pile (and the merge shake wobbles them too)
       slick     light squash; desserts roll with their sliding speed and stretch sideways while sliding
       syrup     slow, sticky squash, desserts sag and press into each other
       solid     heavy downward impacts and sustained compression of supporting desserts
       fizz      springy, bouncy squash that ripples through neighbours, a stretch when a bubble kicks them up, faint fizz */
  const ANIM = {
    standard: { k: 380, c: 15, hit: .16, press: .5, couple: .08 },
    jiggle: { k: 160, c: 4.5, hit: .3, press: .9, couple: .35 },
    slick: { k: 420, c: 18, hit: .12, press: .3, couple: .05, roll: true, stretch: true },
    syrup: { k: 110, c: 17, hit: .22, press: .8, couple: .2, sag: .05 },
    solid: { k: 520, c: 34, hit: .09, press: .30, couple: 0, load: .085 },
    fizz: { k: 300, c: 6, hit: .3, press: .75, couple: .4, idle: .018 }
  };
  const anim = () => ANIM[activeCharacter.trait] || ANIM.standard;
  const kick = (o, amount) => { o._sqv = (o._sqv || 0) + amount * Math.sqrt(anim().k); };
  /* gather contacts: o._c = {press: how hard it is squeezed, n: neighbours touching it} */
  function contacts(orbs, a, ch) {
    for (const o of orbs) o._c = { press: 0, n: [], supports: a.load ? [] : null, weight: 1 };
    const add = (o, ux, uy, w) => { o._c.press += w; };
    for (let i = 0; i < orbs.length; i++) for (let j = i + 1; j < orbs.length; j++) {
      const u = orbs[i], v = orbs[j], hit = dessertContact(u,v,1.5);
      if (!hit) continue;
      const {nx,ny,depth}=hit, overlap=(depth+1.5)/Math.min(u.r,v.r);
      /* the lower one carries the upper one's weight */
      const wu = Math.min(1, overlap * 2) * (ny > .3 ? .6 : ny < -.3 ? 1.4 : 1), wv = Math.min(1, overlap * 2) * (ny > .3 ? 1.4 : ny < -.3 ? .6 : 1);
      // Choco uses equal weight for every dessert, independently of nominal tier/radius.
      add(u, nx, ny, wu * (a.load ? 1 : v.r / u.r)); add(v, -nx, -ny, wv * (a.load ? 1 : u.r / v.r)); u._c.n.push(v); v._c.n.push(u);
      if(a.load && Math.abs(ny)>.28){
        const upper=ny>0?u:v,lower=ny>0?v:u;
        if(upper.y<lower.y && lower.landed)upper._c.supports.push({o:lower,w:Math.abs(ny)});
      }
      const rel = (u.vx - v.vx) * nx + (u.vy - v.vy) * ny; /* closing speed along the contact line */
      if (rel > 70) {
        const s = a.hit * Math.min(1, (rel - 40) / 480);
        if(a.load&&Math.abs(ny)>.28){const upper=ny>0?u:v,lower=ny>0?v:u;kick(upper,s*.45);kick(lower,s*1.35);}
        else{kick(u,s*.8);kick(v,s*.8);}
      }
    }
    // Transmit each supported dessert's unit weight through its contacts, top to bottom.
    // Divide between supports, so one dessert does not count twice at a corner.
    if(a.load)for(const o of [...orbs].sort((u,v)=>u.y-v.y)){
      const supports=o._c.supports,total=supports.reduce((sum,q)=>sum+q.w,0);
      if(total>0)for(const q of supports)q.o._c.weight+=o._c.weight*q.w/total;
    }
    const walls = stomachGeometry(MW, MH, ch).walls;
    for (const o of orbs) for (const w of walls) { const d = (o.x - w.x) * w.nx + (o.y - w.y) * w.ny; const reach=dessertSupport(o,w.nx,w.ny); if (d < reach + 1.5) add(o, -w.nx, -w.ny, Math.min(1, (reach + 1.5 - d) / 3) * (w.ny < -.5 ? 1.3 : .7)); }
  }
  function animate(o, dt, a, now) {
    const c = o._c || { press: 0, n: [] };
    const pv = o._pvy ?? 0;
    if (pv > 110 && o.vy < pv * .45) kick(o, a.hit * Math.min(1, (pv - Math.max(0, o.vy)) / 520)); /* landed hard */
    o._pvy = o.vy;
    // Smooth contact load so temporary gaps during ellipse relaxation do not flicker.
    if(a.load){const target=Math.max(0,(c.weight||1)-1);o._solidLoad=(o._solidLoad||0)+(target-(o._solidLoad||0))*(1-Math.exp(-14*dt));}
    const compression=a.load?Math.min(.24,(o._solidLoad||0)*a.load):0;
    const rest = Math.min(a.load?.30:.16, Math.min(.16, c.press * .045 * a.press)+compression) + (a.sag && o.landed ? a.sag : 0) + (a.idle ? a.idle * Math.sin(now * 5.5 + o.id * 1.7) : 0);
    /* wobble spreads into touching neighbours */
    let pull = 0; if (a.couple) for (const v of c.n) pull += ((v._sq || 0) - (o._sq || 0));
    o._sqv = (o._sqv || 0) + (-a.k * ((o._sq || 0) - rest) + a.couple * a.k * pull - a.c * (o._sqv || 0)) * dt;
    o._sq = Math.max(-.32, Math.min(.38, (o._sq || 0) + o._sqv * dt));
    if (a.roll) o._rot = ((o._rot || 0) + o.vx * dt / o.r) % (Math.PI * 2);
  }
  function bubble(g, burst, x) {
    return { x: x ?? rnd(g.left + 14, g.right - 14), y: burst ? g.floor - rnd(6, 60) : g.floor - 4, r: rnd(2, burst ? 6 : 4.5),
      vy: rnd(burst ? 90 : 40, burst ? 160 : 80), ph: rnd(0, 6.3), age: 0, life: rnd(1.5, 3.5) };
  }
  function fizz(orbs, g) {
    /* only desserts that sit well below the danger line, so a kick can never push one into it */
    const low = orbs.filter(o => o.landed && dessertTop(o) > g.line + 95).sort((a, b) => b.y - a.y);
    const picks = low.slice(0, Math.max(1, Math.ceil(low.length / 2))).sort(() => Math.random() - .5).slice(0, 3);
    for (const o of picks) {
      o.vy -= rnd(190, 250); o.vx += rnd(-50, 50); kick(o, -.2); /* popped up: stretch tall */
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
      const a = anim(), now = performance.now() / 1000;
      contacts(orbs, a, ch);
      for (const o of orbs) { animate(o, dt, a, now); refreshDessertShape(o,ch); }
    },
    /* Draw precisely the ellipse used for collisions. Reduced motion only hides decorative rotation/particles. */
    drawDessert(ctx, o) {
      const sx=dessertRX(o)/o.r,sy=dessertRY(o)/o.r,rot=reduced()?0:(o._rot||0);
      if(sx===1&&sy===1&&!rot){dessert(ctx,o.x,o.y,o.r,o.t);return;}
      ctx.save();ctx.translate(o.x,o.y);ctx.scale(sx,sy);if(rot)ctx.rotate(rot);
      dessert(ctx,0,0,o.r,o.t);ctx.restore();
    },
    merged(t, x, y, orbs) {
      if (activeCharacter.trait !== 'jiggle' || t < 2) return; /* t: 2 donut ... 5 whole cake */
      const k = Math.min(1, (t - 1) / 4);
      wobble = wobbleMax = .45 + .25 * k;
      for (const o of orbs) {
        if (!o.landed) continue;
        const f = Math.max(.25, 1 - Math.hypot(o.x - x, o.y - y) / 260);
        o.vx += rnd(-1, 1) * (35 + 55 * k) * f; o.vy -= (70 + 110 * k) * f * rnd(.6, 1); kick(o, (Math.random() < .5 ? -1 : 1) * (.1 + .14 * k) * f);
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
