// The line under the title after the first Today of a week, for the child to show to a grown-up.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const { addDays } = require('../core.js');

test('once a week: after the first Today, not after the second, not after a door', () => {
  let day = '2027-02-10'; // a Wednesday
  const box = vm.createContext({ addDays, today: () => day, state: { log: [] }, cheer: 'today', Date });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'parent-more.js'), 'utf8'), box);
  const line = () => vm.runInContext('showLine()', box), did = (date, more = { day: 'reading' }) => box.state.log.push({ date, done: true, ...more });
  did('2027-02-07'); did('2027-02-10', { door: 'maths' }); assert.equal(line(), '', 'only a door so far');
  did('2027-02-10'); assert.match(line(), />Show this to a grown-up<\/button>/);
  box.cheer = 'door'; assert.equal(line(), ''); box.cheer = null; assert.equal(line(), ''); box.cheer = 'today';
  did('2027-02-11'); day = '2027-02-11'; assert.equal(line(), '');
  did('2027-02-15'); day = '2027-02-15'; assert.match(line(), /grown-up/, 'Monday begins a new week');
});
