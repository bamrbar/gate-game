// Gate Quest: screens, answers, celebrations, scores and saving. Questions come from questions.js, pictures from art.js.
(() => {
  // ---- Easy to change ----
  const PASS = 16;      // right answers out of 20 needed to open the next gate
  const MINUTES = 15;   // time for a level in test-day mode
  // ------------------------
  const { makeLevel, svg, tell, mix, rng } = GateQ, { who, jigsaw, gate } = GateArt;
  const $ = id => document.getElementById(id), KEY = 'gate-quest', calm = matchMedia('(prefers-reduced-motion: reduce)');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  let save = { v: 1, best: {}, mute: false, run: null };
  try { const d = JSON.parse(localStorage.getItem(KEY)); if (d?.v === 1) save = { ...save, ...d }; } catch { /* play without saving */ }
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* same */ } };
  const passed = i => (save.best[i] || 0) >= PASS, open = i => i === 0 || passed(i - 1) || passed(i);

  /* ---------- sound ---------- */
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
  const tune = (l, gap, len) => l.forEach((f, i) => note(f, i * gap, len));
  const sfx = { tap: () => note(587, 0, 0.09), yes: n => tune([523, 659, 784, 1047].map(f => f * (1 + Math.min(n, 6) * 0.03)), 0.08, 0.3), no: () => { note(247, 0, 0.22, 'sine', 0.2); note(208, 0.15, 0.32, 'sine', 0.2); }, open: () => tune([392, 523, 659, 784, 659, 784, 1047, 1319], 0.13, 0.6) };

  const party = n => {
    if (calm.matches) return;
    const c = ['#ffd23f', '#ff6b4a', '#4fc98a', '#5bc0de', '#ab8df0', '#ff7fa5'];
    $('party').innerHTML = Array.from({ length: n }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${c[i % 6]};--r:${Math.random() * 900 - 450}deg;--x:${Math.random() * 200 - 100}px;animation-delay:${Math.random() * 0.5}s;animation-duration:${1.5 + Math.random() * 1.5}s"></i>`).join('');
    clearTimeout(party.t); party.t = setTimeout(() => { $('party').innerHTML = ''; }, 3800);
  };

  /* ---------- cards on top of the page ---------- */
  const card = (html, buttons) => {
    $('cardIn').innerHTML = html + `<div class="row">${buttons.map((b, i) => `<button id="cb${i}" class="${b[2] || (i ? '' : 'big')}">${b[0]}</button>`).join('')}</div>`;
    buttons.forEach((b, i) => { $('cb' + i).onclick = () => { sfx.tap(); closeCard(); b[1](); }; });
    $('card').hidden = false; document.querySelector('main').inert = true; $('cb0').focus({ preventScroll: true }); $('card').scrollTop = 0;
  };
  const closeCard = () => { $('card').hidden = true; document.querySelector('main').inert = false; };
  const show = id => { document.querySelectorAll('main > section').forEach(s => { s.hidden = s.id !== id; }); document.body.dataset.screen = id; scrollTo(0, 0); };

  /* ---------- map ---------- */
  const home = () => {
    stopClock(); show('home'); document.body.style.removeProperty('--c');
    $('gates').innerHTML = who.map((w, i) => {
      const st = passed(i) ? 'done' : open(i) ? 'now' : 'shut', b = save.best[i];
      return `<li><button data-i="${i}" ${open(i) ? '' : 'disabled'} class="${st}">${gate(i, st)}<strong>${i + 1}. ${w.gate}</strong><span>${b == null ? (st === 'shut' ? 'Locked' : 'Ready to play') : `Best score ${b * 5} of 100`}</span></button></li>`;
    }).join('');
    $('gates').querySelectorAll('button').forEach(b => { b.onclick = () => { sfx.tap(); intro(+b.dataset.i); }; });
    const r = save.run, on = r && r.a.length < 20; $('resume').hidden = !on; if (on) $('resume').textContent = `Keep going: ${who[r.l].gate}, question ${r.a.length + 1}`;
  };
  const intro = l => card(`<div class="meet door">${gate(l, passed(l) ? 'done' : 'now')}<div><h2>${who[l].gate}</h2><p>${passed(l) ? who[l].name : 'A secret guardian'} is hiding behind a 20-piece puzzle. Every right answer finds one piece.</p><p><b>Find ${PASS} of 20 to open the gate.</b></p></div></div>`,
    [['Practice<small>Help after every question</small>', () => begin(l, false), 'big'], [`Test day<small>${MINUTES} minutes, answers at the end</small>`, () => begin(l, true), 'alt'], ['Back', () => {}]]);

  /* ---------- a level ---------- */
  let Q, run, locked, streak, order, clock;
  const right = i => run.a[i] === Q[i].answer;
  const begin = (l, test) => { save.run = { l, seed: Math.floor(Math.random() * 1e6), a: [], test, left: MINUTES * 60 }; store(); play(); };
  const play = () => {
    run = save.run; Q = makeLevel(run.l, run.seed); order = mix(rng(run.seed + 5), Array.from({ length: 20 }, (_, i) => i)); streak = 0;
    show('play'); document.body.style.setProperty('--c', who[run.l].cover); $('pic').innerHTML = jigsaw(run.l); $('level').textContent = who[run.l].gate;
    if (!run.test) run.a.forEach((_, i) => { if (right(i)) uncover(i, true); });
    $('time').hidden = !run.test; if (run.test) startClock();
    ask();
  };
  const uncover = (i, now) => { const c = $('pic').querySelector(`[data-k="${order[i]}"]`); if (c) { c.parentNode.append(c); c.classList.add(now ? 'gone' : 'off'); } };

  const stopClock = () => clearInterval(clock);
  const startClock = () => {
    stopClock(); let end = Date.now() + run.left * 1000;
    const tick = () => {
      if (!$('card').hidden) end = Date.now() + run.left * 1000; // paused while a card is open
      run.left = Math.max(0, Math.round((end - Date.now()) / 1000)); $('time').textContent = `${Math.floor(run.left / 60)}:${String(run.left % 60).padStart(2, '0')}`; $('time').classList.toggle('low', run.left < 60);
      if (run.left % 5 === 0) store(); if (!run.left) { stopClock(); while (run.a.length < 20) run.a.push(-1); finish(true); }
    };
    tick(); clock = setInterval(tick, 500);
  };

  const KIND = { verbal: ['Word pairs', 'Which word goes with the third one in the same way?'], number: ['Number pairs', 'Find the rule. It is the same in every pair.'], figure: ['Picture puzzle', 'Which picture belongs in the empty box?'] };
  const arrow = '<svg class="to" viewBox="0 0 40 24" aria-label="goes with"><path d="M3 12H34M24 3L35 12L24 21" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>', blank = '<b class="q">?</b>';
  const pairBox = (a, b) => `<div class="pair"><b>${esc(a)}</b>${arrow}${b == null ? blank : `<b>${esc(b)}</b>`}</div>`;
  const stem = (q, fill) => {
    const f = fill == null ? null : q.choices[fill];
    if (q.kind === 'verbal') return `<div class="pairs">${pairBox(q.ask.a, q.ask.b)}${pairBox(q.ask.c, f)}</div>`;
    if (q.kind === 'number') return `<div class="pairs three">${q.ask.p.map(p => pairBox(...p)).join('')}${pairBox(q.ask.x, f)}</div>`;
    return `<div class="matrix w${q.ask.w}">${q.ask.cells.map(c => `<i role="img" aria-label="${tell(c)}">${svg(c)}</i>`).join('')}<i class="hole">${f ? svg(f) : blank}</i></div>`;
  };
  const showOpt = (q, i) => (q.kind === 'figure' ? svg(q.choices[i]) : esc(q.choices[i]));

  const found = () => {
    const k = run.a.filter((_, i) => right(i)).length;
    $('found').textContent = run.test ? 'Test day: pieces appear at the end' : k >= PASS ? `${k} pieces found. The gate will open!` : `${k} of ${PASS} pieces needed to open the gate`;
  };
  const ask = () => {
    const n = run.a.length, q = Q[n]; locked = false; $('quiz').classList.remove('done'); if (n) scrollTo(0, 0);
    $('count').textContent = `Question ${n + 1} of 20`; $('bar').innerHTML = Q.map((_, i) => `<i class="${i < n ? (run.test ? 'done' : right(i) ? 'yes' : 'no') : i === n ? 'now' : ''}"></i>`).join('');
    found();
    $('kind').textContent = KIND[q.kind][0]; $('ask').textContent = KIND[q.kind][1]; $('stem').innerHTML = stem(q); $('help').hidden = true;
    $('opts').className = q.kind; $('opts').innerHTML = q.choices.map((c, i) => `<button data-o="${i}"${q.kind === 'figure' ? ` aria-label="${'ABCDE'[i]}: ${tell(c)}"` : ''}><em>${'ABCDE'[i]}</em>${showOpt(q, i)}</button>`).join('');
    $('opts').querySelectorAll('button').forEach(b => { b.onclick = () => answer(+b.dataset.o); });
    $('quiz').classList.remove('in'); void $('quiz').offsetWidth; $('quiz').classList.add('in'); $('quiz').scrollTop = 0;
  };
  const cheers = ['Yes!', 'You got it!', 'Super thinking!', 'Nice!', 'Exactly right!', 'Clever!', 'Wow!'];
  const answer = o => {
    if (locked || !$('card').hidden) return; locked = true;
    const n = run.a.length, q = Q[n], ok = o === q.answer; run.a.push(o); store();
    if (run.test) { sfx.tap(); $('opts').children[o].classList.add('picked'); setTimeout(() => (run.a.length < 20 ? ask() : finish()), calm.matches ? 0 : 260); return; }
    streak = ok ? streak + 1 : 0;
    [...$('opts').children].forEach((b, i) => { b.disabled = true; b.classList.add(i === q.answer ? 'yes' : i === o ? 'no' : 'dim'); });
    $('stem').innerHTML = stem(q, q.answer); $('bar').children[n].className = ok ? 'yes' : 'no';
    const last = n === 19, lines = `<ol>${q.rule.map(t => `<li>${esc(t)}</li>`).join('')}</ol>`;
    if (ok) {
      sfx.yes(streak); party(streak >= 3 ? 80 : 45); uncover(n); $('pic').classList.remove('jump'); void $('pic').offsetWidth; $('pic').classList.add('jump');
      const shout = $('shout'); shout.textContent = streak >= 3 ? `${streak} in a row!` : cheers[n % cheers.length]; shout.classList.remove('go'); void shout.offsetWidth; shout.classList.add('go');
      found();
    } else { sfx.no(); $('party').innerHTML = ''; }
    $('quiz').classList.add('done');
    $('help').className = ok ? 'good' : 'oops'; $('help').hidden = false;
    $('help').innerHTML = (ok ? `<h3>${streak >= 3 ? `${streak} in a row! You found another piece.` : 'Right! You found a piece.'}</h3>${lines}` : `<h3>Not this time. Here is why.</h3><p>${esc(q.why[o])}</p><h4>How to solve it</h4>${lines}<p class="ans">The answer is <b>${'ABCDE'[q.answer]}</b>.</p>`) + `<button id="next" class="big">${last ? 'See your score' : ok ? 'Next question' : 'I get it, next'}</button>`;
    $('next').onclick = () => { sfx.tap(); last ? finish() : ask(); }; $('next').focus({ preventScroll: true });
    setTimeout(() => $('help').scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' }), 60);
  };

  /* ---------- score at the end of a level ---------- */
  const finish = late => {
    stopClock(); const l = run.l, got = Q.filter((_, i) => right(i)).length, pass = got >= PASS, was = passed(l);
    save.best[l] = Math.max(save.best[l] || 0, got); save.run = null; store();
    Q.forEach((_, i) => { if (pass || right(i)) uncover(i, !run.test && right(i)); });
    pass ? (sfx.open(), party(150)) : sfx.tap();
    const stars = got >= 19 ? 3 : got >= 17 ? 2 : pass ? 1 : 0, part = k => { const x = Q.map((q, i) => [q, i]).filter(([q]) => q.kind === k); return [x.filter(([, i]) => right(i)).length, x.length]; };
    const parts = Object.keys(KIND).map(k => [k, ...part(k)]), weak = [...parts].sort((a, b) => a[1] / a[2] - b[1] / b[2])[0], miss = Q.map((_, i) => i).filter(i => !right(i));
    const tip = { verbal: 'Say a sentence that links the first two words, then try each choice in it.', number: 'Test your rule on both pairs before you pick.', figure: 'Check one thing at a time: shape, filling, size, turn and number.' }[weak[0]];
    const allDone = who.every((_, i) => passed(i));
    card(`<div class="meet">${pass ? `<svg viewBox="60 0 380 400" class="cheer" aria-hidden="true">${GateArt.scene(l)}</svg>` : gate(l, 'now')}<div><h2>${pass ? (allDone && l === 7 && !was ? 'Every gate is open!' : 'The gate is open!') : 'So close to opening it!'}</h2>
      <p class="total"><strong>${got * 5}</strong> out of 100</p><div class="stars" role="img" aria-label="${stars} of 3 stars">${[1, 2, 3].map(k => `<svg viewBox="-34 -34 68 68" class="${k <= stars ? 'on' : ''}" style="animation-delay:${k * 0.2}s"><path d="M0 -30L9 -10L30 -8L14 7L19 28L0 17L-19 28L-14 7L-30 -8L-9 -10Z"/></svg>`).join('')}</div></div></div>
      <p class="mid">${late ? 'Time is up. ' : ''}${got} of 20 right. ${pass ? `${who[l].name} is cheering for you!` : `You need ${PASS}, so ${PASS - got} more. The next try has new questions.`}</p>
      <ul class="bars">${parts.map(([k, a, b]) => `<li><span>${KIND[k][0]}</span><i><b style="width:${a / b * 100}%"></b></i><em>${a} of ${b}</em></li>`).join('')}</ul>
      ${miss.length ? `<p class="tip"><b>Tip for ${KIND[weak[0]][0].toLowerCase()}:</b> ${tip}</p><details><summary>Look at the ${miss.length === 1 ? 'one' : miss.length} you missed</summary><ul class="miss">${miss.map(i => { const q = Q[i], a = run.a[i]; return `<li>${stem(q, q.answer)}<p>${a < 0 ? 'You did not get to this one.' : `You picked <span class="mini">${showOpt(q, a)}</span>. ${esc(q.why[a])}`}</p><p>${q.rule.map(esc).join(' ')}</p></li>`; }).join('')}</ul></details>` : '<p class="tip"><b>A perfect score!</b> Not one mistake.</p>'}`,
      pass && l < 7 ? [['Next gate', () => { home(); intro(l + 1); }], ['Play again', () => { home(); intro(l); }], ['All gates', home]] : [[pass ? 'Play again' : 'Try again', () => { home(); intro(l); }], ['All gates', home]]);
  };

  /* ---------- buttons and keys ---------- */
  const mute = () => document.querySelectorAll('.mute').forEach(b => { b.textContent = save.mute ? 'Sound off' : 'Sound on'; });
  document.querySelectorAll('.mute').forEach(b => { b.onclick = () => { save.mute = !save.mute; store(); mute(); sfx.tap(); }; });
  $('back').onclick = () => { sfx.tap(); if (run.a.length >= 20) return finish(); store(); home(); };
  $('resume').onclick = () => { sfx.tap(); play(); };
  $('adults').onclick = () => card(`<h2>For grown-ups</h2><p>This game is for children getting ready for a gifted (GATE) screening like the CogAT Screening Assessment, Form 8. That test looks at verbal, quantitative and non-verbal reasoning. Schools choose their own tests, so check with yours.</p><p>This game practices one question style for each: word pairs, number pairs and picture puzzles. All questions are original. It is not made or approved by the test publisher or any school, and a score here does not predict a test score.</p><p>Each level has 20 questions and opens the next one at ${PASS} right. A happy, rested child does best, so a few minutes at a time is plenty.</p>`, [['Close', () => {}]]);
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || $('play').hidden || !$('card').hidden || locked) return;
    const k = 'abcde'.indexOf(e.key.toLowerCase()), n = k >= 0 ? k : '12345'.indexOf(e.key); if (n >= 0 && e.key.length === 1) answer(n);
  });
  $('hero').innerHTML = [6, 0, 1].map(i => `<svg viewBox="40 0 420 400" aria-hidden="true">${who[i].draw}</svg>`).join('');
  mute(); home();
})();
