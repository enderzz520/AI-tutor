// Reading aloud, reading words, and what is due on a day.
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js'), R = require('../read-aloud.js'), S = require('../spelling.js');
const { ALOUD_TEXTS, ALOUD_BEATS, SILLY } = require('../read-aloud-data.js');
const { WORDS } = require('../words.js'), { SOUNDS, GROUP_OF, MARKED } = require('../words-2.js'), { WORD_TIPS } = require('../word-tips.js'), { LISTENING } = require('../listening.js');
const { seeded } = require('../tools/pretend-child.js');
Object.assign(globalThis, { addDays: C.addDays, READ_OUT: R });
const { HARD_THREE, HARD_HINTS, checkPiece } = require('../listen-check.js');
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
  const decoded = Object.keys(SILLY).flatMap(R.realWords);
  for (const w of Object.keys(ALOUD_BEATS)) assert.ok(decoded.includes(w) || [...words].some(x => x.replaceAll('-', '').replace(/’s$/, '') === w), `${w} is in no piece`);
  assert.deepEqual([R.apart('frog').parts, R.apart('night').parts, R.apart('cake').parts, R.apart('kangaroo').parts, R.apart('said').how], [['f', 'r', 'o', 'g'], ['n', 'igh', 't'], ['c', 'ake'], ['kan', 'ga', 'roo'], 'odd']);
  // The usual places where a word is taken apart in the wrong spot
  for (const x of 'c-our-se h-ou-se p-l-ea-se v-oi-ce ch-ee-se f-e-n-ce b-r-i-dge l-ar-ge n-ur-se c-l-ose s-n-ake-s qu-ade s-qu-are th-i-nk f-l-ow-er t-ow-el-s f-all sh-a-ll z-u-dd-le b-l-u-n-g-le lol-ly parr-ot bi-cy-cle'.split(' ')) assert.equal(R.apart(x.replaceAll('-', '')).parts.join('-'), x);
  for (const w of 'ah has last bear cough climb orange breathing'.split(' ')) assert.deepEqual(R.apart(w), { parts: [w], how: 'odd' });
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

test('straight to one part: alone on the page, and what was begun waits', () => {
  const s = child(5), rng = seeded(2), make = () => { C.openDoor(s, DAY, 'listen', rng); S.extend(s, DAY, rng, C.estimate(s.session.items)); };
  make(); assert.equal(s.session.items[0].kind, 'pick');
  R.place(s.session, R.item('aloud', s)); assert.deepEqual(s.session.items.map(i => i.kind), ['aloud']);
  S.record(s, s.session.items[0], true, DAY); C.next(s, DAY); assert.equal(s.session, null); assert.ok(s.log.at(-1).done);
  make(); R.choose(s.session, 'write'); s.session.items[0].put = [1];
  const before = s.session.items.map(i => i.kind);
  for (let i = 0; i < 2; i++) { R.place(s.session, R.item('decode', s, rng)); assert.deepEqual(s.session.items.map(i => i.kind), ['decode']); assert.deepEqual(R.waiting(s.session), ['write']); }
  R.leave(s.session); assert.ok(R.choose(s.session, 'write')); assert.deepEqual(s.session.items.map(i => i.kind), before); assert.deepEqual(s.session.items[0].put, [1]);
});

test('pick another: a part that was begun waits and goes on, one that was only opened does not, and at the end the choice comes back', () => {
  const s = child(5), rng = seeded(2); C.openDoor(s, DAY, 'listen', rng); S.extend(s, DAY, rng, C.estimate(s.session.items));
  const one = part => R.choose(s.session, part, () => R.item(part, s, rng)), here = () => s.session.items[s.session.pos], words = s.session.items.length - 1;
  assert.equal(R.says(s.session), 'Pick one');
  one('hear'); assert.equal(s.session.items.length, 1); assert.equal(R.says(s.session), 'Part 1 of 3');
  R.leave(s.session); assert.equal(here().kind, 'pick'); assert.deepEqual(R.waiting(s.session), []); // opened by mistake
  one('aloud'); here().step = 'whole'; assert.equal(R.says(s.session), 'Part 2 of 5');
  R.leave(s.session); R.leave(s.session); assert.deepEqual(R.waiting(s.session), ['aloud']); assert.equal(s.session.items.length, 1);
  one('hear'); here().got = [true, true, true]; assert.ok(R.another(s.session)); S.record(s, here(), true, DAY); C.next(s, DAY);
  assert.equal(here().kind, 'pick'); assert.deepEqual(R.waiting(s.session), ['aloud']);
  assert.equal(R.another(s.session), false, 'only once');
  one('aloud'); assert.equal(here().step, 'whole'); assert.equal(R.another(s.session), false, 'nothing waits: the words were never begun');
  R.leave(s.session); one('write'); assert.equal(s.session.items.length - s.session.pos, words);
  const kept = JSON.parse(JSON.stringify(s.session)); assert.deepEqual(kept, s.session, 'it can be stored');
  while (s.session.pos < s.session.items.length - 1) { here().ok = true; C.next(s, DAY); } assert.ok(R.another(s.session)); C.next(s, DAY); assert.equal(one('write'), false, 'no words are left: the page makes a new practice');
});

