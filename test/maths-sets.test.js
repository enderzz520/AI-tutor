// One table and three small questions: every answer is worked out again here, only from the table or graph that is drawn and the words.
const test = require('node:test');
const assert = require('node:assert/strict');
const { SETS } = require('../maths-sets.js');
const { why } = require('../maths-3.js');
const MAP = require('../data/map.js');

const seeded = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const sum = l => l.reduce((a, b) => a + b, 0), texts = (svg, cls) => [...svg.matchAll(new RegExp(`<text[^>]*class="${cls}"[^>]*>([^<]*)`, 'g'))].map(m => m[1]);
const minutes = t => { const [h, m] = t.split(':').map(Number); return (h < 7 ? h + 12 : h) * 60 + m; };

// The drawing as rows: { name: [numbers] }
function read(svg) {
  const cats = texts(svg, 'cat');
  if (svg.includes('A column graph')) { const top = Math.max(...texts(svg, 'tick').map(Number)); return Object.fromEntries([...svg.matchAll(/<rect[^>]*height="([\d.]+)"[^>]*class="bar"/g)].map((m, i) => [cats[i].toLowerCase(), [Math.round(m[1] / 220 * top)]])); }
  if (svg.includes('A tally table')) return Object.fromEntries(svg.split('<g class="row">').slice(1).map((g, i) => [cats[i].toLowerCase(), [(g.split('</g><line')[0].match(/<line/g) ?? []).length]]));
  const head = texts(svg, 'th'), cells = texts(svg, 'td'), out = {};
  for (let i = 0; i < cells.length; i += head.length) out[cells[i].toLowerCase()] = cells.slice(i + 1, i + head.length).map(c => c.includes(':') ? minutes(c) : Number(c.replace(/[$]| ml| g/g, '')));
  return Object.defineProperty(out, 'head', { value: head.slice(1), enumerable: false });
}
const one = n => n.toLowerCase().replace(/^the /, '').replace(/^(bowl|pack)s? of /, '').replace(/^cactuses$/, 'cactus').replace(/ (cars|books)$/, ''), at = (t, n) => { const k = one(n), key = Object.keys(t).find(x => x === k || `${x}s` === k || x === `${k}s`); assert.ok(key, `${n} is not in the table`); return t[key]; }, v = (t, n) => at(t, n)[0], all = t => Object.values(t).map(r => r[0]), col = (t, h) => t.head.findIndex(x => x.toLowerCase() === h.toLowerCase());
const RULES = [
  [/^How many more (.+) than (.+) are there\?/, (t, a, b) => v(t, a) - v(t, b)],
  [/^How many (.+) and (.+) are there together\?/, (t, a, b) => v(t, a) + v(t, b)],
  [/^Which kind has the second most/, t => Object.keys(t).sort((a, b) => v(t, b) - v(t, a))[1]],
  [/^How many \w+ were counted altogether/, t => sum(all(t))],
  [/^How many more (.+) are needed to make (\d+)/, (t, a, n) => n - v(t, a)],
  [/^How many of the \w+ were not (.+)\?/, (t, a) => sum(all(t)) - v(t, a)],
  [/^Put the (.+) and the (.+) together\. How many more is that than the (.+)\?/, (t, a, b, c) => v(t, a) + v(t, b) - v(t, c)],
  [/^Next time there are two times as many (.+)\. How/, (t, a) => 2 * v(t, a)],
  [/buys one (.+) and one (.+)\. \w+ pays with \$(\d+)/, (t, a, b, n) => n - v(t, a) - v(t, b)],
  [/buys (\d) (.+) and one (.+)\. How much is that/, (t, n, a, b) => n * v(t, a) + v(t, b)],
  [/has \$(\d+)\. How many (.+) can \w+ buy/, (t, n, a) => Math.floor(n / v(t, a))],
  [/^(\d) children go to the (.+)\. How much do their/, (t, n, a) => n * at(t, a)[0]],
  [/^How much more does an adult pay at the (.+) than at the (.+)\?/, (t, a, b) => at(t, a)[1] - at(t, b)[1]],
  [/^How much more does an adult pay than a child at the (.+)\?/, (t, a) => at(t, a)[1] - at(t, a)[0]],
  [/^2 adults and (\d) children go to the (.+)\. How much do they/, (t, n, a) => 2 * at(t, a)[1] + n * at(t, a)[0]],
  [/takes Bus (\d) from the (\w+) to the (\w+)\./, (t, n, a, b) => at(t, b)[n - 1] - at(t, a)[n - 1]],
  [/gets to the (\w+) stop at ([\d:]+)\./, (t, a, now) => Math.min(...at(t, a).filter(x => x > minutes(now))) - minutes(now)],
  [/has to be at the (\w+) by ([\d:]+)\./, (t, a, by) => `Bus ${at(t, a).filter(x => x <= minutes(by)).length}`],
  [/^How many minutes does (.+) take\?/, (t, a) => at(t, a)[1] - at(t, a)[0]],
  [/^(.+) has just finished\. How many minutes is it until (.+) starts/, (t, a, b) => at(t, b)[0] - at(t, a)[1]],
  [/^How many minutes is it from the start of (.+) to the end of (.+)\?/, (t, a, b) => at(t, b)[1] - at(t, a)[0]],
  [/^Which one takes the longest/, t => Object.keys(t).sort((a, b) => t[b][1] - t[b][0] - t[a][1] + t[a][0])[0]],
  [/^How many (\w+) were sold over the whole day/, (t, a) => sum(at(t, a))],
  [/^How many things were sold in the (\w+)/, (t, c) => sum(Object.values(t).map(r => r[col(t, c)]))],
  [/^How many more (\w+) were sold in the (\w+) than/, (t, a, c) => 2 * at(t, a)[col(t, c)] - sum(at(t, a))],
  [/^How many eggs were there on (\w+) in both/, (t, a) => sum(at(t, a))],
  [/^How many eggs came from the (.+) on these three/, (t, c) => sum(Object.values(t).map(r => r[col(t, c)]))],
  [/^How many more eggs came from the (.+) than from the .+ on (\w+)/, (t, c, a) => 2 * at(t, a)[col(t, c)] - sum(at(t, a))],
  [/^How many points do the (\w+) have after both/, (t, a) => sum(at(t, a))],
  [/^How many points were there in (Round \d) altogether/, (t, c) => sum(Object.values(t).map(r => r[col(t, c)]))],
  [/^How many more points did the (\w+) get in (Round \d)/, (t, a, c) => 2 * at(t, a)[col(t, c)] - sum(at(t, a))],
  [/did the (\w+) plant grow from Week (\d) to Week (\d)/, (t, a, x, y) => at(t, a)[y - 1] - at(t, a)[x - 1]],
  [/^From Week 3 to Week 4 the (\w+) plant grew (\d+) cm\. .* is it (\d) weeks after/, (t, a, up, n) => { const r = at(t, a); assert.equal(r[3] - r[2], +up); return r[3] + n * up; }],
  [/^All the places .* from the (\w+) to the (\w+)\?/, (t, a, b) => v(t, b) - v(t, a)],
  [/drives from home to the (\w+) and back home/, (t, a) => 2 * v(t, a)],
  [/drives from home to the (\w+)\. They stop for a drink after (\d+) km/, (t, a, n) => v(t, a) - n],
  [/makes pancakes for (\d+) people\. How many (.+) does/, (t, n, a) => n / 2 * v(t, a.split(' ').at(-1))],
  [/has (\d+) eggs and lots .* How many people/, (t, n) => Math.floor(n / v(t, 'eggs')) * 2],
  [/^How many kilograms heavier is (Box \w) than (Box \w)/, (t, a, b) => v(t, a) - v(t, b)],
  [/^(Box \w), (Box \w) and (Box \w) go on a trolley/, (t, a, b, c) => v(t, a) + v(t, b) + v(t, c)],
  [/^A cart can carry (\d+) kg\. (Box \w) and (Box \w) are on it/, (t, n, a, b) => n - v(t, a) - v(t, b)],
  [/^How much did (\w+) and (\w+) save in (\w+) together/, (t, a, b, c) => at(t, a)[col(t, c)] + at(t, b)[col(t, c)]],
  [/^(\w+) puts the money .* a scooter for \$(\d+)/, (t, a, n) => n - sum(at(t, a))],
  [/^Over the three months, how much more did (\w+) save than (\w+)/, (t, a, b) => sum(at(t, a)) - sum(at(t, b))],
  [/^How much did (\w+) save in all three/, (t, a) => sum(at(t, a))],
  [/^How many (\w+) are there in the cupboard/, (t, a) => at(t, a)[0] * at(t, a)[1]],
  [/^(\d+) children take one (\w+) each\./, (t, n, a) => at(t, a)[0] * at(t, a)[1] - n],
  [/^We need (\d+) (\w+) for a party/, (t, n, a) => { const [p, e] = at(t, a); let k = 0; while ((p + k) * e < n) k++; return k; }],
  [/^How many more pages did \w+ read on (\w+) than on (\w+)/, (t, a, b) => v(t, a) - v(t, b)],
  [/started a book with (\d+) pages .* are left after Thursday/, (t, n) => n - sum(all(t))],
  [/new book with (\d+) pages .* read on (\w+) and Friday/, (t, n, a) => n / 2 + v(t, a)],
  [/^How many degrees warmer was the warmest/, t => Math.max(...all(t)) - Math.min(...all(t))],
  [/^On how many days was it warmer than (\d+)/, (t, n) => all(t).filter(x => x > n).length],
  [/^On (\w+) evening it was (\d+) degrees colder/, (t, a, n) => v(t, a) - n],
];
const used = new Set();

