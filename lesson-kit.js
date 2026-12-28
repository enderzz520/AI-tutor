// What the lessons in lesson-maths.js and lesson-maths-2.js share. They are lessons made of steps (lesson-steps.js), and they are only lists of data.
// write: a number to write. slips: [[a wrong number, the line for it]…], other: the line for every other wrong number.
// choose: big buttons to tap. options: [[letter, what is on it]…].
// Both also take: look(help, done) the picture on the table (help: after two mistakes, or when it is over), help and told: the line after the second and after the third mistake.
if (typeof module !== 'undefined') Object.assign(globalThis, { PICTURES: globalThis.PICTURES ?? require('./pictures.js') }, require('./lesson-common.js'), require('./lesson-steps.js'));

const KIT = (() => {
  const P = PICTURES.TOOLS;
  const pick = (rng, list) => list[Math.floor(rng() * list.length)], int = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));
  // A question that fits. make gives null when the numbers do not
  const until = make => { for (let i = 0; i < 2000; i++) { const q = make(); if (q) return q; } throw new Error('no question'); };
  const only = (slips, want) => slips.filter(([v], i) => v !== want && Number.isInteger(v) && v >= 0 && slips.findIndex(s => s[0] === v) === i);
  const write = (say, want, slips, other, more) => { const list = only(slips, want); return { say, want, slips: list, other, wrong: n => list.find(([v]) => v === n)?.[1] ?? other, ...more }; };
  const choose = (say, options, right, slips, other, more) => ({
    say, hand: true, options, right_is: right, slips, other,
    ok: work => work.pick === right, solve: work => { work.pick = right; }, empty: work => !work.pick, after: work => { work.pick = null; },
    tap: (work, { take }) => { work.pick = take; }, wrong: work => slips.find(([v]) => v === work.pick)?.[1] ?? other,
    note: () => 'Tap one. Then check.',
    tray: work => `<div class="kit-choices">${options.map(([v, html]) => `<button data-take="${v}" aria-pressed="${work.pick === v}">${html}</button>`).join('')}</div>`, ...more,
  });
  // A question done alone: always a number to write. text: what the child reads. explain: how it is done
  const alone = (say, text, want, slips, other, more) => ({ ...write(say, want, slips, other, more), text, picture: l => more.look ? more.look(l.misses === 2 || l.done, l.done) : '' });
  const draw = (p, name) => `<div class="kit-pic">${P.svg(p, name)}</div>`;
  const eq = text => `<span class="eq">${text}</span>`;
  // key: the start of every line. lines: without it. The three lines that all lessons have are right, end and end-soon
  function lesson({ id, lines, watch, questions, helps, card, parent, ...more }) {
    const all = Object.fromEntries(Object.entries({ right: 'Yes, that is right.', ...lines }).map(([k, v]) => [`${id}-${k}`, v]));
    return registerSteps({
      id, key: id, minutes: 7, frames: watch.length, lines: all, helps, ...more,
      picture: `<svg viewBox="0 0 160 110" aria-hidden="true"><path d="M8 10Q80 2 152 9Q157 55 151 101Q80 108 9 102Q3 55 8 10Z" fill="${card[0]}"/>${card[1]}</svg>`,
      make: questions, steps: p => p.steps(p), alone: p => p.step(p), begin: () => ({ pick: null }),
      captions: watch.map(w => w[1]), watch: frame => watch[frame][0](),
      stage: (l, step) => { const p = questionOf(l); return `<p class="share-title small">${p.title}</p>${step.look?.(l.misses === 2 || l.done, l.done) ?? ''}${step.hand && l.done ? `<p class="row now teach-eq kit-picked">${step.options.find(([v]) => v === step.right_is)[1]}</p>` : ''}`; },
      parent: () => `<li><b>今天学了：</b>${parent[0]}</li>\n    <li><b>问孩子：</b>「${parent[1]}」</li>\n    <li><b>听到这个意思就是懂了：</b>${parent[2]}用中文、英文说都行。</li>`,
    });
  }
  const text = (x, y, t, size = 22, more = '') => `<text x="${x}" y="${y}" font-family="Edu SA Beginner" font-size="${size}" font-weight="700" text-anchor="middle" fill="#1d2f3f" ${more}>${t}</text>`;
  return { P, pick, int, until, write, choose, alone, draw, eq, lesson, text };
})();
if (typeof module !== 'undefined') module.exports = KIT;
