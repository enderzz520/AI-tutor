const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JOBS, WRITING_UNITS, WRITING_PICTURES } = require('../writing-data.js');
const { DRILLS } = require('../writing-drills.js');
const { ASPECTS, wordsOf } = require('../writing-check.js');
const W = require('../writing.js');
const C = require('../core.js');
const { pretendChild, seeded } = require('../tools/pretend-child.js');

const DAY = '2026-10-05', POINT = 'mt_9P9o6d0Qm3';
const piece = (unit, more) => ({ ...W.newPiece(unit, 1.8e12, seeded(3)), ...more });

const READ = WRITING_UNITS.filter(u => !u.stage), ALONE = WRITING_UNITS.filter(u => u.stage);
test('24 units, opinions and stories taking turns, less and less help. The first six are where they were', () => {
  assert.deepEqual(WRITING_UNITS.slice(0, 6).map(u => u.id), ['snail', 'boot', 'cushions', 'cake', 'tree', 'goat']);
  assert.deepEqual(WRITING_UNITS.map(u => u.kind), Array.from({ length: 24 }, (_, i) => i % 2 ? 'story' : 'opinion'));
  assert.deepEqual(WRITING_UNITS.map(u => u.stage ?? 1), [...Array(10).fill(1), ...Array(8).fill(2), ...Array(6).fill(3)]);
  assert.deepEqual(READ.map(u => u.own ?? 0), [0, 0, 0, 0, 0, 0, 1, 1, 2, 2], 'less is given from unit to unit');
  assert.deepEqual(READ.map(u => u.level), [1, 1, 2, 2, 3, 3, 3, 3, 3, 3]);
  assert.equal(new Set(WRITING_UNITS.map(u => u.id)).size, 24);
  for (const u of READ) {
    const lines = u.model.flatMap(p => p.lines), size = { 1: [3, 3], 2: [8, 8], 3: [7, 10] }[u.level], paragraphs = u.model.filter(p => p.para).length;
    assert.ok(/^[a-z0-9]{1,20}$/.test(u.id) && lines.length >= size[0] && lines.length <= size[1] && u.model.length >= 3 && u.model.length <= 5, u.id);
    assert.equal(paragraphs, u.level === 3 ? 3 : 0, u.id);
    assert.ok(u.model.every(p => JOBS[p.job]) && u.model.at(-1).job === 'end' && /^Write .+\.$/.test(u.ask));
    for (const [text, tip] of lines) { assert.match(text, /[.!?]”?$|” ?said Grandpa\.$/); assert.match(tip, /[.!]$/); assert.ok(text.split(' ').length <= 18, text); }
    for (const t of u.topics) {
      if (u.own === 2) { assert.ok(u.kind === 'story' ? t.who.length === 3 && t.where.length === 3 && !t.problems : t.sides.length === 2 && t.sides.every(s => s.say && s.idea && !s.reasons)); continue; }
      if (u.kind === 'story') assert.deepEqual([t.who.length, t.where.length, t.problems.length, t.flat.length], [3, 3, 3, 2]);
      else assert.deepEqual([t.sides.length, ...t.sides.map(s => s.reasons.length), t.off.length], [2, 3, 3, 2]);
      assert.notEqual(t.ask, u.title);
      const all = u.kind === 'story' ? [...t.problems, ...t.flat] : [...t.sides.flatMap(s => [s.idea, ...s.reasons]), ...t.off];
      assert.equal(new Set(all).size, all.length);
      for (const s of all) assert.match(s, /^[A-Z].*\.$/);
    }
    if (u.kind === 'opinion') assert.equal(u.topics.length, 2);
  }
  for (const u of ALONE) {
    assert.ok(u.prompt && /[.?]$/.test(u.prompt) && /^(Write|What|Who|Persuade) .+[.?]$/.test(u.ask) && !u.model && !u.topics, u.id);
    if (u.stage === 2) assert.ok(u.hints.length === 3 && u.hints.every(h => /[.?]$/.test(h))); else assert.ok(!u.hints);
    if (u.picture) assert.match(WRITING_PICTURES[u.picture], /^<svg [^>]*aria-label=/);
    const jobs = u.sample.map(s => s[0]), n = wordsOf(u.sample.map(s => s[1]).join(' ')).length;
    assert.deepEqual([jobs[0], jobs.at(-1)], [u.kind === 'story' ? 'start' : 'idea', 'end'], u.id);
    assert.ok(jobs.length >= 4 && n >= 60 && n <= 215, `${u.id} ${n}`); assert.match(u.notice, /[.]$/);
  }
  const words = ['writing-data.js', 'writing-drills.js', 'writing-pairs.js', 'writing-models.js'].map(f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8')).join('\n').replace(/^\/\/.*$/gm, '').replace(/(title|name): '[^']*'/g, '');
  assert.ok(!/[a-z]'[a-z]/.test(words.replace(/'[^'\n]*'/g, "''")) && !/\b(colors?|favorite|center|math|gray|mom)\b/i.test(words));
  const names = words.match(/(?<=[a-z,] )(?!Mum|Dad|Nan|Grand|Monday|Tuesday|Wednesday|Friday|Saturday|Sunday|Yes|No|Tell|Look|I\b)[A-Z][a-z]{2,}(?= [a-z]|[.!’])/g) ?? [];
  for (const name of new Set(names)) assert.ok(['Ben', 'Tom', 'Sam', 'Max', 'Emma', 'Jack', 'Grace', 'Ruby'].includes(name), name);
});

