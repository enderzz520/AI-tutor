// One bad record costs only itself. Everything else stays, and the text that was bad is set aside with its date.
const test = require('node:test');
const assert = require('node:assert/strict');
const box = {}; let room = Infinity;
globalThis.localStorage = new Proxy({ getItem: k => box[k] ?? null, removeItem: k => { delete box[k]; }, setItem: (k, v) => { if (Object.entries(box).reduce((n, [x, y]) => n + (x === k ? 0 : y.length), 0) + v.length > room) throw new Error('full'); box[k] = String(v); } },
  { ownKeys: () => Object.keys(box), getOwnPropertyDescriptor: (_, k) => k in box ? { enumerable: true, configurable: true, value: box[k] } : undefined });
let DAY = '2027-02-10';
Object.assign(globalThis, { KEY: 'ai-tutor', today: () => DAY });
const C = require('../core.js'), B = require('../backup.js'), EXAM = require('../exam.js');
const { pretendChild, seeded } = require('../tools/pretend-child.js');
const copy = x => JSON.parse(JSON.stringify(x));

const piece = { id: 'snail-a1', unit: 'snail', seed: 1, step: 4, at: 0, seen: [], placed: 0, slips: 0, missed: false, topic: null, side: null, who: null, where: null, picks: [], crossed: [], pages: 1, ink: [], date: '2027-02-01' };
function full() {
  const s = copy(pretendChild(DAY)), text = Object.keys(TEXTS).slice(0, 2);
  s.reading = { ...s.reading, texts: Object.fromEntries(text.map(id => [id, { date: DAY, right: 3, of: 5, missed: ['infer'] }])), now: { id: text[1], seed: 3, got: [true] } };
  s.lessons = [{ id: 'one', date: DAY, right: 2, of: 3 }, { id: 'two', date: DAY, right: 1, of: 3 }]; s.writing = [piece, { ...piece, id: 'boot-b2', unit: 'boot' }];
  s.spell.taught = Object.fromEntries(Object.keys(SOUNDS).slice(0, 2).map(k => [k, DAY])); s.spell.missed = { cake: 1, snake: 2 };
  s.challenge = { level: 2, run: [], kinds: Object.fromEntries(CHALLENGES.slice(0, 2).map(k => [k.id, { date: DAY, how: 'alone' }])) };
  s.said = ['a', 'b']; s.echo = ['c', 'd']; s.think.help = ['moreThan', 'time'];
  const one = p => EXAM.PARTS.reduce((o, x) => ({ ...o, [x]: { given: [], late: [], seconds: 5, done: false, print: 7 } }), {});
  s.exam = { tests: [{ version: 1, seed: 1, parts: one(), began: DAY }, { version: 1, seed: 2, parts: one(), began: DAY }], open: false, later: null };
  s.quick = { date: DAY, knew: 7, hard: [['twos', '2 × 4 = ?'], ['twos', '2 × 7 = ?']] }; s.ways = { [first(s.topics)]: [{ date: DAY, text: 'how many' }, { date: DAY, text: 'how much', check: true }] };
  s.reason = { date: DAY, ids: ['hundreds', 'turned'] };
  return copy(C.importBackup(JSON.stringify(s)));
}
const first = o => Object.keys(o)[0];

test('one bad record of each kind: it goes, all the others are still there', () => {
  const good = full(), k = { math: first(good.math), words: first(good.words), topics: first(good.topics), text: first(good.reading.texts), dict: first(good.dict.records), line: first(good.placement.lines), kind: first(good.challenge.kinds), sound: first(good.spell.taught) };
  const cases = { // what is spoilt, and what the records should be then
    math: [s => { s.math[k.math].due = 'soon'; }, s => { delete s.math[k.math]; }], words: [s => { s.words[k.words] = 5; }, s => { delete s.words[k.words]; }], topics: [s => { s.topics[k.topics].stage = -1; }, s => { delete s.topics[k.topics]; }],
    think: [s => { s.think.help[0] = 'nothing'; }, s => { s.think.help.shift(); }], dict: [s => { s.dict.records[k.dict].ok = 'yes'; }, s => { delete s.dict.records[k.dict]; }], challenge: [s => { s.challenge.kinds[k.kind].how = 'x'; }, s => { delete s.challenge.kinds[k.kind]; }],
    reading: [s => { s.reading.texts[k.text].right = 'all'; }, s => { delete s.reading.texts[k.text]; }], said: [s => { s.said[0] = '<b>'; }, s => { s.said.shift(); }], echo: [s => { s.echo[1] = 7; }, s => { s.echo.pop(); }], lessons: [s => { s.lessons[0].date = null; }, s => { s.lessons.shift(); }],
    writing: [s => { s.writing[0].step = 9; }, s => { s.writing.shift(); }], spell: [s => { s.spell.taught[k.sound] = 'x'; }, s => { delete s.spell.taught[k.sound]; }], exam: [s => { s.exam.tests[0].seed = 'x'; }, s => { s.exam.tests.shift(); }], log: [s => { s.log[3].seconds = null; }, s => { s.log.splice(3, 1); }],
    quick: [s => { s.quick.hard[0] = 'x'; }, s => { s.quick.hard.shift(); }], ways: [s => { s.ways[first(s.ways)][0].date = 'x'; }, s => { s.ways[first(s.ways)].shift(); }],
    reason: [s => { s.reason.ids[0] = 'x'; }, s => { s.reason.ids.shift(); }],
    placement: [s => { s.placement.lines[k.line].level = 9; }, s => { delete s.placement.lines[k.line]; }],
  };
  assert.deepEqual(Object.keys(cases).sort(), Object.keys(good).filter(x => !['v', 'session', 'parked'].includes(x)).sort(), 'every kind of record is tried');
  for (const [name, [spoil, left]] of Object.entries(cases)) {
    const bad = copy(good), want = copy(good), lost = []; spoil(bad); left(want);
    assert.notDeepEqual(bad, good, name); assert.deepEqual(copy(C.importBackup(JSON.stringify(bad), lost)), want, name); assert.deepEqual([...lost], [name]);
    if (name !== 'spell') assert.throws(() => C.importBackup(JSON.stringify(bad)), undefined, `${name}: without a list it is as strict as before`);
  }
  const lost = []; assert.deepEqual(copy(C.importBackup(JSON.stringify(good), lost)), good); assert.equal(lost.length, 0);
});

