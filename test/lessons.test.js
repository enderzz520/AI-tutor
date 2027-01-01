// The Lessons door: the list of lessons, when a card says that it can help, and what is kept.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const C = require('../core.js');
const T = require('../topics.js');
const M = require('../map-rules.js');
const { LESSONS, canHelp } = require('../lessons.js');
const { pretendChild, live, seeded, loadLessons } = require('../tools/pretend-child.js');
loadLessons();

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
    assert.ok((l.helps.length || l.asks && l.once) && l.helps.every(x => T.READING_TOPICS.includes(x) || C.SKILL_IDS.includes(x) || C.THINK_IDS.includes(x) || T.MADE.includes(x) || T.LANGUAGE_TOPICS.includes(x) || Object.values(T.SKILL_ALSO).flat().includes(x)), l.id);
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

test('real practices: what is kept for the lessons does not change Today', () => {
  const s = C.newState(), rng = seeded(3), helps = sub.helps.flatMap(h => [h, T.SKILL_TOPIC[h], T.THINK_TOPIC[h]]);
  // A lesson that helps a point that was wrong already is meant to bring it back (easierFirst): no promise that Today stays the same then
  const unlocked = n => helps.some(topic => { const last = s.log.findLast(e => e.wrong?.includes(topic))?.date; return last && last < on(n); });
  for (let n = 0; n < 60; n++) {
    const withSums = copy(s), without = copy(s); // what went wrong is kept on the log for the lessons; older logs had none
    for (const e of without.log) delete e.sums;
    for (const x of [copy(s), withSums, without]) C.startSession(x, on(n), seeded(n)); // the first one only fills the list of levels without questions
    if (![withSums, without].some(x => x.session.items[0].kind === 'lesson') && !unlocked(n)) assert.deepEqual(withSums.session, without.session, 'what is kept for the lessons changes no question');
    live(s, on(n), i => i.id !== SUB, rng);
  }
  assert.ok(s.log.every(e => !e.sums || e.sums.every(x => x === SUB)));
  assert.deepEqual(C.importBackup(C.exportBackup(s)), s);
});

test('a child who cannot do this sum, nor what needs it, is asked soon after "where to start", and the lesson is offered', () => {
  // When something harder is right, the sum counts as shown and is not asked
  const hard = new Set([SUB, ...Object.keys(M.chain(C.INDEX, T.SKILL_TOPIC[SUB], 'after'))]);
  for (const seed of [1, 2, 3, 4]) {
    const s = C.newState(), rng = seeded(seed);
    let first = 0, offered = 0;
    for (let n = 0; n < 30; n++) {
      const { items } = live(s, on(n), i => !hard.has(i.id) && !(i.kind === 'math' && hard.has(T.SKILL_TOPIC[i.id])), rng);
      if (n > 5 && items.some(i => i.id === SUB)) first ||= n;
      if (canHelp(sub, s, on(n))) offered++;
    }
    assert.ok(first && first <= 20 && offered, `seed ${seed}: day ${first}, offered ${offered} times`);
  }
});

test('backup: the lessons are in it, older ones work, bad ones are refused, and a new start keeps them', () => {
  const s = pretendChild(DAY); s.session = null; s.parked = {}; s.log.push(slip(0));
  s.lessons = [{ id: 'sub2d', date: DAY, right: 3, of: 4 }, { id: 'gone-one', date: DAY, right: 0, of: 2 }];
  assert.deepEqual(C.importBackup(C.exportBackup(s)), s);
  assert.deepEqual(C.restartPlacement(s).lessons, s.lessons);
  const { lessons, ...old } = s; assert.deepEqual(C.importBackup(JSON.stringify(old)), { ...s, lessons: [] });
  for (const bad of [{ lessons: {} }, { lessons: [{ ...lessons[0], date: 'x' }] }, { lessons: [{ ...lessons[0], id: '<b>' }] }, { lessons: [{ ...lessons[0], right: -1 }] }, { log: [slip(0, { sums: ['nope'] })] }]) assert.throws(() => C.importBackup(JSON.stringify({ ...s, ...bad })), JSON.stringify(bad));
});