test('reading aloud has honest parts: with a recording, without one, and with words from last time', () => {
  const at = (step, more) => R.aloudPart({ step, ...more }).join('/');
  assert.deepEqual(['look', 'whole', 'hear', 'tap', 'word'].map(x => at(x)).concat(at('look', { round: 1 }), at('both', { round: 1 })), ['1/5', '2/5', '3/5', '4/5', '4/5', '5/5', '5/5']);
  assert.deepEqual([at('live', { live: 'own' }), at('tap', { live: 'own' }), at('both', { live: 'own', round: 1 }), at('tap', { whole: true }), at('warm', { warm: ['this'] }), at('look', { warm: ['this'] })], ['1/3', '2/3', '3/3', '3/4', '1/6', '2/6']);
});

test('once a week a grown-up listens: three words of each piece with a hint, and what was crossed out comes first next time, once', () => {
  assert.deepEqual(Object.keys(HARD_THREE).sort(), Object.keys(R.PIECES).sort());
  for (const [id, words] of Object.entries(HARD_THREE)) { assert.equal(new Set(words).size, 3, id); for (const w of words) { assert.ok(R.PIECES[id].lines.some(l => R.wordsIn(l).some(x => R.lower(x) === w)), `${id}: ${w}`); assert.match(HARD_HINTS[w] ?? '', /。$/, w); } }
  for (const w of Object.keys(HARD_HINTS)) assert.ok(Object.values(HARD_THREE).flat().includes(w), w);
  const s = child(9); assert.equal(checkPiece(s, DAY), 'frog');
  s.spell.read.wetdog = { date: '2027-01-30', times: 1, stuck: 0, words: [], seconds: [] }; assert.equal(checkPiece(s, DAY), 'wetdog'); assert.notEqual(checkPiece(s, '2027-02-20'), 'wetdog');
  assert.equal(R.item('aloud', s).step, 'look');
  s.spell.check[DAY] = { id: 'wetdog', wrong: ['scrub'], marks: [true, true, false] };
  s.spell.read.frog = { ...s.spell.read.wetdog, date: '2027-02-02' }; assert.equal(checkPiece(s, '2027-02-03'), 'wetdog', 'one piece a week');
  const it = R.item('aloud', s); assert.deepEqual([it.step, it.warm, it.from], ['warm', ['scrub'], 'wetdog']);
  S.record(s, it, true, '2027-02-04'); assert.equal(R.item('aloud', s).step, 'look'); assert.equal(s.spell.check[DAY].done, true); assert.deepEqual(C.importBackup(C.exportBackup(s)), s);
});