test('one text from beginning to end, for every unit, topic and side', () => {
  for (const u of READ) for (const topic of u.topics.keys()) for (const side of [0, 1]) {
    const s = C.newState(), p = piece(u.id);
    s.writing.push(p);
    const cards = W.cardsOf(p); assert.deepEqual([...cards].sort(), [...u.model.keys()]); assert.notDeepEqual(cards, [...u.model.keys()]);
    for (const i of u.model.keys()) W.placeCard(p, i, s, DAY);
    assert.deepEqual(s.topics[POINT], { level: 1, run: 0, stage: 1, due: C.addDays(DAY, 3) });
    W.finishStep(p, s, DAY); assert.deepEqual([p.step, p.at], [2, 0]);
    const asks = W.asksOf(p); assert.equal(asks.length, 2);
    if (u.kind === 'story') Object.assign(p, { who: 2, where: side }); else Object.assign(p, { topic, side });
    p.at = 2;
    if (u.own === 2) { p.at = 3; const help = W.planHelp(p); assert.ok(help.length === 4 && help.every(h => /^[A-Z].*[.?]$/.test(h)) && help.filter(h => h.includes('?')).length === 3, help.join()); continue; }
    const all = W.choicesOf(p), good = [...all.keys()].filter(i => !all[i].why); assert.deepEqual([all.length, good.length], u.kind === 'story' ? [5, 3] : [8, 3]);
    W.checkPicks(p, s, DAY); assert.equal(p.at, 2, 'nothing picked');
    for (const i of good.slice(0, W.picksNeeded(p))) W.togglePick(p, i);
    W.checkPicks(p, s, DAY); assert.equal(p.at, 3);
    const help = W.planHelp(p); assert.ok(help.length === 4 && help.every(h => /^[A-Z].*[.?]$/.test(h)), help.join());
    for (const step of [2, 3, 4]) { assert.equal(p.step, step); assert.equal(p.date, null); W.finishStep(p, s, DAY); }
    assert.equal(p.date, DAY);
    assert.deepEqual(s.log.map(e => [e.door, e.done, e.wrong]), Array(4).fill(['write', true, undefined]));
    assert.equal(s.topics[POINT].stage, 1, 'only moves again when it is due');
    assert.deepEqual(C.importBackup(C.exportBackup(s)).writing, [p]);
  }
});

