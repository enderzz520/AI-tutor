const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../map-rules.js');
const map = require('../data/map.js');
const zh = require('../data/map-zh.json');
const { COVERED } = require('../topics.js');
const sample = require('./progress-sample.json');

// A small map. a -> b -> c -> d are required; h only helps c; e -> f is English; x stands alone.
const topic = (id, subject = 'maths', level = 0) => ({ id, subject, level });
const link = (from, to, strength = 'hard') => ({ from, to, strength });
const smallMap = {
  topics: [...'abcdhx'].map(id => topic(id)).concat(topic('e', 'english'), topic('f', 'english')),
  links: [link('a', 'b'), link('b', 'c'), link('c', 'd'), link('h', 'c', 'soft'), link('e', 'f')],
};
const small = M.indexMap(smallMap);
const done = { stage: 2, due: '2027-01-01' }, once = { stage: 1, due: '2027-01-01' };

test('mastered needs a right answer in a check some days later, not only on the first day', () => {
  assert.equal(M.isMastered({}, 'a'), false);
  assert.deepEqual([0, 1, 2, 3].map(stage => M.isMastered({ a: { stage } }, 'a')), [false, false, true, true]);
});

test('open: everything required is mastered. Once started, it never closes again', () => {
  assert.equal(M.isOpen(small, {}, 'b'), false);
  assert.equal(M.isOpen(small, { a: once }, 'b'), false);
  assert.equal(M.isOpen(small, { a: done }, 'b'), true);
  assert.equal(M.isOpen(small, {}, 'a'), true);
  const forgotten = { a: { stage: 0, due: '2027-01-01' }, b: once };
  assert.equal(M.isOpen(small, forgotten, 'b'), true);
  assert.equal(M.states(small, forgotten).a, 'learning');
});

test('no questions yet: never in the way, never counted as mastered, and what comes before it still counts', () => {
  const gap = M.indexMap(smallMap, new Set([...'acdhxef']));
  assert.deepEqual(M.needs(gap, 'c'), ['a']);
  assert.equal(M.isOpen(gap, {}, 'c'), false);
  assert.equal(M.isOpen(gap, { a: done }, 'c'), true);
  assert.equal(M.states(gap, { a: done }).b, 'none');
  assert.ok(M.recommend(gap, { a: done }).every(x => x.id !== 'b'));
  assert.deepEqual(M.recommend(gap, { a: done }, 1)[0], { id: 'c', subject: 'maths', level: 0, because: ['a'], leadsTo: 1 });
  assert.deepEqual(M.needs(M.indexMap(smallMap, new Set(['c'])), 'c'), []);
});

test('probably known: later things are mastered and there is no record. Kept apart from what was really done', () => {
  assert.deepEqual([...M.assumed(small, { c: done })].sort(), ['a', 'b']);
  assert.deepEqual([...M.assumed(small, { c: once })], []);
  const s = M.states(small, { c: done, b: { stage: 0, due: '2027-01-01' } });
  assert.deepEqual([s.a, s.b, s.c, s.d], ['assumed', 'learning', 'mastered', 'next']);
  assert.equal(M.states(M.indexMap(smallMap, new Set([...'bcd'])), { c: done }).a, 'assumed');
});

test('a helpful topic only reminds, it never blocks', () => {
  const progress = { a: done, b: done };
  assert.equal(M.isOpen(small, progress, 'c'), true);
  assert.deepEqual(M.reminders(small, progress, 'c'), ['h']);
  assert.deepEqual(M.reminders(small, { ...progress, h: done }, 'c'), []);
});

test('a chain follows required links only and counts the steps', () => {
  assert.deepEqual(M.chain(small, 'd', 'before'), { c: 1, b: 2, a: 3 });
  assert.deepEqual(M.chain(small, 'h', 'after'), {});
});

test('states: mastered, learning, next, locked', () => {
  assert.deepEqual(M.states(small, { a: done, e: once }), { a: 'mastered', b: 'next', c: 'locked', d: 'locked', e: 'learning', f: 'locked', h: 'next', x: 'next' });
  assert.deepEqual(M.states(small, {}), { a: 'next', b: 'locked', c: 'locked', d: 'locked', e: 'next', f: 'locked', h: 'next', x: 'next' });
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
  assert.deepEqual(M.recommend(index, {}).map(x => x.id), ['a', 'e']);
});