test('stories get longer: about 50 words, then 100, 150 and 200, three good ones for each step. Bad ones and it goes back until three went well again', () => {
  const s = child(9), step = id => LISTENING.find(t => t.id === id).step ?? 1, got = []; let d = 0;
  const hear = right => { const it = R.item('hear', s, seeded(d)); got.push(step(it.id)); doIt(s, it, C.addDays(DAY, d++), right); return it; };
  for (let i = 0; i < 17; i++) hear(() => true);
  assert.deepEqual(got.splice(0), [1, 1, 1, 2, 1, 2, 1, 2, 1, 3, 1, 3, 1, 3, 1, 4, 1], 'a short one in between'); assert.equal(R.hearStep(s), 4);
  hear(() => false); assert.equal(got.pop(), 4); hear(() => false); assert.equal(got.pop(), 1); assert.equal(R.hearStep(s), 4, 'a bad short one changes nothing');
  while (R.hearStep(s) === 4) hear(() => false); assert.ok(got.length <= 6, got.splice(0).join()); got.length = 0;
  while (R.hearStep(s) === 3) hear(() => true); assert.equal(got.splice(0).filter(x => x === 3).length, 3, 'three good ones, and up again');
  // A child who did all the short ones well before there were longer ones begins with 100 words, not with 200
  const old = child(9); for (const t of LISTENING.filter(t => !t.step)) old.spell.heard[t.id] = { date: DAY, right: 3, of: 3 }; assert.equal(R.hearStep(old), 2); assert.equal(step(R.item('hear', old, seeded(1)).id), 2);
  // The time that Today keeps for it
  for (const [n, seconds] of [[1, 110], [2, 150], [3, 190], [4, 230]]) { const it = { kind: 'hear', id: LISTENING.find(t => (t.step ?? 1) === n).id }; assert.equal(R.secondsOf(it), seconds); assert.equal(C.estimate([it]), seconds); }
});

test('stories of two minutes: only when asked for, at the last step, every second time', () => {
  const s = child(9), long = id => !!LISTENING.find(t => t.id === id).long, got = [];
  for (let d = 0; d < 15; d++) { const it = R.item('hear', s, seeded(d), true); got.push(long(it.id)); doIt(s, it, C.addDays(DAY, d), () => true); }
  assert.deepEqual(got.slice(0, 9), Array(9).fill(false)); assert.deepEqual(got.slice(9), [true, false, true, false, true, false]);
  for (let d = 0; d < 9; d++) assert.equal(long(R.item('hear', s, seeded(d)).id), false);
});

test('reading words: 8, half of them silly, only sounds that were met or come first; a wrong sound is taught again, two at most', () => {
  const s = child(0); s.spell.taught = { ou: DAY, igh: DAY }; s.words.train = { stage: 1, due: DAY };
  const it = R.item('decode', s, seeded(4)), groups = new Set(it.words.map(w => w[1]));
  assert.equal(it.words.length, 8); assert.equal(it.words.filter(w => R.isSilly(w[0])).length, 4); assert.ok(groups.has('ou') && groups.has('igh') && groups.has(GROUP_OF.train)); assert.equal(groups.size, 4);
  it.got = it.words.map(() => false); R.teachAgain(it, seeded(1)); assert.equal(it.words.length, 10); assert.ok(it.words.slice(8).every(w => w[2] === 'teach' && !it.words.slice(0, 8).some(x => x[0] === w[0])));
  it.got.push(true, true); R.teachAgain(it, seeded(1)); assert.equal(it.words.length, 10);
  S.record(s, it, false, DAY); assert.deepEqual(s.spell.decode.ou, { date: DAY, right: 0, of: 2 });
  S.record(s, { ...it, ok: undefined }, false, DAY); assert.equal(s.spell.decode.ou.low, 2, 'wrong twice in a row'); assert.equal(C.importBackup(C.exportBackup(s)).spell.decode.ou.low, 2);
  s.spell.decode.igh = { date: DAY, right: 2, of: 2 }; assert.ok(R.soundsFor(s).indexOf('ou') < R.soundsFor(s).indexOf('igh'), 'what was wrong comes first');
  S.record(s, { ...it, ok: undefined, got: it.words.map(() => true) }, true, DAY); assert.equal(s.spell.decode.ou.low, undefined, 'right once: the count starts again');
});

test('how many are to go: every word that is still to read counts, everything else counts once', () => {
  const it = R.item('decode', child(5), seeded(3)), session = { pos: 0, items: [{ kind: 'math' }, it, { kind: 'aloud' }] };
  assert.equal(session.items.length + R.extra(session), 11); it.ladder.done = true; assert.equal(session.items.length + R.extra(session), 10); session.pos = 1; it.got.push(true, true); // one more than before: the word that grows comes first assert.equal(session.items.length - session.pos + R.extra(session), 7);
  it.ok = true; assert.equal(R.extra(session), 0);
});

test('no story comes twice before all near ones were heard, and a child who finds them hard stays with the short, easy ones', () => {
  const s = child(9), ids = [];
  for (let d = 0; d < 78; d++) { const it = R.item('hear', s, seeded(d)); ids.push(it.id); doIt(s, it, C.addDays(DAY, d), () => true); }
  assert.equal(new Set(ids).size, 78);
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
