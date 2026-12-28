/* The slop itself: a jelly blob that morphs from lumpy human (0) to perfect machine cube (100). */
window.HS = window.HS || {};
(function (HS) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  HS.still = () => motion.matches;
  const INK = '#15262e', N = 56, FLOOR = 90;
  const all = new Set();
  let look = null, last = 0, running = false;

  function outline(p, seed, t, energy) {
    const f = p / 100, n = 2 + 8 * f * f, lump = 0.2 * (1 - f), R = 41 - 5 * f;
    const live = 0.010 + 0.022 * (1 - f) + energy;
    let d = '';
    for (let i = 0; i < N; i++) {
      const a = i / N * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a);
      let r = R / Math.pow(Math.abs(c) ** n + Math.abs(s) ** n, 1 / n);
      r *= 1 + lump * (0.6 * Math.sin(3 * a + seed) + 0.5 * Math.sin(2 * a + 2 * seed) + 0.35 * Math.sin(5 * a + 1.7 * seed));
      r *= 1 + live * (0.7 * Math.sin(3 * a + t * 2.3 + seed) + 0.5 * Math.sin(2 * a - t * 3.1 + seed));
      d += (i ? 'L' : 'M') + (50 + r * c).toFixed(1) + ' ' + (50 + r * s).toFixed(1);
    }
    return d + 'Z';
  }

  class Slop {
    constructor(host, { color, seed = 1, p = 0, label = '' }) {
      host.innerHTML = `<svg class="slop" viewBox="0 0 100 100" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><g>
        <path fill="${color}"/><path d="M27 38C30 29 37 24 46 23" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="5" stroke-linecap="round"/>
        <g><g><circle cx="40" cy="45" r="8" fill="#fff"/><circle cx="61" cy="42" r="10.5" fill="#fff"/><circle cx="40" cy="45" r="3.6" fill="${INK}"/><circle cx="61" cy="42" r="4.6" fill="${INK}"/></g><path d="M42 63C47 69 56 68 60 61" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/></g>
        <g><g><rect x="33" y="42" width="9" height="9" fill="${INK}"/><rect x="58" y="42" width="9" height="9" fill="${INK}"/></g><rect x="40" y="62" width="20" height="3.5" fill="${INK}"/></g></g></svg>`;
      this.svg = host.firstElementChild;
      this.g = this.svg.firstElementChild;
      const [body, , human, robot] = this.g.children;
      Object.assign(this, { body, human, robot, color, seed, p, pT: p, pV: 0, y: 0, vy: 0, air: false, s: 1, sV: 0, e: 0, t: seed * 7, wait: 0, box: null, boxAt: 0, blink: 1 + Math.random() * 4, hopAt: Infinity });
      this.eyes = human.firstElementChild; this.pupils = [this.eyes.children[2], this.eyes.children[3]]; this.reyes = robot.firstElementChild;
      all.add(this); this.draw(); start();
    }
    to(p) { this.pT = p; if (HS.still()) { this.p = p; this.draw(); } return this; }
    drop(delay = 0) { if (HS.still()) return this; this.wait = delay; this.y = -150; this.vy = 0; this.air = true; this.draw(); return this; }
    hop(v = 190) { if (HS.still() || this.air) return this; this.vy = -v; this.air = true; this.sV = 3; this.e = Math.max(this.e, 0.03); return this; }
    squish(v = 6) { if (HS.still()) return this; this.sV = -v; this.e = 0.07; return this; }
    idle(on = true) { this.hopAt = on ? 2 + Math.random() * 9 : Infinity; return this; }
    step(dt) {
      this.t += dt;
      if (this.wait > 0) { this.wait -= dt; return; }
      const soft = 1 - 0.45 * this.p / 100;
      if (this.air) {
        this.vy += 1000 * dt; this.y += this.vy * dt;
        if (this.y >= 0 && this.vy > 0) {
          this.y = 0; this.sV -= this.vy * 0.0135 * soft; this.e = Math.min(0.1, this.e + this.vy * 0.00016 * soft);
          if (this.vy > 90) this.vy *= -0.36; else { this.vy = 0; this.air = false; }
          if (this.onland) { const f = this.onland; this.onland = null; f(); }
        }
      }
      this.sV += (-270 * (this.s - 1) - 10 * this.sV) * dt;
      this.s = Math.max(0.5, Math.min(1.45, this.s + this.sV * dt));
      this.pV += ((this.pT - this.p) * 70 - this.pV * 11) * dt;
      this.p = Math.max(0, Math.min(100, this.p + this.pV * dt));
      this.e *= Math.exp(-2.6 * dt);
      this.blink -= dt; if (this.blink < -0.14) this.blink = 2 + Math.random() * 5;
      this.hopAt -= dt; if (this.hopAt < 0) { this.hop(120 + Math.random() * 90); this.hopAt = 4 + Math.random() * 9; }
      this.draw();
    }
    draw() {
      this.body.setAttribute('d', outline(this.p, this.seed, this.t, this.e));
      const sx = 1 + (1 - this.s) * 0.75;
      this.g.setAttribute('transform', `translate(50 ${(FLOOR + this.y).toFixed(2)}) scale(${sx.toFixed(3)} ${this.s.toFixed(3)}) translate(-50 ${-FLOOR})`);
      const robot = this.p >= 60;
      this.human.style.display = robot ? 'none' : ''; this.robot.style.display = robot ? '' : 'none';
      const shut = this.blink < 0 ? 0.12 : 1;
      this.eyes.setAttribute('transform', `translate(0 ${44 * (1 - shut)}) scale(1 ${shut})`);
      this.reyes.setAttribute('transform', `translate(0 ${46.5 * (1 - shut)}) scale(1 ${shut})`);
      let dx = 0.45, dy = 0.45;
      if (look) {
        const now = performance.now();
        if (!this.box || now - this.boxAt > 400) { this.box = this.svg.getBoundingClientRect(); this.boxAt = now; }
        const x = look.x - this.box.left - this.box.width / 2, y = look.y - this.box.top - this.box.height / 2, m = Math.hypot(x, y) || 1, k = Math.min(1, m / 60);
        dx = x / m * k; dy = y / m * k;
      }
      this.pupils[0].setAttribute('transform', `translate(${(dx * 3.8).toFixed(2)} ${(dy * 3.8).toFixed(2)})`);
      this.pupils[1].setAttribute('transform', `translate(${(dx * 5).toFixed(2)} ${(dy * 5).toFixed(2)})`);
    }
  }

  function start() { if (!running && !HS.still()) { running = true; last = performance.now(); requestAnimationFrame(loop); } }
  function loop(now) {
    // Slow frames are split into small steps, so the jelly runs at the same speed on any device.
    const gone = Math.max(0, Math.min(0.6, (now - last) / 1000)), n = Math.max(1, Math.ceil(gone / 0.025)); last = now;
    for (const s of all) { if (!s.svg.isConnected) all.delete(s); else for (let i = 0; i < n; i++) s.step(gone / n); }
    if (all.size && !HS.still()) requestAnimationFrame(loop); else running = false;
  }
  motion.addEventListener('change', () => { if (motion.matches) for (const s of all) { Object.assign(s, { y: 0, s: 1, e: 0, p: s.pT, wait: 0, air: false }); s.draw(); } else start(); });
  addEventListener('pointermove', (e) => { look = { x: e.clientX, y: e.clientY }; }, { passive: true });
  addEventListener('pointerdown', (e) => { look = { x: e.clientX, y: e.clientY }; }, { passive: true });
  HS.Slop = Slop;

  /* Flying bits: round splats for humans, little cubes for machines. */
  let cv, cx, bits = [], fxOn = false, fxLast = 0;
  function fx(now) {
    const dt = Math.min(0.033, (now - fxLast) / 1000); fxLast = now;
    cx.clearRect(0, 0, cv.width, cv.height);
    bits = bits.filter((b) => (b.life -= dt) > 0);
    for (const b of bits) {
      b.vy += 1300 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt;
      cx.save(); cx.translate(b.x, b.y); cx.rotate(b.a); cx.globalAlpha = Math.min(1, b.life * 3); cx.fillStyle = b.c;
      if (b.sq) cx.fillRect(-b.r, -b.r, 2 * b.r, 2 * b.r); else { cx.beginPath(); cx.ellipse(0, 0, b.r * 1.25, b.r * 0.85, 0, 0, 7); cx.fill(); }
      cx.restore();
    }
    if (bits.length) requestAnimationFrame(fx); else { fxOn = false; cx.clearRect(0, 0, cv.width, cv.height); }
  }
  HS.burst = function (el, colors, { count = 18, square = false, power = 1 } = {}) {
    if (HS.still() || !el) return;
    if (!cv) { cv = document.createElement('canvas'); cv.className = 'fx'; cv.setAttribute('aria-hidden', 'true'); document.body.append(cv); cx = cv.getContext('2d'); }
    if (!bits.length) { const k = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * k; cv.height = innerHeight * k; cx.setTransform(k, 0, 0, k, 0, 0); }
    const r = el.getBoundingClientRect();
    for (let i = 0; i < count; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4, v = (260 + Math.random() * 460) * power;
      bits.push({ x: r.left + r.width / 2, y: r.top + r.height * 0.6, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 3 + Math.random() * 7, a: Math.random() * 6, va: (Math.random() - 0.5) * 14, c: colors[i % colors.length], sq: square, life: 0.9 + Math.random() * 0.7 });
    }
    if (!fxOn) { fxOn = true; fxLast = performance.now(); requestAnimationFrame(fx); }
  };
  HS.anim = (el, frames, opt) => { if (el && !HS.still()) return el.animate(frames, { easing: 'cubic-bezier(.34,1.56,.64,1)', duration: 420, fill: 'backwards', ...opt }); };
})(window.HS);
