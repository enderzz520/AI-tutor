// Ten minutes in one go: the questions, when it comes, and what happens to the text.
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js'), B = require('../writing-better.js'), W = require('../writing.js'), K = require('../writing-check.js');
const { BURSTS } = require('../writing-burst-data.js'), { WRITING_UNITS } = require('../writing-data.js'), { WRITING_MODELS } = require('../writing-models.js'), R = globalThis.WRITE_BURST;
const { live, seeded, loadLessons } = require('../tools/pretend-child.js'), { NAMES } = require('../pictures.js').TOOLS;
const DAY = '2027-03-01', piece = (unit, more) => ({ ...W.newPiece(unit, 1.8e12, seeded(3)), ...more }), done = (unit, date = DAY) => piece(unit, { step: 4, date });

test('32 questions, half stories and half opinions: short, without a mistake, each with a picture, and none that a unit has', () => {
  assert.equal(BURSTS.length, 32); assert.equal(BURSTS.filter(b => b.kind === 'story').length, 16); BURSTS.forEach((b, i) => assert.equal(b.kind, i % 2 ? 'opinion' : 'story', b.id));
  assert.equal(new Set(BURSTS.map(b => b.id)).size, 32); assert.equal(new Set(BURSTS.map(b => b.say)).size, 32);
  const taken = [...WRITING_UNITS.flatMap(u => u.topics ? u.topics.map(t => t.ask) : [u.prompt]), WRITING_MODELS.story.ask, WRITING_MODELS.opinion.ask];
  for (const b of BURSTS) {
    assert.match(b.id, /^[a-z]{1,20}$/); assert.ok(!WRITING_UNITS.some(u => u.id === b.id), b.id); assert.ok(!taken.includes(b.say), b.id);
    assert.ok(K.wordsOf(b.say).length <= 16 && /[.?]$/.test(b.say) && b.alt.length > 20, b.id); assert.deepEqual(K.sureOf(b.say), [], b.id); assert.deepEqual(K.sureOf(b.alt), [], b.id);
    assert.ok(b.art.length > 200 && !/undefined|NaN|<script/.test(b.art) && (b.art.match(/<g/g) ?? []).length === (b.art.match(/<\/g>/g) ?? []).length, b.id);
    for (const w of b.say.match(/(?<!^|[.?] )\b[A-Z][a-z]+/g) ?? []) assert.ok(NAMES.includes(w), `${b.id}: ${w}`);
  }
});
test('its turn: not before the first text is finished, not while another text is open, and about once a week', () => {
  const due = (pieces, day = DAY) => R.due(pieces, day), one = done('snail', '2027-02-01');
  assert.ok(!due([]) && !due([piece('snail', { step: 2 })])); assert.ok(due([one])); for (const step of [1, 2, 3, 4]) assert.ok(!due([one, piece('boot', { step })]), 'a text that was begun is finished first. Before, the ten minutes came between its steps');
  assert.ok(!due([one, piece('film', { step: 4, more: { clock: { think: 0, write: 0, fix: 0 } } })]), 'not in the middle of a test');
  assert.ok(!due([one, piece('film', { step: 4, more: { quick: true, spent: 900 } })]), 'the check of a whole text first'); assert.ok(!due([one, done('film', C.addDays(DAY, -3))]), 'a whole text is in one go, too'); assert.ok(!due([done('snail', '2027-02-01'), done('boot', '2027-02-02')]), 'then the whole text is next');
  const last = done('umbrella', DAY); assert.ok(!due([one, last], C.addDays(DAY, R.WEEK - 1))); assert.ok(due([one, last], C.addDays(DAY, R.WEEK)));
});
test('it lies before the open text, goes on where it was left, and changes nothing else', () => {
  const s = C.newState(), open = piece('boot', { step: 2 }); s.writing = [done('snail'), open];
  const p = R.begin(s.writing, 1.9e12, seeded(1)); assert.equal(p.unit, BURSTS[0].id); assert.equal(s.writing.at(-1), open); assert.equal(W.openPiece(s.writing), open); assert.equal(R.begin(s.writing, 2e12), p, 'the same one');
  p.step = 3; p.more = { spent: 200, mode: 'type', text: 'We ran.' }; const next = B.nextWriting(s, DAY); assert.deepEqual([next.id, next.minutes], ['burst', 9]);
  assert.deepEqual(C.importBackup(C.exportBackup(s)), s, 'backup');
  R.finish(p, s, DAY); assert.equal(p.date, DAY); assert.equal(B.nextWriting(s, DAY).doneToday, true); assert.equal(B.nextWriting(s, C.addDays(DAY, 1)).id, 'plan'); assert.equal(W.nextUnit([done('snail'), done('umbrella')], DAY), 'boot');
  assert.equal(R.nextAsk(s.writing), BURSTS[1].id); assert.equal(R.nextAsk(BURSTS.map(b => done(b.id))), BURSTS[0].id, 'after all: the oldest');
  assert.equal(R.begin([], 1).unit, BURSTS[0].id);
});
test('the stops: a tap after a word without a mark puts one in, with a capital letter after it. Nothing else changes', () => {
  const text = 'we ran home it was fun\n\n“look” said Tom, he fell. The end', at = words => new Set(words.map(w => R.wordsIn(text).findIndex(x => x.text === w)));
  assert.equal(R.wordsIn(text).map(w => w.gap + w.text).join(''), text); assert.equal(R.putIn(text, new Set()), text);
  assert.equal(R.putIn(text, at(['home', 'fun', 'Tom,', 'fell.'])), 'we ran home. It was fun.\n\n“Look” said Tom. He fell. The end');
  assert.equal(R.putIn('we ran where is Tom we do not know', new Set([1, 4])), 'we ran. Where is Tom? We do not know');
  assert.equal(R.putIn('he said “stop” we ran', new Set([2])), 'he said “stop.” We ran');
  assert.ok(R.missing('i went to the park with my dad we played on the slide it was fun we ate some lunch then we went home')); assert.equal(R.missing('We ran home. It was fun.'), '');
});
// Round five: before, a child who only does Today had one whole text in 60 days, and 4 sentences was still the length on day 32. The ten minutes are in Today only before the first whole text (before: 8 times in 60 days); after that the whole texts take their place, and behind the door the child can pick them on any day
test('60 days, only Today: longer from text to text, and two whole texts or more, at most three weeks apart', () => {
  loadLessons();
  for (const [week, seed, most, second] of [[7, 1, 12, '3 paragraphs'], [7, 2, 5, '8 sentences'], [5, 3, 5, '8 sentences'], [7, 2, 2, '4 sentences']]) {
    const s = C.newState(), rng = seeded(seed), on = d => C.addDays('2027-01-04', d);
    for (let d = 0; d < 60; d++) if (d % 7 < week) { live(s, on(d), () => rng() < .8, rng); for (const p of s.writing) if (p.step === 4) p.more = { ...p.more, count: { stop: most } }; }
    const all = s.writing.filter(p => p.date), says = `${week} days a week, seed ${seed}, ${most} sentences: ${all.map(p => p.unit + ' ' + p.date)}`, long = all.filter(p => W.unitOf(p)?.stage === 3), texts = all.filter(p => W.unitOf(p) && !long.includes(p));
    assert.ok(texts.length >= 3 && long.length >= 2, says); assert.equal(W.LENGTHS[W.lengthOf(W.unitOf(texts[1]))], second, says); assert.ok(texts[0].date <= on(15), says);
    long.slice(1).forEach((p, i) => assert.ok(p.date <= C.addDays(long[i].date, 21), says)); assert.ok(long[0].date <= on(35), says); // the child who writes 2 sentences does all the short texts first; round six language questions shift the day by one
  }
});
test('ten minutes, typed: capital letters, names and common spellings that are surely wrong, one at a time', () => {
  const keys = (text, skip) => R.slips(text, skip).map(f => f.key.split(':')[0]);
  assert.deepEqual(keys('I went to the zoo with Tom. We saw a lion.'), []); assert.deepEqual(new Set(keys('My freind is tom. we ran home.')), new Set(['typo', 'name', 'capital']));
  assert.deepEqual(keys('My freind ran.', [R.slips('My freind ran.')[0].key]), [], 'said once');
});
