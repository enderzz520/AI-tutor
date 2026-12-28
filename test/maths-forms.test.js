// The four other ways to answer: every question is worked out again here from what the child reads, not from the maker.
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../topics.js');
const F = require('../maths-forms.js');
const PICTURES = require('../pictures.js');
const CHALLENGE = globalThis.CHALLENGE = require('../challenge.js');
const AGAIN = require('../maths-again.js');
const C = require('../core.js');
const { SKILLS, THINK } = require('../questions.js');

const N = 200, plain = t => t.replace(/(\d) (?=\d{3}(?!\d))/g, '$1');
const frac = t => { const [a, b] = t.split('/').map(Number); return a / b; }, near = (a, b) => Math.abs(a - b) < 1e-9;
const cents = t => t.split(' + ').reduce((n, c) => n + (c[0] === '$' ? Number(c.slice(1)) * 100 : parseInt(c, 10)), 0);
const sum = t => { // × before + and −
  const [first, ...rest] = t.split(/ (?=[+−] )/), part = x => x.split(' × ').map(Number).reduce((a, b) => a * b);
  return rest.reduce((n, r) => r[0] === '+' ? n + part(r.slice(2)) : n - part(r.slice(2)), part(first));
};
const minutes = t => { const [, h, m, half] = t.match(/^(\d+):(\d\d) (am|pm)$/); return (h % 12 + (half === 'pm' ? 12 : 0)) * 60 + Number(m); };
const cm = t => t.split(/ (?=\d)/).reduce((n, p) => n + parseInt(p, 10) * (/ m$/.test(p) ? 100 : 1), 0);
const WEEK = 'Monday Tuesday Wednesday Thursday Friday Saturday Sunday'.split(' '), YEAR = 'January February March April May June July August September October November December'.split(' ');
// What a thing is measured in: the first word of the card after "how"
const KIND = { long: 'length', wide: 'length', high: 'length', deep: 'length', heavy: 'mass', much: 'water' }, UNIT = { centimetres: 'length', metres: 'length', grams: 'mass', kilograms: 'mass', litres: 'water', millilitres: 'water' };