test('a slip in the order or the picks counts, and is told', () => {
  const s = C.newState(), p = piece('snail');
  s.writing.push(p);
  for (let i = 0; i < 150; i++) W.placeCard(p, 2, s, DAY);
  assert.deepEqual([p.placed, p.slips, p.missed], [0, 2, true]);
  C.importBackup(C.exportBackup(s)); // a child who taps wrong 150 times still has readable records
  for (const i of [0, 1, 2]) W.placeCard(p, i, s, DAY);
  assert.deepEqual([s.topics[POINT].stage, s.topics[POINT].due, s.log[0].wrong], [0, DAY, [POINT]]);
  W.finishStep(p, s, DAY); assert.equal(p.missed, false);
  Object.assign(p, { topic: 0, side: 1, at: 2 });
  const why = W.choicesOf(p).map(c => c.why); assert.deepEqual([why[0], why[3], why[6]], ['This helps the other side.', '', 'True, but it does not help.']);
  for (const i of [6, 0, 3]) W.togglePick(p, i);
  assert.deepEqual(p.picks, [0, 3], 'two at most');
  W.checkPicks(p, s, DAY); assert.deepEqual([p.at, p.crossed, p.picks], [2, [0], [3]]);
  W.togglePick(p, 0); assert.deepEqual(p.picks, [3], 'a crossed one stays out');
  W.togglePick(p, 5); W.checkPicks(p, s, DAY); assert.equal(p.at, 3); assert.equal(s.topics[POINT].stage, 0);
});

test('units 11 to 24: from the prompt straight to the plan, without reasons to pick', () => {
  for (const u of ALONE) {
    const s = C.newState(), p = piece(u.id); s.writing.push(p);
    W.finishStep(p, s, DAY); assert.deepEqual([p.step, p.at], [2, 3], u.id); assert.equal(W.planHelp(p).length, 4);
    for (const step of [2, 3, 4]) { assert.equal(p.step, step); W.finishStep(p, s, DAY); }
    assert.equal(p.date, DAY); assert.ok(!s.topics[POINT]); assert.deepEqual(C.importBackup(C.exportBackup(s)).writing, [p]);
  }
});

test('the practices: 13 kinds, 104 questions, all played right and wrong, one right answer each', () => {
  assert.equal(DRILLS.length, 13); assert.equal(new Set(DRILLS.map(d => d.id)).size, 13);
  assert.deepEqual([...new Set(WRITING_UNITS.map(u => u.drill))].sort(), DRILLS.map(d => d.id).sort(), 'each kind belongs to a unit');
  for (const a of ASPECTS) for (const id of Object.values(a.drill)) assert.ok(DRILLS.some(d => d.id === id));
  const seen = new Set();
  for (const d of DRILLS) {
    assert.ok(d.name && d.teach && d.eg.length === 2 && d.find && d.how && d.ask.length === 8 && d.own.length === 2 && d.own.every(o => o.length === 2), d.id);
    for (const [i, q] of d.ask.entries()) {
      const where = `${d.id} ${i}`;
      assert.equal(['pick', 'tap', 'order'].filter(k => q[k]).length, 1, where);
      assert.ok(q.q && q.hint && /[.?!]”?$/.test(q.hint) && /[.?!]$/.test(q.why) && q.q.length < 160, where);
      const key = JSON.stringify([q.q, q.pick, q.tap, q.order]); assert.ok(!seen.has(key), where); seen.add(key);
      if (q.tap) assert.equal([q.tap].flat().join('\n').match(typeof q.tap === 'string' ? /\*[^* ]+\*/g : /^\*/gm).length, 1, where);
      else assert.ok((q.pick ?? q.order).length >= 3 && new Set(q.pick ?? q.order).size === (q.pick ?? q.order).length, where);
      const at = () => { const p = piece('snail', { more: { drill: { id: d.id, from: i < 4 ? 0 : 4, got: Array(i % 4).fill(true), slips: 0, own: false, done: false } } }); assert.equal(W.drillQuestion(p), q); return p; };
      for (const seed of [1, 2, 3]) {
        const bits = W.bitsOf(q, seed), n = q.order?.length ?? 1; assert.equal(bits.filter(b => b.n === 0).length, 1, where); assert.ok(bits.every(b => b.text && !b.text.includes('*')));
        if (q.order) assert.notDeepEqual(bits.map(b => b.n), q.order.map((_, i) => i), 'not in order already');
        const good = at(); for (let k = 0; k < n; k++) assert.equal(W.drillTap(good, k, k), k + 1 < n ? 'part' : 'right'); assert.equal(good.more.drill.got.at(-1), true);
        for (const b of bits.filter(b => b.n)) {
          const p = at(); assert.equal(W.drillTap(p, b.n), 'again'); assert.equal(W.drillTap(p, b.n), 'told'); assert.deepEqual([p.more.drill.got.at(-1), p.more.drill.got.length], [false, i % 4 + 1]);
          const late = at(); W.drillTap(late, b.n); for (let k = 0; k < n; k++) W.drillTap(late, k, k); assert.equal(late.more.drill.got.at(-1), false, 'right on the second try is not right on the first');
        }
      }
    }
  }
});

