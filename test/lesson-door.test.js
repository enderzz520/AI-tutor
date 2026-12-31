// Lessons for two subjects behind one door, and going on where a lesson was left.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

function page(day = '2027-03-01', store = new Map()) {
  const box = { console, structuredClone, canHelp: require('../core.js').canHelp, localStorage: { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)) } };
  vm.createContext(box);
  vm.runInContext(`let screen = 'start', typed = '', strokes = [], noVoice = false, cheer = null, renderedAt = 0, hero = 'lucy'; const heard = [];
    const scene = () => '', island = () => '', art = () => '', hush = () => {}, fetchClip = () => {}, save = () => {}, grownups = '', keypad = () => '', tools = () => '', pad = () => '', checkButton = () => '', render = () => {};
    const readAloud = q => heard.push(q.id), say = () => {}, today = () => '${day}', state = { lessons: [], log: [] }, PICTURES = { TOOLS: new Proxy({}, { get: () => () => '' }) };
    const addDays = (s, n) => { const d = new Date(s + 'T00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };`, box);
  for (const f of ['lessons.js', 'lesson.js', 'lesson-common.js', 'lesson-bar.js', 'lesson-share.js', 'lesson-steps.js', 'lesson-times.js', 'lesson-english.js', 'lesson-reading.js', 'lesson-writing.js']) vm.runInContext(read(f), box, { filename: f });
  return { store, run: code => vm.runInContext(code, box) };
}

test('every lesson goes on where it was left, also after the page was closed', () => {
  const p = page(), ids = p.run('LESSONS.map(l => l.id)');
  for (const id of ids) {
    const old = p.run(`lessonActions.lesson({ lesson: '${id}' }); lessonActions.next(); lessonActions.next(); lessonActions.home(); taught.sayId()`);
    assert.equal(page('2027-03-09', p.store).run(`lessonActions.lesson({ lesson: '${id}' }); taught.sayId()`), old, id);
    assert.notEqual(page('2027-03-20', p.store).run(`lessonActions.lesson({ lesson: '${id}' }); taught.sayId()`), old, `${id}, after more than two weeks`);
  }
});

test('only looking in leaves nothing behind, and what does not fit any more starts again', () => {
  const p = page();
  p.run(`lessonActions.lesson({ lesson: 'times' }); lessonActions.home();`);
  assert.equal(p.run('Object.keys(openLessons(today())).length'), 0);
  for (const at of ['{"moves":3}', '{"part":"together","moves":3,"say":"times-step-cut","together":[]}', '{"part":"watch","moves":2,"say":"gone"}']) {
    p.store.set('ai-tutor-lessons-open', `{"times":{"date":"2027-03-01","at":${at}}}`);
    assert.equal(p.run(`lessonActions.lesson({ lesson: 'times' }); taught.sayId()`), 'times-watch-0', at);
  }
  p.store.set('ai-tutor-lessons-open', 'broken');
  assert.equal(p.run(`lessonsView().includes('Keep going')`), false);
});

test('a tab for each subject, eight cards on a page, and the ones to go on with come first', () => {
  const p = page(), shown = () => [...p.run('lessonsView()').matchAll(/data-lesson="([^"]+)"/g)].map(m => m[1]);
  p.run(`LESSONS.splice(0, 99, ...LESSONS.filter(l => subjectOfLesson(l) === 'maths'))`);
  assert.ok(!p.run('lessonsView()').includes('lesson-tabs'), 'no tabs for one subject');
  p.run(`const one = LESSONS.find(l => l.id === 'times'); LESSONS.length = 0; for (let i = 0; i < 18; i++) registerLesson({ ...one, id: 'm' + i }); registerLesson({ ...one, id: 'e1', subject: 'english' });`);
  assert.deepEqual(shown(), [0, 1, 2, 3, 4, 5, 6, 7].map(i => 'm' + i));
  p.run('lessonActions.lessonMore(); lessonActions.lessonMore();'); assert.deepEqual(shown(), ['m16', 'm17']);
  p.run(`keepLesson('m17', { moves: 1 }, today()); lessonActions.lessonTab({ tab: 'maths' });`); assert.equal(shown()[0], 'm17');
  p.run(`lessonActions.lessonTab({ tab: 'english' });`); assert.deepEqual(shown(), ['e1']);
});
