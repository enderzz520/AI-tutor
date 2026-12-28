// After the first wrong answer to a maths question: a hint, and one more try. After the second one: the answer and the steps.
// A question that waits for its second try has trying: true. Its ok is false already, so the records only know the first try.
if (typeof module !== 'undefined') Object.assign(globalThis, { PICTURES: require('./pictures.js'), MATHS_WHY: require('./maths-why.js'), MATHS_3: require('./maths-3.js'), MATHS_WAYS: require('./maths-ways.js'), MATHS_FORMS: require('./maths-forms.js') });
const MATHS_TRY = (() => {
  const KINDS = new Set(['math', 'think', 'made']); // challenge questions have their own hints
  // With two choices the second try would only be the other one
  const canTry = q => KINDS.has(q.kind) && !q.example && !(q.choices?.length < 3);
  const isDone = q => q.ok !== undefined && !q.trying;

  const why = (q, given) => q.form ? MATHS_FORMS.why(q, given) : q.kind === 'made' ? MATHS_3.why(q, given) : MATHS_WHY.slip(q, given);
  // A hint must not say the answer, unless the question says it too
  const rightOf = q => q.dial !== undefined ? PICTURES.TOOLS.digital(q.answer) : q.choices ? q.choices[q.answer].text ?? `picture ${PICTURES.letter(q.answer)}` : q.answer;
  const tells = (text, q) => !q.form && MATHS_WAYS.says(text, rightOf(q)) && !MATHS_WAYS.says(q.text, rightOf(q));
  const SUMS = { '+': 'Add the tens first. Then add the ones.', '−': 'Take away the tens first. Then take away the ones.', '×': 'Think of equal groups. Count them up one by one.', '÷': 'Think of a times sum that you know.' };
  const OTHERS = [[/^half of/, 'Share it into 2 equal groups. How many are in one group?'], [/^double/, 'Double means two of the same number. Add it to itself.'], [/^one third of/, 'Share it into 3 equal groups. How many are in one group?'],
    [/^one quarter of/, 'Share it into 4 equal groups. How many are in one group?'], [/^\d+ = .*\?/, 'One part is missing. Is it the hundreds, the tens or the ones?']];
  function hint(q) {
    const steps = q.steps ?? [], sign = q.kind === 'math' && q.text.match(/^\d+ ([+−×÷]) \d+ = \?$/)?.[1];
    return [why(q, q.given), sign && SUMS[sign], q.kind === 'math' && OTHERS.find(([re]) => re.test(q.text))?.[1], steps.length > 1 && steps[0]].find(t => t && !tells(t, q))
      ?? (q.kind === 'think' ? 'Read the story again, one sentence at a time.' : 'Read the question again. What does it ask for?');
  }
  // One sentence after a right choice: why it is right, not only which one it is
  const because = q => q.steps.findLast(s => !/^(The answer is|The right |So |Check)/.test(s)) ?? q.steps.at(-1);

  // The hardest level does not start with a drawing of the story. The Hint button brings it. The answer still counts, but not towards a new level (recordMade in core.js).
  const HELPER = /aria-label="(Bars that show the story|A rectangle cut into parts)/;
  const tucked = q => q.kind === 'made' && q.level === 3 && !q.example && !q.choices && !q.form && HELPER.test(q.picture ?? '');

  return { canTry, isDone, hint, because, tells, tucked };
})();

if (typeof module !== 'undefined') module.exports = MATHS_TRY;