test('the practice of the next text: the one of the unit, other questions the second time, or what the table asks for', () => {
  const done = (unit, more) => piece(unit, { step: 4, date: DAY, more }), all = n => Object.fromEntries(ASPECTS.map(a => [a.id, n]));
  const p = piece('jobs'), old = drill => done('cushions', { drill: { id: drill, from: 0, got: [true], slips: 0, own: true, done: true } });
  assert.deepEqual([W.chooseDrill([p], p).id, W.chooseDrill([p], p).from], ['example', 0]);
  assert.equal(W.chooseDrill([old('example'), p], p).from, 4); assert.equal(W.chooseDrill([old('example'), old('example'), p], p).from, 0);
  assert.equal(W.chooseDrill([done('tree', { marks: { ...all(2), words: 0 } }), p], p).id, 'words');
  assert.equal(W.chooseDrill([done('tree', { marks: { ...all(1), ideas: 0 } }), p], p).id, 'example'); const s = piece('lost'); assert.equal(W.chooseDrill([done('tree', { marks: { ...all(1), ideas: 0 } }), s], s).id, 'detail');
  assert.equal(W.chooseDrill([done('tree', { marks: all(2) }), p], p).id, 'example', 'all good: the one of the unit');
  assert.equal(W.chooseDrill([done('tree', { marks: { words: 0 } }), p], p).id, 'example', 'half of a table says nothing');
  const { paras, ...six } = all(1); assert.ok(W.marked(done('snail', { marks: six })) && !W.marked(done('tree', { marks: six })), 'three sentences have no paragraphs');
});

test('a few lines are not a text, but whoever wrote is never stopped', () => {
  // One word in joined letters: up and down along the line
  const word = (row, x, wide = 90) => ({ pts: Array.from({ length: 13 }, (_, i) => [x + i * wide / 12, row * 90 + (i % 2 ? 30 : 60)]) }), lines = (...pages) => W.writtenLines(pages);
  // The plan and the own sentence: where the ink is, no longer how many strokes. Before, any eight or four strokes were enough
  const flat = Array.from({ length: 9 }, (_, i) => ({ pts: [[10, 20 + i * 8], [400, 22 + i * 8]] })), dots = Array.from({ length: 9 }, () => ({ pts: [[50, 50], [51, 51]] })), boxes = b => W.fewInBoxes(b);
  assert.ok(boxes([flat, flat, flat, flat]) && boxes([dots, dots, dots, dots]) && boxes([[word(0, 20)], [word(0, 20)], [word(0, 20)], []])); assert.ok(!boxes(Array.from({ length: 4 }, () => [word(0, 20, 60)])), 'one word in every box');
  assert.ok(W.noSentence(flat) && W.noSentence(dots) && W.noSentence([word(0, 10, 600)]), 'one long scribble'); assert.ok(!W.noSentence([word(0, 20), word(0, 130)]));
  assert.equal(lines([]), 0); assert.equal(lines([0, 1, 2].flatMap(r => [word(r, 20), word(r, 130), word(r, 240)])), W.LEAST_LINES, 'three short sentences in joined letters');
  assert.equal(lines([word(0, 20), word(0, 130)], [word(5, 20), word(5, 130)]), 2, 'two pages');
  assert.equal(lines([0, 1, 2, 3, 4, 5].flatMap(r => [20, 40].map(y => ({ pts: [[10, r * 90 + y], [700, r * 90 + y + 4]] })))), 0, '12 strokes across the page are not writing');
  assert.equal(lines(Array.from({ length: 12 }, () => word(2, 300, 60))), 0, 'a scribble in one place'); assert.equal(lines([{ pts: [[5, 5]] }]), 0);
});

