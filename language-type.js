// For the daily practice, on top of language-why.js: from level 3 some questions are typed, not chosen, and some stand in a short story.
// A typed question has type: true. Its choices stay in it, so a wrong answer that children often give gets its own words. english.js shows it.
// It also adds the rule to a spelling question, and gives a kind without a level 4 its level 3. exam.html does not load this file, see language-why.js.
if (typeof module !== 'undefined') Object.assign(globalThis, { KEYBOARD: require('./keyboard.js'), LANGUAGE: require('./language.js'), LANGUAGE_2: require('./language-2.js'), LANGUAGE_3: require('./language-3.js'), LANGUAGE_4: require('./language-4.js'), LANGUAGE_PASSAGES: require('./language-texts.js'), LANGUAGE_WHY: require('./language-why.js') });
const LANGUAGE_TYPE = (() => {
  const { oneOf, choose, cap } = LANGUAGE.tools, q = s => `“${s}”`, listed = line => line.match(/\[([^\]]+)\]/)[1].split('|');
  const question = (rng, topic, text, line, right, wrong, steps) => ({ topic, text, picture: '', sentence: line.replace(/\[[^\]]+\]/, '___'), ...choose(rng, [{ text: right }, ...wrong]), steps, keys: [line.replace(/\[[^\]]+\]/, right)] });
  const typed = (question, text) => ({ ...question, text, type: true });

  // ---------- Two or three sentences ----------
  function apostrophes(rng, level) {
    const line = oneOf(rng, LANGUAGE_PASSAGES.apos[level - 3]), [text, note, out] = line.split(' :: ').flatMap(x => x.split(' | ')), [right] = listed(text);
    if (out) return question(rng, 'mt_IntmJBg4VQ', 'Which word fits in the gap?', text, right, LANGUAGE_WHY.short(right, note), [`${q(cap(right))} is short for ${q(note)}. The apostrophe stands where ${out.length > 1 && !out.includes(' ') ? `${q(out)} was` : `the ${out} ${out.includes(' ') ? 'were' : 'was'}`} left out.`]);
    const one = note.startsWith('one '), owner = right.replace(/’s$|s’$/, '');
    return question(rng, one ? 'mt_mKAZTqItRG' : 'mt_HdI1y5KsBl', 'Which word fits in the gap?', text, right, [`${owner}s`, `${owner}’s`, `${owner}s’`, `${owner}s’s`].filter(w => w !== right).map(w => ({ text: w, slip: LANGUAGE_WHY.owners(w, right) })),
      [one ? `The story is about just one ${owner}. We write the owner and then ’s.` : `The story is about more than one ${owner}. The word has its s, so we just put ’ after it.`]);
  }
  function speech(rng, level) {
    const line = oneOf(rng, LANGUAGE_PASSAGES.speech[level - 3]), [right] = listed(line), words = right.slice(1, -2), mark = right.at(-2), after = mark === '.';
    const none = { text: words + mark, slip: 'There are no speech marks, so we cannot see which words are said.' }, out = { text: `“${words}”${mark}`, slip: `The ${{ '.': 'full stop', ',': 'comma', '?': 'question mark', '!': 'exclamation mark' }[mark]} belongs to the words that are said, so it goes inside the speech marks.` };
    const last = after ? { text: `“${words[0].toLowerCase()}${words.slice(1)}.”`, slip: 'The words that are said start with a capital letter.' } : mark === ',' ? { text: `“${words}”`, slip: 'There is no comma. We need one between the words that are said and the person who says them.' }
      : mark === '?' ? { text: `“${words},”`, slip: 'These words ask something, so they need a question mark, not a comma.' } : { text: `“${words}”`, slip: 'There is no mark after the words that are said. These words are loud, so we use an exclamation mark.' };
    return question(rng, null, 'Which one fits in the story?', line, right, [none, out, last], ['Speech marks go around the words that are said, and around nothing else.', after ? 'The words are the end of the sentence, so the full stop goes inside.' : mark === ',' ? 'The sentence goes on after the words, so there is a comma, not a full stop.' : `The ${mark === '?' ? 'question mark' : 'exclamation mark'} goes inside the speech marks.`]);
  }

  // ---------- Typed, not chosen ----------
  const D = LANGUAGE_DATA, notBase = /[a-z](ed|s|ing)$/;
  const ends = { '.': 'It is not asking. It only tells us, so it needs a full stop.', '?': 'It is asking, so it needs a question mark.', ',': 'A comma never ends a sentence.', '!': 'That mark is for a strong feeling, or for something loud.' };
  function mark(rng) {
    const s = oneOf(rng, rng() < .5 ? D.end.reports : [...D.end.asks, ...D.end.asksCalmly]), right = s.at(-1);
    return typed(question(rng, 'mt_u1-UfD0rTH', '', `${s.slice(0, -1)}[${right}]`, right, ['.', '?', ',', '!'].filter(m => m !== right).map(text => ({ text, slip: /[,!]/.test(text) ? ends[text] : ends[right] })),
      [right === '?' ? `${q(s.split(' ')[0])} asks something here, so it ends with a question mark.` : '“Asked” tells us about a question. The sentence is not asking, so it ends with a full stop.']), 'Which mark goes at the end? Type it.');
  }
  const SPELL = /^[a-z’]+( [a-z]+)?$/i;
  // The finished question of a kind as a typed one, or nothing when more than one word could fit
  const TYPED = {
    owner(rng, make) { const x = make(rng, 1 + Math.floor(rng() * 2)); return typed(x, `${x.text.split('. ')[0]}. Type the missing word.`); },
    apos(rng, make) { const x = make(rng, 3); return x.sentence && /belong/.test(x.text) ? typed(x, `${x.text.split('. ')[0]}. Type the missing word.`) : null; },
    tense(rng, make) {
      const x = make(rng, 3), texts = x.choices.map(c => c.text), base = [...texts].sort((a, b) => a.length - b.length).find(w => !w.includes(' ') && !LANGUAGE_WHY.PAST.has(w) && !LANGUAGE_WHY.MADE_UP.has(w) && !notBase.test(w));
      return base && !/^(is|are|am|be|was|were)$/.test(base) && !texts[x.answer].includes(' ') ? typed(x, `Type ${q(base)} so that it goes with the rest. Use one word.`) : null;
    },
    plural(rng, make) {
      const x = make(rng, 3), right = x.choices[x.answer].text, [, one, many] = x.steps.join(' ').match(/one (\w+), (?:two|many) (\w+)/i) ?? [];
      return one && one !== many && right === many ? typed(x, `Type the word for more than one ${q(one)}.`) : null;
    },
    comp(rng, make) {
      const x = make(rng, 1 + Math.floor(rng() * 3)), right = x.choices[x.answer].text, base = right.match(/^(?:more|most) (\w+)$/)?.[1] ?? (/(er|est)$|^wors/.test(right) ? x.choices.map(c => c.text).sort((a, b) => a.length - b.length)[0] : null);
      return base && base !== right && base !== 'quiet' ? typed(x, `Type ${q(base)} so that it fits. You may need one more word.`) : null;
    },
  };
  function ownWords(kind, make) {
    return rng => { for (let i = 0; i < 200; i++) { const x = TYPED[kind](rng, make); if (x && SPELL.test(x.choices[x.answer].text)) return x; } };
  }

  // Every practice has two questions, or as many as can be, with something to write. This makes a chosen one into a typed one: the same question, the same record.
  // One word or mark for a gap. When more than one could fit, the question names the ones to choose from.
  const names = list => `${list.slice(0, -1).join(', ')} or ${list.at(-1)}`;
  // Three marked parts: the wrong word is shown, and the right one is typed. Only where nothing but one word can be right: a spelling, a word that sounds the same, he or him, a verb like “gived”
  function wrongPart(x) {
    const { right, code } = x.inside, wrong = x.choices[x.answer].text, parts = x.inside.parts.map(([text, i]) => i === x.answer ? `*${text}` : text).join('');
    if (!(/[shr]/.test(code) || code === 'v' && /ed$/.test(wrong)) || !/^[a-z’]+$/i.test(right + wrong)) return null;
    const { inside, ...rest } = x;
    return typed({ ...rest, sentence: parts, choices: [{ text: right }, { text: wrong, slip: x.steps[0] }], answer: 0 }, code === 'h' ? 'The underlined word sounds right, but it is the wrong word. Type the right one.' : 'The underlined word is wrong. Type it the right way.');
  }
  function written(x) {
    if (x.name === 'spot' && !x.type) return wrongPart(x);
    const texts = x.choices.map(c => c.text), marks = texts.every(t => NAMES[t] && t !== '’');
    if (x.type || x.write || x.fix || x.tap || !/___|\*/.test(x.sentence) || !(marks || texts.every(t => SPELL.test(t) && t.length <= 20))) return null;
    const asks = { 'Which is the opposite of the word with a line under it?': 'Type the opposite of', 'Which means nearly the same as the word with a line under it?': 'Type the word that means the same as' }[x.text], under = x.sentence.match(/\*([\w’-]+)/)?.[1];
    return TYPED[x.name]?.(Math.random, () => x) ?? typed(x, `${asks ? `${asks} ${q(under)}` : `${x.text.replace(/^Which (word|mark|one) (fits|goes)[^?]*\?$/, '')} Type the one that fits`}: ${names(texts.map(t => marks ? NAMES[t] : q(t)))}.`.trim());
  }
  function writeSome(items) {
    const mine = items.filter(i => i.kind === 'language' && !i.example);
    for (const i of mine) { if (mine.filter(x => x.type || x.write).length >= 2) return; const now = written(i); if (now) Object.assign(i, now); }
  }

  // ---------- The rule for a word ----------
  // For the endings with a rule: what the word was before, and what happens to it
  const DOUBLED = /([bdgmnpt])\1(ed|ing|est|er)$/;
  function rule(word, wrong) {
    let m; // only when the mistake is about the rule: “buterflies” has its ies already
    if (m = word.match(/^(.+[^aeiou])ie(d|s)$/)) return /y(e?d|e?s)$/.test(wrong) && m[1].length > 1 && !/^(untie|die|tie|lie)/.test(word) ? `${q(cap(m[1]) + 'y')} ends in y after a consonant. Change the y to i, then add e${m[2]}: ${q(word)}.` : null;
    if ((m = word.match(DOUBLED)) && !wrong.includes(m[1] + m[1]) && !/(add|egg|ebb)(ed|ing|er)$|^(summ|hamm)er$/.test(word)) return wrong.endsWith('t') && m[2] === 'ed' ? `Double the ${m[1]}, then add ed, even if you hear a t: ${q(word)}.` : `${q(cap(word.slice(0, m.index + 1)))} has a short vowel and one ${m[1]} at the end. Double the ${m[1]}, then add ${m[2]}: ${q(word)}.`;
    return null;
  }

  // Wrong spellings that a rule in language.js makes, but children do not: what they write. Here and not there, because an exam that is half done must not change.
  const CLOSER = Object.fromEntries(`caik>cak snaik>snak laik>lak shaik>shak gaim>gam sleap>slep threa>thre trea>chree knea>nee disagrea>disagre nyte>nite lyte>lite ryte>rite byke>bik smyle>smil
    stoan>ston hoam>hom boet>bote goet>gote soep>sope spune>spon mune>mon rume>rom fude>fod lamm>lam pley>plai grai>graey sayd>sed unty>untye dawter>dorter thawt>thort ayt>eigt
    berryes>berrys storyes>storys babyes>babys butterflyes>butterflys countryes>countrys puppyes>puppys ladyes>ladys cherryes>cherrys fairyes>fairys ponyes>ponys
    doctar>docta spidor>spida computor>computa computar>computa hammor>hamma hammar>hamma shouldor>shoulda shouldar>shoulda remembor>rememba remembar>rememba explorar>explora exploror>explora teachor>teacha teachar>teacha monstor>monsta monstar>monsta summor>summa
    engineor>enginear metar>meeter captane>captin captayn>captin holidai>holidey bottal>bottel littal>littel terribal>terribel circal>circel peopal>peopel
    kitton>kittin kitchon>kitchin gardon>gardin collecshon>collecshun stashon>stashun acshon>acshun speciel>speshal chayn>chane rayn>rane trayn>trane snayl>snale wayt>wate sharck>sharc roade>rowd wawk>wark writte>rite taped>tapt
    kried>cryed kaptain>capten kollection>colecshun komputer>computa kamera>camra krocodile>crocidile kolour>coler kreature>creeture kareful>cairful spidar>spyder
    kwestion>queston kwietly>quietley kwickly>quikly skwirrel>skwirel enjoi>injoy butterfli>butterflie happey>happee unhappey>unhappee badje>bage`.trim().split(/\s+/).map(x => x.split('>')));
  // What to say when the rule from language.js is about another part of the word than the mistake
  const CLOSER_WHY = Object.fromEntries(`captin: “Captain” has a weak sound at the end. It is written ain. | capten: “Captain” has a weak sound at the end. It is written ain. | enginear: In “engineer”, the sound at the end is written eer.
    chree: “Tree” starts with t, then r. | nee: “Knee” starts with a silent k. | meeter: “Metre” has one e in the middle, and it ends with re. | speshal: In “special”, the sh sound is written ci. | sharc: After r, the k sound is written k: “shark”.
    rowd: In “road”, the long o sound is written oa. | wark: “Walk” has a silent l. There is no r. | rite: “Write” starts with a silent w. | colecshun: “Collection” has a double l, and it ends with tion.
    camra: “Camera” has an e after the m. | crocidile: “Crocodile” has an o in the middle: croc-o-dile. | coler: “Colour” starts with col, and it ends with our. | creeture: In “creature”, the long e sound is written ea. | cairful: “Careful” is made from the word care.
    spyder: In “spider”, the long i sound is written i. | queston: “Question” ends with the letters tion. | quietley: Add ly to “quiet”: “quietly”. There is no e before the y. | slowley: Add ly to “slow”: “slowly”. There is no e before the y. | quickley: Add ly to “quick”: “quickly”. There is no e before the y.
    quikly: In “quickly”, the k sound is written ck. | skwirel: “Squirrel” starts with squ, and it has a double r. | injoy: “Enjoy” starts with en. | butterflie: “Butterfly” ends with y. | happee: “Happy” ends with y. | unhappee: “Unhappy” ends with y.
    enuff: In “enough”, the end is written ough, but we say uff. | choclate: “Chocolate” has an o in the middle: choc-o-late. | there: The towels belong to the children, so we write “their”. The word “there” tells us where.
    loavs: The v is right. Now add es, not just s: “loaves”. | wolvs: The v is right. Now add es, not just s: “wolves”. | leavs: The v is right. Now add es, not just s: “leaves”.`.split(/ \| |\n/).map(x => x.trim().split(/: (.*)/)));
  function closer(x) {
    const old = x.choices[x.answer].text, now = CLOSER[old];
    const right = now ? { ...x, sentence: x.sentence.split(' ').map((w, i) => i === x.answer ? w.replace(old, now) : w).join(' '), choices: x.choices.map((c, i) => i === x.answer ? { ...c, text: now } : c) } : x;
    const why = CLOSER_WHY[now ?? old], own = why?.toLowerCase().includes(x.write) ? why : rule(x.write, now ?? old);
    return { ...right, steps: own ? [own] : x.steps.map(t => t.replace(/(“[^”]+”) has a long (.) sound\. It is written ., then ., then e\./, 'In $1, the long $2 sound is written with $2, and an e at the end.')) };
  }

  // ---------- Slips that the first files do not give ----------
  const strip = w => w.replace(/^“|[.,?!”]+$/g, '');
  function fillSlips(id, x) {
    if (id === 'end' && x.sentence) return { ...x, choices: x.choices.map((c, i) => i === x.answer ? c : { ...c, slip: /[,!]/.test(c.text) ? ends[c.text] : x.choices[x.answer].text === '!' ? c.text === '?' ? 'It is not asking. It shows a strong feeling.' : 'A full stop is too calm for a strong feeling.' : ends[x.choices[x.answer].text] }) };
    if (id === 'cap' && x.tap) return { ...x, choices: x.choices.map((c, i) => i === x.answer ? c : { ...c, slip: /^[A-Z]/.test(c.text) ? `${q(c.text)} has its capital letter already.` : `${q(cap(c.text))} is not the name of one special person, place or day, so it keeps its small letter.` }) };
    if (id === 'apos' && !x.sentence) { // whole sentences: the word that is not the same as in the right one
      const right = x.choices[x.answer].text.split(' ');
      return { ...x, choices: x.choices.map(c => { const at = c.text.split(' ').findIndex((w, n) => w !== right[n]); return !/^Look at |needs an apostrophe\.$/.test(c.slip) ? c : /needs an apostrophe/.test(c.slip) ? { ...c, slip: needs(c.slip.match(/“([^”]+)”/)[1]) } : { ...c, slip: wrongWord(strip(c.text.split(' ')[at]), strip(right[at])) }; }) };
    }
    return x;
  }
  const SHORT_FOR = { 't': 'not', 're': 'are', 'll': 'will', 've': 'have', 'm': 'am', 'd': 'would' };
  // “Lizards” → why it is “lizard’s”
  const needs = right => wrongWord(right.replace('’', ''), right);
  function wrongWord(w, right) {
    const end = right.split('’')[1], long = SHORT_FOR[end] ?? (/^(it|that|he|she|there|what|who|where|here|let)$/i.test(right.split('’')[0]) ? 'is' : null);
    if (!long) return LANGUAGE_WHY.owners(w, right);
    return !w.includes('’') ? `${q(cap(w))} needs an apostrophe where letters of ${q(long)} fell out: ${q(right)}.` : `In ${q(w)} the apostrophe is in the wrong spot. It stands where letters of ${q(long)} fell out: ${q(right)}.`;
  }

  // ---------- Putting it together ----------
  const PASSAGE = { apos: apostrophes, speech };
  for (const kind of [...LANGUAGE.KINDS, ...LANGUAGE_2.KINDS, ...LANGUAGE_3.KINDS, ...LANGUAGE_4.KINDS]) {
    const { id, make } = kind, top = Math.max(...kind.levels ?? [3]), own = TYPED[id] && ownWords(id, make);
    kind.make = (rng, wanted) => {
      const level = Math.min(wanted, top);
      if (level >= 3 && (own || id === 'end') && rng() < .5) return id === 'end' ? mark(rng) : own(rng);
      if (level >= 3 && PASSAGE[id] && rng() < .5) return PASSAGE[id](rng, level);
      return /^spfi/.test(id) ? closer(make(rng, level)) : fillSlips(id, make(rng, level));
    };
  }

  // ---------- The screen ----------
  const NAMES = { '’': 'apostrophe', '.': 'full stop', ',': 'comma', '?': 'question mark', '!': 'exclamation mark' };
  const press = (text, key) => key === 'back' ? text.slice(0, -1) : (text + (key === 'space' ? ' ' : key)).slice(0, 20);
  const keys = () => KEYBOARD.letters('press', { apostrophe: '’', below: `${['.', ',', '?', '!'].map(k => KEYBOARD.key('press', k, NAMES[k])).join('')}<button class="space" data-press="space">Space</button>` });
  const sentence = (x, word) => `<p class="paper ${x.sentence.length > 90 || x.text.length + x.sentence.length > 125 ? 'story' : ''}">${x.sentence.replace(/\*([\w’-]+)/, '<u>$1</u>').replace(/(\S*)___(\S*)/, `<span>$1<span class="slot">${word}</span>$2</span>`)}${x.sentence.includes('___') ? '' : ` <span class="slot">${word}</span>`}</p>`; // no gap: the word goes behind the sentence
  const tidy = (text = '') => text.trim().replace(/ +/g, ' ').replaceAll("'", '’').toLowerCase(), good = (x, text) => tidy(text) === tidy(x.choices[x.answer].text), same = (a, b) => tidy(a) === tidy(b);
  // A word where a mark should be, or the other way round
  const otherKind = (given, right) => /[.,?!]/.test(right) ? /[a-z]/i.test(given) ? 'A mark goes here, not a word.' : null : /^[^a-z]+$/i.test(given) ? 'A word goes here, not a mark.' : null;
  // What is wrong with the letters, without the right word. Nothing when it is more than one or two letters: that is another word, not a slip
  function letterHint(given, wanted) {
    const a = tidy(given), b = tidy(wanted), least = Math.min(a.length, b.length);
    if (a === b) return null;
    if (a.replace(/’/g, '') === b.replace(/’/g, '')) return `The letters are right. ${!b.includes('’') ? 'But this word has no apostrophe.' : a.includes('’') ? 'But the apostrophe is in the wrong place.' : 'But an apostrophe is missing.'}`;
    let front = 0, back = 0;
    while (front < least && a[front] === b[front]) front++;
    while (back < least - front && a.at(-1 - back) === b.at(-1 - back)) back++;
    const extra = a.length - front - back, missing = b.length - front - back, start = front === 0 ? '' : ` This part is right: ${q(a.slice(0, front))}.`;
    const shown = (n, mark = a.slice(front, front + n)) => q(`${a.slice(0, front)}<b class="odd">${mark}</b>${a.slice(front + n)}`); // the word as it was typed, with the place marked: nobody has to count letters
    if (extra === 0 && missing === 1) return b[front] === ' ' ? 'There are two words. Put a space between them.' : `One letter is missing here: ${shown(0, '_')}.`;
    if (extra === 1 && missing === 0) return a[front] === ' ' ? 'It is one word. There is no space in it.' : `There is one letter too many: ${shown(1)}.`;
    if (b.length > 2 && extra === 1 && missing === 1) return `This letter is not right: ${shown(1)}.`;
    if (b.length > 2 && extra === 2 && missing === 2 && a[front] === b[front + 1] && a[front + 1] === b[front]) return `These two letters have changed places: ${shown(2)}.`;
    return Math.max(extra, missing) <= 2 && b.length > 4 ? `Only one or two letters are not right.${start}` : null;
  }
  // What to say about a wrong answer
  function result(x) {
    const right = x.choices[x.answer].text, mine = tidy(x.given), known = x.choices.find(c => tidy(c.text) === mine);
    const slip = known?.slip ?? (!mine ? '' : otherKind(mine, right) ?? (tidy(right).replace('’', '') === mine.replace('’', '') ? 'The letters are right. Look at the apostrophe.' : letterHint(mine, right) ? `Look at the letters again: ${q(right)}.` : ''));
    return `<p class="verdict again">${x.given ? `You typed “${x.given}”. ` : ''}The answer is ${NAMES[right] ? `the ${NAMES[right]}` : q(right)}.</p>${slip ? `<p class="slip">${slip}</p>` : ''}`;
  }
  return { press, keys, sentence, good, same, result, otherKind, letterHint, NAMES, rule, writeSome, PASSAGE };
})();

if (typeof module !== 'undefined') module.exports = LANGUAGE_TYPE;
