// The same maths question with new numbers, for the page that explains a mistake. app.js puts it right after the question.
// It is the same in kind, level and way of answering, and as close in words as the maker can give.
// When that one goes wrong too: other(), the same idea asked in another way.
const MATHS_AGAIN = (() => {
  const KINDS = new Set(['math', 'think', 'made', 'challenge']);
  // The words without what may change: names and numbers
  const words = q => `${q.form ?? ''} ${q.choices ? 'choose' : 'write'} ${q.text} ${(q.steps ?? [q.hint ?? '']).join(' ')}`.replace(/<[^>]*>|\*/g, '').replace(new RegExp(`\\b(${PICTURES.TOOLS.NAMES.join('|')})\\b`, 'g'), 'N').replace(/\d[\d ]*/g, '# ').toLowerCase().match(/[a-z]+|[^\sa-z]/g) ?? [];
  // How much two lists of words have in common, from 0 to 1
  function alike(a, b) {
    const left = [...b];
    let same = 0;
    for (const w of a) { const i = left.indexOf(w); if (i >= 0) { same++; left.splice(i, 1); } }
    return 2 * same / (a.length + b.length);
  }
  const shown = q => JSON.stringify([q.text, q.picture ?? '', q.sentence ?? '', (q.choices ?? []).map(c => c.text ?? c.pic).sort()]);
  const make = (item, rng) => item.kind === 'math' ? SKILLS.find(k => k.id === item.id).make(rng)
    : item.kind === 'think' ? THINK.find(k => k.id === item.id).make(rng)
    : item.set ? MATHS_SITTING.another(item, rng)
    : item.kind === 'made' ? makeQuestion(item.id, item.level, rng, false)
    : CHALLENGE.KINDS.find(k => k.id === item.id).make(rng);
  // items: every question of this sitting, so that none comes twice
  function next(item, items, rng = Math.random) {
    const old = new Set(items.map(shown)), like = words(item);
    let best = null, most = -1;
    for (let i = 0; i < 80 && most < 1; i++) {
      const q = make(item, rng);
      if (!q || old.has(shown(q)) || item.kind === 'made' && q.level !== item.level) continue;
      const n = alike(like, words(q)) - ((q.form ?? '') === (item.form ?? '') ? 0 : 1) - (!q.choices === !item.choices ? 0 : .5);
      if (n > most) { most = n; best = q; }
    }
    if (!best) return null;
    const { then, ...q } = best;
    return { ...q, kind: item.kind, id: item.id, again: true };
  }
  // ---------- Another way ----------
  // A sum with another number missing. The answer is worked out from the other side.
  const TURNED = {
    '+': (a, b, c) => [`${a} + ? = ${c}`, b, [`How many more is it from ${a} to ${c}?`, `${c} − ${a} = ${b}, so the missing number is ${b}.`]],
    '−': (a, b, c) => [`${a} − ? = ${c}`, b, [`How far is it from ${c} up to ${a}?`, `${a} − ${c} = ${b}, so the missing number is ${b}.`]],
    '×': (a, b, c) => [`${a} × ? = ${c}`, b, [a > 12 ? `How many ${a}s make ${c}? Try a number, then check.` : `Count in ${a}s until you get to ${c}.`, `${a} × ${b} = ${c}, so the missing number is ${b}.`]],
    '÷': (a, b, c) => [`? ÷ ${b} = ${c}`, a, [`Turn it around. What are ${c} groups of ${b}?`, `${c} × ${b} = ${a}, so the missing number is ${a}.`]],
  };
  // Stories with the same idea
  const STORIES = [['gainLose', 'busStop', 'beforeGift', 'ageLater'], ['moreThan', 'chain', 'comparePay'], ['groupsPlus', 'eggsUsed', 'emptyChairs', 'repack'], ['shareRest', 'halfThen', 'basket'], ['change', 'moneyBefore', 'comparePay'], ['time', 'cuts'], ['pattern', 'growTotal', 'busesCome'],
    ['enoughSeats', 'packsSpare', 'saveUp'], ['backwards', 'halfBack', 'beforeGift'], ['timesAsMany', 'recipe'], ['sumAndGap', 'giveSame'], ['readBook', 'threeDays', 'restOfThree'], ['lineBetween', 'lineBoth', 'cuts'], ['snail', 'busStop'], ['fencePieces', 'repack'], ['legs', 'sumAndGap']];
  function other(item, items, rng = Math.random) {
    const old = new Set(items.map(shown)), like = words({ text: item.text }), more = { again: true, other: 'numbers' }, turned = { again: true, other: 'way' }; // way: really asked in another way
    if (item.kind === 'math') {
      const q = next(item, items, rng), m = q?.text.match(/^(\d+) ([+−×÷]) (\d+) = \?$/);
      if (!m) return q && { ...q, ...more };
      const [text, answer, steps] = TURNED[m[2]](Number(m[1]), Number(m[3]), q.answer);
      return { ...q, text, answer, steps, ...turned };
    }
    if (item.kind === 'think') {
      const near = STORIES.filter(l => l.includes(item.id)).flat().filter(id => id !== item.id), q = near.length && next({ ...item, id: near[Math.floor(rng() * near.length)] }, items, rng);
      return (q || null) && { ...q, ...turned };
    }
    if (item.kind !== 'made' || item.set) return next(item, items, rng);
    let best = null, least = Infinity;
    // Some points have only one way at a level. Then the easier level has another one, or the harder one
    for (const level of [item.level, item.level - 1, item.level + 1]) for (let i = 0; i < 25 && level > 0 && level < 4 && !(best && i === 0 && !MATHS_SITTING.sameTemplate(best, item)); i++) {
      const q = make({ ...item, level }, rng);
      if (q && q.level !== level) break;
      if (!q || old.has(shown(q))) continue;
      const n = alike(like, words({ text: q.text })) + (q.choices || q.form ? .2 : 0); // better one that asks for a number
      if (n < least) { least = n; best = q; }
    }
    return best && { ...best, kind: 'made', id: item.id, ...(MATHS_SITTING.sameTemplate(best, item) ? more : turned) };
  }
  return { KINDS, next, other, alike, words, STORIES };
})();

if (typeof module !== 'undefined') module.exports = MATHS_AGAIN;
