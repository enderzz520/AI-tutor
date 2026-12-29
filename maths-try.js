// After the first wrong answer to a maths question: a hint, and one more try. After the second one: the answer and the steps.
// A question that waits for its second try has trying: true. Its ok is false already, so the records only know the first try. Only a challenge question has no ok yet: right the second time counts as right with help.
if (typeof module !== 'undefined') Object.assign(globalThis, { PICTURES: require('./pictures.js'), MATHS_WHY: require('./maths-why.js'), MATHS_3: require('./maths-3.js'), MATHS_WAYS: require('./maths-ways.js'), MATHS_FORMS: require('./maths-forms.js') });
const MATHS_TRY = (() => {
  const KINDS = new Set(['math', 'think', 'made', 'challenge']);
  // With two choices the second try would only be the other one
  const canTry = q => KINDS.has(q.kind) && !q.example && !(q.choices?.length < 3);
  const isDone = q => q.ok !== undefined && !q.trying;

  const why = (q, given) => q.form ? MATHS_FORMS.why(q, given) : q.kind === 'made' ? MATHS_3.why(q, given) : MATHS_WHY.slip(q, given);
  // A hint must not say the answer, unless the question says it too
  const rightOf = q => q.dial !== undefined ? PICTURES.TOOLS.digital(q.answer) : q.choices ? q.choices[q.answer].text ?? `picture ${PICTURES.letter(q.answer)}` : q.answer;
  const tells = (text, q) => !q.form && MATHS_WAYS.says(text, rightOf(q)) && !MATHS_WAYS.says(q.text, rightOf(q));
  const PLACES = (n, add) => [...(n > 99 ? ['hundreds'] : []), 'tens', 'ones'].map((p, i) => `${i ? 'Then ' : ''}${i ? add.toLowerCase() : add} the ${p}${i ? '' : ' first'}.`).join(' ');
  const SUMS = {
    '+': (a, b) => Math.min(a, b) < 10 ? `Start at ${Math.max(a, b)}. Count on ${Math.min(a, b)}.` : PLACES(Math.max(a, b), 'Add'),
    '−': (a, b) => b < 10 ? `Start at ${a}. Count back ${b}.` : PLACES(a, 'Take away'),
    '×': (a, b) => {
      const parts = [...String(a)].map((d, i, all) => d * 10 ** (all.length - 1 - i)).filter(Boolean);
      if (a > 10 && a !== 100) return parts.length > 1 ? `Break ${a} into ${parts.join(', ').replace(/, (\d+)$/, ' and $1')}. Find ${b} times each part. Then add.` : `${a} is ${a / 10} tens. What is ${b} times ${a / 10} tens?`;
      const [n, s] = [2, 5, 10, 100].includes(a) && ![2, 5, 10].includes(b) ? [b, a] : [a, b];
      return `Think of ${n} groups of ${s}. Count in ${s}s.`;
    },
    '÷': (a, b) => `${b} times what makes ${a}?`,
  };
  const OTHERS = [[/^half of/, 'Share it into 2 equal groups. How many are in one group?'], [/^double/, 'Double means two of the same number. Add it to itself.'], [/^one third of/, 'Share it into 3 equal groups. How many are in one group?'],
    [/^one quarter of/, 'Share it into 4 equal groups. How many are in one group?'], [/^\d+ = .*\?/, 'One part is missing. Is it the hundreds, the tens or the ones?']];
  // Questions whose first step would say too much
  const ASKED = [[/^I have \d (tens|hundreds)\. My/, () => 'Find the missing digit first. Then put every digit in its place.'],
    [/^(\d+), .*The numbers should go (up|down) by (\d+) each time/, ([, from, way, by]) => `Start at ${from}. Go ${way} ${by} each time. Stop when a number does not match.`],
    [/^(\d+) × \? = (\d+)0\. What number is missing/, ([, a, tens]) => `${tens}0 is ${tens} tens. ${a} times how many tens makes ${tens} tens? Write those tens as a number.`],
    [/^\d+ boxes have the same number of crayons/, () => 'Put 10 in each box first. Then share the crayons that are left.'],
    [/^Take away (\d) tens from these blocks/, ([, k]) => `Look at the sticks. Are there ${k}? If not, swap 1 hundred for 10 tens first.`],
    [/^What number is \d+ hundreds, (\d+) tens/, ([, tens]) => tens > 9 && `Work out ${tens} tens first. It is ${tens > 10 ? 'more than ' : ''}100. Then add the other parts.`],
    [/^What number is \d+ tens and (\d+) ones/, ([, ones]) => `10 ones make 1 ten. How many tens can you make from ${ones} ones?`]];
  function asked(q) {
    for (const [re, say] of ASKED) { const m = q.text.replace(/<[^>]*>/g, '').match(re); if (m) return say(m); }
  }
  function hint(q) {
    if (q.kind === 'challenge') return 'Read the hint and try once more.'; // they have hints of their own, and the first one opens (check in app.js)
    const steps = q.steps ?? [], sum = q.kind === 'math' && q.text.match(/^(\d+) ([+−×÷]) (\d+) = \?$/);
    return [why(q, q.given), sum && SUMS[sum[2]](Number(sum[1]), Number(sum[3])), asked(q), q.kind === 'math' && OTHERS.find(([re]) => re.test(q.text))?.[1], steps.length > 1 && steps[0]].find(t => t && !tells(t, q))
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
