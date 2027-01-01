// Every question a child can hear, every fast tap, the line after a practice, and the words on the child's map.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spoken, hearHtml, hearRow, clickCounts, wonLine, childName, ALOUD, tidy, SUM_SAY, chooseVoice, speechParts } = require('../use.js');

test('a long story is spoken sentence by sentence, with a longer gap for a new paragraph', () => {
  assert.deepEqual(speechParts('“Is it yours?” he asked. Yes.').map(p => p.text), ['Is it yours? he asked.', 'Yes.']);
  const p = speechParts('One. Two!\n\nThree? Four.');
  assert.deepEqual(p, [{ text: 'One.', para: false }, { text: 'Two!', para: false }, { text: 'Three?', para: true }, { text: 'Four.', para: false }]);
});

test('the best English voice: Premium, Enhanced or Siri first, the accent that fits, never a joke voice', () => {
  const v = (name, lang = 'en-AU') => ({ name, lang });
  assert.equal(chooseVoice([v('Bells'), v('Karen')]).name, 'Karen');
  assert.equal(chooseVoice([v('Karen'), v('Karen (Enhanced)')]).name, 'Karen (Enhanced)');
  assert.equal(chooseVoice([v('Karen (Enhanced)'), v('Siri')]).name, 'Karen (Enhanced)');
  assert.equal(chooseVoice([v('Karen'), v('Siri')]).name, 'Siri');
  assert.equal(chooseVoice([v('Siri', 'en-GB'), v('Karen', 'en-AU')]).name, 'Karen');
  assert.equal(chooseVoice([v('Daniel', 'en-GB'), v('Alice', 'en-US')]).lang, 'en-GB');
  assert.equal(chooseVoice([v('Whisper', 'en-AU'), v('Samantha', 'en-US')]).name, 'Samantha');
  assert.equal(chooseVoice([v('Eddy', 'en-US'), v('Flo', 'en-GB'), v('Anna', 'de-DE')]).name, 'Flo'); // some iPads give a page only these: better than silence
  assert.equal(chooseVoice([v('Anna', 'de-DE')]), null);
});
Object.assign(globalThis, require('../core.js'), require('../topics.js')); // use.js finds them on the page
const { SKILLS, THINK } = require('../questions.js');
const { MAKERS } = require('../topics.js');
const { KINDS: LANG } = require('../language.js');
const { KINDS: LANG2 } = require('../language-2.js');
const { KINDS: LANG3 } = require('../language-3.js');
const { KINDS: LANG4 } = require('../language-4.js');
const CHALLENGE = require('../challenge-2.js');
const { topics } = require('../data/map.js');

