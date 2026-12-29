// The extra question stays out of the monthly test and out of the lessons.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const C = require('../core.js');
const T = require('../topics.js');
const EXAM = require('../exam.js');
const BOOK = require('../exam-book.js');
const { SKILLS } = require('../questions.js');
const { LESSON_LINES, newLesson, lessonCheck, lessonNext } = require('../lesson.js');
const B = require('../lesson-bar.js');
const S = require('../lesson-share.js');
for (const f of ['place', 'times', 'pay']) require(`../lesson-${f}.js`);
const { LESSONS } = require('../lessons.js');

const DAY = '2027-03-02';
const PHRASE = 'Now try one like it';
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const wrongFor = q => q.order ? [...q.answer].reverse() : q.write ? q.tap ? { at: q.answer, word: 'zz' } : 'zz' : q.choices ? (q.answer + 1) % q.choices.length : q.tap ? q.answer ? 0 : 1 : q.answer + 1;

function sit(door, items) {
  const s = C.newState();
  s.placement.done = true;
  s.placement.date = DAY;
  s.log.push({ date: DAY, seconds: 0, done: false, kind: 'practice', door });
  s.session = { date: DAY, door, kind: 'practice', pos: 0, items, at: 0 };
  return s;
}
const answer = (s, ok) => { C.record(s, ok, DAY); C.next(s, DAY); };
const noPhrase = (text, where) => assert.ok(!String(text).includes(PHRASE), where);

test('the monthly test never shows one more like it and its score stays put', () => {
  const sheet = EXAM.start(4);
  for (const part of EXAM.PARTS) {
    for (let n = 0; n < sheet.parts[part].given.length; n++) { if (part === 'maths' && n === EXAM.FIRST) EXAM.route(sheet); EXAM.answer(sheet, part, n, wrongFor(EXAM.questions(sheet, part)[n].q)); }
    EXAM.handIn(sheet, part, DAY);
  }
  const before = structuredClone(EXAM.score(sheet));
  const book = C.newState();
  book.placement.done = true;
  book.placement.date = DAY;
  book.exam.tests.push(sheet);
  BOOK.note(book);
  assert.deepEqual(EXAM.score(sheet), before);
  assert.ok(book.log.some(e => e.door === 'exam'));
  assert.ok(book.log.every(e => !e.fresh));
  const walk = (x, seen = new Set()) => {
    if (!x || typeof x !== 'object' || seen.has(x)) return;
    seen.add(x);
    assert.equal(x.again, undefined);
    for (const v of Object.values(x)) if (typeof v === 'string') noPhrase(v, 'exam sheet'); else walk(v, seen);
  };
  walk(sheet);
  noPhrase(read('exam-page.js'), 'exam-page.js');
  assert.ok(!read('exam-page.js').includes('tryLike'));
  assert.ok(!read('exam.html').includes('app.js'));

  for (const [door, item] of [['exam', { kind: 'math', id: 'within10', ...SKILLS.find(s => s.id === 'within10').make(C.repeatable(3)) }], ['lessons', { kind: 'math', id: 'within10', ...SKILLS.find(s => s.id === 'within10').make(C.repeatable(4)) }]]) {
    const items = [structuredClone(item)];
    const s = sit(door, items);
    answer(s, false);
    assert.equal(items.some(i => i.again), false, door);
    assert.equal(s.session, null, door);
    assert.deepEqual(EXAM.score(sheet), before);
  }

  const practice = [ { kind: 'math', id: 'within10', ...SKILLS.find(s => s.id === 'within10').make(C.repeatable(21)) } ];
  const sitting = sit('today', practice);
  answer(sitting, false);
  assert.equal(practice[1].again, true);
  assert.deepEqual(sitting.log[0].sums, ['within10']);
  answer(sitting, false);
  assert.deepEqual(sitting.log[0].sums, ['within10'], 'the extra answer is not a second slip');
  assert.deepEqual(EXAM.score(sheet), before);
  assert.equal(book.lessons.length, 0);
});

test('a mistake inside a lesson stays inside that lesson', () => {
  for (const f of ['lesson.js', 'lesson-bar.js', 'lesson-share.js', 'lesson-steps.js', 'lesson-place.js', 'lesson-times.js', 'lesson-pay.js']) {
    const src = read(f);
    noPhrase(src, f);
    assert.ok(!src.includes('tryLike') && !src.includes('likeIt'), f);
  }
  assert.deepEqual(LESSONS.map(l => l.id), ['sub2d', 'bar', 'share', 'place', 'times', 'pay']);
  for (const lesson of LESSONS) {
    lesson.start();
    assert.equal(lesson.result(), null, lesson.id);
    noPhrase(lesson.parent(), lesson.id);
    for (const text of Object.values(lesson.lines)) noPhrase(text, lesson.id);
  }

  const sub = newLesson(), said = [];
  const keep = () => { said.push(sub.say); noPhrase(LESSON_LINES[sub.say], sub.say); };
  for (let i = 0; i < 5; i++) { keep(); lessonNext(sub); }
  while (sub.part !== 'end') {
    keep();
    if (sub.part === 'together') {
      while (sub.step < 3 && sub.misses < 3) {
        lessonCheck(sub, sub.sum.steps[sub.step].to + 1);
        keep();
        if (sub.misses === 3 && sub.step < 2) lessonNext(sub);
      }
    } else lessonCheck(sub, sub.sum.answer + 1);
    lessonNext(sub);
  }
  keep();
  const subScore = { right: sub.right, of: sub.of };
  assert.equal(sub.part, 'end');
  assert.ok(sub.of > 0 && sub.right === 0);

  const bar = B.newBarLesson();
  for (let i = 0; i < 5; i++) { noPhrase(B.BAR_LINES[bar.say], bar.say); B.barNext(bar); }
  B.barSetSize(bar, bar.prob.rel === 'fewer' ? 'longer' : 'shorter');
  B.barCheck(bar);
  noPhrase(B.BAR_LINES[bar.say], bar.say);
  assert.equal(bar.right, 0);
  const barScore = bar.right;

  const share = S.newShareLesson();
  for (let i = 0; i < 6; i++) { noPhrase(S.SHARE_LINES[share.say], share.say); S.shareNext(share); }
  S.shareCheck(share);
  noPhrase(S.SHARE_LINES[share.say], share.say);
  assert.equal(share.right, 0);
  const shareScore = share.right;

  const item = { kind: 'math', id: 'within10', ...SKILLS.find(s => s.id === 'within10').make(C.repeatable(8)) };
  answer(sit('today', [item]), false);
  assert.deepEqual({ right: sub.right, of: sub.of }, subScore);
  assert.equal(bar.right, barScore);
  assert.equal(share.right, shareScore);
  for (const lesson of LESSONS) assert.equal(lesson.result(), null, lesson.id);
  assert.ok(T.MADE.length);
});