test('a hint that is shown in part says itself which sentence tells the child what to do, and that one is on the page', () => {
  const { FEEDBACK } = require('../feedback.js'), { SAYS_TO_DO } = require('../lessons.js'), { seeded } = require('../tools/pretend-child.js');
  for (const lesson of LESSONS) {
    const task = new Set(); // what to do now, before any mistake: only one sentence is shown
    if (lesson.steps) for (let seed = 0; seed < 60; seed++) for (const p of lesson.make(seeded(seed)).together) for (const step of lesson.steps(p)) task.add(step.say).add(step.right ?? step.say);
    for (const [id, line] of Object.entries(lesson.lines)) {
      assert.doesNotMatch(line, /\*/, id);
      const parts = FEEDBACK.sentences(line), toDo = SAYS_TO_DO[id];
      if (toDo) { assert.equal(parts.length, line.split(/(?<=[.?!]) /).length, id); assert.ok(toDo.every(n => n >= 1 && n <= parts.length), id); }
      if (!/-(watch-\d+|end|end-soon)$/.test(id) && parts.length > (task.has(id) ? 1 : 2)) assert.ok(toDo, `${id}: put a star before the sentence that says what to do`);
      for (const [before, most] of [[0, 1], [0, 2], [1, 2]]) { // before: “You wrote 7.”
        const stay = FEEDBACK.keepToDo(parts.length + before, most, toDo);
        for (const n of toDo ?? [1]) assert.ok(stay.includes(parts.length + before - n), id);
      }
    }
  }
  const shown = (id, most = 2) => { const line = LESSONS.find(l => l.lines[id]).lines[id], parts = FEEDBACK.sentences(line); return FEEDBACK.keepToDo(parts.length, most, SAYS_TO_DO[id]).map(i => parts[i]).join(' '); };
  assert.equal(shown('en-stop-help-where'), 'Read it aloud. Where does your voice stop?');
  assert.equal(shown('place-err-squares'), 'Look only at the big blue squares. Count in hundreds.');
  assert.equal(shown('en-main-step-odd', 1), 'Drag it out.');
});

test('the ten newest lessons: a card for the point, “For you” on their tab, and Today begins with one on the day after the second mistake', () => {
  const NEW = { needed: 'mt_AR-K72OIIO', divide: 'mt_iNdrM2-oJf', undo: 'sub20', weigh: 'mt_zd0YkB3xNj', jugs: 'mt_4lp_b5Pzik', about: 'mt_QaYfeVL-0C', dates: 'mt_tVvZVWO5d6', 'en-parts': 'mt_HrgDjxcWvf', 'en-list': 'mt_ntqNLHsj5n', 'en-agree': 'mt_u7Jxjjatkh' };
  for (const [id, point] of Object.entries(NEW)) {
    const lesson = LESSONS.find(l => l.id === id), s = C.newState(), record = { stage: 0, due: on(3), level: 1, run: -1 };
    assert.equal(lesson.subject ?? 'maths', id.startsWith('en-') ? 'english' : 'maths');
    s.placement.done = true; if (id === 'undo') s.math[point] = record; else s.topics[point] = record;
    s.log = [0, 2].map(n => ({ date: on(n), seconds: 300, done: true, kind: 'practice', day: 'reading', ...(id === 'undo' ? { sums: [point] } : { wrong: [point] }) }));
    assert.ok(canHelp(lesson, s, on(3)), id); assert.ok(!canHelp(lesson, { ...s, log: s.log.slice(1) }, on(3)), `${id}: once is not enough`);
    assert.equal(C.lessonToday(s, on(3), 'language')?.id, id); assert.equal(C.lessonToday(s, on(3), 'reading'), null);
    C.startSession(s, on(3), seeded(1)); assert.deepEqual([s.session.items[0].kind, s.session.items[0].id], ['lesson', id]);
  }
});
