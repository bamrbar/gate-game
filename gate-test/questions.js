// Question engine for Gate Quest. All questions are original. No page code in here, so test/questions.test.mjs can check every key.
// GateQ.makeLevel(level 0-7, seed) -> 20 questions: 7 verbal analogies, 7 number analogies, 6 figure matrices.
// Each question: { kind, ask, choices: [5], answer: index, rule: [lines], why: [reason for each wrong choice] }
(() => {
  const rng = seed => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const mix = (r, a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const art = w => (/^(one |uni)/.test(w) ? 'a ' : /^(hour|honest)|^[aeiou]/i.test(w) ? 'an ' : 'a ') + w;

  /* ---------- verbal analogies ----------
     a : b :: c : answer | four wrong words | the sentence that links them. $ = the word, @ = a/an + the word */
  const SAME = '$1 means about the same as $2', OPP = '$1 is the opposite of $2';
  const V = [
    ['puppy:dog:kitten:cat|mouse,paw,milk,rabbit|@1 grows up to be @2', `hot:cold:up:down|high,sky,over,tall|${OPP}`, 'bird:nest:bee:hive|honey,wing,flower,sting|@1 lives in @2', 'finger:hand:toe:foot|shoe,ankle,nail,sock|@1 is part of @2', 'pencil:write:broom:sweep|floor,bucket,wood,handle|you use @1 to $2',
      'cow:milk:hen:eggs|barn,farm,chick,corn|a farmer gets $2 from @1', `day:night:summer:winter|spring,sun,warm,July|${OPP}`, 'car:road:train:track|station,wheel,ticket,engine|@1 travels on @2', 'ear:hear:eye:see|eyebrow,glasses,face,color|you use your $1 to $2', 'red:color:circle:shape|round,square,line,ball|$1 is a kind of $2'],
    ['author:book:painter:painting|brush,museum,color,frame|@1 creates @2', 'fish:swim:bird:fly|feather,wing,sky,beak|the way @1 gets around is to $2', 'glove:hand:sock:foot|shoe,wool,knee,drawer|@1 is worn on your $2', 'teacher:school:chef:kitchen|food,stove,apron,recipe|@1 works in @2', `wide:narrow:deep:shallow|ocean,low,dark,hole|${OPP}`,
      'petal:flower:page:book|paper,word,write,read|@1 is part of @2', 'thermometer:temperature:clock:time|hands,wall,alarm,number|@1 measures $2', `happy:glad:angry:mad|calm,sad,face,kind|${SAME}`, 'wolves:pack:sheep:flock|wool,lamb,farm,goat|a group of $1 is called @2', 'oak:tree:rose:flower|thorn,red,garden,leaf|@1 is a kind of $2'],
    ['caterpillar:butterfly:tadpole:frog|fish,pond,snail,turtle|@1 turns into @2', 'captain:ship:pilot:airplane|airport,sky,wing,passenger|@1 steers @2', `generous:selfish:brave:cowardly|hero,strong,bold,lion|${OPP}`, 'map:traveler:recipe:cook|food,kitchen,cake,spoon|@1 guides @2', 'flour:bread:grapes:juice|vines,purple,fruit,seeds|$1 can be used to make $2',
      'inch:length:ounce:weight|pound,scale,ton,heavy|@1 is a unit of $2', 'drizzle:downpour:breeze:gale|air,kite,cool,calm|@1 is a much weaker version of @2', 'lion:den:spider:web|fly,leg,insect,silk|@1 lives in @2', 'hungry:eat:tired:sleep|bed,night,yawn,pillow|when you are $1, you need to $2', 'triangle:three:pentagon:five|six,shape,side,four|@1 has $2 sides'],
    ['drought:rain:famine:food|hunger,farm,desert,crowd|@1 happens when there is not enough $2', 'sculptor:marble:weaver:yarn|loom,blanket,pattern,hands|@1 makes things out of $2', 'ancient:old:enormous:big|tiny,whale,heavy,wide|$1 means very $2', 'key:lock:password:account|letters,secret,keyboard,typing|@1 opens @2', 'forest:trees:library:books|quiet,building,reader,librarian|@1 is a place filled with $2',
      `cautious:careless:polite:rude|manners,kind,quiet,proud|${OPP}`, 'seed:plant:egg:chicken|nest,shell,yolk,farmer|@1 can grow into @2', 'judge:court:doctor:hospital|medicine,nurse,patient,illness|@1 works in @2', 'umbrellas:rain:blankets:cold|bed,wool,sleep,pillow|$1 protect you from the $2', 'day:week:month:year|January,calendar,birthday,hour|@1 is one part of @2'],
    ['novel:chapter:play:act|stage,actor,theater,script|@1 is split into sections, and each one is called @2', `reluctant:eager:scarce:plentiful|rare,hidden,empty,tiny|${OPP}`, 'astronomer:stars:botanist:plants|animals,rocks,weather,medicine|@1 studies $2', 'freeze:ice:boil:steam|stove,pot,kettle,heat|when you $1 water, it becomes $2', 'compass:direction:ruler:length|wood,inch,straight,school|@1 is used to find $2',
      'student:teacher:athlete:coach|uniform,medal,stadium,game|@1 learns from @2', 'exhausted:tired:starving:hungry|food,full,thirsty,meal|$1 means very $2', 'orchard:apples:vineyard:grapes|wine,fences,farmers,hills|@1 is a place for growing $2', 'conductor:orchestra:director:movie|camera,ticket,screen,popcorn|@1 is in charge of @2', 'telescope:distant:microscope:tiny|round,glass,loud,old|@1 helps you see things that are $2'],
    ['archipelago:islands:constellation:stars|night,moon,telescope,darkness|@1 is a group of $2', 'prologue:beginning:epilogue:end|middle,author,story,title|@1 comes at the $2 of a book', `benevolent:kind:hostile:unfriendly|shy,peaceful,honest,lonely|${SAME}`, 'carpenter:wood:mason:stone|jar,wall,house,roof|@1 builds with $2', `expand:shrink:ascend:descend|climb,mountain,stairs,arrive|${OPP}`,
      'nocturnal:night:diurnal:day|sleep,owl,year,dark|$1 animals are active during the $2', 'herbivore:plants:carnivore:meat|teeth,lions,hunting,grass|@1 eats $2', 'fragile:break:flexible:bend|rubber,stiff,hold,lose|something $1 is easy to $2', 'decade:ten:century:one hundred|twenty,one thousand,fifty,twelve|@1 lasts $2 years', 'lava:volcano:water:geyser|lake,cloud,glacier,beach|$1 shoots up out of @2'],
    [`meticulous:careful:candid:honest|secret,sweet,cautious,famous|${SAME}`, 'ornithologist:birds:entomologist:insects|words,fossils,reptiles,oceans|@1 studies $2', `abundant:scarce:transparent:opaque|clear,window,glass,thin|${OPP}`, 'anchor:boat:brake:car|stop,pedal,driver,road|@1 keeps @2 from moving', 'ripple:wave:hill:mountain|valley,grass,climb,river|@1 is like a small version of @2',
      'atlas:maps:dictionary:definitions|libraries,stories,songs,recipes|@1 is a book full of $2', 'monarch:kingdom:mayor:city|president,vote,hall,law|@1 leads @2', 'heal:wound:repair:damage|tool,fix,mechanic,new|to $1 is to make the $2 go away', 'yawn:boredom:shiver:cold|sweater,ice,coat,shake|@1 is a sign of $2', 'soldier:army:sailor:navy|ocean,captain,port,sail|@1 serves in the $2'],
    ['famished:hungry:terrified:scared|brave,monster,calm,surprised|$1 means very $2', 'symphony:composer:blueprint:architect|building,paper,ruler,plumber|@1 is created by @2', 'optimist:hopeful:pessimist:gloomy|cheerful,curious,doctor,patient|@1 is usually $2', 'amplify:loudness:magnify:size|glass,lens,small,science|to $1 is to increase $2', `prudent:reckless:humble:arrogant|modest,poor,quiet,shy|${OPP}`,
      'rehearsal:performance:draft:final copy|pencil,eraser,writer,paper|@1 comes before @2 so you can improve', 'barometer:pressure:speedometer:speed|car,distance,mile,driver|@1 measures $2', 'referee:game:moderator:debate|microphone,audience,winner,opinion|@1 keeps things fair during @2', 'translucent:light:porous:water|sponge,rock,hard,dark|something $1 lets $2 pass through', 'novice:expert:sapling:tree|branch,leaf,soil,wood|with time, @1 can become @2']];
  const link = (t, x, y) => cap(t.replace(/([@$])([12])/g, (_, k, n) => (w => (k === '@' ? art(w) : w))(n === '1' ? x : y)));
  const verbal = (r, src) => {
    const [head, bad, t] = src.split('|'), [a, b, c, d] = head.split(':');
    const choices = mix(r, [d, ...bad.split(',')]), answer = choices.indexOf(d);
    return { kind: 'verbal', ask: { a, b, c }, choices, answer,
      rule: [`Make a sentence that links the first pair: “${link(t, a, b)}.”`, `Use the same sentence for the second pair: “${link(t, c, d)}.”`],
      why: choices.map(w => (w === d ? '' : `Try your word in the sentence: “${link(t, c, w)}.” That does not work.`)) };
  };

  /* ---------- number analogies ----------
     A rule is a list of steps, such as [['×', 3], ['+', 1]] */
  const run = (n, steps) => steps.reduce((v, [o, k]) => (o === '+' ? v + k : o === '−' ? v - k : o === '×' ? v * k : o === '÷' ? v / k : v * v), n);
  const nice = v => String(Math.round(v * 100) / 100);
  const words = steps => steps.map(([o, k]) => ({ '+': `add ${k}`, '−': `subtract ${k}`, '×': k === 2 ? 'double it' : `multiply by ${k}`, '÷': k === 2 ? 'take half' : `divide by ${k}`, '²': 'multiply the number by itself' }[o])).join(', then ');
  const chain = (n, steps) => { let v = n; return steps.map(([o, k]) => { const p = v; v = run(v, [[o, k]]); return o === '²' ? `${nice(p)} × ${nice(p)} = ${nice(v)}` : `${nice(p)} ${o} ${nice(k)} = ${nice(v)}`; }).join(', then '); };
  const N = [
    r => [[['+', 2 + ~~(r() * 8)]], [['−', 2 + ~~(r() * 7)]], [['×', 2]], [['+', 10]]],
    r => [[['+', 11 + ~~(r() * 14)]], [['−', 9 + ~~(r() * 11)]], [['×', 3 + ~~(r() * 3)]], [['÷', 2]]],
    r => [[['×', 6 + ~~(r() * 4)]], [['÷', 3 + ~~(r() * 4)]], [['+', 25 + ~~(r() * 30)]], [['−', 15 + ~~(r() * 20)]], [['×', 2], ['+', 1]]],
    r => [[['×', 2], ['+', 1 + ~~(r() * 6)]], [['×', 2], ['−', 1 + ~~(r() * 4)]], [['÷', 2], ['+', 1 + ~~(r() * 5)]], [['×', 3], ['−', 1]], [['÷', 7 + ~~(r() * 3)]]],
    r => [[['×', 3], ['+', 1 + ~~(r() * 6)]], [['×', 4], ['−', 1 + ~~(r() * 5)]], [['+', 1.5]], [['÷', 3], ['+', 2 + ~~(r() * 4)]], [['+', 2], ['×', 3]]],
    r => [[['²', 0]], [['×', 5], ['−', 2 + ~~(r() * 5)]], [['+', 1 + ~~(r() * 4)], ['×', 4]], [['÷', 4], ['×', 3]], [['÷', 2], ['−', 1 + ~~(r() * 3)]], [['−', 2.5]]],
    r => [[['²', 0], ['+', 1 + ~~(r() * 3)]], [['÷', 3], ['×', 2]], [['×', 1.5]], [['−', 1 + ~~(r() * 3)], ['×', 5]], [['×', 6], ['+', 3 + ~~(r() * 5)]], [['÷', 5], ['+', 6]]],
    r => [[['²', 0], ['−', 1 + ~~(r() * 4)]], [['÷', 4], ['×', 3], ['+', 1]], [['×', 2.5]], [['×', 7], ['−', 4 + ~~(r() * 5)]], [['+', 3], ['×', 6]], [['÷', 6], ['×', 5]], [['²', 0], ['×', 2]]]];
  const number = (r, steps) => {
    const div = steps.filter(s => s[0] === '÷').reduce((a, s) => a * s[1], 1) * (steps.some(s => s[0] === '×' && s[1] % 1) ? 2 : 1), sq = steps[0][0] === '²';
    for (let guard = 0; guard < 600; guard++) {
      const span = sq ? 9 : div > 1 ? Math.max(6, Math.round(60 / div)) : steps[0][0] === '−' ? 40 : steps.some(s => s[0] === '×') ? 11 : 30;
      const low = steps[0][0] === '−' ? Math.ceil(steps[0][1]) + 1 : 2;
      const xs = mix(r, Array.from({ length: span }, (_, i) => (low + i) * div)).slice(0, 3), ys = xs.map(x => run(x, steps)), d = ys[2];
      if (ys.some(y => y <= 0 || y > 999) || xs.some((x, i) => x === ys[i]) || Math.abs(xs[0] - xs[1]) < div * 2) continue;
      // Any other sensible rule that also fits both examples must not lead to one of the choices.
      const ban = new Set(), sl = (ys[1] - ys[0]) / (xs[1] - xs[0]); ban.add(nice(ys[0] + sl * (xs[2] - xs[0])));
      if (Math.abs(ys[0] - xs[0] ** 2 - ys[1] + xs[1] ** 2) < 1e-9) ban.add(nice(xs[2] ** 2 + ys[0] - xs[0] ** 2));
      if (Math.abs(ys[0] / xs[0] - xs[0] - ys[1] / xs[1] + xs[1]) < 1e-9) ban.add(nice(xs[2] * (xs[2] + ys[0] / xs[0] - xs[0])));
      if (Math.abs(ys[0] / xs[0] ** 2 - ys[1] / xs[1] ** 2) < 1e-9) ban.add(nice(ys[0] / xs[0] ** 2 * xs[2] ** 2));
      ban.delete(nice(d));
      const opts = new Map(), put = (v, w) => { const k = nice(v); if (v > 0 && k !== nice(d) && !ban.has(k) && !opts.has(k) && opts.size < 4) opts.set(k, w); };
      const right = `Use the rule on ${nice(xs[2])}: ${chain(xs[2], steps)}.`;
      const diff = ys[1] - xs[1], times = ys[1] / xs[1], slips = [];
      if (Math.abs(diff - (ys[0] - xs[0])) > 1e-9) slips.push([xs[2] + diff, `You ${diff > 0 ? 'added' : 'subtracted'} ${nice(Math.abs(diff))}. That fits ${nice(xs[1])} → ${nice(ys[1])}, but ${nice(xs[0])} ${diff > 0 ? '+' : '−'} ${nice(Math.abs(diff))} is ${nice(xs[0] + diff)}, not ${nice(ys[0])}.`]);
      if (Math.abs(times - ys[0] / xs[0]) > 1e-9 && Number.isInteger(times) && times > 1) slips.push([xs[2] * times, `You multiplied by ${times}. That fits ${nice(xs[1])} → ${nice(ys[1])}, but ${nice(xs[0])} × ${times} is ${nice(xs[0] * times)}, not ${nice(ys[0])}.`]);
      if (steps.length > 1) slips.push([run(xs[2], steps.slice(0, -1)), `You did the first part of the rule and stopped. There is one more step. ${right}`]);
      mix(r, slips).forEach(s => { if (s[0] === Math.round(s[0] * 2) / 2) put(...s); });
      const f = d % 1 ? 0.5 : 1;
      mix(r, [f, -f, 2 * f, -2 * f, 10, -10, 3, -3]).forEach(e => put(d + e, `Very close! Check the last step again. ${right}`));
      if (opts.size < 4) continue;
      const choices = mix(r, [nice(d), ...opts.keys()]);
      return { kind: 'number', ask: { p: [[nice(xs[0]), nice(ys[0])], [nice(xs[1]), nice(ys[1])]], x: nice(xs[2]) }, choices, answer: choices.indexOf(nice(d)),
        rule: [`Find one rule that works for both pairs: ${words(steps)}.`, `Check it: ${chain(xs[0], steps)}. And ${chain(xs[1], steps)}.`, right],
        why: choices.map(c => opts.get(c) || '') };
    }
    throw new Error('no number question for ' + words(steps));
  };

  /* ---------- figure matrices ----------
     A figure: s shape, f filling, z size (1 small, 2 big), r turn in degrees, n how many, i shape inside */
  const FILL = { empty: 'empty', dots: 'dotted', stripe: 'striped', solid: 'solid' }, SOLID = ['circle', 'square', 'hexagon', 'diamond', 'triangle'], TURN = ['arrow', 'heart', 'half circle', 'flag', 'triangle'];
  const ALL = ['circle', 'square', 'hexagon', 'diamond', 'triangle', 'star', 'heart', 'half circle'], INNER = ['circle', 'square', 'star', 'triangle', 'heart'];
  const fig = o => ({ s: 'circle', f: 'empty', z: 2, r: 0, n: 1, i: null, ...o });
  const deg = r => ((r % 360) + 360) % 360;
  const sig = c => [c.s, c.f, c.z, TURN.includes(c.s) ? deg(c.r) : 0, c.n, c.i].join('|');
  const turn = d => ({ 90: 'a quarter turn to the right', 180: 'a half turn', 270: 'a quarter turn to the left' }[deg(d)]);
  // What is wrong with choice c, when the answer is d?
  const diff = (c, d) => {
    const o = [];
    if (c.s !== d.s && c.s === d.i && c.i === d.s) return `The ${d.s} should be on the outside, with the ${d.i} inside it.`;
    if (c.s !== d.s) o.push(`the shape should be ${art(d.s)}, not ${art(c.s)}`);
    if (c.f !== d.f) o.push(`it should be ${FILL[d.f]}, not ${FILL[c.f]}`);
    if (c.n !== d.n) o.push(`there should be ${d.n}, not ${c.n}`);
    if (c.z !== d.z) o.push(`it should be ${d.z === 1 ? 'small' : 'big'}, not ${c.z === 1 ? 'small' : 'big'}`);
    if (c.s === d.s && TURN.includes(c.s) && deg(c.r - d.r)) o.push('it is turned the wrong way');
    if (c.i !== d.i) o.push(d.i ? (c.i ? `the shape inside should be ${art(d.i)}` : `it needs ${art(d.i)} inside`) : 'there should be nothing inside');
    return `Look closely: ${o.join(', and ')}.`;
  };
  const finish = (r, cells, D, wrong, rule) => {
    const seen = new Set([sig(D)]), opts = [];
    const add = l => { for (const w of l) { const k = sig(w); if (!seen.has(k) && opts.length < 4) { seen.add(k); opts.push(w); } } };
    add(wrong);
    add(mix(r, [...Object.keys(FILL).map(f => ({ ...D, f })), ...(D.i || D.z === 1 ? [] : [1, 2, 3, 4].map(n => ({ ...D, n }))), ...(D.i ? SOLID : ALL).filter(s => s !== D.i).map(s => ({ ...D, s, r: 0 }))]));
    const choices = mix(r, [D, ...opts]);
    return { kind: 'figure', ask: { cells, w: cells.length === 3 ? 2 : 3 }, choices, answer: choices.indexOf(D), rule, why: choices.map(c => (c === D ? '' : diff(c, D))) };
  };
  // 2 by 2: whatever happens from the first to the second picture also happens in the row below
  const pair = (r, ch, extra) => {
    if (ch[0] === 'swap') {
      const [a, b] = mix(r, SOLID), [c, d] = mix(r, SOLID.filter(s => s !== a && s !== b)), A = fig({ s: a, i: b }), B = fig({ s: b, i: a }), C = fig({ s: c, i: d }), D = fig({ s: d, i: c });
      return finish(r, [A, B, C], D, [C, ...mix(r, [{ ...D, i: null }, { ...D, i: a }, { ...D, i: b }, { ...D, f: 'stripe' }])], ['Look at the top row. The inside shape and the outside shape trade places.', `Do the same below. The ${d} moves outside and the ${c} moves inside.`]);
    }
    const pool = mix(r, ch.includes('r') ? TURN : ch.includes('i') ? SOLID : ALL), [f1, f2, f3] = mix(r, Object.keys(FILL));
    const A = fig({ s: pool[0], f: f1, r: ch.includes('r') ? pick(r, [0, 90, 180, 270]) : 0 }), B = { ...A }, say = [], d = pick(r, [90, 180, 270]);
    if (ch.includes('f')) { B.f = f2; say.push(`goes from ${FILL[f1]} to ${FILL[f2]}`); }
    if (ch.includes('n')) { A.n = pick(r, [1, 2]); B.n = A.n + pick(r, [1, 2]); say.push(`goes from ${A.n} to ${B.n}`); }
    if (ch.includes('z')) { A.z = pick(r, [1, 2]); B.z = 3 - A.z; say.push(`gets ${B.z === 1 ? 'smaller' : 'bigger'}`); }
    if (ch.includes('r')) { B.r = A.r + d; say.push(`makes ${turn(d)}`); }
    if (ch.includes('i')) { B.i = pick(r, INNER.filter(s => s !== pool[0] && s !== pool[1])); say.push(`gets ${art(B.i)} inside`); }
    const C = { ...A, s: pool[1] }; if (extra && !ch.includes('f')) C.f = f3; if (ch.includes('r') && extra) C.r = A.r + pick(r, [0, 90, 180]);
    const D = { ...C }; ch.forEach(k => { D[k] = k === 'r' ? C.r + d : B[k]; });
    const wrong = mix(r, [C, ...ch.map(k => ({ ...D, [k]: C[k] })), { ...D, s: A.s }, ...(ch.includes('r') ? [{ ...D, r: D.r + 90 }, { ...D, r: D.r + 180 }, { ...D, r: D.r + 270 }] : []), ...(ch.includes('n') ? [{ ...D, n: D.n === 4 ? 3 : D.n + 1 }] : []), ...(ch.includes('i') ? INNER.filter(s => s !== D.s).map(i => ({ ...D, i })) : [])]);
    return finish(r, [A, B, C], D, wrong, [`Look at the top row. The ${A.s} ${say.join(' and ')}.`, `Make the same change to the ${C.s} below.`]);
  };
  // 3 by 3: one thing changes going down, other things change going across
  const grid = (r, ch, latin) => {
    const S = mix(r, ch.includes('r') ? TURN : ALL).slice(0, 3), Fs = mix(r, Object.keys(FILL)).slice(0, 3), base = pick(r, Object.keys(FILL)), up = pick(r, [[1, 2, 3], [3, 2, 1], [2, 3, 4]]), r0 = pick(r, [0, 90, 180, 270]), d = pick(r, [90, 270]);
    const cell = (y, x) => fig({ s: S[latin ? (x + y) % 3 : y], f: ch.includes('f') ? Fs[latin ? (x + 2 * y) % 3 : x] : base, n: ch.includes('n') ? up[x] : 1, r: ch.includes('r') ? r0 + x * d : 0 });
    const all = [0, 1, 2].flatMap(y => [0, 1, 2].map(x => cell(y, x))), D = all.pop(), say = [];
    if (ch.includes('f') && !latin) say.push(`the filling goes ${Fs.map(f => FILL[f]).join(', ')}`);
    if (ch.includes('n')) say.push(`the number goes ${up.join(', ')}`);
    if (ch.includes('r')) say.push(`the shape makes ${turn(d)} each time`);
    const rule = latin ? [`Every row has one ${S[0]}, one ${S[1]} and one ${S[2]}. The last row still needs ${art(D.s)}.`, ...(ch.includes('f') ? [`Every row also has one ${FILL[Fs[0]]}, one ${FILL[Fs[1]]} and one ${FILL[Fs[2]]} picture. The last row still needs the ${FILL[D.f]} one.`] : [])] : [`Each row keeps the same shape, so the last one is ${art(D.s)}.`];
    if (say.length) rule.push(`Going across, ${say.join(', and ')}.`);
    const wrong = mix(r, [all[7], all[5], all[6], all[2], all[4], ...(ch.includes('r') ? [{ ...D, r: D.r + 180 }] : []), ...(ch.includes('n') ? [{ ...D, n: D.n === 4 ? 3 : D.n + 1 }] : []), ...Fs.map(f => ({ ...D, f }))]);
    return finish(r, all, D, wrong, rule);
  };
  const G = [
    r => [['f'], ['z'], ['n'], ['r'], ['f'], ['i']].map(c => pair(r, c)),
    r => [['r'], ['i'], ['n'], ['f', 'z'], ['z'], ['f']].map(c => pair(r, c, true)),
    r => [['f', 'z'], ['f', 'n'], ['r'], ['swap'], ['i', 'z'], ['r', 'f']].map(c => pair(r, c, true)),
    r => [...[['r', 'f'], ['swap'], ['n', 'f'], ['i', 'f']].map(c => pair(r, c, true)), grid(r, ['f']), grid(r, ['n'])],
    r => [...[['r', 'z'], ['i', 'f', 'z'], ['swap']].map(c => pair(r, c, true)), grid(r, ['f']), grid(r, ['r']), grid(r, ['n', 'f'])],
    r => [...[['r', 'f', 'z'], ['i', 'f', 'z']].map(c => pair(r, c, true)), grid(r, ['n', 'f']), grid(r, ['r', 'f']), grid(r, ['f'], true), grid(r, ['n'], true)],
    r => [...[['r', 'f', 'z'], ['swap']].map(c => pair(r, c, true)), grid(r, ['r', 'f']), grid(r, ['f'], true), grid(r, ['n', 'f']), grid(r, ['r'], true)],
    r => [...[['r', 'f', 'z']].map(c => pair(r, c, true)), grid(r, ['r', 'n']), grid(r, ['f'], true), grid(r, ['n', 'f'], true), grid(r, ['r', 'f'], true), grid(r, ['r', 'n', 'f'])]];

  const makeLevel = (l, seed) => {
    const r = rng(seed * 97 + l * 7919 + 13), rules = [];
    while (rules.length < 7) rules.push(...mix(r, N[l](r)));
    return [...mix(r, V[l]).slice(0, 7).map(s => verbal(r, s)), ...rules.slice(0, 7).map(s => number(r, s)), ...mix(r, G[l](r))];
  };

  // Drawing a figure in a 100 by 100 box. The page supplies the patterns #dots and #stripe.
  const P = { circle: 'M0 -34A34 34 0 1 1 0 34A34 34 0 1 1 0 -34Z', square: 'M-31 -31H31V31H-31Z', hexagon: 'M-18 -32H18L37 0L18 32H-18L-37 0Z', diamond: 'M0 -40L28 0L0 40L-28 0Z', triangle: 'M0 -36L37 30H-37Z', star: 'M0 -38L10 -13L37 -12L16 5L23 31L0 16L-23 31L-16 5L-37 -12L-10 -13Z',
    heart: 'M0 34C-46 4 -40 -34 -18 -34C-6 -34 0 -24 0 -18C0 -24 6 -34 18 -34C40 -34 46 4 0 34Z', 'half circle': 'M-38 16A38 38 0 0 1 38 16Z', arrow: 'M0 -40L32 -4H13V38H-13V-4H-32Z', flag: 'M-22 -40H34L20 -20L34 0H-12V40H-22Z' };
  const paint = { empty: '#fff', dots: 'url(#dots)', stripe: 'url(#stripe)', solid: '#5b3fc4' };
  const svg = c => {
    const one = (x, y, k) => `<g transform="translate(${x} ${y}) rotate(${c.r}) scale(${k})"><path d="${P[c.s]}" fill="${paint[c.f]}" stroke="#241c4a" stroke-width="${3.4 / k}" stroke-linejoin="round"/>${c.i ? `<path transform="translate(0 ${c.s === 'triangle' ? 9 : 0}) scale(${c.s === 'triangle' ? 0.36 : 0.46})" d="${P[c.i]}" fill="${c.f === 'solid' ? '#fff' : '#ff6b4a'}" stroke="#241c4a" stroke-width="${6 / k}" stroke-linejoin="round"/>` : ''}</g>`;
    const at = { 1: [[50, 50]], 2: [[27, 50], [73, 50]], 3: [[50, 27], [27, 73], [73, 73]], 4: [[27, 27], [73, 27], [27, 73], [73, 73]] }[c.n], k = c.n > 1 ? 0.54 : c.z === 1 ? 0.56 : 1.08;
    return `<svg viewBox="0 0 100 100" aria-hidden="true">${at.map(([x, y]) => one(x, y, k)).join('')}</svg>`;
  };
  const tell = c => [c.z === 1 && 'small', FILL[c.f], c.n > 1 ? `${c.n} ${c.s}s` : c.s, TURN.includes(c.s) && deg(c.r) && `turned ${deg(c.r)} degrees`, c.i && `with ${art(c.i)} inside`].filter(Boolean).join(' ');
  globalThis.GateQ = { makeLevel, V, run, sig, svg, tell, mix, rng };
})();
