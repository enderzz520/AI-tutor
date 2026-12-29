// Eight more kinds of English questions, all about words: the same, the opposite, beginnings and endings, two words in one, words with two meanings,
// new words in a story, weak and strong words, and ABC order. For the daily practice (see topics.js) and language.html.
// The sentences are in language-data-3.js. A question looks the same as in language.js. Here a wrong choice always has a slip: what the chosen word means (see language-gloss.js), and what the question needs.
if (typeof module !== 'undefined') Object.assign(globalThis, { LANGUAGE: require('./language.js'), LANGUAGE_DATA_3: require('./language-data-3.js'), LANGUAGE_GLOSS: require('./language-gloss.js') });
const LANGUAGE_3 = (() => {
  const { oneOf, shuffle, choose, cap } = LANGUAGE.tools, D = LANGUAGE_DATA_3;
  const parts = line => line.split(' :: '), list = text => text.split(' | '), bare = s => s.replace('*', '');
  const quote = s => `“${s}”`, asked = s => s.match(/\*(\w+)/)[1];
  // choices: the right one first, then [text, slip]
  const question = (rng, topic, text, sentence, right, wrong, steps, key = bare(sentence).replace('___', right)) =>
    ({ topic, text, picture: '', sentence, ...choose(rng, [{ text: right }, ...wrong.map(([text, slip]) => ({ text, slip }))]), keys: [key], steps });
  // "small/o" → ["small", what the code o says about it]. "small=Text." → ["small", "Text."]
  const coded = (texts, slips) => texts.map(t => { if (t.includes('=')) return t.split('=').map(x => x.trim()); const [, word, code] = t.match(/^(.+)\/(.+)$/); return [word, slips(code, word)]; });

  // “Brown” is a colour. “Very old” is about age.
  const gloss = w => `${quote(cap(w))} ${LANGUAGE_GLOSS[w] ?? LANGUAGE_GLOSS[w.replace(/^(very|quite|rather|too|a little) /, '')]}.`;

  // ---------- The same, the opposite ----------
  function same(rng, level) {
    const [sentence, choices] = parts(oneOf(rng, D.same[level - 1])), [right, ...wrong] = list(choices), word = asked(sentence);
    return question(rng, null, 'Which means nearly the same as the word with a line under it?', sentence, right, coded(wrong, (c, w) => c === 'o' ? `${quote(cap(w))} is the opposite of ${quote(word)}. We need a word that means nearly the same.` : `${gloss(w)} ${quote(cap(word))} means ${quote(right)}.`),
      [`${quote(cap(word))} and ${quote(right)} mean nearly the same.`, `Read it with ${quote(right)}. The meaning stays the same.`], bare(sentence));
  }
  function opposite(rng, level) {
    const [sentence, choices] = parts(oneOf(rng, D.opposite[level - 1])), [right, ...wrong] = list(choices), word = asked(sentence);
    return question(rng, 'mt_oL9s_bufDp', 'Which is the opposite of the word with a line under it?', sentence, right, coded(wrong, (c, w) => c === 's' ? `${quote(cap(w))} means nearly the same as ${quote(word)}, so it is not the opposite. The opposite is ${quote(right)}.` : `${gloss(w)} The opposite of ${quote(word)} is ${quote(right)}.`),
      [`${quote(cap(word))} and ${quote(right)} are opposites.`, `Read it with ${quote(right)}. Now it says the opposite.`], bare(sentence));
  }

  // ---------- Beginnings and endings ----------
  const PART = { 'un-': 'not', 're-': 'again', 'dis-': 'not', 'mis-': 'badly or wrongly', 'pre-': 'before', '-ful': 'full of', '-less': 'without', '-er': 'a person or thing that does it', '-ly': 'in that way' };
  // A wrong meaning with the code x: it does not come from another beginning or ending
  const ODD_PART = { 'a person who needs help': 'That person gets the help. A helper gives it.', 'heat it too much': 'That is “overheat”. The beginning “re-” means “again”.', 'nearly at the end': 'The ending “-less” means “without”, so there is no end at all.', 'ended too early': 'The ending “-less” means “without”, so there is no end at all.' };
  // With these doing words, un- and dis- do not say “not”
  const TURNED = new Set('unlock untape unbutton uncurled unrolled unplugged untangled unpack unzipped untied unwrapped disappear disappeared disconnected discontinued'.split(' '));
  const says = (part, word) => TURNED.has(word) ? 'do the opposite' : PART[part];
  const about = (part, word) => `The ${part.endsWith('-') ? 'beginning' : 'ending'} ${quote(part)} means “${says(part, word)}”.`;
  function wordParts(rng, level) {
    const [sentence, choices, part, meaning] = parts(oneOf(rng, D.parts[level - 1])), [right, ...wrong] = list(choices), gap = sentence.includes('___'), word = gap ? right : asked(sentence);
    const need = quote(meaning ?? right), slip = (code, w) => PART[code] ? gap ? `In ${quote(w)}, ${quote(code)} means “${says(code, w)}”. We need a word for ${need}.` : /^not in a|never/.test(w) ? `${quote(cap(word))} has ${quote(part)}, which means “${says(part, word)}”. Nothing in it says “${w.match(/not|never/)[0]}”.` : `${quote(cap(word))} has ${quote(part)}, which means “${says(part, word)}”. ${quote(cap(w))} leaves that out.`
      : code === 'b' ? gap ? `${quote(cap(w))} has no ${quote(part)}, so it does not say “${says(part, word)}”. We need a word for ${need}.` : `${quote(cap(word))} has ${quote(part)}, which means “${says(part, word)}”. ${quote(cap(w))} leaves that out.`
      : ODD_PART[w] ?? `${quote(cap(w))} is a thing. Here the ending ${quote(part)} makes a person.`;
    return question(rng, ['un-', '-er'].includes(part) ? 'mt_aw0PldeT_L' : 'mt_HrgDjxcWvf', gap ? 'Which word fits in the gap?' : 'What does the word with a line under it mean?', sentence, right, coded(wrong, slip),
      [(meaning ?? right).startsWith('not ') ? `Here the beginning ${quote(part)} means “not”.` : about(part, word), `So ${quote(word)} means “${meaning ?? right}”.`], gap ? undefined : bare(sentence));
  }

  // ---------- Two words in one ----------
  // Words in the tapping sentences that begin with a smaller word
  const ENDS = 'land+ed jump+er live+s follow+ed wood+en step+s open+ed get+s penguin+s teach+er grow+s flower+s chew+ed glove+s keep+s paint+ed paint+er pass+ed plate+s shine+s snore+s glass+es dropp+ed'.split(' '), HALVES = 'win+dow rock+et kit+chen mud+dy pup+py'.split(' ');
  function oneWord(w) {
    const split = [...ENDS, ...HALVES].find(x => x.replace('+', '') === w.toLowerCase()), [a, b] = split?.replace('pp+', 'p+').split('+') ?? [];
    return split ? `${quote(cap(a))} is a word, but ${quote(b)} is ${ENDS.includes(split) ? 'only an ending' : 'not a word'}.` : `${quote(cap(w))} is not made of two smaller words.`;
  }
  // “Lighthouse” is a tower → a “lighthouse” is a tower
  const NO_A = /light$|time$|wear$|week$|weed$|paste$|cloth$|dust$|milk$|butterscotch|aircraft|tiptoe|shore$|seaside|netball|football$|basketball$/;
  const thing = w => /^is (a|an|the) /.test(LANGUAGE_GLOSS[w]) && !(NO_A.test(w) && !/^(head|table|dish)/.test(w)) ? gloss(w).replace(/^“./, m => `${/[aeio]/i.test(m[1]) ? 'An' : 'A'} “${m[1].toLowerCase()}`) : gloss(w);
  function compound(rng, level) {
    const line = oneOf(rng, D.compound[level - 1]), topic = 'mt_70Ys4i1AB1', sum = (a, b) => `${quote(cap(a))} and ${quote(b)} make ${quote(a + b)}.`;
    if (line.includes('*')) { // tap it in the sentence
      const [, a, b] = line.match(/\*(\w+)\+(\w+)/), words = line.replace('+', '').split(' ');
      return { topic, text: 'Tap the word that is made of two smaller words.', picture: '', sentence: bare(words.join(' ')), choices: words.map(w => { const text = w.replace(/^\*|[.,?!]+$/g, ''); return w[0] === '*' ? { text } : { text, slip: oneWord(text) }; }), answer: words.findIndex(w => w[0] === '*'), tap: true, keys: [bare(words.join(' '))], steps: [sum(a, b), 'Both of the smaller words are real words.'] };
    }
    const [sentence, choices] = parts(line), [right, ...wrong] = list(choices);
    if (level === 4) { // a longer clue, and the word does not say what the thing is
      const [a, b] = right.split('+');
      return question(rng, topic, 'Which word fits in the gap?', sentence, a + b, [[b + a, `The two words are the wrong way round. We say ${quote(a + b)}.`], ...coded(wrong)], [sum(a, b), 'Read the clue again with that word in the gap.']);
    }
    if (level === 1) {
      const [a, b] = right.split('+');
      return question(rng, topic, 'Which word fits in the gap?', sentence, a + b, [[b + a, `The two words are the wrong way round. We say ${quote(a + b)}.`], ...wrong.map(w => [w, thing(w)])], [sum(a, b), /^(dragonfly|jellyfish|starfish)$/.test(a + b) ? `Only the name says ${quote(b)}. It is not a real ${b}.` : `The word at the end says what it is: ${quote(b)}.`]);
    }
    const first = sentence.match(/(\w+)___/)[1];
    return question(rng, topic, `What goes after ${quote(first)} to make the right word?`, sentence, right, wrong.map(w => [w, thing(first.toLowerCase() + w)]), [sum(first, right), thing(first.toLowerCase() + right)]);
  }

  // ---------- One word, two meanings ----------
  function meanings(rng, level) {
    const [head, ...sentences] = oneOf(rng, D.meanings[level - 1]), [word, senses, others] = parts(head), all = list(senses), at = Math.floor(rng() * all.length), [sentence, clue] = parts(sentences[at]);
    return question(rng, 'mt__3hJj0H4HF', `What does ${quote(word)} mean in this sentence?`, sentence, all[at],
      [...all.filter((_, i) => i !== at).map(s => [s, `${quote(cap(word))} can mean that in another sentence. Here the clue is ${quote(clue)}.`]), ...list(others).map(s => s.split('/')).map(([s, other]) => [s, `That could be ${quote(other)}, but never ${quote(word)}. The clue here is ${quote(clue)}.`])],
      [`The clue is ${quote(clue)}.`, `So here ${quote(word)} means “${all[at]}”.`], bare(sentence));
  }

  // ---------- A new word in a story ----------
  function context(rng, level) {
    const [sentence, choices, clue] = parts(oneOf(rng, D.context[level - 1])), [right, ...wrong] = list(choices), word = asked(sentence);
    return question(rng, 'mt_6-MYToNZ39', `Look for clues. What does ${quote(word)} mean?`, sentence, right, coded(wrong, (c, w) => c === 'o' ? `${quote(cap(w))} is the opposite of what we need. The clue ${quote(clue)} goes with ${quote(right)}.` : `${gloss(w)} The clue ${quote(clue)} goes with ${quote(right)}.`), [`The clue is ${quote(clue)}.`, `So ${quote(word)} means “${right}”.`], bare(sentence));
  }

  // ---------- Weak and strong words ----------
  function shades(rng, level) {
    const [sentence, choices, clue, order] = parts(oneOf(rng, D.shades[level - 1])), [right, ...wrong] = list(choices), row = !!order; // order: from what to what
    return question(rng, 'mt_VLu59hpQ4T', row ? `These go from ${order}. Which one goes in the gap?` : 'Which word fits best?', sentence, right, coded(wrong, (c, w) => row
        ? c === 't' ? `${gloss(w)} These words tell us ${clue}.` : `${order.replace(/ to .*/, '').replace(/^./, m => m.toUpperCase())} comes first, so ${quote(w)} goes ${c === 'b' ? `before ${quote(sentence.split(',')[0])}` : `after ${quote(sentence.split(', ').at(-1))}`}.`
        : c === 't' ? `${gloss(w)} The clue is ${quote(clue)}, so we need ${quote(right)}.` : c === 'o' ? `${quote(cap(w))} is the opposite of what we need. The clue ${quote(clue)} goes with ${quote(right)}.` : `${quote(cap(w))} is much ${c === 'w' ? 'weaker' : 'stronger'} than ${quote(right)}. The clue ${quote(clue)} needs the ${c === 'w' ? 'stronger' : 'weaker'} word.`),
      row ? [`These words tell us ${clue}.`, `From ${order}: ${sentence.replace('___', right)}.`] : [`The clue is ${quote(clue)}.`, `${quote(cap(right))} fits that best.`]);
  }

  // ---------- ABC order ----------
  const and = words => `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`;
  function abc(rng, level) {
    const [theme, text] = oneOf(rng, D.abc[level - 1]).split(': '), all = text.split(' '), key = `${theme}: ${text}`; // the words are listed in ABC order
    const at = (a, b) => { let i = 0; while (a[i] === b[i]) i++; return i; }, NTH = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'];
    const how = (a, b) => { const n = at(a, b); return n ? `${quote(cap(a))} and ${quote(b)} both start with ${a.slice(0, n)}, so look at the ${NTH[n]} letter. In the alphabet, ${a[n]} comes before ${b[n]}.` : `In the alphabet, ${a[0]} comes before ${b[0]}.`; };
    if (level === 3 && rng() < .5) {
      const place = 1 + Math.floor(rng() * 3), [before, right, after] = all.slice(place - 1, place + 2);
      const wrong = shuffle(rng, all.filter(w => ![before, right, after].includes(w))).map(w => [w, w < before ? `${quote(cap(w))} comes before ${quote(before)}.` : `${quote(cap(w))} comes after ${quote(after)}.`]);
      return question(rng, null, `These ${theme} are in ABC order. Which one goes in the gap?`, `${before}, ___, ${after}`, right, wrong, [`They all start with ${right[0]}, so look at the second letter.`, `In the alphabet, ${right[1]} comes after ${before[1]} and before ${after[1]}.`], key);
    }
    const four = level === 3 ? all.filter((_, i) => i !== 2) : all, first = rng() < .5, right = first ? four[0] : four.at(-1), mixed = () => { const w = shuffle(rng, four); return w.join() === four.join() ? mixed() : w; }, words = mixed(); // never in order already
    const slip = w => { const [a, b] = first ? [right, w] : [w, right], n = at(a, b); return `${quote(cap(w))} is not ${first ? 'first' : 'last'}. Look at the ${NTH[n]} letters: ${a[n]} comes before ${b[n]}.`; };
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
