// "Look what you can do now": once a week, at the end of Today, a question that was hard last week next to one like it that was right this week. Then one more, now.
// Nothing is made up. The hard one is from the drawer of backup.js, the right one is kept here while it is needed. No such pair: nothing is shown.
// Kept under ai-tutor-week: { shown: the Monday of the week when it was last shown, right: { [topic]: { date, ask, right, pic, like } } }. like: the question itself, to make another one.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./core.js'), { REPORT: require('./report.js'), MATHS_AGAIN: require('./maths-again.js') });

const WEEK = (() => {
  const KINDS = new Set(['math', 'think', 'made', 'language']), ALIKE = .8, ROOM = 30000; // how much two questions must have in common, and the longest question that is kept
  const monday = day => addDays(day, -((new Date(`${day}T12:00`).getDay() + 6) % 7));
  // "Which …?" without the choices or a drawing says nothing: long choices are not in the drawer
  const forChild = m => !m.drawn && (m.among || m.pic || !/\bWhich\b/.test(m.ask)) && ![m.ask, m.right, m.among ?? ''].some(s => /[\u3000-\u30ff\u3400-\u9fff\uff00-\uffef|]/.test(s)); // the drawer is for grown-ups: some lines are in Chinese, tables are lines with |
  // The question of last week. Wrong again this week: nothing to show
  function hard(missed, topic, day) {
    const from = monday(day), list = topic === 'challenge' ? [] : missed[topic] ?? [];
    return list.some(m => m.date >= from) ? null : list.find(m => m.date >= addDays(from, -7) && forChild(m)) ?? null;
  }
  const near = (a, b) => MATHS_AGAIN.alike(MATHS_AGAIN.words({ text: a.ask }), MATHS_AGAIN.words({ text: b.ask }));
  // Really the same kind: the same sign in a sum, and the same thing to do in a language question ("Which word fits in the gap?")
  const signs = m => (m.ask.match(/[+−×÷]/g) ?? []).join(''), job = m => m.ask.match(/(?:Which|What|Who|Tap|Write|Type|Put)[^?.]*[?.]/)?.[0].replace('Which one', 'Which word');
  const same = (was, now) => near(was, now) >= ALIKE && signs(was) === signs(now) || now.like.kind === 'language' && !!job(was) && job(was) === job(now);
  // A right answer, on the first try and without a mistake just before it. Gives the new list, or null when there is nothing to keep
  function note(right, missed, item, day) {
    const topic = KINDS.has(item.kind) && !item.again && !item.example && !item.form && !item.fix ? topicOf(item) : null, was = topic && hard(missed, topic, day);
    if (!was || JSON.stringify(item).length > ROOM) return null;
    const { ask, among, right: answer, pic } = REPORT.miss({ ...item, given: item.answer }, day), one = { date: day, ask, among, right: answer, pic, like: item }, old = right[topic];
    if (!forChild(one) || item.picture && !pic || !same(was, one) || old?.date >= monday(day) && near(was, old) >= near(was, one)) return null;
    return { ...right, [topic]: one };
  }
  function another(like, said) {
    const q = like.kind === 'language' ? makeLanguage(like.id, like.level, Math.random, new Set([...said, ...like.keys ?? []])) : MATHS_AGAIN.next(like, [like]);
    return q && !q.fix && { ...q, kind: like.kind, id: like.id, again: true };
  }
  // The question for the end of Today, with the two that belong to it. null: no pair this week
  function find({ shown, right }, missed, said, day) {
    if (shown === monday(day)) return null;
    const pairs = Object.entries(right).map(([topic, now]) => ({ was: hard(missed, topic, day), now })).filter(({ was, now }) => was && now.date >= monday(day) && same(was, now)).sort((a, b) => near(b.was, b.now) - near(a.was, a.now));
    for (const { was, now } of pairs) {
      const q = another(now.like, said);
      if (q && !(now.pic && !was.pic)) return { ...q, week: { was: { ask: was.ask, among: was.among, pic: was.pic }, now: { ask: now.ask, right: now.right, pic: now.pic } } }; // the drawing of the hard one was too large to keep
    }
    return null;
  }

  // ---------- In the page ----------
  // No room, or something odd in it: the practice goes on without it
  const read = () => { try { const x = JSON.parse(localStorage.getItem(KEY + '-week')); return { shown: x.shown, right: x.right ?? {} }; } catch { return { shown: '', right: {} }; } };
  const write = x => { try { localStorage.setItem(KEY + '-week', JSON.stringify(x)); return true; } catch { return false; } };
  function noteRight(item) {
    try { const all = read(), right = note(all.right, BACKUP.questions(), item, today()); if (right) write({ ...all, right }); } catch {}
  }
  // Today is over: one more question for it, once a week. session: the Today that just ended. True when there is one
  function bring(session) {
    try {
      if (session.door !== 'today' || !state.log[session.at].day) return false;
      const all = read(), q = find(all, BACKUP.questions(), state.said, today());
      if (!q || !write({ shown: monday(today()), right: {} })) return false;
      session.items.splice(session.pos, Infinity, q);
      return true;
    } catch { return false; }
  }
  const lines = m => `<p class="q">${keepSums(safe(m.ask))}</p>${m.among ? `<p class="among">${safe(m.among)}</p>` : ''}${m.pic ? `<div class="drawing">${m.pic}</div>` : ''}`;
  const view = ({ week: { was, now } }) => work(`<div class="then-now"><section><h2>Last week, this was hard.</h2>${lines(was)}</section><section class="now"><h2>This week, you got this one!</h2>${lines(now)}<p class="answer">✓ ${safe(now.right)}</p></section></div>`,
    '<h1>Look what you can do now!</h1><p class="big">Can you do one more?</p><button class="go" data-do="weekGo">Yes, one more</button><button data-do="next">No, thanks</button>', 'weekly');
  return { monday, hard, note, find, near, noteRight, bring, view };
})();

if (typeof module !== 'undefined') module.exports = WEEK;
