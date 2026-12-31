// One file for everything: out and back in, old ones too, and bad ones.
const test = require('node:test');
const assert = require('node:assert/strict');
const box = {}; // stands in for localStorage
Object.assign(globalThis, { KEY: 'ai-tutor', today: () => '2027-02-10', localStorage: { getItem: k => box[k] ?? null, setItem: (k, v) => { box[k] = String(v); } } });
const C = require('../core.js'), T = require('../topics.js'), R = require('../report.js'), B = require('../backup.js');
const { pretendChild } = require('../tools/pretend-child.js');
const plain = x => JSON.parse(JSON.stringify(x)), ORDER = 'mt_U0waNfD8PB';

test('kept, saved to a file and put back: the same', () => {
  const s = globalThis.state = pretendChild('2027-02-10');
  C.openDoor(s, '2027-02-10', 'maths');
  const item = s.session.items.find(i => !i.example && i.kind !== 'quick'), topic = T.topicOf(item);
  item.given = item.choices ? (item.answer + 1) % item.choices.length : item.answer + 1;
  B.noteMiss(item);
  const kept = B.questions(); assert.equal(kept[topic].length, 1);
  const text = B.text(), raw = JSON.parse(text);
  assert.deepEqual(plain(C.importBackup(text)), plain(C.importBackup(C.exportBackup(s))), 'the records are those of the old backup');
  assert.deepEqual(R.take(kept, raw.missed), kept); assert.deepEqual(R.take({}, raw.missed), R.clean(R.bare(kept)));
  assert.equal(C.importBackup(text).log.length, s.log.length);
});
test('an old backup still works, and what is odd in the new parts does not stop it', () => {
  const old = C.exportBackup(globalThis.state); assert.ok(!('missed' in JSON.parse(old))); assert.doesNotThrow(() => C.importBackup(old));
  const odd = JSON.stringify({ ...JSON.parse(old), missed: { [ORDER]: 7, x: [] }, ink: 'nothing' });
  assert.doesNotThrow(() => C.importBackup(odd)); assert.deepEqual(R.clean(JSON.parse(odd).missed), {}); assert.deepEqual(B.unpackInk('nothing'), []);
});
test('handwriting: every line comes back, to a tenth of a point', () => {
  const lines = Array.from({ length: 200 }, (_, i) => ({ p: Float32Array.from({ length: 2 * (1 + i % 40) }, (_, n) => (i * 37 + n * 13.37) % 720 - 5), fix: i % 3 === 0 })), row = { piece: 'snail-abc12', name: 'page-0', unit: 'snail', topic: null, lines };
  const file = plain(B.packInk(['snail-abc12/page-0'], [row])), [back] = B.unpackInk(file);
  assert.equal(back.key, 'snail-abc12/page-0'); for (const name of ['plan-3', 'page-7', 'warm-0']) assert.equal(B.unpackInk(plain(B.packInk([`snail-abc12/${name}`], [{ ...row, name }])))[0]?.row.name, name, 'every page that writing.js makes'); assert.equal(back.row.lines.length, 200);
  back.row.lines.forEach((l, i) => { assert.equal(l.fix, lines[i].fix); assert.equal(l.p.length, lines[i].p.length); l.p.forEach((n, k) => assert.ok(Math.abs(n - lines[i].p[k]) <= .0501)); });
  const [good] = file;
  for (const bad of [{ ...good, piece: '../x' }, { ...good, name: 'page-9' }, { ...good, lines: [['%%%', 0]] }, { ...good, lines: [['AAA=', 0]] }, { ...good, lines: 5 }, { ...good, unit: '<b>' }, null]) assert.equal(B.unpackInk([bad, good]).length, 1);
});
test('handwriting: the marks a child made, and the sentences written again, all come back', () => {
  const names = ['stop', 'cap', 'part1', 'part2', 'part3', 'old', 'olda'].flatMap(k => [`${k}-0`, `${k}-7`]).concat('new-0', 'newa-0'), rows = names.map((name, n) => ({ piece: 'boot-x1', name, unit: 'boot', topic: 0, lines: Array.from({ length: n + 1 }, (_, i) => ({ p: Float32Array.from([n, i, n + .5, i + 1.5]), fix: false })) }));
  const back = B.unpackInk(plain(B.packInk(names.map(n => `boot-x1/${n}`), rows)));
  assert.deepEqual(back.map(b => [b.key, b.row.lines.map(l => [...l.p])]), rows.map(r => [`boot-x1/${r.name}`, r.lines.map(l => [...l.p])]));
  for (const name of ['part4-0', 'part-0', 'stop-8', 'new-1', 'oldb-0', 'stop']) assert.equal(B.unpackInk(plain(B.packInk(['x'], [{ ...rows[0], name }]))).length, 0, name);
});
test('the parent page says whether the browser agreed to keep the records', () => {
  globalThis.state = C.newState();
  delete box['ai-tutor-kept']; assert.match(B.parent([]), /请每周备份一次/);
  box['ai-tutor-kept'] = 'yes'; assert.match(B.parent([]), /浏览器已经答应长期保留这些记录。/); assert.doesNotMatch(B.parent([]), /请每周备份一次/);
  box['ai-tutor-kept'] = 'no'; assert.match(B.parent([]), /浏览器没有答应长期保留这些记录，请每周备份一次。/);
});
test('the backup keeps the friend the child chose, and an old file without one still comes back', () => {
  globalThis.state = C.newState(); globalThis.hero = 'lucy';
  assert.equal(JSON.parse(B.text()).hero, 'lucy');
  delete globalThis.hero; assert.ok(!('hero' in JSON.parse(B.text())));
});
test('the reminder comes after more than 7 days without a backup', () => {
  const s = globalThis.state = C.newState(); delete box['ai-tutor-backup']; assert.equal(B.isLate(), false);
  s.log = [{ date: '2027-02-03' }]; assert.equal(B.isLate(), false); s.log[0].date = '2027-02-02'; assert.equal(B.isLate(), true);
  B.mark(); assert.equal(B.isLate(), false); box['ai-tutor-backup'] = '2027-02-02'; assert.equal(B.isLate(), true); box['ai-tutor-backup'] = 'odd'; assert.equal(B.isLate(), true);
});
test('the reminder counts the real days, also when there was never a backup', () => {
  globalThis.matchMedia = () => ({ matches: false }); globalThis.state = C.newState(); delete box['ai-tutor-backup'];
  state.log = [{ date: '2027-01-06' }];
  assert.match(B.reminder(), /第一次练到现在 35 天，还没有备份过。/);
});
test('no room for the questions: the practice goes on', () => {
  const set = localStorage.setItem; localStorage.setItem = () => { throw new Error('full'); };
  globalThis.state = pretendChild('2027-02-10'); C.openDoor(state, '2027-02-10', 'maths'); assert.doesNotThrow(() => B.noteMiss(state.session.items[0])); localStorage.setItem = set;
});
