// Checks the questions against the sentences in language-data.js, read here a second time in a different way.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { KINDS, slips, NOT_SLIPS, spfix } = require('../language.js');
const DATA = require('../language-data.js');
require('../language-more.js'); // adds to the lists
const { WORD_GROUPS, WORDS } = require('../words.js');

function seeded(a) {
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const NAMES = ['Ben', 'Tom', 'Sam', 'Max', 'Emma', 'Jack', 'Grace', 'Ruby'];
const plain = s => s.replace(/^.* >> /, '').replace(/ :: .*$/, '').replace(/\[([^|\]]+)[^\]]*\]/, '$1').replace(/[*~]/g, '').replace(' | ', ' ');
const every = [...Object.values(DATA).flat(2), ...Object.values(DATA.end).flat()].filter(l => typeof l === 'string');
const lists = { spfind: DATA.spfind, spfix, verb: DATA.verb, end: [DATA.end.tells, [...DATA.end.calm, ...DATA.end.asks, ...DATA.end.asksCalmly, ...DATA.end.feels], DATA.end.reports, [...DATA.end.both, ...DATA.end.comma]], cap: DATA.cap, class: DATA.class, pron: DATA.pron, prep: DATA.prep };
const correct = new Set([...every, ...spfix.flat()].map(plain));
const said = q => [q.text, q.sentence, ...q.choices.map(c => c.text + (c.slip ?? '')), ...q.steps].filter(Boolean).join(' | ');
// The sentence with the right answer in it
const solved = q => {
  const words = q.sentence.split(' '), { text } = q.choices[q.answer];
  if (!q.sentence) return text;
  if (q.write) words[q.answer] = words[q.answer].replace(text, q.write);
  else if (/capital/.test(q.text)) words[q.answer] = words[q.answer][0].toUpperCase() + words[q.answer].slice(1);
  return words.join(' ').replace('___', text).replace('*', '');
};

test('every kind and level has at least 25 sentences, and no sentence is there twice', () => {
  for (const [id, levels] of Object.entries(lists)) levels.forEach((l, i) => {
    assert.ok(l.length >= 25, `${id} ${i + 1}: ${l.length}`);
    assert.equal(new Set(l.map(plain)).size, l.length, `${id} ${i + 1}`);
  });
});

const levelsOf = kind => kind.levels ?? [1, 2, 3], ASKED_MOST = ['spfind', 'verb', 'end', 'cap']; // they have a level 4, and 50 sentences in the others
test('the kinds that tests ask most have more sentences', () => {
  assert.deepEqual(KINDS.filter(k => levelsOf(k).includes(4)).map(k => k.id), ASKED_MOST);
  for (const id of ASKED_MOST) lists[id].forEach((l, i) => assert.ok(l.length >= [50, 50, 50, 30][i], `${id} ${i + 1}: ${l.length}`));
});

for (const kind of KINDS) for (const level of levelsOf(kind)) test(`${kind.id} level ${level}: 500 questions`, () => {
  const rng = seeded(level * 1000 + KINDS.indexOf(kind)), seen = new Set();
  for (let i = 0; i < 500; i++) {
    const q = kind.make(rng, level), all = said(q), texts = q.choices.map(c => c.text);
    assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < texts.length, all);
    assert.ok(correct.has(solved(q)), `not a sentence from the list: ${solved(q)}`);
    seen.add(solved(q));
    assert.equal(q.keys[0], solved(q));
    assert.ok(new Set(q.keys).size === q.keys.length && q.keys.every(k => correct.has(k)), all);
    assert.equal(/wrong word for this sentence/.test(q.text), q.topic === 'mt_37QCuGOxFe');
    assert.doesNotMatch(all, /undefined|null|NaN|  |\$|~|\[|\]|\|\|/, all);
    assert.ok(q.steps.length && q.steps.every(s => /^[A-Z“].*[.”]$/.test(s)), all);
    assert.ok(kind.topics.includes(q.topic), q.topic);
    if (q.tap || q.write) {
      const words = q.sentence.split(' ');
      assert.equal(words.length, texts.length);
      words.forEach((w, n) => assert.ok(w.startsWith(texts[n]) && /^[.,?!]*$/.test(w.slice(texts[n].length)), w));
      assert.equal(texts.filter(t => t.toLowerCase() === texts[q.answer].toLowerCase()).length, 1, `the word is there twice: ${q.sentence}`);
    } else {
      assert.equal(new Set(texts).size, texts.length, `a choice is there twice: ${all}`);
      assert.ok(texts.length >= 3 && texts.length <= 4);
      if (q.sentence) assert.equal(q.sentence.split('___').length, /mean here/.test(q.text) ? 1 : 2);
      else {
        texts.forEach((t, n) => assert.equal(correct.has(t), n === q.answer, `right and wrong: ${t}`));
        q.choices.forEach((c, n) => assert.equal(!c.slip, n === q.answer, all));
      }
    }
    if (q.write) {
      const wrong = texts[q.answer];
      assert.notEqual(wrong.toLowerCase(), q.write.toLowerCase());
      if (q.topic !== 'mt_37QCuGOxFe') assert.ok(!NOT_SLIPS.has(wrong) && !WORDS[wrong], `a real word: ${wrong}`);
    }
    if (q.picture) assert.ok(q.picture.includes('data-place') && !/undefined|NaN/.test(q.picture));
    assert.equal(!!q.picture, kind.id === 'prep' && level === 1);
  }
  assert.ok(seen.size >= 25, `only ${seen.size} different sentences`);
});

