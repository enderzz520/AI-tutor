// Five more kinds of English questions: who owns it, staying in the same time, joining longer sentences, what a pronoun means,
// and a few sentences with mistakes to put right. For the daily practice (see topics.js) and language.html. The sentences are in language-data-4.js.
// A question looks the same as in language.js. The last kind also has fix, see corrections below. language-fix.js shows it.
if (typeof module !== 'undefined') Object.assign(globalThis, { LANGUAGE: require('./language.js'), LANGUAGE_DATA_4: require('./language-data-4.js') });
const LANGUAGE_4 = (() => {
  const { oneOf, shuffle, choose, cap } = LANGUAGE.tools, D = LANGUAGE_DATA_4;
  const parts = line => line.split(' :: '), list = text => text.split(' | '), quote = s => `“${s}”`;
  const question = (rng, topic, text, sentence, choices, steps, key) => ({ topic, text, picture: '', sentence, ...choose(rng, choices), steps, keys: [key] });
  // slip: what is wrong with a choice, from its text
  function gapped(rng, topic, text, line, slip, steps) {
    const [, inside] = line.match(/\[([^\]]+)\]/), [right, ...wrong] = inside.split('|');
    return question(rng, topic, text, line.replace(/\[[^\]]+\]/, '___'), [{ text: right }, ...wrong.map(w => ({ text: w, slip: slip(w) }))], steps, line.replace(/\[[^\]]+\]/, right));
  }

  // ---------- Who owns it ----------
  function owner(rng, level) {
    const [line, note] = parts(oneOf(rng, D.owner[level - 1])), right = line.match(/\[([^|]+)/)[1];
    const slip = w => !w.includes('’') ? `${quote(cap(w))} has no apostrophe.` : w.endsWith('’') ? `${quote(cap(w))} is for more than one owner.` : `${quote(cap(w))} is for just one owner.`;
    if (level === 3) return gapped(rng, /[^s]’s$/.test(right) && !/^(children|men|women|mice|people|geese|firemen|oxen)/.test(right) || !right.includes('’') ? 'mt_mKAZTqItRG' : 'mt_HdI1y5KsBl', 'Which one fits in the gap?', line, w => `${quote(cap(w))} does not fit here.`, [note]);
    const [who, thing] = note.split(', '), one = who.startsWith('one ');
    return gapped(rng, one ? 'mt_mKAZTqItRG' : 'mt_HdI1y5KsBl', `There ${one ? 'is' : 'are'} ${who}. Which one fits in the gap?`, line, slip,
      [`There ${one ? 'is' : 'are'} ${who}, so ${one ? 'we add ’s' : 'the apostrophe goes after the s'}.`, `${quote(cap(right) + ' ' + thing)}: this tells us who owns the ${thing}.`]);
  }

  // ---------- The same time ----------
  // What a wrong form tells us, for the sentences of language-more-6.js
  const timeOf = w => `${quote(cap(w))} ` + (/^will /.test(w) ? 'means that it has not happened yet' : /^would /.test(w) ? 'is for something that was still to come' : /^(was|were) .*ing$/.test(w) ? 'means that it was going on in the past' : /^(is|are|am) .*ing$/.test(w) ? 'means that it is going on right now'
    : /ing$/.test(w) ? 'needs a helper in front of it' : /^had /.test(w) ? 'means that it was over before something else in the past' : /^(has|have) /.test(w) ? 'means that it began in the past and matters now' : /^(is|are|am|has|have)$|^does /.test(w) ? 'is for now'
    : OVER.test(w) ? 'means that it is over' : 'is for now, or for something that happens again and again') + '.';
  const OVER = /^(was|were|had|did.*|swam|lost|slept|came|flew|began|drank|saw|rode|stole|rose|hung|wore|won|hid|fell|knew|left|used|skated|cried|.*ed)$/;
  function tense(rng, level) {
    const whole = oneOf(rng, D.tense[level - 1]), own = LANGUAGE_DATA.of?.get(whole), [line, why] = parts(whole);
    return gapped(rng, own ?? (level === 1 ? 'mt_enj1sMcfOT' : 'mt_Of-WsrRQ8B'), `Which one goes with the rest of the ${level === 2 || /[.?!] /.test(line) ? 'story' : 'sentence'}?`, line, w => own ? timeOf(w) : `${quote(cap(w))} does not go with the rest.`, [why]);
  }

  // ---------- Longer sentences ----------
  // The words that start the first part, when there are two or three of them
  const START = /^(Even though|As soon as|\w+)/;
  function complex(rng, level) {
    const line = oneOf(rng, D.complex[level - 1]);
    if (line.includes('[')) { const [sentence, why] = parts(line); return gapped(rng, 'mt_wq-1OJ_8s5', 'Which word joins the two parts?', sentence, w => `${quote(cap(w))} does not fit the meaning.`, [why]); }
    const [first, second] = list(line), start = first.match(START)[0], open = first.slice(0, -1), right = `${first} ${second}`;
    return question(rng, 'mt_wq-1OJ_8s5', 'Which one has its comma in the right place?', '', [{ text: right },
      { text: `${open} ${second}`, slip: 'There is no comma, so we cannot see where the first part ends.' },
      { text: `${start},${open.slice(start.length)} ${second}`, slip: `The comma comes too soon. Put it after the whole first part, not after ${quote(start)}.` },
      { text: `${open}. ${cap(second)}`, slip: `${quote(open)} is not a whole sentence. It cannot stand alone.` }],
    [`The first part is ${quote(open)}. The comma goes after it.`, 'Then comes the main part. It could stand alone.'], right);
  }

  // ---------- What a pronoun means ----------
  // Why a wrong one cannot be it. w: the wrong one, p: the pronoun. Codes: see language-data-4.js
  const NOT_IT = {
    1: (w, p) => `${w} is just one. ${p} means more than one here.`, m: (w, p) => `${w} means more than one. ${p} is for just one.`,
    p: (w, p) => `${w} is a person. For a person we say “he” or “she”, not ${p.toLowerCase()}.`, t: (w, p, own) => `${w} is a thing. For a thing we say ${own ? '“its”' : '“it”'}, not ${p.toLowerCase()}.`,
    f: (w, p) => `${w} is a woman or a girl. ${p} is for a man or a boy.`, b: (w, p) => `${w} is a man or a boy. ${p} is for a woman or a girl.`, s: (w, p) => `${p} must have me in it. ${w} leaves me out.`,
  };
  const OWNED = { 1: w => `${w} means that it belongs to just one.`, f: w => `${w} means that it belongs to a woman or a girl.`, b: w => `${w} means that it belongs to a man or a boy.` };
  function refer(rng, level) {
    const [sentence, choices, why] = parts(oneOf(rng, D.refer[level - 1])), [right, ...wrong] = list(choices), word = sentence.match(/\*(\w+)/)[1], P = quote(cap(word)), own = /^(his|hers|their|its)$/i.test(word);
    const named = wrong.map(w => { const [, text, code, said] = w.match(/^(.+?)(?:\/(\w)|=(.+))$/), W = quote(cap(text)); return { text, slip: said ?? (own && OWNED[code] ? `${OWNED[code](W)} ${NOT_IT[code](W, P).split('. ')[1]}` : NOT_IT[code](W, P, own)) }; });
    return question(rng, 'mt_9yFAtUkoYr', `Who or what does ${quote(word)} mean here?`, sentence, [{ text: right }, ...named], [why], sentence.replace('*', ''));
  }

  // ---------- Mistakes to put right ----------
  // fix: one for each mistake. at, words: where it is in the sentence and how many words long. choices, answer. code: s spelling, p mark, c capital letter, v a word that does not fit
  const MISTAKE = /\{(\w):([^}]+)\}/g;
  function corrections(rng, level) {
    const [text, whys] = parts(oneOf(rng, D.fix[level - 1])), why = list(whys), fix = [];
    const sentence = text.replace(MISTAKE, (_, code, inside, place) => {
      const [right, shown, ...others] = inside.split('|'), before = text.slice(0, place).replace(MISTAKE, (_, c, x) => x.split('|')[1]);
      fix.push({ at: before.split(' ').length - 1, words: shown.split(' ').length, code, shown, ...choose(rng, [right, shown, ...others]), why: why[fix.length] });
      return shown;
    });
    const right = text.replace(MISTAKE, (_, code, inside) => inside.split('|')[0]);
    return { topic: null, text: level === 4 ? 'Some words or marks are wrong. Nobody has counted them. Find them all.' : `There are ${fix.length} mistakes. Tap a word that is wrong.`, picture: '', sentence, choices: [], answer: 0, fix, ...(level === 4 && { uncounted: true }), steps: why, keys: [right.match(/^.+?[.?!]”?(?= )/)[0]] };
  }

  // codes, topics, missing: see language-3.js
  const KINDS = [
    { id: 'owner', name: '所有格撇号', codes: ['AC9E2LA10', 'AC9E3LA11'], topics: ['mt_mKAZTqItRG', 'mt_HdI1y5KsBl'], make: owner },
    { id: 'tense', name: '时态前后一致', codes: ['AC9E3LA08'], topics: ['mt_enj1sMcfOT', 'mt_Of-WsrRQ8B'], make: tense },
    { id: 'complex', name: '复合句和句中逗号', codes: ['AC9E3LA06'], topics: ['mt_wq-1OJ_8s5'], make: complex },
    { id: 'refer', name: '代词指的是谁', codes: ['AC9E2LA05', 'AC9E3LA04'], topics: ['mt_9yFAtUkoYr'], make: refer },
    { id: 'fix', name: '一段话改错', levels: [1, 2, 3, 4], codes: ['AC9E2LY07', 'AC9E3LY07'], topics: [null], missing: '星图上没有“改错”', make: corrections },
  ];
  return { KINDS };
})();

if (typeof module !== 'undefined') module.exports = LANGUAGE_4;
