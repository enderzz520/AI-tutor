// English questions: spelling, verbs, sentence ends, capital letters, kinds of words, pronouns and prepositions.
// The sentences are in language-data.js. Used by the daily practice and by language.html.
//
// LANGUAGE.KINDS[i].make(rng, level) gives one question. level: 1 = start of Year 2, 2 = end of Year 2, 3 = Year 3, 4 = harder than Year 3.
// Only kinds with 4 in their levels have level 4. Its sentences are in language-more.js.
//   text      what the child has to do
//   picture   a drawing that goes with the sentence, or ''
//   sentence  the sentence. ___ is the gap, and *word is underlined. '' when the choices are whole sentences
//   choices   [{ text }], and answer is the place of the right one. A choice can have a name (for . ? ! ,) or a slip: what is wrong with it
//   tap       true when the choices are the words of the sentence, in order
//   write     the right spelling. The word at place answer is the wrong one. With tap the child looks for it first
//   steps     why, one line at a time
//   keys      the right sentences this question is made from. Two questions with the same key must not be in one practice
//   topic     the knowledge point (mt_…) in github.com/withmarbleapp/os-taxonomy, commit d0e6832, data/topics.json
if (typeof module !== 'undefined') Object.assign(globalThis, { LANGUAGE_DATA: require('./language-data.js'), WORD_GROUPS: require('./words.js').WORD_GROUPS });
const LANGUAGE = (() => {
  const int = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
  const oneOf = (rng, list) => list[int(rng, 0, list.length - 1)];
  function shuffle(rng, list) {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) { const j = int(rng, 0, i); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const cap = s => s[0].toUpperCase() + s.slice(1), low = s => s[0].toLowerCase() + s.slice(1);
  const bare = word => word.replace(/^\*|[.,?!]+$/g, '');
  const D = LANGUAGE_DATA;
  // The right choice first, then the wrong ones, put in any order.
  function choose(rng, list) {
    const choices = shuffle(rng, list.map(c => typeof c === 'string' ? { text: c } : c));
    const first = typeof list[0] === 'string' ? list[0] : list[0].text;
    return { choices, answer: choices.findIndex(c => c.text === first) };
  }
  // [question >>] sentence [:: note]
  function parts(line) {
    const [front, note = ''] = line.split(' :: '), [sentence, ask = ''] = front.split(' >> ').reverse();
    return { ask, sentence, note };
  }

  // ---------- Spelling ----------
  // Ways to spell a word wrong that still read like the word. A double letters, B consonants, C vowels, D weak endings, E endings, F silent letters.
  // [group, which letters, what they turn into, why]. $w is the word and $1 comes from the letters.
  const SLIPS = [
    ['A', /([bdfglmnprst])\1(?!(ed|ing|est)$)/, ['$1'], '“$w” has a double $1.'],
    ['B', /ck/, ['k'], 'In “$w”, the k sound is written ck.'],
    ['B', /tch/, ['ch'], 'In “$w”, the ch sound is written tch.'],
    ['B', /(?<!ba)dge/, ['ge'], 'In “$w”, the j sound is written dge.'],
    ['B', /ph/, ['f'], 'In “$w”, the f sound is written ph.'],
    ['B', /c(?=[iey])(?!ial)/, ['s'], 'In “$w”, the s sound is written c.'],
    ['B', /^c(?=[aloru])/, ['k'], 'In “$w”, the k sound is written c.'],
    ['B', /g(?=i[ac])/, ['j'], 'In “$w”, the j sound is written g.'],
    ['B', /qu/, ['kw'], 'In “$w”, the kw sound is written qu.'],
    ['B', /(?<=ou|ur)s(?=e$)/, ['c'], 'In “$w”, the s sound is written s.'],
    ['C', /(?<=^[a-z]{1,2})a([kmnt])e$/, ['ai$1'], '“$w” has a long a sound. It is written a, then $1, then e.'],
    ['C', /ai([lnt])$/, ['a$1e', 'ay$1'], 'In “$w”, the long a sound is written ai.'],
    ['C', /ay$/, ['ai', 'ey'], 'In “$w”, the long a sound at the end is written ay.'],
    ['C', /ee/, ['ea'], 'In “$w”, the long e sound is written ee.'],
    ['C', /ea(?=ch|n$|f$|g)/, ['ee'], 'In “$w”, the long e sound is written ea.'],
    ['C', /(?<=^[a-z]{1,3})i([kl])e$/, ['y$1e'], 'In “$w”, the long i sound is written with i, and an e at the end.'],
    ['C', /(?<!e)ight$/, ['ite', 'yte'], 'In “$w”, the long i sound is written igh.'],
    ['C', /o([mn])e$/, ['oa$1'], '“$w” has a long o sound. It is written o, then $1, then e.'],
    ['C', /oa([dtp])$/, ['o$1e', 'oe$1'], 'In “$w”, the long o sound is written oa.'],
    ['C', /(?<=[nl])ow$/, ['o'], 'In “$w”, the o sound at the end is written ow.'],
    ['C', /oo([dmn])$/, ['u$1e'], 'In “$w”, the long oo sound is written oo.'],
    ['C', /(?<=r)ew$/, ['oo'], 'In “$w”, the oo sound is written ew.'],
    ['C', /ir(?=[ds])/, ['ur', 'er'], 'In “$w”, the er sound is written ir.'],
    ['C', /ur(?=[ns])/, ['er', 'ir'], 'In “$w”, the er sound is written ur.'],
    ['C', /er$(?<=^her)/, ['ur', 'ir'], 'In “$w”, the er sound is written er.'],
    ['C', /(?<=^[a-z]{1,2})ou(?=[ds])/, ['ow'], 'In “$w”, the ow sound is written ou.'],
    ['C', /ow(?=n)/, ['ou'], 'In “$w”, the ow sound is written ow.'],
    ['C', /oi/, ['oy'], 'In “$w”, the oy sound is written oi.'],
    ['C', /oy$/, ['oi'], 'In “$w”, the oy sound at the end is written oy.'],
    ['D', /(?<=[a-z]{3})(?<!daught)er$/, ['or', 'ar'], '“$w” has a weak sound at the end. It is written er.'],
    ['D', /(?<=[a-z]{3})or$/, ['er', 'ar'], '“$w” has a weak sound at the end. It is written or.'],
    ['D', /(?<=[a-z]{3})ar$/, ['er'], '“$w” has a weak sound at the end. It is written ar.'],
    ['D', /(?<=[a-z]{3})our/, ['er'], '“$w” has a weak sound that is written our.'],
    ['D', /(?<=[bcgkptz])le$/, ['el', 'al'], '“$w” ends with the letters le.'],
    ['D', /(?<=m)el$/, ['al', 'le'], '“$w” ends with the letters el.'],
    ['D', /al$/, ['el'], '“$w” ends with the letters al.'],
    ['D', /(?<=h|t|d)en$/, ['in', 'on'], '“$w” has a weak sound at the end. It is written en.'],
    ['D', /(?<=[gs])on$/, ['en', 'in'], '“$w” has a weak sound at the end. It is written on.'],
    ['D', /c?ture$/, ['chure'], '“$w” ends with the letters ture.'],
    ['D', /(?<=s)tion$/, ['chun'], '“$w” ends with the letters tion.'],
    ['D', /(?<=[ac])tion$/, ['shun', 'shon'], '“$w” ends with the letters tion.'],
    ['D', /ous$/, ['us'], '“$w” ends with the letters ous.'],
    ['D', /(?<=[a-z]{3}[pbt])y$/, ['ey'], '“$w” ends with y, not ey.'],
    ['E', /(?<=[aeiou])([bdgmnpt])\1(ed|ing|est)$/, ['$1$2'], 'The vowel is short, so double the $1 before $2: “$w”.'],
    ['E', /pped$/, ['pt'], 'It already happened, so it ends with ed, even if you hear a t.'],
    ['E', /(?<=[^p][pk]|ck|s|sh|ch)ed$/, ['t'], 'It already happened, so it ends with ed, even if you hear a t.'],
    ['E', /(?<=[^td][td])ed$/, ['id'], 'It already happened, so it ends with ed, not id.'],
    ['E', /(?<=en|er)ed$/, ['d'], 'It already happened, so it ends with ed, even if you hear a d.'],
    ['E', /(?<=^[a-z]{1,2}[aeiou][kdn])ing$/, ['eing'], 'Drop the e before you add ing: “$w”.'],
    ['E', /ied$/, ['yed'], 'Change the y to i before you add ed: “$w”.'],
    ['E', /ies$/, ['ys', 'yes'], 'Change the y to i before you add es: “$w”.'],
    ['E', /(?<=x|sh)es$/, ['s'], 'After x or sh, add es: “$w”.'],
    ['E', /oes$/, ['os'], 'Add es to make “$w”.'],
    ['E', /ves$/, ['vs', 'fes'], 'The f at the end changes to v, and then we add es: “$w”.'],
    ['E', /ful$/, ['full'], 'The ending ful has only one l.'],
    ['E', /less$/, ['les'], 'The ending less has a double s.'],
    ['E', /(?<=[kw])ly$/, ['ley'], 'Add ly to make “$w”.'],
    ['E', /^dis/, ['diss'], 'The beginning dis has only one s.'],
    ['F', /^kn/, ['n'], '“$w” starts with a silent k.'],
    ['F', /^wr/, ['r'], '“$w” starts with a silent w.'],
    ['F', /mb$/, ['m', 'mm'], '“$w” ends with a silent b.'],
    ['F', /alk$/, ['awk'], '“$w” has a silent l.'],
    ['F', /^wh/, ['w'], '“$w” has a silent h after the w.'],
  ];
  // Words with a hard place of their own: [group, wrong, why].
  const TRICKY = {
    write: ['A', 'writte', '“$w” has only one t.'], untie: ['C', 'unty', '“$w” ends with ie, like tie.'],
    badge: ['B', 'badje', 'In “$w”, the j sound is written dge.'], shark: ['B', 'sharck', 'After r, the k sound is written k, not ck: “$w”.'],
    road: ['C', 'roade', 'In “$w”, the long o sound is written oa. There is no e at the end.'],
    said: ['C', 'sayd', '“$w” has ai in the middle.'], they: ['C', 'thay', 'In “$w”, the long a sound is written ey.'],
    what: ['C', 'whot', 'In “$w”, the short o sound is written with an a.'],
    grey: ['C', 'grai', 'In “$w”, the long a sound is written ey.'], metre: ['D', 'metar', '“$w” ends with the letters tre.'],
    because: ['C', 'becos', 'In “$w”, the short o sound is written au.'], people: ['C', 'peeple', 'In “$w”, the long e sound is written eo.'],
    different: ['F', 'diffrent', '“$w” has an e after the double f.'], believe: ['C', 'beleive', 'In “$w”, the i comes before the e.'],
    special: ['B', 'speshal', 'In “$w”, the sh sound is written ci.'], eight: ['C', 'ayt', 'In “$w”, the long a sound is written eigh.'],
    neighbour: ['C', 'naybour', 'In “$w”, the long a sound is written eigh.'], daughter: ['C', 'dawter', 'In “$w”, the or sound is written augh.'],
    thought: ['C', 'thawt', 'In “$w”, the or sound is written ough.'], enough: ['B', 'enuff', 'In “$w”, the f sound is written gh.'],
    rebuild: ['F', 'rebild', '“$w” has a silent u.'], favourite: ['F', 'favrite', '“$w” has the letters our in the middle.'],
    watch: ['C', 'wotch', 'In “$w”, the short o sound is written with an a.'], walk: ['F', 'wawk', '“$w” has a silent l.'],
    butterfly: ['C', 'butterfli', 'In “$w”, the long i sound at the end is written y.'], lightning: ['F', 'litning', 'In “$w”, the long i sound is written igh.'],
    sandwich: ['B', 'sandwitch', '“$w” ends with ch. There is no t.'], holiday: ['D', 'holaday', '“$w” has an i in the middle.'],
    umbrella: ['D', 'umberella', 'There is no e after the b in “$w”.'], crocodile: ['D', 'crocadile', '“$w” has an o in the middle.'],
    library: ['F', 'libary', '“$w” has an r after the b.'], elephant: ['D', 'elephent', '“$w” ends with ant.'],
    vegetables: ['F', 'vegtables', '“$w” has an e after the g.'], tomorrow: ['A', 'tommorow', '“$w” has one m and a double r.'],
    dinosaur: ['D', 'dinosor', '“$w” ends with the letters saur.'], camera: ['F', 'camra', '“$w” has an e after the m.'],
    family: ['F', 'famly', '“$w” has an i after the m.'], surprise: ['F', 'suprise', '“$w” has an r before the p.'],
    astronaut: ['C', 'astronot', '“$w” ends with the letters naut.'], interesting: ['F', 'intresting', '“$w” has an e after the t.'],
    chocolate: ['F', 'choclate', '“$w” has an o after the c.'], hospital: ['D', 'hospitle', '“$w” ends with the letters al.'],
    penguin: ['B', 'pengwin', 'In “$w”, the gw sound is written gu.'], animal: ['D', 'anamal', '“$w” has an i in the middle.'],
    dangerous: ['D', 'dangrous', '“$w” has an e after the g.'],
  };
  // Mistakes the rules make that are words themselves (also in American spelling), or that do not read like the word.
  const NOT_SLIPS = new Set(`sea rane beech nite lite rite bote rode burd tern sumer summar lam nee now coler gote sope bal tale wat hoped dropt clapt roed kamel piked`.split(' '));
  function slips(word) {
    const list = [];
    for (const [group, from, tos, why] of SLIPS) {
      const m = word.match(from);
      if (m) for (const to of tos) list.push({ group, wrong: word.replace(from, to), why: why.replace(/\$1/g, m[1]).replace(/\$2/g, m[2]) });
    }
    if (TRICKY[word]) { const [group, wrong, why] = TRICKY[word]; list.push({ group, wrong, why }); }
    return list.filter((s, i) => s.wrong !== word && !NOT_SLIPS.has(s.wrong) && list.findIndex(t => t.wrong === s.wrong) === i)
      .map(s => ({ ...s, why: s.why.replace(/\$w/g, word) }));
  }

  // find: look for the wrong word first. Endings (group E) are the lesson of level 2 there.
  const target = s => bare(s.match(/\*\S+/)[0]), own = new Set(D.spfix.map(target));
  const spellings = WORD_GROUPS.flatMap(([, list]) => list.filter(([word]) => !own.has(word)).map(([word, sentence]) => sentence.replace(new RegExp(`\\b${word}\\b`), '*$&'))).concat(D.spfix)
    .filter(s => slips(target(s)).length);
  const letters = s => target(s).length;
  const byLength = [spellings.filter(s => letters(s) <= 4), spellings.filter(s => letters(s) === 5 || letters(s) === 6), spellings.filter(s => letters(s) > 6)];
  const TOPIC = { A: 'mt_p_jxNLdus4', B: 'mt_p_jxNLdus4', C: 'mt_p_jxNLdus4', D: 'mt_p_jxNLdus4', E: 'mt_FYK8m6eHQm', F: 'mt_Jq0MjURrRC', G: 'mt_37QCuGOxFe' };
  const spell = find => (rng, level) => {
    const line = oneOf(rng, find ? D.spfind[level - 1] : byLength[level - 1]), { sentence, note } = parts(line), only = D.of?.get(line); // only: the point this sentence is for (language-more-7.js)
    const words = sentence.split(' '), answer = words.findIndex(w => w[0] === '*'), write = bare(words[answer]);
    const own = only && D.tricky?.[write], all = own ? [{ group: own[0], wrong: own[1], why: own[2].replaceAll('$w', write) }] : slips(write).filter(s => only ? TOPIC[s.group] === only : !find || level !== 2 || s.group === 'E'), [same, why] = note.split(' | ');
    const group = oneOf(rng, [...new Set(all.map(s => s.group))]);
    const slip = note ? { group: 'G', wrong: same, why } : oneOf(rng, all.filter(s => s.group === group));
    words[answer] = words[answer].replace('*' + write, slip.wrong);
    return { topic: TOPIC[slip.group], text: note ? 'One word is the wrong word for this sentence. Tap it.' : find ? 'One word is spelled wrong. Tap it.' : 'Write the underlined word the right way.', picture: '',
      sentence: words.join(' '), choices: words.map(w => ({ text: bare(w) })), answer, tap: find, write, keys: [sentence.replace('*', '')], steps: [slip.why] };
  };

  // ---------- Choose the word for the gap ----------
  // Turns [right|wrong|wrong] into ___ and the choices.
  function gap(rng, line) {
    const { ask, sentence, note } = parts(line), found = (ask + sentence).match(/ ?\[([^\]]+)\]/), list = found[1].split('|');
    const inAsk = ask.includes('[');
    return { text: inAsk ? ask.replace(found[0], '') : 'Which word fits in the gap?', picture: '', sentence: inAsk ? sentence : sentence.replace(/\[[^\]]+\]/, '___'), ...choose(rng, list), keys: [sentence.replace(/\[[^\]]+\]/, list[0]).replace('*', '')], right: list[0], ask, note };
  }
  const finish = ({ right, ask, note, ...q }, topic, why) => ({ topic, ...q, steps: [why] });

  function verb(rng, level) {
    const line = oneOf(rng, D.verb[level - 1]), q = gap(rng, line), [, code, clue] = q.note.match(/^([1+wt]) (.+)$/) ?? [];
    const why = { 1: `“${clue}” is just one, so we use “${q.right}”.`, '+': `“${clue}” means more than one, so we use “${q.right}”.`,
      w: `With “${clue}”, we use “${q.right}”.`, t: `“${clue}” tells us it already happened, so we use “${q.right}”.` }[code] ?? q.note;
    return finish(q, D.of?.get(line) ?? (level === 2 ? 'mt_enj1sMcfOT' : /^(is|are|am|has|have|was|were)$/.test(q.right) ? 'mt_u7Jxjjatkh' : 'mt_Of-WsrRQ8B'), why);
  }

  const WHO = { f: 'is one girl or woman', m: 'is one boy or man', n: 'is one thing', '+': 'means more than one' };
  function pronoun(rng, level) {
    const line = oneOf(rng, D.pron[level - 1]), q = gap(rng, line), [, code, clue] = q.note.match(/^(f|m|n|\+|s|o|take) (.+)$/) ?? [];
    const why = !code ? q.note : WHO[code] ? `“${clue}” ${WHO[code]}, so we use “${q.right}”.`
      : code === 's' ? `The missing word stands for “${clue}”. It comes before the verb, so we use “${q.right}”.`
      : code === 'o' ? `The missing word comes after “${clue}”, so we use “${q.right}”.`
      : `Leave out “${clue.split(' | ')[0]}”. We say “${clue.split(' | ')[1]}”.`;
    return finish(q, level === 3 && code !== 'take' ? 'mt_9yFAtUkoYr' : 'mt_sZXPK1FnRB', why);
  }

  const TIME = { d: 'days and dates', m: 'months', s: 'seasons', y: 'years', c: 'an exact time', p: 'parts of the day' };
  function preposition(rng, level) {
    const line = oneOf(rng, D.prep[level - 1]), topic = 'mt_B8JOz79O6t';
    if (level > 1) {
      const q = gap(rng, line);
      return finish(q, topic, level === 3 ? `These words belong together: “${q.note}”.` : TIME[q.note] ? `We use “${q.right}” with ${TIME[q.note]}: “${q.right}${q.sentence.split('___')[1].replace(/\.$/, '')}”.` : q.note);
    }
    const [scene, sentence] = line.split(' >> '), [thing, ...who] = scene.split(', '), q = gap(rng, sentence), one = who[0].split(' ')[0];
    const why = { on: `The ${one} is on top of the ${thing}.`, under: `The ${one} is below the ${thing}.`, in: `The ${one} is inside the ${thing}.`,
      'next to': `The ${one} is beside the ${thing}.`, between: `There is a rock on each side of the ${one}.` }[q.right];
    return finish({ ...q, picture: draw(thing, who) }, topic, `Look at the picture. ${why}`);
  }

  // ---------- Tap a word ----------
  const tap = (sentence, ask, topic, steps) => {
    const words = sentence.split(' ');
    return { topic, text: ask, picture: '', sentence: sentence.replace('*', ''), choices: words.map(w => ({ text: bare(w) })), answer: words.findIndex(w => w[0] === '*'), tap: true, keys: [sentence.replace('*', '')], steps };
  };
  // Level 4: the same word twice, see language-more-6.js. What it is in this place: v an action, n a name, a tells what … is like, h tells how, w tells when
  const HERE = { v: () => 'tells us what somebody does, so it is an action word', n: () => 'is the name of something, so it is a naming word', a: t => `tells us what the ${t} ${/[^s]s$/.test(t) ? 'are' : 'is'} like`, h: v => `tells us how they ${v}`, w: v => `tells us when they ${v}` };
  function twice(sentence, ask, topic, note) {
    const word = low(bare(sentence.match(/\*\S+/)[0])), [here, there] = note.split(' | ').map(c => `“${word}” ${HERE[c[0]](c.slice(2).replace(/^a /, ''))}`), q = tap(sentence, ask, topic, [`Here ${here}.`, `In the other place ${there}.`]);
    q.choices.forEach((c, i) => { if (i !== q.answer) c.slip = c.text.toLowerCase() === word ? `In this place ${there}.` : `Look for “${word}”. It is in the sentence twice.`; });
    return q;
  }
  // Level 3: two things happen, and only one of them is what the question asks for. note: the other action words, and who does them
  function whoDoes(rng, sentence, who, note) {
    const others = Object.fromEntries(note.split(' | ').map(x => x.split('='))), word = bare(sentence.match(/\*\S+/)[0]), q = tap(sentence, `Two things happen here. Tap the word that tells what ${who} ${/s$/.test(who) && !/^(the bus|Grace)$/.test(who) ? 'do' : 'does'}.`, 'mt_yBJyCfhtem',
      [`“${cap(word)}” is what ${who} ${/s$/.test(who) && !/^(the bus|Grace)$/.test(who) ? 'do' : 'does'}.`, ...Object.entries(others).slice(0, 1).map(([w, by]) => `“${cap(w)}” is an action word too, but ${by} ${by === 'we' || /s$/.test(by) ? 'do' : 'does'} that.`)]);
    q.choices.forEach((c, i) => { if (i !== q.answer) c.slip = others[c.text] ? `“${cap(c.text)}” is an action word, but ${others[c.text]} ${others[c.text] === 'we' || /s$/.test(others[c.text]) ? 'do' : 'does'} that.` : `“${cap(c.text)}” does not tell us what somebody does.`; });
    return q;
  }
  function wordClass(rng, level) {
    const line = oneOf(rng, D.class[level - 1]), { ask, sentence, note } = parts(line), own = D.of?.get(line);
    if (own && level === 4) return twice(sentence, ask, own, note);
    if (own && level === 3) return whoDoes(rng, sentence, ask, note);
    const word = bare(sentence.match(/\*\S+/)[0]);
    const why = note ? `“${word}” tells us more about the ${note}.` : ask.includes('action') ? `“${word}” tells us what happens, so it is an action word.`
      : ask.includes('naming') ? `“${word}” is the name of something, so it is a naming word.` : `“${word}” tells us ${ask.match(/(how|when) .*(?=\?)/)[0]}.`;
    return tap(sentence, ask, own ?? (level === 1 ? 'mt_yBJyCfhtem' : 'mt_qzwQAOfurw'), [why]);
  }

  // ---------- Starting and ending a sentence ----------
  const MARKS = { '.': 'full stop', '?': 'question mark', '!': 'exclamation mark', ',': 'comma' };
  const NO_CAPITAL = 'It needs a capital letter at the start.', NO_MARK = 'It has no mark at the end.';
  function sentenceEnds(rng, level) {
    const { tells, calm, asks, asksCalmly, feels, reports, third } = D.end, ends = 'mt_QEr24lqzvH', which = 'Which sentence is written correctly?';
    const lower = s => ({ text: low(s), slip: NO_CAPITAL }), open = s => ({ text: s.slice(0, -1), slip: NO_MARK });
    const reported = '“Asked” tells us about a question. The sentence is not asking, so it ends with a full stop.';
    if (level === 1 && D.end.firstAsks && rng() < .4) { // short ones: is it asking or not?
      const s = oneOf(rng, [...D.end.firstAsks, ...D.end.firstTells]), asking = s.endsWith('?'), mark = s.at(-1);
      return { topic: 'mt_u1-UfD0rTH', text: 'Which mark goes at the end?', keys: [s], picture: '', sentence: s.slice(0, -1) + '___', ...choose(rng, [mark, ...['.', '?', ','].filter(m => m !== mark)].map(text => ({ text, name: MARKS[text] }))),
        steps: [asking ? 'It asks something, so it ends with a question mark.' : 'It tells us something, so it ends with a full stop.'] };
    }
    if (level === 1) {
      const s = oneOf(rng, tells);
      return { topic: ends, text: which, keys: [s], picture: '', sentence: '', ...choose(rng, [{ text: s }, lower(s), open(s), { text: low(s).slice(0, -1), slip: 'It needs a capital letter and a full stop.' }]),
        steps: [`“${s.split(' ')[0]}” is the first word, so it needs a capital letter.`, 'The sentence tells us something, so it ends with a full stop.'] };
    }
    if (level === 2) {
      const s = oneOf(rng, [...calm, ...asks, ...asksCalmly, ...feels]), mark = s.at(-1), first = s.split(' ')[0];
      const why = mark === '?' ? `“${first}” asks something here, so it ends with a question mark.`
        : mark === '!' ? `“${s.split(' ').slice(0, 2).join(' ')}” shows a strong feeling here. It is not asking, so it ends with an exclamation mark.`
        : /^(Please|Do) /.test(s) ? `“${first === 'Do' ? 'Do not' : first}” tells us what to do. It is not asking, so it ends with a full stop.`
        : /^(When|What|Where|How) /.test(s) ? `It starts with “${first}”, but it is not asking. It tells us something, so it ends with a full stop.`
        : 'It is not asking. It tells us something, so it ends with a full stop.';
      const marks = calm.includes(s) || asks.includes(s) ? ['.', '?', ','] : ['!', '?', ','];
      return { topic: 'mt_u1-UfD0rTH', text: 'Which mark goes at the end?', keys: [s], picture: '', sentence: s.slice(0, -1) + '___', ...choose(rng, [mark, ...marks.filter(m => m !== mark)].map(text => ({ text, name: MARKS[text] }))), steps: [why] };
    }
    if (level === 4) return twoMarks(rng, D.end);
    const asked = s => ({ text: s.slice(0, -1) + '?', slip: 'It is not asking, so it needs a full stop.' });
    if (rng() < .5) { const s = oneOf(rng, reports); return { topic: 'mt_u1-UfD0rTH', text: which, keys: [s], picture: '', sentence: '', ...choose(rng, [{ text: s }, asked(s), lower(s), open(s)]), steps: [reported] }; }
    // Four different sentences, and three of them have one mistake.
    const questions = third?.asks ?? [...asks, ...asksCalmly], marked = oneOf(rng, rng() < .5 ? questions : reports);
    const [right, a, b] = shuffle(rng, [oneOf(rng, third?.tells ?? tells), oneOf(rng, questions.filter(s => s !== marked)), oneOf(rng, reports.filter(s => s !== marked))]);
    const wrong = marked.endsWith('?') ? { text: marked.slice(0, -1) + '.', slip: 'It is asking, so it needs a question mark.' } : asked(marked);
    return { topic: ends, text: which, keys: [right, marked, a, b], picture: '', sentence: '', ...choose(rng, [{ text: right }, wrong, lower(a), open(b)]),
      steps: [`“${right.split(' ')[0]}” starts with a capital letter.`, right.endsWith('?') ? 'The sentence asks something, so it ends with a question mark.' : right.includes('asked') ? reported : 'The sentence tells us something, so it ends with a full stop.'] };
  }

  // Level 4: two marks to look after. Two sentences that end in their own way, or a comma in the middle and a question mark at the end.
  function twoMarks(rng, { both, comma }) {
    const line = oneOf(rng, [...both, ...comma]), [a, b] = line.split(' | '), right = `${a} ${b}`, head = { topic: 'mt_u1-UfD0rTH', text: 'Which one is written correctly?', keys: [right], picture: '', sentence: '' };
    if (comma.includes(line)) {
      const first = a.slice(0, -1), COMMA = `It needs a comma after “${first.split(' ').at(-1)}”.`, MARK = 'It is asking, so it needs a question mark.';
      return { ...head, ...choose(rng, [{ text: right }, { text: `${first} ${b}`, slip: COMMA }, { text: `${a} ${b.slice(0, -1)}.`, slip: MARK }, { text: `${first} ${b.slice(0, -1)}.`, slip: `${COMMA} It is asking, too.` }]),
        steps: [`The comma shows where the first part ends: after “${first.split(' ').at(-1)}”.`, `“${cap(b)}” asks something, so the question mark goes at the end.`] };
    }
    const turned = s => s.slice(0, -1) + (s.endsWith('?') ? '.' : '?'), slip = s => s.endsWith('?') ? `“${s.slice(0, -1)}” asks something. It needs a question mark.` : `“${s.slice(0, -1)}” is not asking. It needs a full stop.`;
    const why = s => s.endsWith('?') ? `“${s}” asks something, so it ends with a question mark.` : / (?:asked|wondered) /.test(s) ? `“${s}” only tells us about a question, so it ends with a full stop.` : `“${s}” tells us something, so it ends with a full stop.`;
    return { ...head, ...choose(rng, [{ text: right }, { text: `${turned(a)} ${b}`, slip: slip(a) }, { text: `${a} ${turned(b)}`, slip: slip(b) }, { text: `${turned(a)} ${turned(b)}`, slip: 'Both marks are wrong. Read each sentence by itself.' }]), steps: [why(a), why(b)] };
  }

  // ---------- Capital letters ----------
  const SEASONS = ['summer', 'autumn', 'winter', 'spring'];
  function capitals(rng, level) {
    const line = oneOf(rng, D.cap[level - 1]), words = line.split(' '), topic = 'mt_uM6q_KBWKy';
    const names = words.map((w, i) => w[0] === '*' ? i : -1).filter(i => i >= 0), common = words.findIndex(w => w[0] === '~'), clean = words.map(w => w.replace(/^[*~]/, '')), keys = [clean.join(' ')];
    const put = (at, f, slip) => ({ text: clean.map((w, i) => at.includes(i) ? f(w) : w).join(' '), slip });
    const kind = w => /day$/.test(w) ? 'the name of a day' : /^(January|February|March|April|May|June|July|August|September|October|November|December)$/.test(w) ? 'the name of a month' : level === 1 ? 'a name' : 'the name of a place';
    const why = i => bare(clean[i]) === 'I' ? 'The word “I” is always a capital letter.' : `“${bare(clean[i])}” is ${kind(bare(clean[i]))}, so it starts with a capital letter.`;
    if (level === 1 || level === 2 && rng() < .5) {
      const at = oneOf(rng, names);
      return { ...tap(clean.map((w, i) => i === at ? '*' + low(w) : w).join(' '), 'Tap the word that needs a capital letter.', topic, [why(at)]), keys };
    }
    const small = i => put([i], low, `“${low(bare(clean[i]))}” needs a capital letter.`), word = bare(clean[common]), big = put([common], cap, `“${cap(word)}” does not need a capital letter.`);
    const plain = SEASONS.includes(word) ? `“${word}” is a season. Seasons do not need a capital letter.` : `The word “${word}” is a common word here, so it has no capital letter.`;
    if (level === 4) return { topic, text: 'Which sentence is written correctly?', keys, picture: '', sentence: '', ...choose(rng, [{ text: clean.join(' ') }, big, ...shuffle(rng, names.map(small)).slice(0, 2)]),
      steps: ['The names of people, places, days and months start with a capital letter.', plain] };
    const wrong = level === 2 ? [...names.map(small), put([0], low, NO_CAPITAL)] : [small(names[0]), small(names.at(-1)), put(names, low, 'The special name needs capital letters.')];
    return { topic, text: 'Which sentence is written correctly?', keys, picture: '', sentence: '', ...choose(rng, [{ text: clean.join(' ') }, big, ...shuffle(rng, wrong).slice(0, 2)]),
      steps: [...(level === 2 ? names.map(why) : [`“${names.map(i => bare(clean[i])).join(' ')}” is a special name, so every word in it starts with a capital letter.`]), plain] };
  }

  // ---------- Pictures for the first prepositions ----------
  const INK = '#1d2f3f';
  const shape = (d, fill, line = INK) => `<path d="${d}" fill="${fill}" stroke="${line}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`;
  const dot = (x, y, r, fill, line) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"${line ? ` stroke="${line}" stroke-width="3"` : ''}/>`;
  const oval = (x, y, rx, ry, fill, line) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"${line ? ` stroke="${line}" stroke-width="3"` : ''}/>`;
  // Everyone stands on 0, 0 and is about 60 wide and 55 high.
  const MOVERS = {
    cat: shape('M20 -8C44 -6 42 -32 32 -30', 'none', '#b4641a') + oval(2, -13, 24, 13, '#f3a24a', '#b4641a') + shape('M-24 -32L-23 -54L-10 -44H0L12 -54L13 -32Z', '#f3a24a', '#b4641a') + oval(-5.5, -31, 19, 15, '#f3a24a', '#b4641a') + dot(-12, -33, 2.6, INK) + dot(1, -33, 2.6, INK) + shape('M-9 -25Q-5.5 -21 -2 -25', 'none', '#7c3f0b'),
    mouse: shape('M18 -6C40 -2 34 -20 46 -18', 'none', '#8a6f78') + oval(2, -13, 23, 13, '#d9c9cf', '#8a6f78') + dot(-9, -30, 9, '#f6b9c4', '#8a6f78') + dot(-24, -28, 7, '#f6b9c4', '#8a6f78') + shape('M-34 -11Q-24 -27 -8 -22L-6 -6Q-24 -2 -34 -11Z', '#d9c9cf', '#8a6f78') + dot(-20, -15, 2.4, INK) + dot(-34, -11, 3, '#e2607a'),
    frog: oval(0, -14, 27, 14, '#8fce63', '#437a24') + shape('M-26 -4Q-38 0 -30 0H-12M26 -4Q38 0 30 0H12', '#8fce63', '#437a24') + dot(-12, -30, 8.5, '#fff', '#437a24') + dot(12, -30, 8.5, '#fff', '#437a24') + dot(-12, -30, 3.2, INK) + dot(12, -30, 3.2, INK) + shape('M-13 -14Q0 -4 13 -14', 'none', '#2f5a17'),
    crab: shape('M-22 -8L-36 0M-20 -4L-26 2M22 -8L36 0M20 -4L26 2M-20 -20L-32 -32M20 -20L32 -32', 'none', '#b03c22') + dot(-33, -38, 8, '#ff8a6a', '#b03c22') + dot(33, -38, 8, '#ff8a6a', '#b03c22') + oval(0, -16, 25, 14, '#ff8a6a', '#b03c22') + shape('M-8 -29V-36M8 -29V-36', 'none', '#b03c22') + dot(-8, -39, 4, INK) + dot(8, -39, 4, INK) + shape('M-7 -13Q0 -8 7 -13', 'none', '#7d2410'),
    bird: shape('M-6 -10V0M6 -10V0M-12 0H12', 'none', '#a97708') + shape('M18 -22L38 -34L34 -16Z', '#5fb0dd', '#23688f') + oval(0, -24, 23, 16, '#7cc6ec', '#23688f') + dot(-14, -40, 12, '#7cc6ec', '#23688f') + shape('M-25 -42L-37 -37L-25 -34Z', '#ffcb45', '#a97708') + dot(-17, -42, 2.6, INK) + shape('M-4 -26Q8 -12 18 -28', '#5fb0dd', '#23688f'),
    ball: dot(0, -23, 22, '#ffd65c', '#a97708') + shape('M-21 -29Q0 -15 21 -29M-14 -6Q0 -20 14 -6', 'none', '#d4472f'),
    book: shape('M-32 -8L-26 -40L30 -40L24 -8Z', '#7d6bd0', '#443590') + shape('M-32 -8V0H24V-8L30 -40V-32L24 0', '#fff', '#443590') + shape('M-14 -30H16', 'none', '#fff'),
    hat: shape('M-20 -10Q-22 -42 0 -42Q22 -42 20 -10Z', '#e2607a', '#97283f') + shape('M-20 -18H20', 'none', '#ffd65c') + oval(0, -7, 36, 7, '#e2607a', '#97283f'),
    shell: shape('M0 0L-10 -4C-46 -20 -24 -46 0 -46C24 -46 46 -20 10 -4Z', '#ffd9c7', '#b8674a') + shape('M0 -4V-44M-5 -5L-18 -38M5 -5L18 -38', 'none', '#b8674a'),
  };
  const WOOD = '#dcae74', DARK = '#8a5a26';
  // back: drawn behind everyone. front: drawn before everyone. The rest: where each place is.
  const GROUND = shape('M12 202H408', 'none', '#cdb98f');
  const THINGS = {
    table: { back: GROUND + shape('M122 122V201M298 122V201', 'none', DARK) + shape('M100 108H320V124H100Z', WOOD, DARK), on: [210, 107], under: [210, 201], 'next to': [52, 201] },
    stool: { back: GROUND + shape('M162 122L148 201M258 122L272 201', 'none', DARK) + shape('M146 108H274V124H146Z', '#ef8f6b', '#a2401f'), on: [210, 107], under: [210, 201], 'next to': [80, 201] },
    bed: { back: GROUND + shape('M84 72H96V201H84ZM330 104H342V201H330Z', WOOD, DARK) + shape('M96 118H330V140H96Z', '#9bd3ee', '#2a78a0') + shape('M100 102H150V118H100Z', '#fff', '#2a78a0'), on: [226, 117], under: [212, 201], 'next to': [382, 201] },
    box: { back: GROUND + shape('M142 118H278V200H142Z', '#a97b45', DARK), front: shape('M142 144H278V200H142Z', WOOD, DARK) + shape('M142 144L116 124M278 144L304 124', 'none', DARK) + shape('M196 144V200M224 144V200', 'none', '#c49355'), in: [210, 164], 'next to': [58, 201] },
    'closed box': { back: GROUND + shape('M142 118H278V200H142Z', WOOD, DARK) + shape('M134 104H286V122H134Z', '#ecc48f', DARK) + shape('M200 122V200M220 122V200', 'none', '#c49355'), on: [210, 103], 'next to': [58, 201] },
    basket: { back: GROUND + shape('M150 140C150 50 270 50 270 140', 'none', DARK) + oval(210, 140, 68, 10, '#a97b45', DARK), front: shape('M142 140Q210 160 278 140L264 200H156Z', '#e6bd80', DARK) + shape('M147 160Q210 178 273 160M152 180Q210 194 268 180M180 150L186 200M210 153V200M240 150L234 200', 'none', '#b98544'), in: [210, 164], 'next to': [58, 201] },
    bucket: { back: GROUND + oval(210, 132, 62, 11, '#3f8fb5', '#1f5f80'), front: shape('M148 132Q210 152 272 132L256 200H164Z', '#7cc6ec', '#1f5f80') + shape('M148 132C150 192 270 192 272 132', 'none', '#1f5f80'), in: [210, 164], 'next to': [58, 201] },
    log: { back: GROUND + shape('M112 142H306V200H112Z', '#b98350', '#6b4219') + oval(306, 171, 17, 29, '#ecc995', '#6b4219') + oval(306, 171, 8, 14, 'none', '#b98350') + shape('M132 160H210M170 180H270M232 156H280', 'none', '#8d5d30'), on: [206, 141], 'next to': [52, 201] },
    umbrella: { back: GROUND + shape('M210 70V201', 'none', DARK) + shape('M90 112C96 44 150 62 210 62C270 62 324 44 330 112Q300 98 270 112Q240 98 210 112Q180 98 150 112Q120 98 90 112Z', '#ffb35c', '#b4501a') + shape('M150 112Q160 74 210 62Q260 74 270 112', 'none', '#b4501a'), on: [210, 61], under: [158, 201], 'next to': [370, 201] },
    boat: { back: '', front: shape('M118 142H302L276 192H146Z', '#ef8f6b', '#a2401f') + shape('M126 158H294', 'none', '#fff') + shape('M12 184Q32 172 52 184T92 184T132 184T172 184T212 184T252 184T292 184T332 184T372 184T408 184V226H12Z', '#9bd3ee', '#2a78a0'), in: [210, 152], 'next to': [62, 196] },
    bridge: { back: shape('M12 202H92V228H12ZM328 202H408V228H328Z', '#a9d67c', '#4a8229') + shape('M92 212Q112 204 132 212T172 212T212 212T252 212T292 212T328 212V228H92Z', '#9bd3ee', '#2a78a0') + shape('M40 108H380V126H40Z', WOOD, DARK) + shape('M60 126V202M360 126V202M80 108V126M120 108V126M160 108V126M200 108V126M240 108V126M280 108V126M320 108V126', 'none', DARK) + oval(210, 210, 44, 8, '#8fce63', '#437a24'), on: [210, 107], under: [210, 208] },
    rocks: { back: GROUND + shape('M52 201C44 150 74 122 112 124C150 122 168 156 164 201Z', '#c3ccd2', '#5f6f7a') + shape('M256 201C252 154 274 120 312 124C350 126 374 158 366 201Z', '#c3ccd2', '#5f6f7a') + shape('M84 150Q96 138 110 140M288 150Q300 138 314 140', 'none', '#fff'), on: [112, 124], between: [210, 201] },
  };
  function draw(thing, who) {
    const t = THINGS[thing === 'box' && who.some(w => w.endsWith(' on')) ? 'closed box' : thing];
    const all = who.map(w => { const [, name, place] = w.match(/^(\w+) (.+)$/), [x, y] = t[place]; return `<g class="${name}" data-place="${place}" transform="translate(${x} ${y})">${MOVERS[name]}</g>`; }).join('');
    return `<svg viewBox="0 0 420 232" role="img" aria-label="A picture for the sentence">${t.back}${all}${t.front ?? ''}</svg>`;
  }

  // codes: the Australian Curriculum (version 9). topics: every knowledge point this kind can ask about.
  const SPELLING = ['mt_p_jxNLdus4', 'mt_FYK8m6eHQm', 'mt_Jq0MjURrRC'];
  const KINDS = [
    { id: 'spfind', name: '找错词，再写对', levels: [1, 2, 3, 4], codes: ['AC9E2LY10', 'AC9E2LY11', 'AC9E3LY10', 'AC9E3LY11'], topics: [...SPELLING, 'mt_37QCuGOxFe'], make: spell(true) },
    { id: 'spfix', name: '写对错词', codes: ['AC9E2LY10', 'AC9E2LY11', 'AC9E3LY11'], topics: SPELLING, make: spell(false) },
    { id: 'verb', name: '动词', levels: [1, 2, 3, 4], codes: ['AC9E3LA06', 'AC9E3LA08', 'AC9E4LA09'], topics: ['mt_enj1sMcfOT', 'mt_u7Jxjjatkh', 'mt_Of-WsrRQ8B'], make: verb },
    { id: 'end', name: '句首和句末', levels: [1, 2, 3, 4], codes: ['AC9E1LA10'], topics: ['mt_QEr24lqzvH', 'mt_u1-UfD0rTH'], make: sentenceEnds },
    { id: 'cap', name: '名字的大写', levels: [1, 2, 3, 4], codes: ['AC9E1LA10', 'AC9E2LA10'], topics: ['mt_uM6q_KBWKy'], make: capitals },
    { id: 'class', name: '词的种类', codes: ['AC9E1LA07', 'AC9E3LA08'], topics: ['mt_yBJyCfhtem', 'mt_qzwQAOfurw'], make: wordClass },
    { id: 'pron', name: '代词', codes: ['AC9E2LA04'], topics: ['mt_sZXPK1FnRB', 'mt_9yFAtUkoYr'], make: pronoun },
    { id: 'prep', name: '介词', codes: ['AC9E4LA08'], topics: ['mt_B8JOz79O6t'], make: preposition },
  ];
  return { KINDS, slips, NOT_SLIPS, spfix: byLength, tools: { oneOf, shuffle, choose, gap, finish, cap, low } }; // tools: for language-2.js
})();

if (typeof module !== 'undefined') module.exports = LANGUAGE;
