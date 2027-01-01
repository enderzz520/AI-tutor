// The four kinds of language-5.js, a second try after a hint (language-try.js), the mix of the Language door (language-mix.js) and the letter keys (keyboard.js).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const C = require('../core.js'), T = require('../topics.js');
const { KINDS, sentence } = require('../language-5.js'), D = require('../language-data-5.js'), TRY = require('../language-try.js'), TYPE = require('../language-type.js'), MIX = require('../language-mix.js'), KEYBOARD = require('../keyboard.js');
const { live, seeded } = require('../tools/pretend-child.js');
const file = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');
const NAMES = ['Ben', 'Tom', 'Sam', 'Max', 'Emma', 'Jack', 'Grace', 'Ruby'];
const make = (id, level, seed, n, topic) => { const k = T.LANGUAGE_KINDS.find(k => k.id === id), rng = seeded(seed); return Array.from({ length: n }, () => ({ kind: 'language', name: id, level, ...k.make(rng, level, topic) })); };
const right = q => q.choices[q.answer].text;

test('every sentence once, enough of them, and only names that belong to nobody', () => {
  const lines = ['spot', 'where', 'both', 'exact'].flatMap(id => D[id].flat());
  assert.equal(new Set(lines).size, lines.length);
  for (const [id, n] of [['spot', 28], ['where', 20], ['both', 18], ['exact', 18]]) D[id].forEach((l, i) => assert.ok(l.length >= n, `${id} ${i + 1}: ${l.length}`));
  const known = new Set([...NAMES, ...'Mum Dad Grandma Grandpa Aunt Uncle Mr Mrs Miss Ms Monday Tuesday Wednesday Thursday Friday Saturday Sunday January February March April May June July August September October November December Australia Christmas Easter Lake Street Green King River Park Island Bay Road Beach I'.split(' ')]);
  for (const l of lines) for (const [, w] of l.replace(/^[,.“”] /, '').split(' :: ')[0].matchAll(/[a-z,] ([A-Z][a-z]+)/g)) assert.ok(known.has(w), `${w}: ${l}`);
});
for (const { id, topics } of KINDS) test(`${id}: three levels, one right answer, a reason for each wrong one, and the right one is not always in the same place`, () => {
  for (const level of [1, 2, 3, 4]) {
    const places = {};
    for (const q of make(id, level, 7 + level, 600)) {
      const texts = q.choices.map(c => c.text);
      assert.ok(topics.includes(q.topic) && texts.length >= 3 && new Set(texts).size === texts.length, q.keys[0]);
      q.choices.forEach((c, i) => assert.ok(i === q.answer ? !c.slip : c.slip && !/undefined|null/.test(c.slip), `${q.keys[0]}: ${c.text}`));
      assert.ok(q.steps.length && q.keys.every(k => /^[“A-Z].*[.?!”]$/.test(k) && !/[<>&{}|*[\]_]/.test(k)), q.keys.join());
      places[q.answer] = (places[q.answer] ?? 0) + 1;
      if (id === 'spot') { assert.equal(texts.length, 3); assert.ok(!q.keys[0].includes(q.sentence) && q.keys[0].includes(q.inside.right)); }
      if (id === 'where') assert.equal(q.keys[0].length - q.sentence.length, q.inside.mark === '“' ? q.keys[0].length - q.sentence.length : 1);
      if (id === 'both') { assert.equal(q.keys.length, 2); for (const c of q.choices) assert.ok(!q.two.join(' ').toLowerCase().split(/\W+/).includes(c.text), `${c.text} is in the sentence`); }
      if (id === 'exact') { assert.ok(q.sentence.includes(q.clue), q.sentence); continue; } // on the page like every sentence with a gap
      const open = sentence(q, (c, i) => `<button data-choice="${i}">${c.text}</button>`, null, false), told = sentence(q, () => '', q.answer, true);
      assert.ok(!/undefined/.test(open + told) && (!q.inside || (open.match(/<button/g).length === texts.length)));
    }
    assert.ok(Math.max(...Object.values(places)) < 600 * .6, `${id} ${level}: ${JSON.stringify(places)}`);
  }
});

