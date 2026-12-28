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
  function tense(rng, level) {
    const [line, why] = parts(oneOf(rng, D.tense[level - 1]));
    return gapped(rng, level === 1 ? 'mt_enj1sMcfOT' : 'mt_Of-WsrRQ8B', `Which one goes with the rest of the ${level === 2 ? 'story' : 'sentence'}?`, line, w => `${quote(cap(w))} does not go with the rest.`, [why]);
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
      { text: `${start},${open.slice(start.length)} ${second}`, slip: `The comma cuts ${quote(start)} off from its own part.` },
      { text: `${open}. ${cap(second)}`, slip: `${quote(open)} is not a whole sentence. It cannot stand alone.` }],
    [`The first part is ${quote(open)}. The comma goes after it.`, 'Then comes the main part. It could stand alone.'], right);
  }

  // ---------- What a pronoun means ----------
  function refer(rng, level) {
    const [sentence, choices, why] = parts(oneOf(rng, D.refer[level - 1])), [right, ...wrong] = list(choices), word = sentence.match(/\*(\w+)/)[1];
    return question(rng, 'mt_9yFAtUkoYr', `Who or what does ${quote(word)} mean here?`, sentence, [{ text: right }, ...wrong.map(w => ({ text: w, slip: `Put ${quote(w)} there and read it again. It does not fit.` }))], [why], sentence.replace('*', ''));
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
    return { topic: null, text: `There are ${fix.length} mistakes. Tap a word that is wrong.`, picture: '', sentence, choices: [], answer: 0, fix, steps: why, keys: [right.match(/^.+?[.?!]”?(?= )/)[0]] };
  }

  // codes, topics, missing: see language-3.js
  const KINDS = [
    { id: 'owner', name: '所有格撇号', codes: ['AC9E2LA10', 'AC9E3LA11'], topics: ['mt_mKAZTqItRG', 'mt_HdI1y5KsBl'], make: owner },
    { id: 'tense', name: '时态前后一致', codes: ['AC9E3LA08'], topics: ['mt_enj1sMcfOT', 'mt_Of-WsrRQ8B'], make: tense },
    { id: 'complex', name: '复合句和句中逗号', codes: ['AC9E3LA06'], topics: ['mt_wq-1OJ_8s5'], make: complex },
    { id: 'refer', name: '代词指的是谁', codes: ['AC9E2LA05', 'AC9E3LA04'], topics: ['mt_9yFAtUkoYr'], make: refer },
    { id: 'fix', name: '一段话改错', codes: ['AC9E2LY07', 'AC9E3LY07'], topics: [null], missing: '星图上没有“改错”', make: corrections },
  ];
  return { KINDS };
})();

if (typeof module !== 'undefined') module.exports = LANGUAGE_4;
