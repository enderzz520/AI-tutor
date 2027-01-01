// What the parent page says, and the questions that went wrong.
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js'), T = require('../topics.js'), R = require('../report.js'), { POINT_WORDS } = require('../points.js');
const { pretendChild, records, seeded } = require('../tools/pretend-child.js');
const DAY = '2027-02-10', ORDER = 'mt_U0waNfD8PB', day = n => C.addDays(DAY, n);
const done = (n, more = {}) => ({ date: day(n), seconds: 300, done: true, kind: 'practice', of: 10, right: 8, ...more });
const ready = () => Object.assign(C.newState(), { placement: { ...C.newState().placement, done: true, date: day(-40) } });

test('every point has its lines for the weekend: a short Chinese name, something to ask, English words and a sign that it is understood', () => {
  const reading = Object.keys(T.TEXTS).flatMap(id => Array.from({ length: T.TEXTS[id][1] }, (_, n) => C.readQuestion({ id, n, seed: 1 }).topic));
  const all = new Set([...Object.keys(POINT_WORDS), ...T.COVERED, ...T.MADE, ...T.LANGUAGE_TOPICS, ...reading]), used = new Set();
  for (const id of all) {
    const p = POINT_WORDS[id];
    assert.ok(p, `points.js has no words for ${id} ${C.INDEX.byId[id]?.name ?? ''}`);
    assert.match(p.name, /[一-鿿]/); assert.ok(p.name.length <= 24, p.name); assert.match(p.ask, /^「.+」$/); assert.match(p.english, /[a-z]/i);
    assert.ok(p.done ?? C.INDEX.byId[id]?.done, id); assert.ok(!used.has(p.name), `twice: ${p.name}`); used.add(p.name);
  }
});

