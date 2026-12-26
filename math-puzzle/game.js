// The Dreaming Grove: screens, dragging, sound, hints, scores and saving. Puzzle rules live in levels.js.
(() => {
  const { M, levels, chapters, solve, score } = Grove;
  const $ = id => document.getElementById(id), body = document.body, KEY = 'dreaming-grove';
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- saving ---------- */
  const fresh = () => ({ v: 1, best: {}, seen: {}, mute: false });
  let save = fresh();
  try { const d = JSON.parse(localStorage.getItem(KEY)); if (d?.v === 1) save = { ...save, ...d }; } catch { /* no storage: play without saving */ }
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* same */ } };
  const done = i => save.best[i] != null, open = i => i === 0 || done(i - 1) || done(i);
  const chLevels = c => levels.map((l, i) => i).filter(i => levels[i].ch === c);
  const chScore = c => chLevels(c).reduce((a, i) => a + (save.best[i] || 0), 0);
  const chDone = c => chLevels(c).every(done);

  /* ---------- sound: small synth notes, no files ---------- */
  let ac;
  const note = (f, at = 0, len = 0.25, type = 'triangle', vol = 0.16) => {
    if (save.mute) return;
    try {
      ac ??= new AudioContext(); if (ac.state === 'suspended') ac.resume();
      const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.001, t + len);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + 0.05);
    } catch { /* sound is optional */ }
  };
  const sfx = {
    pick: () => note(440, 0, 0.1), drop: () => { note(330, 0, 0.12); note(494, 0.06, 0.16); }, tap: () => note(587, 0, 0.09),
    bad: () => { note(233, 0, 0.22, 'sine', 0.2); note(196, 0.14, 0.32, 'sine', 0.2); },
    win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => note(f, i * 0.11, 0.5)),
    chapter: () => [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => note(f, i * 0.14, 0.6)) };

  /* ---------- text helpers ---------- */
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rich = s => esc(s).replace(/(^|[^\d,.])(\d+)\/(\d+)(?![\d/])/g, '$1<span class="fr"><i>$2</i><b>/</b><i>$3</i></span>');
  const say = (t, mood = '') => { $('say').innerHTML = rich(t); $('mossBox').dataset.mood = mood; const m = $('mossBox'); m.classList.remove('talk'); void m.offsetWidth; m.classList.add('talk'); };

  const show = name => { body.dataset.screen = name; $('sheet').hidden = true; document.querySelectorAll('main > section').forEach(s => { s.hidden = s.id !== name; }); };
  const setWorld = i => { if ($('world').dataset.i !== String(i)) { $('world').innerHTML = Art.world(i); $('world').dataset.i = i; } };

  /* ---------- celebration ---------- */
  const party = n => {
    if (calm.matches) return;
    const c = ['#ffd45e', '#ff7aa8', '#6fc6ff', '#5cbf6b', '#a98bff', '#ff9a3d'];
    $('party').innerHTML = Array.from({ length: n }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${c[i % 6]};--r:${Math.random() * 900 - 450}deg;--x:${Math.random() * 200 - 100}px;animation-delay:${Math.random() * 0.7}s;animation-duration:${1.8 + Math.random() * 1.6}s;border-radius:${i % 3 ? '3px' : '60% 0'}"></i>`).join('');
    setTimeout(() => { $('party').innerHTML = ''; }, 4500);
  };

  /* ---------- sheet: the card for answers, stories and scores ---------- */
  let sheetFocus;
  const sheet = (kind, html, buttons) => {
    const el = $('sheet'); el.dataset.kind = kind;
    $('sheetIn').innerHTML = html + `<div class="row">${buttons.map((b, i) => `<button id="sb${i}" class="${i ? 'quiet' : 'big'}">${esc(b[0])}</button>`).join('')}</div>`;
    buttons.forEach((b, i) => { $('sb' + i).onclick = () => { sfx.tap(); el.hidden = true; $('play').inert = false; b[1](); }; });
    sheetFocus = document.activeElement; el.hidden = false; $('play').inert = true; $('sb0').focus({ preventScroll: true });
  };
  const story = (lines, then, ch) => {
    let i = 0;
    const next = () => (i < lines.length ? sheet('story', `<div class="cast">${Art.juni}${Art.moss}</div><p class="line">${rich(lines[i++])}</p>`, [[i < lines.length ? 'Next' : 'Let’s go', next]]) : then());
    if (ch != null) setWorld(ch);
    next();
  };

  /* ---------- playing one puzzle ---------- */
  let L, li, st, hist, wrong, hints, over, view, sel = null, els = new Map();
  const svgNS = 'http://www.w3.org/2000/svg';
  const make = html => { const g = document.createElementNS(svgNS, 'g'); g.innerHTML = html; return g; };
  // Update the old drawing in place so CSS transitions can animate the change.
  const morph = (o, n) => {
    if (o.nodeName !== n.nodeName || o.childNodes.length !== n.childNodes.length) { o.replaceWith(n); return; }
    if (o.nodeType === 3) { if (o.data !== n.data) o.data = n.data; return; }
    for (const a of [...n.attributes]) if (o.getAttribute(a.name) !== a.value) o.setAttribute(a.name, a.value);
    for (const a of [...o.attributes]) if (!n.hasAttribute(a.name)) o.removeAttribute(a.name);
    const nk = [...n.childNodes]; [...o.childNodes].forEach((c, i) => morph(c, nk[i]));
  };

  const draw = () => {
    view = M[L.m].view(st);
    const nb = make(view.board); if (!$('art').childNodes.length) $('art').append(...nb.childNodes); else { const o = $('art'); if (o.childNodes.length !== nb.childNodes.length) o.replaceChildren(...nb.childNodes); else { const k = [...nb.childNodes]; [...o.childNodes].forEach((c, i) => morph(c, k[i])); } }
    const live = new Set();
    for (const p of view.pieces) {
      live.add(p.id); let e = els.get(p.id);
      if (!e) {
        e = make('<g class="bob"></g>'); e.setAttribute('class', 'piece'); e.dataset.p = p.id; e.setAttribute('role', 'button');
        e.firstChild.style.animationDelay = `${-els.size * 0.7}s`; $('pieces').append(e); els.set(p.id, e);
      }
      if (e.svgText !== p.svg) { e.firstChild.innerHTML = p.svg; e.svgText = p.svg; }
      e.style.transform = `translate(${p.x}px,${p.y}px)`; e.setAttribute('aria-label', p.label); e.classList.toggle('fixed', !!p.fixed); e.setAttribute('tabindex', p.fixed ? -1 : 0);
    }
    for (const [id, e] of els) if (!live.has(id)) { els.delete(id); e.classList.add('gone'); setTimeout(() => e.remove(), 250); }
    const bs = view.buttons || [];
    if ($('btns').dataset.k !== bs.map(b => b.id).join()) {
      $('btns').dataset.k = bs.map(b => b.id).join();
      $('btns').innerHTML = bs.map(b => `<g class="btn" data-b="${b.id}" role="button" tabindex="0" aria-label="${esc(b.label)}" transform="translate(${b.x} ${b.y})"><rect x="${-b.w / 2}" y="${-b.h / 2}" width="${b.w}" height="${b.h}" fill="transparent"/><g class="face">${b.svg}</g></g>`).join('');
    }
    $('go').hidden = !view.go; $('go').textContent = view.go || ''; $('undo').disabled = !hist.length || over; $('again').disabled = !hist.length || over;
    marks();
  };
  const marks = () => {
    for (const [id, e] of els) e.classList.toggle('sel', id === sel);
    $('zones').innerHTML = sel ? view.zones.filter(z => z.id !== 'p:' + sel).map(z => `<${z.r ? `circle cx="${z.x}" cy="${z.y}" r="${z.r}"` : `rect x="${z.x - z.w / 2}" y="${z.y - z.h / 2}" width="${z.w}" height="${z.h}" rx="30"`} class="zone" data-z="${z.id}" role="button" tabindex="0" aria-label="${esc(z.label)}"/>`).join('') : '';
  };

  const act = a => {
    if (over) return;
    sel = null; const r = M[L.m].act(st, a);
    if (r.s) {
      hist.push(st); st = r.s; (a.p ? sfx.drop : sfx.tap)(); draw();
      if (M[L.m].solved(st)) win(); else if (r.note) say(r.note);
    } else {
      draw(); if (!r.bad) return;
      sfx.bad(); const b = $('bubble'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
      if (r.soft) { say(r.bad, 'oops'); return; }
      wrong++; hud(); say('Not yet, and that is okay. Let’s look at it together.', 'oops');
      sheet('wrong', `<div class="top">${Art.moss}<div><h2>Not quite yet</h2><p class="why">${rich(r.bad)}</p></div></div><div class="lesson"><h3>How it works</h3><ol>${M[L.m].lesson.map(t => `<li>${rich(t)}</li>`).join('')}</ol></div>`, [['Try again', () => { say(L.hints[Math.min(wrong - 1, 1)]); }]]);
    }
  };
  const hud = () => { $('pts').textContent = score(wrong, hints); };

  const start = i => {
    li = i; L = levels[i]; st = M[L.m].init(L.cfg); hist = []; wrong = 0; hints = 0; over = false; sel = null; els = new Map();
    ['art', 'pieces', 'btns', 'zones'].forEach(k => { $(k).replaceChildren(); }); delete $('btns').dataset.k;
    show('play'); body.classList.remove('won'); $('party').innerHTML = ''; setWorld(L.ch); $('tree').innerHTML = Art.tree(L.ch); $('play').inert = false;
    $('where').textContent = `${chapters[L.ch].name}, puzzle ${i % 4 + 1} of 4`; $('title').textContent = L.title; $('goal').innerHTML = rich(L.goal);
    $('hint').disabled = false; $('hint').textContent = 'Hint'; hud(); draw(); say(i ? 'Take your time. You can always undo.' : 'Drag things with your finger or mouse. Tapping works too!');
  };
  const enter = i => {
    const c = levels[i].ch, go = () => start(i), k = 'c' + c;
    if (save.seen[k]) return go();
    save.seen[k] = true; store(); show('play'); start(i); story(chapters[c].open, () => {}, c);
  };

  const praise = ['You did it!', 'Brilliant!', 'That was clever!', 'Wow, look at that!', 'You cracked it!'];
  const stars = p => (p >= 90 ? 3 : p >= 70 ? 2 : 1);
  const starRow = n => `<div class="stars" role="img" aria-label="${n} of 3 stars">${[1, 2, 3].map(k => `<svg viewBox="-34 -34 68 68" class="${k <= n ? 'on' : ''}" style="animation-delay:${k * 0.18}s"><path d="M0 -30L9 -10L30 -8L14 7L19 28L0 17L-19 28L-14 7L-30 -8L-9 -10Z"/></svg>`).join('')}</div>`;
  const win = () => {
    over = true; const p = score(wrong, hints), first = !chDone(L.ch); save.best[li] = Math.max(save.best[li] || 0, p); store();
    body.classList.add('won'); sfx.win(); party(70); draw(); say('Look! The colors are coming back!', 'happy');
    const last = li % 4 === 3;
    setTimeout(() => {
      if (!over) return;
      sheet('right', `<div class="top">${Art.juni}<div><h2>${praise[li % 5]}</h2>${starRow(stars(p))}<p class="pts">${p} points</p></div></div><div class="lesson"><h3>Why it works</h3><p>${rich(L.math)}</p></div>`,
        [last ? ['See your level score', () => finish(L.ch, first)] : ['Next puzzle', () => enter(li + 1)], ['Play it again', () => start(li)]]);
    }, calm.matches ? 300 : 1700);
  };
  const finish = c => {
    const t = chScore(c), pct = t / 4, n = stars(pct), end = c === 4;
    sfx.chapter(); party(130);
    const word = n === 3 ? 'Grove Master' : n === 2 ? 'Dream Helper' : 'Brave Explorer';
    const missed = chLevels(c).filter(i => save.best[i] < 90);
    sheet('score', `<h2>${esc(chapters[c].name)} is awake!</h2>${starRow(n)}<p class="total"><strong>${t}</strong> out of 400</p><p class="badge">${word}</p>
      <ul class="bars">${chLevels(c).map(i => `<li><span>${esc(levels[i].title)}</span><i><b style="width:${save.best[i]}%"></b></i><em>${save.best[i]}</em></li>`).join('')}</ul>
      <p>${missed.length ? `To score higher, play “${esc(levels[missed[0]].title)}” again.` : 'Almost no mistakes and no wasted hints. Amazing!'}</p>`,
      [[end ? 'The ending' : 'Next tree', () => story(chapters[c].close, () => (end ? ending() : enter((c + 1) * 4)), c)], ['Map', map]]);
  };
  const ending = () => {
    const t = [0, 1, 2, 3, 4].reduce((a, c) => a + chScore(c), 0); party(160); sfx.chapter();
    sheet('score', `<div class="cast">${Art.juni}${Art.moss}</div><h2>The whole Grove is awake</h2><p class="line">The rain falls, the bridge glows, the clock ticks, the ice sparkles and the stars are home. You did that, with math.</p><p class="total"><strong>${t.toLocaleString('en-US')}</strong> out of 2,000</p>`, [['Back to the map', map]]);
  };

  /* ---------- hints ---------- */
  $('hint').onclick = () => {
    if (over) return; hints++; hud(); sfx.tap();
    if (hints <= 2) { say(L.hints[hints - 1], 'happy'); if (hints === 2) $('hint').textContent = 'Show me a move'; return; }
    const r = solve(L.m, st);
    if (!r) { say('We are stuck from here. Tap Undo and try a different way.'); return; }
    act(r.path[0]); if (!over) say('I did one move for you. What comes next?', 'happy');
  };
  $('undo').onclick = () => { if (hist.length && !over) { st = hist.pop(); sel = null; sfx.tap(); draw(); } };
  $('again').onclick = () => { if (over) return; st = M[L.m].init(L.cfg); hist = []; sel = null; sfx.tap(); draw(); };
  $('go').onclick = () => act({ b: 'go' });

  /* ---------- dragging, tapping and keys ---------- */
  const board = $('board'); let drag;
  const at = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(board.getScreenCTM().inverse()); return [p.x, p.y]; };
  const inside = (z, x, y) => (z.r ? Math.hypot(x - z.x, y - z.y) <= z.r : Math.abs(x - z.x) <= z.w / 2 && Math.abs(y - z.y) <= z.h / 2);
  const hit = (x, y, id) => view.zones.find(z => z.id !== 'p:' + id && inside(z, x, y));
  const tap = t => {
    const b = t.closest?.('[data-b]'), z = t.closest?.('[data-z]'), p = t.closest?.('.piece');
    if (b) return act({ b: b.dataset.b });
    if (z && sel) return act({ p: sel, z: z.dataset.z });
    if (p && !p.classList.contains('fixed')) {
      const id = p.dataset.p;
      if (sel && sel !== id && view.zones.some(q => q.id === 'p:' + id)) return act({ p: sel, z: 'p:' + id });
      sel = sel === id ? null : id; sfx.pick(); marks(); if (sel) say('Now tap where it should go.');
    } else if (sel) { sel = null; marks(); }
  };
  board.addEventListener('pointerdown', e => {
    if (over || drag) return;
    const p = e.target.closest('.piece'); if (!p || p.classList.contains('fixed')) return;
    const [x, y] = at(e), v = view.pieces.find(q => q.id === p.dataset.p); drag = { p, id: v.id, x, y, dx: v.x - x, dy: v.y - y, moved: false, pid: e.pointerId };
    board.setPointerCapture(e.pointerId); e.preventDefault();
  });
  board.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.pid) return; const [x, y] = at(e);
    if (!drag.moved) { if (Math.hypot(x - drag.x, y - drag.y) < 14) return; drag.moved = true; sel = null; marks(); drag.p.classList.add('drag'); $('pieces').append(drag.p); sfx.pick(); }
    drag.p.style.transform = `translate(${x + drag.dx}px,${y + drag.dy}px)`;
    const z = hit(x, y, drag.id);
    if (drag.z !== z?.id) { drag.z = z?.id; $('hot').innerHTML = z ? `<${z.r ? `circle cx="${z.x}" cy="${z.y}" r="${z.r}"` : `rect x="${z.x - z.w / 2}" y="${z.y - z.h / 2}" width="${z.w}" height="${z.h}" rx="30"`}/>` : ''; }
  });
  let justDragged = 0;
  const drop = e => {
    if (!drag || e.pointerId !== drag.pid) return; const d = drag; drag = null; $('hot').innerHTML = ''; d.p.classList.remove('drag');
    if (!d.moved) { justDragged = performance.now(); if (e.type === 'pointerup') tap(document.elementsFromPoint(e.clientX, e.clientY).find(q => q.closest?.('#zones')) && sel ? document.elementsFromPoint(e.clientX, e.clientY).find(q => q.closest('#zones')) : d.p); return; }
    justDragged = performance.now(); const [x, y] = at(e), z = e.type === 'pointerup' && hit(x, y, d.id);
    if (z) act({ p: d.id, z: z.id }); else draw();
  };
  board.addEventListener('pointerup', drop); board.addEventListener('pointercancel', drop);
  board.addEventListener('click', e => { if (performance.now() - justDragged > 80 && !over) tap(e.target); });
  board.addEventListener('keydown', e => {
    if ((e.key !== 'Enter' && e.key !== ' ') || e.repeat || over) return;
    e.preventDefault(); const t = e.target; tap(t); if (sel) $('zones').firstElementChild?.focus(); else if (!t.isConnected) $('pieces').querySelector('.piece:not(.fixed)')?.focus();
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && sel) { sel = null; marks(); } });

  /* ---------- map and title ---------- */
  const map = () => {
    over = false; body.classList.remove('won'); show('map'); setWorld(0);
    const t = [0, 1, 2, 3, 4].reduce((a, c) => a + chScore(c), 0); $('sum').textContent = `${t.toLocaleString('en-US')} points`;
    $('list').innerHTML = chapters.map((c, k) => {
      const ok = open(k * 4), full = chDone(k);
      return `<li class="ch${full ? ' won' : ' grey'}${ok ? '' : ' shut'}"><div class="pic">${Art.world(k)}${Art.tree(k)}</div><div class="info"><h2>${c.name}</h2><p>${c.skill}</p><div class="dots">${chLevels(k).map(i => `<button data-l="${i}" ${open(i) ? '' : 'disabled'} class="${done(i) ? 'ok' : ''}" aria-label="${esc(levels[i].title)}${done(i) ? `, best ${save.best[i]} points` : open(i) ? '' : ', locked'}">${i % 4 + 1}</button>`).join('')}${chScore(k) ? `<span>${chScore(k)} / 400</span>` : ''}</div></div></li>`;
    }).join('');
    $('list').querySelectorAll('[data-l]').forEach(b => { b.onclick = () => { sfx.tap(); enter(+b.dataset.l); }; });
    $('list').querySelector('button:not(.ok):not(:disabled)')?.scrollIntoView({ block: 'center' });
  };
  const mute = () => { document.querySelectorAll('.mute').forEach(b => { b.textContent = save.mute ? 'Sound off' : 'Sound on'; b.setAttribute('aria-pressed', !save.mute); }); };
  document.querySelectorAll('.mute').forEach(b => { b.onclick = () => { save.mute = !save.mute; store(); mute(); sfx.tap(); }; });
  $('back').onclick = () => { sfx.tap(); map(); };
  $('begin').onclick = () => {
    sfx.win();
    if (save.seen.intro) return map();
    save.seen.intro = true; store();
    story(['Every night, five old trees dream the numbers that keep the world in color.', 'Last night their dreams got all tangled up. This morning everything was grey.', 'I’m Moss! I live in Juni’s hood. She can fix anything, and I am very good at pointing.', 'Untangle a dream, and that tree wakes up. Ready?'], () => enter(0), 0);
  };
  $('titleArt').innerHTML = `<div class="t1">${Art.tree(0)}</div><div class="t2">${Art.juni}</div><div class="t3">${Art.moss}</div>`; $('mossPic').innerHTML = Art.moss; $('juniPic').innerHTML = Art.juni;
  $('begin').textContent = Object.keys(save.best).length ? 'Keep playing' : 'Play'; setWorld(0); mute(); show('home');
})();
