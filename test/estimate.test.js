// Works every answer of estimate.js out again, by counting or with the exact sum, from what the child sees.
const test = require('node:test');
const assert = require('node:assert/strict');
const { KINDS } = require('../estimate.js');

function seeded(a) {
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const tagged = (svg, name) => [...svg.matchAll(new RegExp(`class="${name}"[^>]*>([^<]*)<`, 'g'))].map(m => Number(m[1]));
// Walks one step at a time both ways until it stands on a ten or hundred
function walk(n, to) { for (let d = 0; ; d++) { const hits = [n - d, n + d].filter(v => v % to === 0); if (hits.length) { assert.equal(hits.length, 1, `${n} is halfway`); return hits[0]; } } }
// Where the arrow points, from the numbers written under the line
function arrowAt(svg) {
  const t = [...svg.matchAll(/<text x="([\d.]+)"[^>]*class="tick">(\d+)</g)].map(m => m.slice(1).map(Number)), x = Number(svg.match(/class="arrow" transform="translate\(([\d.]+)/)[1]), [a, b] = [t[0], t.at(-1)];
  return a[1] + (x - a[0]) / (b[0] - a[0]) * (b[1] - a[1]);
}
const nearestTo = (list, x) => { const d = list.map(v => Math.abs(v - x)), least = Math.min(...d); assert.equal(d.filter(v => v === least).length, 1, `two are as close: ${list} to ${x}`); return d.indexOf(least); };

const SOLVE = {
  nearest(q, values) {
    let m = q.text.match(/Which (ten|hundred) is (\d+) closest to/);
    if (m) { const n = Number(m[2]); assert.ok(Math.abs(arrowAt(q.picture) - n) < 1, 'the arrow is on the number'); return values.indexOf(walk(n, m[1] === 'ten' ? 10 : 100)); }
    m = q.text.match(/^Which number is closest to (\d+)/);
    if (m) return nearestTo(values, Number(m[1]));
    m = q.text.match(/The hundred closest to it is (\d+)/);
    const fits = values.map(v => walk(v, 100) === Number(m[1]));
    assert.equal(fits.filter(Boolean).length, 1);
    return fits.indexOf(true);
  },
  about(q, values) {
    if (/Whose answer/.test(q.text)) {
      const [, a, op, b] = q.picture.match(/class="task">(\d+) ([+−]) (\d+)</), exact = op === '+' ? Number(a) + Number(b) : a - b, said = [...q.picture.matchAll(/class="said" data-name="(\w+)">(\d+)</g)], far = said.filter(s => Math.abs(s[2] - exact) > exact * .3);
      assert.equal(far.length, 1); assert.ok(said.filter(s => s !== far[0]).every(s => Math.abs(s[2] - exact) <= exact * .1), q.text + exact);
      return q.choices.findIndex(c => c.text === far[0][1]);
    }
    const tags = tagged(q.picture, 'tag'), left = q.text.match(/has (\d+) .* gives away (\d+)\./);
    if (left) assert.equal(tags[0], Number(left[1]));
    const exact = /ring has 10/.test(q.text) ? (q.picture.match(/class="dot"/g)).length : left ? left[1] - left[2] : tags.reduce((a, b) => a + b, 0);
    const at = nearestTo(values, exact);
    values.forEach((v, i) => assert.ok(i === at ? Math.abs(v - exact) <= Math.max(8, exact * .15) : Math.abs(v - exact) >= Math.max(15, exact * .15), `${exact}: ${values}`));
    return at;
  },
};

for (const kind of KINDS) for (const level of [1, 2, 3]) test(`${kind.id} level ${level}: 500 questions, answers worked out another way`, () => {
  const rng = seeded(level * 1000 + KINDS.indexOf(kind)), places = [0, 0, 0, 0], seen = new Set();
  for (let i = 0; i < 500; i++) {
    const q = kind.make(rng, level), texts = q.choices.map(c => c.text), said = [q.text, ...texts, ...q.steps].join(' | ');
    assert.equal(SOLVE[kind.id](q, texts.map(Number)), q.answer, said);
    assert.equal(new Set(texts).size, texts.length, said);
    assert.equal(texts.length, 4, said);
    assert.match(q.text, /^[A-Z].*\?$/);
    for (const s of q.text.split(/(?<=[.?]) /)) assert.ok(s.split(' ').length <= 16, `too long: ${s}`);
    assert.ok(q.steps.length >= 2 && q.steps.every(s => /^[A-Z\d].*\.$/.test(s)), said);
    for (const s of q.steps) for (const [, a, op, b, c] of s.matchAll(/(\d+) ([+−×]) (\d+) = (\d+)/g)) assert.equal({ '+': Number(a) + Number(b), '−': a - b, '×': a * b }[op], Number(c), s);
    assert.doesNotMatch(said + q.picture + q.explain, /undefined|NaN|null|Infinity|  /);
    assert.ok(q.picture && q.explain && kind.topics.includes(q.topic));
    places[q.answer]++; seen.add(q.text + q.picture);
  }
  assert.ok(places.every(n => n > 85 && n < 170), `places ${places}`);
  assert.ok(seen.size > 90, `only ${seen.size} different questions`);
});

test('curriculum codes, and every knowledge point is asked about', () => {
  for (const kind of KINDS) {
    const rng = seeded(7), got = new Set([1, 2, 3].flatMap(level => Array.from({ length: 200 }, () => kind.make(rng, level).topic)));
    assert.deepEqual([...got].sort(), [...kind.topics].sort());
    for (const c of kind.codes) assert.match(c, /^AC9M[23]N\d\d$/);
  }
});
