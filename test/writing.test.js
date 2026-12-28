const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JOBS, WRITING_UNITS } = require('../writing-data.js');
const W = require('../writing.js');
const C = require('../core.js');
const { pretendChild, seeded } = require('../tools/pretend-child.js');

const DAY = '2026-10-05', POINT = 'mt_9P9o6d0Qm3';
const piece = (unit, more) => ({ ...W.newPiece(unit, 1.8e12, seeded(3)), ...more });

test('six units: three opinions and three stories, taking turns, easy ones first', () => {
  assert.deepEqual(WRITING_UNITS.map(u => u.kind + u.level), ['opinion1', 'story1', 'opinion2', 'story2', 'opinion3', 'story3']);
  assert.equal(new Set(WRITING_UNITS.map(u => u.id)).size, 6);
  for (const u of WRITING_UNITS) {
    const lines = u.model.flatMap(p => p.lines), size = { 1: [3, 3], 2: [5, 6], 3: [7, 10] }[u.level], paragraphs = u.model.filter(p => p.para).length;
    assert.ok(/^[a-z0-9]{1,20}$/.test(u.id) && lines.length >= size[0] && lines.length <= size[1] && u.model.length >= 3 && u.model.length <= 5, u.id);
    assert.equal(paragraphs, u.level === 3 ? 3 : 0, u.id);
    assert.ok(u.model.every(p => JOBS[p.job]) && u.model.at(-1).job === 'end' && /^Write .+\.$/.test(u.ask));
    for (const [text, tip] of lines) { assert.match(text, /[.!?]”?$|” ?said Grandpa\.$/); assert.match(tip, /[.!]$/); assert.ok(text.split(' ').length <= 18, text); }
    for (const t of u.topics) {
      if (u.kind === 'story') assert.deepEqual([t.who.length, t.where.length, t.problems.length, t.flat.length], [3, 3, 3, 2]);
      else assert.deepEqual([t.sides.length, ...t.sides.map(s => s.reasons.length), t.off.length], [2, 3, 3, 2]);
      assert.notEqual(t.ask, u.title);
      const all = u.kind === 'story' ? [...t.problems, ...t.flat] : [...t.sides.flatMap(s => [s.idea, ...s.reasons]), ...t.off];
      assert.equal(new Set(all).size, all.length);
      for (const s of all) assert.match(s, /^[A-Z].*\.$/);
    }
    if (u.kind === 'opinion') assert.equal(u.topics.length, 2);
  }
  const words = fs.readFileSync(path.join(__dirname, '..', 'writing-data.js'), 'utf8').replace(/^\/\/.*$/gm, '');
  assert.ok(!/[a-z]'[a-z]/.test(words.replace(/'[^'\n]*'/g, "''")) && !/\b(color|favorite|center|math|gray|mom)\b/i.test(words));
  for (const name of words.match(/\b(Max|Grace|Jack|Ben|Tom|Sam|Emma|Ruby|[A-Z][a-z]+(?= (?:lost|baked|pushed|held|tickled)))\b/g)) assert.ok(['Ben', 'Tom', 'Sam', 'Max', 'Emma', 'Jack', 'Grace', 'Ruby'].includes(name), name);
});