test('at least 20 sets, each with three different questions about the same picture', () => { assert.ok(SETS.length >= 20); assert.equal(new Set(SETS.map(s => s.id)).size, SETS.length); });

for (const { id, make } of SETS) test(`${id}: 500 for every level, worked out again from the picture`, () => {
  const rng = seeded(id.length * 101 + id.charCodeAt(0)), places = [0, 0, 0, 0];
  for (const level of [1, 2, 3]) {
    const seen = new Set();
    for (let i = 0; i < 500; i++) {
      const { then, ...first } = make(rng, level), all3 = [first, ...then], table = read(first.picture);
      assert.equal(all3.length, 3); assert.equal(new Set(all3.map(q => q.text)).size, 3); assert.ok(all3.filter(q => !q.choices).length >= 2, 'most answers are written');
      seen.add(all3.map(q => q.text).join() + first.picture);
      all3.forEach((q, n) => {
        const about = `${id} ${level}: ${q.text}`, hits = RULES.map(([re], k) => re.test(q.text) ? k : -1).filter(k => k >= 0);
        assert.equal(hits.length, 1, `${hits.length} rules: ${q.text}`); used.add(hits[0]);
        const want = RULES[hits[0]][1](table, ...q.text.match(RULES[hits[0]][0]).slice(1));
        assert.equal(q.picture, first.picture); assert.equal(q.set, `${id} ${n + 1}/3`); assert.equal(q.level, level);
        assert.ok(MAP.topics.some(t => t.id === q.topic), q.topic); assert.doesNotMatch(JSON.stringify(q), /undefined|NaN|null/, about);
        if (id === 'stalls' || id === 'eggs' || id === 'points') { const c = Object.values(table); assert.notEqual(sum(c.map(r => r[0])), sum(c.map(r => r[1]))); }
        assert.ok(q.steps.length === 2 && q.explain.startsWith('<svg'), about);
        const plain = q.steps.at(-1).toLowerCase(), says = a => new RegExp(`(?<![\\d:])${a}(?![\\d:])`).test(plain);
        if (q.choices) {
          assert.equal(q.choices[q.answer].text.toLowerCase(), String(want).toLowerCase(), about); assert.ok(says(q.choices[q.answer].text.toLowerCase()), about); places[q.answer]++;
          assert.equal(new Set(q.choices.map(c => c.text)).size, 4, about); q.choices.forEach((c, k) => assert.equal(Boolean(c.why), k !== q.answer, about));
        } else {
          assert.equal(q.answer, want, about); assert.ok(says(q.answer), `${about} | ${plain}`); assert.ok(Number.isInteger(q.answer) && q.answer > 0 && q.answer <= 999, about);
          assert.ok(q.traps.length >= 2, about); for (const [x, words] of q.traps) { assert.ok(x !== q.answer && words, about); assert.equal(why(q, x), words); }
        }
        for (const line of [q.text, ...q.steps].join(' ').split(/(?<=[.?]) /)) assert.ok(line.split(' ').length <= 24, line);
      });
    }
    assert.ok(seen.size > 200, `${id} ${level}: ${seen.size} different`);
  }
  const n = sum(places); if (n > 400) for (const p of places) assert.ok(Math.abs(p / n - .25) < .08, String(places));
});
test('every rule is used', () => assert.deepEqual(RULES.filter((r, i) => !used.has(i)).map(r => String(r[0])), []));
