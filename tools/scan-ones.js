// Finds every question and explanation that says "1" with a plural word after it: 1 tens, 1 ones, 1 eggs.
// node tools/scan-ones.js [how many of each kind to make, default 300]
Object.assign(globalThis, require('../topics.js'));
const { SOURCES, bare } = require('./read-maths.js');
const { repeatable } = require('../core.js');
// Words that end in s and are not a plural after 1
const OK = /^(less|is|was|has|as|plus|times|minus|class|glass|tennis|this|does|needs|makes|gives|comes|equals|goes|stands|says|means|across|gets|weighs|holds|pass|bus|us|its|grass|always)$/;
const ONES = /(?<![\d./$−×+÷=–-] ?)\b1 ([a-z]+(?:s|children|people))\b(?!’)/g;
const parts = html => [...`${bare(html ?? '')}\n${[...(html ?? '').matchAll(/<text[^>]*>([^<]*)<\/text>|aria-label="([^"]*)"/g)].map(m => m[1] ?? m[2]).join('\n')}`.split(/[.\n]/g)];
function ones(q) {
  const out = [], add = (where, text) => { for (const p of parts(text)) for (const m of p.matchAll(ONES)) if (!OK.test(m[1])) out.push(`1 ${m[1]} | ${where}: ${p.trim()}`); };
  add('text', q.text);
  for (const s of q.steps ?? [q.hint]) add('step', s);
  for (const c of q.choices ?? []) { if (c.text) add('choice', c.text); if (c.why) add('why', c.why); }
  for (const [, why] of q.traps ?? []) add('trap', why);
  add('explain', [q.picture, q.explain, ...(q.choices ?? []).map(c => c.pic)].join('\n'));
  for (const c of q.cards ?? []) if (c.why) add('card', c.why);
  for (const s of q.slots ?? []) if (s.why) add('slot', s.why);
  for (const w of q.whys ?? []) add('reason', w);
  return out;
}

const n = Number(process.argv[2]) || 300, found = new Map();
for (const { name, make } of SOURCES) {
  const rng = repeatable(name.split('').reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 0x5bd1e995), 11));
  for (let i = 0; i < n; i++) {
    let q; try { q = make(rng); } catch (e) { continue; }
    if (!q) continue;
    for (const line of ones(q)) if (!found.has(line)) found.set(line, name);
  }
}
const list = [...found.keys()].sort();
for (const line of list) console.log(`${line}  [${found.get(line)}]`);
console.log(list.length ? `${list.length} to fix` : 'none found');
process.exitCode = list.length ? 1 : 0;
