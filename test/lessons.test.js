// The Lessons door: the list of lessons, when a card says that it can help, and what is kept.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const C = require('../core.js');
const T = require('../topics.js');
const { LESSONS, canHelp } = require('../lessons.js');
for (const f of ['lesson.js', 'lesson-bar.js', 'lesson-share.js', 'lesson-place.js', 'lesson-times.js', 'lesson-pay.js']) require('../' + f);
const { pretendChild, live, seeded } = require('../tools/pretend-child.js');

const DAY = '2027-03-01', on = n => C.addDays(DAY, n), copy = structuredClone, SUB = 'sub2d2dBorrow';
const slip = (n, more = {}) => ({ date: on(n), seconds: 300, done: true, kind: 'practice', day: 'language', sums: [SUB], ...more });
const sub = LESSONS.find(l => l.id === 'sub2d');
const helps = (log, today, lessons = []) => canHelp(sub, { log, lessons }, on(today));

test('every lesson says all that the pages need, and is for questions that exist', () => {
  assert.equal(new Set(LESSONS.map(l => l.id)).size, LESSONS.length);
  const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
  assert.ok(html.indexOf('"lessons.js"') < html.indexOf('"lesson.js"'));
  for (const l of LESSONS) {
    assert.match(l.id, /^[a-z0-9-]{1,20}$/);
    assert.ok(l.name && l.zh && l.minutes > 0 && l.picture.startsWith('<svg viewBox="0 0 160 110"') && !/[一-鿿]/.test(l.name), l.id);
    for (const f of ['start', 'view', 'sayId', 'check', 'next', 'result', 'parent']) assert.equal(typeof l[f], 'function', `${l.id} ${f}`);
    assert.ok(l.helps.length && l.helps.every(x => C.SKILL_IDS.includes(x) || C.THINK_IDS.includes(x) || T.MADE.includes(x) || T.LANGUAGE_TOPICS.includes(x)), l.id);
    assert.match(l.parent(), /问孩子/);
  }
});

test('a card can help after slips on two days, once that practice is finished, for 7 days', () => {
  assert.equal(helps([], 0), false);
  assert.equal(helps([slip(0)], 0), false);
  assert.equal(helps([slip(0), slip(0, { door: 'maths', day: undefined })], 0), false, 'twice on one day');
  assert.equal(helps([slip(0), slip(2, { done: false })], 2), false, 'still in the middle of it');
  assert.equal(helps([slip(0), slip(2, { done: false })], 3), true, 'left unfinished, the next day');
  for (const [n, yes] of [[2, true], [8, true], [9, false], [30, false]]) assert.equal(helps([slip(0), slip(2)], n), yes, `day ${n}`);
  assert.equal(helps([slip(0), slip(13)], 13), true); assert.equal(helps([slip(0), slip(14)], 14), false, 'too far apart');
  assert.equal(helps([slip(0), slip(14), slip(16)], 16), true);
});

test('other sums do not count, not even those of the same knowledge point', () => {
  const topic = T.SKILL_TOPIC[SUB];
  assert.equal(topic, T.SKILL_TOPIC.add2d2d);
  assert.equal(helps([0, 2].map(n => slip(n, { sums: ['add2d2d'], wrong: [topic] })), 2), false);
  assert.equal(helps([0, 2].map(n => slip(n, { sums: undefined, wrong: [topic] })), 2), false, 'records from before');
  const words = { ...sub, helps: ['moreThan'] }, think = (n, ok) => slip(n, { think: { id: 'moreThan', ok } });
  assert.equal(canHelp(words, { log: [think(0, false), think(1, false)], lessons: [] }, on(1)), true);
  assert.equal(canHelp(words, { log: [think(0, false), think(1, true)], lessons: [] }, on(1)), false);
});

test('after the lesson or after the 7 days it takes two new days', () => {
  const log = [slip(0), slip(2)], done = [{ id: 'sub2d', date: on(3), right: 2, of: 2 }];
  assert.equal(helps(log, 3, done), false);
  assert.equal(helps(log, 3, [{ ...done[0], id: 'other' }]), true, 'another lesson');
  assert.equal(helps([...log, slip(5)], 5, done), false); assert.equal(helps([...log, slip(5), slip(7)], 7, done), true);
  assert.equal(helps([...log, slip(4), slip(6)], 9), false, 'slips during the 7 days do not make it longer');
  assert.equal(helps([...log, slip(6), slip(9)], 9), false); assert.equal(helps([...log, slip(9), slip(11)], 11), true);
});

test('real practices: a child who always gets this sum wrong is asked, and Today stays the same', () => {
  const s = C.newState(), rng = seeded(3);
  let asked = 0;
  for (let n = 0; n < 60; n++) {
    const with_ = copy(s), without = copy(s);
    with_.lessons = [{ id: 'sub2d', date: on(n), right: 1, of: 4 }];
    for (const e of without.log) delete e.sums;
    for (const x of [copy(s), with_, without]) C.startSession(x, on(n), seeded(n)); // the first one only fills the list of levels without questions
    assert.deepEqual(with_.session, without.session, 'what is kept for the lessons changes no question');
    live(s, on(n), i => i.id !== SUB, rng);
    if (canHelp(sub, s, on(n))) asked++;
  }
  assert.ok(asked > 0 && s.log.some(e => e.sums), `${asked}`);
  assert.ok(s.log.every(e => !e.sums || e.sums.every(x => x === SUB)));
  assert.deepEqual(C.importBackup(C.exportBackup(s)), s);
});

test('backup: the lessons are in it, older ones work, bad ones are refused, and a new start keeps them', () => {
  const s = pretendChild(DAY); s.session = null; s.parked = {}; s.log.push(slip(0));
  s.lessons = [{ id: 'sub2d', date: DAY, right: 3, of: 4 }, { id: 'gone-one', date: DAY, right: 0, of: 2 }];
  assert.deepEqual(C.importBackup(C.exportBackup(s)), s);
  assert.deepEqual(C.restartPlacement(s).lessons, s.lessons);
  const { lessons, ...old } = s; assert.deepEqual(C.importBackup(JSON.stringify(old)), { ...s, lessons: [] });
  for (const bad of [{ lessons: {} }, { lessons: [{ ...lessons[0], date: 'x' }] }, { lessons: [{ ...lessons[0], id: '<b>' }] }, { lessons: [{ ...lessons[0], right: -1 }] }, { log: [slip(0, { sums: ['nope'] })] }]) assert.throws(() => C.importBackup(JSON.stringify({ ...s, ...bad })), JSON.stringify(bad));
});
