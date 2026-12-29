// A child alone with the iPad: easier questions when it gets too much, what this week brought, what Today was, and one thing at a time on the home page.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const C = require('../core.js');
const { seeded } = require('../tools/pretend-child.js');
const W = require('../week.js'), { GROWTH } = require('../growth.js');
const DAY = '2027-02-10', on = n => C.addDays(DAY, n), CLOCK = 'mt_0XxyaQLRhn'; // a Wednesday

// One day of "where to start". knows(item): right, or "I don't know yet"
function start(s, day, knows, seed) {
  const rng = seeded(seed), seen = [];
  C.startSession(s, day, rng);
  while (s.session?.kind === 'check') { const i = s.session.items[s.session.pos]; if (!i.teach) { seen.push(i); const ok = !!i.easy || knows(i); if (!ok) i.unsure = true; C.record(s, ok, day); } C.next(s, day, rng); }
  s.session = null; // the few easy questions that follow a short one are not part of it
  return seen;
}
test('where to start: "I don\'t know yet" three times brings the easy question of every line first, and the day gets shorter', () => {
  for (let seed = 1; seed <= 10; seed++) {
    const s = C.newState(), one = start(s, DAY, () => false, seed), two = start(s, on(1), () => false, seed), third = one.filter(i => i.unsure)[2];
    assert.ok(one.slice(one.indexOf(third) + 1).filter(i => i.line).every(i => i.level === 1), 'only easy ones after the third');
    assert.ok(one.length <= 12 && two.length <= 9, `${one.length} and ${two.length}, it was 18 and 13`);
    assert.ok(s.placement.done && Object.values(s.placement.lines).every(l => l.level === 1 && l.got.length === 2));
    assert.deepEqual(C.importBackup(C.exportBackup(s)), s);
  }
});
test('where to start: the levels come out the same, whether the easy question was asked first or not', () => {
  for (const top of [1, 2]) for (let seed = 1; seed <= 10; seed++) {
    const s = C.newState(), knows = i => i.kind !== 'word' && i.level <= top;
    s.session = null; start(s, DAY, knows, seed); start(s, on(1), knows, seed);
    assert.deepEqual(Object.values(s.placement.lines).map(l => l.level), Array(10).fill(2), `knows level ${top}`);
  }
  const s = C.newState(); C.startSession(s, DAY, seeded(1)); s.session.low = true; // easier, and then level 2 is right: back to the usual way
  const got = []; for (let n = 0; n < 6; n++) { const i = s.session.items[s.session.pos]; got.push([i.line, i.level]); C.record(s, true, DAY); C.next(s, DAY, seeded(n)); }
  assert.deepEqual(got.slice(1, 5), [['place', 1], ['place', 2], ['ends', 2], ['ends', 3]]);
  assert.deepEqual(s.placement.lines.place.got, [true, false]);
});

const sum = (a, b, more) => ({ kind: 'math', id: 'add2d2dCarry', text: `${a} + ${b} = ?`, answer: a + b, hint: 'x', ok: true, ...more }), TOPIC = SKILL_TOPIC.add2d2dCarry;
const miss = (date, more) => ({ date, ask: '38 + 24 = ?', said: '52', right: '62', ...more });
test('this week: only a mistake of last week, with a right answer of this week, once', () => {
  const missed = { [TOPIC]: [miss(on(-6))] }, right = W.note({}, missed, sum(47, 35), DAY), q = W.find({ shown: '', right }, missed, [], DAY);
  assert.deepEqual([q.kind, q.id, q.again, q.week.was.ask, q.week.now.ask, q.week.now.right], ['math', 'add2d2dCarry', true, '38 + 24 = ?', '47 + 35 = ?', '82']);
  assert.notEqual(q.text, '47 + 35 = ?'); assert.ok(!JSON.stringify(q.week).includes('52'), 'the wrong answer is not shown again');
  assert.equal(W.find({ shown: '2027-02-08', right }, missed, [], DAY), null, 'once a week');
  assert.equal(W.find({ shown: '', right }, missed, [], on(7)), null, 'both are old by then');
  assert.equal(W.find({ shown: '', right }, { [TOPIC]: [miss(on(-1)), miss(on(-6))] }, [], DAY), null, 'wrong again this week');
  for (const list of [[miss(on(-1))], [miss(on(-20))], [miss(on(-6), { drawn: true })], [miss(on(-6), { ask: '听写整句' })], []]) assert.equal(W.note({}, { [TOPIC]: list }, sum(47, 35), DAY), null, JSON.stringify(list));
  for (const more of [{ again: true }, { example: true }, { kind: 'challenge' }]) assert.equal(W.note({}, missed, sum(47, 35, more), DAY), null, 'not a first try');
});
test('this week: the two are really the same kind, and the old one can be understood on its own', () => {
  const find = (ask, more) => W.note({}, { [TOPIC]: [miss(on(-6), { ask, ...more })] }, sum(47, 35), DAY);
  assert.ok(find('38 + 24 = ?')); assert.equal(find('38 − 24 = ?'), null); assert.equal(find('How many legs do 3 spiders have?'), null);
  assert.equal(W.near({ ask: 'Which sum is right?' }, { ask: 'Which sum is right?' }), 1); assert.equal(W.note({}, { [TOPIC]: [miss(on(-6), { ask: 'Which sum is right?' })] }, sum(1, 1, { text: 'Which sum is right?' }), DAY), null, 'the choices are not in the drawer');
});
test('what Today was: at most three lines, nothing about mistakes, and nothing made up', () => {
  const s = C.newState(); s.placement.done = true; s.topics[CLOCK] = { stage: 1, due: on(3), level: 1, run: 1 };
  s.log = [{ date: on(-7), done: true, wrong: [CLOCK] }, { date: DAY, done: true, day: 'reading' }];
  const ok = { kind: 'made', id: CLOCK, ok: true, text: 'x' }, more = (n, good) => Array.from({ length: n }, () => ({ kind: 'dict', id: 'a1', ok: good }));
  globalThis.wonLine = require('../use.js').wonLine;
  const says = items => GROWTH.news(s, items, DAY).says;
  assert.deepEqual(says([ok, sum(8, 5), ...more(7, true), ...more(2, false)]), [`<b>${GROWTH.NAME(CLOCK)}.</b> It was hard before!`, 'Today you worked out 8 + 5.', '11 questions done. 9 right the first time.']);
  assert.deepEqual(says([sum(8, 5), ...more(9, false)]).at(-1), '10 questions done.', 'a hard day: only how much');
  assert.deepEqual(says([]), []); assert.deepEqual(says([{ ...ok, ok: false }]), []);
});