const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
function seeded(a) {
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const lin = c => (c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
const lum = hex => { const n = parseInt(hex.slice(1), 16); return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255); };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const words = s => s.trim().split(/\s+/).filter(Boolean);
const banned = /\b(rote|commutative|associative|syllables?|fluently?|decompose|cardinality|phonemes?|graphemes?|morphemes?|modality|clauses?|digraphs?|algorithms?|statistical|categorical|distributions?|attributes?|improper|equivalent|subitising|subitizing)\b/i;
const ALOUD_IDS = ['verb', 'class', 'pron', 'prep', 'conj', 'art', 'comp', 'plural', 'same', 'opposite', 'parts', 'compound', 'meanings', 'context', 'shades', 'abc', 'both', 'exact'];
const QUIET_IDS = ['spfind', 'spfix', 'end', 'sent', 'apos', 'list', 'speech', 'cap', 'homo', 'owner', 'tense', 'complex', 'refer', 'fix', 'spot', 'where'];

function levelsOf(kind) { return kind.levels || [1, 2, 3]; }

test('a sum is never read out, and every other kind is, including the explanation after a wrong answer', () => {
  assert.deepEqual([...ALOUD].sort(), [...ALOUD_IDS].sort());
  for (const id of QUIET_IDS) assert.equal(ALOUD.has(id), false, id);
  assert.equal(spoken({ kind: 'language', name: 'paras', text: 'Fix the paragraph.', sentence: 'The dogs ran.', choices: [{ text: 'dogs' }] }), 'Fix the paragraph.');
  assert.equal(spoken({ kind: 'which', text: 'Which spelling?', choices: [{ text: 'ee' }] }), '');
  assert.equal(spoken({ kind: 'hear', text: 'What did you hear?', choices: [{ text: 'a lunchbox' }] }), '');
  assert.equal(spoken({ kind: 'build', text: 'Put the sounds.', id: 'street' }), '');
  for (const skill of SKILLS) for (let i = 0; i < 4; i++) {
    const q = { kind: 'math', id: skill.id, ...skill.make(seeded(i + 9)) };
    assert.equal(spoken(q), '', skill.id);
    assert.equal(spoken({ ...q, ok: false }), '', skill.id + ' wrong');
  }
  const check = (kind, make, level, n) => {
    const raw = make.length > 1 ? make(seeded(n * 17 + level * 13), level) : make(seeded(n * 17 + level));
    assert.ok(raw && raw.text, kind);
    const q = { ...raw, kind: kind.split(' ')[0] === 'language' ? 'language' : kind, name: kind.startsWith('language') ? kind.split(' ')[1] : raw.name };
    if (kind.startsWith('language')) q.kind = 'language';
    const said = spoken(q);
    assert.ok(!said.includes('<svg') && !said.includes('<img'), kind);
    if (q.form) {
      assert.ok(said.includes(tidy(q.text)), q.text);
      for (const c of q.cards ?? []) assert.ok(said.includes(tidy(c.t)), c.t);
      if (q.form === 'slip') {
        const right = tidy(q.right);
        for (const t of [...q.lines, ...q.whys]) if (tidy(t) !== right) assert.ok(said.includes(tidy(t)), t);
        // A wrong line can contain the correction as a shorter string, as in "320" inside "3200". That line is on the card.
        if (right && !tidy(q.text).includes(right)) {
          let rest = said;
          for (const t of [...q.lines, ...q.whys]) { const s = tidy(t); if (s !== right && s.includes(right)) rest = rest.replace(s, ' '); }
          assert.ok(!rest.includes(right), 'slip answer');
        }
      }
      assert.equal(spoken({ ...q, ok: false, given: 1 }), said, 'a wrong one still does not read the answer');
      assert.doesNotMatch(said, /The right order is|The right cards are|It should say/);
      return;
    }
    if (q.fix) {
      assert.equal(said, tidy(q.text), 'fix');
      assert.equal(spoken({ ...q, ok: false }), tidy(q.text), 'fix wrong');
      return;
    }
    if (q.kind === 'language' && !ALOUD.has(q.name)) {
      assert.equal(said, tidy(q.text), q.name);
      const answer = q.choices?.[q.answer]?.text;
      if (answer && !tidy(q.text).includes(tidy(answer))) assert.ok(!said.includes(tidy(answer)), q.name + ' leaks ' + answer);
    } else if (q.type) assert.equal(said, tidy(`${q.text} ${q.sentence}`), q.name + ': the typed answer is not said');
    else {
      assert.ok(said.includes(tidy(q.text)), kind);
      if (q.kind === 'language' && q.sentence) assert.ok(said.includes(tidy(q.sentence)), q.name);
      const pics = q.choices && q.choices.length && q.choices.every(c => c.pic && !c.text);
      if (pics) assert.equal(said, tidy(q.text), kind);
    }
    const wrong = spoken({ ...q, ok: false, given: 3 });
    if (q.kind === 'think') assert.match(wrong, /The answer is/);
    if (q.steps?.length) assert.ok(wrong.includes(tidy(q.steps[0])), kind + ' steps');
    assert.equal(spoken({ ...q, kind: 'word' }), '');
    assert.equal(spoken({ ...q, kind: 'dict' }), '');
    assert.equal(spoken({ ...q, kind: 'read' }), '');
  };
  for (const group of [[LANG, 'language'], [LANG2, 'language'], [LANG3, 'language'], [LANG4, 'language']]) {
    for (const kind of group[0]) for (const level of levelsOf(kind)) for (let n = 0; n < 3; n++) check(`language ${kind.id}`, kind.make, level, n);
  }
  for (const kind of MAKERS) for (const level of [1, 2, 3]) for (let n = 0; n < 2; n++) check('made', kind.make, level, n + kind.id.length);
  for (const kind of THINK) for (let n = 0; n < 3; n++) check('think', kind.make, 1, n);
  for (const kind of CHALLENGE.KINDS) for (let n = 0; n < 3; n++) check('challenge', kind.make, 1, n);
});

test('the speaker is one button, and it is missing when there is nothing to say', () => {
  assert.equal(hearHtml(''), '');
  assert.match(hearHtml('Find the word'), /<button class="hear" data-do="hear" aria-label="Hear it">Hear it<\/button>/);
  assert.match(hearRow(hearHtml('Find the word')), /^<div class="askline"><button class="hear"/);
  assert.equal(hearRow(''), '');
});

test('a second Next inside 350ms does not skip a question, and a tap on the same page still counts', () => {
  let pos = 0, at = 0;
  const tap = (action, ms) => {
    if (!clickCounts(action, ms - at, false)) return false;
    if (action === 'next') { pos += 1; at = ms; }
    return true;
  };
  assert.equal(tap('next', 400), true);
  assert.equal(pos, 1);
  assert.equal(tap('next', 500), false);
  assert.equal(pos, 1);
  assert.equal(tap('pick', 420), true);
  assert.equal(tap('hint', 430), true);
  assert.equal(tap('hear', 440), true);
  assert.equal(tap('tip', 30), true);
  assert.equal(tap('home', 10), true);
  assert.equal(tap('next', 800), true);
  assert.equal(pos, 2);
  assert.equal(clickCounts('check', 10, true), false);
  assert.equal(clickCounts('unsure', 20, true), false);
  assert.equal(clickCounts('check', 10, false), true);
  assert.equal(clickCounts('next', 351, false), true);
  assert.equal(clickCounts('next', 350, false), false);
  assert.equal(clickCounts('', 999, false), false);
  for (const action of ['step', 'toOrder', 'choose', 'checked', 'right', 'wrong', 'marked', 'redo', 'lesson', 'forward', 'mend', 'found', 'added', 'leaveOut', 'toOld', 'chosen', 'wroteBetter', 'swap', 'againDone', 'pause', 'swapped', 'copied', 'copyAgain', 'copyLeave', 'copyGreen', 'stopsDone', 'putStops', 'greenPen', 'burstDone', 'what', 'goOn', 'burstWords']) assert.equal(clickCounts(action, 10, false), false, action);
});

test('the line after practice comes from a real right answer, and it is the hardest one', () => {
  assert.equal(wonLine([{ kind: 'math', id: 'sub2d2dBorrow', text: '63 − 28 = ?', answer: 35, ok: true }]), 'Today you worked out 63 − 28.');
  assert.equal(wonLine([{ kind: 'math', id: 'sub3', text: '704 − 286 = ?', answer: 418, ok: true }]), 'Today you worked out 704 − 286.');
  assert.equal(wonLine([{ kind: 'math', id: 'sub2d2dBorrow', text: '63 − 28 = ?', answer: 35, ok: true, example: true }]), '');
  assert.equal(wonLine([{ kind: 'math', id: 'sub2d2dBorrow', text: '63 − 28 = ?', answer: 35, ok: false }]), '');
  assert.equal(wonLine([]), '');
  const later = wonLine([
    { kind: 'math', id: 'within10', text: '7 + 2 = ?', answer: 9, ok: true },
    { kind: 'word', id: 'because', ok: true },
  ]);
  assert.equal(later, 'Today you spelled because.', 'the hardest one, not the first sum');
  const sum = (id, text, ok = true) => ({ kind: 'math', id, text, ok });
  assert.equal(wonLine([sum('sub2d2dBorrow', '63 − 28 = ?'), sum('within10', '4 − 3 = ?')]), 'Today you worked out 63 − 28.', 'not the easy one at the end');
  assert.equal(wonLine([sum('sub2d2dBorrow', '63 − 28 = ?', false), sum('add20', '8 + 5 = ?'), sum('within10', '4 − 3 = ?')]), 'Today you worked out 8 + 5.', 'only what was right');
  assert.equal(wonLine([{ kind: 'word', id: 'because', ok: true }]), 'Today you spelled because.');
  assert.equal(wonLine([{ kind: 'language', name: 'verb', text: 'Which word is the doing word?', ok: true }]), '');
  assert.equal(wonLine([{ kind: 'read', ok: true }, { kind: 'dict', ok: true }]), '');
  // The question itself, when it makes sense away from the page. Names, days and I keep their capital
  const made = (text, topic = '') => wonLine([{ kind: 'made', topic, text, ok: true }]);
  assert.equal(made('The bag is open. How many apples are in the bag?'), 'Today you worked out how many apples are in the bag.');
  assert.equal(made('How many shells were found on Monday?'), 'Today you worked out how many shells were found on Monday.');
  assert.equal(made('How many Fridays are there in June?'), 'Today you worked out how many Fridays there are in June.');
  assert.equal(made('Which is heavier, the cat or the hat?'), 'Today you worked out which is heavier, the cat or the hat.');
  // Otherwise what it was about
  assert.equal(made('Pickles the dog is 12 months old. Is that a good guess?', 'mt_-P1kdZhHbL'), 'Today you got a question about weight right.');
  for (const text of ['Which one is right?', 'What is the answer?', 'Fill the table.', 'How many apples does Ruby give away?', 'What time does the clock show?']) assert.equal(made(text, 'mt_-P1kdZhHbL'), 'Today you got a question about weight right.', text);
  assert.equal(made('Fill the table.'), '', 'nothing to say about it');
  const story = { kind: 'think', id: 'gainLose', text: 'Emma has 20 stickers. Emma gets 9 more, then gives 2 to a friend. How many stickers does Emma have now?', unit: 'stickers', answer: 27, ok: true };
  assert.equal(wonLine([story]), 'Today you got a question about adding and taking away right.');
  assert.equal(wonLine([{ ...story, example: true }, { kind: 'word', id: 'because', ok: true }]), 'Today you spelled because.');
  for (const skill of SKILLS) {
    assert.ok(SUM_SAY[skill.id], skill.id);
    const q = { kind: 'math', id: skill.id, ok: true, ...skill.make(seeded(4)) };
    const line = wonLine([q]);
    assert.equal(line, 'Today you worked out ' + q.text.replace(/\s*=\s*\?\s*$/, '').replace(/\?/g, 'what').trim() + '.');
    assert.doesNotMatch(line, /You can /);
    assert.ok(!line.includes('?'), line);
  }
  // Every picture, challenge and thinking question at every level has a sentence that can be read
  const lines = new Set(), rng = seeded(8);
  for (const [name, kinds] of [['made', MAKERS], ['challenge', CHALLENGE.KINDS], ['think', THINK]]) for (const kind of kinds) for (const level of [1, 2, 3]) for (let n = 0; n < 12; n++) {
    const q = kind.make(rng, level), line = wonLine([{ kind: name, id: name === 'made' ? q.topic : kind.id, ...q, ok: true }]);
    assert.match(line, /^Today you (worked out (how|which|what|who) [^?]+|got a question about [^?.]+ right)\.$/, `${name} ${kind.id} ${q.topic}: ${q.text}`);
    assert.ok(line.length <= 91, line); lines.add(line);
  }
  for (const line of lines) assert.doesNotMatch(line, /worked out .*\b(do|does|did|this|these|it|its|one|ones|missing|closest to)\b|\b(jack|ruby|emma|monday|friday)\b/, line);
});

test('every star the child can open has a short I can sentence, and the parent name stays available', () => {
  assert.equal(topics.length, 347);
  const seen = new Set();
  for (const topic of topics) {
    const line = childName(topic);
    assert.notEqual(line, topic.name, topic.name);
    assert.ok(line.startsWith('I can '), line);
    assert.ok(words(line).length <= 16, line);
    assert.ok(!banned.test(line), line);
    assert.ok(!seen.has(line), line);
    seen.add(line);
    assert.doesNotMatch(line, /\b(color|colors|organize|organizing|favorite|favorites|gray|math)\b/i);
  }
  assert.equal(childName({ name: 'Rote counting to 100' }), 'I can count to 100');
  assert.equal(childName({ name: 'Basic nouns and verbs' }), 'I can tell a naming word from a doing word');
  assert.equal(childName({ name: 'Telling time to 5 minutes' }), 'I can tell the time to 5 minutes');
  assert.equal(childName({ name: 'Commutative multiplication' }), 'I can swap the numbers in a times sum');
  assert.equal(childName({ name: 'Hearing and counting syllables' }), 'I can clap the beats in a word');
  assert.equal(childName({ name: 'Comparing mass and capacity indirectly' }), 'I can compare weight by using another object');
  assert.equal(childName({ name: 'Why the author wrote it' }), 'I can say why the writer wrote it');
  assert.equal(childName({ name: 'Fluent adding and subtracting within 20' }), 'I can add and take away up to 20 quickly');
  assert.equal(childName({ name: 'Addition and subtraction within 20' }), 'I can add and take away up to 20');
  assert.equal(childName({ name: 'Not a real star' }), 'Not a real star');
});

test('text contrast is at least 4.5 to 1, measured in sRGB', () => {
  const pairs = [
    ['#1d2f3f', '#ffffff', 'ink on white'],
    ['#1d2f3f', '#fffdf8', 'ink on paper'],
    ['#52636f', '#ffffff', 'soft on white'],
    ['#52636f', '#fffdf8', 'soft on paper'],
    ['#52636f', '#f8f0de', 'soft on cream'],
    ['#ffffff', '#17624f', 'white on go'],
    ['#3a4a54', '#edf3f5', 'disabled on panel'],
    ['#3a4a54', '#f8f0de', 'disabled on cream'],
    ['#3a4a54', '#ffffff', 'blank mark on white'],
    ['#3d4f49', '#b8c9c4', 'go disabled'],
    ['#8a4b12', '#fffdf8', 'again on paper'],
    ['#ffffff', '#b34d14', 'white on help'],
    ['#f3efe6', '#070d1c', 'map ink'],
    ['#b4bfd0', '#070d1c', 'map soft'],
    ['#b4bfd0', '#0d172b', 'map soft on card'],
  ];
  const found = {};
  for (const [fg, bg, name] of pairs) {
    const ratio = contrast(fg, bg);
    found[name] = Math.round(ratio * 100) / 100;
    assert.ok(ratio >= 4.5, name + ' ' + ratio.toFixed(2));
  }
  assert.ok(contrast('#82909a', '#edf3f5') < 4.5, 'the old disabled grey fails, which is why it changed');
  console.log('contrast', found);
});

test('the page wires the speaker, the blank, the tap and the progress without touching a sum, a word or a recording', () => {
  const app = read('app.js'), css = read('style.css'), html = read('index.html'), map = read('map.js'), mapHtml = read('map.html'), use = read('use.js');
  assert.match(app, /clickCounts\(action, Date\.now\(\) - renderedAt, checking\(\)\)/);
  assert.match(app, /hear\(\) \{ const q = current\(\); if \(!readAsk\(q\)\) \{ const line = hearNow\(q\); if \(line\) say\(\[line\], 0\.8\); \} \}/);
  assert.match(app, /class="slot blank"/);
  assert.match(app, /aria-label="Your answer"/);
  assert.match(app, /answered \? q\.given \?\? '' : typed/);
  assert.match(app, /Scratch paper\. Not the answer\./);
  assert.equal((app.match(/to go/g) ?? []).length, 1, 'how many are left is said in one place');
  assert.match(app, /note\.before\([^\n]*textContent: won/, 'what was done stands above what to do next, and does not replace it');
  assert.match(app, /voice\(\) && said \? hearHtml\(said\)/);
  assert.match(app, /won = kind === 'practice' \? wonLine\(items\) : ''/);
  assert.match(app, /\.home \.card p/);
  assert.match(app, /won = ''/);
  assert.doesNotMatch(app, /state\.won/);
  assert.doesNotMatch(app, />Hear it</);
  const spell = read('spelling-page.js');
  assert.match(spell, /class="hear" data-do="again" aria-label="Hear it">Hear it</);
  assert.match(spell, /function wordView/);
  assert.match(spell, /function dictView/);
  assert.match(spell, /class="slot blank"/);
  assert.match(read('writing.js'), /writerHeard = tidy\(/);
  assert.match(map, /For grown-ups: about the map/); assert.match(mapHtml, /Marble Skill Taxonomy \(v1\) · © Generative Spark/); // the child sees the button, the names and licences are behind it
  assert.match(css, /\.slot \{[^}]*border-bottom: 5px solid var\(--ink\)/);
  assert.match(css, /\.work \.slot\.blank, \.work\.lang \.paper \.slot \{[^}]*border: 3px solid var\(--ink\)/);
  assert.match(css, /\.work \.slot\.blank:empty::before, \.work\.lang \.paper \.slot:empty::before \{ content: "Your answer"; color: #3a4a54;/);
  assert.match(css, /button:disabled \{ color: #3a4a54;/);
  assert.doesNotMatch(css, /#82909a/);
  assert.match(css, /\.home \.door \{[^}]*min-height: 44px/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{\s*\.grownups\.holding \{ transition: none; \}/);
  assert.match(html, /\.read \.more \{ min-height: 44px; \}/);
  assert.match(html, /\.tiles button \{ min-width: 44px; min-height: 44px; \}/);
  assert.match(html, /@media \(orientation: portrait\) \{\s*\.show:has\(\.askline\):has\(\+ \.do \[data-do=unsure\]\) \{ gap: 8px; padding-top: 8px; padding-bottom: 6px; \}/);
  assert.match(read('map.css'), /\.link \{[^}]*min-height: 44px/);
  assert.ok(html.indexOf('"use.js"') > 0 && html.indexOf('"use.js"') < html.indexOf('"app.js"'));
  assert.ok(mapHtml.indexOf('"use.js"') > 0 && mapHtml.indexOf('"use.js"') < mapHtml.indexOf('"map.js"'));
  assert.match(map, /child \? childName\(topic\(id\)\) : topic\(id\)\.name/);
  assert.match(map, /child \? childName\(topic\(i\)\) : topic\(i\)\.name/);
  assert.match(map, /child \? childName\(s\) : s\.name/);
  assert.match(map, /english\('h2', childName\(t\)\)/);
  assert.match(map, /english\('h2', t\.name\)/);
  assert.match(map, /left === 0 \? ''/);
  assert.match(map, /Hide the list/);
  assert.match(map, /Tap one to read it/);
  assert.match(map, /Go home and tap Today or Picture maths/);
  assert.doesNotMatch(map, /Just the stars/);
  assert.match(map, /thing is still growing/);
  assert.match(map, /things are still growing/);
  assert.doesNotMatch(use, /speechSynthesis|\.play\(|new Audio|<audio/);
  assert.doesNotMatch(read('data/map.js'), /I can tell the time to 5 minutes/);
});
