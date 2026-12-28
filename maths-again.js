// The same maths question with new numbers, for the page that explains a mistake. app.js puts it right after the question.
// It is the same in kind, level and way of answering, and as close in words as the maker can give.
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
  return { KINDS, next, alike, words };
})();

if (typeof module !== 'undefined') module.exports = MATHS_AGAIN;
