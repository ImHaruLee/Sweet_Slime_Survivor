/* V25.5: skill visuals that match the skill names (the engine hooks call these; all positions are world coordinates).
     drops     something falls from above onto a marked spot and then hits (pudding, star candy, cherry, meteor, candy shell)
     fans      a filled wedge for fan-shaped attacks (macaron fan, rainbow macaron)
     beams     straight beams with a white core (candy cane, royal beams) instead of the bent lightning line
     shots     sugar bolts drawn as small wrapped candies (blue for the sparkling fusion)
     blades    cookies that circle the slime (plain, storm, and big saw cookies)
   update(dt) runs every game step, drawGround() under the enemies, drawAir() over them. */
(() => {
  'use strict';
  /* landed: what just hit the ground stays a moment (a squash on impact, then a fade) so you can see what it was */
  const drops = [], fans = [], landed = [], LINGER = .4;
  const reduced = () => !!(window.juice && juice.reduced);
  const KIND = {
    pudding: { icon: '🍮', size: 30, height: 260 },
    star: { icon: '🌟', size: 18, height: 220 },
    cherry: { icon: '🍒', size: 22, height: 200 },
    meteor: { icon: '☄️', size: 40, height: 320 },
    shell: { icon: '🍬', size: 20, height: 280 }
  };
  window.skillFx = {
    /* kind: KIND key; delay: seconds until it lands; r: ground marker radius; onLand(): the hit */
    drop(o) { drops.push({ age: 0, delay: .35, r: 30, color: '#ffd16e', ...o }); },
    fan(o) { fans.push({ age: 0, life: .28, ...o }); },
    reset() { drops.length = 0; fans.length = 0; landed.length = 0; },
    update(dt) {
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i]; d.age += dt;
        if (d.age >= d.delay) { drops.splice(i, 1); landed.push({ kind: d.kind, x: d.x, y: d.y, spin: d.spin, age: 0 }); if (d.onLand) d.onLand(d); }
      }
      for (let i = landed.length - 1; i >= 0; i--) if ((landed[i].age += dt) >= LINGER) landed.splice(i, 1);
      for (let i = fans.length - 1; i >= 0; i--) if ((fans[i].age += dt) >= fans[i].life) fans.splice(i, 1);
    },
    drawGround(c) {
      /* landing marker: a shadow that darkens and a ring that closes in as the drop arrives */
      for (const d of drops) {
        const f = Math.min(1, d.age / d.delay);
        c.save(); c.globalAlpha = .25 + .35 * f; c.fillStyle = '#5a2e4a';
        c.beginPath(); c.ellipse(d.x, d.y, d.r * (.35 + .45 * f), d.r * (.15 + .2 * f), 0, 0, Math.PI * 2); c.fill();
        c.globalAlpha = .7 * (1 - f) + .2; c.strokeStyle = d.color; c.lineWidth = 2;
        c.beginPath(); c.arc(d.x, d.y, d.r * (1.6 - .6 * f), 0, Math.PI * 2); c.stroke(); c.restore();
      }
      for (const f of fans) {
        const a = 1 - f.age / f.life;
        c.save(); c.globalAlpha = .38 * a; c.fillStyle = f.color;
        c.beginPath(); c.moveTo(f.x, f.y); c.arc(f.x, f.y, f.range, f.dir - f.half, f.dir + f.half); c.closePath(); c.fill();
        c.globalAlpha = .75 * a; c.strokeStyle = '#fff'; c.lineWidth = 2.5;
        c.beginPath(); c.arc(f.x, f.y, f.range * (.55 + .45 * (f.age / f.life)), f.dir - f.half, f.dir + f.half); c.stroke(); c.restore();
      }
    },
    drawAir(c) {
      for (const d of drops) {
        /* falls from rest and speeds up like a dropped object (height 1 - t^2), hitting the ground at full speed */
        const k = KIND[d.kind] || KIND.shell, f = Math.min(1, d.age / d.delay), h = k.height * (1 - f * f);
        c.save(); c.font = k.size + 'px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
        if (d.kind === 'meteor' && !reduced()) { c.globalAlpha = .5; c.strokeStyle = '#ffb2d6'; c.lineWidth = 8; c.beginPath(); c.moveTo(d.x + 40, d.y - h - 60); c.lineTo(d.x, d.y - h); c.stroke(); c.globalAlpha = 1; }
        c.translate(d.x, d.y - h); if (!reduced()) c.rotate((d.spin || 0) * f); c.fillText(k.icon, 0, 0); c.restore();
      }
      for (const q of landed) {
        const k = KIND[q.kind] || KIND.shell, t = q.age / LINGER, hit = reduced() ? 0 : Math.max(0, 1 - q.age / .12);
        c.save(); c.font = k.size + 'px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.globalAlpha = t < .55 ? 1 : 1 - (t - .55) / .45;
        c.translate(q.x, q.y + k.size * .3 * hit); c.scale(1 + .3 * hit, 1 - .35 * hit); if (!reduced() && q.spin) c.rotate(q.spin);
        c.fillText(k.icon, 0, 0); c.restore();
      }
    },
    drawBeam(c, l) {
      const a = Math.min(1, l.life * 5), w = l.width || 6;
      c.save(); c.lineCap = 'round'; c.globalAlpha = a;
      c.strokeStyle = l.color || '#ff7698'; c.lineWidth = w; c.beginPath(); c.moveTo(l.x, l.y); c.lineTo(l.ex, l.ey); c.stroke();
      c.strokeStyle = '#fff'; c.lineWidth = Math.max(1.5, w * .35); c.beginPath(); c.moveTo(l.x, l.y); c.lineTo(l.ex, l.ey); c.stroke();
      c.restore();
    },
    drawShot(c, s) {
      const ang = Math.atan2(s.vy, s.vx), col = s.chain ? '#bfeaff' : '#ffd36e', edge = s.chain ? '#5fb7e6' : '#e0904a';
      c.save(); c.translate(s.x, s.y); c.rotate(ang + (reduced() ? 0 : s.life * 9));
      c.fillStyle = col; c.strokeStyle = edge; c.lineWidth = 1.2;
      for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * 4, 0); c.lineTo(sx * 9, -4); c.lineTo(sx * 9, 4); c.closePath(); c.fill(); c.stroke(); }
      c.beginPath(); c.arc(0, 0, 5, 0, Math.PI * 2); c.fill(); c.stroke();
      if (s.chain) { c.strokeStyle = '#fff'; c.beginPath(); c.moveTo(-2, -3); c.lineTo(1, 0); c.lineTo(-1, 0); c.lineTo(2, 3); c.stroke(); }
      c.restore();
    },
    drawBlade(c, b) {
      const r = b.src === 'saw' ? 15 : b.src === 'storm' ? 11 : 9;
      c.save(); c.translate(b.x, b.y);
      if (b.src === 'saw') { c.rotate(reduced() ? 0 : performance.now() / 90); c.fillStyle = '#c98a4e'; c.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, rr = i % 2 ? r : r + 5; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); c.fill(); }
      if (b.src === 'storm' && !reduced()) { c.globalAlpha = .35; c.fillStyle = '#f9d38f'; c.beginPath(); c.arc(-b.vx * .03 || 0, -b.vy * .03 || 0, r, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1; }
      c.fillStyle = '#e8b673'; c.strokeStyle = '#9c6b3c'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = '#6b4128'; for (let i = 0; i < 4; i++) { const a = i * 1.9 + .4, rr = r * .5; c.beginPath(); c.arc(Math.cos(a) * rr, Math.sin(a) * rr, r * .13, 0, Math.PI * 2); c.fill(); }
      c.restore();
    }
  };
})();
