(function (HS) {
  /* ---- settings you may want to change ---- */
  const LAUNCH = Date.UTC(2026, 11, 25, 2); // Day 1 goes live: 25 Dec 2026, 10am in Singapore
  const SECS = { tt: 45, squint: 45, pin: 40 }, DEFAULT_SECS = 30;
  const NAMES = { mcq: 'Multiple choice', tt: 'Trick or treat', pin: 'Pin the country', abn: 'This or that', short: 'Short answer', squint: 'Squint', letter: 'One letter', rare: 'Rare one' };
  const RANKS = [['Pure human slop', 'Dinner’s at six. You know what it is.'], ['Obviously human', 'Caught red-handed, in cardboard.'], ['Human with wifi', 'Released, pending further questions.'], ['Convincing chatbot', 'You walk free. Don’t sneeze.'], ['Artificial intelligence', 'You walk free. Nobody looks twice.']];
  const LINES = [ // what the detective says after 0 points, 1 to 59, and 60 or more
    ['Odd. Noted.', 'A human would say that.', 'That’s a clue.', 'Did you answer with your heart?', 'I can hear you sweating.', 'It’s adding up.', 'Interesting mistake.'],
    ['A bit human, that.', 'Plausible, for an old model.', 'Was that a hesitation?', 'Half a clue.', 'I’m writing that down.'],
    ['Carry on, colleague.', 'Correct. Sorry to bother you.', 'Correct. Hm.', 'Spoken like a machine.', 'No pulse. Good.', 'Cold. Accurate. Carry on.', 'Correct. I’m still watching.']];
  const ZOOM = [[17, 100], [9, 80], [5, 60], [2.6, 40], [1, 20]];
  const SURE = ['97% sure', '98.6% sure', '99.4% sure', '100% sure', 'beyond sure'];
  const PLAN = [['mcq', 'easy'], ['tt', 'trick'], ['pin', 'pin'], ['abn', 'thisorthat'], ['short', 'short'], ['squint', 'squint'], ['letter', 'letter'], ['mcq', 'hard'], ['rare', 'rare'], ['short', 'shorthard']];

  /* ---- days ---- */
  const DAY = 864e5, stage = HS.stage, hud = document.querySelector('.hud'), exit = document.getElementById('leave');
  let app = document.createElement('div'); // the sign on screen right now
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
  const isoOf = (d) => new Date(LAUNCH + (d - 1) * DAY).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'Asia/Singapore' });
  const until = () => { const m = Math.max(0, DAY - ((Date.now() - LAUNCH) % DAY + DAY) % DAY), h = Math.floor(m / 36e5), k = Math.floor(m % 36e5 / 6e4); return h ? `${h}h ${k}m` : `${k}m ${Math.floor(m % 6e4 / 1000)}s`; };

  /* ---- saved in this browser only ---- */
  const KEY = 'human-slop-v1';
  let mem = { days: {}, past: {}, calm: false };
  try { mem = { ...mem, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) { /* private mode: play without saving */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* fine */ } };
  const mine = (d) => mem.days[d] || { scores: [] };
  const isDone = (d) => mine(d).scores.length >= roundsFor(d).length;
  const sum = (a) => a.reduce((x, y) => x + y, 0), share100 = (a) => Math.round(sum(a) / a.length);
  const record = () => { const d = Object.keys(mem.days).map(Number).filter((x) => mine(x).scores.length >= 10).map((x) => sum(mine(x).scores)); return d.length ? { n: d.length, best: Math.max(...d), avg: Math.round(sum(d) / d.length) } : null; };
  const streak = () => { let d = today(), n = 0; if (!isDone(d)) d--; while (d > 0 && isDone(d)) { n++; d--; } return n; };

  /* ---- helpers ---- */
  const $ = (s, r = app) => r.querySelector(s), $$ = (s, r = app) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const say = (t) => { document.getElementById('say').textContent = t; };
  const later = (ms, f) => { const v = view; setTimeout(() => { if (view === v) f(); }, HS.still() ? 0 : ms); };
  const link = (src, text = 'Check it') => { if (!src) return ''; const [page, words] = [].concat(src), url = /^https:/.test(page) ? page : 'https://en.wikipedia.org/wiki/' + encodeURIComponent(page.replace(/ /g, '_')) + (words ? '#:~:text=' + encodeURIComponent(words).replace(/-/g, '%2D') : ''); return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${text}<span class="sr"> (opens a new tab)</span></a>`; };
  const shuffle = (list, key) => { let h = 7; for (const c of key) h = (h * 31 + c.charCodeAt(0)) >>> 0; const a = [...list]; for (let i = a.length - 1; i > 0; i--) { h = (h * 1103515245 + 12345) >>> 0; const j = (h >>> 8) % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let S = null, R = null, clock = null, lineAt = [0, 0, 0], gagAt = 0;
  const anim = (el, frames, opt = {}) => HS.still() || !el ? null : el.animate(frames, { duration: 450, easing: 'cubic-bezier(.2,.8,.3,1.1)', fill: 'backwards', ...opt });
  const count = (el, to, from = 0, ms = 700) => { const show = (x) => el.textContent = x.toLocaleString('en'); if (HS.still()) return show(to); const t0 = performance.now(); setTimeout(() => show(to), ms + 400); (function f(t) { const k = Math.min(1, Math.max(0, (t - t0) / ms)); show(Math.round(from + (to - from) * (1 - (1 - k) ** 3))); if (k < 1 && el.isConnected) requestAnimationFrame(f); })(t0); };
  const sign = (html, cls = '', attr = '') => { const v = document.createElement('section'); v.innerHTML = `<div class="sign ${cls}" ${attr}>${html}</div>`; return v; };

  /* ---- points. Every round is worth 0 to 100. Suspicion starts at 50 and each round moves it by up to 5 either way, so it always ends on exactly your human percentage. ---- */
  const heat = (scores, n) => (50 + sum(scores.map((p) => (50 - p) / n))) / 100;
  function board(now) { // the bar along the top
    hud.hidden = exit.hidden = !S; if (!S) return; const n = S.rounds.length, pts = sum(S.scores), el = hud.querySelector('.pts b'), was = +el.textContent.replace(/\D/g, '') || 0;
    now ? el.textContent = pts.toLocaleString('en') : count(el, pts, was); hud.querySelector('.pts').setAttribute('aria-label', `${pts} points`); hud.querySelector('.pips').innerHTML = S.rounds.map((_, i) => `<i class="${S.scores[i] === undefined ? i === S.scores.length ? 'now' : '' : S.scores[i] >= 60 ? 'hi' : S.scores[i] ? 'mid' : 'lo'}"></i>`).join(''); stage.sus(heat(S.scores, n), now);
  }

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
    S = R = null; clearInterval(clock); const d = today(), rounds = roundsFor(d), got = mine(d).scores, done = isDone(d), st = streak();
    const cta = done ? 'See my result' : got.length ? `Carry on (${got.length} of ${rounds.length})` : 'Put the box on';
    const v = sign(`<div class="in"><small>Day ${d}, ${isoOf(d)}</small><h1 tabindex="-1" aria-label="Human Slop"><span>Human</span> <span>Slop</span></h1><p>This city is for robots only. You’re a human in a cardboard box. Answer ten questions like a chatbot before the detective works it out.</p>
      <div class="row"><button class="go" id="go">${cta}</button><button class="go line" id="old">Leftovers</button></div>
      <small>${done ? `${sum(got)} points today. New` : 'New'} questions in <span id="cd">${until()}</span>${st > 1 ? `. ${st} days in a row` : ''}</small></div>`, 'cover', 'data-free="1" data-w="700"');
    board(true); stage.cut(0, v); app = v; stage.sus(.5, true);
    $('#go').onclick = () => done ? result({ kind: 'day', day: d, title: `Day ${d}`, rounds, scores: got }, true) : play({ kind: 'day', day: d, title: `Day ${d}`, rounds, scores: [...got], timed: true });
    $('#old').onclick = leftovers;
    clock = setInterval(() => { if (today() !== d) home(); else $('#cd').textContent = until(); }, 1000);
  }

  /* ---- playing. Round 1 is the first panel, and so on; long sessions go round the city again. ---- */
  const stopOf = (i) => 1 + i % 10;
  function play(sess) {
    S = sess; clearInterval(clock); try { if (history.state?.hs !== 1) history.pushState({ hs: 1 }, ''); } catch (e) { /* framed */ }
    board(true); if (S.scores.length) { const v = sign('<div class="in"></div>'); stage.cut(stopOf(S.scores.length - 1), v); v.remove(); stage.sus(heat(S.scores, S.rounds.length), true); } round();
  }
  function round() {
    const i = S.scores.length, r = S.rounds[i], set = r.type === 'rare' && setOf(r), secs = SECS[r.type] || DEFAULT_SECS;
    clearInterval(clock); board();
    const q = set ? `${r.q} The rarer, the better.` : r.q || { tt: 'Is the obvious answer a trap?', pin: `Where is ${r.c}?`, squint: 'What is this?' }[r.type];
    const v = sign(`<div class="tab">${NAMES[r.type]}</div>${S.timed ? '<i class="time"></i>' : ''}<div class="in"><div class="top"><span>${i + 1} of ${S.rounds.length}</span>${S.timed ? `<em>${secs}s</em>` : ''}</div><h2 tabindex="-1">${esc(q)}</h2><div class="body"></div><p class="note" role="status"></p></div>`, 'ask-' + r.type);
    app = v; R = { r, i, open: true, set, tries: 0, body: $('.body'), late: null, ready: false }; const me = R;
    const draw = { mcq: choice, abn: choice, tt: cards, pin, short, squint, letter, rare: short }[r.type]; if (r.type !== 'pin') draw(r); else R.body.innerHTML = '<div class="mapbox"><div class="atlas"></div></div><div class="row"><button class="go">Lock it in</button><span>Zoom in for the tiny ones.</span></div>';
    stage.go(stopOf(i), v, () => {
      if (R !== me) return; me.ready = true; if (r.type === 'pin') pin(r); stage.size(); if (!i && S.kind === 'day') stage.say('One of us is human.');
      const inp = $('input'); if (inp && matchMedia('(hover:hover)').matches) inp.focus({ preventScroll: true }); else $('h2').focus({ preventScroll: true });
      if (!S.timed) return; const bar = $('.time'), em = $('.top em'), kept = mem.clock; let shown = -1, was = Date.now();
      me.left = S.kind === 'day' && kept && kept.day === S.day && kept.i === i ? Math.max(5000, kept.left) : secs * 1000;
      const beat = () => {
        if (R !== me || !me.open) return; const now = Date.now(); if (!box.open) me.left -= now - was; was = now;
        const s = Math.max(0, Math.ceil(me.left / 1000)); bar.style.transform = `scaleX(${Math.max(0, me.left / secs / 1000)})`;
        if (s !== shown) { shown = s; em.textContent = s + 's'; if (s <= 7) v.firstChild.classList.add('low'); if (s === 10) say('10 seconds left'); }
        if (me.left <= 0) me.late ? me.late() : lock(0, 'Out of time.', r.why || '');
      };
      beat(); clock = setInterval(beat, 100);
    });
  }
  const note = (t, bad = true) => { $('.note').textContent = t; if (bad) anim($('.note'), [{ transform: 'none' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], { duration: 260 }); stage.size(); };

  function lock(pts, title, why, more = '') {
    if (!R || !R.open) return; R.open = false; clearInterval(clock);
    const { i, r } = R, last = i === S.rounds.length - 1, tier = pts >= 60 ? 2 : pts > 0 ? 1 : 0; S.scores.push(pts);
    if (S.kind === 'day') { mem.days[S.day] = { scores: [...S.scores] }; mem.clock = null; save(); }
    $('.time')?.remove(); $('.top em')?.remove(); $('.note').remove();
    const out = document.createElement('div'); out.className = 'fb';
    out.innerHTML = `<div class="txt"><h3>${esc(title)}</h3>${more ? '' : `<p>${esc(why)}</p>`}${more}${r.fun ? `<p class="fact"><b>Fun fact</b> ${esc(r.fun)}</p>` : ''}${link(r.src)}</div><button class="go next">${last ? 'Get the verdict' : 'Next'}</button>`;
    $('.in').append(out); $('.sign').classList.add('done'); const pop = document.createElement('div'); pop.className = `pop t${tier}`; pop.innerHTML = `<b>+${pts}</b>`; pop.setAttribute('aria-hidden', 'true'); $('.sign').append(pop);
    anim(out, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease' }); anim(pop, [{ transform: 'scale(0) rotate(-30deg)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,1.7,.5,1)' });
    board(); stage.say(LINES[tier][lineAt[tier]++ % LINES[tier].length]); stage.play(pts === 100 ? 'tip' : tier === 2 ? 'good' : tier ? '' : ['zap', 'slop', 'bonk'][gagAt++ % 3]); stage.size();
    say(`${title} ${pts} points. ${why}`);
    const b = $('.next', out); b.onclick = () => { b.onclick = null; stage.hush(); last ? finish() : round(); };
    setTimeout(() => { if (!b.isConnected) return; b.focus({ preventScroll: true }); const box = $('.in'); if (box.scrollHeight > box.clientHeight + 4) box.scrollTo({ top: out.offsetTop - box.offsetTop - 12, behavior: HS.still() ? 'auto' : 'smooth' }); }, 60);
  }

  /* ---- the round types ---- */
  function choice(r) {
    const two = r.type === 'mcq', opts = two ? shuffle(r.opts, r.q) : r.opts, right = opts.indexOf(two ? r.opts[0] : r.a);
    R.body.innerHTML = `<div class="opts${two ? '' : ' three'}">${opts.map((o) => `<button class="opt">${esc(o)}</button>`).join('')}</div>`;
    const bs = $$('.opt', R.body), show = () => bs.forEach((b, k) => { b.disabled = true; b.classList.add(k === right ? 'yes' : 'dim'); });
    bs.forEach((b, k) => b.onclick = () => {
      if (!R.open) return;
      if (k === right) { show(); return lock(R.tries ? 40 : 100, R.tries ? 'Right, second go.' : 'Correct.', r.why); }
      b.classList.add('no'); b.disabled = true;
      if (!two || R.tries++) { show(); return lock(0, 'No.', r.why); }
      note('Not that one. One more go, for 40.');
    });
    R.late = () => { show(); lock(0, 'Out of time.', r.why); };
  }
  function cards(r) {
    const marks = []; let k = 0, busy = false;
    R.body.innerHTML = `<div class="deck"><div class="hold"></div><div class="opts"><button class="opt">Trick</button><button class="opt">Treat</button></div><div class="dots" aria-hidden="true">${'<i></i>'.repeat(5)}</div></div>`;
    $('.note').textContent = 'Trick if it’s wrong, treat if it’s right. 20 points each.';
    const hold = $('.hold', R.body), [no, yes] = $$('.opt', R.body);
    const deal = () => { const c = r.cards[k]; hold.innerHTML = `<div class="card"><p>${esc(c.q)}</p><h3>${esc(c.say)}</h3></div>`; const el = hold.firstChild; anim(el, [{ transform: 'translateY(24px) rotate(2deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380 }); drag(el); if (R.ready) stage.size(); };
    const end = (late) => { const n = marks.filter(Boolean).length, miss = r.cards.filter((c, i) => !marks[i]); $('.opts', R.body).remove(); hold.remove(); lock(n * 20, late ? `Out of time, ${n} of 5.` : `${n} out of 5.`, miss.length ? '' : 'Not fooled once.', miss.length ? `<ul>${miss.slice(0, 3).map((c) => `<li>${esc(c.q)} <b>${esc(c.why)}</b> ${link(c.src)}</li>`).join('')}</ul>` : ''); };
    const call = (trick) => {
      if (busy || !R.open) return; busy = true; const c = r.cards[k], ok = c.trick === trick, el = hold.firstChild; marks.push(ok); $$('.dots i', R.body)[k].className = ok ? 'y' : 'n';
      note((ok ? 'Right. ' : 'Wrong. ') + c.why, !ok); k++;
      const from = el.style.transform || 'none', x = trick ? -1 : 1, a = anim(el, [{ transform: from, opacity: 1 }, { transform: `translateX(${x * 110}%) rotate(${x * 16}deg)`, opacity: 0 }], { duration: 230, easing: 'ease-in', fill: 'forwards' });
      const go = () => { busy = false; if (!R || !R.open || !hold.isConnected) return; k < 5 ? deal() : end(); }; a ? setTimeout(go, 240) : go();
    };
    function drag(el) {
      let x0 = null, dx = 0;
      el.onpointerdown = (e) => { x0 = e.clientX; el.setPointerCapture(e.pointerId); };
      el.onpointermove = (e) => { if (x0 === null) return; dx = e.clientX - x0; el.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`; no.style.transform = dx < -80 ? 'scale(1.08)' : ''; yes.style.transform = dx > 80 ? 'scale(1.08)' : ''; };
      el.onpointerup = el.onpointercancel = (e) => { if (x0 === null) return; x0 = null; no.style.transform = yes.style.transform = ''; if (e.type === 'pointerup' && Math.abs(dx) > 80) return call(dx < 0); const from = el.style.transform; el.style.transform = ''; if (dx) anim(el, [{ transform: from }, { transform: 'none' }]); dx = 0; };
    }
    no.onclick = () => call(true); yes.onclick = () => call(false); R.late = () => end(true); deal();
  }
  function pin(r) {
    const map = new HS.Atlas($('.mapbox', R.body), (name) => { $('.row span', R.body).textContent = name ? 'Final answer? No names until you lock it in.' : 'That’s the sea. Bold.'; });
    HS.dev && (HS.dev.map = map);
    const done = (late) => {
      const off = map.reveal(r.c), pick = map.pick; $('.row', R.body).remove();
      if (off === null) return lock(0, 'Out of time.', r.why);
      lock(off === 0 ? 100 : Math.round(55 * Math.exp(-off / 1500)), off === 0 ? 'You found it.' : `That’s ${pick.name}. ${off.toLocaleString('en')} km off.`, r.why);
    };
    $('.row .go', R.body).onclick = () => { if (!R.open) return; map.pick ? done() : note('Tap a country first.'); }; R.late = () => done(true);
  }
  const askBox = (label) => `<div class="ask"><label>${label}<input type="text" id="answer" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"></label><button class="go" data-send>Answer</button></div>`;
  function wire(fn) {
    const inp = $('input', R.body), send = () => { if (!R.open) return; const v = inp.value; if (!v.trim()) return note('Type something first.'); fn(v, inp); };
    $('[data-send]', R.body).onclick = send; inp.onkeydown = (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); send(); } };
  }
  function short(r) {
    const set = R.set; R.body.innerHTML = `<div class="stack">${askBox(set ? 'Name one' : 'Your answer')}${set ? '' : '<button class="go line" data-hint>Hint (drops to 60)</button>'}</div>`;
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
    R.body.innerHTML = `<div class="stack"><div class="look grey"><svg viewBox="0 0 320 200" role="img" aria-label="A mystery object, zoomed in far too close" style="transform-origin:${a.at};transform:${pose()}">${a.svg}<g class="eyes"></g></svg></div><p class="bot" aria-live="polite"></p><div class="tools stack">${askBox('No. It’s')}<button class="go line" data-zoom></button></div></div>`;
    const look = $('.look', R.body), pic = $('.look > svg', R.body), zb = $('[data-zoom]', R.body), bub = $('.bot', R.body);
    const talk = () => { bub.innerHTML = `<b>The detective is ${SURE[z]}</b> it’s ${esc(r.guess[z] || r.guess[r.guess.length - 1])}`; zb.textContent = `Zoom out (drops to ${ZOOM[z + 1]?.[1]})`; zb.hidden = z >= 4; };
    const wider = () => { z++; if (z > 0) look.classList.remove('grey'); pic.style.transform = pose(); talk(); }; talk();
    const end = (p, t) => { // the object wakes up
      look.classList.remove('grey'); pic.style.transform = 'none'; $('.tools', R.body).remove(); $('.bot', R.body).remove(); const [x, y, k] = a.eyes;
      $('.eyes', pic).innerHTML = `<g transform="translate(${x} ${y}) scale(${k})"><g><circle cx="-11" cy="1" r="9" fill="#fff" stroke="#15262e" stroke-width="1.5"/><circle cx="12" cy="-1" r="12" fill="#fff" stroke="#15262e" stroke-width="1.5"/><circle cx="-9" cy="3" r="4" fill="#15262e"/><circle cx="14" cy="2" r="5" fill="#15262e"/></g></g>`;
      anim($('.eyes g g', pic), [{ transform: 'scale(0)' }, { transform: 'scale(0)', offset: 0.45 }, { transform: 'none' }], { duration: 1200 });
      lock(p, t, r.why);
    };
    zb.onclick = () => { if (z < 4) { wider(); note('', false); $('input', R.body).focus({ preventScroll: true }); } };
    wire((v, inp) => { if (match(v, r.ok.map((k) => [k, 'ok']))) return end(ZOOM[z][1], 'Correct.'); if (z >= 4) return end(0, 'No.'); wider(); inp.select(); note(`Not that. Zooming out, now worth ${ZOOM[z][1]}.`); });
    R.late = () => end(0, 'Out of time.');
  }
  function letter(r) {
    R.body.innerHTML = `<div class="keys">${[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((c) => `<button>${c}</button>`).join('')}</div>`;
    const me = R, bs = $$('.keys button', R.body), show = () => bs.forEach((b) => { b.disabled = true; b.classList.add(b.textContent === r.a ? 'yes' : 'no'); });
    const hit = (b) => { if (!me.open || b.disabled) return; if (b.textContent === r.a) { show(); return lock(me.tries ? 50 : 100, me.tries ? 'Right, second go.' : 'Correct.', r.why); } b.disabled = true; b.classList.add('no'); if (me.tries++) { show(); return lock(0, 'No.', r.why); } note('Not that one. One more go, for 50.'); };
    bs.forEach((b) => b.onclick = () => hit(b));
    me.key = (e) => { if (e.ctrlKey || e.metaKey || e.altKey) return; const b = bs.find((x) => x.textContent === e.key.toUpperCase()); if (b) { e.preventDefault(); hit(b); } };
    me.late = () => { show(); lock(0, 'Out of time.', r.why); };
  }
  addEventListener('keydown', (e) => { if (R && R.open && R.ready && R.key && S && !document.getElementById('quitbox').open) R.key(e); });

  /* ---- result ---- */
  function finish() {
    const pts = sum(S.scores), pct = share100(S.scores); if (S.kind === 'past') { mem.past[S.day] = Math.max(mem.past[S.day] ?? 0, pct); save(); } result(S);
  }
  function result(s, jump) {
    const n = s.scores.length, tot = sum(s.scores), pct = share100(s.scores), rank = RANKS[Math.min(4, Math.floor(pct / 20))], daily = s.kind === 'day', st = streak(), rec = record(); S = s; R = null; clearInterval(clock); board(jump); hud.hidden = true;
    const share = `HUMAN SLOP ${s.title.toLowerCase()}\n${rank[0]}\n${tot.toLocaleString('en')} of ${(n * 100).toLocaleString('en')} points\n${pct}% AI, ${100 - pct}% human\n${s.scores.map((p) => p >= 60 ? '🟩' : p ? '🟨' : '🟥').join('')}${/^https?:/.test(location.protocol) && !local && !/claude/.test(location.hostname) ? '\n' + location.origin + location.pathname : ''}`;
    const v = sign(`<div class="tab">${esc(s.title)}</div><div class="in"><h1 tabindex="-1">${rank[0]}</h1><p>${rank[1]}</p>
      <div class="tally"><b class="big"><span id="tot">0</span><small> of ${(n * 100).toLocaleString('en')} points</small></b><div class="meter" role="img" aria-label="${pct}% AI, ${100 - pct}% human"><i style="width:${pct}%"></i></div><div class="ends"><span>${pct}% AI</span><span>${100 - pct}% human</span></div></div>
      <ol class="list">${s.rounds.map((r, i) => `<li class="${s.scores[i] >= 60 ? 'hi' : s.scores[i] ? 'mid' : 'lo'}"><span>${esc(s.kind === 'mode' ? `Day ${s.from[i]}` : NAMES[r.type])}</span><b>${s.scores[i]}</b></li>`).join('')}</ol>
      <div class="row"><button class="go" id="copy">Copy result</button><button class="go line" id="old">Leftovers</button><button class="go line" id="home">Home</button></div>
      ${daily && rec ? `<dl class="rec"><div><dt>Days in a row</dt><dd>${st}</dd></div><div><dt>Days played</dt><dd>${rec.n}</dd></div><div><dt>Best</dt><dd>${rec.best}</dd></div><div><dt>Average</dt><dd>${rec.avg}</dd></div></dl>` : ''}
      <small>${daily ? `New questions in <span id="cd">${until()}</span>, at 10am Singapore time` : 'Leftovers don’t change your daily score.'}</small></div>`, 'verdict', 'data-free="1"');
    app = v; const end = () => { if (app !== v) return; count($('#tot'), tot, 0, 1100); anim($('.meter i'), [{ width: 0 }, { width: pct + '%' }], { duration: 1100 }); stage.sus((100 - pct) / 100, jump); stage.say(pct >= 40 ? 'My apologies. Wrong robot.' : 'Case closed.'); stage.play(pct >= 40 ? 'tip' : 'cage'); stage.size(); $('h1').focus({ preventScroll: true }); };
    if (jump) { stage.cut(11, v); end(); } else stage.go(11, v, end);
    $('#old').onclick = leftovers; $('#home').onclick = home;
    $('#copy').onclick = (e) => { const b = e.currentTarget, ok = () => { b.textContent = 'Copied'; }, no = () => { if (!$('.copy')) { b.parentNode.insertAdjacentHTML('afterend', '<textarea class="copy" readonly aria-label="Your result, ready to copy"></textarea>'); const t = $('.copy'); t.value = share; t.select(); stage.size(); } }; try { navigator.clipboard.writeText(share).then(ok, no); } catch (x) { no(); } };
    say(`${rank[0]}. ${tot} points. ${pct}% AI, ${100 - pct}% human.`);
    if (daily) clock = setInterval(() => { const c = $('#cd'); if (c) c.textContent = until(); }, 1000);
  }

  /* ---- leftovers: every past day, by day or by game ---- */
  let tab = 'day';
  function leftovers() {
    S = R = null; clearInterval(clock); board(true); const last = Math.min(today() - 1, DAYS), ds = Array.from({ length: Math.max(0, last) }, (_, i) => last - i), types = Object.keys(NAMES);
    const best = (d) => { const t = isDone(d) ? share100(mine(d).scores) : -1, x = Math.max(t, mem.past[d] ?? -1); return x < 0 ? null : x * 10; };
    const items = tab === 'day' ? ds.map((d) => ({ name: `Day ${d}`, sub: dateOf(d), best: best(d), go: () => play({ kind: 'past', day: d, title: `Day ${d}`, rounds: roundsFor(d), scores: [], timed: !mem.calm }) }))
      : types.map((t) => { const rs = [], from = []; ds.forEach((d) => roundsFor(d).forEach((r) => { if (r.type === t) { rs.push(r); from.push(d); } })); return { name: NAMES[t], sub: `${rs.length} to play`, best: null, go: () => play({ kind: 'mode', title: NAMES[t], rounds: rs, from, scores: [], timed: !mem.calm }) }; });
    const v = sign(`<div class="in"><div class="headrow"><h2 tabindex="-1">Leftovers</h2><button class="go line" id="home">Home</button></div><p>Every old question, still technically safe to eat.</p>${ds.length ? `<div class="tabs"><div><button aria-pressed="${tab === 'day'}" data-t="day">By day</button><button aria-pressed="${tab === 'game'}" data-t="game">By game</button></div><label><input type="checkbox" id="calm"${mem.calm ? ' checked' : ''}>No timer</label></div><div class="grid">${items.map((x) => `<button class="item"><b>${x.name}</b><span>${x.sub}</span>${x.best === null ? '' : `<em>Best ${x.best}</em>`}</button>`).join('')}</div>` : '<p>Nothing here yet. Come back tomorrow.</p>'}</div>`, 'left', 'data-free="1"');
    stage.cut(0, v); app = v; stage.sus(.5, true); $('#home').onclick = home; if (!ds.length) return;
    $('#calm').onchange = (e) => { mem.calm = e.target.checked; save(); }; $$('[data-t]').forEach((b) => b.onclick = () => { tab = b.dataset.t; leftovers(); }); $$('.item').forEach((el, i) => el.onclick = items[i].go);
  }

  /* ---- leaving ---- */
  const box = document.getElementById('quitbox'), park = () => { if (S && S.kind === 'day' && R && R.open && R.left) { mem.clock = { day: S.day, i: R.i, left: R.left }; save(); } };
  const out = () => { const past = S && S.kind !== 'day'; park(); if (box.open) box.close(); S = R = null; past ? leftovers() : home(); };
  function ask() {
    if (!S || !R) return home(); const daily = S.kind === 'day', n = S.scores.length;
    box.innerHTML = `<h2>Leaving already?</h2><p>${daily ? `Question ${Math.min(n + 1, 10)} will be waiting, and so will its timer. Your ${sum(S.scores)} points are saved.` : 'Leftovers don’t keep twice. You’d start this one again.'}</p><div class="row"><button class="go" id="stay">Stay</button><button class="go line" id="go2">Quit</button></div>`;
    box.showModal();
    $('#stay', box).onclick = () => box.close(); $('#go2', box).onclick = out;
  }
  box.onclick = (e) => { if (e.target === box) box.close(); };
  exit.onclick = ask;
  addEventListener('popstate', () => { if (S && R) out(); else home(); }); // the phone's back button
  addEventListener('pagehide', park);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && S && R && !box.open) { e.preventDefault(); ask(); } });
  HS.dev = local && { play, result, home, leftovers, roundsFor, DAYS, get R() { return R; }, get S() { return S; } };
  stage.start(); home();
})(window.HS);
