// Confirms that after a first wrong answer every kind of reading question sends the child back to the text, and that every question has the sentence that proves it.
// Run it: node tools/reading-back-check.js
const R = require('../reading.js');
const seeded = a => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

const BACK = /(Go back|Look at|Look back|Look for|Look down|Look under|Read\b|Find\b|Start at)/i;
const rows = {}, bad = [];

for (const t of [...R.TEXTS, ...R.SHORT, ...R.EXAM]) {
  const first = R.ask(t, seeded(7)), all = R.sentences(t);
  for (const q of [first, ...first.then]) {
    const row = rows[q.kind] ??= { questions: 0, back: 0, evidence: 0 };
    row.questions++;
    if (q.evidence.length && q.evidence.every(n => all[n])) row.evidence++;
    else bad.push(`${t.id} ${q.kind}: no sentence proves it`);
    const wrong = q.choices ? q.choices.map((_, i) => i).filter(i => i !== q.answer) : q.order ? [[...q.answer].reverse()] : [0];
    for (const w of wrong) {
      const says = R.nudge(q, w);
      if (BACK.test(says)) row.back++;
      else bad.push(`${t.id} ${q.kind}: ${says}`);
    }
  }
}

for (const [kind, r] of Object.entries(rows).sort()) console.log(`${kind.padEnd(8)} ${r.questions} questions, ${r.evidence} with the sentence, ${r.back} first hints that send the child back`);
if (bad.length) { console.error('\nFAILED:\n' + bad.join('\n')); process.exit(1); }
console.log('\nOK: every kind of question points back to the text.');