// home.js as it is, with stand-ins for the rest of the page
function home(more = {}) {
  const box = vm.createContext({ today: () => DAY, addDays: C.addDays, EXAM: { PARTS: [], open: () => null }, EXAM_BOOK: { isOn: () => true }, WRITE_BETTER: { nextWriting: () => ({ minutes: 9 }) }, nextDoor: () => 'reading', toCheck: () => false, HEROES: { a: 'A', b: 'B' }, hero: 'a', needHero: false, starting: null, broken: false, saveFailed: false, inkFailed: false,
    scene: () => '', art: () => '', grownups: '<button data-hold>', showLine: () => '', leftIn: () => 9, writingDoor: () => '<small>Step 3 of 4</small>', BACKUP: { dot: () => '', isLate: () => false }, examCard: () => '',
    state: { log: [], lessons: [], session: null, parked: {}, exam: { tests: [] } }, ...more });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'home.js'), 'utf8'), box);
  return { view: () => vm.runInContext('startView()', box), set: line => vm.runInContext(line, box) };
}
const marks = html => (html.match(/<small(?: class="help")?>(?!A mix|Done|Keep going\. 9|Grown)[^<]*/g) ?? []).map(x => x.replace(/<[^>]*>/, ''));
test('the home page: before Today nothing calls louder, after it one door has a label', () => {
  const h = home({ EXAM_BOOK: { isOn: () => false } });
  h.set("state.parked.write = { door: 'write', date: today(), pos: 2, items: [{}] }; state.parked.maths = { door: 'maths', date: today(), pos: 2, items: [{}] }");
  assert.deepEqual(marks(h.view()), []); assert.equal(h.view().match(/class="door /g).length, 8);
  h.set("state.log.push({ date: today(), done: true, day: 'reading' })");
  assert.deepEqual(marks(h.view()), ['Try this?']);
});
test('the home page: the title and the Today button agree while Today is half done', () => {
  const h = home({ EXAM_BOOK: { isOn: () => false } });
  h.set("state.log.push({ date: today(), done: true, kind: 'check' }); state.session = { door: 'today', date: today(), pos: 3, items: [{}, {}, {}, {}] }");
  const page = h.view();
  assert.match(page, /Keep going\. 9 to go/); assert.match(page, /You can keep going with Today/); assert.doesNotMatch(page, /That is all/);
});
test('the first time a friend is picked, and a late backup is asked for only after Today', () => {
  assert.match(home({ needHero: true }).view(), /Pick a friend[\s\S]*data-hero="a"[\s\S]*data-hero="b"/);
  const h = home({ BACKUP: { dot: () => '', isLate: () => true } });
  assert.doesNotMatch(h.view(), /save your work/); h.set("cheer = 'today'"); assert.match(h.view(), /data-hold="backup">Please ask a grown-up to save your work/);
});
test('a question after a mistake does not make the road longer', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8'), box = vm.createContext({ isRead: () => false, readOver: () => true, MATHS_TRY: { isDone: q => q.ok !== undefined }, READ_OUT: { extra: () => 0 } });
  vm.runInContext(src.match(/const ownOnes = [\s\S]*?READ_OUT\.extra\(s\);/)[0].replace(/const /g, 'var '), box);
  const items = [{ ok: true }, { ok: false }, {}, {}, {}], before = box.leftIn({ pos: 1, items });
  items.splice(2, 0, { again: true });
  assert.deepEqual([before, box.leftIn({ pos: 1, items }), box.leftIn({ pos: 2, items }), box.leftIn({ pos: 3, items })], [3, 3, 3, 3]);
});
