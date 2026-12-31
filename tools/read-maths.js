// Makes every kind of maths question many times and reads the words: node tools/read-maths.js [how many times] [--show]
// Reports: "1 eggs", a sentence that begins with a small letter or has no end, and steps that only say the sum again. --show also prints one question of every form.
Object.assign(globalThis, require('../topics.js'));
const { SKILLS, THINK } = require('../questions.js'), CHALLENGE = require('../challenge-2.js'), { repeatable } = require('../core.js');

const bare = html => html.replace(/<svg.*?<\/svg>/gs, '').replace(/<[^>]*>|\*/g, '');
const drawn = html => [...(html ?? '').matchAll(/<text[^>]*>([^<]*)<\/text>|aria-label="([^"]*)"/g)].map(m => m[1] ?? m[2]);
const ONE_OK = /^(less|is|was|has|as|plus|times|minus|class|glass|tennis|this|does|needs|makes|gives|comes|equals|goes|stands|says|means|across|gets|weighs|holds|pass|bus|us|its|grass|always)$/; // "column 1 is"
// Everything wrong with a piece of text. end: a whole sentence is expected
function wrongWords(text, end = true) {
  const t = bare(text).trim(), out = [];
  for (const m of t.matchAll(/(?<![\d./$−×+÷=–-] ?)\b1 ([a-z]+(?:s|children|people))\b(?!’)/g)) if (!ONE_OK.test(m[1])) out.push(`1 ${m[1]}`);
  if (end) {
    if (/^[a-z]/.test(t)) out.push('starts with a small letter');
    if (/[a-z)][.?!]\s+[a-z]/.test(t)) out.push('small letter after a full stop');
    if (t && !/[.?!:_”)]$/.test(t)) out.push('no end');
  }
  if (/undefined|NaN|\[object|\bnull\b/.test(t)) out.push('a hole');
  if (/\ba [aeio][a-z]|(?:^|\. )A [aeio][a-z]/.test(t) && !/\b[aA] (one|is|along|uses|and|on)\b/.test(t)) out.push('a before a vowel');
  if (/\b(\w+) \1\b/i.test(t.replace(/\d+/g, '#').replace(/piece A/g, 'piece')) && !/that that|# #/.test(t)) out.push('a word twice');
  for (const one of t.split(/[.?!] /)) { const [a, b] = one.split(/, so |: /).map(x => x.replace(/[.\s]+$/, '')); if (a.length > 9 && a === b) out.push('says the same twice'); }
  return out;
}
// Only sums, no words that say why
const onlySums = steps => !steps.some(s => (bare(s).replace(/[\d+−×÷=.,:$/?]/g, ' ').match(/[A-Za-z]{2,}/g) ?? []).length >= 3);
// Wrong answers to a question with cards or steps
const slipsIn = q => q.form === 'pick' ? q.cards.flatMap((c, i) => c.why ? [2 ** i] : []) : q.form === 'slip' ? q.lines.flatMap((_, l) => q.whys.map((_, w) => (l + 1) * 10 + w + 1)).filter(n => n !== q.answer)
  : [Number([...String(q.answer)].reverse().join('')), ...q.cards.map((_, i) => Number(`${i + 1}${String(q.answer).slice(1)}`))].filter(n => n !== q.answer);
// Choices that cannot be meant: "Which ten is 712 closest to?" with 715. The same choice twice
function oddChoices(q) {
  const list = (q.choices ?? []).map(c => c.text).filter(t => t !== undefined).map(String), out = [], round = bare(q.text).match(/Which (ten|hundred|thousand)\b/)?.[1], by = { ten: 10, hundred: 100, thousand: 1000 }[round];
  if (new Set(list).size < list.length) out.push('the same choice twice');
  if (round && list.some(t => /^\d/.test(t) && Number(t.replace(/\D/g, '')) % by)) out.push(`not a ${round}`);
  return out;
}
function wrongIn(q) {
  const out = [], add = (where, text, end) => { for (const w of wrongWords(text, end)) out.push(`${w} | ${where}: ${bare(text)}`); };
  add('text', q.text, !/= \?$/.test(q.text) && !/^\d+ = /.test(q.text)); // a sum is not a sentence
  for (const s of q.steps ?? [q.hint]) add('step', s);
  for (const c of q.choices ?? []) { if (c.text) add('choice', c.text, false); if (c.why) add('why', c.why); }
  for (const [, why] of q.traps ?? []) add('trap', why);
  for (const d of [q.picture, q.explain, ...(q.choices ?? []).map(c => c.pic)]) for (const t of drawn(d)) add('drawing', t, false);
  // What stands after the box when the answer is 1, and what is said about an answer
  if (q.unit) add('box', `1 ${PICTURES.unitOf(q.unit, 1)}`, false);
  if (q.form) { // the four other ways to answer: maths-forms.js
    for (const c of q.cards ?? []) { if (!c.pic) add('card', String(c.t), false); if (c.why) add('why', c.why); }
    for (const s of q.slots ?? []) { if (s.why) add('why', s.why); if (s.name) add('slot', s.name, false); }
    for (const w of q.whys ?? []) add('reason', w);
    for (const t of [...q.lines ?? [], ...(q.head ?? []), ...(q.rows ?? []).flat().filter(x => typeof x === 'string'), ...(q.right ? [q.right] : [])]) add('line', t, false);
    add('answer', MATHS_FORMS.answerIs(q)); 
    for (const given of slipsIn(q)) { add('verdict', MATHS_FORMS.verdict(q, given)); const why = MATHS_FORMS.why(q, given); if (why) add('why', why); }
  } else if (q.dial === undefined) { add('answer', PICTURES.answerIs(q)); add('verdict', PICTURES.verdict(q, q.choices ? (q.answer + 1) % q.choices.length : q.answer + 1)); }
  for (const w of oddChoices(q)) out.push(`${w} | choices: ${bare(q.text)} ${q.choices.map(c => c.text).join(' / ')}`);
  if (onlySums(q.steps ?? [q.hint])) out.push(`only sums | step: ${(q.steps ?? [q.hint]).map(bare).join(' ')}`);
  return out;
}
const SOURCES = [
  ...MAKERS.flatMap(k => [1, 2, 3].map(level => ({ name: `${k.id} ${level}`, make: rng => k.make(rng, level) }))),
  ...SKILLS.map(k => ({ name: `sum ${k.id}`, make: rng => k.make(rng) })), ...THINK.map(k => ({ name: `think ${k.id}`, make: rng => k.make(rng) })),
  ...CHALLENGE.KINDS.map(k => ({ name: `challenge ${k.id}`, make: rng => k.make(rng) })),
];
const formOf = q => [q.form ?? '', bare(q.text)].join(' ').replace(/\b(Ben|Tom|Sam|Max|Emma|Jack|Grace|Ruby)\b/g, 'N').replace(/\d[\d ]*/g, '#');
module.exports = { SOURCES, wrongIn, oddChoices, wrongWords, onlySums, bare };

if (require.main === module) {
  const n = Number(process.argv[2]) || 1000, show = process.argv.includes('--show'), only = process.argv.find(a => a.startsWith('--only='))?.slice(7), found = new Map();
  for (const { name, make } of SOURCES) {
    if (only && !name.startsWith(only)) continue;
    const seen = new Set();
    for (let i = 0; i < n; i++) {
      const q = make(repeatable(i * 7919 + 13));
      for (const w of wrongIn(q)) { const key = `${name} | ${w.split(' | ')[0]} ${w.split(' | ')[1].split(':')[0]}`; if (!found.has(key)) found.set(key, `${name} | ${w}`); }
      const form = formOf(q);
      if (show && !seen.has(form) && seen.size < 14) {
        seen.add(form);
        console.log(`\n## ${name} ${q.form ?? ''}\n${bare(q.text)}  [${drawn(q.picture).slice(0, 8).join(' ')}]\n  ${q.choices ? q.choices.map((c, i) => `${i === q.answer ? '*' : ''}${c.text ?? '<pic>'}${c.why ? ` (${c.why})` : ''}`).join(' / ') : `= ${q.answer} ${q.unit ?? ''} ${(q.traps ?? []).map(t => `${t[0]}: ${t[1]}`).join(' / ')}`}\n  > ${(q.steps ?? [q.hint]).map(bare).join(' > ')}`);
      }
    }
  }
  console.log(`${found.size} things to look at`); for (const w of found.values()) console.log('-', w.slice(0, 260));
}
