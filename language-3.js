// Eight more kinds of English questions, all about words: the same, the opposite, beginnings and endings, two words in one, words with two meanings,
// new words in a story, weak and strong words, and ABC order. For the daily practice (see topics.js) and language.html.
// The sentences are in language-data-3.js. A question looks the same as in language.js. Here a wrong choice always has a slip: what is wrong with it.
if (typeof module !== 'undefined') Object.assign(globalThis, { LANGUAGE: require('./language.js'), LANGUAGE_DATA_3: require('./language-data-3.js') });
const LANGUAGE_3 = (() => {
  const { oneOf, shuffle, choose, cap } = LANGUAGE.tools, D = LANGUAGE_DATA_3;
  const parts = line => line.split(' :: '), list = text => text.split(' | '), bare = s => s.replace('*', '');
  const quote = s => `“${s}”`, asked = s => s.match(/\*(\w+)/)[1];
  // choices: the right one first, then [text, slip]
  const question = (rng, topic, text, sentence, right, wrong, steps, key = bare(sentence).replace('___', right)) =>
    ({ topic, text, picture: '', sentence, ...choose(rng, [{ text: right }, ...wrong.map(([text, slip]) => ({ text, slip }))]), keys: [key], steps });
  // "small/o" → ["small", what the code o says about it]
  const coded = (texts, slips) => texts.map(t => { const [, word, code] = t.match(/^(.+)\/(.+)$/); return [word, slips(code, word)]; });

  // ---------- The same, the opposite ----------
  const SAME = { o: w => `${quote(cap(w))} is the opposite.`, t: w => `${quote(cap(w))} fits in the sentence, but it changes the meaning.` };
  function same(rng, level) {
    const [sentence, choices] = parts(oneOf(rng, D.same[level - 1])), [right, ...wrong] = list(choices), word = asked(sentence);
    return question(rng, null, 'Which means nearly the same as the word with a line under it?', sentence, right, coded(wrong, (c, w) => SAME[c](w)),
      [`${quote(cap(word))} and ${quote(right)} mean nearly the same.`, `Read it with ${quote(right)}. The meaning stays the same.`], bare(sentence));
  }
  const OPPOSITE = { s: (w, word) => `${quote(cap(w))} is close to ${quote(word)}. It is not the opposite.`, t: (w, word) => `${quote(cap(w))} tells us something else. It is not the opposite of ${quote(word)}.` };
  function opposite(rng, level) {
    const [sentence, choices] = parts(oneOf(rng, D.opposite[level - 1])), [right, ...wrong] = list(choices), word = asked(sentence);
    return question(rng, 'mt_oL9s_bufDp', 'Which is the opposite of the word with a line under it?', sentence, right, coded(wrong, (c, w) => OPPOSITE[c](w, word)),
      [`${quote(cap(word))} and ${quote(right)} are opposites.`, `Read it with ${quote(right)}. Now it says the opposite.`], bare(sentence));
  }

  // ---------- Beginnings and endings ----------
  const PART = { 'un-': 'not, or the other way round', 're-': 'again', 'dis-': 'not, or the other way round', 'mis-': 'badly or wrongly', 'pre-': 'before', '-ful': 'full of', '-less': 'without', '-er': 'a person or thing that does it', '-ly': 'in that way' };
  const about = part => `The ${part.endsWith('-') ? 'beginning' : 'ending'} ${quote(part)} means “${PART[part]}”.`;
  function wordParts(rng, level) {
    const [sentence, choices, part, meaning] = parts(oneOf(rng, D.parts[level - 1])), [right, ...wrong] = list(choices), gap = sentence.includes('___'), word = gap ? right : asked(sentence);
    const slip = (code, w) => PART[code] ? gap ? `${quote(cap(w))} does not fit. ${about(code)}` : `That goes with ${quote(code)}, not with ${quote(part)}.`
      : code === 'b' ? gap ? `${quote(cap(w))} does not have the part ${quote(part)}.` : `That leaves out the part ${quote(part)}.` : `Look at the part ${quote(part)} again.`;
    return question(rng, ['un-', '-er'].includes(part) ? 'mt_aw0PldeT_L' : 'mt_HrgDjxcWvf', gap ? 'Which word fits in the gap?' : 'What does the word with a line under it mean?', sentence, right, coded(wrong, slip),
      [about(part), `So ${quote(word)} means “${meaning ?? right}”.`], gap ? undefined : bare(sentence));
  }

  // ---------- Two words in one ----------
  // Words in the tapping sentences that begin with a smaller word
  const ENDS = 'land+ed jump+er live+s follow+ed wood+en step+s open+ed get+s penguin+s teach+er grow+s flower+s'.split(' '), HALVES = 'win+dow rock+et kit+chen mud+dy pup+py hung+ry drop+ped'.split(' ');
  function oneWord(w) {
    const split = [...ENDS, ...HALVES].find(x => x.replace('+', '') === w.toLowerCase()), [a, b] = split?.split('+') ?? [];
    return split ? `${quote(cap(a))} is a word, but ${quote(b)} is ${ENDS.includes(split) ? 'only an ending' : 'not a word'}.` : `${quote(cap(w))} is just one word. You cannot split it into two real words.`;
  }
  function compound(rng, level) {
    const line = oneOf(rng, D.compound[level - 1]), topic = 'mt_70Ys4i1AB1', sum = (a, b) => `${quote(cap(a))} and ${quote(b)} make ${quote(a + b)}.`;
    if (line.includes('*')) { // tap it in the sentence
      const [, a, b] = line.match(/\*(\w+)\+(\w+)/), words = line.replace('+', '').split(' ');
      return { topic, text: 'Tap the word that is made of two smaller words.', picture: '', sentence: bare(words.join(' ')), choices: words.map(w => { const text = w.replace(/^\*|[.,?!]+$/g, ''); return w[0] === '*' ? { text } : { text, slip: oneWord(text) }; }), answer: words.findIndex(w => w[0] === '*'), tap: true, keys: [bare(words.join(' '))], steps: [sum(a, b), 'Both of the smaller words are real words.'] };
    }
    const [sentence, choices] = parts(line), [right, ...wrong] = list(choices);
    if (level === 1) {
      const [a, b] = right.split('+');
      return question(rng, topic, 'Which word fits in the gap?', sentence, a + b, [[b + a, 'The two words are the wrong way round.'], ...wrong.map(w => [w, `${quote(cap(w))} is two words in one too, but it is something else.`])], [sum(a, b), `The word at the end says what it is: ${quote(b)}.`]);
    }
    const first = sentence.match(/(\w+)___/)[1];
    return question(rng, topic, `What goes after ${quote(first)} to make the right word?`, sentence, right, wrong.map(w => [w, `${quote(cap(first + w))} is a real word, but it does not fit here.`]), [sum(first, right), 'Read the whole sentence. It makes sense.']);
  }

  // ---------- One word, two meanings ----------
  function meanings(rng, level) {
    const [head, ...sentences] = oneOf(rng, D.meanings[level - 1]), [word, senses, others] = parts(head), all = list(senses), at = Math.floor(rng() * all.length), [sentence, clue] = parts(sentences[at]);
    return question(rng, 'mt__3hJj0H4HF', `What does ${quote(word)} mean in this sentence?`, sentence, all[at],
      [...all.filter((_, i) => i !== at).map(s => [s, `${quote(cap(word))} can mean that too, but not in this sentence.`]), ...list(others).map(s => [s, `${quote(cap(word))} does not mean that.`])],
      [`The clue is ${quote(clue)}.`, `So here ${quote(word)} means “${all[at]}”.`], bare(sentence));
  }

  // ---------- A new word in a story ----------
  const CONTEXT = { o: () => 'The clue tells us the opposite.', t: () => 'It fits in the sentence, but the clue does not tell us that.' };
  function context(rng, level) {
    const [sentence, choices, clue] = parts(oneOf(rng, D.context[level - 1])), [right, ...wrong] = list(choices), word = asked(sentence);
    return question(rng, 'mt_6-MYToNZ39', `Look for clues. What does ${quote(word)} mean?`, sentence, right, coded(wrong, c => CONTEXT[c]()), [`The clue is ${quote(clue)}.`, `So ${quote(word)} means “${right}”.`], bare(sentence));
  }

  // ---------- Weak and strong words ----------
  const SHADE = { w: 'is not enough here', s: 'is too much here', o: 'goes the other way', b: 'belongs before these words', a: 'belongs after these words', t: 'is about something else' };
  function shades(rng, level) {
    const [sentence, choices, clue, order] = parts(oneOf(rng, D.shades[level - 1])), [right, ...wrong] = list(choices), row = !!order; // order: from what to what
    return question(rng, 'mt_VLu59hpQ4T', row ? `These go from ${order}. Which one goes in the gap?` : 'Which word fits best?', sentence, right, coded(wrong, (c, w) => `${quote(cap(w))} ${SHADE[c]}.`),
      row ? [`These words tell us ${clue}.`, `From ${order}: ${sentence.replace('___', right)}.`] : [`The clue is ${quote(clue)}.`, `${quote(cap(right))} fits that best.`]);
  }

  // ---------- ABC order ----------
  const and = words => `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`;
  function abc(rng, level) {
    const [theme, text] = oneOf(rng, D.abc[level - 1]).split(': '), all = text.split(' '), key = `${theme}: ${text}`; // the words are listed in ABC order
    const how = (a, b) => a[0] === b[0] ? `${quote(cap(a))} and ${quote(b)} both start with ${a[0]}, so look at the second letter. In the alphabet, ${a[1]} comes before ${b[1]}.` : `In the alphabet, ${a[0]} comes before ${b[0]}.`;
    if (level === 3 && rng() < .5) {
      const at = 1 + Math.floor(rng() * 3), [before, right, after] = all.slice(at - 1, at + 2);
      const wrong = shuffle(rng, all.filter(w => ![before, right, after].includes(w))).map(w => [w, w < before ? `${quote(cap(w))} comes before ${quote(before)}.` : `${quote(cap(w))} comes after ${quote(after)}.`]);
      return question(rng, null, `These ${theme} are in ABC order. Which one goes in the gap?`, `${before}, ___, ${after}`, right, wrong, [`They all start with ${right[0]}, so look at the second letter.`, `In the alphabet, ${right[1]} comes after ${before[1]} and before ${after[1]}.`], key);
    }
    const four = level === 3 ? all.filter((_, i) => i !== 2) : all, first = rng() < .5, right = first ? four[0] : four.at(-1), mixed = () => { const w = shuffle(rng, four); return w.join() === four.join() ? mixed() : w; }, words = mixed(); // never in order already
    const slip = w => { const [a, b] = first ? [right, w] : [w, right], n = +(a[0] === b[0]); return `${quote(cap(w))} is not ${first ? 'first' : 'last'}. Look at the ${n ? 'second' : 'first'} letters: ${a[n]} comes before ${b[n]}.`; };
    return { topic: null, text: `Put these ${theme} in ABC order. Tap the one that comes ${first ? 'first' : 'last'}.`, picture: '', sentence: words.join(' '), choices: words.map(text => text === right ? { text } : { text, slip: slip(text) }), answer: words.indexOf(right), tap: true, keys: [key],
      steps: [first ? how(four[0], four[1]) : how(four.at(-2), four.at(-1)), `ABC order: ${and(four)}.`] };
  }

  // codes, topics: see language.js. A topic of null is a point that is not on the map. missing says what it is.
  const KINDS = [
    { id: 'same', name: '意思相近的词', codes: ['AC9E2LA09', 'AC9E3LA10'], topics: [null], missing: '星图上没有“近义词”', make: same },
    { id: 'opposite', name: '意思相反的词', codes: ['AC9E2LA09', 'AC9E3LA10'], topics: ['mt_oL9s_bufDp'], make: opposite },
    { id: 'parts', name: '词头和词尾', codes: ['AC9E2LY12', 'AC9E3LY10'], topics: ['mt_aw0PldeT_L', 'mt_HrgDjxcWvf'], make: wordParts },
    { id: 'compound', name: '两个词合成一个', codes: ['AC9E2LY10'], topics: ['mt_70Ys4i1AB1'], make: compound },
    { id: 'meanings', name: '一个词两个意思', codes: ['AC9E3LA10'], topics: ['mt__3hJj0H4HF'], make: meanings },
    { id: 'context', name: '看上下文猜词', levels: [1, 2, 3, 4], codes: ['AC9E2LY05', 'AC9E3LA10'], topics: ['mt_6-MYToNZ39'], make: context },
    { id: 'shades', name: '程度不同的词', codes: ['AC9E2LA09', 'AC9E3LA02'], topics: ['mt_VLu59hpQ4T'], make: shades },
    { id: 'abc', name: '按字母排先后', codes: ['AC9E2LA05'], topics: [null], missing: '星图上没有“按字母排先后”', make: abc },
  ];
  return { KINDS };
})();

if (typeof module !== 'undefined') module.exports = LANGUAGE_3;