test('the pictures show the answer', () => {
  const rng = seeded(5), make = KINDS.find(k => k.id === 'prep').make;
  for (let i = 0; i < 300; i++) {
    const q = make(rng, 1), who = q.steps[0].match(/^Look at the picture\. (?:The|There is a rock on each side of the) (\w+)/)[1];
    assert.equal(q.picture.match(new RegExp(`class="${who}" data-place="([^"]+)"`))[1], q.choices[q.answer].text);
    if (q.sentence.includes(who)) assert.match(q.sentence, new RegExp(`${who}\\b.*___|It is ___`));
  }
});

test('spelling mistakes are never words, except when the sentence is about two words that sound the same', t => {
  const words = [...WORD_GROUPS.flatMap(([, l]) => l.map(([w]) => w)), ...[...DATA.spfix, ...DATA.spfind.flat()].map(s => s.match(/\*(\w+)/)[1])];
  const made = new Set(words.flatMap(w => slips(w).map(s => { assert.notEqual(s.wrong, w); return s.wrong; })));
  for (const w of [...words, ...every.join(' ').match(/[a-z]+/g)]) assert.ok(!made.has(w), `${w} is a word`);
  const dictionary = '/usr/share/dict/words'; // on a Mac
  if (!fs.existsSync(dictionary)) return t.diagnostic('no dictionary on this computer');
  const known = new Set(fs.readFileSync(dictionary, 'utf8').split('\n'));
  assert.deepEqual([...made].filter(w => known.has(w)), []);
});

test('the sentences for finding a mistake are 8 to 14 words long (18 in level 4), do not start with it, and use its level', () => {
  DATA.spfind.forEach((list, i) => list.forEach(line => {
    const words = line.split(' :: ')[0].split(' '), at = words.findIndex(w => w[0] === '*'), word = words[at].replace(/[*.,]/g, '');
    assert.ok(words.length >= 8 && words.length <= (i === 3 ? 18 : 14), line);
    assert.ok(at > 0, line);
    if (i === 1) assert.match(word, /(ed|ing|s)$/);
    if (!line.includes('::')) assert.ok(slips(word).some(s => i !== 1 || s.group === 'E'), `no mistake for ${word}`);
  }));
});

test('people only have names from the list, and the spelling is Australian', () => {
  const PLACES = 'Darwin Hobart Sydney Canberra Melbourne Brisbane Perth London Cairns Paris Tokyo Broome Tasmania'.split(' ');
  const DAYS = 'Monday Tuesday Wednesday Thursday Friday Saturday Sunday Sundays January February March April May June July August September October November December'.split(' ');
  const OTHER = 'I Grandma Grandpa Mum Dad Pickles Biscuit Spike Bubbles Turbo Noodle Rusty Daisy Button Trumpet Gary Rocket Waffles Pudding Bertha Captain New Year Day'.split(' '); // family words, pets and a holiday
  const known = new Set([...NAMES, ...PLACES, ...DAYS, ...OTHER]);
  for (const line of every) {
    if (DATA.cap[2].includes(line) || DATA.cap[3].includes(line)) { // names of places, and titles with a name from the list
      for (const [, name] of line.matchAll(/\*(?:Doctor|Captain|Uncle|Aunt|Princess|King|Queen|Prince|Professor|Sergeant|Mister) \*(\w+)/g)) assert.ok([...NAMES, 'Street'].includes(name), line);
      continue;
    }
    for (const s of plain(line).split(/(?<=[.?!]) /)) for (const w of s.split(' ').slice(1)) if (/^[A-Z]/.test(w)) assert.ok(known.has(w.replace(/[.,?!]/g, '').replace(/’s$/, '')), `${w} in: ${line}`);
  }
  assert.doesNotMatch(every.join(' '), /\b(color|favorite|gray|mom|neighbor|center|cookies?|candy|soccer|pajamas)\b/i);
});

test('every kind has curriculum codes, and asks about every knowledge point it lists', () => {
  assert.equal(KINDS.length, 8);
  for (const kind of KINDS) {
    const rng = seeded(7), got = new Set();
    for (const level of levelsOf(kind)) for (let i = 0; i < 300; i++) got.add(kind.make(rng, level).topic);
    assert.deepEqual([...got].sort(), [...kind.topics].sort());
    for (const c of kind.codes) assert.match(c, /^AC9E[1234]L[AY]\d\d$/);
  }
});

test('the sample page is not linked', () => {
  const root = path.join(__dirname, '..');
  for (const f of ['index.html', 'app.js', 'english.js', 'parent.js', 'core.js']) assert.doesNotMatch(fs.readFileSync(path.join(root, f), 'utf8'), /language(-page\.js|\.html)/);
});