// Round five: longer from text to text, and a whole text every two to three weeks. Before: by counting (the third, the sixth, then every second one), so a child who only does Today had one in 60 days
const wrote = (unit, date, stop) => piece(unit, { step: 4, date, more: { mode: 'pen', count: { stop } } }), later = n => addDays(DAY, n);
test('how long the next text is: 4 sentences, 8 sentences, 3 paragraphs. Who wrote it in full goes up at once, else after two texts', () => {
  const next = (...pieces) => { const u = WRITING_UNITS.find(u => u.id === W.nextUnit([wrote('film', DAY, 0), ...pieces], DAY)); return [u.id, W.LENGTHS[W.lengthOf(u)]]; }; // film: a whole text was just done
  assert.deepEqual(next(), ['door', 'a whole text'], 'round six: a whole text comes in twos, the other kind next'); assert.deepEqual(next(wrote('snail', DAY, 4)), ['cake', '8 sentences'], 'one text is enough, and a story after an opinion');
  assert.deepEqual(next(wrote('snail', DAY, 3)), ['boot', '4 sentences']); assert.deepEqual(next(wrote('snail', DAY, 0), wrote('boot', DAY, 1)), ['cushions', '8 sentences'], 'nobody stays at four');
  assert.deepEqual(next(wrote('snail', DAY, 9)), ['goat', '3 paragraphs'], 'who writes a lot'); assert.deepEqual(next(wrote('snail', DAY, 4), wrote('cake', DAY, 8)), ['tree', '3 paragraphs']);
  assert.deepEqual(next(piece('snail', { date: DAY, step: 4, more: { mode: 'type', text: 'I ran. '.repeat(8) } })), ['goat', '3 paragraphs'], 'with the keyboard'); assert.deepEqual(next(wrote('door', DAY, 0), { ...piece('snail'), unit: 'umbrella', step: 4, date: DAY, more: { count: { stop: 8 } } })[1], '3 paragraphs', 'five minutes in one go count, too');
});
test('a whole text like in the test: after the 4 sentences, then every two to three weeks, and all 24 units come', () => {
  assert.ok(!W.testDue([], DAY) && !W.testDue([wrote('snail', DAY, 2)], DAY)); assert.ok(W.testDue([wrote('snail', DAY, 4)], DAY)); assert.ok(W.testDue([wrote('snail', DAY, 1), wrote('boot', DAY, 1)], DAY), 'after two texts at the latest');
  assert.ok(W.testDue([wrote('snail', DAY, 4), wrote('film', DAY, 6)], DAY), 'round six: a whole text is followed by another one');
  const one = [wrote('film', DAY, 6), wrote('door', DAY, 0)]; assert.ok(!W.testDue(one, later(11)) && W.testDue(one, later(12)));
  const pieces = [], order = []; for (let i = 0; i < 60; i++) { const id = W.nextUnit(pieces, later(i * 4)); order.push(id); pieces.push(wrote(id, later(i * 4), 3)); assert.equal(W.openPiece(pieces), null); }
  assert.equal(new Set(order).size, 24); const at = order.flatMap((id, i) => WRITING_UNITS.find(u => u.id === id).stage === 3 ? [i * 4] : []); at.forEach((d, i) => { if (i) assert.equal(d - at[i - 1], i % 2 ? 4 : 12, 'the second of the two comes next, then two to three weeks to the next two'); });
  assert.ok(W.isQuick([], 'film') && !W.isQuick([], 'snail') && !W.isQuick([piece('film', { date: DAY })], 'film'), 'the second time it is the whole test');
  const limits = more => ['think', 'write', 'fix'].map(part => W.limitOf(piece('film', { more }), part) / 60); assert.deepEqual([limits({ quick: true }), limits({})], [[3, 20, 3], [5, 30, 5]]);
  assert.equal(W.openPiece([piece('gone')]), null, 'a unit that is no longer there');
});
test('a text like in a test: the door gives the short test, Today a shorter one that is checked on another day, and what is begun stays as it is', () => {
  const old = () => [wrote('snail', DAY, 4)], begin = (pieces, steps) => W.beginPiece(pieces, 1.8e12, DAY, steps, seeded(3)), move = { id: 'why' };
  const door = old(), p = begin(door, false); assert.deepEqual([p.unit, p.more, door.length, W.testNext(door, DAY)], ['film', { move, quick: true }, 2, true]);
  assert.equal(begin(door, true), p); assert.deepEqual([p.more, door.length], [{ move, quick: true, spent: 0 }, 2], 'only looked at behind the door: Today has the short clock'); assert.equal(W.limitOf(p, 'write'), 900);
  assert.deepEqual(begin(door, false).more, { move, quick: true }, 'and the other way round');
  p.more.clock = { think: 0, write: 5, fix: 0 }; p.step = 3; begin(door, true); assert.ok(p.more.quick && p.step === 3 && !W.testNext(door, DAY), 'half written');
  const today = old(), q = piece('film', { more: { drill: { id: 'marks', from: 0, got: [true], slips: 0, own: false, done: false } } }); today.push(q); begin(today, false); begin(today, true); assert.ok(!q.more.quick && q.more.drill.got.length === 1, 'begun in four steps before this: it stays so');
  const first = []; assert.deepEqual([begin(first, false).unit, first[0].more.quick, first[0].more.drill.id], ['snail', undefined, 'example'], 'the practice goes with the move');
});
test('one thing to get better at for every text: they take turns, and it comes again when a grown-up said “not yet”', () => {
  const run = kind => { const pieces = []; return Array.from({ length: 5 }, () => { const id = W.nextMove(pieces, kind); pieces.push(piece(kind === 'story' ? 'boot' : 'snail', { date: DAY, more: { move: { id } } })); return id; }); };
  assert.deepEqual([run('opinion'), run('story')], [['why', 'detail', 'open', 'verb', 'why'], ['detail', 'open', 'verb', 'detail', 'open']]);
  const last = (id, seen, kind) => W.nextMove([piece('boot', { date: DAY, more: { move: { id, ...(seen !== undefined && { seen }) } } })], kind); assert.deepEqual([last('open', 0, 'story'), last('open', 1, 'story'), last('open', undefined, 'story'), last('why', 0, 'story')], ['open', 'detail', 'detail', 'detail']);
});

