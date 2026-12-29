// One thing is never "1 marbles": in no question, step, hint, choice or word about a mistake, and not next to the answer box
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { why } = require('../maths-3.js');
const { SKILLS, THINK } = require('../questions.js');
const PICTURES = require('../pictures.js');
const KINDS = ['pictures', 'estimate', 'maths-4', 'maths-2', 'maths-more', 'challenge'].flatMap(f => require(`../${f}.js`).KINDS).concat(SKILLS, THINK);

const seeded = a => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// Words with s at the end that are not more than one thing
const FINE = new Set('is was has does fits works makes goes says ends stands gives shows needs weighs holds comes counts costs means gets leaves less plus times minus this its across class glass bus always'.split(' '));
function wrong(text) {
  const t = String(text ?? '').replace(/<[^>]*>/g, ' ').replace(/\*/g, '');
  return [...t.matchAll(/(?<![\d.,:$/×+−÷=–-]\s?)\b1 (?:([a-z]+) )?([a-z]+s|are|were)\b/g)].filter(([, a, b]) => !(b === 'are' || b === 'were' ? !a || a === 'there' : FINE.has(b) || FINE.has(a) || a === 'and')).map(m => `${m[0]}: ${t}`);
}
test('the check finds what it looks for', () => {
  assert.equal(wrong('1 marbles are left over.').length, 1);
  assert.equal(wrong('B has 1 dark boxes out of 6.').length, 1);
  assert.equal(wrong('1 marble is left over. 1 ten makes 10 ones. 21 marbles. 3 + 1 cubes').length, 0);
});
for (const kind of KINDS) test(`${kind.id}: one thing, not "1 things"`, () => {
  const rng = seeded(5);
  for (let i = 0; i < 300; i++) {
    const q = kind.make(rng, 1 + i % 3);
    if (!q) continue;
    const said = [q.text, q.hint, q.picture, q.explain, ...(q.steps ?? []), ...(q.hints ?? []), ...(q.traps ?? []).map(t => t[1]), ...(q.choices ?? []).flatMap(c => [c.text, c.why])];
    if (i < 45 && !q.form && q.dial === undefined) said.push(...(q.choices ? q.choices.map((c, n) => n) : [...Array(30).keys()]).map(g => why(q, g)));
    assert.deepEqual(said.flatMap(wrong), []);
  }
});
test('the word next to the answer box goes with the number in the box', () => {
  for (const [many, one] of [['marbles', 'marble'], ['bread rolls', 'bread roll'], ['square metres', 'square metre'], ['boxes', 'box'], ['children', 'child'], ['berries', 'berry'], ['cm', 'cm']]) { assert.equal(PICTURES.unitOf(many, 1), one); assert.equal(PICTURES.unitOf(many, 3), many); }
  // What the child typed, not the right answer: "You wrote 1 marble", also when 3 is right
  for (const page of ['app.js', 'exam-page.js']) assert.doesNotMatch(fs.readFileSync(path.join(__dirname, '..', page), 'utf8'), /class="unit">\$\{(?!PICTURES\.unitOf\(q\.unit, Number\()/, page);
});
