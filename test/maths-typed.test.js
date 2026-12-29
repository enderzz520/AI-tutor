// Times, place value and graphs without choices (maths-typed.js): the new question must have the answer that the choice had.
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../topics.js'), M = require('../maths-typed.js'), F = require('../maths-forms.js'), { seeded } = require('../tools/pretend-child.js');
const RAW = F.wrap(require('../maths-ways.js').wrap([...PICTURES.KINDS, ...ESTIMATE.KINDS, ...MATHS_3.KINDS, ...MATHS_2.KINDS, ...MATHS_4.KINDS, ...MATHS_MORE.KINDS, ...MATHS_BRIDGE.KINDS]));
const cards = q => [...String(q.answer)].map(d => q.cards[d - 1].t);

test('times in words and in numbers', () => {
  assert.deepEqual(['quarter to 7', 'half past 12', '12:05', '5 minutes to 1', '23 minutes past 4', '7 o’clock', 'Tuesday'].map(M.minutes), [405, 30, 5, 55, 263, 420, null]);
});

test('every question that is turned has the same answer as before, and every line of the list is used', () => {
  const used = new Map(), rng = seeded(3);
  for (const k of RAW) for (const level of [1, 2, 3]) for (let i = 0; i < 250; i++) {
    const old = k.make(rng, level);
    if (!old.choices) continue;
    const q = M.turn(rng, old), right = old.choices[old.answer].text, name = `${old.text} → ${q.text}`;
    if (q === old) continue;
    const at = M.TURN.findIndex(([re]) => re.test(old.text)); used.set(at, (used.get(at) ?? 0) + 1);
    assert.equal(q.topic, old.topic); assert.ok(!q.choices && q.steps.length, name);
    if (q.dial !== undefined) assert.equal(q.answer, M.minutes(right ?? old.text.match(/shows (.+)\?/)?.[1]) ?? q.answer, name), /short hand/.test(old.text) || assert.notEqual(q.dial, q.answer, name);
    else if (q.form === 'pick') { const on = q.cards.filter((_, i) => q.answer >> i & 1).map(c => Number(c.t)), [, a, b] = q.text.match(/more than (\d+) pages, but fewer than (\d+)/).map(Number); assert.ok(on.length === 3 && q.cards.every((c, i) => (Number(c.t) > a && Number(c.t) < b) === Boolean(q.answer >> i & 1)), name); }
    else if (q.form === 'order') {
      const row = cards(q); assert.equal(new Set(row).size, row.length);
      if (/^Which list/.test(old.text)) assert.equal(row.join(', '), right, name);
      else if (/comes second/.test(old.text)) assert.equal(row[1], right, name);
      else if (/latest|biggest\?|highest|most beads|heaviest/.test(old.text) && !/second/.test(old.text)) assert.equal(row.at(-1), right, name);
      else if (/earliest|smallest\?|lowest|fewest/.test(old.text) && !/second/.test(old.text)) assert.equal(row[0], right, name);
      const n = row.map(t => Number(t.replace(/ /g, ''))); if (n.every(Number.isFinite)) assert.deepEqual(n, [...n].sort((x, y) => /Start with the biggest/.test(q.text) ? y - x : x - y), name);
    }
    else if (q.form === 'table') {
      const row = cards(q), digits = t => t.replace(/\D+/g, ' ').trim();
      if (/^Which sum/.test(old.text)) assert.equal(row.join(' + '), right, name);
      else if (/counters show/.test(old.text)) assert.equal(row.join(''), right, name);
      else if (/^What time does/.test(old.text)) assert.equal(M.minutes(/:/.test(right) ? row.join(':') : row.join(' ')), M.minutes(right), name);
      else assert.equal(digits(row.join(' ')), digits(right), name);
      assert.ok(q.cards.length > q.slots.length, name);
    }
    else { assert.equal(q.answer, parseInt(right, 10), name); assert.ok(q.answer < 1000 && !(q.traps ?? []).some(([n]) => n === q.answer), name); }
  }
  assert.deepEqual(M.TURN.map((_, i) => i).filter(i => !used.has(i)).map(i => String(M.TURN[i][0])), []);
});

test('times, place value and graphs: at most one in four is still a choice', () => {
  const AREAS = { 时间: ['mt_0XxyaQLRhn', 'mt_HNOPGJYiRK', 'mt_UNzojLkNdm', 'mt_4emC463IyW', 'mt_4m8BimI4G5'], 位值: ['mt_aPBzD28_mT', 'mt_VFsuftfvYM', 'mt_jY7uf0Cb7o', 'mt_F_zEAJ8VIo', 'mt_AQcVRBddko', 'mt_M2v1A9OEuM', 'mt_THl9GLxwoL'], 图表: ['mt_c29FaCTNsx', 'mt_VhBH8wrFC6', 'mt_r8XnXwRA6g'] }, rng = seeded(9);
  for (const [area, ids] of Object.entries(AREAS)) { const all = ids.flatMap(id => [1, 2, 3].flatMap(level => Array.from({ length: 60 }, () => T.makeQuestion(id, level, rng)))); assert.ok(all.filter(q => q.choices).length < all.length / 4, `${area}: ${all.filter(q => q.choices).length} of ${all.length}`); }
});
