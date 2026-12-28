/* The zoomable world map. Drag, pinch, scroll or use the buttons; tap a country to pick it. */
(function (HS) {
  const RAD = Math.PI / 180, SEA = '#b9d6e2', LAND = '#2b414c', LINE = '#b9d6e2', PICK = '#ff3b1f', GOOD = '#1fa58f', INK = '#15262e';
  const up = (lat) => -1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * lat * RAD)) / RAD;            // Miller projection
  const down = (y) => (Math.atan(Math.exp(-y * RAD / 1.25)) - Math.PI / 4) / 0.4 / RAD;
  const TOP = up(83.7), BOTTOM = up(-56.5), HIGH = BOTTOM - TOP;
  const PART = { Somaliland: 'Somalia', 'Northern Cyprus': 'Cyprus', 'Hong Kong': 'China', Macao: 'China' };
  let places = null;
  function load() {
    if (places) return places;
    return places = HS.world.map(([name, own, lab, rings]) => {
      const path = new Path2D(), ll = []; let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
      for (const f of rings) {
        let x = 0, y = 0; const ring = [];
        for (let i = 0; i < f.length; i += 2) { x += f[i]; y += f[i + 1]; const lon = x / 100, lat = y / 100, Y = up(lat); ring.push([lon, lat]); i ? path.lineTo(lon, Y) : path.moveTo(lon, Y); if (lon < a) a = lon; if (lon > c) c = lon; if (Y < b) b = Y; if (Y > d) d = Y; }
        path.closePath(); ll.push(ring);
      }
      return { name: PART[name] || name, own: !!own, path, ll, box: [a, b, c, d], size: Math.max(c - a, d - b), at: [lab[0], up(lab[1])] };
    });
  }
  function km(lon1, lat1, lon2, lat2) { const h = Math.sin((lat1 - lat2) * RAD / 2) ** 2 + Math.cos(lat1 * RAD) * Math.cos(lat2 * RAD) * Math.sin((lon1 - lon2) * RAD / 2) ** 2; return 12742 * Math.asin(Math.min(1, Math.sqrt(h))); }
  function toBorder(place, lon, lat) { // distance to the nearest bit of border
    let best = 1e9, spot = null;
    for (const s of [-360, 0, 360]) { const px = lon + s, w = Math.cos(lat * RAD); for (const r of place.ll) for (let i = 0; i < r.length; i++) { const [ax, ay] = r[i], [bx, by] = r[(i + 1) % r.length], dx = (bx - ax) * w, dy = by - ay, L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((px - ax) * w * dx + (lat - ay) * dy) / L)) : 0, x = ax + (bx - ax) * t, y = ay + dy * t, q = ((px - x) * w) ** 2 + (lat - y) ** 2; if (q < best) { best = q; spot = [x, y]; } } }
    return km(lon, lat, spot[0], spot[1]);
  }

  class Atlas {
    constructor(host, onpick) {
      load(); this.onpick = onpick; this.pick = null; this.answer = null; this.locked = false; this.hover = null; this.pop = 0; this.cross = false;
      host.innerHTML = `<div class="atlas"><canvas tabindex="0" role="application" aria-label="World map. Arrow keys move, plus and minus zoom, Enter picks the country under the cross."></canvas><div class="zooms"><button type="button" aria-label="Zoom in">+</button><button type="button" aria-label="Zoom out">−</button><button type="button" aria-label="Show the whole world">⤢</button></div></div>`;
      this.el = host.firstElementChild; this.cv = this.el.firstElementChild; this.cx = this.cv.getContext('2d');
      this.v = { x: 0, y: (TOP + BOTTOM) / 2, k: 0 }; this.t = { ...this.v };
      const [a, b, c] = this.el.querySelectorAll('.zooms button'); a.onclick = () => this.zoom(1.9); b.onclick = () => this.zoom(1 / 1.9); c.onclick = () => this.whole();
      this.ro = new ResizeObserver(() => this.size()); this.ro.observe(this.el); this.size(); this.hands();
    }
    size() {
      const r = this.el.getBoundingClientRect(); if (!r.width) return; const d = Math.min(2, devicePixelRatio || 1), was = this.min, W = this.cv.offsetWidth, H = this.cv.offsetHeight;
      if (!W || !H) return; this.W = W; this.H = H; this.d = d; this.cv.width = Math.round(W * d); this.cv.height = Math.round(H * d); this.min = Math.min(W / 360, H / HIGH);
      if (!was) { this.t.k = this.min; this.v = { ...this.t }; } else { const f = this.min / was; this.t.k *= f; this.v.k *= f; }
      this.keep(); this.draw();
    }
    keep() {
      const t = this.t; t.k = Math.max(this.min, Math.min(this.min * 90, t.k));
      const hw = this.W / 2 / t.k, hh = this.H / 2 / t.k; t.x = hw >= 180 ? 0 : Math.max(-180 + hw, Math.min(180 - hw, t.x)); t.y = hh * 2 >= HIGH ? (TOP + BOTTOM) / 2 : Math.max(TOP + hh, Math.min(BOTTOM - hh, t.y));
    }
    go() { this.keep(); if (HS.still()) { this.v = { ...this.t }; return this.draw(); } if (!this.on) { this.on = true; requestAnimationFrame(() => this.frame()); } }
    frame() {
      if (!this.cv.isConnected) { this.on = false; this.ro.disconnect(); return; }
      const v = this.v, t = this.t, e = this.slow ? 0.09 : 0.24, k0 = v.k; v.k *= (t.k / v.k) ** e;
      const f = Math.abs(t.k - k0) > 1e-9 ? (1 / v.k - 1 / k0) / (1 / t.k - 1 / k0) : e; v.x += (t.x - v.x) * f; v.y += (t.y - v.y) * f;
      this.pop *= 0.87; if (this.pop < 0.01) this.pop = 0; this.beat = (this.beat || 0) + 1;
      const rest = Math.abs(t.k / v.k - 1) < 0.002 && Math.hypot(t.x - v.x, t.y - v.y) * v.k < 0.3; if (rest) this.v = { ...t };
      this.draw(); if (rest && !this.pop && !(this.answer && this.beat < 260)) this.on = false; else requestAnimationFrame(() => this.frame());
    }
    zoom(f, px = this.W / 2, py = this.H / 2) { this.slow = false; const t = this.t, x = t.x + (px - this.W / 2) / t.k, y = t.y + (py - this.H / 2) / t.k; t.k = Math.max(this.min, Math.min(this.min * 90, t.k * f)); t.x = x - (px - this.W / 2) / t.k; t.y = y - (py - this.H / 2) / t.k; this.go(); }
    whole() { this.t = { x: 0, y: (TOP + BOTTOM) / 2, k: this.min }; this.go(); }
    world(px, py) { return [this.v.x + (px - this.W / 2) / this.v.k, this.v.y + (py - this.H / 2) / this.v.k]; }
    dotted(p) { return p.own && p.size * this.v.k < 8 && this.v.k > this.min * 1.8; }
    hit(px, py) {
      const [x, y] = this.world(px, py), k = this.v.k; let best = null, bd = 15;
      for (const p of places) if (this.dotted(p)) { const d = Math.hypot(p.at[0] - x, p.at[1] - y) * k; if (d < bd) { bd = d; best = p; } }
      if (best) return { p: best, x: best.at[0], y: best.at[1] };
      this.cx.save(); this.cx.setTransform(1, 0, 0, 1, 0, 0); const inside = places.find((p) => x >= p.box[0] && x <= p.box[2] && y >= p.box[1] && y <= p.box[3] && this.cx.isPointInPath(p.path, x, y, 'evenodd')); this.cx.restore();
      if (inside) return { p: inside, x, y };
      bd = 11; for (const p of places) { if (x < p.box[0] - 12 / k || x > p.box[2] + 12 / k || y < p.box[1] - 12 / k || y > p.box[3] + 12 / k) continue; for (const r of p.ll) for (const [a, b] of r) { const d = Math.hypot(a - x, up(b) - y) * k; if (d < bd) { bd = d; best = p; } } }
      return best && { p: best, x, y };
    }
    choose(px, py) { if (this.locked) return; const h = this.hit(px, py); if (!h) return this.onpick(null); this.pick = h.p; this.lon = h.x; this.lat = down(h.y); this.pop = 1; this.go(); this.onpick(h.p.name); }
    hands() {
      const c = this.cv, ps = new Map(); let moved = 0, gap = 0, vx = 0, vy = 0, lastT = 0; const at = (e) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * this.W / r.width, (e.clientY - r.top) * this.H / r.height]; };
      c.onpointerdown = (e) => { if (e.button) return; try { c.setPointerCapture(e.pointerId); } catch (x) { /* synthetic */ } ps.set(e.pointerId, at(e)); if (ps.size === 1) { moved = 0; vx = vy = 0; } this.slow = false; this.cross = false; this.t = { ...this.v }; gap = 0; };
      c.onpointermove = (e) => {
        const p = at(e), was = ps.get(e.pointerId);
        if (!was) { if (e.pointerType === 'mouse' && !this.locked) { const h = this.hit(...p), n = h ? h.p : null; if (n !== this.hover) { this.hover = n; this.go(); } } return; }
        ps.set(e.pointerId, p);
        if (ps.size === 2) { const [a, b] = [...ps.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; moved = 99; if (gap) { this.t = { ...this.v }; this.zoom(g / gap, mx, my); this.v = { ...this.t }; this.draw(); } gap = g; }
        const dx = p[0] - was[0], dy = p[1] - was[1]; moved += Math.hypot(dx, dy); if (moved < 7) return;
        const share = ps.size === 2 ? 0.5 : 1; this.t.x -= dx * share / this.v.k; this.t.y -= dy * share / this.v.k; this.keep(); this.v = { ...this.t }; vx = vx * 0.6 + dx * 0.4; vy = vy * 0.6 + dy * 0.4; lastT = e.timeStamp; this.draw(); c.style.cursor = 'grabbing';
      };
      const end = (e) => { const p = ps.get(e.pointerId); if (!p) return; ps.delete(e.pointerId); gap = 0; c.style.cursor = ''; if (ps.size) return; if (moved < 7 && e.type === 'pointerup') return this.choose(...p); if (e.timeStamp - lastT < 60 && moved < 9000 && Math.hypot(vx, vy) > 2) { this.t.x -= vx * 7 / this.v.k; this.t.y -= vy * 7 / this.v.k; this.go(); } };
      c.onpointerup = c.onpointercancel = end; c.onpointerleave = () => { if (this.hover) { this.hover = null; this.go(); } };
      c.ondblclick = (e) => this.zoom(2.2, ...at(e));
      c.addEventListener('wheel', (e) => { e.preventDefault(); this.zoom(Math.exp(-Math.max(-120, Math.min(120, e.deltaMode ? e.deltaY * 30 : e.deltaY)) * (e.ctrlKey ? 0.012 : 0.0035)), ...at(e)); }, { passive: false });
      c.onkeydown = (e) => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (d) { this.t.x += d[0] * 45 / this.t.k; this.t.y += d[1] * 45 / this.t.k; } else if (e.key === '+' || e.key === '=') this.zoom(1.6); else if (e.key === '-') this.zoom(1 / 1.6); else if (e.key === 'Enter' || e.key === ' ') this.choose(this.W / 2, this.H / 2); else return; e.preventDefault(); this.cross = true; this.go(); };
    }
    /* Shows the right country in green, flies to it, and returns how far off the pick was. */
    reveal(name) {
      this.locked = true; this.hover = null; this.cross = false; this.beat = 0; const a = this.answer = places.find((p) => p.own && p.name === name), hit = this.pick === a || (this.pick && this.pick.name === name), box = [...a.box];
      if (a.size > 200) { box[0] = 20; box[2] = 180; } // Russia, the US and friends cross the date line
      if (['United States', 'Fiji', 'New Zealand', 'Kiribati'].includes(name)) { box[0] = a.at[0] - 30; box[2] = a.at[0] + 30; box[1] = a.at[1] - 16; box[3] = a.at[1] + 16; }
      if (this.pick && !hit) { const y = up(this.lat); box[0] = Math.min(box[0], this.lon); box[2] = Math.max(box[2], this.lon); box[1] = Math.min(box[1], y); box[3] = Math.max(box[3], y); }
      this.t = { x: (box[0] + box[2]) / 2, y: (box[1] + box[3]) / 2, k: Math.min(this.min * 14, this.W / (box[2] - box[0] + 1) * 0.6, this.H / (box[3] - box[1] + 1) * 0.6) }; this.slow = true; this.pop = 1; this.go();
      return hit ? 0 : this.pick ? Math.max(1, Math.round(toBorder(a, this.lon, this.lat))) : null;
    }
    draw() {
      const c = this.cx, { x, y, k } = this.v, d = this.d, W = this.W, H = this.H, wx = W / 2 / k, wy = H / 2 / k; if (!k) return;
      const plain = () => c.setTransform(d, 0, 0, d, 0, 0), map = () => c.setTransform(d * k, 0, 0, d * k, d * (W / 2 - x * k), d * (H / 2 - y * k)), X = (a) => (a - x) * k + W / 2, Y = (b) => (b - y) * k + H / 2;
      plain(); c.fillStyle = SEA; c.fillRect(0, 0, W, H); map(); c.lineJoin = 'round'; c.strokeStyle = LINE; c.lineWidth = (k > this.min * 4 ? 1.1 : 0.7) / k;
      const hot = [this.pick, this.answer], shown = places.filter((p) => p.box[2] > x - wx && p.box[0] < x + wx && p.box[3] > y - wy && p.box[1] < y + wy);
      for (const p of shown) if (!hot.includes(p)) { c.fillStyle = p === this.hover ? '#4f6d7b' : p.own ? LAND : '#5f7a86'; c.fill(p.path, 'evenodd'); c.stroke(p.path); }
      const special = (p, col) => { const s = 1 + 0.16 * Math.sin(this.pop * Math.PI); c.save(); c.translate(p.at[0], p.at[1]); c.scale(s, s); c.translate(-p.at[0], -p.at[1]); c.fillStyle = col; c.strokeStyle = '#fff'; c.lineWidth = 1.8 / k; c.fill(p.path, 'evenodd'); c.stroke(p.path); c.restore(); };
      const right = this.answer && this.pick && this.pick.name === this.answer.name;
      if (this.pick && !right) special(this.pick, PICK); if (this.answer) special(this.answer, GOOD);
      plain();
      for (const p of shown) if (this.dotted(p) || (hot.includes(p) && p.size * k < 12)) { const s = hot.includes(p); c.beginPath(); c.arc(X(p.at[0]), Y(p.at[1]), s ? 7 + 4 * this.pop : p === this.hover ? 6 : 4.5, 0, 7); c.fillStyle = p === this.answer ? GOOD : s ? PICK : LAND; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = s ? 2.5 : 1.5; c.stroke(); }
      if (this.answer) {
        const tag = (p, col, below) => { c.font = '700 15px "Instrument Sans",system-ui,sans-serif'; const w = c.measureText(p.name).width + 20, px = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, X(p.at[0]))), py = Math.max(20, Math.min(H - 20, Y(p.at[1]) + (below ? 24 : -24))); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(px - w / 2, py - 14, w, 28, 14); c.fill(); c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(p.name, px, py + 1); };
        const ring = 10 + 9 * Math.abs(Math.sin((this.beat || 0) / 17)); if (!HS.still() && this.beat < 255) { c.beginPath(); c.arc(X(this.answer.at[0]), Y(this.answer.at[1]), ring * 1.7, 0, 7); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3; c.stroke(); }
        if (this.pick && !right) { c.beginPath(); c.moveTo(X(this.lon), Y(up(this.lat))); c.lineTo(X(this.answer.at[0]), Y(this.answer.at[1])); c.setLineDash([7, 6]); c.strokeStyle = '#f7b500'; c.lineWidth = 3; c.stroke(); c.setLineDash([]); tag(this.pick, '#b8280f', this.pick.at[1] > this.answer.at[1]); }
        tag(this.answer, '#0d6b5c', this.pick && !right && this.pick.at[1] <= this.answer.at[1]);
      }
      if (this.cross) { c.strokeStyle = '#fff'; c.lineWidth = 5; for (const p of [0, 1]) { c.beginPath(); c.moveTo(W / 2 - 11, H / 2); c.lineTo(W / 2 + 11, H / 2); c.moveTo(W / 2, H / 2 - 11); c.lineTo(W / 2, H / 2 + 11); c.stroke(); c.strokeStyle = INK; c.lineWidth = 2; } }
    }
  }
  HS.Atlas = Atlas; HS.places = load; HS.toBorder = toBorder;
})(window.HS);
