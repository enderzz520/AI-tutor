// The short reads, how one gets into the day and into the records, and the places and lengths of the right choices in all questions about texts.
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js');
const READING = require('../reading.js');
const { NAMES } = require('../pictures.js').TOOLS;
const { seeded } = require('../tools/pretend-child.js');
const SHORT = require('../reading-short.js'), EXAM = require('../reading-data-exam.js'), MORE = require('../reading-more.js'), AGAIN = require('../reading-again.js'); // AGAIN: one more question for after two wrong answers
const LONG = ['', '-2', '-3', '-4', '-5', '-6', '-7', '-8', '-9', '-10'].flatMap(n => require(`../reading-data${n}.js`)).map(t => ({ ...t, ask: [...t.ask, ...(MORE[t.id] ?? [])] }));
const START = '2027-02-01', plain = s => s.replace(/<[^>]+>/g, '');
const child = level => { const s = C.newState(); s.placement.done = true; s.reading.level = level; return s; };
// A session with one short read in it, as Today would put it there
function begin(s, item = READING.shortItem(s, seeded(1))) {
  s.log.push({ date: START, seconds: 0, done: false, kind: 'practice' });
  s.session = { date: START, door: 'today', at: 0, kind: 'practice', pos: 0, items: [item] };
  return item;
}

test('sixty short reads, 15 for each level: 4 to 12 sentences, never more than 115 words, and 2 questions', () => {
  assert.deepEqual([1, 2, 3, 4].map(l => SHORT.filter(t => t.level === l).length), [15, 15, 15, 15]);
  assert.equal(new Set([...SHORT, ...LONG, ...EXAM].map(t => t.id)).size, SHORT.length + LONG.length + EXAM.length);
  const LIMITS = { 1: [15, 55], 2: [30, 80], 3: [40, 95], 4: [50, 115] };
  for (const t of READING.SHORT) {
    const own = READING.sentences(t).slice(1), n = own.join(' ').split(/\s+/).length, [lo, hi] = LIMITS[t.level];
    assert.ok(own.length >= 4 && own.length <= 12 && n >= lo && n <= hi, `${t.id}: ${own.length} sentences, ${n} words`);
    assert.ok(t.short && t.picture === '' && !READING.page(t).includes('class="art"') && !READING.page(t, true).includes('<dfn'), t.id);
  }
  assert.ok(SHORT.every(t => t.ask.length === 2));
});

test('short reads: every proof is in one sentence, every wrong choice has a question that leads back to the text, and the hint does not say the answer', () => {
  for (const t of READING.SHORT) {
    const all = READING.sentences(t), first = READING.ask(t, seeded(3));
    for (const q of SHORT.find(x => x.id === t.id).ask) for (const proof of q.proof ?? [q.tap]) assert.equal(all.filter(s => s.includes(proof)).length, 1, `${t.id}: ${proof}`);
    for (const q of [first, ...first.then]) {
      assert.ok(q.topic && q.steps[0] && !q.steps.some(s => /\?(?!”)/.test(s)), t.id);
      if (!q.choices) continue;
      assert.equal(new Set(q.choices.map(c => c.text.toLowerCase())).size, 4, t.id);
      q.choices.forEach((c, i) => {
        if (i === q.answer) return;
        const says = READING.nudge(q, i);
        assert.match(says, /\?(?!”)/, `${t.id}: ${c.text}`);
        assert.ok(!says.toLowerCase().includes(q.choices[q.answer].text.toLowerCase().replace(/\.$/, '')), `${t.id}: ${says}`);
        assert.ok(!/\?(?!”)/.test(READING.told(q, i)), `${t.id}: ${READING.told(q, i)}`);
      });
    }
  }
});

test('shortItem: first the level of the child, then easier ones, never a harder one, none twice, and null when all are read', () => {
  for (const level of [1, 2, 3, 4]) {
    const s = child(level), rng = seeded(level), seen = [];
    for (let item; (item = READING.shortItem(s, rng));) { seen.push(item.id); s.reading.short = { ...s.reading.short, [item.id]: { date: START, right: 2, of: 2 } }; }
    assert.equal(new Set(seen).size, 15 * level);
    assert.equal(seen.length, 15 * level);
    const levels = seen.map(id => Number(id[1]));
    assert.deepEqual(levels, levels.toSorted((a, b) => b - a));
    assert.equal(levels[0], level);
  }
});