test('backups: with the texts, without them, and broken ones', () => {
  const s = pretendChild(DAY); s.writing.push(piece('cake', { step: 3, who: 1, where: 2, picks: [1], ink: ['plan-0', 'page-7'], pages: 8 }));
  C.writingEntry(s, DAY).seconds = 80;
  const back = C.importBackup(C.exportBackup(s)); assert.deepEqual([back.writing, back.log.at(-1)], [s.writing, s.log.at(-1)]);
  assert.deepEqual(C.restartPlacement(s).writing, s.writing);
  const { writing, ...old } = JSON.parse(C.exportBackup(s)); assert.deepEqual(C.importBackup(JSON.stringify(old)).writing, []);
  for (const bad of [{ id: '<b>' }, { unit: '../x' }, { step: 5 }, { ink: ['page-9'] }, { pages: 0 }, { picks: ['1'] }, { date: 'soon' }, { seen: null }])
    assert.throws(() => C.importBackup(JSON.stringify({ ...old, writing: [{ ...writing[0], ...bad }] })), JSON.stringify(bad));
});

test('the newer parts of a text: the same after saving and putting back, bad ones are left out, old backups stay as they were', () => {
  const more = { drill: { id: 'join', from: 4, got: [true, false], slips: 1, own: false, done: false }, mode: 'type', text: 'I ran.\n\n“Stop!” said Mum.', looks: 2, fixed: 1, quick: true, skip: ['typo:sed'], marks: { ideas: 2, words: 0 }, clock: { think: 12.5, write: 1900, fix: 0 } };
  const s = C.newState(); s.writing.push(piece('snail', { more }), piece('boot'));
  const back = C.importBackup(C.exportBackup(s)); assert.deepEqual(back.writing, s.writing); assert.deepEqual(C.importBackup(C.exportBackup(back)).writing, s.writing);
  assert.ok(!('more' in back.writing[1]), 'an old text stays as it was');
  const put = more => C.importBackup(C.exportBackup({ ...s, writing: [piece('snail', { more })] })).writing[0].more;
  for (const bad of [null, 7, 'x', [], {}]) assert.deepEqual(put(bad), {});
  assert.deepEqual(put({ drill: { id: '<b>', from: 0, got: [] }, mode: 'voice', text: 'a<b', looks: -1, fixed: 'x', quick: 1, skip: 'no', marks: [1], clock: { think: 'x' }, extra: 1 }), {});
  assert.deepEqual(put({ text: 'x'.repeat(20001), skip: [1, 'ok', 'y'.repeat(101)], marks: { ideas: 3, words: 1, 'a b': 1 }, drill: { id: 'join', from: 0, got: Array(10).fill(true) } }), { skip: ['ok'], marks: { words: 1 } });
  assert.equal(put({ skip: Array(80).fill('a') }).skip.length, 50);
  assert.equal(put({ drill: { id: 'join', from: 0, got: [true], slips: 0, own: true, done: false, mode: 'type', text: 'we eat cake' } }).drill.text, 'we eat cake', 'round seven: the warm-up sentence typed goes with the backup');
});

