// What the lessons in lesson-maths.js and lesson-maths-2.js share. They are lessons made of steps (lesson-steps.js), and they are only lists of data.
// write: a number to write. slips: [[a wrong number, the line for it]…], other: the line for every other wrong number.
// choose: big buttons to tap. options: [[letter, what is on it]…].
// Both also take: look(help, done) the picture on the table (help: after two mistakes, or when it is over; alone also says slip: after the first one), help and told: the line after the second and after the third mistake.
if (typeof module !== 'undefined') Object.assign(globalThis, { PICTURES: globalThis.PICTURES ?? require('./pictures.js') }, require('./lesson-common.js'), require('./lesson-steps.js'));

const KIT = (() => {
  const P = PICTURES.TOOLS;
  const pick = (rng, list) => list[Math.floor(rng() * list.length)], int = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));
  // A question that fits. make gives null when the numbers do not
  const until = make => { for (let i = 0; i < 2000; i++) { const q = make(); if (q) return q; } throw new Error('no question'); };
  const only = (slips, want) => slips.filter(([v], i) => v !== want && Number.isInteger(v) && v >= 0 && slips.findIndex(s => s[0] === v) === i);
  const write = (say, want, slips, other, more) => { const list = only(slips, want); return { say, want, slips: list, other, wrong: n => list.find(([v]) => v === n)?.[1] ?? other, ...more }; };
  // Three small things stand side by side, wide drawings (wide: true) one under the other
  const rows = (options, wide) => wide ? 'kit-one' : options.length === 3 && options.every(([, x]) => /<svg/.test(x) || String(x).replace(/&\w+;/, '=').length < 5) ? 'kit-three' : '';
  const choose = (say, options, right, slips, other, more) => ({
    say, hand: true, options, right_is: right, slips, other,
    ok: work => work.pick === right, solve: work => { work.pick = right; }, empty: work => !work.pick, after: work => { work.pick = null; },
    tap: (work, { take }) => { work.pick = take; }, wrong: work => slips.find(([v]) => v === work.pick)?.[1] ?? other,
    note: () => 'Tap one. Then check.',
    tray: work => `<div class="kit-choices ${rows(options, more?.wide)}">${options.map(([v, html]) => `<button data-take="${v}" aria-pressed="${work.pick === v}">${html}</button>`).join('')}</div>`, ...more,
  });
  // Two steps for the hands (lesson-steps.js). more is as above
  const place = (say, what, slip, other, more) => placeStep({ say, slip, other, ...what, ...more });
  const paint = (say, what, wrong, more) => paintStep({ say, wrong, ...what, ...more });
  // A question done alone: always a number to write. text: what the child reads. explain: how it is done
  const alone = (say, text, want, slips, other, more) => ({ ...write(say, want, slips, other, more), text, picture: l => more.look ? more.look(l.misses === 2 || l.done, l.done, l.misses > 0) : '' });
  const draw = (p, name) => `<div class="kit-pic">${P.svg(p, name)}</div>`;
  const eq = text => `<span class="eq">${text}</span>`;
  // A lesson that was left half way is kept as plain JSON, and the steps of a question are not. So a question only keeps its numbers and the seed of the whole lesson,
  // and the steps are found again from that seed. When the lesson was changed since, the numbers are others: then it starts again (lessons.js).
  const seeded = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const again = questions => {
    let last = {};
    const plain = (p, seed, i) => JSON.parse(JSON.stringify({ ...p, seed, i })), open = seed => last.seed === seed ? last : last = { seed, ...questions(seeded(seed)) };
    const full = (p, part) => { const q = open(p.seed)[part][p.i]; if (JSON.stringify(plain(q, p.seed, p.i)) !== JSON.stringify(p)) throw new Error('another question'); return q; };
    return {
      make: rng => { const seed = int(rng, 1, 1e9), { together, alone } = open(seed); return { together: together.map((p, i) => plain(p, seed, i)), alone: alone.map((p, i) => plain(p, seed, i)) }; },
      steps: p => { const q = full(p, 'together'); return q.steps(q); }, alone: p => full(p, 'alone').step(),
    };
  };
  // key: the start of every line. lines: without it. The three lines that all lessons have are right, end and end-soon
  function lesson({ id, lines, watch, questions, helps, card, parent, ...more }) {
    const all = Object.fromEntries(Object.entries({ right: 'Yes, that is right.', ...lines }).map(([k, v]) => [`${id}-${k}`, v]));
    return registerSteps({
      id, key: id, minutes: 7, frames: watch.length, lines: all, helps, ...more,
      picture: `<svg viewBox="0 0 160 110" aria-hidden="true"><path d="M8 10Q80 2 152 9Q157 55 151 101Q80 108 9 102Q3 55 8 10Z" fill="${card[0]}"/>${card[1]}</svg>`,
      ...again(questions), begin: () => ({ pick: null, on: {}, held: null, r: 0, c: 0 }),
      captions: watch.map(w => w[1]), watch: frame => watch[frame][0](),
      stage: (l, step) => { const p = questionOf(l); return `<p class="share-title small">${p.title}</p>${step.look?.(l.misses === 2 || l.done, l.done) ?? ''}${step.table?.(l.work, l.done) ?? ''}${step.options && l.done ? `<p class="row now teach-eq kit-picked">${step.options.find(([v]) => v === step.right_is)[1]}</p>` : ''}`; },
      parent: () => `<li><b>今天学了：</b>${parent[0]}</li>\n    <li><b>问孩子：</b>「${parent[1]}」</li>\n    <li><b>听到这个意思就是懂了：</b>${parent[2]}用中文、英文说都行。</li>`,
    });
  }
  const text = (x, y, t, size = 22, more = '') => `<text x="${x}" y="${y}" font-family="Edu SA Beginner" font-size="${size}" font-weight="700" text-anchor="middle" fill="#1d2f3f" ${more}>${t}</text>`;
  return { P, pick, int, until, write, choose, place, paint, alone, draw, eq, lesson, text };
})();
if (typeof module !== 'undefined') module.exports = KIT;
