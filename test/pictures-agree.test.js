// The drawing, the question and the steps have to talk about the same numbers. The other files work the answers out again; this one compares the drawings with the words.
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../topics.js');
const { repeatable } = require('../core.js');
const { SOURCES, bare } = require('../tools/read-maths.js');

const count = (svg, name) => svg.split(`class="${name}"`).length - 1;
const drawn = svg => [...svg.matchAll(/<text([^>]*)>([^<]*)</g)].map(m => ({ kind: (m[1].match(/class="([^"]*)"/) ?? [])[1] ?? '', text: m[2] }));
const numbers = text => text.replace(/(\d) (?=\d{3}(?!\d))/g, '$1').match(/\d+/g) ?? [];
const HOW_MANY = {
  blocks: svg => count(svg, 'hundred') * 100 + count(svg, 'ten') * 10 + count(svg, 'one'),
  cubes: svg => count(svg, 'cube'),
  marbles: svg => count(svg, 'marble'),
  counters: svg => drawn(svg).filter(t => t.kind === 'disc').reduce((n, t) => n + Number(t.text), 0),
  dots: svg => count(svg, 'dot'),
  weights: svg => drawn(svg).filter(t => t.kind === 'gram').reduce((n, t) => n + parseInt(t.text, 10), 0),
};
// Here the second drawing is meant to have another number of things in it, and the steps say why
const OTHER = {
  arrays: 'the first row or the first rows, then all of them', tablepatterns: 'a table and the one next to it', props: 'the same dots twice, the second time turned around',
  mass: '3 apples on the scale, then 1 apple', left: 'a number, then the groups', about: 'a guess', tables: 'a number, then the groups',
};
const PICTURED = SOURCES.filter(s => / [123]$/.test(s.name));

test('what is drawn before and after: both are in the explanation when something is taken away or added', () => {
  const found = {};
  for (const { name, make } of PICTURED) for (let i = 0; i < 150; i++) {
    const q = make(repeatable(i * 131 + 7)), kind = name.split(' ')[0];
    if (q.form || !q.picture || !q.explain || q.choices?.[0].pic) continue;
    for (const [what, many] of Object.entries(HOW_MANY)) {
      const before = many(q.picture), after = many(q.explain), captions = drawn(q.explain).map(t => t.text).join(' ');
      if (!before || !after || before === after) continue;
      const both = / to start with| from each side/.test(captions), left = after - before;
      if (both) {
        found[what] = (found[what] ?? 0) + 1;
        if (what === 'blocks') assert.equal(left, q.answer, q.text);
        if (what === 'marbles') assert.ok(q.steps.some(s => bare(s).includes(`${left} marbles are left`)) && captions.includes(`${before} to start with`) && captions.includes(`${left} left`), q.text);
        if (what === 'cubes' || what === 'weights') assert.equal(left, parseInt(q.choices ? q.choices[q.answer].text : q.answer, 10), q.text);
      } else assert.ok(OTHER[kind], `${name}: ${before} ${what} in the question, ${after} in the explanation: ${bare(q.text)}`);
    }
  }
  for (const what of ['blocks', 'marbles', 'cubes', 'weights']) assert.ok(found[what] > 20, `${what}: ${found[what]}`);
});

test('every number written under a drawing in the explanation is in the question, the steps or the answer, or is worked out right there', () => {
  // Labels that only count along: a scale, a calendar, the minutes round a clock, squares that are counted, single coins and digits
  const ALONG = /tick|date|outside|num|digit|disc|coin|cash|n\b/, COUNTED = /^(?:\d+|\d+c|\$\d+|[+−]\$?\d+c?|÷2|×2)$/;
  for (const { name, make } of PICTURED) for (let i = 0; i < 150; i++) {
    const q = make(repeatable(i * 977 + 3));
    if (q.form || !q.explain) continue;
    const said = new Set(numbers([q.text, ...q.steps.map(bare), q.choices ? q.choices[q.answer].text ?? '' : String(q.answer), ...drawn(q.picture ?? '').map(t => t.text)].join(' ; ')));
    for (const { kind, text } of drawn(q.explain)) {
      if (ALONG.test(kind) || COUNTED.test(text) || /^(?:ruler|spoon|pencil|eraser|.*: \d+ times?)/.test(text)) continue;
      const sum = text.match(/^(\d+) ([+−×÷]) (\d+) = (\d+)$/), tens = text.match(/^(\d+) (hundreds?|tens?|ones?) = (\d+)$/);
      if (sum) { const [, a, op, b, c] = sum; assert.equal({ '+': +a + +b, '−': a - b, '×': a * b, '÷': a / b }[op], Number(c), `${name}: ${text}`); }
      else if (tens) assert.equal(tens[1] * { h: 100, t: 10, o: 1 }[tens[2][0]], Number(tens[3]), text);
      else for (const n of numbers(text.replace(':00', ''))) if (n !== '0') assert.ok(said.has(n), `${name}: "${text}" under the drawing, but ${n} is not in: ${bare(q.text)} ${q.steps.map(bare).join(' ')}`);
    }
  }
});

test('blocks and counters: the steps say the number that is drawn', () => {
  for (const { name, make } of PICTURED.filter(s => /^(?:place|thousands) /.test(s.name))) for (let i = 0; i < 200; i++) {
    const q = make(repeatable(i * 31 + 5)), n = HOW_MANY.blocks(q.picture) || HOW_MANY.counters(q.picture), words = [q.text, ...q.steps].map(bare).join(' ');
    if (q.form || !n) continue;
    const parts = [[count(q.picture, 'hundred'), 'hundred'], [count(q.picture, 'ten'), 'ten']].filter(([k]) => k);
    assert.ok(numbers(words).includes(String(n)) || parts.every(([k, w]) => words.includes(`${k} ${w}`) || numbers(words).includes(String(k))), `${name}: ${n} | ${words}`);
  }
});
