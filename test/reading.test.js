const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const READING = require('../reading.js');
const { TEXTS } = require('../topics.js');
const FIRST = require('../reading-data.js');
const EXAM = require('../reading-data-exam.js');
const MORE = require('../reading-more.js');
const DATA = [...FIRST, ...require('../reading-data-2.js'), ...require('../reading-data-3.js'), ...require('../reading-data-4.js'), ...require('../reading-data-5.js'), ...require('../reading-data-6.js'), ...require('../reading-data-7.js'), ...require('../reading-data-8.js'), ...require('../reading-data-9.js'), ...require('../reading-data-10.js'), ...EXAM].map(t => ({ ...t, old: t.ask.filter(q => !q.late), ask: [...t.ask, ...(MORE[t.id] ?? [])] })), ALL = [...READING.TEXTS, ...READING.EXAM];

function seeded(a) {
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const words = passage => READING.sentences(passage).join(' ').split(/\s+/).filter(w => /\w/.test(w)).length;
const each = f => ALL.forEach((t, i) => { const first = READING.ask(t, seeded(i + 1)); [first, ...first.then].forEach((q, n) => f(q, t, DATA[i].ask[n])); });
const QUIET = new Set(require('../reading-data-8.js').filter(t => t.level === 1).map(t => t.id)); // five questions only, and two of them or more ask why or what it shows: so there is one to find
const NEW = new Set(require('../reading-data-6.js').map(t => t.id));
const KINDS = ['find', 'infer', 'order', 'feel', 'word', 'main', 'struct', 'craft', 'compare'];

// Twelve more than the 151 before (reading-data-9.js): twelve texts of level 3, 230 to 280 words
test('a hundred and sixty-three texts: 33, 30, 47, 47 and 6 for the levels, with the right number of words', () => {
  assert.deepEqual([1, 2, 3, 4, 5].map(l => READING.TEXTS.filter(t => t.level === l).length), [33, 30, 47, 47, 12]);
  const LIMITS = { 1: [60, 100], 2: [100, 180], 3: [180, 280], 4: [280, 380], 5: [280, 350] };
  for (const t of ALL) { const n = words(t), [lo, hi] = LIMITS[t.level]; assert.ok(n >= lo && n <= hi, `${t.id}: ${n} words`); }
  for (const type of ['story', 'facts', 'recipe', 'poster', 'letter', 'diary', 'notice', 'news', 'poem', 'program', 'signs', 'opinion', 'cycle', 'two', 'tale', 'interview']) assert.ok(READING.TEXTS.some(t => t.type === type), type);
});

test('five to seven questions, in the mix for the level', () => {
  for (const { id, level, old: ask } of DATA) {
    const n = (...kinds) => ask.filter(q => kinds.includes(q.kind)).length;
    assert.ok(ask.length === Math.min(level + 4, 7) || NEW.has(id) && ask.length > Math.min(level + 4, 7), id);
    assert.ok(ask.every(q => KINDS.includes(q.kind)), id);
    if (FIRST.some(t => t.id === id)) assert.ok(n('find') >= 2 && n('infer') >= 1 && n('find', 'infer') >= 3 && n('main') === (level === 1 ? 0 : 1) && (level === 1 || n('word') === 1), id);
    else if (level === 5) assert.ok(!n('find') && n('infer') >= 1 && n('struct', 'craft') >= 1 && n('main', 'compare') >= 1 && n('word') === 1, id); // nothing that only has to be found
    else if (level === 4) assert.ok(n('find') <= 2 && n('infer', 'feel') >= 1 && n('struct', 'craft') >= 1 && n('main', 'compare') >= 1, id); // hard to think about, not hard to find
    else assert.ok(n('find') >= 1 && n('infer', 'feel') >= 1 && n('struct', 'craft') >= 1 && n('main', 'compare') >= 1, id);
  }
});

test('every proof is in one sentence of the text, and only one', () => {
  for (const t of DATA) {
    const all = READING.sentences(t);
    for (const q of t.ask) for (const proof of q.proof ?? [q.tap]) assert.equal(all.filter(s => s.includes(proof)).length, 1, `${t.id}: ${proof}`);
  }
  each(q => { assert.equal(new Set(q.evidence).size, q.evidence.length || 1); for (const n of q.evidence) assert.ok(READING.sentences(q.passage)[n], q.text); });
});

test('the right choice is there once, no choice comes twice, and every wrong choice has a reason', () => {
  each((q, t, source) => {
    assert.ok(q.text && q.steps[0] && /^<(svg|img) /.test(q.picture));
    if (q.choices) {
      assert.equal(q.choices.length, 4, q.text);
      assert.equal(new Set(q.choices.map(c => c.text.toLowerCase())).size, 4, q.text);
      assert.equal(q.choices[q.answer].text, source.right);
      q.choices.forEach((c, i) => assert.equal(Boolean(c.why), i !== q.answer, c.text));
    } else if (q.order) {
      assert.deepEqual(q.answer.map(i => q.order[i]), source.order);
      assert.notDeepEqual(q.order, source.order);
      assert.equal(new Set(q.order).size, source.order.length);
      assert.equal(source.proof.length, source.order.length);
      assert.ok(READING.right(q, q.answer) && !READING.right(q, [...q.answer].reverse()));
    } else {
      assert.ok(q.tap && READING.sentences(t)[q.answer].includes(source.tap));
      const hint = READING.hint(q);
      assert.ok(hint.includes(q.answer) && hint.length > 1, `the hint gives the answer away: ${q.text}`);
    }
  });
});

test('the right choice does not stand out by being the longest', () => {
  let longest = 0, all = 0;
  each(q => { if (q.choices) { all++; longest += q.choices.every((c, i) => i === q.answer || c.text.length < q.choices[q.answer].text.length); } });
  assert.ok(longest / all < .4, `${longest} of ${all}`);
});

test('make() gives a text of the level, its questions together, and the right choice in every place', () => {
  const places = [0, 0, 0, 0], seen = new Set();
  for (let i = 0; i < 1500; i++) {
    const level = i % 5 + 1, q = READING.KINDS[0].make(seeded(i), level);
    assert.equal(q.passage.level, level);
    seen.add(q.passage.id);
    for (const x of [q, ...q.then]) { assert.equal(x.passage, q.passage); assert.ok(READING.KINDS[0].topics.includes(x.topic)); if (x.choices) places[x.answer]++; }
  }
  assert.equal(seen.size, 169);
  assert.ok(READING.EXAM.every(t => !seen.has(t.id)), 'the texts for the monthly check stay out');
  for (const n of places) assert.ok(n / places.reduce((a, b) => a + b) > .2);
  assert.deepEqual(READING.make(seeded(5), 2), READING.make(seeded(5), 2));
});

test('the page shows every sentence once, in order', () => {
  for (const t of ALL) {
    const shown = [...READING.page(t).matchAll(/data-s="(\d+)">(.*?)<\/span>/g)];
    assert.deepEqual(shown.map(m => Number(m[1])), READING.sentences(t).map((_, i) => i));
    assert.deepEqual(shown.map(m => m[2].replace(/<\/?b>/g, '')), READING.sentences(t));
  }
});

// The six sets for the monthly check are equally hard: at each level the same type of text, the same questions in the same order, and nearly the same number of words.
test('monthly check: six sets that match, one text for each level, and none of them in the practice', () => {
  assert.deepEqual(EXAM.map(t => [t.exam, t.level]), [1, 2, 3, 4, 5, 6].flatMap(set => [1, 2, 3].map(level => [set, level])));
  assert.equal(new Set([...DATA].map(t => t.id)).size, 187);
  assert.ok(EXAM.every(t => !(t.id in TEXTS)));
  for (const level of [1, 2, 3]) {
    const six = EXAM.filter(t => t.level === level), plan = t => [t.type, t.ask.map(q => [q.kind, q.topic, q.tap ? 'tap' : q.order ? 'order' : 'choose'])];
    for (const t of six) assert.deepEqual(plan(t), plan(six[0]), t.id);
    const n = six.map(words);
    assert.ok(Math.max(...n) - Math.min(...n) <= 10, `level ${level}: ${n}`);
  }
  assert.equal(READING.one('moon', 0, seeded(1)).passage.exam, 2);
});

test('the drawings that are files: each one is there, says what it shows, and waits until it is needed', () => {
  const root = path.join(__dirname, '..'), files = ALL.filter(t => t.picture.startsWith('<img'));
  assert.equal(files.length, 163);
  for (const { id, picture, alt } of files) {
    assert.ok(alt.length > 20 && picture.includes(`src="art/read-${id}.svg" alt="${alt}"`) && picture.includes('loading="lazy"'), id);
    assert.ok(fs.readFileSync(path.join(root, `art/read-${id}.svg`), 'utf8').startsWith('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 300"'), id);
  }
});

// ---------- Help with the texts ----------
const plain = w => w.replaceAll('·', '');
test('hard words: 1 to 4 at levels 1 and 2, 3 to 5 at levels 3 and 4, each to be tapped once, and never the word that a question asks about', () => {
  const { WORDS } = READING;
  assert.deepEqual(Object.keys(WORDS).sort(), READING.TEXTS.map(t => t.id).sort());
  for (const t of READING.TEXTS) {
    const { ask } = DATA.find(d => d.id === t.id), all = t.level < 3 ? [] : ask.filter(q => q.word), list = Object.keys(WORDS[t.id]), [low, high] = t.level < 3 ? [1, 4] : [3, 5];
    const dfns = html => [...html.matchAll(/<dfn data-w="([^"]+)"[^>]*>([^<]+)<\/dfn>/g)], html = READING.page(t, true, all.map(q => q.word)), shown = dfns(html);
    assert.ok(list.length >= low && list.length <= high, `${t.id}: ${list.length}`);
    assert.deepEqual(shown.map(m => m[1]).sort(), [...list].sort(), t.id);
    for (const [, w, seen] of shown) assert.equal(seen.toLowerCase(), plain(w).toLowerCase());
    assert.equal(html.replace(/<\/?dfn[^>]*>/g, ''), READING.page(t), 'nothing else changes on the page');
    for (const w of list) assert.ok(WORDS[t.id][w].split(' ').length <= 13 && !/[<>"&]/.test(w + WORDS[t.id][w]), w);
    for (const q of ask) for (const w of list) {
      const asked = [...q.ask.matchAll(/“([^”]+)”/g)].some(([, said]) => said.toLowerCase().replace(/[,.!?]/g, '') === plain(w).toLowerCase());
      assert.ok(!asked && !(q.kind === 'word' && q.tap && q.tap.toLowerCase() === plain(w).toLowerCase()), `${t.id}: ${w}`);
      if (q.right) assert.ok(!WORDS[t.id][w].toLowerCase().includes(q.right.toLowerCase().replace(/\.$/, '')), `${t.id}: ${w} gives an answer away`);
    }
    // The word of a question can be tapped, too, when the question is over: in the sentence that the question was about, with the right answer as its meaning.
    const open = READING.page(t, true), more = dfns(open);
    assert.deepEqual(more.map(m => m[1]).sort(), [...list, ...all.map(q => q.word)].sort(), t.id);
    for (const q of all) { assert.equal(READING.meaning(t.id, q.word), q.right); assert.ok(READING.sentences(t).find(x => x.includes(q.proof[0])).toLowerCase().includes(q.word.toLowerCase()), q.ask); }
    assert.equal(open.replace(/<\/?dfn[^>]*>/g, ''), READING.page(t));
  }
  for (const t of READING.EXAM) assert.ok(!READING.page(t, true).includes('<dfn'), 'none in the monthly check');
});

test('every kind of question, after a first wrong answer, sends the child back to the text, and every question has the sentence that proves it', () => {
  const kinds = {};
  for (const t of [...READING.TEXTS, ...READING.SHORT, ...READING.EXAM]) {
    const own = READING.ask(t, seeded(3)), all = READING.sentences(t);
    for (const q of [own, ...own.then]) {
      kinds[q.kind] ??= 0;
      kinds[q.kind]++;
      assert.ok(q.evidence.length && q.evidence.every(n => all[n]), `${t.id}: ${q.text}`);
      const wrong = q.choices ? q.choices.map((_, i) => i).filter(i => i !== q.answer) : q.order ? [[...q.answer].reverse()] : [0];
      for (const w of wrong) assert.match(READING.nudge(q, w), /(Go back|Look at|Look back|Look for|Look down|Look under|Read\b|Find\b|Start at)/i, `${t.id}: ${q.text}`);
    }
  }
  assert.deepEqual(Object.keys(kinds).sort(), [...KINDS].sort());
});

test('for the parent page: every question has the one sentence that proves it, and what that sentence says in Chinese', () => {
  const LINES = require('../reading-lines.js');
  assert.deepEqual(Object.keys(LINES).sort(), READING.TEXTS.map(t => t.id).sort());
  for (const t of READING.TEXTS) {
    const all = READING.sentences(t), { ask } = DATA.find(d => d.id === t.id), list = LINES[t.id];
    assert.equal(list.length, ask.length, t.id);
    ask.forEach((q, n) => {
      const line = list[n], proof = q.proof ? q.proof[0] : q.tap;
      if (q.order) return assert.equal(line, null, t.id);
      assert.ok(line && all.includes(line.s) && line.s.includes(proof), `${t.id} ${n}: the sentence`);
      assert.equal(READING.lineOf(t.id, q.ask), line, `${t.id} ${n}: lineOf`);
      assert.ok(/[\u4e00-\u9fff]{2,}/.test(line.zh) && !/[<>]/.test(line.zh) && line.zh.length < 120, `${t.id} ${n}: ${line.zh}`);
    });
  }
});

test('every text asks what a word means, 40 questions or more are to put in order, and the first level has two to find', () => {
  for (const { id, ask } of DATA) assert.ok(ask.some(q => q.kind === 'word'), id);
  const order = DATA.filter(t => !t.exam).flatMap(t => t.ask.filter(q => q.order).map(() => t.level));
  assert.ok(order.length >= 40 && order.filter(l => l < 3).length >= 30, String(order.length));
  for (const { id, level, exam, ask } of DATA) if (level === 1 && !exam) assert.ok(QUIET.has(id) ? ask.length === 5 && ask.filter(q => ['infer', 'craft'].includes(q.kind)).length >= 2 : ask.filter(q => q.kind === 'find').length >= 2, id);
  for (const { id, ask } of DATA) for (const q of ask) if (q.word && q.right) for (const [text, why] of q.wrong) assert.match(why, /\?(?!”)/, `${id}: ${text}`);
});

test('a sitting has as many questions as before, always one about a word and one to find, and not the same ones each time', () => {
  const kinds = (id, list) => list.map(n => DATA.find(t => t.id === id).ask[n].kind);
  for (const { id, level } of READING.TEXTS) {
    const size = Math.min(level + 4, 7), all = DATA.find(t => t.id === id).ask, seen = new Set();
    for (let i = 0; i < 40; i++) {
      const list = READING.sitting(id, size, seeded(i)), has = kinds(id, list);
      assert.ok(list.length === size && list.every((n, at) => n > (list[at - 1] ?? -1) && n < all.length), id);
      assert.ok(has.includes('word') && (has.includes('find') || !all.some(q => q.kind === 'find')) && (level > 2 || has.includes('order') || !all.some(q => q.order)), `${id}: ${has}`);
      list.forEach(n => seen.add(n));
    }
    assert.equal(seen.size, all.length, `${id}: every question has its turn`);
  }
});

test('when the answer is out, nothing is asked any more: not in the reason for the right answer, and not in what is said about the wrong one', () => {
  each((q, t) => {
    assert.ok(q.steps.every(s => !/\?(?!”)/.test(s)), `${t.id}: ${q.steps}`);
    if (q.choices) q.choices.forEach((c, i) => { if (i !== q.answer) { const says = READING.told(q, i); assert.ok(!/\?(?!”)/.test(says) && (!q.word || c.after || says.includes('does not mean that')), `${t.id}: ${says}`); } });
  });
});

test('levels 1 and 2: the hint after a first wrong answer says where to look, and which words to find there', () => {
  const { READING_LOOK: LOOK, READING_NUDGES: NUDGES } = require('../reading-nudges.js');
  for (const t of READING.TEXTS.filter(t => t.level < 3)) {
    const { ask } = DATA.find(d => d.id === t.id), all = READING.sentences(t);
    ask.forEach((q, n) => {
      if (q.order || q.word) return assert.ok(!(n in LOOK[t.id]), `${t.id} ${n}`);
      const of = LOOK[t.id][n];
      if (of?.any) for (const c of Object.keys(of)) assert.ok(c === 'any' || q.wrong.some(([w]) => w === c), `${t.id}: ${c}`);
      assert.ok(of, `${t.id}: ${q.ask}`);
      for (const own of of.any ? Object.values(of) : [of]) if (!own.includes('|') && !/[.?]$/.test(own)) assert.equal(all.filter(s => s.includes(own)).length, 1, `${t.id}: ${own}`);
    });
    const first = READING.ask(t, seeded(3));
    for (const [n, q] of [first, ...first.then].entries()) if (!q.order || !(n in (NUDGES[t.id] ?? {}))) assert.match(READING.nudge(q, q.choices && (q.answer + 1) % 4), /(Go back to|Look at|Start at) (the|step|both) /, q.text);
  }
});

test('after a first wrong answer there is always one question to think about, and it does not say the answer. After the second one the yellow part comes, still without the answer', () => {
  each((q, t) => {
    const wrong = q.choices ? q.choices.map((_, i) => i).filter(i => i !== q.answer) : [0];
    for (const i of wrong) {
      const says = READING.nudge(q, i);
      assert.match(says, /\?/, `${t.id}: ${q.text}`);
      assert.ok(!/yellow (part|sentence)/.test(says), `${t.id}: nothing is yellow yet: ${says}`);
      assert.match(READING.nudge(q, i, i), /yellow part/);
      if (q.choices) { const right = q.choices[q.answer].text.toLowerCase().replace(/\.$/, ''); assert.ok(!new RegExp(`(?<![\\w’])${right.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w’])`).test(says.toLowerCase()) || t.exam, `${t.id}: ${says} = ${right}`); }
    }
  });
});

test('reading aloud: every sentence comes once and in order, a heading goes with what follows it', () => {
  for (const t of ALL) {
    const parts = READING.parts(t);
    assert.deepEqual(parts.flat(), READING.sentences(t).map((_, i) => i), t.id);
    assert.ok(parts.length >= 2 && parts.every(x => x.length), t.id);
  }
});

test('how to answer: two different examples for every kind, each with proof and one right answer', () => {
  assert.deepEqual(Object.keys(READING.METHODS).sort(), [...KINDS].sort());
  for (const [kind, demos] of Object.entries(READING.METHODS)) {
    assert.ok(demos.length >= 2 && new Set(demos.map(d => d.text.join())).size === demos.length, kind);
    for (const d of demos) {
      assert.ok(d.title && d.ask && d.steps.length >= 2, kind);
      for (const [says, lit] of d.steps) assert.ok(says && lit.every(n => d.text[n]), kind);
      assert.ok(d.try.proof.length && d.try.proof.every(n => d.try.text[n]) && d.try.why);
      const all = [d.try.right, ...d.try.wrong.map(w => w[0])];
      assert.ok(new Set(all).size === all.length && d.try.wrong.length === 2 && d.try.wrong.every(w => w[1]), kind);
    }
  }
});

test('which kind is taught: wrong in 2 of the last 5 texts, not again before new mistakes, and one a day', () => {
  const day = n => `2027-02-${String(n).padStart(2, '0')}`, reading = (missed, taught) => ({ texts: Object.fromEntries(missed.map((m, i) => [`t${i}`, { date: day(i + 1), missed: m }])), ...(taught && { taught }) });
  assert.equal(READING.toTeach(reading([]), day(20)), null);
  assert.equal(READING.toTeach(reading([['infer']]), day(20)), null);
  assert.equal(READING.toTeach(reading([['infer'], [], ['infer', 'find']]), day(20)), 'infer');
  assert.equal(READING.toTeach(reading([['infer'], ['infer'], [], [], [], []]), day(20)), null, 'too long ago');
  assert.equal(READING.toTeach(reading([['infer'], ['infer', 'main'], ['main'], ['main']]), day(20)), 'main', 'the one that went wrong most');
  const taught = { infer: { date: day(2), times: 1 } };
  assert.equal(READING.toTeach(reading([['infer'], ['infer'], ['infer']], taught), day(20)), null);
  assert.equal(READING.toTeach(reading([['infer'], ['infer'], ['infer'], ['infer']], taught), day(20)), 'infer');
  assert.equal(READING.toTeach(reading([['main'], ['main']], { infer: { date: day(20), times: 1 } }), day(20)), null);
});

test('no other page links to the sample page', () => {
  for (const f of ['index.html', 'app.js']) assert.ok(!fs.readFileSync(path.join(__dirname, '..', f), 'utf8').includes('reading.html'), f);
});

test('an order that was wrong: what stands in its right place stays, the others are marked and put again', () => {
  const q = READING.one('king', 1, seeded(5)), [a, b, ...rest] = q.answer, last = [b, a, ...rest], kept = READING.places(q, last), none = q.answer.map(() => null);
  assert.deepEqual(READING.places(q), none);
  assert.deepEqual(kept, [null, null, ...rest]);
  const html = READING.turns(q, kept, last);
  assert.deepEqual(['moved', 'right', 'disabled'].map(x => html.split(x).length - 1), [2, 3, 3]);
  assert.match(READING.nudge(q, last), /^The orange ones are in the wrong place\. Start at /);
  assert.match(READING.nudge(q, last, last), /^The orange ones are in the wrong place\. Which yellow part comes first\?$/);
  assert.match(READING.nudge(q, [...q.answer.slice(1), a]), /^They are all in the wrong place\./);
  let list = READING.turn(kept, a, kept);
  assert.deepEqual(list, [a, null, ...rest]);
  list = READING.turn(list, b, kept);
  assert.ok(READING.right(q, list));
  assert.deepEqual(READING.turn(list, a, kept), kept, 'tapped again: it and the one after it are out, the fixed ones are not');
  assert.deepEqual(READING.turn(READING.turn(none, b, none), b, none), none);
});

test('after a second wrong choice: what is wrong with that one, not with the first', () => {
  each(q => q.choices?.forEach((c, i) => {
    if (i === q.answer) return;
    const says = READING.nudge(q, (q.answer + 1) % 4, i), about = READING.told(q, i, true) || c.why;
    assert.ok(about.length > 5 && says.startsWith(about), says);
  }));
});

test('a sentence to tap: from level 3 on, too, the first hint names the part and the words to look for', () => {
  for (const t of [...READING.TEXTS, ...READING.SHORT]) {
    const first = READING.ask(t, seeded(3));
    for (const q of [first, ...first.then]) if (q.tap) assert.match(READING.nudge(q, 0), /Go back to|Look at|Read the steps/, `${t.id}: ${q.text}`);
  }
});

test('the right choice is not the one that stands out by its length: in no text more than half of the time', () => {
  for (const t of ALL) {
    const own = READING.ask(t, seeded(3)), some = [own, ...own.then].filter(q => q.choices), off = longest => some.filter(q => {
      const right = q.choices[q.answer].text.length, others = q.choices.filter((_, i) => i !== q.answer).map(c => c.text.length);
      return longest ? right > Math.max(...others) + 3 : right < Math.min(...others) - 3;
    }).length;
    if (some.length > 3) assert.ok(Math.max(off(true), off(false)) <= some.length / 2, t.id);
  }
});

test('a small picture stands beside the title, a picture to read under it, and no text shouts', () => {
  for (const t of ALL) {
    const html = READING.page(t), about = READING.ask(t, seeded(3)), asked = [about, ...about.then].some(q => /\b(Look at|Use) the (picture|map|table)\b/.test(q.text));
    if (asked) assert.ok(!html.includes('class="top"'), `${t.id}: its picture has to be read`);
  }
  for (const t of READING.TEXTS) assert.ok(READING.sentences(t).join(' ').split('!').length - 1 <= 4, t.id);
});
