/* The stage: camera, comic page, effects and layout. The game tells it where to go; it works out how to get there. */
window.HS = window.HS || {};
(function (HS) {
  const { act, pose, dress, SHOW, at, op, mix, cl, step } = HS.cast, { W, H, G, K, stops } = HS.city, MV = HS.moves;
  const $ = (q) => document.querySelector(q), s = $('#s'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const ROUTE = { '0>1': 'drop', '1>2': 'parkour', '2>3': 'climb', '3>4': 'bounce', '4>5': 'rocket', '5>6': 'zip', '6>7': 'train', '7>8': 'fall', '8>9': 'cart', '9>10': 'swing', '10>11': 'march' };
  const o = { face: .5, gag: '', gt: 9, yblink: 0, ylook: -1, breath: 0, sus: .5, gx: 0, gy: 0, blink: 0, talk: 0, t: 0, lift: 0, tip: 0, land: 9, cuff: 0, mv: { w: 0, dir: 1, b: {}, y: {} } }, cv = { z: 1, r: 0, k: 0 };
  const COLS = ['#8affd8', '#ffd27a', '#ff4a3c'].map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
  const bell = (p) => Math.sin(Math.PI * cl(p)) ** 2, rnd = (a, b) => a + Math.random() * (b - a), cam = [0, 0], tiles = [];
  let sus = .5, stop = 0, sc = 1, px = 0, pxT = 1, vw = 1, vh = 1, from = null, to = null, mode = '', mt = 0, worn = -1, last = 0, bt = 9, ct = 9, tt = 9, nb = 3, done = null, view = null, old = null, shown = true, hit = 0, bump = 9, em = 0, pool = [], pn = 0, items = [], dist = [0, 0], lay = { r: 0 }, odd = 0;

  /* ---- build the page ---- */
  function build() {
    $('#act').innerHTML = SHOW; $('#cam').innerHTML = '<div id="hole"></div>'; pool = [...document.querySelectorAll('#pts circle')].map((el) => ({ el, t: 1, life: 0 }));
    stops.forEach(([c, r, draw]) => { const a = draw(), d = document.createElement('div'); d.className = 'tile'; d.innerHTML = `<svg class="bk" viewBox="-350 -350 2400 2200" preserveAspectRatio="none">${a.back}</svg><svg class="fr" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${a.front}</svg>`; $('#cam').append(d); tiles.push({ d, c, r, bk: d.firstChild, on: true }); });
  }
  const pos = (i) => [stops[i][0] * W + W / 2, (stops[i][1] + 1) * H], GR = () => 52 * sc, L0 = 150, R0 = 872;

  /* ---- layout: the question first, the cast in whatever room is left ---- */
  function size() {
    vw = innerWidth; vh = innerHeight; sc = Math.max(Math.min(vw / 560, vh / 900), vw / W);
    for (const t of tiles) { t.d.style.cssText = `left:${t.c * W * sc}px;top:${t.r * H * sc}px;width:${W * sc + 1}px;height:${H * sc + 1}px;--u:${sc}px`; t.bk.style.cssText = `left:${-350 * sc}px;top:${-350 * sc}px;width:${2400 * sc}px;height:${2200 * sc}px`; }
    const low = vh < 521, top = $('.hud').hidden ? 20 : low ? 52 : vw < 821 ? 74 : 82, sg = view && view.querySelector('.sign'); let big = low ? .17 : Math.min(vh * .35, vw * .5) / 740, side = low;
    if (sg) {
      const box = sg.querySelector('.in'); box.style.maxHeight = 'none'; const h = sg.offsetHeight, sw = +sg.dataset.w || sg.offsetWidth, pad = h - box.offsetHeight, room = (vw - sw) / 2 - 34, asked = sg.querySelector('.fb') || sg.dataset.free ? 0 : 1;
      if (!low && room / 722 >= .19) { side = true; big = Math.min(big, room / 722); }
      const floor = vh - GR() - top - 14, keep = asked ? Math.min(130, floor * .16) : 0; if (!side) big = Math.max(.14, Math.min(big, (floor - h - keep) / 700));
      const most = side ? vh - top - 16 : floor - 690 * big; box.style.maxHeight = Math.max(120, most - pad) + 'px'; const fin = Math.min(h, most); sg.style.marginTop = top + Math.max(0, (most - fin - (side ? keep : 0)) / 2) + 'px';
      box.classList.toggle('more', h > most + 2);
      lay.r = side ? Math.max(12, Math.min(room - 722 * big + 20, (vw - 1240) / 2)) : 14;
    }
    pxT = big; s.classList.toggle('side', side); if (!px || calm || !stop && !from) px = pxT; fit(); place();
  }
  function fit() {
    const g = vh - GR() * cv.z, P2 = px * (1 + .6 * cv.k) * cv.z, r2 = mix(lay.r, vw / 2 - (R0 - L0) * P2 / 2, cv.k); o.P2 = P2; $('#act svg').setAttribute('viewBox', `${R0 - (vw - r2) / P2} ${738 - g / P2} ${vw / P2} ${vh / P2}`);
    if (from) return; const e = lay.r + 744 * px, v = (n, x) => s.style.setProperty(n, x + 'px'); v('--sr', e + 12); v('--sw', vw - e - 24); v('--sb', GR() + Math.max(8, 300 * px)); v('--ur', lay.r); v('--ub', GR() + 690 * px + 8); v('--ut', 540 * px - 12);
  }
  function place() {
    const z = cv.z, cx = cam[0] * sc, cy = cam[1] * sc, T = Math.abs(cv.r) * .02 * vh + 2; $('#cam').style.transform = `translate3d(${vw / 2}px,${vh}px,0) rotate(${cv.r}deg) scale(${z}) translate(${-cx}px,${-cy}px)`;
    const x0 = cx - vw / 2 / z - T, x1 = cx + vw / 2 / z + T, y0 = cy - vh / z - T, y1 = cy + T;
    for (const t of tiles) { const a = t.c * W * sc, b = t.r * H * sc, on = a < x1 && a + W * sc > x0 && b < y1 && b + H * sc > y0; if (on !== t.on) { t.on = on; t.d.hidden = !on; } if (on) t.bk.style.transform = `translate3d(${(cam[0] - (t.c + .5) * W) * .2 * sc}px,${(cam[1] - (t.r + 1) * H) * .2 * sc}px,0)`; }
  }

  /* ---- things flying past the camera, in the colour of the place ---- */
  const dk = (d) => `<path d="${d}" fill="#07050d" stroke="var(--c)" stroke-width="6" stroke-linejoin="round"/>`, rod = (d, w = 26) => `<path d="${d}" fill="none" stroke="var(--c)" stroke-width="${w + 10}"/><path d="${d}" fill="none" stroke="#07050d" stroke-width="${w}"/>`;
  const SIL = { lamp: [420, 1100, rod('M120 1110V190Q120 70 230 70H290', 40) + dk('M220 50H400L420 110H200Z') + dk('M70 1110V960H170V1110Z')], hydrant: [220, 300, dk('M60 300V130Q60 60 110 60T160 130V300ZM30 150H60V210H30ZM160 150H190V210H160ZM85 62V30H135V62ZM40 300V270H180V300Z')], antenna: [380, 900, rod('M190 900V60', 22) + rod('M60 200H320M90 330H290M120 460H260', 12) + '<circle cx="190" cy="44" r="22" fill="var(--c)"/>'], girder: [2400, 150, dk('M0 10H2400V46H0ZM0 104H2400V140H0Z') + rod(Array.from({ length: 21 }, (_, i) => `M${i * 120} 50L${i * 120 + 60} 100L${i * 120 + 120} 50`).join(''), 9)], pipe: [2400, 130, rod('M0 65H2400', 76) + dk('M360 8H430V122H360ZM1500 8H1570V122H1500Z')], rock: [420, 2200, dk('M-20 -20H210L150 160L260 330L180 520L300 700L210 900L330 1080L200 1290L290 1480L160 1690L240 1900L170 2220H-20Z')], drone: [200, 120, dk('M50 50H150L134 92H66Z') + rod('M20 36H80M120 36H180', 8) + '<circle cx="100" cy="70" r="10" fill="var(--c)"/>'], cloud: [500, 200, '<path d="M60 180a60 60 0 0 1 8-118a96 96 0 0 1 180-26a78 78 0 0 1 134 44a52 52 0 0 1 10 100Z" fill="#fff" stroke="#120d1a" stroke-width="7" stroke-linejoin="round"/>'], spike: [300, 700, dk('M20-20H280L210 300L170 240L150 690L110 260L70 330Z')] };
  /* [shape, when it crosses (0-1), x, bottom, height, speed, flip, behind?] */
  const PASS = { drop: [['girder', .4, .5, .5, .1, 1.6], ['drone', .5, .1, .5, .09, 1.3, 0, 1], ['drone', .6, .86, .6, .07, 1.2, 0, 1]], parkour: [['hydrant', .22, .5, -.03, .3, 1.9], ['lamp', .5, .5, -.04, 1.12, 2.4]], climb: [['girder', .3, .5, .2, .12, 2], ['drone', .5, .1, .5, .1, 1.35, 0, 1], ['drone', .66, .85, .66, .07, 1.2, 0, 1]], bounce: [['antenna', .34, .5, -.1, .6, 2], ['cloud', .6, .5, .7, .16, 1.4, 0, 1]], rocket: [['cloud', .3, .5, .66, .2, 1.5, 0, 1], ['cloud', .5, .5, -.04, .26, 2.3], ['cloud', .68, .5, .8, .15, 1.3, 1, 1]], zip: [['antenna', .34, .34, -.2, .7, 1.8], ['drone', .5, .7, .7, .09, 1.3, 0, 1]], train: [['lamp', .25, .5, -.5, 1.1, 2.4], ['lamp', .75, .5, -.5, 1.1, 2.4]], fall: [['rock', .42, 0, -.7, 2.3, 1.7], ['rock', .42, 1, -.7, 2.3, 1.7, 1], ['pipe', .3, .5, .5, .08, 2]], cart: [['spike', .3, .5, .58, .46, 2], ['spike', .56, .5, .6, .42, 2.2, 1], ['spike', .76, .5, .6, .4, 2]], swing: [['spike', .25, .5, .7, .36, 2], ['spike', .7, .5, .7, .36, 2.1, 1]], march: [['hydrant', .35, .5, -.03, .3, 2], ['lamp', .6, .5, -.04, 1.12, 2.3]] };
  function setPass(dx, dy) {
    items = []; dist = [dx, dy]; const Fo = $('#fore'), Bk = $('#back'); Fo.innerHTML = Bk.innerHTML = ''; const add = (el, e0, x, y, v, rot = '') => items.push({ el, e0, x, y, v, rot });
    PASS[mode].forEach(([id, e0, x, b, h, v, flip, behind]) => { const [w0, h0, art] = SIL[id], wide = w0 > 2000, Hh = wide ? vw * 1.3 * h0 / w0 * Math.max(1, 900 / vw) : h * vh, Wd = id === 'rock' ? Math.min(Hh * w0 / h0, vw * .2) : Hh * w0 / h0, el = document.createElement('div'); el.className = behind ? 'pb' : 'pf'; el.innerHTML = `<svg viewBox="0 0 ${w0} ${h0}" width="${Wd}" height="${Hh}" preserveAspectRatio="none"${flip ? ' style="transform:scaleX(-1)"' : ''}>${art}</svg>`; (behind ? Bk : Fo).append(el); add(el, e0, x === 0 ? -Wd * .3 : x === 1 ? vw - Wd * .7 : x * vw - Wd / 2, vh - b * vh - Hh, v); });
    const a = Math.atan2(dy, dx), flat = Math.abs(dx) > Math.abs(dy) * 1.4, n = mode === 'drop' ? 5 : 11; for (let i = 0; i < n; i++) { const el = document.createElement('i'), len = vh * rnd(.2, .5), u = (i + .5) / n; el.className = 'st'; el.style.width = len + 'px'; Bk.append(el); add(el, .2 + Math.random() * .6, flat ? vw * Math.random() - len / 2 : vw * u - len / 2, flat ? vh * .88 * u : vh * Math.random(), rnd(2.4, 3.4), ` rotate(${a}rad)`); }
  }
  function movePass(p, e) { const sp = bell((p - .06) / .88); items.forEach((q) => { const d = -(e - q.e0) * q.v; q.el.style.transform = `translate3d(${q.x + d * dist[0]}px,${q.y + d * dist[1]}px,0)${q.rot}`; q.el.style.opacity = q.rot ? sp * .65 : cl(sp * 6); }); }
  /* ---- dust and sparks ---- */
  const puff = (x, y, vx, vy, r, grow, life, c, g = 0) => { const q = pool[pn++ % pool.length]; Object.assign(q, { x, y, vx, vy, r, grow, life, t: 0, g }); q.el.setAttribute('fill', c); };
  const thud = (x, n = 7) => { for (let i = 0; i < n; i++) { const d = i % 2 ? 1 : -1; puff(x + d * rnd(20, 90), 732, d * rnd(160, 420), -rnd(10, 90), rnd(12, 20), 46, rnd(.45, .8), 'var(--c)'); } };
  function emit(dt, p) {
    em -= dt; if (em > 0) return; em = .05; const m = MV[mode], d = o.mv.dir, b = o.mv.b, y = o.mv.y, on = p > .08 && p < .9; if (!on) return;
    if (m.dust) [[300, 15, b], [710, 11, y]].forEach(([x, r, q]) => { if ((q.y || 0) > -40) puff(x + rnd(-40, 40), 732, -d * rnd(260, 480), -rnd(20, 110), rnd(r * .5, r), 44, rnd(.35, .6), 'var(--c)'); });
    if (m.spark) [[320, 12 + (b.y || 0)], [715, 276 + (y.y || 0)]].forEach(([x, h]) => { for (let i = 0; i < 2; i++) puff(x, h, -d * rnd(160, 620), rnd(-260, 120), rnd(4, 9), -7, rnd(.3, .6), i ? '#fff3b0' : '#ffb02e', 1100); });
    if (m.fire && p < .84) for (let i = 0; i < 2; i++) puff(517 - d * rnd(700, 900), 650 + rnd(-30, 30), -d * rnd(300, 800), rnd(-90, 90), rnd(20, 34), 70, rnd(.4, .7), i ? '#fff' : 'var(--c)');
    if (m.wheel) [270, 760].forEach((x) => puff(x, 744, -d * rnd(200, 700), -rnd(60, 320), rnd(4, 9), -6, rnd(.3, .5), '#ffd24a', 1000));
    if (m.grit && p > .2) puff(rnd(40, 980), 860, rnd(-40, 40), -rnd(1300, 2100), rnd(5, 13), 0, .6, 'var(--c)');
  }
  const dust = (dt) => pool.forEach((q) => { if (q.t >= q.life) { if (q.on) { q.on = 0; q.el.setAttribute('opacity', 0); } return; } q.on = 1; q.t += dt; q.vy += q.g * dt; q.vx *= 1 - dt * 1.6; q.x += q.vx * dt; q.y += q.vy * dt; q.el.setAttribute('cx', q.x.toFixed(1)); q.el.setAttribute('cy', q.y.toFixed(1)); q.el.setAttribute('r', Math.max(.5, q.r + q.grow * q.t).toFixed(1)); q.el.setAttribute('opacity', (.75 * cl(1 - q.t / q.life)).toFixed(2)); });
  function hole(y) { const h = $('#hole'); if (y == null) { h.innerHTML = ''; return; } const w = Math.min(vw * .98, 1040 * pxT * 1.6 * 1.08), Hh = 260 * sc; h.style.cssText = `left:${to[0] * sc - w / 2}px;top:${y * sc - GR() - w * .05}px;width:${w}px;height:${Hh + w * .05}px`; h.innerHTML = `<svg viewBox="0 0 960 ${Hh / w * 960 + 48}" width="100%" height="100%" preserveAspectRatio="none"><path d="M12 48V3000H948V48Z" fill="#05040a" stroke="${K}" stroke-width="14"/><path d="M40 90V3000M920 90V3000" stroke="#e9b949" stroke-width="18" stroke-dasharray="70 34" opacity=".5"/><ellipse cx="480" cy="48" rx="468" ry="40" fill="#020104" stroke="#e9b949" stroke-width="12"/></svg>`; }

  /* ---- going places ---- */
  const tint = (i) => s.style.setProperty('--c', stops[i][3]);
  function wear(i) { if (worn !== i) { worn = i; dress(i); tint(i); s.dataset.at = i; } }
  function show(el) { // puts a new sign up; the old one leaves with the scenery
    old && old.remove(); old = view; view = el; el.classList.add('view'); $('#ui').append(el);
  }
  function settle() { if (old) { old.remove(); old = null; } if (view) { view.classList.remove('pre'); view.inert = false; view.style.transform = ''; } }
  function cut(i, el) { // no travelling, just be there
    from = null; mode = ''; done = null; cv.z = 1; cv.r = cv.k = 0; clear(); stop = i; cam[0] = pos(i)[0]; cam[1] = pos(i)[1]; o.gag = ''; o.gt = 9; o.cuff = 0; o.mv = { w: 0, dir: 1, b: {}, y: {} }; hush(); wear(i); if (el) { show(el); settle(); el.classList.add('fresh'); } px = 0; size(); paint();
  }
  const clear = () => { ['rb', 'rf', 'pb', 'py'].forEach((q) => { const e = document.getElementById(q); e.innerHTML = ''; e.setAttribute('opacity', 1); }); $('#fore').innerHTML = $('#back').innerHTML = ''; items = []; hole(); at('sfx', 'scale(0)'); };
  function go(i, el, then) {
    if (calm || i === stop) { cut(i, el); then && then(); return; }
    clear(); mode = ROUTE[stop + '>' + i] || 'rocket'; from = [...cam]; to = pos(i); stop = i; mt = 0; hit = 0; done = then; show(el); el.inert = true; el.classList.add('pre'); if (old) { old.classList.add('out'); old.inert = true; } size();
    const m = MV[mode]; ['rb', 'rf', 'pb', 'py'].forEach((q) => { if (m[q]) $('#' + q).innerHTML = m[q]; }); setPass((to[0] - from[0]) * sc, (to[1] - from[1]) * sc); if (m.hole) hole(from[1]); o.mv.dir = Math.sign(to[0] - from[0]) || 1; o.gag = ''; o.gt = 9; hush(); if (m.boom) $('#sfx text').textContent = m.boom[0]; s.classList.add('moving');
  }
  function arrive() { from = null; cam[0] = to[0]; cam[1] = to[1]; if (mode !== 'fall') { o.land = 0; if (!['march', 'parkour'].includes(mode)) { thud(320, 6); thud(715, 5); } } mode = ''; o.cuff = 0; o.mv = { w: 0, dir: 1, b: {}, y: {} }; clear(); cv.z = 1; cv.r = cv.k = 0; settle(); s.classList.remove('moving'); wear(stop); size(); const f = done; done = null; f && f(); }
  function paint() {
    const a = o.sus * 2, i = a < 1 ? 0 : 1, f = cl(a - i); s.style.setProperty('--eye', `rgb(${COLS[i].map((v, q) => Math.round(mix(v, COLS[i + 1][q], f))).join()})`); $('.bar i').style.transform = `scaleX(${o.sus})`; $('.sus b').textContent = Math.round(o.sus * 100) + '%';
    if (from) {
      const m = MV[mode], p = cl(mt / m.T), e = m.ease(p), b = bell(p), B = {}, Y = {}, d = o.mv.dir; cv.r = m.tilt * b * d; cv.z = mix(1, m.z, b); cv.k = step(p, .03, .26) * (1 - step(p, .72, .97)); cam[0] = mix(from[0], to[0], e); cam[1] = mix(from[1], to[1], e) - (bump < .5 ? Math.abs(Math.sin(bump * 13)) * 22 * Math.exp(-bump * 9) : 0); fit(); place(); movePass(p, e);
      o.mv.w = mode === 'fall' ? step(p, .05, .14) * (1 - step(p, .74, .78)) : HS.ramp(p, .12, .9); m.f(p, e, mt, B, Y, [(to[0] - from[0]) * sc * cv.z / o.P2, (to[1] - from[1]) * sc * cv.z / o.P2], d, o); o.mv.b = B; o.mv.y = Y; o.lift += ((mode === 'fall' || mode === 'drop' ? 2.2 : mode === 'zip' || mode === 'rocket' || mode === 'cart' ? .9 : 0) * o.mv.w - o.lift) * .2;
      if (m.boom) { const [, p0, p1, x, y] = m.boom, q = step(p, p0, p0 + .03) * (1 - step(p, p1 - .03, p1)); at('sfx', `translate(${x} ${y}) rotate(${-10 * d}) scale(${1.25 * q * (1 + .2 * Math.max(0, 1 - (p - p0) * 14))})`); }
      if (e > .5) wear(stop); if (old) old.style.transform = `translate3d(${-(cam[0] - from[0]) * sc}px,${-(cam[1] - from[1]) * sc}px,0)`; view.style.transform = `translate3d(${(to[0] - cam[0]) * sc}px,${(to[1] - cam[1]) * sc}px,0)`; if (p > (mode === 'fall' ? .88 : .84)) view.classList.remove('pre');
      if (mode === 'fall' && p > .78 && !hit) { hit = 1; o.land = 0; bump = 0; thud(320, 10); thud(715, 8); }
    } else o.lift *= .8;
    const up = Math.min(1, Math.max(0, -(o.mv.b.y || 0) / 200)), up2 = Math.min(1, Math.max(0, -(o.mv.y.y || 0) / 200)); const sh = from && !MV[mode].dust && mode !== 'bounce' ? .4 * (1 - o.mv.w) : .4; op('sh1', sh * (1 - up)); op('sh2', sh * (1 - up2));
    o.breath = Math.sin(o.t * 1.3) * .004; at('head', `translate(${o.gx * 7} 0) rotate(${(o.gx * 1.2).toFixed(2)} 320 470)`); pose(o); act(o);
  }
  function tick(dt) {
    o.t += dt; o.gt += dt; bt += dt; ct += dt; tt += dt; o.land += dt; bump += dt; if (from) emit(dt, mt / MV[mode].T); dust(dt); const e = (r) => 1 - Math.exp(-dt * r); if (Math.abs(px - pxT) > .0005) { px += (pxT - px) * e(5); fit(); }
    if (from) { mt += dt; if (mt >= MV[mode].T) arrive(); }
    if (o.t > nb) { bt = 0; nb = o.t + 5 + Math.random() * 4; } o.gx += ((from ? o.mv.dir * .6 : .7) - o.gx) * e(5); o.gy += (.2 - o.gy) * e(5); o.sus += (sus - o.sus) * e(3.2);
    o.face += ((['zap', 'bonk', 'slop'].includes(o.gag) && o.gt < 1.2 ? Math.max(.86, o.sus) : (o.gag === 'tip' || o.gag === 'good') && o.gt < 2.4 ? Math.min(.15, o.sus) : o.sus) - o.face) * e(12); o.ylook += ((from ? o.mv.dir : -1) - o.ylook) * e(7); o.yblink = o.t % 7.3 < .16 ? 1 : 0; o.talk += ((tt < 1.5 ? .5 + .5 * Math.sin(o.t * 13) : 0) - o.talk) * e(14); o.blink += ((bt < .26 ? Math.sin(bt / .26 * Math.PI) : 0) - o.blink) * e(28); paint();
  }
  let frozen = false, owed = 0; function frame(now) { requestAnimationFrame(frame); const real = (now - last) / 1000, dt = Math.min(.1, real); last = now; if (frozen) return; if (from) mt += Math.min(1.5, real) - dt; // slow frames don't make a journey longer
    owed += dt; const busy = from || o.gt < 4 || o.land < 1.3 || tt < 1.7 || Math.abs(px - pxT) > .0005 || Math.abs(o.sus - sus) > .002 || bt < .3; if (!busy && ++odd % 3) return; tick(Math.min(.1, owed)); owed = 0; } // rests at a third of the speed while you read
  const hush = () => $('.say').classList.add('off');
  addEventListener('resize', size); const skip = () => { if (from && mt > .2) mt = Math.max(mt, MV[mode].T - .02); }; addEventListener('pointerdown', skip); addEventListener('keydown', (e) => { if (!e.repeat && (e.key === ' ' || e.key === 'Enter')) skip(); });
  HS.stage = { go, cut, size, hush, get moving() { return !!from; }, get view() { return view; }, get stop() { return stop; },
    say(line) { $('.say').textContent = line; $('.say').classList.remove('off'); tt = 0; },
    play(g) { if (!calm) { o.gag = g; o.gt = 0; } },
    sus(v, now) { sus = v; if (now || calm) { o.sus = o.face = v; paint(); } },
    start() { build(); last = performance.now(); if (!calm) requestAnimationFrame(frame); document.fonts && document.fonts.ready.then(size); } };
  HS.still = () => calm; HS.demo = { o, cam, run(t) { frozen = true; for (let i = 0; i < t * 50; i++) tick(.02); }, thaw() { frozen = false; }, MV };
})(window.HS);