test('every kind of question can be kept and shown: the words, what the child gave and what is right', () => {
  const rng = seeded(3), look = (item, what) => {
    const m = R.miss(item, DAY);
    assert.ok(m.ask && m.right, what); assert.doesNotMatch(m.ask + '|' + m.said + '|' + m.right, /undefined|null|NaN|\[object|<\w/, what);
    return m;
  };
  for (const id of T.MADE) for (const level of [1, 2, 3]) for (let i = 0; i < 4; i++) {
    const q = T.makeQuestion(id, level, rng), given = q.choices ? (q.answer + 1) % q.choices.length : q.answer + 1, m = look({ kind: 'made', id, ...q, given }, id);
    assert.notEqual(m.said, m.right, `${id}: ${m.ask}`);
    assert.ok(!q.choices || q.choices[0].pic || m.among === undefined || m.among.includes(m.right));
  }
  for (const id of T.LANGUAGE_TOPICS) for (const level of [1, 2, 3]) for (let i = 0; i < 4; i++) {
    const q = T.makeLanguage(id, level, rng, new Set()); if (!q) continue;
    const m = look({ kind: 'language', ...q, id, ...(q.fix ? { slips: 2 } : { given: (q.answer + 1) % q.choices.length }) }, id); assert.notEqual(m.said, m.right);
  }
  for (const s of SKILLS) for (let i = 0; i < 20; i++) { const q = s.make(rng); assert.equal(look({ kind: 'math', id: s.id, ...q, given: 3 }, s.id).right, String(q.answer)); }
  for (const s of THINK) for (let i = 0; i < 20; i++) look({ kind: 'think', id: s.id, ...s.make(rng), given: 3 }, s.id);
  for (const id of C.WORD_IDS) assert.doesNotMatch(look({ kind: 'word', id }, id).ask, new RegExp(`\\b${id}\\b`, 'i'), `${id}: the word is in its own question`);
  for (const id of C.SENTENCE_IDS) look({ kind: 'dict', id }, id);
  for (const id of Object.keys(T.TEXTS)) for (let n = 0; n < T.TEXTS[id][1]; n++) {
    const item = { kind: 'read', id, n, seed: 5 }, q = C.readQuestion(item);
    look({ ...item, missed: q.choices ? (q.answer + 1) % q.choices.length : q.order ? [...q.answer].reverse() : q.answer ? 0 : 1 }, `${id} ${n}`);
  }
});

test('answers that are cards, places or steps are kept in words, and so is what the child typed first', () => {
  const rng = seeded(8), seen = new Set();
  for (const id of T.MADE) for (let i = 0; i < 60; i++) {
    const q = T.makeQuestion(id, 1 + i % 3, rng); if (!q.form) continue;
    seen.add(q.form); const m = R.miss({ kind: 'made', id, ...q }, DAY);
    assert.equal(m.said, '说还不会'); assert.doesNotMatch(m.ask + m.right, /undefined|空/); assert.notEqual(m.right, String(q.answer));
    if (q.form === 'table') assert.match(m.ask, /___/);
    if (q.form === 'slip') assert.ok(m.right.includes(q.right.replace(/<[^>]*>/g, '')));
  }
  assert.deepEqual([...seen].sort(), ['order', 'pick', 'slip', 'table']);
  assert.equal(R.miss({ kind: 'word', id: 'ship', tries: ['shep', 'ship'] }, DAY).said, 'shep');
  assert.equal(R.miss({ kind: 'word', id: 'ship', wrote: true }, DAY).said, '', 'written by hand');
});

test('three questions for each point, the newest first, and never too much room', () => {
  let store = {};
  for (let i = 0; i < 5; i++) store = R.keep(store, ORDER, { date: day(i - 5), ask: `Q${i}`, said: '1', right: '2' });
  assert.deepEqual(store[ORDER].map(m => m.ask), ['Q4', 'Q3', 'Q2']);
  for (const [i, id] of Object.keys(POINT_WORDS).entries()) for (let n = 0; n < 3; n++) store = R.keep(store, id, { date: day(i % 60), ask: 'a'.repeat(600), said: 'b', right: 'c', pic: '<svg>' + 'x'.repeat(7900) });
  assert.ok(JSON.stringify(store).length <= R.ROOM);
  assert.ok(Object.keys(store).length > 100, 'drawings go before words do');
  assert.ok(R.miss({ kind: 'made', text: 'x', picture: 'y'.repeat(9000), answer: 1, given: 2 }, DAY).pic === undefined);
});

test('what comes back from a file: only what is known, never a drawing, and bad parts do not stop the rest', () => {
  const good = { date: DAY, ask: 'Which?', among: 'a / b', said: 'a', right: 'b' }, here = { [ORDER]: [{ ...good, pic: '<svg></svg>' }] };
  assert.deepEqual(R.clean(R.bare(here)), { [ORDER]: [{ ...good, drawn: true }] });
  assert.deepEqual(R.clean({ [ORDER]: [good, { ...good, date: 'x' }, { ...good, ask: 5 }, null, { ...good, said: 'z'.repeat(9999) }], mt_nothing: [good], __proto__x: [good], constructor: [good] }), { [ORDER]: [good] });
  assert.deepEqual(R.clean({ [ORDER]: [{ ...good, pic: '<svg onload=alert(1)>', saidPic: 'x' }] }), { [ORDER]: [good] });
  for (const bad of [null, 5, 'x', [], [[]], { [ORDER]: 'x' }]) assert.deepEqual(R.clean(bad), {});
  assert.deepEqual(R.take(here, R.bare(here)), here, 'the drawing that is still here stays');
  assert.deepEqual(R.take({}, R.bare(here)), { [ORDER]: [{ ...good, drawn: true }] });
});

test('weakest: most days first, two mistakes in a week are enough, and what is right again is left out', () => {
  const s = ready(), wrong = (n, ...ids) => done(n, { wrong: ids }), FRAC = 'mt_cFltwUQi-d', LIST = 'mt_ntqNLHsj5n', TIME = 'mt_0XxyaQLRhn';
  s.log = [wrong(-9, FRAC, TIME), wrong(-3, ORDER, FRAC), wrong(-3, ORDER), wrong(-2, FRAC), wrong(-1, LIST), wrong(-30, 'mt_VhBH8wrFC6')];
  for (const id of [ORDER, FRAC, LIST]) s.topics[id] = { stage: 0, due: DAY, level: 1, run: -1 };
  s.topics[TIME] = { stage: 1, due: day(2), level: 1, run: 1 };
  let r = R.build(s, {}, DAY);
  assert.deepEqual(r.weak.map(w => [w.id, w.days, w.times, w.stuck]), [[FRAC, 3, 2, true], [ORDER, 1, 2, true], [LIST, 1, 1, false]]);
  assert.deepEqual(r.fixed, [TIME]);
  s.topics[FRAC].stage = 1; assert.equal(R.build(s, {}, DAY).weak[0].id, FRAC, 'right once does not end it when it was wrong again and again');
  s.topics[FRAC].stage = 2; assert.equal(R.build(s, {}, DAY).weak[0].id, ORDER);
  r = R.build(s, { [ORDER]: [{ date: DAY, ask: 'q', said: 'a', right: 'b' }] }, DAY); assert.equal(r.weak[0].asked[0].ask, 'q');
});

test('weakest: with the same number of mistakes, the basics of maths and reading come before a small point of grammar, even when that one is newer', () => {
  const s = ready(), AND = 'mt_YXVQaufkKO', EQUAL = 'mt_oIzycTBeE4', GAP = 'mt_3JgrHY221M', STEPS = 'mt_w4wKFP3jud', at = (n, ...ids) => done(n, { wrong: ids });
  s.log = [at(-6, GAP, STEPS), at(-5, EQUAL), at(-4, GAP, STEPS, AND), at(-3, EQUAL), at(-1, AND)];
  for (const id of [AND, EQUAL, GAP, STEPS]) s.topics[id] = { stage: 0, due: DAY, level: 1, run: -1 };
  assert.deepEqual(R.build(s, {}, DAY).weak.map(w => w.id), [EQUAL, GAP, STEPS, AND]);
  s.log.push(at(0, AND)); assert.equal(R.build(s, {}, DAY).weak[0].id, AND, 'more mistakes still come first');
});

test('listening and sounds: named when weak, the weakest when heavy, and quiet when fine', () => {
  const s = ready(), ears = () => R.ears(s).map(e => [e.id, e.stuck, e.list.length]), hear = (...rights) => { s.spell.heard = Object.fromEntries(rights.map((right, i) => [['hat', 'pool', 'pancake', 'snails'][i], { date: day(i - 9), right, of: 3 }])); };
  assert.deepEqual(ears(), []); hear(0, 0); assert.deepEqual(ears(), [], 'two stories say nothing yet');
  hear(0, 2, 2, 1); assert.deepEqual(ears(), [], 'only the last three count: 5 of 9'); hear(3, 1, 2, 1); assert.deepEqual(ears(), [['hear', false, 3]]); hear(3, 0, 1, 1); assert.deepEqual(ears(), [['hear', true, 3]]);
  const no = more => ({ date: DAY, right: 0, of: 2, ...more });
  s.spell.heard = {}; s.spell.decode = { ee: no(), ou: { ...no(), right: 2 } }; assert.deepEqual(ears(), [], 'one group, once');
  s.spell.decode.ee = no({ low: 2 }); assert.deepEqual(ears(), [['sounds', false, 1]]);
  s.spell.decode = { ee: no(), ar: no(), igh: no() }; assert.deepEqual(ears(), [['sounds', true, 3]], 'older records have no count: three groups are enough');
  // A small point with two mistakes comes after it, one that was wrong on four days before it
  const AND = 'mt_YXVQaufkKO'; s.topics[AND] = { stage: 0, due: DAY, level: 1, run: -1 }; s.log = [-5, -2].map(n => done(n, { wrong: [AND] }));
  assert.deepEqual(R.build(s, {}, DAY).weak.map(w => w.id), ['sounds', AND]); s.log = [-6, -5, -3, -2].map(n => done(n, { wrong: [AND] })); assert.equal(R.build(s, {}, DAY).weak[0].id, AND);
});

test('a practice that was not finished is not counted, its minutes are', () => {
  const s = ready(); s.log = [done(-1), { ...done(-2), done: false }, done(-8)];
  const { week, before, count } = R.build(s, {}, DAY);
  assert.deepEqual([week.times, week.days, week.half, week.seconds, before.times, count], [1, 1, 1, 600, 1, 2]);
});

test('known means right again on a later day. What was taken from where to start is a guess', () => {
  const s = ready(), start = s.placement.date;
  assert.deepEqual([null, { stage: 0, due: DAY }, { stage: 1, due: DAY }, { stage: 3, due: day(5), guess: true }, { stage: 3, due: C.addDays(start, 14) }, { stage: 2, due: day(5) }].map(r => R.how(s, r)), [null, 'learning', 'learning', 'looks', 'looks', 'sure']);
  const child = pretendChild(DAY, { weeks: 1 }), r = R.build(child, {}, DAY);
  assert.ok(r.looks.length > 5); for (const id of r.grown) assert.ok(!r.looks.includes(id));
  const first = R.areas(s, DAY); assert.ok(first.every(a => a.sure === 0 && a.none === a.all && a.say === '还没开始学'));
  for (const a of R.areas(child, DAY)) { assert.equal(a.sure + a.looks + a.learning + a.none, a.all); if (a.none < a.all) assert.ok(a.say.startsWith(`学过 ${a.all - a.none} 个，`), 'how it goes is said of what was begun, not of everything'); }
  assert.deepEqual([R.monthsLeft('2027-02-10'), R.monthsLeft('2028-03-01'), R.monthsLeft('2028-04-01')], [13, 0, -1]);
});
test('NAPLAN: most to do first, and the speed is only told when there is enough to tell it from', () => {
  const child = pretendChild(DAY, { weeks: 12 }), list = R.areas(child, DAY), p = R.pace(child, DAY);
  assert.equal(list.length, 9); assert.deepEqual(list.map(a => a.left), list.map(a => a.left).sort((a, b) => b - a)); assert.ok(new Set(list.map(a => a.say)).size >= 3, list.map(a => a.say).join());
  assert.equal(p.why, undefined); assert.ok(p.fresh > 0 && p.now < p.then && p.then <= 1); assert.ok(p.fresh <= p.begun);
  assert.equal(R.pace(pretendChild(DAY, { weeks: 2 }), DAY).why, 'short');
  const few = { ...child, log: child.log.filter(e => e.date <= day(-28) || e.date > day(-9)) }; assert.equal(R.pace(few, DAY).why, 'few');
  assert.equal(R.pace(C.newState(), DAY).why, 'short');
  // By area: what is left over by the test is what the speed does not reach, no more and no less
  const slow = structuredClone(child); let kept = 0; for (const e of slow.log) if (e.opened) e.opened = e.date > day(-28) ? e.opened.filter(() => kept++ < 2) : e.opened; // round six: with reading and writing in Today the first opening lands early; keeping two makes one fresh point in the last four weeks
  for (const q of [p, R.pace(slow, DAY)]) { const left = q.parts.reduce((n, a) => n + a.short, 0); assert.ok(Math.abs(left - Math.max(0, q.all - q.begun - q.fresh * q.months)) <= 5, `${left} left`); assert.ok(q.parts.every(a => a.short >= 0 && a.short <= a.none)); assert.ok(q.soon >= q.begun && q.soon <= q.all); }
  assert.ok(R.pace(slow, DAY).parts.some(a => a.short), 'a slow one does not get through');
  assert.equal(R.pace(child, '2028-03-01').then, R.pace(child, '2028-03-01').now ?? R.pace(child, '2028-03-01').then);
});

test('the last eight weeks: only weeks since the first practice, and no share from a few questions', () => {
  assert.deepEqual(R.weeks(C.newState(), DAY), []); const s = ready();
  s.log = [done(-20), done(-13, { of: 4, right: 1 }), done(-1), done(0, { right: 6 })]; const w = R.weeks(s, DAY);
  assert.deepEqual(w.map(x => [x.days, x.share]), [[1, .8], [1, null], [2, .7]]); assert.equal(R.weeks(pretendChild(DAY, { weeks: 12 }), DAY).length, 8); assert.equal(w.at(-1).from, day(-6));
});

test('challenge questions that went wrong are kept too, the last three, and come back from a file', () => {
  const rng = seeded(6); let store = {};
  for (const k of CHALLENGE.KINDS) for (let i = 0; i < 5; i++) {
    const q = { kind: 'challenge', id: k.id, ...k.make(rng) }, m = R.miss({ ...q, given: q.choices ? (q.answer + 1) % q.choices.length : q.answer + 1 }, DAY);
    assert.ok(m.ask && m.right && m.said && m.said !== m.right, k.id); assert.doesNotMatch(m.ask + m.said + m.right, /undefined|NaN|null|<\w/); assert.equal(R.miss({ ...q, told: 3 }, DAY).said, '看了完整讲解，没有自己答');
    store = R.keep(store, 'challenge', m);
  }
  assert.equal(store.challenge.length, 3); assert.equal(R.clean(R.bare(store)).challenge.length, 3);
});

test('the next Today is worked out with a copy', () => {
  const s = pretendChild(DAY), before = JSON.stringify(s), a = R.ahead(s, DAY);
  assert.equal(JSON.stringify(s), before); assert.ok(a.chief && [...a.fresh, ...a.wrong, ...a.rest].includes(a.chief));
  assert.deepEqual(R.ahead(s, DAY), a, 'the same all day');
  assert.equal(a.tomorrow, false); s.log.push(done(0, { day: 'reading' })); assert.equal(R.ahead(s, DAY).tomorrow, true);
});
test('a small lesson at the beginning of Today is named, and is not taken for a question', () => {
  const s = pretendChild(DAY); C.openDoor(s, DAY, 'today', seeded(2)); s.session.items.splice(s.session.pos, 0, { kind: 'lesson', id: 'one', minutes: 5 });
  const a = R.ahead(s, DAY); assert.equal(a.lesson, 'one'); assert.ok(a.chief); assert.equal(R.ahead(pretendChild(DAY), DAY).lesson, null);
});

test('questions about one point: for every point, through the same records, and nothing that waits is lost', () => {
  const child = pretendChild(DAY, { weeks: 1 });
  for (const topic of Object.keys(POINT_WORDS)) {
    const s = structuredClone(child);
    C.openDoor(s, DAY, 'today', seeded(2)); const waits = JSON.stringify(s.session), to = R.practise(s, topic, DAY, seeded(4));
    if (to !== 'on') { assert.ok(to === 'write' || C.INDEX.byId[topic]?.domain === 'Reading Comprehension' || !T.COVERED.has(topic) || C.INDEX.byId[topic], topic); assert.equal(JSON.stringify(s.session), waits); continue; }
    const { items } = s.session, n = items.length; assert.ok(n >= 1 && n <= 5, topic); assert.ok(items.every(i => T.topicOf(i) === topic || i.kind === 'math'), topic);
    assert.equal(JSON.stringify(s.parked.today), waits, 'Today waits as it was');
    if (n > 1) { // half way, Today, and back again
      C.record(s, true, DAY); C.next(s, DAY, seeded(1)); C.openDoor(s, DAY, 'today', seeded(2)); assert.equal(JSON.stringify(s.session), waits);
      R.practise(s, topic, DAY, seeded(9)); assert.equal(s.session.pos, 1); assert.equal(s.session.items, items);
    }
    while (s.session?.door === `help-${topic}`) { const item = s.session.items[s.session.pos]; if (item.kind === 'dict') item.marks = [true, true, true]; C.record(s, true, DAY); C.next(s, DAY, seeded(1)); }
    assert.ok(s.log.at(-1).done); assert.deepEqual(C.importBackup(C.exportBackup(s)).log.at(-1), JSON.parse(JSON.stringify(s.log.at(-1))), topic);
  }
});
test('a point that was wrong goes up one step when it is right, not more', () => {
  const s = pretendChild(DAY); s.topics[ORDER] = { stage: 0, due: DAY, level: 1, run: -1 }; R.practise(s, ORDER, DAY, seeded(4));
  while (s.session) { C.record(s, true, DAY); C.next(s, DAY, seeded(1)); }
  assert.deepEqual([s.topics[ORDER].stage, s.topics[ORDER].due], [1, day(3)]);
});

test('what belongs to no knowledge point is kept too: a story, the sounds, later words, puzzles, lessons', () => {
  const story = LISTENING.find(t => t.ask.length === 3 && !t.ask[0][4]), orders = [[0, 1, 2, 3], [0, 1, 2, 3], [3, 2, 1, 0]];
  const heard = R.misses({ kind: 'hear', id: story.id, orders, picks: [0, 2, 0], got: [true, false, false] }, DAY);
  assert.deepEqual(heard.map(m => [m.said, m.right]), [[story.ask[1][2][1], story.ask[1][1]], [story.ask[2][2][2], story.ask[2][1]]]); assert.ok(heard[0].ask.includes(story.ask[1][0]));
  const { asks } = SOUNDS['sh, ch, th'], [m] = R.misses({ kind: 'which', id: 'sh, ch, th', n: 0, order: [1, 0, 2], given: 0 }, DAY); assert.equal(m.right, asks[0].word); assert.notEqual(m.said, m.right); assert.doesNotMatch(m.said + m.among, /[[\]]/);
  assert.deepEqual(R.misses({ kind: 'build', id: 'ship', tiles: ['ch', 'i', 'p', 'sh', 'e'], put: [0, 1, 2] }, DAY).map(x => [x.said, x.right]), [['ch-i-p', 'sh-i-p']]);
  const [silly, rhyme] = SILLY.igh[0], words = [['night', 'igh'], [silly, 'igh'], ['light', 'igh'], ['fight', 'igh', 'teach']];
  assert.deepEqual(R.misses({ kind: 'decode', words, got: [false, false, true, false], chose: { 1: 'boat' } }, DAY).map(x => [x.said, x.right]), [['听了示范，说和自己念的不一样', 'night'], ['boat', rhyme]]);
  assert.deepEqual(['hear', 'which', 'decode', 'word', 'think', 'dict', 'aloud'].map(R.otherOf), ['hear', 'sounds', 'sounds', 'word', 'think', 'dict', null]);
  const store = { hear: heard, lesson: [{ date: DAY, ask: 'a', said: '', right: 'b' }], constructor: heard }; assert.deepEqual(Object.keys(R.clean(store)), ['hear', 'lesson'], 'and it comes back from a backup');
});

// The samples that people look at come from this child. Its wrong answers go through BACKUP.noteMiss as on the page, so what is missing here is missing for a real child, too
test('the pretend child keeps what went wrong: maths, language, reading and spelling, each with the question, what it gave and one thing to ask', () => {
  const Q = require('../parent-asks.js'), seen = new Set(), was = [globalThis.KEY, globalThis.today, globalThis.localStorage];
  for (const seed of [4, 5, 6]) {
    const child = pretendChild(DAY, { seed }), text = records(child), store = JSON.parse(text['ai-tutor-missed']); assert.equal(text['ai-tutor'], JSON.stringify(child));
    assert.doesNotThrow(() => C.importBackup(text['ai-tutor']));
    for (const [topic, list] of Object.entries(store)) for (const m of list) {
      const says = JSON.stringify([topic, m.ask, m.said, m.right]); seen.add(/^《/.test(m.ask) ? 'reading' : topic === 'word' || /^听写/.test(m.ask) ? 'spelling' : C.INDEX.byId[topic]?.subject ?? topic);
      assert.ok(m.ask && m.said && m.right && m.date < DAY, says); if (!m.saidPic) assert.notEqual(m.said, m.right, says); assert.doesNotMatch(m.ask + m.said + m.right, /undefined|null|NaN|<\w|说还不会/, says);
      if (!Object.hasOwn(R.OTHERS, topic) && topic !== 'challenge') assert.ok(Q.of(topic, m.ask).known, says);
    }
    const kept = R.build(child, store, DAY).weak.filter(w => !w.ear); assert.ok(kept.length);
    for (const w of kept) assert.ok(store[w.id]?.length, `${w.id} has its question`);
  }
  for (const part of ['reading', 'spelling']) assert.ok(seen.has(part), [...seen].join()); assert.ok(seen.size > 3, [...seen].join());
  assert.deepEqual([globalThis.KEY, globalThis.today, globalThis.localStorage], was, 'nothing of the pretended page stays');
});
test('a word that was typed wrong is shown, and so is the whole word with a wrong sound in it', () => {
  const q = { kind: 'language', text: 'Write the word.', sentence: 'My *favrite fruit.', write: 'favourite', choices: [{ text: 'My' }, { text: 'favrite' }], answer: 1 };
  assert.equal(R.miss({ ...q, tries: ['favorit'] }, DAY).said, 'favorit'); assert.match(R.miss({ ...q, tap: true, given: 1, tries: ['favorit'] }, DAY).said, /写成了 favorit/); assert.equal(R.miss({ ...q, unsure: true }, DAY).said, '说还不会');
  const id = Object.keys(SOUNDS).find(id => SOUNDS[id].asks?.length), a = SOUNDS[id].asks[0], w = R.miss({ kind: 'which', id, n: 0, order: [0, 1, 2], given: 1 }, DAY); assert.equal(w.right, a.word); assert.equal(w.said, a.marked.replace(/\[.*\]/, a.wrong[0]));
  assert.equal(R.miss({ kind: 'dict', id: 'a1', marks: [false, true, false], slips: ['because'] }, DAY).said, '没写对：because、标点');
});

test('a point that rests for two weeks: named with its day and its lesson, and off the first screen once somebody helped', () => {
  const REST = 'mt_VAWV_l7J0D', NEXT = 'mt_oL9s_bufDp', lesson = { id: 'one', helps: [REST], zh: '一' }, last = day(-3), s = C.newState();
  s.placement.done = true; for (const id of [REST, NEXT]) s.topics[id] = { stage: 0, due: DAY, level: 1, run: 0 };
  for (const [n, wrong] of [[-20, [REST]], [-9, [REST, NEXT]], [-3, [REST]]]) s.log.push({ date: day(n), seconds: 60, done: true, kind: 'practice', day: 'language', wrong });
  const build = (lessons, now = DAY, own = [lesson]) => R.build({ ...s, lessons }, {}, now, own), done = date => ({ id: 'one', date, right: 1, of: 2 });
  const r = build([]); assert.deepEqual([r.top.id, r.top.back, r.top.helped, r.top.lesson.id], [REST, day(11), false, 'one']);
  assert.equal(build([done(last)]).top.id, REST, 'Today gave the lesson before the mistake: nobody has helped yet'); assert.equal(build([done(last)]).top.lesson.id, 'one', 'and its button stays, though it was done this week');
  for (const lessons of [[done(day(-2))], [done(last), done(last)]]) { const x = build(lessons); assert.equal(x.top.id, NEXT); assert.deepEqual([x.weak.at(-1).id, x.weak.at(-1).helped], [REST, true], 'still on the list'); }
  assert.deepEqual([0, 3, 4].map(n => build([], day(n), []).top.id), [REST, REST, NEXT], 'no lesson: one week after the last mistake');
  delete s.topics[NEXT]; const alone = build([done(day(-2))]); assert.equal(alone.top, undefined); assert.equal(alone.weak.length, 1);
});
