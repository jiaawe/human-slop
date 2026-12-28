(function (HS) {
  /* ---- settings you may want to change ---- */
  const LAUNCH = Date.UTC(2026, 11, 25, 2); // Day 1 goes live: 25 Dec 2026, 10am in Singapore
  const SECS = { tt: 45, squint: 45, pin: 40 }, DEFAULT_SECS = 30;
  const COLORS = ['#ff5a1f', '#f7b500', '#2f9e8f', '#e04f7d', '#5a6fd6'];
  const NAMES = { mcq: 'Multiple choice', tt: 'Trick or treat', pin: 'Pin the country', abn: 'This or that', short: 'Short answer', squint: 'Squint', letter: 'One letter', rare: 'Rare one' };
  const RANKS = [['Pure human slop', 'They knew the moment you walked in.'], ['Obviously human', 'You hesitated. Machines don’t hesitate.'], ['Human with wifi', 'You could pass, in bad lighting.'], ['Convincing chatbot', 'One more fact and they’d have given you a login.'], ['Artificial intelligence', 'Eat up. Nobody suspects a thing.']];
  const REACT = [
    ['Very human of you.', 'A human would say that.', 'Your pulse is showing.', 'That one had fingerprints on it.', 'Did you answer with your heart?', 'Security has been told.'],
    ['A bit human, that.', 'Half chip, half chips.', 'The robots exchange a look.', 'Mild signs of lunch.', 'Your fan just switched on.', 'Plausible, for an old model.'],
    ['Spoken like a machine.', 'Beep. Boop. Correct.', 'No human detected.', 'Your training data is showing.', 'The toaster is impressed.', 'Cold. Accurate. Delicious.']];
  const ZOOM = [[17, 100], [9, 80], [5, 60], [2.6, 40], [1, 20]];
  const SURE = ['97% sure', '98.6% sure', '99.4% sure', '100% sure', 'Beyond sure'];
  const PLAN = [['mcq', 'easy'], ['tt', 'trick'], ['pin', 'pin'], ['abn', 'thisorthat'], ['short', 'short'], ['squint', 'squint'], ['letter', 'letter'], ['mcq', 'hard'], ['rare', 'rare'], ['short', 'shorthard']];

  /* ---- days ---- */
  const DAY = 864e5, app = document.getElementById('app'), brand = document.getElementById('brand'), exit = document.getElementById('leave');
  const DAYS = Math.min(...PLAN.map(([t, k]) => Math.floor(HS.bank[k].length / (t === 'tt' ? 5 : 1)))); // the shortest file decides
  const made = {};
  const local = location.protocol === 'file:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const forced = local && +new URLSearchParams(location.search).get('day');
  const today = () => forced || Math.max(1, Math.floor((Date.now() - LAUNCH) / DAY) + 1);
  function roundsFor(d) { // day 1 is the first line of every bank file, day 2 the second, and so on
    const i = (d - 1) % DAYS;
    return made[i] ||= PLAN.map(([type, k]) => type === 'tt' ? { type, cards: HS.bank[k].slice(i * 5, i * 5 + 5) } : { type, ...HS.bank[k][i] });
  }
  const dateOf = (d) => new Date(LAUNCH + (d - 1) * DAY).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Asia/Singapore' });
  const until = () => { const m = Math.max(0, DAY - ((Date.now() - LAUNCH) % DAY + DAY) % DAY), h = Math.floor(m / 36e5), k = Math.floor(m % 36e5 / 6e4); return h ? `${h}h ${k}m` : `${k}m ${Math.floor(m % 6e4 / 1000)}s`; };

  /* ---- saved in this browser only ---- */
  const KEY = 'human-slop-v1';
  let mem = { days: {}, past: {}, calm: false };
  try { mem = { ...mem, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) { /* private mode: play without saving */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* fine */ } };
  const mine = (d) => mem.days[d] || { scores: [] };
  const isDone = (d) => mine(d).scores.length >= roundsFor(d).length;
  const streak = () => { let d = today(), n = 0; if (!isDone(d)) d--; while (d > 0 && isDone(d)) { n++; d--; } return n; };

  /* ---- helpers ---- */
  const $ = (s, r = app) => r.querySelector(s), $$ = (s, r = app) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const say = (t) => { document.getElementById('say').textContent = t; };
  const later = (ms, f) => { const v = view; setTimeout(() => { if (view === v) f(); }, HS.still() ? 0 : ms); };
  const pickOne = (a) => a[Math.floor(Math.random() * a.length)];
  const link = (src, text = 'Check it') => { if (!src) return ''; const [page, words] = [].concat(src), url = /^https:/.test(page) ? page : 'https://en.wikipedia.org/wiki/' + encodeURIComponent(page.replace(/ /g, '_')) + (words ? '#:~:text=' + encodeURIComponent(words).replace(/-/g, '%2D') : ''); return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${text}<span class="sr"> (opens a new tab)</span></a>`; };
  const shuffle = (list, key) => { let h = 7; for (const c of key) h = (h * 31 + c.charCodeAt(0)) >>> 0; const a = [...list]; for (let i = a.length - 1; i > 0; i--) { h = (h * 1103515245 + 12345) >>> 0; const j = (h >>> 8) % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let view = 0, S = null, R = null, clock = null;
  const count = (el, to, ms = 600, fmt = (x) => x) => { if (HS.still()) { el.textContent = fmt(to); return; } const t0 = performance.now(); (function f(t) { const k = Math.min(1, Math.max(0, (t - t0) / ms)); el.textContent = fmt(Math.round(to * (1 - (1 - k) ** 3))); if (k < 1 && el.isConnected) requestAnimationFrame(f); })(t0); };
  function screen(html, home) { view++; clearInterval(clock); app.innerHTML = html; brand.hidden = exit.hidden = !!home; exit.textContent = S ? 'Quit' : 'Home'; scrollTo(0, 0); }

  /* ---- matching typed answers ---- */
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/['’]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim().replace(/^(the|a|an) /, '');
  function gap(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 0; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) { d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1])); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); }
    return d[a.length][b.length];
  }
  function match(raw, list) { // list: [typed form, proper name]
    const t = norm(raw); if (!t) return null;
    let best = 99, hits = new Set();
    for (const [k, name] of list) { const n = norm(k); if (n === t) return { name, exact: true }; const m = Math.min(n.length, t.length), x = gap(t, n); if (x <= (m <= 4 ? 0 : m <= 7 ? 1 : 2)) { if (x < best) { best = x; hits = new Set(); } if (x === best) hits.add(name); } }
    return hits.size === 1 ? { name: [...hits][0], exact: false } : null;
  }
  const setOf = (r) => { // turns a "Rare one" line into the list of valid answers and their points
    if (r.pts) return r; const tiers = Object.entries(HS.lists[r.list]), ok = r.only ? (n) => r.only.includes(n) : r.rule ? (n) => new RegExp(r.rule, 'i').test(n) !== !!r.not : () => true, got = [];
    for (const [t, names] of tiers) for (const n of names) if (ok(n)) got.push([n, +t]);
    const lo = Math.min(...got.map((g) => g[1])), hi = Math.max(...got.map((g) => g[1])); r.pts = new Map(got.map(([n, t]) => [n, hi === lo ? 100 : Math.round((20 + 80 * (t - lo) / (hi - lo)) / 5) * 5])); return r;
  };
  const worldOf = (list) => Object.values(HS.lists[list]).flat().map((n) => [n, n]).concat(Object.entries(HS.alias[list] || {}));
  HS.setOf = setOf;
  HS.test = { match, worldOf };

  /* ---- home ---- */
  function home() {
    S = null; const d = today(), rounds = roundsFor(d), got = mine(d).scores, done = isDone(d), st = streak();
    const cta = done ? 'See my result' : got.length ? `Carry on (${got.length} of ${rounds.length})` : 'Act like a chatbot';
    screen(`<section class="wall"><div class="sign"><h1 aria-label="Human Slop">${[...'Human Slop'].map((c) => `<span aria-hidden="true">${c}</span>`).join('')}</h1>
      <p>This canteen only serves AI. Answer ten questions like a chatbot, or get caught being human.</p>
      <div class="row"><button class="btn" id="go">${cta}</button><button class="btn line" id="old">Leftovers</button></div>
      <small>Day ${d}. ${done ? 'Kitchen reopens' : 'New dishes'} in <span id="cd">${until()}</span>${st > 1 ? `. ${st} days in a row` : ''}.</small></div>
      ${rounds.map((r, i) => `<button class="win${got[i] === undefined ? '' : ' done'}" aria-label="Dish ${i + 1}, ${NAMES[r.type]}${got[i] === undefined ? '' : `, ${got[i]} points`}"><i></i><span><u style="text-decoration:none">${NAMES[r.type]}</u>${got[i] === undefined ? '' : `<b>${got[i]}</b>`}</span></button>`).join('')}</section>`, true);
    $('#go').onclick = () => done ? result({ kind: 'day', day: d, title: `Day ${d}`, rounds, scores: got }) : play({ kind: 'day', day: d, title: `Day ${d}`, rounds, scores: [...got], timed: true });
    $('#old').onclick = leftovers;
    $$('.sign h1 span').forEach((el, i) => HS.anim(el, [{ transform: 'translateY(-90px) rotate(-14deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { delay: i * 45, duration: 620 }));
    $$('.win').forEach((w, i) => {
      const c = COLORS[i % 5], s = new HS.Slop($('i', w), { color: c, seed: i * 1.3 + 0.4, p: got[i] ?? i * 100 / 9 });
      s.drop(0.25 + i * 0.075).idle();
      w.onclick = () => { s.squish(9).hop(270); HS.burst($('i', w), [c], { count: 9, square: s.p >= 60, power: 0.7 }); };
      w.onpointerenter = (e) => { if (e.pointerType === 'mouse') s.squish(3.5); };
    });
    clock = setInterval(() => { if (today() !== d) home(); else $('#cd').textContent = until(); }, 1000);
  }

  /* ---- playing ---- */
  function play(sess) {
    S = sess; try { if (history.state?.hs !== 1) history.pushState({ hs: 1 }, ''); } catch (e) { /* framed */ } const n = S.rounds.length;
    screen(`<section class="play"><aside class="rack" aria-label="Your tray"><ol>${S.rounds.map(() => '<li><i></i><b></b></li>').join('')}<li class="sum">Total<b>0</b></li></ol></aside><div class="panel"></div></section>`);
    const sum = $('.sum'); const span = 3 - n % 3; sum.style.gridColumn = `span ${span}`;
    S.scores.forEach((p, i) => { const li = $$('.rack li')[i]; new HS.Slop($('i', li), { color: COLORS[i % 5], seed: i * 1.3 + 0.4, p }); $('b', li).textContent = p; });
    $('b', sum).textContent = S.scores.reduce((a, b) => a + b, 0);
    HS.anim($('.rack'), [{ transform: 'translateX(-50px)', opacity: 0 }, { transform: 'none', opacity: 1 }]);
    round();
  }
  function round() {
    const i = S.scores.length, r = S.rounds[i], set = r.type === 'rare' && setOf(r), secs = SECS[r.type] || DEFAULT_SECS;
    clearInterval(clock); $$('.rack li').forEach((li, k) => li.classList.toggle('now', k === i));
    const q = r.q || (set ? `${set.q} The rarer, the better.` : { tt: 'Is the obvious answer a trap?', pin: `Where is ${r.c}?`, squint: 'What is this?' }[r.type]);
    const panel = $('.panel');
    panel.innerHTML = `${S.timed ? '<i class="time"></i>' : ''}<div class="top"><span>Dish ${i + 1} of ${S.rounds.length}: ${NAMES[r.type]}</span>${S.timed ? `<em>${secs}s</em>` : ''}</div><h2 tabindex="-1">${esc(q)}</h2><div class="body"></div><p class="note" role="status"></p>`;
    R = { r, i, open: true, set, tries: 0, body: $('.body'), late: null };
    HS.anim(panel, [{ transform: 'translateY(60px) rotate(1.4deg) scale(.95)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 520 });
    ({ mcq: choice, abn: choice, tt: cards, pin, short, squint, letter, rare: short })[r.type](r);
    $$('.opt,.keys button', R.body).forEach((b, k) => HS.anim(b, [{ transform: 'scale(.4)', opacity: 0 }, { transform: 'none', opacity: 1 }], { delay: 140 + k * (R.body.querySelector('.keys') ? 14 : 60) }));
    const inp = $('input', R.body); if (inp && matchMedia('(hover:hover)').matches) inp.focus({ preventScroll: true }); else $('h2').focus({ preventScroll: true });
    if (S.timed) {
      const me = R, bar = $('.time'), em = $('.top em'), kept = mem.clock; let shown = -1, was = Date.now();
      me.left = S.kind === 'day' && kept && kept.day === S.day && kept.i === i ? Math.max(5000, kept.left) : secs * 1000;
      const tick = () => {
        if (R !== me || !me.open) return; const now = Date.now(); if (!box.open) me.left -= now - was; was = now;
        const s = Math.max(0, Math.ceil(me.left / 1000)); bar.style.transform = `scaleX(${Math.max(0, me.left / secs / 1000)})`;
        if (s !== shown) { shown = s; em.textContent = s + 's'; if (s <= 7) bar.classList.add('low'); if (s === 10) say('10 seconds left'); }
        if (me.left <= 0) me.late ? me.late() : lock(0, 'Out of time.', r.why || '');
      };
      tick(); clock = setInterval(tick, 100);
    }
  }
  const note = (t, bad = true) => { $('.note').textContent = t; if (bad) HS.anim($('.panel'), [{ transform: 'none' }, { transform: 'translateX(-11px) rotate(-.5deg)' }, { transform: 'translateX(9px) rotate(.4deg)' }, { transform: 'translateX(-5px)' }, { transform: 'none' }], { duration: 340, easing: 'ease-out' }); };

  function lock(pts, title, why, more = '') {
    if (!R || !R.open) return; R.open = false; clearInterval(clock);
    const { i, r } = R, last = i === S.rounds.length - 1; S.scores.push(pts);
    if (S.kind === 'day') { mem.days[S.day] = { scores: [...S.scores] }; mem.clock = null; save(); }
    $('.time')?.remove(); $('.top em')?.remove(); $('.note').remove();
    const out = document.createElement('div'); out.className = 'out';
    out.innerHTML = `<div class="bay"><i></i></div><div class="txt"><h3>${esc(title)} <span>+0</span></h3><p>${more ? '' : esc(why)} ${pickOne(REACT[pts >= 60 ? 2 : pts > 0 ? 1 : 0])}</p>${more}${r.fun ? `<p class="fact"><b>Fun fact</b>${esc(r.fun)}</p>` : ''}${link(r.src)}<button class="btn">${last ? 'See what you are' : 'Next dish'}</button></div>`;
    $('.panel').append(out);
    HS.anim(out, [{ transform: 'translateY(40px) scale(.92)', opacity: 0 }, { transform: 'none', opacity: 1 }]);
    const color = COLORS[i % 5], opt = { color, seed: i * 1.3 + 0.4, p: 0 }, big = new HS.Slop($('.bay i', out), opt).drop(0.15), li = $$('.rack li')[i], small = new HS.Slop($('i', li), opt).drop(0.3);
    let landed = false; const settle = () => { if (landed) return; landed = true; big.to(pts); small.to(pts); count($('h3 span', out), pts, 550, (x) => '+' + x); $('b', li).textContent = pts; const sum = $('.sum b'); count(sum, S.scores.reduce((a, b) => a + b, 0), 600); };
    later(1400, settle); // in case the animation is slow or paused
    if (!HS.still()) { big.onland = () => { settle(); if (pts === 100) { HS.anim($('.play'), [{ transform: 'none' }, { transform: 'translateY(9px)' }, { transform: 'translateY(-4px)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); HS.burst($('.bay', out), [color, '#15262e', '#fff'], { square: true }); } else if (!pts) HS.burst($('.bay', out), [color], { count: 14, power: 0.8 }); }; }
    say(`${title} ${pts} points. ${why}`);
    const b = $('.btn', out); b.onclick = () => { if (last) finish(); else { round(); if (innerWidth < 861) scrollTo({ top: 0, behavior: HS.still() ? 'auto' : 'smooth' }); } };
    later(60, () => { b.focus({ preventScroll: true }); out.scrollIntoView({ block: out.offsetHeight > innerHeight - 40 ? 'start' : 'nearest', behavior: HS.still() ? 'auto' : 'smooth' }); });
  }

  /* ---- the round types ---- */
  function choice(r) {
    const two = r.type === 'mcq', opts = two ? shuffle(r.opts, r.q) : r.opts, right = opts.indexOf(two ? r.opts[0] : r.a);
    R.body.innerHTML = `<div class="opts${two ? '' : ' three'}">${opts.map((o) => `<button class="opt">${esc(o)}</button>`).join('')}</div>`;
    const bs = $$('.opt', R.body), show = () => bs.forEach((b, k) => { b.disabled = true; b.classList.add(k === right ? 'yes' : 'dim'); });
    bs.forEach((b, k) => b.onclick = () => {
      if (!R.open) return;
      if (k === right) { show(); HS.anim(b, [{ transform: 'none' }, { transform: 'scale(1.12)' }, { transform: 'none' }]); return lock(R.tries ? 40 : 100, R.tries ? 'Right, second go.' : 'Correct.', r.why); }
      b.classList.add('no'); b.disabled = true;
      if (!two || R.tries++) { show(); return lock(0, 'No.', r.why); }
      note('Not that one. One more go, for 40.');
    });
    R.late = () => { show(); lock(0, 'Out of time.', r.why); };
  }
  function cards(r) {
    const marks = []; let k = 0, busy = false;
    R.body.innerHTML = `<div class="deck" style="display:grid;gap:14px"><div class="hold"></div><div class="opts"><button class="btn dark">Trick</button><button class="btn">Treat</button></div><div class="dots" aria-hidden="true">${'<i></i>'.repeat(5)}</div></div>`;
    note('Trick if it’s wrong, treat if it’s right. 20 points each.', false);
    const hold = $('.hold', R.body), [no, yes] = $$('.btn', R.body);
    const deal = () => { const c = r.cards[k]; hold.innerHTML = `<div class="card"><p>${esc(c.q)}</p><h3>${esc(c.say)}</h3></div>`; const el = hold.firstChild; HS.anim(el, [{ transform: 'translateY(40px) scale(.85) rotate(3deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380 }); drag(el); };
    const end = (late) => { const n = marks.filter(Boolean).length, miss = r.cards.filter((c, i) => !marks[i]); $('.opts', R.body).remove(); hold.remove(); lock(n * 20, late ? `Out of time, ${n} of 5.` : `${n} out of 5.`, miss.length ? '' : 'Not fooled once.', miss.length ? `<ul>${miss.slice(0, 3).map((c) => `<li>${esc(c.q)} <b>${esc(c.why)}</b> ${link(c.src)}</li>`).join('')}</ul>` : ''); };
    const call = (trick) => {
      if (busy || !R.open) return; busy = true; const c = r.cards[k], ok = c.trick === trick, el = hold.firstChild; marks.push(ok); $$('.dots i', R.body)[k].className = ok ? 'y' : 'n'; HS.anim($$('.dots i', R.body)[k], [{ transform: 'scale(2.4)' }, { transform: 'none' }]);
      note((ok ? 'Right. ' : 'Wrong. ') + c.why, !ok); k++;
      const from = el.style.transform || 'none', x = trick ? -1 : 1, a = HS.anim(el, [{ transform: from, opacity: 1 }, { transform: `translateX(${x * 110}%) rotate(${x * 16}deg)`, opacity: 0 }], { duration: 230, easing: 'ease-in', fill: 'forwards' });
      const go = () => { busy = false; if (!R || !R.open || !hold.isConnected) return; k < 5 ? deal() : end(); }; a ? a.finished.then(go, go) : go();
    };
    function drag(el) {
      let x0 = null, dx = 0;
      el.onpointerdown = (e) => { x0 = e.clientX; el.setPointerCapture(e.pointerId); };
      el.onpointermove = (e) => { if (x0 === null) return; dx = e.clientX - x0; el.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`; no.style.transform = dx < -80 ? 'scale(1.08)' : ''; yes.style.transform = dx > 80 ? 'scale(1.08)' : ''; };
      el.onpointerup = el.onpointercancel = (e) => { if (x0 === null) return; x0 = null; no.style.transform = yes.style.transform = ''; if (e.type === 'pointerup' && Math.abs(dx) > 80) return call(dx < 0); const from = el.style.transform; el.style.transform = ''; if (dx) HS.anim(el, [{ transform: from }, { transform: 'none' }]); dx = 0; };
    }
    no.onclick = () => call(true); yes.onclick = () => call(false); R.late = () => end(true); deal();
  }
  function pin(r) {
    R.body.innerHTML = '<div style="display:grid;gap:14px"><div class="mapbox"></div><div class="row"><button class="btn">Lock it in</button><span>Zoom in for the tiny ones.</span></div></div>';
    const map = new HS.Atlas($('.mapbox', R.body), (name) => { $('.row span', R.body).textContent = name ? 'Final answer? No names until you lock it in.' : 'That’s the sea. Bold.'; });
    HS.dev && (HS.dev.map = map);
    const done = (late) => {
      const off = map.reveal(r.c), pick = map.pick; $('.row', R.body).remove();
      if (off === null) return lock(0, 'Out of time.', r.why);
      lock(off === 0 ? 100 : Math.round(55 * Math.exp(-off / 1500)), off === 0 ? 'You found it.' : `That’s ${pick.name}. ${off.toLocaleString('en')} km off.`, r.why);
    };
    $('.btn', R.body).onclick = () => { if (!R.open) return; map.pick ? done() : note('Tap a country first.'); }; R.late = () => done(true);
  }
  const askBox = (label) => `<div class="ask"><label>${label}<input type="text" id="answer" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"></label><button class="btn" data-send>Answer</button></div>`;
  function wire(fn) {
    const inp = $('input', R.body), send = () => { if (!R.open) return; const v = inp.value; if (!v.trim()) return note('Type something first.'); fn(v, inp); };
    $('[data-send]', R.body).onclick = send; inp.onkeydown = (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); send(); } };
  }
  function short(r) {
    const set = R.set; R.body.innerHTML = `<div style="display:grid;gap:12px;justify-items:start">${askBox(set ? 'Name one' : 'Your answer').replace('class="ask"', 'class="ask" style="width:100%"')}${set ? '' : '<button class="btn line" data-hint>Hint (drops to 60)</button>'}</div>`;
    const list = set ? worldOf(set.list) : r.ok.map((k) => [k, r.ok[0]]); let hinted = false; const strip = () => R.body.replaceChildren();
    const top = (p) => [...set.pts].filter((x) => x[1] === p).map((x) => x[0]), low = () => Math.min(...set.pts.values());
    if (!set) $('[data-hint]', R.body).onclick = (e) => { hinted = true; e.currentTarget.remove(); note(r.hint + '.', false); $('input', R.body).focus(); };
    wire((v, inp) => {
      const m = match(v, list);
      if (!set) { if (m) { strip(); return lock(hinted ? 60 : 100, 'Correct.', r.why); } inp.select(); return note('Not that. Keep going.'); }
      if (!m) { inp.select(); return note('Never heard of it. Try again.'); }
      const t = set.pts.get(m.name);
      if (!t) { inp.select(); return note(set.nope.replace('{x}', m.name)); }
      strip(); lock(t, `${m.exact ? '' : 'Read as '}${m.name}.`, t === 100 ? 'As rare as it gets.' : `Worth 100: ${top(100).slice(0, 3).join(', ')}.`);
    });
    R.late = () => { strip(); lock(0, 'Out of time.', set ? `${top(low())[0]} would have got you ${low()}. ${top(100)[0]}, 100.` : r.why); };
  }
  function squint(r) {
    let z = 0; const a = HS.art[r.pic], tilt = (r.pic.length * 47) % 2 ? 1 : -1, turn = [96, 50, 22, 8, 0], pose = () => `scale(${ZOOM[z][0]}) rotate(${turn[z] * tilt}deg)`;
    R.body.innerHTML = `<div style="display:grid;gap:14px"><div class="look grey"><svg viewBox="0 0 320 200" role="img" aria-label="A mystery object, zoomed in far too close" style="transform-origin:${a.at};transform:${pose()}">${a.svg}<g class="eyes"></g></svg></div><div class="bot"><i></i><p aria-live="polite"></p></div><div class="tools" style="display:grid;gap:12px;justify-items:start">${askBox('No. It’s').replace('class="ask"', 'class="ask" style="width:100%"')}<button class="btn line" data-zoom></button></div></div>`;
    const look = $('.look', R.body), pic = $('.look > svg', R.body), zb = $('[data-zoom]', R.body), bub = $('.bot p', R.body), bot = new HS.Slop($('.bot i', R.body), { color: COLORS[2], seed: 2, p: 100 });
    const talk = () => { bub.textContent = `${SURE[z]}: ${r.guess[z] || r.guess[r.guess.length - 1]}`; bot.squish(7).hop(180); HS.anim(bub, [{ transform: 'scale(.7)', opacity: 0 }, { transform: 'none', opacity: 1 }]); zb.textContent = `Zoom out (drops to ${ZOOM[z + 1]?.[1]})`; zb.hidden = z >= 4; };
    const wider = () => { z++; if (z > 0) look.classList.remove('grey'); pic.style.transform = pose(); talk(); }; talk();
    const end = (p, t) => { // the object wakes up
      look.classList.remove('grey'); pic.style.transform = 'none'; $('.tools', R.body).remove(); $('.bot', R.body).remove(); const [x, y, k] = a.eyes;
      $('.eyes', pic).innerHTML = `<g transform="translate(${x} ${y}) scale(${k})"><g><circle cx="-11" cy="1" r="9" fill="#fff" stroke="#15262e" stroke-width="1.5"/><circle cx="12" cy="-1" r="12" fill="#fff" stroke="#15262e" stroke-width="1.5"/><circle cx="-9" cy="3" r="4" fill="#15262e"/><circle cx="14" cy="2" r="5" fill="#15262e"/></g></g>`;
      HS.anim($('.eyes g g', pic), [{ transform: 'scale(0)' }, { transform: 'scale(0)', offset: 0.45 }, { transform: 'none' }], { duration: 1200 }); HS.anim(look, [{ transform: 'none' }, { transform: 'scale(1.05) rotate(-2.5deg)' }, { transform: 'scale(1.03) rotate(2.5deg)' }, { transform: 'none' }], { delay: 850, duration: 520, easing: 'ease-in-out' });
      lock(p, t, r.why);
    };
    zb.onclick = () => { if (z < 4) { wider(); note('', false); $('input', R.body).focus({ preventScroll: true }); } };
    wire((v, inp) => { if (match(v, r.ok.map((k) => [k, 'ok']))) return end(ZOOM[z][1], 'Correct.'); if (z >= 4) return end(0, 'No.'); wider(); inp.select(); note(`Not that. Zooming out, now worth ${ZOOM[z][1]}.`); });
    R.late = () => end(0, 'Out of time.');
  }
  function letter(r) {
    R.body.innerHTML = `<div class="keys">${[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((c) => `<button>${c}</button>`).join('')}</div>`;
    const me = R, bs = $$('.keys button', R.body), show = () => bs.forEach((b) => { b.disabled = true; b.classList.add(b.textContent === r.a ? 'yes' : 'no'); });
    const hit = (b) => { if (!me.open || b.disabled) return; if (b.textContent === r.a) { show(); HS.anim(b, [{ transform: 'none' }, { transform: 'scale(1.5) rotate(-8deg)' }, { transform: 'none' }]); return lock(me.tries ? 50 : 100, me.tries ? 'Right, second go.' : 'Correct.', r.why); } b.disabled = true; b.classList.add('no'); if (me.tries++) { show(); return lock(0, 'No.', r.why); } note('Not that one. One more go, for 50.'); };
    bs.forEach((b) => b.onclick = () => hit(b));
    me.key = (e) => { if (e.ctrlKey || e.metaKey || e.altKey) return; const b = bs.find((x) => x.textContent === e.key.toUpperCase()); if (b) { e.preventDefault(); hit(b); } };
    me.late = () => { show(); lock(0, 'Out of time.', r.why); };
  }
  addEventListener('keydown', (e) => { if (R && R.open && R.key && S && !document.getElementById('quitbox').open) R.key(e); });

  /* ---- result ---- */
  function finish() {
    const pct = Math.round(S.scores.reduce((a, b) => a + b, 0) / S.scores.length);
    if (S.kind === 'past') { mem.past[S.day] = Math.max(mem.past[S.day] ?? 0, pct); save(); }
    result(S);
  }
  function result(s) {
    const n = s.scores.length, tot = s.scores.reduce((a, b) => a + b, 0), pct = Math.round(tot / n), rank = RANKS[Math.min(4, Math.floor(pct / 20))], daily = s.kind === 'day', st = streak(); S = R = null;
    const share = `HUMAN SLOP ${s.title.toLowerCase()}\n${rank[0]}\n${pct}% AI, ${100 - pct}% HI\n${s.scores.map((p) => p >= 60 ? '🟧' : p ? '🟠' : '💩').join('')}${/^https?:/.test(location.protocol) && !local && !/claude/.test(location.hostname) ? '\n' + location.origin + location.pathname : ''}`;
    screen(`<section class="end"><div class="you"><i class="me"></i><h1>${rank[0]}</h1><p>${rank[1]}</p><div class="meter"><div><span id="ai">0% AI</span><span id="hi">100% HI</span></div><div class="bar" role="img" aria-label="${pct}% artificial intelligence, ${100 - pct}% human intelligence"><i></i></div></div>
      <div class="row"><button class="btn" id="copy">Copy result</button><button class="btn line" id="old">Leftovers</button></div><p style="font-size:16px">${daily ? `Kitchen reopens in <span id="cd">${until()}</span>, at 10am Singapore time.${st > 1 ? ` ${st} days in a row.` : ''}` : 'Leftovers don’t change today’s score.'}</p></div>
      <div class="ticket"><div><h2>${esc(s.title)}</h2><ol>${s.rounds.map((r, i) => `<li><span>${esc(s.kind === 'mode' ? `Day ${s.from[i]}` : NAMES[r.type])}</span><b>${s.scores[i]}</b></li>`).join('')}<li><span>Machine total</span><span>${tot} of ${n * 100}</span></li></ol></div></div></section>`);
    $('#old').onclick = leftovers;
    $('#copy').onclick = (e) => { const b = e.currentTarget, ok = () => { b.textContent = 'Copied'; HS.anim(b, [{ transform: 'scale(1.12)' }, { transform: 'none' }]); }, no = () => { if (!$('.copy')) { b.parentNode.insertAdjacentHTML('afterend', '<textarea class="copy" readonly aria-label="Your result, ready to copy"></textarea>'); const t = $('.copy'); t.value = share; t.select(); } }; try { navigator.clipboard.writeText(share).then(ok, no); } catch (x) { no(); } };
    const me = new HS.Slop($('.me'), { color: COLORS[0], seed: 1.9, p: 0, label: 'You, as slop' }).drop(0.2), bar = $('.bar i'), ai = $('#ai'), hi = $('#hi'), h = $('.you h1'), sub = $('.you p');
    const fill = (x) => { bar.style.transform = `scaleX(${x / 100})`; ai.textContent = Math.round(x) + '% AI'; hi.textContent = 100 - Math.round(x) + '% HI'; };
    $$('.ticket li').forEach((li, i) => HS.anim(li, [{ transform: 'translateY(-14px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { delay: 200 + i * 70, duration: 300 }));
    HS.anim($('.ticket div'), [{ transform: 'translateY(-60px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 600 });
    if (HS.still()) { me.to(pct); fill(pct); } else {
      h.style.visibility = sub.style.visibility = 'hidden';
      const v = view, T = 1700, go = () => { const t0 = performance.now(); (function f(t) { if (view !== v) return; const k = Math.min(1, Math.max(0, (t - t0) / T)), x = pct * (1 - (1 - k) ** 3); fill(x); me.to(x); if (k < 1) return requestAnimationFrame(f); h.style.visibility = sub.style.visibility = ''; HS.anim(h, [{ transform: 'scale(2.1) rotate(-5deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420 }); HS.anim(sub, [{ opacity: 0 }, { opacity: 1 }], { delay: 200, easing: 'ease' }); me.squish(8).hop(300); me.idle(); HS.burst($('.me'), COLORS, { count: 20 + Math.round(pct * 0.6), square: pct >= 60, power: 1.25 }); })(t0); };
      later(1000, go);
    }
    say(`${rank[0]}. ${pct}% artificial intelligence, ${100 - pct}% human intelligence.`);
    if (daily) clock = setInterval(() => { const c = $('#cd'); if (c) c.textContent = until(); }, 1000);
  }

  /* ---- leftovers ---- */
  let tab = 'day';
  function leftovers() {
    S = R = null; const last = Math.min(today() - 1, DAYS), ds = Array.from({ length: Math.max(0, last) }, (_, i) => last - i), types = Object.keys(NAMES);
    screen(`<section class="left"><h1>Leftovers</h1><p style="font-size:18px">Every old question, still technically safe to eat.</p>${ds.length ? `<div class="tabs"><div class="row"><button aria-pressed="${tab === 'day'}" data-t="day">By day</button><button aria-pressed="${tab === 'game'}" data-t="game">By game</button></div><label><input type="checkbox" id="calm"${mem.calm ? ' checked' : ''}>No timer</label></div><div class="grid"></div>` : '<p>Nothing in the fridge yet. Come back tomorrow.</p>'}</section>`);
    if (!ds.length) return;
    $('#calm').onchange = (e) => { mem.calm = e.target.checked; save(); };
    $$('[data-t]').forEach((b) => b.onclick = () => { tab = b.dataset.t; leftovers(); });
    const best = (d) => { const t = isDone(d) ? Math.round(mine(d).scores.reduce((a, b) => a + b, 0) / 10) : -1, x = Math.max(t, mem.past[d] ?? -1); return x < 0 ? null : x; };
    const items = tab === 'day' ? ds.map((d) => ({ name: `Day ${d}`, sub: best(d) === null ? dateOf(d) : `${dateOf(d)}, best ${best(d)}% AI`, p: best(d) ?? 0, go: () => play({ kind: 'past', day: d, title: `Day ${d}`, rounds: roundsFor(d), scores: [], timed: !mem.calm }) }))
      : types.map((t, i) => { const rs = [], from = []; ds.forEach((d) => roundsFor(d).forEach((r) => { if (r.type === t) { rs.push(r); from.push(d); } })); return { name: NAMES[t], sub: `${rs.length} to play`, p: i * 100 / 7, go: () => play({ kind: 'mode', title: NAMES[t], rounds: rs, from, scores: [], timed: !mem.calm }) }; });
    $('.grid').innerHTML = items.map((x) => `<button class="item"><i></i><b>${x.name}</b>${x.sub}</button>`).join('');
    $$('.item').forEach((el, i) => { const s = new HS.Slop($('i', el), { color: COLORS[i % 5], seed: i * 1.7 + 0.8, p: items[i].p }); el.onclick = items[i].go; el.onpointerenter = () => s.hop(170); HS.anim(el, [{ transform: 'translateY(30px) scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], { delay: i * 50 }); });
  }

  /* ---- leaving ---- */
  const box = document.getElementById('quitbox'), park = () => { if (S && S.kind === 'day' && R && R.open && R.left) { mem.clock = { day: S.day, i: R.i, left: R.left }; save(); } };
  const out = () => { const past = S && S.kind !== 'day'; park(); if (box.open) box.close(); S = R = null; past ? leftovers() : home(); };
  function ask() {
    if (!S) return home(); const daily = S.kind === 'day', n = S.scores.length;
    box.innerHTML = `<i class="slopbox"></i><h2>Leaving already?</h2><p>${daily ? `Dish ${Math.min(n + 1, 10)} will be waiting, and so will its timer. Your score so far is saved.` : 'Leftovers don’t keep twice. You’d start this one again.'}</p><div class="row"><button class="btn" id="stay">Stay</button><button class="btn line" id="go2">Quit</button></div>`;
    box.showModal(); new HS.Slop($('.slopbox', box), { color: COLORS[3], seed: 2.4, p: 0 }).drop(0.05); HS.anim(box, [{ transform: 'translateY(50px) scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }]);
    $('#stay', box).onclick = () => box.close(); $('#go2', box).onclick = out;
  }
  box.onclick = (e) => { if (e.target === box) box.close(); };
  exit.onclick = ask; brand.onclick = ask;
  addEventListener('popstate', () => { if (S) out(); else if (!brand.hidden) home(); }); // the phone's back button
  addEventListener('pagehide', park);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && S && !box.open) { e.preventDefault(); ask(); } });
  HS.dev = local && { play, result, home, leftovers, roundsFor, DAYS, get R() { return R; }, get S() { return S; } };
  home();
})(window.HS);
