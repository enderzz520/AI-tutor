// Reading aloud, reading words, and what is due on a day.
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js'), R = require('../read-aloud.js'), S = require('../spelling.js');
const { ALOUD_TEXTS, ALOUD_BEATS, SILLY } = require('../read-aloud-data.js');
const { WORDS } = require('../words.js'), { SOUNDS, GROUP_OF, MARKED } = require('../words-2.js'), { WORD_TIPS } = require('../word-tips.js'), { LISTENING } = require('../listening.js');
const { seeded } = require('../tools/pretend-child.js');
const DAY = '2027-02-01', child = group => { const s = C.newState(); s.placement.done = true; s.placement.group = group; return s; };

test('pieces: 12 of each level, 30 to 50 words, then 60 to 80, and every line can be read by the voice', () => {
  assert.deepEqual([1, 2, 3].map(l => ALOUD_TEXTS.filter(t => t[1] === l).length), [12, 12, 12]);
  assert.equal(new Set(ALOUD_TEXTS.map(t => t[0])).size, ALOUD_TEXTS.length);
  for (const [id, level, , text] of ALOUD_TEXTS) {
    const n = R.countWords(id), { lines } = R.PIECES[id];
    assert.ok(level === 1 ? n >= 30 && n <= 50 : n >= 60 && n <= 80, `${id}: ${n}`);
    assert.ok(lines.length >= 7 && lines.length <= 12, id);
    assert.doesNotMatch(text, /['"<>&]|  |\b(color|favorite|gray|mom|neighbor)\b/);
    for (const l of lines) assert.ok(S.spoken(l).length && R.wordsIn(l).length, l);
    assert.equal(text.split('“').length, text.split('”').length, id);
  }
  assert.ok(ALOUD_TEXTS.filter(t => /“/.test(t[3])).length >= 20 && ALOUD_TEXTS.filter(t => /\?/.test(t[3])).length >= 25, 'people talk, and somebody asks');
});

test('every word comes apart without losing a letter', () => {
  const words = new Set(ALOUD_TEXTS.flatMap(t => t[3].split('|').flatMap(R.wordsIn)).map(R.lower));
  for (const w of words) { const { parts, how } = R.apart(w); assert.equal(parts.join(''), w.replaceAll('-', parts.join('').includes('-') ? '-' : ''), w); assert.ok(['odd', 'beats', 'ed', 'sounds'].includes(how)); }
  for (const w of Object.keys(ALOUD_BEATS)) assert.ok([...words].some(x => x.replaceAll('-', '').replace(/’s$/, '') === w), `${w} is in no piece`);
  assert.deepEqual([R.apart('frog').parts, R.apart('night').parts, R.apart('cake').parts, R.apart('kangaroo').parts, R.apart('said').how], [['f', 'r', 'o', 'g'], ['n', 'igh', 't'], ['c', 'ake'], ['kan', 'ga', 'roo'], 'odd']);
});

test('silly words: none is one of our words, and each ends like its rhyme', () => {
  for (const [group, list] of Object.entries(SILLY)) {
    assert.ok(SOUNDS[group], group); assert.ok(list.length >= 3 && R.realWords(group).length, group);
    for (const [silly, rhyme] of list) { assert.ok(!WORDS[silly], silly); assert.equal(silly.slice(-2), rhyme.slice(-2), silly); assert.notEqual(silly, rhyme); }
  }
});

test('where the lines of a recording begin: at the pauses, also when the child stops inside a line', () => {
  const say = (...parts) => parts.flatMap(([loud, s]) => Array(Math.round(s / .05)).fill(loud ? .1 : .001)), lines = ['One two three four.', 'Five six seven.', 'Eight nine ten eleven twelve.'];
  const near = (got, want) => { assert.equal(got.length, want.length); got.forEach((x, i) => assert.ok(Math.abs(x - want[i]) < .3, `${got} is not ${want}`)); };
  near(R.cut(say([0, 1], [1, 1.5], [0, .5], [1, 1.3], [0, .5], [1, 2.4], [0, 1]), .05, lines), [1, 2.75, 4.55, 7.2]);
  near(R.cut(say([1, .7], [0, .4], [1, .8], [0, .8], [1, 1.3], [0, .7], [1, 2.4]), .05, lines), [0, 2.3, 4.35, 7.1]); // stuck in the first line
  near(R.cut(say([1, 5.2]), .05, lines), [0, 1.5, 2.8, 5.2]); // read without any pause
  assert.equal(R.cut(Array(100).fill(.0005), .05, lines), null); // nothing was heard
  assert.deepEqual(R.cut(say([1, 2]), .05, ['One line.']), [0, 2]);
  for (const id of Object.keys(R.PIECES)) { const c = R.cut(say(...Array(20).fill([[1, 1.4], [0, .3]]).flat()), .05, R.PIECES[id].lines); assert.equal(c.length, R.PIECES[id].lines.length + 1); assert.deepEqual(c, [...c].sort((a, b) => a - b)); }
});

test('words a minute are only about right', () => { assert.equal(R.pace('frog', 44), 60); assert.equal(R.pace('frog', null), null); assert.equal(R.pace('frog', 41) % 5, 0); });

// Answers one item as the page does
function doIt(s, it, day, right) {
  if (it.kind === 'hear') it.got = it.orders.map(right);
  if (it.kind === 'aloud') { it.hard = right() ? [] : ['the']; it.took = [50, 40]; }
  if (it.kind === 'decode') { while (it.got.length < it.words.length) { it.got.push(right()); if (it.got.length === it.words.length) R.teachAgain(it, seeded(1)); } }
  S.record(s, it, true, day);
}
for (const [name, group, share, least] of [['not sure of the sounds', 2, .6, { decode: 2, hear: 2, aloud: 2 }], ['sure of the sounds', 15, .95, { decode: 0, hear: 2, aloud: 2 }]]) for (const week of [7, 5]) test(`what is due: ${name}, ${week} days a week`, () => {
  const s = child(group), rng = seeded(5), parts = [];
  for (let d = 0; d < 58; d++) {
    if (d % 7 >= week) { parts.push(null); continue; }
    const day = C.addDays(DAY, d), t = R.forToday(s, day);
    assert.ok(t.seconds && t.minutes && t.item.kind === t.part);
    doIt(s, t.item, day, () => rng() < share); parts.push(t.part);
    assert.equal(R.forToday(s, day), null, 'one a day');
    if (d % 9 === 0) assert.deepEqual(C.importBackup(C.exportBackup(s)), s);
  }
  const n = p => parts.filter(x => x === p).length;
  for (let i = 14; i + 14 <= 58; i++) for (const p in least) assert.ok(parts.slice(i, i + 14).filter(x => x === p).length >= least[p] * (week === 7 ? 2 : 1), `${p} from day ${i}: ${parts.slice(i, i + 14)}`);
  assert.ok(n('hear') >= 11 && n('aloud') >= 11 && n('decode') >= 3, `${n('hear')} ${n('aloud')} ${n('decode')}`);
  if (group === 2) assert.ok(n('decode') >= n('hear'));
});
test('before the start is found nothing is due', () => assert.equal(R.forToday(C.newState(), DAY), null));

test('straight to one part: alone in a new practice, in front of one that was begun, and then that one goes on', () => {
  const s = child(5), rng = seeded(2), make = () => { C.openDoor(s, DAY, 'listen', rng); S.extend(s, DAY, rng, C.estimate(s.session.items)); };
  make(); assert.equal(s.session.items[0].kind, 'pick');
  R.place(s.session, R.item('aloud', s)); assert.deepEqual(s.session.items.map(i => i.kind), ['aloud']);
  S.record(s, s.session.items[0], true, DAY); C.next(s, DAY); assert.equal(s.session, null); assert.ok(s.log.at(-1).done);
  make(); s.session.items.shift(); s.session.items[0].put = [1];
  const before = s.session.items.map(i => i.kind);
  R.place(s.session, R.item('decode', s, rng)); assert.deepEqual(s.session.items.map(i => i.kind), ['decode', ...before]);
  R.place(s.session, R.item('decode', s, rng)); assert.deepEqual(s.session.items.map(i => i.kind), ['decode', ...before]);
});

test('reading words: 8, half of them silly, only sounds that were met or come first; a wrong sound is taught again, two at most', () => {
  const s = child(0); s.spell.taught = { ou: DAY, igh: DAY }; s.words.train = { stage: 1, due: DAY };
  const it = R.item('decode', s, seeded(4)), groups = new Set(it.words.map(w => w[1]));
  assert.equal(it.words.length, 8); assert.equal(it.words.filter(w => R.isSilly(w[0])).length, 4); assert.ok(groups.has('ou') && groups.has('igh') && groups.has(GROUP_OF.train)); assert.equal(groups.size, 4);
  it.got = it.words.map(() => false); R.teachAgain(it, seeded(1)); assert.equal(it.words.length, 10); assert.ok(it.words.slice(8).every(w => w[2] === 'teach' && !it.words.slice(0, 8).some(x => x[0] === w[0])));
  it.got.push(true, true); R.teachAgain(it, seeded(1)); assert.equal(it.words.length, 10);
  S.record(s, it, false, DAY); assert.deepEqual(s.spell.decode.ou, { date: DAY, right: 0, of: 2 });
  s.spell.decode.igh = { date: DAY, right: 2, of: 2 }; assert.ok(R.soundsFor(s).indexOf('ou') < R.soundsFor(s).indexOf('igh'), 'what was wrong comes first');
});

test('how many are to go: every word that is still to read counts, everything else counts once', () => {
  const it = R.item('decode', child(5), seeded(3)), session = { pos: 0, items: [{ kind: 'math' }, it, { kind: 'aloud' }] };
  assert.equal(session.items.length + R.extra(session), 10); session.pos = 1; it.got.push(true, true); assert.equal(session.items.length - session.pos + R.extra(session), 7);
  it.ok = true; assert.equal(R.extra(session), 0);
});

test('the level of the stories goes up and down, and no story comes twice before all near ones were heard', () => {
  const s = child(9), levels = [], ids = [];
  for (let d = 0; d < 60; d++) { const it = R.item('hear', s, seeded(d)); levels.push(LISTENING.find(t => t.id === it.id).level); ids.push(it.id); doIt(s, it, C.addDays(DAY, d), () => true); }
  assert.deepEqual(levels.slice(0, 8), [1, 1, 1, 2, 2, 2, 3, 3]); assert.equal(new Set(ids).size, 60);
  const low = child(9); for (let d = 0; d < 9; d++) { const it = R.item('hear', low, seeded(d)); assert.equal(LISTENING.find(t => t.id === it.id).level, 1); doIt(low, it, C.addDays(DAY, d), () => false); }
});

test('the first time of a piece stays, the newest replaces the last one', () => {
  const s = child(9), go = (took, day) => S.record(s, { kind: 'aloud', id: 'frog', took, hard: ['frog'] }, true, day);
  go([50, 45], DAY); go([40, 35.4], '2027-02-09');
  assert.deepEqual(s.spell.read.frog, { date: '2027-02-09', times: 2, stuck: 1, words: ['frog'], seconds: [50, 35] });
  go([null, null], '2027-02-10'); assert.deepEqual(s.spell.read.frog.seconds, [50]);
});

test('dictation: the words without a tick are remembered until they are ticked', () => {
  const s = child(9), id = 'c1', words = S.wordsOf(id);
  S.noteTicks(s, id, words.map((_, i) => i).filter(i => i !== 1)); assert.deepEqual(s.spell.left, { "don't": 1 });
  S.noteTicks(s, id, words.map((_, i) => i)); assert.deepEqual(s.spell.left, {});
});

test('tips: two, to, too and muscle, and the other words that their group did not fit', () => {
  const tip = w => S.advice('zzz', w).join(' ');
  for (const w of ['two', 'too', 'here', 'hear', 'muscle', 'towel', 'pie', 'tyre', 'grey', 'gently', 'sailor', 'until', 'hour']) { assert.ok(WORD_TIPS[w], w); assert.ok(tip(w).includes(WORD_TIPS[w]), w); }
  assert.doesNotMatch(S.advice('tow', 'two').join(' ') + S.advice('to', 'too').join(' '), /there|their/);
  assert.doesNotMatch(S.advice('mussle', 'muscle').join(' '), /e or i/);
  for (const [w, t] of Object.entries(WORD_TIPS)) { assert.ok(WORDS[w] && MARKED[w], w); assert.match(t, /[.]$/); assert.ok(t.length < 130, w); assert.doesNotMatch(t, /['"<>&]/); }
});