test('a short read is one item with two questions: both first tries go to the reading points, and the reading level stays', () => {
  for (const [first, second] of [[true, true], [true, false], [false, false]]) {
    const s = child(2), item = begin(s), was = { ...s.reading };
    assert.equal(C.estimate([item]), C.SECONDS.short);
    const { topic } = item;
    if (!first) { C.record(s, false, START); C.readAgain(s, item); } else C.record(s, true, START);
    assert.equal(s.reading.short, undefined, 'not finished yet');
    C.next(s, START, seeded(1));
    assert.ok(s.session.pos === 0 && s.session.items[0] === item && item.n === 1 && item.at === 1);
    assert.ok(['ok', 'done', 'given', 'missed'].every(k => !(k in item)), 'the second question is a new one');
    assert.equal(item.topic, C.readQuestion(item).topic);
    C.record(s, second, START);
    if (!second) C.readAgain(s, item);
    assert.deepEqual(s.reading.short, { [item.id]: { date: START, right: first + second, of: 2 } });
    assert.ok(s.topics[topic] && s.topics[item.topic]);
    if (topic !== item.topic) assert.equal(s.topics[item.topic].stage, second ? s.topics[item.topic].stage : 0);
    for (const k of ['level', 'good', 'texts', 'now', 'recent']) assert.deepEqual(s.reading[k], was[k], k);
    C.next(s, START, seeded(1));
    assert.ok(!s.session || s.session.items[s.session.pos] !== item, 'on to the next thing');
    assert.notEqual(READING.shortItem(s, seeded(1)).id, item.id);
  }
});

test('a backup keeps the short reads, an old one has none, and what is wrong in there is left out', () => {
  const s = child(3);
  assert.deepEqual(C.importBackup(C.exportBackup(s)), s);
  s.reading.short = { s301: { date: START, right: 1, of: 2 }, s215: { date: START, right: 2, of: 2 } };
  assert.deepEqual(C.importBackup(C.exportBackup(s)), s);
  const bad = structuredClone(s);
  Object.assign(bad.reading.short, { s999: { date: START, right: 1, of: 2 }, s302: { date: 'soon', right: 1, of: 2 }, s303: { date: START, right: 9, of: 2 } });
  assert.deepEqual(C.importBackup(C.exportBackup(bad)).reading, s.reading);
});

test('three sittings out of four have at most one sentence to tap when there is enough else to ask', () => {
  for (const { id, level, ask } of LONG) {
    const size = Math.min(level + 4, 7), others = ask.filter(q => !q.tap).length;
    const many = Array.from({ length: 80 }, (_, i) => READING.sitting(id, size, seeded(i)).filter(n => ask[n].tap).length).filter(n => n > Math.max(1, size - others)).length;
    if (!ask.some(q => q.tap && q.kind === 'word')) assert.ok(many <= 32, `${id}: ${many}`); // a word to tap and a sentence to find can come together
  }
});

// Nobody should get a point for “always the first one” or “always the longest one”.
const choose = [...LONG, ...EXAM, ...SHORT].flatMap(t => t.ask.filter(q => q.right).map(q => ({ t, q })));
test('the right choice is at each of the four places equally often, in every question and in all of them together', () => {
  const all = [0, 0, 0, 0], times = 80;
  for (const [at, t] of [...READING.TEXTS, ...READING.EXAM, ...READING.SHORT].entries()) {
    const n = 1 + READING.ask(t, seeded(1)).then.length, own = Array.from({ length: n }, () => [0, 0, 0, 0]);
    for (let i = 0; i < times; i++) { const first = READING.ask(t, seeded(at * 1000 + i)); [first, ...first.then].forEach((q, k) => { if (q.choices) { own[k][q.answer]++; all[q.answer]++; } }); }
    for (const places of own) if (places.some(Boolean)) assert.ok(Math.min(...places) >= times * .08 && Math.max(...places) <= times * .5, `${t.id}: ${places}`);
  }
  const sum = all.reduce((a, b) => a + b);
  assert.equal(sum, (choose.length + Object.values(AGAIN).flat().filter(q => q.right).length) * times);
  for (const n of all) assert.ok(Math.abs(n / sum - .25) < .01, String(all));
  const tries = [0, 0, 0]; // the page shows these in the order of the alphabet
  for (const list of Object.values(READING.METHODS)) for (const { try: { right, wrong } } of list) tries[[right, ...wrong.map(w => w[0])].sort((a, b) => a < b ? -1 : 1).indexOf(right)]++;
  assert.ok(Math.max(...tries) - Math.min(...tries) <= 2, String(tries));
});

