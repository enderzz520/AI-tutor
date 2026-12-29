// The seven lessons about reading and writing: when they ask for themselves, and what a child could guess from.
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js');
const { seeded, loadLessons } = require('../tools/pretend-child.js');
const { WRITING_UNITS } = require('../writing-data.js');
loadLessons();

const DAY = '2027-03-01', on = n => C.addDays(DAY, n), lesson = id => LESSONS.find(l => l.id === id), NEW = LESSONS.filter(l => ['reading', 'writing'].includes(l.subject));
const helps = (s, n) => NEW.filter(l => C.canHelp(l, s, on(n))).map(l => l.id);
const texts = list => { const s = C.newState(); list.forEach(([n, ...missed], i) => { s.reading.texts['t' + i] = { date: on(n), right: 4, of: 6, missed }; }); return s; };

test('reading: the same kind wrong in two texts within two weeks, and only the lesson about that kind', () => {
  assert.equal(NEW.length, 7);
  assert.deepEqual(helps(C.newState(), 0), []);
  assert.deepEqual(helps(texts([[0, 'infer']]), 0), []);
  assert.deepEqual(helps(texts([[0, 'infer'], [0, 'infer']]), 0), [], 'twice on one day');
  assert.deepEqual(helps(texts([[0, 'infer'], [3, 'find']]), 3), [], 'they are one point on the map, and still two kinds');
  for (const [kind, id] of [['find', 'en-find'], ['infer', 'en-clues'], ['feel', 'en-clues'], ['word', 'en-guess'], ['main', 'en-main']]) {
    const s = texts([[0, kind], [3, kind, 'craft']]);
    assert.deepEqual(helps(s, 3), [id]); assert.deepEqual(helps(s, 10), [], 'after 7 days');
    s.lessons.push({ id, date: on(4), right: 3, of: 3 }); assert.deepEqual(helps(s, 5), [], 'after the lesson');
  }
  assert.deepEqual(helps(texts([[0, 'infer'], [14, 'infer']]), 14), [], 'too far apart');
});

test('reading: Today begins with it on a language day, as with the other lessons, and the door shows it only when it was so before today', () => {
  const s = texts([[0, 'word'], [3, 'word']]);
  s.placement.done = true; s.topics.mt_WZnwITSWr8 = { stage: 0, due: on(3), level: 1, run: -1 };
  s.log = [0, 3].map(n => ({ date: on(n), seconds: 300, done: true, kind: 'practice', day: 'reading', wrong: ['mt_WZnwITSWr8'] }));
  assert.equal(C.lessonToday(s, on(4), 'language').id, 'en-guess'); assert.equal(C.lessonToday(s, on(4), 'reading'), null);
  assert.equal(C.lessonToday(s, on(3), 'language'), null, 'the second text was today'); assert.notEqual(C.nextDoor(s, on(3)), 'lessons');
  C.startSession(s, on(4), seeded(1)); assert.deepEqual([s.session.items[0].kind, s.session.items[0].id], ['lesson', 'en-guess']); assert.ok(s.session.items.length > 3);
  s.topics = {}; s.log.forEach(e => { delete e.wrong; }); s.session = null; s.log.length = 2; assert.equal(C.lessonToday(s, on(4), 'language'), null); assert.equal(C.nextDoor(s, on(4)), 'lessons');
});

const piece = (unit, n, date, more) => ({ id: `${unit}-${Date.parse(on(n) + 'T12:00').toString(36)}`, unit, seed: 1, step: date === null ? 2 : 4, date: date === null ? null : on(date), more });
test('writing: two slips in the little practice, or what the grown-up saw in the last text, and only for two weeks or until the lesson', () => {
  const s = C.newState(), [opinion, story] = ['opinion', 'story'].map(k => WRITING_UNITS.find(u => u.kind === k).id), drill = (id, ...got) => ({ drill: { id, from: 0, got, slips: 0, own: true, done: true } }), ask = (list, n = 1) => { s.writing = list; return helps(s, n); };
  for (const [id, want] of [['example', 'en-why'], ['persuade', 'en-why'], ['marks', 'en-flow'], ['join', 'en-flow'], ['vary', 'en-flow'], ['open', 'en-ends'], ['close', 'en-ends'], ['spell', undefined]]) {
    assert.deepEqual(ask([piece(opinion, 0, null, drill(id, false, true, false, true))]), want ? [want] : [], id);
    assert.deepEqual(ask([piece(opinion, 0, null, drill(id, false, true, true, true))]), [], 'one slip');
  }
  const three = (unit, stops, parts, aloud) => ask([piece(unit, 0, 0, { three: { stops, parts, aloud } })]);
  assert.deepEqual(three(opinion, 1, 2, 1), []); assert.deepEqual(three(opinion, 1, 1, 1), ['en-why']); assert.deepEqual(three(story, 1, 1, 1), ['en-ends']);
  assert.deepEqual(three(story, 0, 2, 1), ['en-flow']); assert.deepEqual(three(opinion, 1, 2, 0), ['en-flow']); assert.deepEqual(three(opinion, 0, 0, 1), ['en-why', 'en-flow']);
  assert.deepEqual(ask([piece(opinion, 0, 0, { marks: { ideas: 0, structure: 1, marks: 1, sentences: 1 } })]), ['en-why']); assert.deepEqual(ask([piece(opinion, 0, 0, { marks: { structure: 0 } })]), ['en-ends']);
  const weak = piece(opinion, 0, 0, { three: { stops: 1, parts: 0, aloud: 1 } });
  assert.deepEqual(ask([weak], 13), ['en-why']); assert.deepEqual(ask([weak], 14), []);
  assert.deepEqual(ask([weak, piece(story, 1, 2, {})], 3), [], 'only the last text counts');
  s.lessons = [{ id: 'en-why', date: on(1), right: 3, of: 3 }]; assert.deepEqual(ask([weak], 2), []);
  s.lessons = []; assert.deepEqual(ask([{ id: 'x', unit: opinion, date: null, step: 1 }, piece('gone', 0, 0, undefined)]), [], 'old records');
  s.placement.done = true; assert.equal(C.nextDoor(Object.assign(s, { writing: [weak], log: [{ date: on(0), seconds: 9, done: true, kind: 'practice', day: 'language' }] }), on(1)), 'lessons');
});

test('nothing gives the answer away: the right choice is not the longest one most of the time, and the names are the ones we use', () => {
  const NAMES = new Set(require('../pictures.js').TOOLS.NAMES), SOME = /\b(Lucy|Leo|Mia|Noah|Lily|Zoe|Anna|Kate|Oliver|Jack|Ava|Ella|Tim|Dan|Peter|Mary|Anne|Will|Harry|Charlie|Henry|Chloe|Isla|Finn)\b/g;
  for (const l of NEW) {
    const seen = new Map();
    for (let i = 0; i < 200; i++) { const all = l.make(seeded(i)); for (const s of [...all.together, ...all.alone].flatMap(p => p.steps)) if (s.choices) seen.set(s.text + s.above + (s.passage ?? ''), s); }
    const longest = [...seen.values()].filter(s => s.choices.every((c, i) => i === s.want - 1 || c.length < s.choices[s.want - 1].length)).length;
    assert.ok(longest <= seen.size * .6, `${l.id}: ${longest} of ${seen.size}`);
    for (const s of seen.values()) for (const [name] of JSON.stringify(s).matchAll(SOME)) assert.ok(NAMES.has(name), name);
  }
});