test('the wrong choices are what children write: no “am” or bare -ing form for a verb, no “jumppeds”, no “done not”', () => {
  for (const id of ['verb', 'tense']) for (const level of [1, 2, 3, 4]) for (const q of make(id, level, 30 + level, 1500)) if (q.sentence && !q.tap) for (const c of q.choices) if (c.text !== right(q)) {
    const whole = q.sentence.replace('___', c.text);
    assert.ok(c.text !== 'am' && (!/^[a-z]+ing$/.test(c.text) || /^(s|br|r|spr)ing$/.test(c.text)), `${whole}`);
    assert.doesNotMatch(c.text, /(?<!ne|fe|se)eds$|[a-z]{3,}(?<!spr)ings$|eding$/, whole);
    assert.doesNotMatch(whole, /\bdone not\b|\bdoing not\b|\b(do|does|did) not (is|are|was|were)\b/i);
  }
  for (const l of JSON.stringify([require('../language-data-4.js').fix]).split('","')) assert.doesNotMatch(l, /done not|\|(wills|cans|musts)\b/);
});

// ---------- A second try ----------
const texts = T.LANGUAGE_KINDS.filter(k => k.id !== 'fix').flatMap(({ id }) => [1, 2, 3, 4].flatMap(level => make(id, level, 90 + level, 120)));
test('every hint is a sentence and never says the answer', () => {
  for (const q of texts) if (TRY.canTry(q)) q.choices.forEach((c, i) => {
    if (i === q.answer || q.write) return;
    const x = { ...q, trying: true, missed: q.type ? c.text : i }, hint = TRY.hint(x);
    assert.ok(typeof hint === 'string' && hint.length > 8 && !/undefined|null|NaN/.test(hint), `${q.text} ${q.sentence}: ${hint}`);
    assert.ok(!TRY.tells(hint, q, c.text), `${q.sentence || q.text} (${c.text}): ${hint}`);
    assert.match(TRY.say(x), /Not yet\./);
  });
});
test('a second try: not with two choices, not for the text with mistakes, not after an example', () => {
  const x = { kind: 'language', choices: [1, 2, 3] };
  assert.ok(TRY.canTry(x) && TRY.canTry({ ...x, choices: [1, 2], type: true }) && !TRY.canTry({ ...x, choices: [1, 2] }) && !TRY.canTry({ ...x, fix: [] }) && !TRY.canTry({ ...x, example: true }) && !TRY.canTry({ ...x, kind: 'made' }));
});
test('a typed word: far away is about the meaning, one or two letters are about letters', () => {
  const q = { kind: 'language', name: 'opposite', type: true, text: 'Type the opposite of “left”.', sentence: 'Turn *left at the shop.', choices: [{ text: 'right' }, { text: 'up', slip: '“Up” is the opposite of “down”.' }], answer: 0 }, hint = missed => TRY.hint({ ...q, missed });
  for (const w of ['dog', 'straight', 'up']) assert.doesNotMatch(hint(w), /letter/, w);
  for (const [w, says] of [['rigt', 'One letter is missing here: “rig<b class="odd">_</b>t”.'], ['righht', 'There is one letter too many: “righ<b class="odd">h</b>t”.'], ['raght', 'This letter is not right: “r<b class="odd">a</b>ght”.'], ['rihgt', 'These two letters have changed places: “ri<b class="odd">hg</b>t”.']]) assert.ok(hint(w).startsWith(says), `${w}: ${hint(w)}`);
});
// The two functions of english.js without a page
function page() {
  const code = file('english.js'), cut = name => code.match(new RegExp(`function ${name}\\(.*?\\n}`, 's'))[0], calls = [];
  const run = new Function('LANGUAGE_TRY', 'LANGUAGE_TYPE', 'finish', 'checking', `let typed = ''; ${cut('checkLanguage')} ${cut('tryWord')} return (q, x) => { typed = String(x); checkLanguage(q); };`);
  return { calls, check: (q, x, test = false) => run(TRY, TYPE, ok => { q.ok = ok; calls.push(ok); }, () => test)(q, x) };
}
test('wrong, a hint, then once more: only the first try is recorded', () => {
  for (const second of [true, false]) {
    const [q] = make('verb', 1, 3, 1), wrong = q.choices.map((_, i) => i).filter(i => i !== q.answer), { calls, check } = page();
    check(q, wrong[0]);
    assert.deepEqual([q.trying, q.missed, q.given], [true, wrong[0], undefined]);
    check(q, second ? q.answer : wrong[1]);
    assert.deepEqual([q.trying, q.given, q.ok, calls], [undefined, second ? q.answer : wrong[1], false, [false]]);
  }
  const [q] = make('verb', 1, 4, 1), { calls, check } = page();
  check(q, (q.answer + 1) % q.choices.length, true);
  assert.deepEqual([q.trying, calls], [undefined, [false]], 'no second try in the check-up');
});
test('the parent page shows the first wrong answer, a typed one too', () => {
  const { miss } = require('../report.js'), [q] = make('where', 2, 5, 1), wrong = (q.answer + 1) % q.choices.length;
  const told = miss({ ...q, ok: false, trying: true, missed: wrong }, '2027-02-01');
  assert.deepEqual([told.said, told.right], [q.choices[wrong].text, right(q)]);
  assert.ok(q.choices.every(c => told.ask.includes(`[${c.text}]`)) && !/<b/.test(told.ask));
  assert.equal(miss({ ...q, type: true, inside: undefined, choices: [{ text: 'oxen' }, { text: 'oxes' }], answer: 0, missed: 'oxs' }, '2027-02-01').said, 'oxs');
});