test('writing does not change what Today or any other door asks', () => {
  for (const seed of [4, 9]) for (const weeks of [1, 5]) {
    const plain = pretendChild(DAY, { weeks, seed }), more = structuredClone(plain);
    for (const s of [plain, more]) C.writingEntry(s, DAY).done = true; // the days for writing are the same, only the point about planning is not
    C.recordPlanning(more, false, C.addDays(DAY, -1)); C.recordPlanning(more, true, DAY); more.log = structuredClone(plain.log); more.topics[POINT].stage = weeks === 5 ? 3 : 1;
    for (const door of ['today', ...Object.keys(C.DOORS)]) for (let n = 0; n < 5; n++) {
      const items = [plain, more].map(s => { const c = structuredClone(s); C.openDoor(c, C.addDays(DAY, n), door, seeded(n)); return c.session.items.map(({ kind, id, n, level, example, confirm, fill }) => [kind, id, n, level, example, confirm, fill]); });
      assert.deepEqual(items[1], items[0], `${door} ${n}`);
    }
  }
});

test('the page loads the writing files, and nothing is sent anywhere', () => {
  const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), page = read('index.html');
  assert.ok(['writing-data.js', 'writing-drills.js', 'writing-check.js', 'writing-pairs.js'].every(f => page.indexOf(f) > 0 && page.indexOf(f) < page.indexOf('"writing.js"')) && page.indexOf('"writing.js"') < page.indexOf('app.js') && page.indexOf('"writing-better.js"') > page.indexOf('"writing.js"') && page.indexOf('"writing-better.js"') < page.indexOf('app.js') && page.includes('writing.css'));
  assert.ok(!/fetch\(|XMLHttpRequest|sendBeacon|https?:|marble_island/.test(read('writing.js') + read('writing-better.js') + read('writing-pairs.js') + read('writing-models.js') + read('writing-check.js') + read('writing-drills.js')));
});
