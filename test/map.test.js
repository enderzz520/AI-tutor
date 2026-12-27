const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../map-rules.js');
const map = require('../data/map.json');
const zh = require('../data/map-zh.json');
const sample = require('../data/progress-sample.json');

// A small map. a -> b -> c -> d are required; h only helps c; e -> f is English; x stands alone.
const topic = (id, subject = 'maths', level = 0) => ({ id, subject, level });
const link = (from, to, strength = 'hard') => ({ from, to, strength });
const small = M.indexMap({
  topics: [...'abcdhx'].map(id => topic(id)).concat(topic('e', 'english'), topic('f', 'english')),
  links: [link('a', 'b'), link('b', 'c'), link('c', 'd'), link('h', 'c', 'soft'), link('e', 'f')],
});
const done = { stage: 2, due: '2027-01-01' }, once = { stage: 1, due: '2027-01-01' };

test('mastered needs a right answer in a check some days later, not only on the first day', () => {
  assert.equal(M.isMastered({}, 'a'), false);
  assert.deepEqual([0, 1, 2, 3].map(stage => M.isMastered({ a: { stage } }, 'a')), [false, false, true, true]);
});

test('a topic can be learnt when everything required is mastered and it is not', () => {
  assert.equal(M.canLearn(small, {}, 'b'), false);
  assert.equal(M.canLearn(small, { a: once }, 'b'), false);
  assert.equal(M.canLearn(small, { a: done }, 'b'), true);
  assert.equal(M.canLearn(small, { a: done, b: done }, 'b'), false);
  assert.equal(M.canLearn(small, {}, 'a'), true);
});

test('a helpful topic only reminds, it never blocks', () => {
  const progress = { a: done, b: done };
  assert.equal(M.canLearn(small, progress, 'c'), true);
  assert.deepEqual(M.reminders(small, progress, 'c'), ['h']);
  assert.deepEqual(M.reminders(small, { ...progress, h: done }, 'c'), []);
});

test('a chain follows required links only and counts the steps', () => {
  assert.deepEqual(M.chain(small, 'd', 'before'), { c: 1, b: 2, a: 3 });
  assert.deepEqual(M.chain(small, 'h', 'after'), {});
});

test('states: mastered, learning, next, locked, and untested when nobody knows', () => {
  const s = M.states(small, { a: done, e: once });
  assert.deepEqual(s, { a: 'mastered', b: 'next', c: 'locked', d: 'locked', e: 'learning', f: 'locked', h: 'untested', x: 'untested' });
  assert.equal(M.states(small, { b: once }).a, 'untested', 'something later has a record, but not this one');
  assert.ok(Object.values(M.states(small, {})).every(x => x === 'untested'));
});

test('recommend: most opened first, both subjects, never more than asked', () => {
  const index = M.indexMap({
    topics: [...'abcdpqr'].map(id => topic(id)).concat(topic('e', 'english'), topic('f', 'english')),
    links: [link('a', 'b'), link('b', 'c'), link('b', 'd'), link('a', 'p'), link('p', 'q'), link('a', 'r'), link('e', 'f')],
  });
  const progress = { a: done, e: done };
  assert.deepEqual(M.recommend(index, progress).map(x => [x.id, x.leadsTo]), [['b', 2], ['f', 0], ['p', 1]]);
  assert.deepEqual(M.recommend(index, progress, 3, 'maths').map(x => x.id), ['b', 'p', 'r']);
  assert.deepEqual(M.recommend(index, progress, 1).map(x => x.id), ['b']);
  assert.deepEqual(M.recommend(index, progress)[0].because, ['a']);
  assert.deepEqual(M.recommend(index, {}), []);
});

test('map data: ids are unique, links join two different known topics once, no circles', () => {
  const ids = new Set(map.topics.map(t => t.id)), index = M.indexMap(map);
  assert.equal(ids.size, map.topics.length);
  assert.equal(new Set(map.links.map(l => `${l.from} ${l.to}`)).size, map.links.length);
  for (const l of map.links) assert.ok(ids.has(l.from) && ids.has(l.to) && l.from !== l.to && ['hard', 'soft'].includes(l.strength));
  // Take away topics with nothing left before them, all links counted. A circle would stay.
  const waiting = Object.fromEntries(map.topics.map(t => [t.id, index.before[t.id].length])), free = map.topics.map(t => t.id).filter(id => !waiting[id]);
  for (const id of free) for (const l of index.after[id]) if (!--waiting[l.to]) free.push(l.to);
  assert.equal(free.length, map.topics.length);
});

test('map data: every topic and link has its words, and only Australian codes', () => {
  for (const t of map.topics) {
    assert.match(t.id, /^mt_/);
    assert.deepEqual([t.zh, t.done], zh.topics[t.id]);
    assert.ok(t.name && t.desc && /[一-鿿]/.test(t.zh) && /[一-鿿]/.test(t.done), t.name);
    assert.ok(t.codes.every(c => /^AC9[EM]/.test(c)), t.name);
    assert.ok(t.level >= 0 && t.level <= 3 && (t.year === null || t.year === t.level), t.name);
  }
  for (const l of map.links) assert.ok(l.reason && /[一-鿿]/.test(l.zh), `${l.from} ${l.to}`);
  assert.equal(Object.keys(zh.topics).length, map.topics.length);
  assert.doesNotMatch(JSON.stringify(map), /Common Core|CCSS|National Curriculum|Ontario/i);
});

test('sample progress: says it is a sample, fits the map, shows all five states and both subjects', () => {
  const index = M.indexMap(map);
  assert.equal(sample.label, '示例');
  for (const [id, p] of Object.entries(sample.topics)) assert.ok(index.byId[id] && Number.isInteger(p.stage) && p.stage >= 0 && p.stage <= 3 && /^\d{4}-\d\d-\d\d$/.test(p.due));
  assert.deepEqual([...new Set(Object.values(M.states(index, sample.topics)))].sort(), ['learning', 'locked', 'mastered', 'next', 'untested']);
  const list = M.recommend(index, sample.topics);
  assert.equal(list.length, 3);
  assert.equal(new Set(list.map(x => x.subject)).size, 2);
  for (const x of list) assert.ok(M.canLearn(index, sample.topics, x.id) && x.because.length);
});