// ---------- The mix ----------
test('every visit to the Language door has spelling, grammar or marks, and words', () => {
  for (const p of [1, .8, .5]) for (const seed of [1, 2]) {
    const s = C.newState(), rng = seeded(seed);
    for (let d = 0, day = '2027-02-01'; d < 25; d++, day = C.addDays(day, 1)) {
      live(s, day, () => rng() < p, rng);
      const { items } = live(s, day, () => rng() < p, rng, Infinity, 'language', true);
      assert.deepEqual([...new Set(items.filter(i => i.kind === 'language' && !i.example && !i.again).map(i => MIX.groupOf(i.id)))].sort(), ['grammar', 'spelling', 'words'], `${p}, seed ${seed}, day ${d}`);
    }
  }
});
test('a text with mistakes comes every week, in Today or in the door, once what it needs is known', () => {
  for (const [p, door] of [[1, false], [.9, false], [1, true], [.8, true]]) for (const seed of [1, 2, 3]) {
    const s = C.newState(), rng = seeded(seed), days = [], rest = new Set(), waits = new Set();
    for (let d = 1, day = '2027-02-01'; d <= 60; d++, day = C.addDays(day, 1)) for (const where of door ? ['today', 'language'] : ['today']) {
      if (C.pausedPoints(s, day).has('mt_own_fixing')) rest.add(d);
      if (!days.length && T.OFF_MAP.mt_own_fixing.some(id => C.pausedPoints(s, day).has(id))) waits.add(d);
      if (live(s, day, () => rng() < p, rng, Infinity, where, true).items.some(i => i.fix && !i.example)) days.push(d);
    }
    // round six: with the five minutes and the whole texts in twos, one child still had one of the points it needs at stage 1 on day 60: then the first text never comes yet
    if (!days.length && !T.OFF_MAP.mt_own_fixing.every(id => s.topics[id]?.stage > 1)) continue;
    // Wrong on a third day: it rests for two weeks, as every point (core.js). Those days do not count, and before the first text the same for what it needs
    const awake = (a, b) => Array.from({ length: b - a }, (_, i) => a + i + 1).filter(d => !rest.has(d)).length, gaps = days.slice(1).map((d, i) => awake(days[i], d));
    assert.ok(days[0] - waits.size <= 40 && awake(days.at(-1), 60) <= 7 && Math.max(...gaps) <= 7,
      `${p} ${door} seed ${seed}: ${days}`);
  }
});
test('60 days of Today, all right: no English sentence comes twice', () => {
  const s = C.newState(), rng = seeded(1), seen = new Set();
  for (let d = 0, day = '2027-02-01'; d < 60; d++, day = C.addDays(day, 1)) for (const q of live(s, day, () => true, rng, Infinity, 'today', true).items) if (q.kind === 'language' && !q.example) for (const k of q.keys) { assert.ok(!seen.has(k), `day ${d}: ${k}`); seen.add(k); }
});

// ---------- The keys ----------
test('all letter keys lie as on a real keyboard, and every page with keys uses the same ones', () => {
  const order = html => [...html.matchAll(/data-\w+="([^"]+)"/g)].map(m => m[1]).filter(k => /^[a-z]$/.test(k)).join('');
  for (const html of [KEYBOARD.letters('letter', { apostrophe: "'" }), KEYBOARD.letters('letter'), TYPE.keys()]) assert.equal(order(html), 'qwertyuiopasdfghjklzxcvbnm');
  for (const f of ['spelling-page.js', 'language-type.js', 'exam-page.js']) assert.ok(file(f).includes('KEYBOARD.letters(') && !/abcdefghijklm/.test(file(f)), f);
});
