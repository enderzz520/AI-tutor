// What a hint in a lesson talks about has to be on the page. node tools/lesson-says.js prints every line that points at something that is not there.
// It draws every question of every lesson made of steps, with every mistake that has its own line, and looks for the thing in the picture.
const { loadLessons, seeded } = require('./pretend-child.js');
loadLessons();
const { LESSONS } = require('../lessons.js');

// [what the line says, how it looks on the page]
const THINGS = [
  [/small numbers? at the top/i, /class="kit-top">.*?<small>|class="kit-top">(?:<td[^>]*>[^<]*<\/td>)*<td[^>]*>\d/],
  [/\b(look at|under|over) the( two)? jumps?\b/i, /<path[^>]*d="M[^"]*[QCA]/],
  [/yellow box/i, /glow|fill="#(fff2a8|ffe|fce|fde|fbd)|class="on|\blit\b/i], [/marked sentence|is marked/i, /class="lit"/], [/\bin the picture|at the picture|under the picture|next to the picture/i, /<svg|class="dot|class="kit-|class="cut|class="fact/],
  [/\barrows?\b/i, /<svg/], [/numbers? (over|next to)/i, /<svg|<b>|class="kit-/], [/\bthe (yellow|blue|green|red) (part|days|dots)/i, /<svg|class="/], [/\bring\b/i, /<svg/],
];
function missing(seeds = 40) {
  const out = new Map();
  for (const lesson of LESSONS) {
    if (!lesson.steps) continue;
    const look = (part, p, step, misses, given, line, stage) => {
      const text = lesson.lines[line] ?? '';
      for (const [says, is] of THINGS) if (says.test(text) && !is.test(stage)) out.set(`${line} (${part}, ${misses})`, `${text}`);
    };
    for (let seed = 1; seed <= seeds; seed++) {
      const { together, alone } = lesson.make(seeded(seed));
      for (const [part, list] of [['together', together], ['alone', alone]]) list.forEach((p, index) => (part === 'alone' ? [lesson.alone(p)] : lesson.steps(p)).forEach((step, at) => {
        const errs = step.hand ? [step.other, ...(step.slips ?? []).map(s => s[1])] : [...(step.slips ?? []).map(s => s[1]), step.other ?? step.wrong(-1, {})];
        const l = { part, index, step: at, together, alone, work: part === 'together' ? lesson.begin(p) : null, done: false, misses: 0 };
        const page = misses => { Object.assign(l, { misses }); return part === 'alone' ? String(step.text) + step.picture(l) : lesson.stage(l, step) + (step.tray?.(l.work) ?? ''); };
        let html;
        try { html = [page(1), page(2)]; } catch { return; } // a lesson that needs the page
        look(part, p, step, 0, null, step.say, page(0));
        for (const e of errs) if (e) look(part, p, step, 1, null, e, html[0]);
        if (typeof step.help === 'string') look(part, p, step, 2, null, step.help, html[1]);
      }));
    }
  }
  return [...out];
}
module.exports = { missing };
if (require.main === module) { const all = missing(); for (const [line, text] of all) console.log(`${line}: ${text}`); console.log(`${all.length} lines point at something that is not on the page`); }
