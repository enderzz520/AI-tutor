// The last two questions of a lesson, done alone and right at once: it says so in the records, and the backup keeps it.
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js');

test('saved, backed up and restored: the same. What is not known is dropped, and the rest still comes back', () => {
  const s = C.newState(), day = '2027-01-08';
  s.lessons = [{ id: 'clock', date: day, right: 2, of: 3, passed: true }, { id: 'sub2d', date: day, right: 1, of: 4 }];
  assert.deepEqual(C.importBackup(C.exportBackup(s)), s);
  for (const odd of [false, 'yes', 1, null, { a: 1 }]) {
    const raw = JSON.parse(C.exportBackup(s)); raw.lessons[1].passed = odd; raw.lessons[1].extra = 'x';
    assert.deepEqual(C.importBackup(JSON.stringify(raw)), s, JSON.stringify(odd));
  }
});