test('a whole part is gone or odd: the rest stays, and nobody begins again', () => {
  const good = full();
  for (const name of Object.keys(good).filter(x => !['v', 'session', 'parked'].includes(x))) for (const odd of [null, 5, 'x', []]) {
    const lost = [], back = copy(C.importBackup(JSON.stringify({ ...good, [name]: odd }), lost));
    for (const other of Object.keys(good)) if (other !== name) assert.deepEqual(back[other], good[other], `${name}: ${other}`);
    if (odd !== null && !(Array.isArray(odd) && Array.isArray(good[name]))) assert.ok(lost.length, name);
    if (name === 'placement') { assert.equal(back.placement.done, true); assert.ok(back.placement.date); C.openDoor(back, DAY, 'today', seeded(3)); assert.equal(back.session.kind, 'practice'); }
  }
  for (const p of ['done', 'date', 'skill', 'missed', 'notYet', 'group', 'groupsNotYet', 'lines', 'tune']) { const bad = copy(good); bad.placement[p] = 'x'; assert.equal(C.importBackup(JSON.stringify(bad), []).placement.done, true, p); }
  for (const text of ['', '{', 'null', '[]', '{"v":3}']) assert.throws(() => C.importBackup(text, []));
});

test('a practice that is under way still finds its line in the log', () => {
  const gone = Object.assign(['log', 'log'], { log: [1, 4] }), at = n => { const s = { at: n }; return B.moved(s, gone) && s.at; };
  assert.deepEqual([0, 1, 2, 4, 6].map(at), [0, false, 1, false, 4]); assert.ok(B.moved({ at: 3 }, []));
});

test('what could not be read is set aside with its date, next to the one before, and the parent page says so', () => {
  assert.equal(B.lostSays(), ''); box['ai-tutor-broken'] = 'from before';
  assert.ok(B.setBroken('one', ['words', 'words', 'log'])); assert.match(B.lostSays(), /2 月 10 日打开时，有 3 条记录坏了，没有用（拼写、练习日期）。其余的都还在/);
  assert.ok(B.setBroken('one', ['words'])); assert.ok(B.setBroken('two')); assert.match(B.lostSays(), /整份记录读不出来/);
  assert.equal(B.brokenCopies().length, 3); assert.ok(B.brokenCopies().slice(0, 2).every(k => /^ai-tutor-broken-2027-02-10 \d\d:\d\d:\d\d/.test(k)));
  assert.deepEqual(new Set(B.brokenCopies().map(k => box[k])), new Set(['from before', 'one', 'two']));
  room = Object.values(box).join('').length + 60; // no room for one more: the oldest goes, the last two stay
  assert.ok(B.setBroken('x'.repeat(65))); assert.ok(!('ai-tutor-broken' in box)); assert.ok(B.brokenCopies().length >= 2);
  room = 0; const had = B.brokenCopies().length; assert.equal(B.setBroken('y'), false); assert.ok(B.brokenCopies().length >= 1 && had >= 2); room = Infinity;
  DAY = '2027-02-25'; assert.equal(B.lostSays(), ''); DAY = '2027-02-10';
});

test('more than a week without a backup: one Chinese line for the parent on the home page, with the button that saves', () => {
  globalThis.state = { log: [{ date: '2027-02-03' }] }; assert.equal(B.homeLine(), ''); state.log[0].date = '2027-02-02'; assert.match(B.homeLine(), /给家长：还没有备份过<.*<button data-backup="save">备份<\/button>/);
  B.mark(); assert.equal(B.homeLine(), ''); DAY = '2027-02-18'; assert.match(B.homeLine(), /给家长：8 天没备份了</); DAY = '2027-02-10';
});