test('the most useful first: what builds on it, a tenth of what tests ask, and 3 more up to Year 2', () => {
  const index = M.indexMap({
    topics: [['a', 3], ['b', 3], ['c', 3], ['d', 3], ['e', 3], ['s', 2], ['t', 2], ['m', 3], ['n', 1], ['z', 4]].map(([id, level]) => topic(id, 'maths', level)),
    links: [link('a', 'b'), link('a', 'c'), link('a', 'd'), link('a', 'e'), link('m', 'n')],
  }, undefined, { t: 9, b: 5 });
  assert.deepEqual(M.recommend(index, {}).map(x => x.id), ['a', 'm', 't'], 'a leads to four; m is of Year 3, but a point of Year 1 waits for it');
  assert.deepEqual(M.useful(index), ['a', 'm', 't', 'n', 's', 'b', 'c', 'd', 'e', 'z']);
});
test('place value goes sooner: 6 extra with three or more behind it, 4 for the easier ones it needs', () => {
  const pv = (id, level) => ({ ...topic(id, 'maths', level), domain: 'Number Representation & Place Value' }), more = [...'uvw'].map(id => topic(id, 'maths', 3));
  const index = M.indexMap({ topics: [pv('p', 3), pv('q', 1), pv('o', 3), pv('r', 1), topic('k', 'maths', 3), ...more, ...[...'123456'].map(id => topic(id, 'maths', 3))],
    links: [link('q', 'p'), ...more.map(t => link('p', t.id)), ...[...'123456'].map(id => link('k', id))] });
  assert.deepEqual(M.useful(index).slice(0, 4), ['q', 'p', 'k', 'r'], 'q 4+3+4, p 3+6, k 6, r 3');
  assert.ok(M.useful(index).indexOf('o') > 3, 'nothing builds on o');
});
test('suggest: a known topic before it comes first, then the start of a road, then the ones with nothing before them to go by', () => {
  const index = M.indexMap({
    topics: [...'abcnmsz'].map(id => topic(id)).concat(topic('q', 'english'), topic('r', 'english')),
    links: [link('a', 'b'), link('b', 'c'), link('n', 'm'), link('m', 'z'), link('q', 'r')],
  }, new Set([...'abcmszr']));
  const words = x => x.why.map(w => w.id || w.text).join('');
  const all = progress => M.suggest(index, progress, 9).map(x => [x.id, words(x)]);
  assert.deepEqual(all({ a: done }), [['b', '因为已经会了 a'], ['s', '这条路从这里开始'], ['r', '前面的 q，网页还没有题，先直接试试看'], ['m', '前面的 n，网页还没有题，先直接试试看']]);
  assert.deepEqual(M.suggest(index, { a: done }, 2).map(x => x.id), ['b', 'r'], 'both subjects');
  assert.deepEqual(M.suggest(index, { a: done }, 2, 'maths').map(x => x.id), ['b', 's']);
  const two = M.indexMap({ topics: [...'abcx'].map(id => topic(id)), links: [link('a', 'b'), link('a', 'x'), link('b', 'c')] });
  assert.equal(words(M.suggest(two, { b: done, c: once })[0]), '因为 a 应该会了');
  assert.deepEqual(M.recommend(index, { a: done }).map(x => x.id), ['b', 'r', 'm'], 'the daily practice keeps its own order');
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
    assert.ok(t.level >= 0 && t.level <= 4 && (t.year === null || t.year === t.level), t.name);
  }
  for (const l of map.links) assert.ok(l.reason && /[一-鿿]/.test(l.zh), `${l.from} ${l.to}`);
  assert.equal(Object.keys(zh.topics).length, map.topics.length);
  assert.doesNotMatch(JSON.stringify(map), /Common Core|CCSS|National Curriculum|Ontario/i);
});

test('sample progress: only for the tests, fits the map, shows all six states and both subjects', () => {
  const index = M.indexMap(map, COVERED);
  for (const [id, p] of Object.entries(sample.topics)) assert.ok(index.byId[id] && Number.isInteger(p.stage) && p.stage >= 0 && p.stage <= 3 && /^\d{4}-\d\d-\d\d$/.test(p.due));
  assert.deepEqual([...new Set(Object.values(M.states(index, sample.topics)))].sort(), ['assumed', 'learning', 'locked', 'mastered', 'next', 'none']);
  const list = M.recommend(index, sample.topics);
  assert.equal(list.length, 3);
  assert.equal(new Set(list.map(x => x.subject)).size, 2);
});