test('the length does not give the right choice away: “always the longest” or “always the shortest” is hardly better than a guess', () => {
  const ranks = list => { const r = [0, 0, 0, 0]; for (const { q } of list) { const n = q.right.length, wrong = q.wrong.map(w => w[0].length); r[wrong.filter(x => x < n).length]++; } return r; };
  for (const [name, list] of Object.entries({ long: LONG, short: SHORT, new: require('../reading-data-7.js'), last: require('../reading-data-8.js'), ninth: require('../reading-data-9.js'), tenth: require('../reading-data-10.js'), exam: EXAM })) {
    const own = choose.filter(({ t }) => list.some(x => x.id === t.id)), r = ranks(own);
    for (const n of r) assert.ok(n / own.length < .38, `${name}: ${r}`);
  }
});

test('the names in the short reads are from the list, and nothing on the page of a short read tells the level', () => {
  const used = new Set(SHORT.flatMap(t => [...t.body.flatMap(b => b.slice(1)), ...t.ask.map(q => q.ask)].join(' ').match(/\b(Ben|Tom|Sam|Max|Emma|Jack|Grace|Ruby)\b/g) ?? []));
  assert.ok([...used].every(n => NAMES.flat().some(x => (x.name ?? x) === n)), [...used].join());
  for (const t of READING.SHORT) assert.ok(!/level|Year \d/i.test(plain(READING.page(t))), t.id);
});

test('the bar under the text counts the pages, a page begins at a line that was not whole before, and a hint changes nothing', () => {
  const pane = (scrollTop, lines = 50, clientHeight = 500) => ({ scrollTop, scrollHeight: lines * 40, clientHeight, getBoundingClientRect: () => ({ top: 0 }), querySelectorAll: () => Array.from({ length: lines }, (_, i) => ({ getClientRects: () => [{ top: i * 40 + 6 - scrollTop, bottom: i * 40 + 36 - scrollTop }] })) });
  const says = y => READING.pages(pane(y)).says;
  assert.ok(says(0) === 'Page 1 of 5. More ↓' && says(1500) === 'Page 5 of 5. Back to the top ↑');
  assert.deepEqual([READING.pages(pane(0, 10)).now, READING.pages(pane(0, 10)).of], [1, 1]);
  for (const y of [0, 480, 960]) assert.equal(READING.lineAt(pane(y), y + 10), y, 'a line begins there');
});

test('two wrong answers: one question of the same kind about another short read, and it leaves the records alone', () => {
  for (const t of READING.TEXTS) for (const [n, q] of LONG.find(x => x.id === t.id).ask.entries()) { const more = READING.like({ id: t.id, n }, [], seeded(n)); assert.ok(more && more.about === q.kind && more.of === 1 && C.readQuestion(more).kind === q.kind, `${t.id} ${n}`); }
  const s = child(2), item = { ...begin(s), kind: 'read', id: 'boats', n: 0, ok: false, missed: 1, missedAgain: 2, done: true };
  s.session.items = [item]; C.next(s, START, seeded(1));
  const more = s.session.items[1], was = structuredClone(s.reading), topics = structuredClone(s.topics);
  assert.ok(more.again && more.kind === 'short');
  C.record(s, true, START);
  assert.deepEqual([s.reading, s.topics], [was, topics]);
  assert.deepEqual(C.importBackup(C.exportBackup(s)).log, s.log);
  C.next(s, START, seeded(1)); assert.ok(!s.session);
});

test('“How to answer”: a step only says what its text says', () => {
  const says = JSON.stringify(READING.METHODS.infer);
  assert.ok(!says.includes('full of water') && says.includes('her boots left puddles'));
});