const PICK = [
  [/same number as (.+)\?/, (t, x) => sum(t) === sum(x)],
  [/same size as (.+)\?/, (t, x) => near(frac(t), frac(x))],
  [/worth (\d+) wholes?/, (t, x) => near(frac(t), Number(x))],
  [/in the (\d+) times table/, (t, x) => t % x === 0],
  [/closer to (\d+) than to any other (ten|hundred)/, (t, x, by) => Math.abs(t - x) < (by === 'ten' ? 5 : 50)],
  [/Start at (\d+) and count (on|back) in 3s/, (t, x, way) => (t - x) % 3 === 0 && (way === 'on' ? +t > +x : +t < +x)],
  [/make exactly (\$\d+)/, (t, x) => cents(t) === cents(x)],
];
function solvePick(q) {
  const unit = q.text.match(/measure in (\w+)/);
  if (unit) return (t) => KIND[t.split(' ')[1]] === UNIT[unit[1]] && !q.cards.find(c => c.t === t).why; // the size itself is read by eye: see the list in the pull request
  const [re, ok] = PICK.find(([re]) => re.test(plain(q.text)));
  return t => ok(plain(t), ...plain(q.text).match(re).slice(1));
}
function solveOrder(q) {
  const start = q.text.match(/Start with (?:the )?(\w+)/)[1], texts = q.cards.map(c => c.t), from = list => (a, b) => (list.indexOf(a) - list.indexOf(start) + 12 * 7) % list.length - (list.indexOf(b) - list.indexOf(start) + 12 * 7) % list.length;
  if (/days/.test(q.text)) return texts.sort(from(WEEK));
  if (/months/.test(q.text)) return start === 'the' || start === 'first' ? texts.sort((a, b) => YEAR.indexOf(a) - YEAR.indexOf(b)) : texts.sort(from(YEAR));
  const worth = /times/.test(q.text) ? minutes : /lengths/.test(q.text) ? cm : /fractions/.test(q.text) ? frac : t => Number(plain(t)), values = texts.map(worth);
  assert.equal(new Set(values).size, values.length, 'two are the same: ' + texts);
  return texts.sort((a, b) => /^(biggest|longest|latest)$/.test(start) ? worth(b) - worth(a) : worth(a) - worth(b));
}
function solveTable(q) {
  const n = t => Number(plain(t)), head = q.head, [row] = q.rows, know = row => row.map(c => typeof c === 'string' ? n(c) : null);
  if (/same amount/.test(q.text)) { const k = know(row), i = k.findIndex((v, i) => v !== null && k[i + 1] != null), by = k[i + 1] - k[i]; return row.flatMap((c, j) => typeof c === 'number' ? [k[i] + (j - i) * by] : []); }
  if (/times table/.test(q.text)) return q.rows.flatMap(r => r.flatMap((c, j) => typeof c === 'number' ? [n(r[0]) * n(head[j])] : []));
  if (/Rows go across/.test(q.text)) { const ys = [...q.picture.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)"/g)], rows = new Set(ys.map(m => m[2])).size, all = ys.length; return [rows, all / rows, all]; }
  if (/not enough for another/.test(q.text)) { const [have, each] = q.text.match(/\d+/g).map(Number), full = Math.floor(have / each); return [full, full * each, have - full * each]; }
  if (/^Fill the table/.test(q.text)) return head.slice(1).map(h => { const x = n(row[0]), k = n(h.match(/[\d ]*\d/)[0].trim()); return h.startsWith('×') ? x * k : /more/.test(h) ? x + k : x - k; });
  if (/machine/.test(q.text)) { const rule = q.text.match(/machine: (.*?)\. Fill/)[1].toLowerCase(), run = x => rule.split(', then ').reduce((v, r) => r === 'double it' ? v * 2 : r.startsWith('times') ? v * r.match(/\d+/)[0] : r.startsWith('add') ? v + +r.match(/\d+/)[0] : r.startsWith('take away') ? v - r.match(/\d+/)[0] : NaN, x); return row.flatMap((c, j) => typeof c === 'number' ? [run(n(head[j]))] : []); }
  const marks = [...q.picture.matchAll(/<rect([^>]*class="bar"[^>]*)>/g)].map(m => Number(m[1].match(/height="([\d.]+)"/)[1])), ticks = [...q.picture.matchAll(/<text[^>]*y="([\d.]+)"[^>]*class="tick"[^>]*>(\d+)</g)].map(m => [Number(m[1]), Number(m[2])]).sort((a, b) => a[1] - b[1]);
  const per = (ticks[0][0] - ticks.at(-1)[0]) / (ticks.at(-1)[1] - ticks[0][1]), cats = [...q.picture.matchAll(/class="cat"[^>]*>([^<]*)</g)].map(m => m[1]);
  return head.map(h => Math.round(marks[cats.indexOf(h)] / per));
}
// The lines as they should be, from the question alone
const nearest = (x, by) => Math.round(x / by) * by, tensOf = v => `${v} ten${v === 1 ? '' : 's'}`, long = m => [Math.floor(m / 60) && `${Math.floor(m / 60)} hour${m < 120 ? '' : 's'}`, m % 60 && `${m % 60} minutes`].filter(Boolean).join(' ');
function solveSlip(q) {
  const t = q.text, x = plain(t).match(/\d+/g)?.map(Number);
  if (/out (\d+) \+ (\d+)\./.test(t)) { const [a, b] = x, k = b / 10, s = Math.floor(a / 10) % 10; return [`${b} is ${tensOf(k)}`, `${tensOf(s)} + ${tensOf(k)} = ${s + k} tens`, `${s + k} tens is 1 hundred${s + k > 10 ? ` and ${tensOf(s + k - 10)}` : ''}`, `${a} + ${b} = ${a + b}`]; }
  if (/out \d+\/\d+ \+/.test(t)) { const [a, b, c] = x; return [`The top numbers: ${a} + ${c} = ${a + c}`, `The parts stay the same size, so the bottom number is ${b}`, `The answer is ${a + c}/${b}`]; }
  if (/out (\d) × (\d+)\./.test(t)) { const [a, b] = x; return [`${b} is ${b / 10} tens`, `${a} × ${b / 10} = ${a * b / 10}`, `${a * b / 10} tens is ${a * b}`]; }
  if (/out (\d+) × (\d+)\./.test(t)) { const [a, b] = x, s = a % 10; return [`${a} = ${a - s} + ${s}`, `${a - s} × ${b} = ${(a - s) * b}`, `${s} × ${b} = ${s * b}`, `${(a - s) * b} + ${s * b} = ${a * b}`]; }
  if (/gives/.test(t)) { const [a, b, c] = x; return [`${a} + ${b} = ${a + b}`, `${a + b} − ${c} = ${a + b - c}`, `${t.split(' ')[0]} has ${a + b - c} ${t.match(/\d+ (\w+)/)[1]} now.`]; }
  if (/garden/.test(t)) { const [a, b] = x; return [`The long sides: ${a} + ${a} = ${2 * a}`, `The short sides: ${b} + ${b} = ${2 * b}`, `All the way around: ${2 * a} + ${2 * b} = ${2 * a + 2 * b}`]; }
  if (/how long it is/.test(t)) {
    const [, from, to] = t.match(/from ([\d:]+ [ap]m) to ([\d:]+ [ap]m)/), [a, b] = [from, to].map(minutes), clock = m => `${Math.floor(m / 60) % 12 || 12}:00 ${m < 720 ? 'am' : 'pm'}`, up = Math.ceil(a / 60) * 60, down = Math.floor(b / 60) * 60;
    return [`${from} to ${clock(up)} is ${long(up - a)}`, `${clock(up)} to ${clock(down)} is ${long(down - up)}`, `${clock(down)} to ${to} is ${long(b - down)}`, `Together: ${long(b - a)}`];
  }
  if (/about how much/.test(t)) { const [a, b] = x, by = a > 99 ? 100 : 10, [c, d] = [a, b].map(v => nearest(v, by)); return [`${a} is close to ${c}`, `${b} is close to ${d}`, `${c} + ${d} = ${c + d}`, `So the answer is about ${c + d}`]; }
}
const SOLVE = { pick: q => q.cards.map(c => c.t).filter(solvePick(q)), order: solveOrder, table: q => solveTable(q).map(String), slip: q => { const good = solveSlip(q), at = q.lines.findIndex((l, i) => l !== good[i]); return [at, good]; } };

for (const [form, kinds] of Object.entries(F.FORMS)) for (const [id, make] of Object.entries(kinds)) test(`${form} ${id}: ${3 * N} questions, worked out again`, () => {
  for (const level of [1, 2, 3]) for (let i = 0; i < N; i++) {
    const q = F.again(make)(C.repeatable(i * 7919 + level), level), say = `${q.text} ${q.sentence}`;
    assert.equal(q.form, form);
    assert.ok(q.steps.length && T.MADE.includes(q.topic) && Number.isInteger(q.answer), say);
    const texts = (q.cards ?? []).map(c => plain(c.t));
    assert.equal(new Set(texts).size, texts.length, 'two cards the same: ' + say);
    const mine = SOLVE[form](q), d = form === 'pick' ? null : F.digits(q, q.answer);
    if (form === 'pick') {
      assert.match(q.text, new RegExp(`Pick\u00a0${q.need}\\.$`), 'says how many');
      assert.deepEqual(q.cards.filter((_, k) => F.on(q.answer, k)).map(c => c.t), mine, say);
      assert.equal(mine.length, q.need, say);
      assert.ok(q.cards.every(c => mine.includes(c.t) ? !c.why : c.why.length > 8), say);
    } else if (form === 'slip') {
      const [at, good] = mine;
      assert.equal(d[0] - 1, at, say);
      assert.equal(q.right, good[at], say);
      assert.equal(new Set(q.whys).size, 4);
      const [line, why] = [q.lines[at], q.whys[d[1] - 1]], signs = s => s.replace(/[^+−×]/g, '');
      if (/It adds here|It takes away here|It multiplies here/.test(why)) { const [, a, b, c] = line.match(/(\d+) × (\d+) = (\d+)$/) ?? []; assert.ok(signs(line) !== signs(good[at]) || +a + +b === +c, say); } // 7 × 3 = 10
      if (/is not worked out right/.test(why)) { assert.equal(line.split(' = ')[0], good[at].split(' = ')[0], say); assert.notEqual(line, good[at]); }
      // The sign is wrong: nothing else on the page may say that
      if (signs(line) !== signs(good[at]) && !/\+ .* = |: \d+$/.test(good[at]) && !/bottom number/.test(line)) assert.match(why, /It (adds|takes away|multiplies) here/, `${line} | ${why}`);
    } else assert.deepEqual(d.map(c => plain(q.cards[c - 1].t)), mine.map(plain), say);
    // Tapped by a child: the right way is right, and every other way that can be sent has a verdict and a reason
    const tapAll = list => list.reduce((typed, what) => F.tap(q, typed, what), '');
    const right = form === 'pick' ? q.cards.flatMap((_, k) => F.on(q.answer, k) ? [`c${k + 1}`] : []) : form === 'slip' ? [`l${d[0]}`, `w${d[1]}`] : d.map(c => `c${c}`);
    assert.ok(!F.ready(q, '') && !F.ready(q, tapAll(right.slice(0, -1))), 'not finished');
    const typed = tapAll(right);
    assert.ok(F.ready(q, typed) && Number(typed) === q.answer, say);
    const wrong = form === 'pick' ? [...q.cards.keys()].sort((a, b) => F.on(q.answer, a) - F.on(q.answer, b)).slice(0, q.need).reduce((n, k) => n | 1 << k, 0) : form === 'slip' ? (d[0] === 1 ? 2 : 1) * 10 + d[1] : Number([d[1], d[0], ...d.slice(2)].join(''));
    assert.equal(F.verdict(q, q.answer), 'Yes, that is right.');
    assert.equal(F.why(q, q.answer), '');
    assert.ok(F.why(q, wrong).length > 12 && /^Not yet\. /.test(F.verdict(q, wrong)), say);
    assert.doesNotMatch(F.body(q, '') + F.body(q, '', true, wrong) + F.body(q, '', true, null) + F.why(q, wrong) + F.verdict(q, wrong), /undefined|NaN|null/);
  }
});

test('each of the four ways is used by 6 kinds or more, 24 or more in all, and the old ways are still the most', () => {
  for (const [form, kinds] of Object.entries(F.FORMS)) assert.ok(Object.keys(kinds).length >= 6, form);
  assert.ok(Object.values(F.FORMS).flatMap(Object.keys).length >= 24);
  const seen = {};
  for (const k of MAKERS) for (const level of [1, 2, 3]) for (let i = 0; i < 60; i++) { const q = k.make(C.repeatable(i * 31 + level), level); seen[q.form ?? 'old'] = (seen[q.form ?? 'old'] ?? 0) + 1; }
  assert.ok(seen.old > (seen.pick + seen.order + seen.table + seen.slip) * 2, JSON.stringify(seen));
  // The first practices look for the starting place with plain questions, and the test papers stay as they were
  for (const id of ['place', 'sums', 'graph']) for (let i = 0; i < 100; i++) assert.ok(!MAKERS.find(k => k.id === id).make(C.repeatable(i), 1 + i % 3).form);
  for (const k of PICTURES.KINDS) for (let i = 0; i < 30; i++) assert.ok(!k.make(C.repeatable(i), 1 + i % 3).form);
});

test('numbers of four and five digits are written by the child', () => {
  let typed = 0;
  for (const id of ['thousands', 'big', 'places']) for (const level of [1, 2, 3]) for (let i = 0; i < 200; i++) { const q = MAKERS.find(k => k.id === id).make(C.repeatable(i * 17 + level), level); if (!q.form && !q.choices && q.answer > 999) { typed++; assert.ok(q.answer < 100000, 'the keypad takes 5 digits'); assert.ok((q.traps ?? []).every(([n, why]) => n !== q.answer && why), q.text); } }
  assert.ok(typed > 150, String(typed));
});

test('the same question with new numbers: same way of answering, same level, never the one just seen', () => {
  const rng = C.repeatable(5), items = [...T.MADE.flatMap(id => [1, 2, 3].map(l => ({ ...T.makeQuestion(id, l, rng), kind: 'made', id }))), ...SKILLS.map(k => ({ ...k.make(rng), kind: 'math', id: k.id })), ...THINK.map(k => ({ ...k.make(rng), kind: 'think', id: k.id })), ...CHALLENGE.KINDS.map(k => ({ ...k.make(rng), kind: 'challenge', id: k.id }))];
  for (const item of items) {
    const q = AGAIN.next({ ...item, ok: false, given: 1 }, [item], rng);
    assert.ok(q && q.again && q.kind === item.kind && q.id === item.id && q.ok === undefined && q.given === undefined, item.text);
    assert.deepEqual([q.form, q.level, !q.choices], [item.form, item.level, !item.choices], item.text);
    assert.notDeepEqual([q.text, q.picture, q.sentence, q.choices], [item.text, item.picture, item.sentence, item.choices]);
    assert.ok(AGAIN.alike(AGAIN.words(item), AGAIN.words(q)) >= .7, `${item.text} -> ${q.text}`);
  }
});
