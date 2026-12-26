// Run: node test/questions.test.mjs   Builds thousands of levels and checks every answer key a second, separate way.
import assert from 'node:assert/strict';
import '../questions.js';
const { makeLevel, V, sig } = globalThis.GateQ;

// Word bank: 10 per level, five different choices each, no word of the question reused as a choice.
V.forEach((lvl, i) => {
  assert.equal(lvl.length, 10, `level ${i + 1}`);
  for (const s of lvl) { const [h, bad, t] = s.split('|'), w = h.split(':'), all = [...w, ...bad.split(',')]; assert.equal(w.length, 4, s); assert.equal(bad.split(',').length, 4, s); assert.equal(new Set(all).size, 8, s); assert.match(t, /[@$]1/); assert.match(t, /[@$]2/); }
});

// Simple rules a child might try. If one fits both examples, it must give the keyed answer or something that is not a choice.
const rules = [];
for (const k of [0.25, 1 / 3, 0.5, 2 / 3, 0.75, 5 / 6, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 7, 8, 9, 10]) for (let b = -60; b <= 60; b += 0.5) rules.push(n => n * k + b);
for (let d = 5; d <= 9; d++) for (let b = 0; b <= 6; b++) rules.push(n => n / d + b);
for (let b = -10; b <= 10; b++) rules.push(n => n * n + b, n => n * (n + b));
rules.push(n => 2 * n * n);
const eq = (a, b) => Math.abs(a - b) < 1e-6;

let q = 0, max = 0;
for (let l = 0; l < 8; l++) for (let seed = 0; seed < 400; seed++) {
  const Q = makeLevel(l, seed);
  assert.equal(Q.length, 20); assert.deepEqual([7, 7, 6], ['verbal', 'number', 'figure'].map(k => Q.filter(x => x.kind === k).length));
  for (const x of Q) {
    q++; const tag = `level ${l + 1} seed ${seed}: ${JSON.stringify(x).slice(0, 700)}`;
    const ids = x.choices.map(c => (x.kind === 'figure' ? sig(c) : c));
    assert.equal(ids.length, 5, tag); assert.equal(new Set(ids).size, 5, 'same choice twice ' + tag);
    assert.ok(x.answer >= 0 && x.answer < 5, tag); assert.equal(x.why[x.answer], '', tag);
    x.why.forEach((w, i) => assert.ok(i === x.answer || w.length > 15, 'no reason ' + tag));
    assert.ok(!/NaN|undefined|null|: \./.test([...x.rule, ...x.why].join()), tag);
    max = Math.max(max, ...x.rule.map(s => s.length), ...x.why.map(s => s.length));
    if (x.kind === 'verbal') { const src = V[l].find(s => s.startsWith(`${x.ask.a}:${x.ask.b}:${x.ask.c}:`)); assert.equal(src.split('|')[0].split(':')[3], x.choices[x.answer]); }
    if (x.kind === 'number') {
      const p = x.ask.p.map(a => a.map(Number)), n = +x.ask.x, fits = rules.filter(f => p.every(([a, b]) => eq(f(a), b)));
      assert.ok(fits.length, 'no simple rule fits ' + tag);
      const hits = new Set(fits.map(f => x.choices.findIndex(c => eq(+c, f(n)))).filter(i => i >= 0));
      assert.deepEqual([...hits], [x.answer], 'number key ' + tag);
      // every "a op b = c" shown is true
      for (const m of [...x.rule, ...x.why].join(' ').matchAll(/([\d.]+) ([+−×÷]) ([\d.]+) (?:=|is) ([\d.]*\d)/g)) { const [, a, o, b, c] = m; assert.ok(Math.abs({ '+': +a + +b, '−': a - b, '×': a * b, '÷': a / b }[o] - c) < 0.006, m[0]); }
    }
    if (x.kind === 'figure') {
      const c = x.ask.cells, D = x.choices[x.answer];
      if (c.length === 3) { // copy the change from A to B onto C
        const [A, B, C] = c, E = { ...C };
        if (A.i && A.s === B.i) { E.s = C.i; E.i = C.s; } else for (const k of ['f', 'z', 'n', 'i']) if (A[k] !== B[k]) E[k] = B[k];
        E.r = C.r + (B.r - A.r); assert.equal(sig(E), sig(D), 'figure key ' + tag);
      } else { // read each feature from the rows and columns
        assert.equal(c.length, 8); const at = (y, z) => c[y * 3 + z];
        for (const k of ['s', 'f', 'n', 'z']) {
          const row = [0, 1].map(y => [0, 1, 2].map(z => at(y, z)[k])), last = [at(2, 0)[k], at(2, 1)[k]], sameRow = row.every(v => new Set(v).size === 1), sameCol = [0, 1, 2].every(z => row[0][z] === row[1][z]);
          const want = sameRow ? last[0] : sameCol ? row[0][2] : row[0].find(v => !last.includes(v)); assert.equal(D[k], want, `figure ${k} ${tag}`);
        }
        assert.equal(((D.r - at(2, 1).r - at(0, 2).r + at(0, 1).r) % 360 + 360) % 360, 0, 'turn ' + tag);
      }
      const all = c.map(sig); assert.ok(new Set(all).size === all.length, 'repeated picture ' + tag);
    }
  }
}
console.log(`${q} questions checked across 8 levels, longest explanation ${max} letters`);
// Print samples for a person to read.
if (process.argv[2] === 'words') for (let l = 0; l < 8; l++) { const seen = new Set(); for (let s = 0; seen.size < 10; s++) for (const x of makeLevel(l, s)) if (x.kind === 'verbal' && !seen.has(x.ask.c + x.ask.a)) { seen.add(x.ask.c + x.ask.a); console.log(l + 1, x.rule.map(t => t.match(/“(.*)”/)[1]).join(' / ')); } }
if (process.argv[2] === 'numbers') for (let l = 0; l < 8; l++) for (const x of makeLevel(l, 5).filter(k => k.kind === 'number')) console.log(l + 1, x.ask.p.map(p => p.join('→')).join('  '), x.ask.x + '→?', x.choices.join(' '), '|', x.rule[0], '|', x.why.find(Boolean));
