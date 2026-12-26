// Run: node test/levels.test.mjs   Solves every puzzle and checks the maths shown to the player.
import assert from 'node:assert/strict';
import '../levels.js';
const { M, levels, chapters, solve, actions, calc, score } = globalThis.Grove;

assert.equal(calc([2, 3, 6], ['+', '×'], null), 20);
assert.equal(calc([2, 3, 6], ['+', '×'], [0, 1]), 30);
assert.equal(calc([5, 8, 2, 3], ['×', '−', '+'], [1, 2]), 33);
assert.deepEqual([score(0, 0), score(1, 1), score(9, 2)], [100, 80, 40]);

const messages = new Set();
for (const [i, l] of levels.entries()) {
  const mech = M[l.m], s0 = mech.init(l.cfg);
  assert.ok(!mech.solved(s0), `${l.title}: starts solved`);
  const r = solve(l.m, s0);
  assert.ok(r, `${l.title}: no solution`);
  // Replay the path: the board never draws NaN, pieces stay on the board, and every wrong move gives a reason.
  let s = mech.init(l.cfg);
  for (const a of r.path) {
    const v = mech.view(s), text = JSON.stringify(v);
    assert.ok(!/NaN|undefined/.test(text), `${l.title}: bad drawing`);
    assert.ok(v.pieces.every(p => p.x > 20 && p.x < 780 && p.y > 20 && p.y < 780), `${l.title}: piece off the board`);
    for (const b of actions(v)) { const q = mech.act(s, b); if (q.bad) { assert.ok(!/NaN|undefined|null/.test(q.bad), q.bad); messages.add(q.bad); } }
    s = mech.act(s, a).s;
  }
  assert.ok(mech.solved(s)); assert.equal(l.hints.length, 2); assert.ok(l.math); assert.equal(mech.lesson.length, 3);
  console.log(`${String(i + 1).padStart(2)} ${l.title.padEnd(26)} ${r.path.length} moves, ${r.states} states`);
}
assert.equal(levels.length, 20);
chapters.forEach((c, i) => assert.equal(levels.filter(l => l.ch === i).length, 4));

// Check every "a = b" that is plain arithmetic: solutions, hints, lessons and wrong-answer reasons.
let eqs = 0;
const checkText = text => {
  for (const part of text.replace(/(\d),(\d{3})/g, '$1$2').split(/[,.:;?](?=\s|$)|\sand\s|\sso\s(?:it is\s)?|\sbut\s/)) {
    const sides = part.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/²/g, '**2').replace(/³/g, '**3').replace(/ of /g, '*').replace(/ (layers|cubes?|in|qt|oz)\b/g, '').replace(/^[^\d(]*(?=[\d(])/, '').split('=');
    if (sides.length < 2 || sides.some(s => !/^[\d\s+\-*/().]+$/.test(s))) continue;
    let v; try { v = sides.map(s => Function(`return ${s}`)()); } catch { continue; }
    eqs++; v.forEach(x => assert.ok(Math.abs(x - v[0]) < 1e-9, `${text} -> ${part}`));
  }
};
levels.forEach(l => [l.math, ...l.hints].forEach(checkText));
Object.values(M).forEach(m => m.lesson.forEach(checkText));
messages.forEach(checkText);

// Unit twins, worked out from the base unit
const U = { km: 1000, m: 1, cm: 0.01, mm: 0.001, in: 1, ft: 12, yd: 36, qt: 1, gal: 4, oz: 1, lb: 16 };
const amount = t => { const [n, u] = t.split(' '); return parseFloat(n.replace(',', '').replace('½', '.5')) * U[u]; };
for (const l of levels.filter(q => q.m === 'twins')) {
  for (const [a, b] of l.cfg.pairs) assert.ok(Math.abs(amount(a) - amount(b)) < 1e-9, `${a} ${b}`);
  assert.equal(new Set(l.cfg.order).size, 8);
}
console.log(`all 20 puzzles solvable, ${messages.size} wrong-move reasons, ${eqs} equations correct`);
