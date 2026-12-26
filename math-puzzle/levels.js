// Puzzle rules for The Dreaming Grove. No page code in here, so test/levels.test.mjs can solve every puzzle.
// Each mechanic has: init(cfg) -> state, view(state) -> drawing + touch areas, act(state, action) -> {s} or {bad}, solved(state),
// and lesson: a worked example with different numbers, shown after a wrong answer.
// {bad, soft: true} means "you can't do that move", not a maths mistake, so it costs no points.
// An action is {p, z} (piece dropped on zone) or {b} (button tapped).
(() => {
  const INK = '#2b2350';
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const F = (n, d) => { const g = gcd(n, d) || 1; return { n: n / g, d: d / g }; };
  const add = (a, b) => F(a.n * b.d + b.n * a.d, a.d * b.d);
  const same = (a, b) => a.n * b.d === b.n * a.d;
  const copy = o => JSON.parse(JSON.stringify(o));
  const soft = bad => ({ bad, soft: true });
  const T = (x, y, s, size = 34, c = INK, more = '') =>
    `<text x="${x}" y="${y + size * 0.35}" font-size="${size}" fill="${c}" text-anchor="middle" ${more}>${s}</text>`;
  const frac = (f, x, y, size = 34, c = INK) => {
    const neg = f.n < 0, n = Math.abs(f.n), whole = Math.floor(n / f.d), r = n % f.d;
    const w = (neg ? size * 0.7 : 0) + (whole ? size * 0.65 * String(whole).length : 0);
    let out = '';
    if (!r) return T(x, y, (neg ? '−' : '') + whole, size, c);
    const cx = x + w / 2;
    if (neg) out += T(cx - size * 0.75, y, '−', size, c);
    if (whole) out += T(cx - size * 0.75, y, whole, size, c);
    const half = size * 0.36 * Math.max(String(r).length, String(f.d).length) + 4;
    return out + T(cx, y - size * 0.56, r, size * 0.92, c) + T(cx, y + size * 0.6, f.d, size * 0.92, c) +
      `<path d="M${cx - half} ${y}H${cx + half}" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`;
  };
  const fs = f => (f.d === 1 ? `${f.n}` : `${f.n}/${f.d}`);
  // "3/4 is 9/12 and 2/3 is 8/12": puts two fractions in the same size pieces so a child can compare them.
  const compare = (a, b) => {
    const d = a.d * b.d / gcd(a.d, b.d);
    const same = [a, b].filter(f => f.d !== d && f.d > 1).map(f => `${fs(f)} is the same as ${f.n * d / f.d}/${d}`);
    return same.length ? ` ${same.join(' and ').replace(/^./, c => c.toUpperCase())}.` : '';
  };

  // A minus / plus pair with its number in the middle.
  const stepper = (id, x, y, label, val, tint = '#ffd45e') => ({
    svg: T(x, y - 62, label, 27) + `<rect x="${x - 38}" y="${y - 36}" width="76" height="72" rx="20" fill="#fff"/>` + T(x, y, val, 46),
    btn: [['-', -84, '−'], ['+', 84, '+']].map(([k, dx, s]) => ({
      id: id + k, x: x + dx, y, w: 84, h: 88, label: `${label}: ${k === '+' ? 'more' : 'fewer'}`,
      svg: `<circle r="38" fill="${tint}" stroke="${INK}" stroke-width="5"/>` + T(0, -1, s, 52) })) });
  const step = (s, b, ranges) => {
    const k = b.slice(0, -1), d = b.endsWith('+') ? 1 : -1, [lo, hi] = ranges[k];
    if (s[k] + d < lo || s[k] + d > hi) return soft(d > 0 ? 'That is as big as it goes.' : 'That is as small as it goes.');
    const n = copy(s); n[k] += d; return { s: n };
  };

  const M = {};

  /* 1. Raindrops: drop one on another to add them, then feed the flower */
  const dropR = v => 46 + 22 * Math.min(1.6, Math.sqrt(Math.max(0.05, v)));
  M.drops = {
    lesson: ['You can only add fractions when the pieces are the same size.', 'Try 1/2 + 1/5. Cut both into tenths: 5/10 + 2/10.', 'Now count the tenths: 7/10.'],
    init: c => ({ d: c.drops.map((f, i) => ({ id: 'd' + i, n: f[0], d: f[1], x: c.at[i][0], y: c.at[i][1] })), f: c.flowers.map(f => ({ n: f[0], d: f[1], full: false })) }),
    view: s => {
      const fx = i => (s.f.length === 1 ? 400 : 215 + i * 370);
      return {
        board: s.f.map((f, i) => {
          const x = fx(i), c = f.full ? '#ff7aa8' : '#cfc8dc';
          return `<path d="M${x} 790V620" stroke="#4fa56b" stroke-width="14" stroke-linecap="round"/><path d="M${x} 740q50-46 82-8q-44 30-82 8M${x} 760q-50-46-82-8q44 30 82 8" fill="#4fa56b"/>` +
            `<g>${[0, 1, 2, 3, 4, 5, 6, 7].map(k => `<ellipse cx="${x}" cy="${510}" rx="42" ry="58" fill="${c}" stroke="${INK}" stroke-width="4" transform="rotate(${k * 45} ${x} 580)"/>`).join('')}</g>` +
            `<circle cx="${x}" cy="580" r="66" fill="${f.full ? '#ffe27a' : '#fff'}" stroke="${INK}" stroke-width="5"/>` + frac(f, x, 580, 42);
        }).join(''),
        pieces: s.d.map(p => {
          const r = p.n < 0 ? 58 : dropR(p.n / p.d);
          const body = p.n < 0
            ? [0, 1, 2, 3, 4, 5, 6, 7].map(k => `<path d="M-9 -60L0 -84L9 -60Z" fill="#ff9a3d" transform="rotate(${k * 45})"/>`).join('') + `<circle r="56" fill="#ffc53d" stroke="${INK}" stroke-width="5"/>`
            : `<path d="M0 ${-1.6 * r}C${0.5 * r} ${-0.8 * r} ${r} ${-0.4 * r} ${r} ${0.1 * r}A${r} ${r} 0 0 1 ${-r} ${0.1 * r}C${-r} ${-0.4 * r} ${-0.5 * r} ${-0.8 * r} 0 ${-1.6 * r}Z" fill="#6fc6ff" stroke="${INK}" stroke-width="5"/><ellipse cx="${-0.6 * r}" cy="${0.1 * r}" rx="${0.1 * r}" ry="${0.28 * r}" fill="#fff" opacity=".75"/>`;
          return { id: p.id, x: p.x, y: p.y, r: 74, svg: body + frac(p, 0, p.n < 0 ? 0 : 0.06 * r, 36), label: `${p.n < 0 ? 'sun that dries up' : 'raindrop'} ${fs(p).replace('-', '')}` };
        }),
        zones: [...s.d.map(p => ({ id: 'p:' + p.id, x: p.x, y: p.y, r: 88, label: 'mix' })), ...s.f.map((f, i) => f.full ? null : ({ id: 'f' + i, x: fx(i), y: 580, r: 140, label: `flower wants ${fs(f)}` })).filter(Boolean)] };
    },
    act: (s, a) => {
      const n = copy(s), p = n.d.find(q => q.id === a.p); if (!p) return {};
      if (a.z[0] === 'f') {
        const f = n.f[+a.z.slice(1)];
        if (p.n < 0) return soft('Flowers drink rain, not sun. Drop the sun on a raindrop.');
        if (!same(p, f)) return { bad: (p.n * f.d > f.n * p.d ? `${fs(p)} is more than ${fs(f)}, so the flower would flood.` : `${fs(p)} is less than ${fs(f)}, so the flower is still thirsty.`) + compare(p, f) };
        f.full = true; n.d = n.d.filter(q => q !== p); return { s: n };
      }
      const t = n.d.find(q => 'p:' + q.id === a.z); if (!t || t === p) return {};
      const sum = add(p, t); if (sum.n <= 0) return soft('That sun is too hot. It would dry up the whole drop.');
      t.n = sum.n; t.d = sum.d; n.d = n.d.filter(q => q !== p); return { s: n };
    },
    solved: s => s.f.every(f => f.full) };

  /* 2. Quilt: part of a part. Gold columns crossing blue rows make green */
  M.quilt = {
    lesson: ['A part of a part means multiply.', 'Try 1/2 of 3/4. Cut a quilt into 4 columns and 2 rows: 8 patches.', 'Gold covers 3 columns and blue covers 1 row, so 3 patches turn green: 3/8.'],
    init: c => ({ ...c, done: false }),
    ranges: s => ({ cols: [2, 6], gold: [1, s.cols - 1], rows: [2, 6], blue: [1, s.rows - 1] }),
    view: s => {
      const X = 225, Y = 40, W = 350; let b = `<rect x="${X - 14}" y="${Y - 14}" width="${W + 28}" height="${W + 28}" rx="22" fill="${INK}"/>`;
      for (let r = 0; r < s.rows; r++) for (let c = 0; c < s.cols; c++) {
        const g = c < s.gold, u = r < s.blue, w = W / s.cols, h = W / s.rows;
        b += `<rect x="${X + c * w + 2}" y="${Y + r * h + 2}" width="${w - 4}" height="${h - 4}" rx="6" fill="${g && u ? '#43b96b' : g ? '#ffd45e' : u ? '#74b8ff' : '#f6efe2'}"/>`;
        if (g && u) b += `<path transform="translate(${X + (c + 0.5) * w} ${Y + (r + 0.5) * h})" d="M0 -14C16 -12 16 10 0 15C-16 10 -16 -12 0 -14Z" fill="#c9f2b0"/>`;
      }
      b += T(X + W / 2, Y + W + 44, `${s.gold * s.blue} green out of ${s.cols * s.rows} patches`, 30);
      b += T(690, 150, 'make', 30) + frac(F(...s.target), 690, 212, 48, '#1f8a49') + T(690, 282, 'green', 30);
      const st = s.lock ? [stepper('rows', 210, 640, 'rows in all', s.rows, '#9fd0ff'), stepper('blue', 590, 640, 'blue rows', s.blue, '#9fd0ff')]
        : [stepper('cols', 210, 560, 'columns in all', s.cols), stepper('gold', 590, 560, 'gold columns', s.gold), stepper('rows', 210, 720, 'rows in all', s.rows, '#9fd0ff'), stepper('blue', 590, 720, 'blue rows', s.blue, '#9fd0ff')];
      if (s.lock) b += T(108, 160, 'gold is', 30) + frac(F(s.gold, s.cols), 108, 222, 46, '#a86f00');
      return { board: b + st.map(q => q.svg).join(''), pieces: [], zones: [], buttons: st.flatMap(q => q.btn), go: 'Sew the quilt' };
    },
    act: (s, a) => {
      if (a.b === 'go') {
        const raw = { n: s.gold * s.blue, d: s.cols * s.rows }, t = F(...s.target);
        return same(raw, t) ? { s: { ...s, done: true } } : { bad: `${raw.n} green out of ${raw.d} is ${raw.n * t.d > t.n * raw.d ? 'more' : 'less'} than ${fs(t)}.` + (raw.d % t.d ? ` ${raw.d} patches cannot be split evenly into ${t.d} parts. Try a different number of rows.` : ` ${fs(t)} of ${raw.d} patches would be ${raw.d / t.d * t.n}.`) };
      }
      const r = step(s, a.b, M.quilt.ranges(s));
      if (r.s) { r.s.blue = Math.min(r.s.blue, r.s.rows - 1); r.s.gold = Math.min(r.s.gold, r.s.cols - 1); }
      return r;
    },
    solved: s => s.done };

  /* 3. Caterpillar: multiply and divide by powers of ten. The digits move, the dot stays put */
  const PL = ['1,000', '100', '10', '1', '0.1', '0.01', '0.001'];
  M.cater = {
    lesson: ['× 10 makes a number bigger, so each digit moves 1 place left. ÷ 10 moves each digit 1 place right.', 'Try 7.5 × 100. Two zeros, so two places left: 750.', '10³ is 10 × 10 × 10 = 1,000. That is three places.'],
    init: c => ({ dig: c.dig.map(([d, p]) => ({ d, p })), goal: c.goal, goalText: c.goalText, pow: !!c.pow, m: c.m.map((k, i) => ({ id: 'm' + i, k })) }),
    view: s => {
      const X = p => 400 - p * 100, hi = Math.max(...s.dig.map(q => q.p)), lo = Math.min(...s.dig.map(q => q.p));
      let fill = '';
      for (let p = Math.max(hi, 0); p >= Math.min(lo, 0); p--) if (!s.dig.some(q => q.p === p)) fill += `<circle cx="${X(p)}" cy="260" r="40" fill="#e9f5cf" stroke="${INK}" stroke-width="4" stroke-dasharray="8 8"/>` + T(X(p), 260, 0, 46, '#8a86a3');
      const lab = m => s.pow ? T(-12, -34, (m.k > 0 ? '×' : '÷') + '10', 40) + T(38, -54, Math.abs(m.k), 28) : T(0, -34, (m.k > 0 ? '×' : '÷') + (10 ** Math.abs(m.k)).toLocaleString('en-US'), Math.abs(m.k) < 3 ? 40 : 34);
      return {
        board: T(400, 50, 'The leaf wants', 30) + T(400, 108, s.goalText, 62, '#1f8a49') +
          `<path d="M20 330Q400 400 780 330Q720 300 400 306Q80 300 20 330Z" fill="#5fb76f" stroke="${INK}" stroke-width="5"/>` +
          PL.map((l, i) => `<path d="M${100 + i * 100} 374v20" stroke="${INK}" stroke-width="4"/>` + T(100 + i * 100, 420, l, 31)).join('') +
          `<g>${fill}</g>` + s.dig.map(q => `<g class="glide" style="transform:translate(${X(q.p)}px,260px)"><circle r="46" fill="#b7e36a" stroke="${INK}" stroke-width="5"/><path d="M-22 44v14M22 44v14" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>${T(0, 0, q.d, 52)}</g>`).join('') +
          `<circle cx="450" cy="296" r="11" fill="#e0457b"/>` +
          `<g class="glide" style="transform:translate(${X(Math.max(hi, 0))}px,212px)"><path d="M-14 0q-10 -26 -24 -30M14 0q10 -26 24 -30" fill="none" stroke="${INK}" stroke-width="5"/><circle cx="-40" cy="-32" r="8" fill="#e0457b"/><circle cx="40" cy="-32" r="8" fill="#e0457b"/></g>`,
        pieces: s.m.map(m => ({ id: m.id, x: 130 + +m.id.slice(1) * 180, y: 620, r: 80, label: `mushroom ${m.k > 0 ? 'times' : 'divide by'} ${10 ** Math.abs(m.k)}`,
          svg: `<path d="M-26 0h52q2 66 12 70h-76q10 -4 12 -70z" fill="#fff3dc" stroke="${INK}" stroke-width="5"/><path d="M-82 4Q-76 -88 0 -88T82 4Q0 26 -82 4Z" fill="${m.k > 0 ? '#ff8f8f' : '#a9a2ff'}" stroke="${INK}" stroke-width="5"/>` + lab(m) })),
        zones: [{ id: 'c', x: 400, y: 260, w: 780, h: 250, label: 'feed the caterpillar' }] };
    },
    act: (s, a) => {
      const n = copy(s), m = n.m.find(q => q.id === a.p); if (!m) return {};
      n.dig.forEach(q => { q.p += m.k; });
      if (n.dig.some(q => q.p > 3 || q.p < -3)) return soft('Whoa! A digit would fall right off the leaf. Feed a different mushroom first.');
      n.m = n.m.filter(q => q !== m);
      // Out of mushrooms, or nothing left that can finish it: say so and explain.
      return { s: n, note: n.m.length || M.cater.solved(n) ? '' : `No mushrooms left, and the number is not ${s.goalText}. Take one back and count the places again.` };
    },
    solved: s => s.dig.every((q, i) => q.p === s.goal[i]) };

  /* 4. Balance: decimals. Amounts are kept in hundredths */
  const dec = v => (v / 100).toFixed(2).replace(/0$/, '');
  M.balance = {
    check: 'Is it level?',
    lesson: ['Line up the dots before you add decimals.', 'Try 1.25 + 0.9. Write 0.9 as 0.90, so both have hundredths.', '1.25 + 0.90 = 2.15.'],
    init: c => ({ owl: c.owl, both: !!c.both, w: c.w.map((v, i) => ({ id: 'w' + i, v, at: 0 })), done: false }),
    sum: s => [s.owl + s.w.filter(q => q.at === 1).reduce((a, q) => a + q.v, 0), s.w.filter(q => q.at === 2).reduce((a, q) => a + q.v, 0)],
    view: s => {
      const [L, R] = M.balance.sum(s), ang = R === L ? 0 : Math.sign(R - L) * Math.max(2, Math.min(13, Math.abs(R - L) / 14)), th = ang * Math.PI / 180;
      const end = [[400 - 230 * Math.cos(th), 150 - 230 * Math.sin(th)], [400 + 230 * Math.cos(th), 150 + 230 * Math.sin(th)]], pan = end.map(([x, y]) => [x, y + 250]);
      const cnt = [0, 0, 0];
      const pos = q => {
        const k = cnt[q.at]++;
        if (!q.at) return [130 + +q.id.slice(1) * 180, 690];
        const [x, y] = pan[q.at - 1];
        if (q.at === 1) return [x + 22 + (k % 2) * 94, y - 42 - Math.floor(k / 2) * 84];
        return [x - 48 + (k % 2) * 96, y - 42 - Math.floor(k / 2) * 84];
      };
      return {
        board: `<path d="M400 150V560M300 566h200" stroke="#8d5a3b" stroke-width="22" stroke-linecap="round"/>` +
          `<g class="glide" style="transform:translate(400px,150px) rotate(${ang}deg)"><path d="M-234 0H234" stroke="#8d5a3b" stroke-width="18" stroke-linecap="round"/><circle r="22" fill="#ffd45e" stroke="${INK}" stroke-width="5"/></g>` +
          pan.map(([x, y]) => `<g class="glide" style="transform:translate(${x}px,${y}px)"><path d="M0 -248L-118 0M0 -248L118 0" stroke="${INK}" stroke-width="4"/><path d="M-138 0H138Q110 52 0 52T-138 0Z" fill="#ffd45e" stroke="${INK}" stroke-width="5"/></g>`).join('') +
          `<g class="glide" style="transform:translate(${pan[0][0] - 78}px,${pan[0][1]}px)"><path d="M-46 -70l-6 -44l28 18h48l28 -18l-6 44z" fill="#9a7be0" stroke="${INK}" stroke-width="4"/><ellipse cy="-48" rx="50" ry="48" fill="#9a7be0" stroke="${INK}" stroke-width="5"/><circle cx="-18" cy="-74" r="15" fill="#fff"/><circle cx="18" cy="-74" r="15" fill="#fff"/><path d="M-26 -72q8 8 16 0M10 -72q8 8 16 0" stroke="${INK}" stroke-width="4" fill="none"/><path d="M-6 -64h12l-6 11z" fill="#ff9a3d"/><rect x="-38" y="-46" width="76" height="40" rx="12" fill="#fff"/>${T(0, -26, dec(s.owl), 33)}</g>` +
          `<rect x="30" y="738" width="740" height="18" rx="9" fill="#8d5a3b"/>`,
        pieces: s.w.map(q => { const [x, y] = pos(q); return { id: q.id, x, y, r: 48, label: `weight ${dec(q.v)}`, svg: `<path d="M-15 -36a15 15 0 1 1 30 0" fill="none" stroke="${INK}" stroke-width="7"/><path d="M-36 -34H36L48 40H-48Z" fill="#6ad0c4" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + T(0, 6, dec(q.v), 34) }; }),
        zones: [...(s.both ? [{ id: '1', x: 170, y: 330, w: 320, h: 420, label: 'left pan' }] : []), { id: '2', x: 630, y: 330, w: 320, h: 420, label: 'right pan' }, { id: '0', x: 400, y: 700, w: 780, h: 150, label: 'shelf' }], go: 'Is it level?' };
    },
    act: (s, a) => {
      const [L, R] = M.balance.sum(s);
      if (a.b === 'go') {
        if (L === R) return { s: { ...s, done: true } };
        const l = s.w.filter(q => q.at === 1), r = s.w.filter(q => q.at === 2), line = (v, t) => (v.length > 1 ? v.join(' + ') + ' = ' : '') + dec(t);
        if (!r.length) return soft('The right side is empty. Drag a weight onto it.');
        return { bad: `Left side: ${line([s.owl, ...l.map(q => q.v)].map(dec), L)}. Right side: ${line(r.map(q => dec(q.v)), R)}. The ${L > R ? 'left' : 'right'} side is ${dec(Math.abs(L - R))} heavier.` };
      }
      const n = copy(s), w = n.w.find(q => q.id === a.p); if (!w || w.at === +a.z) return {}; w.at = +a.z; return { s: n };
    },
    solved: s => s.done };

  /* 5. Clock: order of operations with brackets you can move */
  const calc = (nums, ops, par) => {
    const t = nums.flatMap((n, i) => (i ? [ops[i - 1], n] : [n]));
    const run = l => {
      l = [...l];
      for (const set of ['×÷', '+−']) for (let i = 1; i < l.length;) {
        if (!set.includes(l[i])) { i += 2; continue; }
        const [x, o, y] = [l[i - 1], l[i], l[i + 1]];
        l.splice(i - 1, 3, o === '×' ? x * y : o === '÷' ? x / y : o === '+' ? x + y : x - y);
      }
      return l[0];
    };
    if (par) { const [a, b] = par; t.splice(a * 2, (b - a) * 2 + 1, run(t.slice(a * 2, b * 2 + 1))); }
    return run(t);
  };
  M.clock = {
    lesson: ['Work in this order: brackets first, then × and ÷, then + and −.', 'Try 4 + 1 × 7. Do 1 × 7 first, so it is 4 + 7 = 11.', 'Now (4 + 1) × 7. The brackets go first, so it is 5 × 7 = 35.'],
    init: c => ({ ops: c.ops, tiles: c.tiles, target: c.target, pars: [null, ...c.pars], p: 0, s: c.ops.map(() => null).concat(null), done: false }),
    view: s => {
      const n = s.s.length, gap = n === 3 ? 230 : 192, X = i => 400 + (i - (n - 1) / 2) * gap, par = s.pars[s.p];
      return {
        board: `<g class="spin" style="transform-origin:400px 140px">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => `<rect x="384" y="20" width="32" height="34" rx="6" fill="#d58a4a" transform="rotate(${k * 36} 400 140)"/>`).join('')}</g><circle cx="400" cy="140" r="98" fill="#fff7e2" stroke="#d58a4a" stroke-width="16"/>` + T(400, 98, 'strike', 30) + T(400, 156, s.target, 70, '#c2410c') +
          s.s.map((v, i) => `<rect x="${X(i) - 54}" y="316" width="108" height="108" rx="24" fill="#fff" stroke="${INK}" stroke-width="5" stroke-dasharray="${v == null ? '12 10' : '0'}"/>`).join('') +
          s.ops.map((o, i) => T(X(i) + gap / 2, 368, o, 58, '#6b4bd1')).join('') +
          (par ? '<g class="pop">' + T(X(par[0]) - 70, 364, '(', 104, '#e0457b') + T(X(par[1]) + 70, 364, ')', 104, '#e0457b') + '</g>' : '') +
          `<rect x="30" y="700" width="740" height="18" rx="9" fill="#8d5a3b"/>`,
        pieces: s.tiles.map((v, i) => { const k = s.s.indexOf(i); return { id: 't' + i, x: k < 0 ? 400 + (i - (s.tiles.length - 1) / 2) * 170 : X(k), y: k < 0 ? 640 : 370, r: 54, label: `number ${v}`, svg: `<rect x="-50" y="-50" width="100" height="100" rx="22" fill="#ffd45e" stroke="${INK}" stroke-width="5"/>` + T(0, 0, v, 58) }; }),
        zones: [...s.s.map((v, i) => ({ id: 's' + i, x: X(i), y: 370, r: 82, label: `space ${i + 1}` })), { id: 'tray', x: 400, y: 650, w: 760, h: 150, label: 'shelf' }],
        buttons: [{ id: 'par', x: 400, y: 510, w: 350, h: 88, label: 'move the brackets', svg: `<rect x="-172" y="-40" width="344" height="80" rx="40" fill="#ffb3cf" stroke="${INK}" stroke-width="5"/>` + T(0, 0, '( )  move brackets', 36) }], go: 'Wind the clock' };
    },
    act: (s, a) => {
      const n = copy(s);
      if (a.b === 'par') { n.p = (n.p + 1) % n.pars.length; return { s: n }; }
      if (a.b === 'go') {
        if (n.s.includes(null)) return soft('Every space needs a number first.');
        const nums = n.s.map(i => n.tiles[i]), par = n.pars[n.p], v = calc(nums, n.ops, par);
        if (v === n.target) { n.done = true; return { s: n }; }
        const first = par ? `The brackets go first: ${nums[par[0]]} ${n.ops[par[0]]} ${nums[par[1]]} = ${calc(nums.slice(par[0], par[1] + 1), n.ops.slice(par[0], par[1]), null)}.`
          : (i => `With no brackets, × goes first: ${nums[i]} × ${nums[i + 1]} = ${nums[i] * nums[i + 1]}.`)(n.ops.indexOf('×'));
        return { bad: `That strikes ${v < 0 ? 'less than zero' : v}, and we need ${n.target}. ${first}` };
      }
      const i = +a.p.slice(1), from = n.s.indexOf(i);
      if (a.z === 'tray') { if (from < 0) return {}; n.s[from] = null; return { s: n }; }
      const to = +a.z.slice(1), old = n.s[to]; if (to === from) return {};
      if (from >= 0) n.s[from] = old;
      n.s[to] = i; return { s: n };
    },
    solved: s => s.done };

  /* 6. Frogs: two number patterns side by side */
  M.frogs = {
    lesson: ['Find how far there is to go, then share it between the hops.', 'Try going from 1 to 21 in 5 hops. The distance is 21 − 1 = 20.', '20 ÷ 5 = 4, so every hop is 4 long: 1, 5, 9, 13, 17, 21.'],
    init: c => ({ ...c, done: false }),
    view: s => {
      const X = v => 60 + v * 680 / s.max, frog = c => `<ellipse cy="-20" rx="34" ry="25" fill="${c}" stroke="${INK}" stroke-width="4"/><circle cx="-15" cy="-45" r="12" fill="${c}" stroke="${INK}" stroke-width="4"/><circle cx="15" cy="-45" r="12" fill="${c}" stroke="${INK}" stroke-width="4"/><circle cx="-15" cy="-46" r="5" fill="${INK}"/><circle cx="15" cy="-46" r="5" fill="${INK}"/><path d="M-13 -18q13 12 26 0" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
      const row = (start, jump, y, c, goal, name) => {
        let o = `<rect x="20" y="${y}" width="760" height="76" rx="30" fill="#8fd3f0" stroke="${INK}" stroke-width="4"/>` + T(120, y - 130, `${name} starts at ${start}`, 28, INK).replace('text-anchor="middle"', 'text-anchor="start"').replace('x="120"', 'x="30"');
        o += `<circle cx="${X(goal)}" cy="${y + 36}" r="34" fill="#ffd45e" stroke="${INK}" stroke-width="4"/>`;
        for (let i = 0; i <= s.hops; i++) {
          const v = start + i * jump;
          if (i < s.hops) o += `<path d="M${X(v)} ${y + 8}Q${(X(v) + X(v + jump)) / 2} ${y - 60 - jump * 5} ${X(v + jump)} ${y + 8}" fill="none" stroke="${c}" stroke-width="5" stroke-dasharray="3 10" stroke-linecap="round"/>`;
          o += `<circle cx="${X(v)}" cy="${y + 8}" r="6" fill="${INK}"/>` + T(X(v), y + 31 + (jump < 3 && i % 2 ? 26 : 0), v, 28);
        }
        if (goal !== start + s.hops * jump && ![0, 1, 2, 3, 4].some(i => Math.abs(X(start + i * jump) - X(goal)) < 34)) o += T(X(goal), y + 38, goal, 28);
        return o + `<g class="glide" style="transform:translate(${X(start + s.hops * jump)}px,${y}px)">${frog(c)}</g>`;
      };
      const st = [stepper('a', 210, 710, 'green jump', s.a, '#a7e08a'), stepper('b', 590, 710, 'blue jump', s.b, '#9fd0ff')];
      return { board: row(s.sa, s.a, 180, '#6cc24a', s.ga, 'Green') + row(s.sb, s.b, 440, '#5a9cf0', s.gb, 'Blue') + T(400, 560, `${s.hops} hops each`, 30) + st.map(q => q.svg).join(''), pieces: [], zones: [], buttons: st.flatMap(q => q.btn), go: 'Hop!' };
    },
    act: (s, a) => {
      if (a.b !== 'go') return step(s, a.b, { a: [1, 6], b: [1, 6] });
      const A = s.sa + s.hops * s.a, B = s.sb + s.hops * s.b;
      if (A === s.ga && B === s.gb) return { s: { ...s, done: true } };
      const say = (n, st, j, e, g) => `${n}: ${st} + ${s.hops} × ${j} = ${e}, ${e === g ? 'just right.' : `${e > g ? 'too far, past' : 'not as far as'} ${g}.`}`;
      return { bad: `Splash! ${say('Green', s.sa, s.a, A, s.ga)} ${say('Blue', s.sb, s.b, B, s.gb)}` };
    },
    solved: s => s.done };

  /* 7. Crystal box: volume */
  M.box = {
    lesson: ['Volume is how many cubes fit. Count one layer, then count the layers.', 'Try a box 5 long, 2 wide and 3 tall. One layer is 5 × 2 = 10 cubes.', '3 layers of 10 is 30 cubes.'],
    init: c => ({ l: 2, w: 2, h: 1, extra: 0, ...c, done: false }),
    view: s => {
      const iso = (l, w, h, cx, cy, q, col) => {
        let o = ''; const P = (x, y, z) => `${(cx + (x - y) * q * 0.87).toFixed(1)} ${(cy + (x + y) * q * 0.5 - z * q).toFixed(1)}`;
        for (let z = 0; z < h; z++) for (let x = 0; x < l; x++) for (let y = 0; y < w; y++) {
          if (z === h - 1) o += `<path d="M${P(x, y, z + 1)}L${P(x + 1, y, z + 1)}L${P(x + 1, y + 1, z + 1)}L${P(x, y + 1, z + 1)}Z" fill="${col[0]}"/>`;
          if (y === w - 1) o += `<path d="M${P(x, y + 1, z + 1)}L${P(x + 1, y + 1, z + 1)}L${P(x + 1, y + 1, z)}L${P(x, y + 1, z)}Z" fill="${col[1]}"/>`;
          if (x === l - 1) o += `<path d="M${P(x + 1, y, z + 1)}L${P(x + 1, y + 1, z + 1)}L${P(x + 1, y + 1, z)}L${P(x + 1, y, z)}Z" fill="${col[2]}"/>`;
        }
        return `<g stroke="${INK}" stroke-width="3" stroke-linejoin="round">${o}</g>`;
      };
      const st = [stepper('l', 142, 710, 'long', s.l, '#8fe3ef'), stepper('w', 400, 710, 'wide', s.w, '#8fe3ef'), stepper('h', 658, 710, 'tall', s.h, '#8fe3ef')];
      const q = Math.min(58, 480 / (s.l + s.w), 500 / (s.h + (s.l + s.w) / 2)), tall = s.h + (s.l + s.w) / 2;
      return {
        board: (s.extra ? iso(3, 2, 2, 120, 300, 36, ['#ffd9ea', '#f59cc0', '#d9729c']) + T(130, 440, '3 × 2 × 2', 32) : '') +
          iso(s.l, s.w, s.h, (s.extra ? 500 : 400) - (s.l - s.w) * q * 0.43, 310 - tall * q / 2 + s.h * q, q, ['#d5fbff', '#7fdcec', '#48b3cf']) + st.map(k => k.svg).join(''),
        pieces: [], zones: [], buttons: st.flatMap(k => k.btn), go: 'Light the crystal' };
    },
    act: (s, a) => {
      if (a.b !== 'go') return step(s, a.b, { l: [1, 6], w: [1, 6], h: [1, 6] });
      const base = s.l * s.w, v = base * s.h + s.extra;
      if (s.h === s.tall && v === s.V) return { s: { ...s, done: true } };
      const sum = `One layer is ${s.l} × ${s.w} = ${base}, and ${s.h} ${s.h > 1 ? 'layers make' : 'layer makes'} ${base * s.h}.`;
      if (s.h !== s.tall) return { bad: `${sum} But the gap is ${s.tall} cubes tall and this crystal is ${s.h} tall.` };
      return { bad: `${sum} ${s.extra ? `With the 12 pink cubes that is ${v}. ` : ''}The door needs ${s.V}, so that is ${Math.abs(v - s.V)} too ${v > s.V ? 'many' : 'few'}.` };
    },
    solved: s => s.done };

  /* 8. Twin crystals: same amount, different unit */
  M.twins = {
    lesson: ['Small units need a bigger number. Big units need a smaller number.', 'Try 2.5 m in centimeters. 1 m is 100 cm.', '2.5 × 100 = 250, so 2.5 m = 250 cm.'],
    init: c => ({ c: c.pairs.flatMap(([a, b], i) => [{ t: a, k: i }, { t: b, k: i }]).map((q, i) => ({ ...q, id: 'c' + i, spot: c.order[i] })), base: c.base, lit: 0, all: c.pairs.length }),
    view: s => {
      const pos = q => [110 + (q.spot % 4) * 193, 330 + Math.floor(q.spot / 4) * 250], cols = ['#8fe3ef', '#c7b2ff', '#ffb3cf', '#a7e08a'];
      return {
        board: Array.from({ length: s.all }, (_, i) => `<g><path d="M${400 + (i - (s.all - 1) / 2) * 120} 30V74" stroke="${INK}" stroke-width="5"/><circle cx="${400 + (i - (s.all - 1) / 2) * 120}" cy="112" r="38" fill="${i < s.lit ? '#ffe27a' : '#d8d4e2'}" stroke="${INK}" stroke-width="5"/></g>`).join(''),
        pieces: s.c.map(q => { const [x, y] = pos(q); return { id: q.id, x, y, r: 88, label: `crystal ${q.t}`, svg: `<path d="M0 -98L78 -48V48L0 98L-78 48V-48Z" fill="${cols[q.spot % 4]}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M0 -98L-30 -40L-78 -48M-30 -40L0 98" fill="none" stroke="#fff" stroke-width="4" opacity=".6"/><rect x="-80" y="-30" width="160" height="60" rx="14" fill="#fff"/>` + T(0, 0, q.t, 38) }; }),
        zones: s.c.map(q => { const [x, y] = pos(q); return { id: 'p:' + q.id, x, y, r: 92, label: q.t }; }) };
    },
    act: (s, a) => {
      const n = copy(s), p = n.c.find(q => q.id === a.p), t = n.c.find(q => 'p:' + q.id === a.z); if (!p || !t || p === t) return {};
      if (p.k !== t.k) {
        const say = q => (s.base[q.k][0] === q.t ? `${q.t} is ${s.base[q.k][1]}` : `${q.t} is ${s.base[q.k][0]}`);
        return { bad: `Those are not twins. ${say(p)}, but ${say(t)}.` };
      }
      n.c = n.c.filter(q => q !== p && q !== t); n.lit++; return { s: n };
    },
    solved: s => s.lit === s.all };

  /* 9. Stars: ordered pairs */
  M.stars = {
    lesson: ['An address like (5, 3) has two numbers. Across comes first, up comes second.', 'Start at 0. Walk 5 to the right.', 'Then climb 3. That is (5, 3). (3, 5) is a different place!'],
    init: c => ({ given: c.given, line: c.line, s: c.stars.map(([x, y, t, why], i) => ({ id: 'k' + i, x, y, t, why, ok: false })) }),
    view: s => {
      const X = x => 130 + x * 68, Y = y => 612 - y * 71, star = (r, c) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.5 : r; d += (i ? 'L' : 'M') + (q * Math.cos(a)).toFixed(1) + ' ' + (q * Math.sin(a)).toFixed(1); } return `<path d="${d}Z" fill="${c}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`; };
      let b = '';
      for (let i = 0; i <= 8; i++) b += `<path d="M${X(i)} ${Y(0)}V${Y(8)}M${X(0)} ${Y(i)}H${X(8)}" stroke="#a79cd3" stroke-width="${i ? 2.5 : 7}"/>` + T(X(i), Y(0) + 36, i, 32) + (i ? T(X(0) - 36, Y(i), i, 32) : '');
      b += T(X(8) + 62, Y(0), 'x', 40, '#c22560') + T(X(0) - 78, Y(8), 'y', 40, '#c22560');
      const have = ([x, y]) => s.given.some(g => g[0] === x && g[1] === y) || s.s.some(k => k.ok && k.x === x && k.y === y);
      s.line.forEach((p, i) => { const q = s.line[(i + 1) % s.line.length]; if (have(p) && have(q)) b += `<path class="draw" d="M${X(p[0])} ${Y(p[1])}L${X(q[0])} ${Y(q[1])}" stroke="#ffb82e" stroke-width="7" stroke-linecap="round"/>`; });
      s.given.forEach(g => { b += `<g transform="translate(${X(g[0])} ${Y(g[1])})">${star(27, '#fff')}</g>`; });
      s.s.filter(k => k.ok).forEach(k => { b += `<g transform="translate(${X(k.x)} ${Y(k.y)})">${star(32, '#ffd45e')}</g>`; });
      const zones = []; for (let x = 0; x <= 8; x++) for (let y = 0; y <= 8; y++) if (!have([x, y])) zones.push({ id: `${x},${y}`, x: X(x), y: Y(y), r: 36, label: `${x} across, ${y} up` });
      return { board: b, zones, pieces: s.s.filter(k => !k.ok).map(k => ({ id: k.id, x: 115 + +k.id.slice(1) * 190, y: 742, r: 60, label: `star ${k.t}`, svg: `<rect x="-88" y="-38" width="176" height="76" rx="38" fill="#fff" stroke="${INK}" stroke-width="4"/><g transform="translate(-54 0)">${star(27, '#ffd45e')}</g>` + T(26, 0, k.t, 39) })) };
    },
    act: (s, a) => {
      const n = copy(s), k = n.s.find(q => q.id === a.p), [x, y] = a.z.split(',').map(Number); if (!k) return {};
      if (k.x === x && k.y === y) { k.ok = true; return { s: n }; }
      if (k.why) return { bad: `That spot is (${x}, ${y}). ${k.why}` };
      if (k.x === y && k.y === x) return { bad: `That spot is (${x}, ${y}). You swapped the numbers. The first one goes across, the second goes up.` };
      return { bad: `That spot is (${x}, ${y}): ${x} across and ${y} up. This star needs ${k.x} across and ${k.y} up.` };
    },
    solved: s => s.s.every(k => k.ok) };

  /* 10. Shape hollows: sort by properties */
  const SH = {
    square: 'M-34 -34H34V34H-34Z', rectangle: 'M-46 -25H46V25H-46Z', rhombus: 'M0 -46L28 0L0 46L-28 0Z', trapezoid: 'M-22 -28H22L46 28H-46Z', parallelogram: 'M-20 -24H50L20 24H-50Z',
    'right triangle': 'M-36 34V-36L42 34Z', 'equal triangle': 'M0 -40L42 33H-42Z', 'uneven triangle': 'M-46 28L-14 -30L46 28Z', pentagon: 'M0 -42L40 -13L25 34H-25L-40 -13Z' };
  M.hollows = {
    lesson: ['Sort a shape by what is true about it. Ask one question at a time.', 'Yes to the first question only: left. Yes to the second only: right.', 'Yes to both: the middle. No to both: outside.'],
    init: c => ({ A: c.A, B: c.B, p: c.items.map(([t, z], i) => ({ id: 'h' + i, t, z, at: null })), why: c.why }),
    view: s => {
      const n = {}, cen = { a: [165, 320], ab: [400, 320], b: [635, 320], out: [400, 595] }, m = s.p.length;
      const pos = (q, i) => {
        if (!q.at) return [400 + (i - (m - 1) / 2) * 108, 730];
        const tot = s.p.filter(k => k.at === q.at).length, k = (n[q.at] = (n[q.at] ?? -1) + 1), [x, y] = cen[q.at];
        return q.at === 'out' ? [x + 130 + k * 110, y] : [x, y + (k - (tot - 1) / 2) * 98];
      };
      return {
        board: `<rect x="20" y="86" width="760" height="566" rx="60" fill="#c99c6d" stroke="${INK}" stroke-width="5"/><g stroke="${INK}" stroke-width="5"><circle cx="285" cy="320" r="222" fill="#ffe08a" fill-opacity=".9"/><circle cx="515" cy="320" r="222" fill="#9fd0ff" fill-opacity=".75"/></g>` +
          T(210, 44, s.A, 36) + T(590, 44, s.B, 36) + T(270, 597, 'neither one', 34),
        pieces: s.p.map((q, i) => { const [x, y] = pos(q, i); return { id: q.id, x, y, r: 50, fixed: !!q.at, label: q.t, svg: `<path d="${SH[q.t]}" fill="#ff9fb8" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` }; }),
        zones: [{ id: 'ab', x: 400, y: 320, w: 190, h: 330, label: 'both' }, { id: 'a', x: 175, y: 320, r: 170, label: s.A + ' only' }, { id: 'b', x: 625, y: 320, r: 170, label: s.B + ' only' }, { id: 'out', x: 400, y: 598, w: 740, h: 100, label: 'neither' }] };
    },
    act: (s, a) => {
      const n = copy(s), q = n.p.find(k => k.id === a.p); if (!q || q.at) return {};
      if (q.z !== a.z) return { bad: s.why[q.t] };
      q.at = q.z; return { s: n };
    },
    solved: s => s.p.every(q => q.at) };

  const chapters = [
    { name: 'The Rain Willow', skill: 'Fractions', open: ['The Rain Willow has forgotten how much rain to pour.', 'One flower is drowning and the next one is thirsty!'], close: ['Listen! It is raining just the right amount.', 'Blue and green came back. Four trees to go!'] },
    { name: 'The Lantern Birch', skill: 'Decimals and place value', open: ['The Lantern Birch lights the bridge at night.', 'But its caterpillars have lost their places, and the owl will not budge.'], close: ['The bridge is glowing again!', 'The owl says thank you. In owl.'] },
    { name: 'The Clockwork Oak', skill: 'Expressions and patterns', open: ['Tick... tock... clonk. This oak keeps time for the whole forest.', 'Nobody knows when to hop or when to have lunch!'], close: ['Tick, tock, tick, tock. Perfect.', 'It is exactly lunchtime. I checked.'] },
    { name: 'The Crystal Pine', skill: 'Volume and units', open: ['Brr! The Crystal Pine keeps the winter safe inside.', 'The door is dark and the crystals are all mixed up.'], close: ['Look at it sparkle!', 'Only one tree left, Juni. The oldest one.'] },
    { name: 'The Star Cedar', skill: 'Coordinates and shapes', open: ['The Star Cedar holds up the sky.', 'Its stars fell down, and it cannot remember where they live.'], close: ['The stars are home.', 'And look, Juni. Every color came back!'] }];

  const levels = [
    { ch: 0, m: 'drops', title: 'One thirsty flower', goal: 'The flower wants exactly 3/4. Drop one raindrop onto another to mix them.', cfg: { drops: [[1, 2], [1, 8], [1, 4]], at: [[190, 200], [400, 150], [610, 220]], flowers: [[3, 4]] },
      hints: ['Count in fourths. How many fourths are in 1/2?', '1/2 is the same as 2/4. You need one more fourth.'], math: '1/2 + 1/4 = 2/4 + 1/4 = 3/4' },
    { ch: 0, m: 'drops', title: 'Rain and sun', goal: 'Feed both flowers. The little sun takes water away.', cfg: { drops: [[1, 3], [1, 2], [3, 4], [-1, 4]], at: [[130, 180], [310, 260], [500, 170], [680, 270]], flowers: [[5, 6], [1, 2]] },
      hints: ['Think of 5/6 in sixths. 1/3 is 2/6 and 1/2 is 3/6.', '3/4 with 1/4 taken away leaves 2/4.'], math: '1/3 + 1/2 = 2/6 + 3/6 = 5/6 and 3/4 − 1/4 = 1/2' },
    { ch: 0, m: 'quilt', title: 'A blanket for the willow', goal: 'Green grows where gold and blue cross. Make exactly 1/2 of the quilt green.', cfg: { cols: 4, gold: 3, rows: 2, blue: 1, lock: true, target: [1, 2] },
      hints: ['Gold is 3/4. You need a part of 3/4 that makes 1/2.', 'Try 3 rows. How many blue rows make half the patches green?'], math: '2/3 of 3/4 = 6/12 = 1/2' },
    { ch: 0, m: 'quilt', title: 'The three-tenths quilt', goal: 'Now you choose everything. Make exactly 3/10 of the quilt green.', cfg: { cols: 3, gold: 1, rows: 3, blue: 1, target: [3, 10] },
      hints: ['Tenths can come from fifths and halves, because 5 × 2 = 10.', 'Try 5 columns and 2 rows. Then make 3 patches green.'], math: '3/5 × 1/2 = 3/10' },
    { ch: 1, m: 'cater', title: 'The shrinking caterpillar', goal: 'Drag mushrooms onto the caterpillar until it says 0.042.', cfg: { dig: [[4, 0], [2, -1]], goal: [-2, -3], goalText: '0.042', m: [1, -3, 2] },
      hints: ['How many places does the 4 have to move to the right?', 'Two places right is ÷100. Which two mushrooms do that together?'], math: '4.2 × 10 ÷ 1,000 = 0.042' },
    { ch: 1, m: 'cater', title: 'Power mushrooms', goal: 'These mushrooms use powers of ten. Make the caterpillar say 35.6.', cfg: { pow: true, dig: [[3, -1], [5, -2], [6, -3]], goal: [1, 0, -1], goalText: '35.6', m: [4, -3, 1, -2] },
      hints: ['The little number says how many places the digits move.', 'The digits need to end up 2 places to the left. If the big mushroom goes too far, start with a smaller one.'], math: '0.356 × 10² = 35.6' },
    { ch: 1, m: 'balance', title: 'Lift the sleepy owl', goal: 'The owl weighs 4.1. Put weights on the other side until the scale is level.', cfg: { owl: 410, w: [175, 190, 235, 85] },
      hints: ['Look at the hundredths. Which two numbers make a 0 at the end?', '5 hundredths and 5 hundredths make 1 tenth. Try the weights that end in 5.'], math: '1.75 + 2.35 = 4.10' },
    { ch: 1, m: 'balance', title: 'Both sides now', goal: 'The owl weighs 2.5. This time weights can sit on both sides. Use as many as you need.', cfg: { owl: 250, both: true, w: [80, 405, 75, 130] },
      hints: ['One weight is much heavier than the owl. Put it alone on the other side.', 'The owl needs 1.55 of help. Which two weights make 1.55?'], math: '2.5 + 0.8 + 0.75 = 4.05' },
    { ch: 2, m: 'clock', title: 'Strike thirty', goal: 'Drag the numbers in and move the brackets so the clock strikes 30.', cfg: { ops: ['+', '×'], tiles: [6, 2, 3], target: 30, pars: [[0, 1], [1, 2]] },
      hints: ['Without brackets, × always goes before +.', 'What times 6 makes 30? Build that number inside the brackets.'], math: '(2 + 3) × 6 = 5 × 6 = 30' },
    { ch: 2, m: 'clock', title: 'Strike thirty-three', goal: 'Four numbers this time. Make the clock strike 33.', cfg: { ops: ['×', '−', '+'], tiles: [3, 8, 5, 2], target: 33, pars: [[0, 1], [1, 2], [2, 3]] },
      hints: ['33 is 30 + 3. Can you make 30 with the first three spaces?', '5 × 6 = 30. Make 6 inside the brackets by taking 2 away.'], math: '5 × (8 − 2) + 3 = 30 + 3 = 33' },
    { ch: 2, m: 'frogs', title: 'Double hop', goal: 'Both frogs start at 0. In 4 hops, land green on 12 and blue on 24.', cfg: { sa: 0, sb: 0, a: 1, b: 2, hops: 4, ga: 12, gb: 24, max: 24 },
      hints: ['Green goes 12 in 4 equal hops.', '12 ÷ 4 = 3. Blue goes twice as far every single time.'], math: '3, 6, 9, 12 and 6, 12, 18, 24: blue is always 2 × green' },
    { ch: 2, m: 'frogs', title: 'The catch-up', goal: 'Green starts at 2 and blue at 10. After 4 hops they must both land on 22.', cfg: { sa: 2, sb: 10, a: 2, b: 2, hops: 4, ga: 22, gb: 22, max: 34 },
      hints: ['How far is it from 2 to 22? Split that into 4 hops.', 'Green has 20 to go. Blue only has 12 to go.'], math: '2 + 4 × 5 = 22 and 10 + 4 × 3 = 22' },
    { ch: 3, m: 'box', title: 'The crystal door', goal: 'Build a crystal box of exactly 24 cubes. The gap is 4 cubes tall.', cfg: { V: 24, tall: 4 },
      hints: ['Make it 4 tall first. Then think about just one layer.', '24 ÷ 4 layers = 6 cubes in each layer. What times what is 6?'], math: '3 × 2 × 4 = 24 cubes' },
    { ch: 3, m: 'box', title: 'Two crystals together', goal: 'The pink block and your crystal need 42 cubes together. Your crystal must be 2 cubes tall.', cfg: { V: 42, tall: 2, extra: 12 },
      hints: ['Find the pink block first: 3 × 2 × 2.', 'You need 30 more cubes in 2 layers, so 15 in each layer.'], math: '12 + 5 × 3 × 2 = 12 + 30 = 42' },
    { ch: 3, m: 'twins', title: 'Twin crystals', goal: 'Drop each crystal onto its twin. Twins are the same length.', cfg: { pairs: [['1.5 km', '1,500 m'], ['1.5 m', '150 cm'], ['1.5 cm', '15 mm'], ['0.15 km', '150 m']], order: [0, 6, 5, 3, 2, 4, 7, 1] },
      hints: ['1 km = 1,000 m, 1 m = 100 cm, and 1 cm = 10 mm.', 'To go to a smaller unit, multiply. 1.5 × 1,000 = 1,500.'], math: '1.5 km = 1,500 m, 1.5 m = 150 cm, 1.5 cm = 15 mm, 0.15 km = 150 m' },
    { ch: 3, m: 'twins', title: 'One and a half', goal: 'Everything here is one and a half of something. Find the twins.', cfg: { pairs: [['1½ ft', '18 in'], ['1½ yd', '54 in'], ['1½ gal', '6 qt'], ['1½ lb', '24 oz']], order: [1, 7, 4, 2, 6, 0, 3, 5] },
      hints: ['12 in = 1 ft, 36 in = 1 yd, 4 qt = 1 gal, 16 oz = 1 lb.', 'Take one whole, then add half of it. 12 + 6 = 18.'], math: '12 + 6 = 18 in, 36 + 18 = 54 in, 4 + 2 = 6 qt, 16 + 8 = 24 oz' },
    { ch: 4, m: 'stars', title: 'Stars go home', goal: 'Put each star back at its address. The first number is how far across.', cfg: { given: [[1, 4]], stars: [[2, 1, '(2, 1)'], [6, 1, '(6, 1)'], [7, 4, '(7, 4)'], [4, 7, '(4, 7)']], line: [[1, 4], [2, 1], [6, 1], [7, 4], [4, 7]] },
      hints: ['Start at 0. Walk across first, then climb up.', 'For (2, 1), go 2 across and 1 up.'], math: '(x, y) means x across, then y up' },
    { ch: 4, m: 'stars', title: 'The lost corner', goal: 'A finishes the rectangle. B sits in its exact middle. C is 3 left and 2 up from (6, 6).', cfg: { given: [[2, 2], [6, 2], [6, 6]], stars: [[2, 6, 'A', 'A has to be straight up from (2, 2) and level with (6, 6).'], [4, 4, 'B', 'B has to be the same distance from every corner. What is halfway between 2 and 6?'], [3, 8, 'C', 'Start at (6, 6). Left makes the first number smaller. Up makes the second number bigger.']], line: [[2, 2], [6, 2], [6, 6], [2, 6]] },
      hints: ['A is straight above (2, 2) and level with (6, 6).', 'The middle is halfway from 2 to 6 both ways. For C, take 3 from the first 6 and add 2 to the second.'], math: 'A (2, 6), B (4, 4), C (6 − 3, 6 + 2) = (3, 8)' },
    { ch: 4, m: 'hollows', title: 'The four-sided nest', goal: 'Tuck every shape into the right hollow. One of them belongs in both.', cfg: { A: '4 right angles', B: '4 equal sides', items: [['rhombus', 'b'], ['trapezoid', 'out'], ['square', 'ab'], ['rectangle', 'a'], ['parallelogram', 'out']],
      why: { rhombus: 'This rhombus has 4 equal sides, but look at its corners. They are not right angles.', trapezoid: 'Check the trapezoid: no right angles, and its sides are different lengths.', square: 'A square is special. It has 4 right angles and 4 equal sides, so both are true.', rectangle: 'This rectangle has 4 right angles, but it is longer than it is tall, so its sides are not all equal.', parallelogram: 'This shape leans, so it has no right angles, and its sides are not all equal.' } },
      hints: ['Ask two questions for each shape: are all the corners right angles? Are all the sides equal?', 'If both answers are yes, it goes in the middle.'], math: 'A square is a rectangle and a rhombus at the same time' },
    { ch: 4, m: 'hollows', title: 'The last dream', goal: 'Seven shapes, one last puzzle. Where does each one sleep?', cfg: { A: 'has a right angle', B: 'all sides equal', items: [['pentagon', 'b'], ['right triangle', 'a'], ['uneven triangle', 'out'], ['square', 'ab'], ['rhombus', 'b'], ['rectangle', 'a'], ['equal triangle', 'b']],
      why: { pentagon: 'This pentagon has 5 equal sides, and its corners are wider than a right angle.', 'right triangle': 'One corner of this triangle is a right angle, and its sides are different lengths.', 'uneven triangle': 'There is no right angle here, and the sides are not all the same.', square: 'The square answers yes to both questions.', rhombus: 'All 4 sides match, but no corner is a right angle.', rectangle: 'Right angles, yes. Equal sides, no.', 'equal triangle': 'All 3 sides match. Its corners are 60 degrees, and a right angle is 90.' } },
      hints: ['Only one shape says yes to both questions.', 'A shape does not need 4 sides to have a right angle, or to have equal sides.'], math: 'Shapes are sorted by what is true about them, not only by how many sides they have' }];
  levels.forEach(l => { if (l.m === 'twins') l.cfg.base = l.cfg.pairs; });

  // Score for one puzzle: 100, less 10 for each mistake and each hint, never below 40.
  const score = (mistakes, hints) => Math.max(40, 100 - 10 * (mistakes + hints));

  const key = JSON.stringify;
  const actions = v => [...v.pieces.filter(p => !p.fixed).flatMap(p => v.zones.filter(z => z.id !== 'p:' + p.id).map(z => ({ p: p.id, z: z.id }))), ...(v.go ? [{ b: 'go' }] : []), ...(v.buttons || []).map(b => ({ b: b.id }))];
  // Breadth-first search: the shortest list of moves from a state to a solved puzzle, or null.
  const solve = (m, s0, cap = 60000) => {
    const mech = M[m], seen = new Map([[key(s0), null]]); let edge = [s0];
    if (mech.solved(s0)) return { path: [], states: 1 };
    while (edge.length && seen.size < cap) {
      const next = [];
      for (const s of edge) for (const a of actions(mech.view(s))) {
        const r = mech.act(s, a); if (!r.s) continue;
        const k = key(r.s); if (seen.has(k)) continue;
        seen.set(k, [key(s), a]);
        if (mech.solved(r.s)) { const path = []; let q = k; while (seen.get(q)) { path.unshift(seen.get(q)[1]); q = seen.get(q)[0]; } return { path, states: seen.size }; }
        next.push(r.s);
      }
      edge = next;
    }
    return null;
  };
  globalThis.Grove = { M, levels, chapters, solve, actions, calc, score };
})();
