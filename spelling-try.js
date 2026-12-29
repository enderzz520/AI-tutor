// After the first wrong answer in spelling: one hint and one more try, as in maths (maths-try.js). After the second one the answer and the reason.
// "Which spelling is it", sounds in boxes, and the capital letters and marks of a sentence. The records only know the first try. No DOM here, so Node can test it.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./words-2.js'), { SPELLING: require('./spelling.js') });
const SPELL_TRY = (() => {
  // By group of words-2.js: what to look at (a list: one for each of its two questions). It never says which letters are right. The groups that are not here have words to remember, not a rule
  const WHERE = 'Where is this sound: in the middle, or at the end?';
  const LOOK = {
    'a_e, ai, ay': WHERE, 'ai, ay': WHERE, 'oi, oy': WHERE, 'oa, ow': WHERE, 'o_e, oa, ow': WHERE, 'or, ore': WHERE,
    'tch, dge': 'Listen to the vowel before it. Is it short or long?', 'ck, k': 'What is just before the k sound: a short vowel, or another letter?', 'ge, dge': 'Listen to the vowel before it. Is it short or long?',
    'ff, ll, ss, zz': 'It is a short word with a short vowel. What happens to its last letter?', 'double letters': 'The vowel before it is short. What happens to the letter after it?', 'double in the middle': 'The vowel before it is short. What happens to the letter after it?',
    'silent letters': 'There is a letter that you cannot hear.', 'kn, wr, mb': 'There is a letter that you cannot hear.', 'silent t, u, n, h': 'There is a letter that you cannot hear.', igh: 'Picture the word. Some of its letters are quiet.',
    a_e: 'The vowel says its name. Which silent letter at the end makes it do that?', o_e: 'The vowel says its name. Which silent letter at the end makes it do that?', 'i_e, ie': 'The vowel says its name. Which silent letter at the end makes it do that?',
    'ng, nk': 'Say the end slowly. Do you hear a k?', 'sh, ch, th': 'Say the word slowly. What does your mouth do for this sound?', 'two sounds at the start': 'Say the start slowly. How many sounds do you hear?', 'two sounds at the end': 'Say the end slowly. How many sounds do you hear?',
    'y at the end': 'Think of another word that ends with this sound. How is that one spelt?', wa: 'Look at the letter before the gap. It changes what the vowel says.', 'or that says er': 'Look at the letter before the gap.',
    'ies, ves': 'What happens to the last letter when there is more than one?', 'y to i': 'What happens to the y before a new ending?', es: 'Say it slowly. Do you hear one more beat at the end?', 'drop the e': 'What happens to the silent e before a new ending?', 'odd plurals': 'It is more than one. The word itself changes.',
    'double, then ing or ed': 'The vowel is short, and one letter comes after it. What happens to that letter?', 'short words with ’': 'Where were letters taken out?', 'two words in one': 'Two small words make this word. Spell the second one by itself.',
    'ful, less, ly': ['The word “full” has two l’s. Does the ending have two as well?', 'Say the end slowly. How many s’s do you write there?'], 'ful, less, ness': ['The word “full” has two l’s. Does the ending have two as well?', 'Say the end slowly. How many s’s do you write there?'], ly: 'Write the whole word first. Then add the ending.',
    'un, re, dis': 'Spell the beginning first. Then add the whole word.', 'un, dis, mis': 'Spell the beginning first. Then add the whole word.', 're, pre': 'Spell the beginning first. Then add the whole word.', 'able, ible': 'Take the ending off. Is a whole word left?',
    'Australian spelling': 'Think how we write it in Australia.', 'Aussie spelling 2': 'Think how we write it in Australia.', 'same sound 1': 'The sentence tells you what the word means. Which one has that meaning?', 'same sound 2': 'What does the word mean here? Which one has that meaning?', 'same sound 3': 'What does the word mean here? Which one has that meaning?',
    'ie, ei': 'Look at the letter before the gap. Is it a c?', 'ce, ci, cy': 'Which other letter can say s?', 'soft c and g': 'Which other letter can say j?',
  };
  // made: the word with the letters that were chosen
  const which = ({ id, n, given, order }) => {
    const { marked, wrong } = SOUNDS[id].asks[n];
    return [`You made “${marked.replace(/\[.*\]/, wrong[order[given] - 1])}”.`, [LOOK[id]].flat()[n] ?? [LOOK[id]].flat()[0] ?? 'Shut your eyes and picture the word. Which letters have you seen in it?'];
  };
  // The boxes that are right stay, the others are empty again. Gives what to say
  function boxes(q, parts) {
    q.kept = q.put.filter((t, i) => q.tiles[t] === parts[i]).length;
    q.put = parts.map((p, i) => q.tiles[q.put[i]] === p ? q.put[i] : null);
  }
  const boxesSay = (q, parts) => [q.kept ? `${q.kept} of ${parts.length} ${q.kept === 1 ? 'is' : 'are'} right. Now fix the others.` : 'Say the word very slowly.', 'What sound do you hear in each empty box?'];
  // Capital letters: what kind of mistake it was, and how many are left to find
  function caps(mine, want, words) {
    const missed = want.filter(i => !mine.includes(i)), extra = mine.filter(i => !want.includes(i));
    return [extra.length ? `“${words[extra[0]].toLowerCase()}” does not need a capital letter.` : '', missed.includes(0) ? 'Look at how a sentence begins.' : missed.length ? `${missed.length > 1 ? `${missed.length} more words need` : 'One more word needs'} a capital letter. Look for a name, a day, a month or the word I.` : 'The others are right.'].filter(Boolean);
  }
  const marks = text => /“/.test(text) ? 'Which words is someone saying? Only those go inside the speech marks.' : text.includes(', ') ? 'Read the list out loud. Where do you stop? You do not need a comma before “and”.' : 'Read it out loud. Does it ask something, or tell you something?';

  // The end of a sentence: what to try next time. slips: the typed words that were wrong the first time, mine: the capital letters that were tapped first
  function nextTime({ id, marks: done, slips = [], firstCaps, hard = [] }) {
    const words = SPELLING.wordsOf(id), text = SPELLING.textOf(id), out = done[0] === false ? (slips.length ? slips : hard).map(w => ({ word: w })) : [];
    if (done[1] === false) { const want = SPELLING.capitals(id), missed = want.filter(i => !(firstCaps ?? []).includes(i)); out.push(missed.length ? { word: words[missed[0]], why: 'needs a capital letter' } : { why: 'no extra capital letters' }); }
    if (done[2] === false) out.push({ why: /“/.test(text) ? 'speech marks' : text.includes(', ') ? 'commas in a list' : text.endsWith('?') ? 'question mark at the end' : 'full stop at the end' });
    return out;
  }
  return { LOOK, which, boxes, boxesSay, caps, marks, nextTime };
})();
if (typeof module !== 'undefined') module.exports = SPELL_TRY;
