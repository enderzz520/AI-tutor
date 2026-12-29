// Nine more kinds of English questions: apostrophes, whole sentences, commas in a list, speech marks, joining words, a/an and each/some,
// words that sound the same, words that compare, and odd plurals. For the daily practice (see topics.js) and language.html.
// The sentences are in language-data-2.js. A question looks the same as in language.js.
// levels: the levels a kind has, when they are not 1, 2 and 3. The sentences of level 4 are in language-more-2.js, and those of level 1 of apos and speech (D.first) in language-more-4.js.
// Without that file (exam.html) level 1 of these two gives level 2.
if (typeof module !== 'undefined') Object.assign(globalThis, { LANGUAGE: require('./language.js'), LANGUAGE_DATA_2: require('./language-data-2.js') });
const LANGUAGE_2 = (() => {
  const { oneOf, shuffle, choose, gap, finish, cap, low } = LANGUAGE.tools, D = LANGUAGE_DATA_2;
  const WHICH = 'Which sentence is written correctly?';
  // The right sentence and three wrong ones. Two wrong ones that look the same count once.
  function sentences(rng, topic, right, wrong, steps, { text = WHICH, keys = [right] } = {}) {
    const all = wrong.filter((w, i) => wrong.findIndex(v => v.text === w.text) === i);
    return { topic, text, picture: '', sentence: '', ...choose(rng, [{ text: right }, ...all.slice(0, 3)]), keys, steps };
  }

  // ---------- Apostrophes ----------
  const LONG = { 'can’t': 'cannot', 'That’s': 'that is', 'don’t': 'do not', 'They’re': 'they are', 'isn’t': 'is not', 'We’re': 'we are', 'You’ll': 'you will' };
  // The word with its apostrophe left out, and in every other place after the first letter
  function misplaced(word) {
    const letters = word.replace('’', '');
    return [letters, ...[...letters].slice(1).map((_, i) => `${letters.slice(0, i + 1)}’${letters.slice(i + 1)}`), letters + '’'].filter(w => w !== word);
  }
  // Level 4: three words in one sentence, and each wrong sentence has one of them wrong
  const NOT_WHOLE = { 'can’t': 'cannot', 'won’t': 'will not' }, REST = { re: 'are', ll: 'will', ve: 'have', m: 'am', s: 'is', d: 'would' };
  const isShort = w => /’(re|ll|ve|m|t|d)$|^(it|she|he|that|there)’s$/i.test(w);
  function because(word) {
    const [, start, end] = word.match(/^(.*)’(\w*)$/) ?? [], many = /^(children|women|men)’s$/.test(word);
    const long = NOT_WHOLE[word.toLowerCase()] ?? (word.endsWith('n’t') ? `${word.slice(0, -3).toLowerCase()} not` : end && (end !== 's' || /^(it|she|he|that|there)$/i.test(start)) ? `${start === 'I' ? 'I' : start.toLowerCase()} ${REST[end]}` : null);
    return start === undefined ? /^(sees|knows)$/.test(word) ? `“${cap(word)}” tells us what happens. No apostrophe.` : `“${cap(word)}” just means more than one. No apostrophe.`
      : long ? `“${cap(word)}” is short for “${long}”.`
      : many ? `“${cap(start)}” is more than one already, so we add ’s.` : end ? `“${cap(word)}”: one owner, so we write ’s.` : `“${cap(word)}”: more than one owner, so ’ goes after the s.`;
  }
  function threeWords(rng) {
    const line = oneOf(rng, D.apos), spots = [...line.matchAll(/\[([^|\]]+)\|([^\]]+)\]/g)].map(m => [m[1], m[2]]), write = wrong => { let n = 0; return line.replace(/\[([^|\]]+)\|([^\]]+)\]/g, (_, a, b) => n++ === wrong ? b : a); };
    const right = write(-1), why = spots.map(([a]) => because(a));
    return sentences(rng, spots.filter(([a]) => isShort(a)).length > 1 && !spots.some(([a]) => a.includes('’') && !isShort(a)) ? 'mt_IntmJBg4VQ' : spots.some(([a]) => /s’$|^(children|women|men)’s$/i.test(a)) ? 'mt_HdI1y5KsBl' : 'mt_mKAZTqItRG', right, spots.map(([, wrong], i) => ({ text: write(i), slip: `Look at “${wrong}” again.` })), why);
  }
  function apostrophe(rng, level) {
    if (level === 4) return threeWords(rng);
    const easy = level === 1 && D.first || D;
    const hard = level === 3 && D.hardShort;
    if (level < 3 && rng() < .6 || hard && rng() < .4) {
      const line = oneOf(rng, hard || easy.short), [none, ...moved] = misplaced(line.match(/\[(.+)\]/)[1]);
      const q = gap(rng, line.replace(']', `|${[none, ...shuffle(rng, moved.slice(-3)).slice(0, 2)].join('|')}]`)), [long, left] = q.note.split(' | ');
      return finish(q, 'mt_IntmJBg4VQ', `“${cap(q.right)}” is short for “${long}”. The apostrophe is where ${left.length > 1 ? `“${left}” is` : `the ${left} is`} left out.`);
    }
    if (level < 3 || rng() < .5) {
      const line = oneOf(rng, level < 3 ? easy.owner : D.owners), right = line.match(/\[(.+)\]/)[1], one = right.replace(/’s$|s’$/, '');
      const q = gap(rng, line.replace(/\[.+\]/, `[${[right, ...[`${one}s`, `${one}’s`, `${one}s’`, `${one}s’s`].filter(w => w !== right)].join('|')}]`)), [who, what] = q.note.split(', ');
      q.text = `The ${what} belong${what.endsWith('s') ? '' : 's'} to ${who}. Which word fits in the gap?`;
      return level < 3 ? finish(q, 'mt_mKAZTqItRG', `There is just one owner: ${one}. We write the owner and then ’s.`)
        : finish(q, 'mt_HdI1y5KsBl', `There is more than one owner: ${one}s. The word has its s, so we just put ’ after it.`);
    }
    const word = s => s.match(/\S+’\S+/)[0], starred = s => s.match(/\*(\w+)/)[1], clean = s => s.replace('*', '').split(' :: ')[0];
    const [m1, m2] = shuffle(rng, D.marked), [u1, u2, u3] = shuffle(rng, D.unmarked);
    const none = s => s.endsWith('v') ? `“${starred(s)}” tells us what happens. It needs no apostrophe.` : `“${starred(s)}” just means more than one. It needs no apostrophe.`;
    const missing = s => ({ text: s.replace('’', ''), slip: `“${word(s)}” needs an apostrophe.` }), extra = s => ({ text: clean(s).replace(starred(s), w => `${w.slice(0, -1)}’s`), slip: none(s) });
    const owned = rng() < .5, right = owned ? m1 : clean(u3);
    const why = !owned ? none(u3) : LONG[word(m1)] ? `“${word(m1)}” is short for “${LONG[word(m1)]}”. The apostrophe is where letters are left out.`
      : `“${word(m1)}” tells us who owns the ${m1.split('’s ')[1].split(' ')[0]}, so it needs an apostrophe.`;
    return sentences(rng, 'mt_mKAZTqItRG', right, [missing(m2), extra(u1), extra(u2)], [why], { keys: [right, m2, clean(u1), clean(u2)] });
  }

  // ---------- Whole sentences ----------
  const STOP = 'There are two sentences here. The first one needs a full stop.', CAPITAL = 'The second sentence needs a capital letter.', COMMA = 'A comma cannot join two sentences. The first one needs a full stop.';
  const NAME = /^(Ben|Tom|Sam|Max|Emma|Jack|Grace|Ruby|Dad|Mum|Grandma|Grandpa|I) /, inside = s => NAME.test(s) ? s : low(s);
  const ONE = { text: 'Which one is written correctly?' };
  function whole(rng, level) {
    if (level === 1) {
      const right = oneOf(rng, D.whole), wrong = shuffle(rng, Object.entries(D.pieces)).map(([slip, list]) => ({ text: oneOf(rng, list), slip }));
      return sentences(rng, 'mt_wtbCz5hBdw', right, wrong, ['It tells us who or what, and it tells us something about them. So it is a whole sentence.'], { text: 'Which one is a whole sentence?' });
    }
    if (level === 4 && D.three4 && rng() < .5) { // three sentences, and one wrong end or start
      const three = oneOf(rng, D.three4).split(' | '), [a, b, c] = three, open = s => s.slice(0, -1), after = x => `“${x}” is a whole sentence. It needs a full stop at the end.`;
      return sentences(rng, 'mt_QEr24lqzvH', three.join(' '), shuffle(rng, [{ text: `${open(a)}, ${inside(b)} ${c}`, slip: `A comma cannot join two sentences. ${after(open(a))}` }, { text: `${a} ${open(b)} ${inside(c)}`, slip: after(open(b)) }, { text: `${a} ${open(b)}, ${inside(c)}`, slip: `A comma cannot join two sentences. ${after(open(b))}` },
        ...(NAME.test(b) ? [] : [{ text: `${a} ${low(b)} ${c}`, slip: `“${b.split(' ')[0]}” starts a new sentence, so it needs a capital letter.` }])]), ['There are three sentences here. Read them one at a time and stop after each one.', `They start with “${a.split(' ')[0]}”, “${b.split(' ')[0]}” and “${c.split(' ')[0]}”.`], ONE);
    }
    if (level === 4) {
      const [a, b, c, d] = oneOf(rng, D.four).split(' | '), one = `${a} ${b}`, two = `${c} ${d}`, alone = x => `“${cap(x)}” is not a whole sentence.`;
      return sentences(rng, 'mt_wtbCz5hBdw', `${one} ${two}`, shuffle(rng, [{ text: `${a}. ${cap(b)} ${two}`, slip: alone(b) }, { text: `${one} ${c}. ${cap(d)}`, slip: alone(d) }, { text: `${one.slice(0, -1)}, ${inside(two)}`, slip: COMMA }, { text: `${one.slice(0, -1)} ${inside(two)}`, slip: STOP }]),
        [`“${cap(b.split(' ')[0])}” joins the second part to “${a}”.`, `“${two}” is a new sentence. “${cap(d.split(' ')[0])}” joins its two parts.`], ONE);
    }
    const [a, b, c] = oneOf(rng, level === 2 ? D.two : D.three).split(' | '), first = level === 2 ? a.slice(0, -1) : `${a} ${b.slice(0, -1)}`, second = level === 2 ? b : c;
    const right = `${first}. ${second}`;
    const joined = shuffle(rng, [{ text: `${first} ${inside(second)}`, slip: STOP }, { text: `${first}. ${low(second)}`, slip: CAPITAL }, { text: `${first}, ${inside(second)}`, slip: COMMA }]);
    if (level === 2) return sentences(rng, 'mt_QEr24lqzvH', right, joined, [`“${first}.” is one sentence. “${second}” is another one.`, 'Each sentence has its own capital letter and full stop.'], ONE);
    const word = b.split(' ')[0];
    return sentences(rng, 'mt_wtbCz5hBdw', right, [{ text: `${a}. ${cap(b)} ${c}`, slip: `“${cap(b)}” is not a whole sentence.` }, ...joined],
      [`“${cap(b)}” cannot stand alone. The word “${word}” joins it to “${a}”.`, `“${second}” is a new sentence.`], ONE);
  }

  // ---------- Commas in a list ----------
  function commas(rng, level) {
    const parts = oneOf(rng, D.list[level - 1]).split(' | '), after = parts.pop(), article = parts[0].match(/ an?$/);
    const before = article ? parts[0].slice(0, article.index) : parts[0], things = parts.slice(1).map(t => article ? `${/^[aeiou]/.test(t) ? 'an' : 'a'} ${t}` : t), last = things.at(-1);
    const write = (list, start = ' ', and = ' and ') => `${before}${start}${list}${and}${last}${after === '.' ? '' : ' '}${after}`, front = things.slice(0, -1);
    const right = write(front.join(', '));
    return sentences(rng, 'mt_ntqNLHsj5n', right, shuffle(rng, [
      { text: write(front.join(' ')), slip: `It needs a comma after “${front[0]}”.` },
      { text: write(front.join(', '), ', '), slip: 'It does not need a comma before the list starts.' },
      { text: write(front.join(', '), ' ', ' and, '), slip: 'It does not need a comma after “and”.' },
      ...(front.length > 2 ? [{ text: write(`${front[0]} ${front.slice(1).join(', ')}`), slip: `It needs a comma after “${front[0]}”.` }] : []),
    ]), [`There are ${things.length} things in the list. We put a comma between them.`, 'Before the last one, we use “and”.']);
  }

  // ---------- Speech marks ----------
  const AROUND = 'The speech marks must go around the words that were said, and nothing else.', NONE = 'It needs speech marks around the words that were said.', OPEN = 'The speech marks open, but they do not close.';
  function speech(rng, level) {
    if (level === 4) {
      const [a, b, c] = oneOf(rng, D.speechNew).split(' | '), mark = a.at(-1), name = { ',': 'comma', '?': 'question mark', '!': 'exclamation mark' }[mark], right = `“${a}” ${b} “${c}”`;
      return sentences(rng, null, right, [{ text: `“${a.slice(0, -1)}” ${b.slice(0, -1)}${mark} “${c}”`, slip: `The ${name} belongs to the words that were said, so it goes inside the speech marks.` },
        ...shuffle(rng, [{ text: `“${a} ${b} ${c}”`, slip: AROUND }, { text: `“${a}” ${b} “${c}`, slip: 'The speech marks after the last word are missing.' }, { text: `${a} “${b}” ${c}`, slip: AROUND }])],
        ['Two parts are said, so there are two pairs of marks.', `The ${name} goes inside. The words “${b.slice(0, -1)}” stay outside.`]);
    }
    const line = oneOf(rng, level < 3 ? (level === 1 && D.first || D).speech : [...D.speechFirst, ...D.speechTwo, ...D.told]), [a, b, c] = line.split(' | '), topic = null, all = line.replaceAll(' | ', ' ');
    if (D.told.includes(line)) {
      const slip = 'It only tells us about what was said, so it needs no speech marks.', start = a.replace(/ that$/, '');
      return sentences(rng, topic, all, [{ text: `${a} “${b}”`, slip }, { text: `“${a}” ${b}`, slip }, { text: `${start} “that ${b}”`, slip }], ['“That” shows that we are told about the words. They are not the very words that were said, so there are no speech marks.']);
    }
    const said = `These are the words that were said: “${(level < 3 ? a : c ? `${a} ${c}` : b).replace(/,$/, '.')}”`, steps = [said, 'The speech marks go around those words.'];
    if (c) return sentences(rng, topic, `“${a}” ${b} “${c}”`, shuffle(rng, [{ text: `“${all}”`, slip: AROUND }, { text: all, slip: NONE }, { text: `“${a}” ${b} ${c}`, slip: 'The last words were said too, so they need speech marks.' }, { text: `${a} “${b}” ${c}`, slip: AROUND }]),
      [said, `The words “${b.replace(/,$/, '')}” were not said, so the speech marks close before them and open again after them.`]);
    const right = level < 3 ? `“${a}” ${b}` : `${a} “${b}”`, swapped = level < 3 ? `${a} “${b}”` : `“${a}” ${b}`, open = right.slice(0, right.lastIndexOf('”')) + right.slice(right.lastIndexOf('”') + 1);
    return sentences(rng, topic, right, shuffle(rng, [{ text: `“${all}”`, slip: AROUND }, { text: all, slip: NONE }, { text: swapped, slip: AROUND }, { text: open, slip: OPEN }]), steps);
  }

  // ---------- Choose the word for the gap ----------
  const say = q => `“${NAME.test(q.right + ' ') ? q.right : low(q.right)}”`;
  // The note after :: is a code and a clue, or the explanation itself.
  const explain = (q, codes) => { const [, code, clue] = q.note.match(/^(\S+) ?(.*)$/); return codes[code] ? `${codes[code](clue)}, so we use ${say(q)}.` : q.note; };

  const JOIN = { x: () => 'The second part is a surprise or a difference', b: () => 'The second part tells us why', s: () => 'The second part tells us what happened because of the first part', o: () => 'We choose between two things', '+': () => 'The second part adds one more thing' };
  function joining(rng, level) {
    const q = gap(rng, oneOf(rng, D.conj[level - 1])), word = low(q.right);
    return finish(q, word === 'and' ? 'mt_YXVQaufkKO' : ['but', 'because', 'so'].includes(word) ? 'mt_wq-1OJ_8s5' : 'mt_B8JOz79O6t', explain(q, JOIN));
  }
  const COUNT = { v: w => `“${cap(w)}” starts with a vowel sound`, c: w => `“${cap(w)}” does not start with a vowel sound`, 1: w => `“${cap(w)}” is just one`, '+': w => `“${cap(w)}” means more than one`, u: w => `We cannot count “${w}” one by one` };
  const articles = (rng, level) => { const q = gap(rng, oneOf(rng, D.art[level - 1])); return finish(q, 'mt_RioBUxHz1X', explain(q, COUNT)); };
  function sameSound(rng, level) {
    const q = gap(rng, oneOf(rng, D.homo[level - 1]));
    return finish(q, 'mt_37QCuGOxFe', explain(q, { x: long => `We can say “${long}” here` }));
  }
  const SIZE = { 2: () => '“Than” compares two things', 3: words => `“${cap(words)}” tells us there are more than two`, ever: () => '“Ever” means out of all of them', how: word => `The word tells us how it is done. It goes with “${word}”` };
  const comparing = (rng, level) => { const q = gap(rng, oneOf(rng, D.comp[level - 1])); q.text = 'What fits in the gap?'; return finish(q, null, explain(q, SIZE)); };
  function plural(rng, level) {
    const q = gap(rng, oneOf(rng, D.plural[level - 1])), [, one, many] = q.note.match(/^(\w+), (\w+)$/) ?? [];
    return finish(q, 'mt_nFBLNoChD0', !one ? q.note : one === many ? `One ${one}, two ${many}. The word does not change.` : `One ${one}, two ${many}.`);
  }

  // codes, topics: see language.js. A topic of null is a point that is not on the map. missing says what it is.
  const KINDS = [
    { id: 'apos', name: '撇号', levels: [1, 2, 3, 4], codes: ['AC9E3LA11'], topics: ['mt_IntmJBg4VQ', 'mt_mKAZTqItRG', 'mt_HdI1y5KsBl'], make: apostrophe },
    { id: 'sent', name: '完整句子和断句', levels: [1, 2, 3, 4], codes: ['AC9E1LA06', 'AC9E1LA10', 'AC9E2LA06'], topics: ['mt_wtbCz5hBdw', 'mt_QEr24lqzvH'], make: whole },
    { id: 'list', name: '列举的逗号', codes: ['AC9E2LA10'], topics: ['mt_ntqNLHsj5n'], make: commas },
    { id: 'speech', name: '引号', levels: [1, 2, 3, 4], codes: ['AC9E4LA07', 'AC9E4LA12'], topics: [null], missing: '星图上没有“引号（直接引语）”', make: speech },
    { id: 'conj', name: '连词', levels: [1, 2, 3, 4], codes: ['AC9E2LA06', 'AC9E4LA06'], topics: ['mt_YXVQaufkKO', 'mt_wq-1OJ_8s5', 'mt_B8JOz79O6t'], make: joining },
    { id: 'art', name: '名词前的小词（a、this、each、many）', codes: ['AC9E2LA07'], topics: ['mt_RioBUxHz1X'], make: articles },
    { id: 'homo', name: '读音相同的词', levels: [1, 2, 3, 4], codes: ['AC9E3LA11', 'AC9E3LY12'], topics: ['mt_37QCuGOxFe'], make: sameSound },
    { id: 'comp', name: '比较的词', codes: ['AC9E2LA07', 'AC9E3LY10'], topics: [null], missing: '星图上没有“比较级和最高级”', make: comparing },
    { id: 'plural', name: '不规则复数', codes: ['AC9E1LY15', 'AC9E2LY11'], topics: ['mt_nFBLNoChD0'], make: plural },
  ];
  return { KINDS };
})();

if (typeof module !== 'undefined') module.exports = LANGUAGE_2;
