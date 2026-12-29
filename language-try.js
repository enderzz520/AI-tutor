// After the first wrong answer to an English question: a hint about that mistake, without the answer, and one more try. After the second one: the answer and why.
// As in maths-try.js, a question that waits for its second try has trying: true, and the records only know the first try. missed: the first wrong choice.
if (typeof module !== 'undefined') Object.assign(globalThis, { LANGUAGE_TYPE: require('./language-type.js') });
const LANGUAGE_TRY = (() => {
  const q = s => `“${s}”`, cap = s => s[0].toUpperCase() + s.slice(1);
  // With two choices the second try would only be the other one. A text with mistakes has more tries of its own (language-fix.js)
  const canTry = x => x.kind === 'language' && !x.example && !x.fix && Boolean(x.type || x.write || x.choices.length > 2);

  // When a slip says nothing but the answer, or a typed word is none that we know: what the question is about
  const CLUE = {
    spfind: 'Look at each word, one at a time. Is a letter missing, extra, wrong or in the wrong place?', spfix: 'Say the word slowly. Which part is tricky? Some sounds need two letters, and some letters make no sound.',
    verb: 'Who does it, one or more than one? Is it over, or does it still happen?', tense: 'Look at the other verbs. Is it over, or does it still happen?', end: 'Is it asking, telling, or shouting?', cap: 'Which word is the name of a person, a place, a day or a month?',
    class: 'Does the word name something, tell what somebody does, or tell what something is like?', pron: 'Who is it about? One or more than one? Say the sentence aloud.', prep: 'Put each word in the gap and say the whole sentence aloud. Which one do people say?',
    apos: 'Is it short for two words? Or does something belong to somebody?', owner: 'Who owns it? Is it one, or more than one?', sent: 'Read it aloud. Where does one thought stop and the next one start?', list: 'Count the things in the list. How do we keep them apart? Look at the last two things too.', speech: 'Which words does somebody say? The marks go around these words only.',
    conj: 'Read both parts. Does the second one say why, when, or something that we did not expect?', complex: 'Read both parts. How does the first one go with the second one?', art: 'Look at the word after the gap. Is it one or more than one? What sound does it start with?', homo: 'They sound the same. Think about what each word means.',
    comp: 'How many do we compare: two, or more than two? Or do we only say how it is?', plural: 'Is it one or more than one? This word does not just add s.', same: 'Say the sentence with each word. Which one keeps the meaning the same?', opposite: 'Think about what the word means. Which word is as different from it as it can be?',
    parts: 'Look at the start and the end of the word. What do they add to the meaning?', compound: 'Two small words make one long word. What do you get when you put them together?', meanings: 'Read the words around it. They tell you which meaning it is.', context: 'Read the whole text again. Which words help you to guess?',
    shades: 'Put the words in a row, from a little to a lot.', abc: 'Say the alphabet. When the first letters are the same, look at the second ones.', refer: 'Put each name in place of the word. Which one makes sense?',
    spot: 'Check the other two parts, one at a time. Look at the spelling, the word and the marks.', where: 'Read it aloud. Where do you stop for a moment, or where does somebody begin to talk?', both: 'Try the word in both sentences.', exact: 'Look for the clue in the sentence. Which word goes with it?',
    typed: 'Read the whole sentence aloud. Think about what this word means here, and how it is spelled.', // spot, when the right word is typed
  };

  // ---------- A slip without the answer ----------
  const plain = s => s.toLowerCase().replace(/[“”.,?!]/g, ''), quoted = s => [...s.matchAll(/“([^”]+)”/g)].map(m => plain(m[1]));
  function tells(text, x, mine) {
    const right = x.choices[x.answer].text, name = LANGUAGE_TYPE.NAMES[right];
    if (name) return text.includes(name);
    // Whole sentences: a word that only the right one has
    if (/ .* /.test(right)) { const words = s => new Set(plain(s).split(' ')), good = words(right), bad = words(mine ?? ''); return quoted(text).some(s => s.split(' ').some(w => good.has(w) && !bad.has(w))); }
    const word = plain(right);
    return quoted(text).some(s => s === word || ` ${s} `.includes(` ${word} `)) || word.length > 3 && new RegExp(`(^|[^\\w’])${word}($|[^\\w’])`, 'i').test(text);
  }
  function safe(slip, x, mine) {
    const says = slip.match(/(?:“[^”]*”|[^.?!“])+(?:[.?!]+|$)/g) ?? [slip]; // its sentences
    const left = says.map(s => {
      s = s.trim();
      if (!tells(s, x, mine)) return s;
      const [start] = s.split(/, (?:so|it changes to|we (?:say|use|write|need))|: /);
      return start !== s && start.split(' ').length > 3 && !tells(start, x, mine) ? start + '.' : '';
    });
    return left[0] || !/^(It does|Here nothing|That is)/.test(left.find(Boolean)) ? left.filter(Boolean).join(' ') : ''; // without its first sentence such a one means nothing
  }

  // “We do not say “mans”.” is too little by itself
  const clear = (text, x) => !text ? CLUE[x.name] : text.split(' ').length < 9 && /^We do not say|says it twice\.$|too many\.$|nearly right\.$|look at the letters\.$/.test(text) ? `${text} ${CLUE[x.name]}` : text;
  function hint(x) {
    if (x.write) return x.given === undefined && x.missed !== undefined ? found(x) : LANGUAGE_TYPE.letterHint(x.tries.at(-1), x.write) ?? CLUE.spfix;
    if (!x.type) { const { text, slip } = x.choices[x.missed]; return clear(slip && safe(slip, x, text), x); }
    const right = LANGUAGE_TYPE.nearest(x, x.missed), known = x.choices.find((c, i) => i !== x.answer && LANGUAGE_TYPE.same(c.text, x.missed));
    // A word that means something else gets words about the meaning. Only one or two wrong letters are about letters
    return known?.slip && clear(safe(known.slip, x, known.text), x) || LANGUAGE_TYPE.otherKind(x.missed, right) || !known && LANGUAGE_TYPE.letterHint(x.missed, right)
      || (!known && /Type the one that fits: /.test(x.text) ? `${q(cap(x.missed))} is not one of the words to choose from. ` : '') + CLUE[x.name === 'spot' ? 'typed' : x.name];
  }
  // The word that was tapped is spelled right
  function found({ missed, answer, choices }) {
    const after = answer > missed, side = after ? choices.length - 1 - missed : missed;
    return `${q(cap(choices[missed].text))} is spelled right. ${side > 1 ? `Look at the words ${after ? 'after' : 'before'} it.` : 'Look at every word again.'}`;
  }
  const say = x => x.trying ? `<p class="slip again" role="status"><b>Not yet.</b> ${hint(x)}</p>` : '';

  return { canTry, hint, say, tells, CLUE };
})();

if (typeof module !== 'undefined') module.exports = LANGUAGE_TRY;