test('one text from beginning to end, for every unit, topic and side', () => {
  for (const u of WRITING_UNITS) for (const topic of u.topics.keys()) for (const side of [0, 1]) {
    const s = C.newState(), p = piece(u.id);
    s.writing.push(p);
    const cards = W.cardsOf(p); assert.deepEqual([...cards].sort(), [...u.model.keys()]); assert.notDeepEqual(cards, [...u.model.keys()]);
    for (const i of u.model.keys()) W.placeCard(p, i, s, DAY);
    assert.deepEqual(s.topics[POINT], { level: 1, run: 0, stage: 1, due: C.addDays(DAY, 3) });
    W.finishStep(p, s, DAY); assert.deepEqual([p.step, p.at], [2, 0]);
    const asks = W.asksOf(p); assert.equal(asks.length, 2);
    if (u.kind === 'story') Object.assign(p, { who: 2, where: side }); else Object.assign(p, { topic, side });
    p.at = 2;
    const all = W.choicesOf(p), good = [...all.keys()].filter(i => !all[i].why); assert.deepEqual([all.length, good.length], u.kind === 'story' ? [5, 3] : [8, 3]);
    W.checkPicks(p, s, DAY); assert.equal(p.at, 2, 'nothing picked');
    for (const i of good.slice(0, W.picksNeeded(p))) W.togglePick(p, i);
    W.checkPicks(p, s, DAY); assert.equal(p.at, 3);
    const help = W.planHelp(p); assert.ok(help.length === 4 && help.every(h => /^[A-Z].*[.?]$/.test(h)), help.join());
    for (const step of [2, 3, 4]) { assert.equal(p.step, step); assert.equal(p.date, null); W.finishStep(p, s, DAY); }
    assert.equal(p.date, DAY); assert.equal(W.CHECKS(p).length, 4);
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

test('the next unit: in order, then the one done longest ago', () => {
  const pieces = [], order = [];
  for (let i = 0; i < 8; i++) { const unit = W.nextUnit(pieces); order.push(unit); pieces.push(piece(unit)); assert.equal(W.openPiece(pieces), pieces.at(-1)); pieces.at(-1).date = DAY; assert.equal(W.openPiece(pieces), null); }
  assert.deepEqual(order, ['snail', 'boot', 'cushions', 'cake', 'tree', 'goat', 'snail', 'boot']);
  assert.equal(W.openPiece([piece('gone')]), null, 'a unit that is no longer there');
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
  const more = { drill: { id: 'join', from: 4, got: [true, false], slips: 1, own: false, done: false }, mode: 'type', text: 'I ran.\n\n“Stop!” said Mum.', looks: 2, skip: ['typo:sed'], marks: { ideas: 2, words: 0 }, clock: { think: 12.5, write: 1900, fix: 0 } };
  const s = C.newState(); s.writing.push(piece('snail', { more }), piece('boot'));
  const back = C.importBackup(C.exportBackup(s)); assert.deepEqual(back.writing, s.writing); assert.deepEqual(C.importBackup(C.exportBackup(back)).writing, s.writing);
  assert.ok(!('more' in back.writing[1]), 'an old text stays as it was');
  const put = more => C.importBackup(C.exportBackup({ ...s, writing: [piece('snail', { more })] })).writing[0].more;
  for (const bad of [null, 7, 'x', [], {}]) assert.deepEqual(put(bad), {});
  assert.deepEqual(put({ drill: { id: '<b>', from: 0, got: [] }, mode: 'voice', text: 'a<b', looks: -1, skip: 'no', marks: [1], clock: { think: 'x' }, extra: 1 }), {});
  assert.deepEqual(put({ text: 'x'.repeat(20001), skip: [1, 'ok', 'y'.repeat(101)], marks: { ideas: 3, words: 1, 'a b': 1 }, drill: { id: 'join', from: 0, got: Array(10).fill(true) } }), { skip: ['ok'], marks: { words: 1 } });
  assert.equal(put({ skip: Array(80).fill('a') }).skip.length, 50);
});

test('writing does not change what Today or any other door asks', () => {
  for (const seed of [4, 9]) for (const weeks of [1, 5]) {
    const plain = pretendChild(DAY, { weeks, seed }), more = structuredClone(plain);
    more.writing.push(piece('snail')); C.recordPlanning(more, false, C.addDays(DAY, -1)); C.recordPlanning(more, true, DAY); C.writingEntry(more, DAY).done = true; more.topics[POINT].stage = weeks === 5 ? 3 : 1;
    for (const door of ['today', ...Object.keys(C.DOORS)]) for (let n = 0; n < 5; n++) {
      const items = [plain, more].map(s => { const c = structuredClone(s); C.openDoor(c, C.addDays(DAY, n), door, seeded(n)); return c.session.items.map(({ kind, id, n, level, example, confirm, fill }) => [kind, id, n, level, example, confirm, fill]); });
      assert.deepEqual(items[1], items[0], `${door} ${n}`);
    }
  }
});

test('the page loads the writing files, and nothing is sent anywhere', () => {
  const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), page = read('index.html');
  assert.ok(page.indexOf('writing-data.js') < page.indexOf('"writing.js"') && page.indexOf('"writing.js"') < page.indexOf('app.js') && page.includes('writing.css'));
  assert.ok(!/fetch\(|XMLHttpRequest|sendBeacon|https?:|marble_island/.test(read('writing.js')));
});
