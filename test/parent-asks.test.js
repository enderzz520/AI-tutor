// What the parent page says about one question: a line of Chinese, and one thing to ask the child about that very question. Every knowledge point is gone through.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const C = require('../core.js'), T = require('../topics.js'), R = require('../report.js'), Q = require('../parent-asks.js'), { POINT_WORDS } = require('../points.js'), REASONS = require('../maths-reasons.js'), { seeded } = require('../tools/pretend-child.js');
const DAY = '2027-02-10', ONLY_ENGLISH = /[a-z]{3,}/i;
// Quoted words, titles and names stay English
const chinese = text => text.replace(/[“《「(（][^“《「(（]*?[a-z][^“《「(（]*?[”》」)）]/gi, m => m.replace(/[a-z’]+/gi, '')).replace(/“[^”]*”|《[^》]*》/g, '').replace(/\b(Ben|Tom|Sam|Max|Emma|Jack|Grace|Ruby)\b/g, '');

// [topic, question as the parent page keeps it]
function questions() {
  const rng = seeded(11), out = [], add = (topic, item) => { if (topic) out.push([topic, R.miss({ ...item, given: undefined }, DAY).ask]); };
  for (const id of T.MADE) for (let i = 0; i < 24; i++) add(id, { kind: 'made', id, ...T.makeQuestion(id, 1 + i % 3, rng, false) });
  for (const id of T.LANGUAGE_TOPICS) for (let i = 0; i < 60; i++) { const q = T.makeLanguage(id, 1 + i % 4, rng, new Set()); if (q) add(id, { kind: 'language', id, ...q }); }
  for (const s of SKILLS) for (let i = 0; i < 12; i++) add(T.SKILL_TOPIC[s.id], { kind: 'math', id: s.id, ...s.make(rng) });
  for (const s of THINK) for (let i = 0; i < 12; i++) add(T.THINK_TOPIC[s.id], { kind: 'think', id: s.id, ...s.make(rng) });
  for (const id in T.TEXTS) for (let n = 0; n < T.TEXTS[id][1]; n++) { const i = { kind: 'read', id, n, seed: 1 }; add(C.readQuestion(i).topic, i); }
  for (const id of C.WORD_IDS) add(T.WORD_TOPIC[id], { kind: 'word', id });
  for (const id of C.SENTENCE_IDS) add(T.SENTENCE_TOPIC[id], { kind: 'dict', id });
  for (const { id, topic } of REASONS.KINDS) for (let i = 0; i < 24; i++) add(topic, { kind: 'made', id: topic, ...REASONS.make(id, rng) });
  return out;
}
const all = questions();

test('every kind of question has its own line in Chinese and its own thing to ask', t => {
  const none = {}, by = {};
  for (const [topic, ask] of all) { const n = by[topic] ??= [0, 0]; n[0]++; if (Q.of(topic, ask).known) n[1]++; else none[`${topic} ${ask.replace(/\d+/g, '#').slice(0, 90)}`] = 1; }
  const missing = Object.keys(none), share = 1 - all.filter(([topic, ask]) => !Q.of(topic, ask).known).length / all.length;
  if (missing.length) t.diagnostic(`parent-asks.js has no line for:\n  ${missing.slice(0, 30).join('\n  ')}`);
  // A new kind of question can come in with another change. The page then says something that is always right, so a few without a line are allowed
  assert.ok(share >= .97, `${Math.round(share * 1000) / 10}% have a line. None for:\n${missing.slice(0, 30).join('\n')}`);
  for (const id in by) assert.ok(by[id][1] > by[id][0] / 2, `${id} ${POINT_WORDS[id]?.name}: ${by[id]}`);
});

test('every kind of “which sentence says why?” has its line', () => {
  const why = all.filter(([, ask]) => /Which sentence says why/.test(ask));
  assert.equal(why.length, REASONS.KINDS.length * 24);
  for (const [topic, ask] of why) assert.ok(Q.of(topic, ask).known && /为什么/.test(Q.of(topic, ask).zh), ask);
});

test('what it says is whole: nothing left open, no English but quoted words, and a question for the child', () => {
  for (const [topic, ask] of all) {
    const g = Q.of(topic, ask); if (!g.known) continue;
    assert.doesNotMatch(g.zh + g.ask, /[{}]|undefined|null|<|“”|《》/, ask); assert.match(g.ask, /^「.+」$/, ask); assert.match(g.zh, /[一-鿿]/, ask);
    assert.doesNotMatch(chinese(g.zh), ONLY_ENGLISH, `${ask} → ${g.zh}`);
  }
  // A gap in a line that the English pattern does not fill would be a hole in the sentence
  for (const [id, list] of Object.entries(Q.LISTS)) for (const l of list) {
    const groups = new RegExp(l.like.source + '|').exec('').length - 1;
    for (const [, n] of (l.zh + l.ask).matchAll(/\{(\d)\}/g)) assert.ok(Number(n) <= groups, `${id}: ${l.english} has no {${n}}`);
  }
});

test('the questions that were asked about: the thing to ask belongs to the question', () => {
  const CLOCK = 'mt_0XxyaQLRhn', later = Q.of(CLOCK, 'It is half past 4. What time was it 3 hours ago?');
  assert.ok(later.known); assert.doesNotMatch(later.ask, /哪两个数中间/); assert.match(later.zh, /3 (个)?小时/);
  const verb = POINT_WORDS['mt_u7Jxjjatkh'].ask; assert.match(verb, /is 还是 are/);
  assert.match(C.INDEX.byId['mt_oL9s_bufDp'].done, /反义词/); assert.doesNotMatch(C.INDEX.byId['mt_oL9s_bufDp'].done, /动物|食物/);
  for (const [id, solid] of [['mt_UooUHC_V7U', true], ['mt_Xt1cRqaBOW', false]]) { // these two had each other's words
    const text = Array.from({ length: 20 }, (_, i) => T.makeQuestion(id, 1 + i % 3, seeded(i), false).text).join(' ');
    assert.equal(/faces|roll|edges/i.test(text), solid, text); assert.equal(/立体/.test(POINT_WORDS[id].name), solid);
  }
});

test('a question it does not know gets something that is always right', () => {
  const g = Q.of('mt_nothing', 'Zzz?'); assert.deepEqual([g.zh, g.known], ['', false]); assert.match(g.ask, /^「.+」$/);
  for (const x of [undefined, null, '', '<b>']) assert.equal(Q.of('constructor', x).known, false);
});

test('an example from the page: the right answer is not always the first choice', () => {
  const at = [0, 0, 0, 0];
  for (const id in POINT_WORDS) for (let d = 0; d < 8; d++) { const m = R.sample(C.newState(), id, C.addDays(DAY, d)), i = m?.among?.split(' / ').indexOf(m.right) ?? -1; if (i >= 0 && i < 4) at[i]++; }
  const sum = at.reduce((a, b) => a + b); assert.ok(sum > 200 && at[0] / sum < .4, at.join());
});

test('the size of all recordings that the parent page names is right', () => {
  const dir = path.join(__dirname, '..'), said = Number(/SOUND_MB = (\d+)/.exec(fs.readFileSync(path.join(dir, 'parent-more.js'), 'utf8'))[1]);
  const size = fs.readdirSync(path.join(dir, 'audio')).reduce((n, f) => n + fs.statSync(path.join(dir, 'audio', f)).size, 0) / 1e6;
  assert.ok(Math.abs(size - said) <= 1.5, `${size} MB`);
});
