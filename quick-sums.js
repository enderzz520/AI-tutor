// Ten quick sums, on most days: what makes ten, and what the child knows already. No clock on the screen, no hurry. At the end the two that took longest come once more.
// The one number that is kept is how many were right straight away. It is compared with the last time, and only said when it is not less.
//
// FOR THE PAGE THAT PLANS THE DAY (Today):
//   const q = QUICK_SUMS.item(state, rng);   one question for session.items; it works there like any other.
//   QUICK_SUMS.forToday(state, today, rng)   the same, and null when it was done today already.
//   It takes QUICK_SUMS.SECONDS; estimate() in core.js knows it. It changes no other record (extra). Behind the door Picture maths it comes first (startSession).
// The record is state.quick: { date, knew, hard: [[skill, sum]] }. Older records do not have it.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./questions.js'));
const QUICK_SUMS = (() => {
  const SECONDS = 100, OF = 10, FAST = 8000; // straight away: right at once within 8 seconds, with the typing
  const FROM = ['tens', 'within10', 'add20', 'sub20', 'twos', 'times5and10', 'times3and4', 'times6to9'], SUM = /^(\d{1,2}) ([+−×]) (?:(\d{1,2}) = \?|\? = 10)$/;
  const known = (state, id) => state.math[id]?.stage >= 2; // right on two days, or found at the start
  const answer = text => { const [, a, sign, b] = text.match(SUM); return b === undefined ? 10 - a : sign === '+' ? +a + +b : sign === '−' ? a - b : a * b; };

  const makeTen = rng => ({ text: `${PICTURES.TOOLS.int(rng, 1, 9)} + ? = 10` });

  function item(state, rng = Math.random) {
    const more = FROM.slice(2).filter(id => known(state, id)), ids = ['tens', ...(more.length ? more : ['within10'])], // sums below 10 only while nothing harder is known
      sums = (state.quick?.hard ?? []).filter(([id]) => ids.includes(id)); // the two of last time are in it again
    for (let i = 0; sums.length < OF && i < 200; i++) {
      const id = ids.at(-1 - i % ids.length), { text } = id === 'tens' ? makeTen(rng) : SKILLS.find(s => s.id === id).make(rng); // what was learned last comes first
      if (SUM.test(text) && !sums.some(s => s[1] === text)) sums.push([id, text]);
    }
    return { kind: 'quick', id: 'quick', extra: true, sums: sums.map(s => [rng(), s]).sort((a, b) => a[0] - b[0]).map(x => x[1]), got: [] };
  }
  const forToday = (state, today, rng) => state.quick?.date === today ? null : item(state, rng);

  // q.got: [right, milliseconds] of each sum. q.twice: the places of the two that come again, q.n: how many of these are done
  const slowest = ({ got }) => got.map(([ok, ms], i) => ({ i, by: ok ? ms : 1e9 })).sort((a, b) => b.by - a.by).slice(0, 2).map(x => x.i);
  const now = q => q.got.length < OF ? q.sums[q.got.length][1] : q.n < 2 ? q.sums[q.twice[q.n]][1] : null;
  // One answer. A wrong one stays on the screen with the right sum until Next (q.wrong)
  function give(q, n, ms) {
    const ok = n === answer(now(q));
    q.wrong = ok ? null : now(q);
    if (q.got.length < OF) { q.got.push([ok, Math.min(Math.round(ms), 60000)]); if (q.got.length === OF) Object.assign(q, { twice: slowest(q), n: 0, pair: true }); } else q.n++;
  }
  const over = q => q.n === 2 && !q.wrong;
  function finish(state, q, today) {
    const knew = q.got.filter(([ok, ms]) => ok && ms < FAST).length, last = state.quick?.knew;
    q.ok = true;
    q.says = knew < 3 ? 'You did all ten, and two of them twice.' : `You knew ${knew} of the ${OF} straight away.${last === undefined || last > knew ? '' : last === knew ? ' Last time it was the same.' : ` That is ${knew - last} more than last time.`}`;
    state.quick = { date: today, knew, hard: q.twice.map(i => q.sums[i]) };
  }
  // From a backup: what is not right is left out
  function clean(r) {
    if (!r || typeof r !== 'object' || !/^\d{4}-\d\d-\d\d$/.test(r.date) || Number.isNaN(Date.parse(r.date)) || !Number.isInteger(r.knew) || r.knew < 0 || r.knew > OF) return {};
    const hard = (Array.isArray(r.hard) ? r.hard : []).filter(h => Array.isArray(h) && FROM.includes(h[0]) && typeof h[1] === 'string' && SUM.test(h[1])).slice(0, 2);
    return { quick: { date: r.date, knew: r.knew, hard: hard.map(([id, text]) => [id, text]) } };
  }

  // ---------- The page (app.js draws it and gives the keys) ----------
  let shown = { sum: null, at: 0 };
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { shown.at = Date.now(); }); // away is not thinking
  // What a page without a question says. A sum is not read out
  const says = q => q.ok ? q.says : !q.ready ? 'Ten quick sums. Take the time you need.' : q.wrong ? 'This is how it goes.' : q.pair ? q.twice.every(i => q.got[i][0]) ? 'You thought longest about these two. Do them once more.' : 'Do these two once more.' : '';
  function view(q) {
    const full = text => `<p class="sum">${text.replace('?', answer(text))}</p>`, page = (left, act) => work(left, `<p class="big" role="status">${says(q)}</p>${act}`, 'quick'), go = says => `<button class="go" data-do="quickGo">${says}</button>`;
    if (q.ok) return page(q.twice.map(i => full(q.sums[i][1])).join(''), '<button class="go" data-do="next">Next</button>');
    if (!q.ready) return page(`<p class="sum">${OF} sums</p>`, go('Start'));
    if (q.wrong) return page(full(q.wrong), go('Next'));
    if (q.pair) return page(q.twice.map(i => `<p class="sum">${q.sums[i][1]}</p>`).join(''), go('Go'));
    const key = `${q.got.length} ${q.n}`; if (shown.sum !== key) shown = { sum: key, at: Date.now() };
    return work(`<p class="part">${q.n === undefined ? `${q.got.length + 1} of ${OF}` : 'Once more'}</p><p class="sum">${now(q).replace('?', `<span class="slot blank"${typed ? '' : ' aria-label="Your answer"'}>${typed}</span>`)}</p>`, keypad(), 'quick');
  }
  const actions = {
    quickGo() { const q = current(); if (!q.ready) q.ready = true; else if (q.wrong) { q.wrong = null; if (over(q)) finish(state, q, today()); } else q.pair = false; shown.sum = null; },
    check(q) { const sum = now(q); give(q, Number(typed), Date.now() - shown.at); if (q.wrong) BACKUP.noteOwn('quick', { ask: sum, said: typed, right: String(answer(sum)) }); typed = ''; if (over(q)) finish(state, q, today()); },
  };
  return { SECONDS, item, forToday, answer, now, give, over, finish, clean, says, view, actions };
})();
if (typeof module !== 'undefined') module.exports = QUICK_SUMS;
