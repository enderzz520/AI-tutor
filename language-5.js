// Four more kinds of English questions, in the forms that tests use: which of three marked parts is wrong, where a mark goes,
// one word that fits two sentences, and the most exact word. For the daily practice (see topics.js) and language.html. The sentences are in language-data-5.js.
// A question looks the same as in language.js. Two of the kinds have inside: the choices are buttons in the sentence. two: both sentences. LANGUAGE_5.sentence shows them.
if (typeof module !== 'undefined') Object.assign(globalThis, { LANGUAGE: require('./language.js'), LANGUAGE_DATA_5: require('./language-data-5.js') });
const LANGUAGE_5 = (() => {
  const { oneOf, choose, cap, low } = LANGUAGE.tools, D = LANGUAGE_DATA_5, q = s => `“${s}”`, Q = s => q(cap(s));
  const [COMPARING, SPEECH] = ['mt_own_comparing', 'mt_own_speech']; // not on the map, see topics.js
  // The lines about a point, or all of them
  const about = (rng, lines, topicOf, topic) => { const own = lines.filter(l => topicOf(l) === topic); return oneOf(rng, own.length ? own : lines); };

  // ---------- Which part is wrong ----------
  const PART = /\{(\w):([^|}]+)\|([^}]+)\}|\[(\w):([^\]/]+)(?:\/([^\]]+))?\]/g, WRONG = /\{(\w):([^|}]+)\|([^}]+)\}/;
  const BY_CODE = { s: 'mt_p_jxNLdus4', h: 'mt_37QCuGOxFe', p: 'mt_u1-UfD0rTH', c: 'mt_uM6q_KBWKy', t: 'mt_IntmJBg4VQ', o: 'mt_mKAZTqItRG', r: 'mt_sZXPK1FnRB', a: 'mt_u7Jxjjatkh' };
  function spotTopic(line) {
    const [, code, right, wrong] = line.match(WRONG);
    if (code !== 'v') return BY_CODE[code];
    if (/est$|^more /.test(wrong)) return COMPARING;
    if (/^(look|stand|catches|knows|have been)$/i.test(right)) return BY_CODE.a;
    return D.spot[2].includes(line) ? 'mt_Of-WsrRQ8B' : 'mt_enj1sMcfOT';
  }
  // A line may have four parts: one that is right stays plain, so that the wrong one is not always in the middle
  function three(rng, text) {
    const all = [...text.matchAll(PART)], fine = all.filter(m => !m[1]), at = all.findIndex(m => m[1]);
    if (all.length < 4) return text;
    const out = oneOf(rng, at === 1 ? [fine[0], fine[0], fine[2]] : fine);
    return text.slice(0, out.index) + out[5] + text.slice(out.index + out[0].length);
  }
  // Why a marked part is right as it is
  const FINE = {
    s: w => `${Q(w)} is spelled right.`, h: w => `${Q(w)} is the right word here.`, r: w => `${Q(w)} is the right word here.`, o: w => `${Q(w)} has its apostrophe in the right place.`,
    c: w => `${Q(w)} is a name, and it has its capital letter.`, l: w => `${Q(w)} is not somebody’s name, so its small letter is right.`,
    v: (w, x) => x === 'it is over' ? `${Q(w)} is right, because this already happened.` : /^(should have|had|asked|if you)$/.test(x) ? `${Q(w)} is right after ${q(x)}.` : `${Q(w)} is right for ${x}.`,
  };
  FINE.a = FINE.v;
  function spot(rng, level, topic) {
    const line = about(rng, D.spot[level - 1], spotTopic, topic), [given, why] = line.split(' :: '), text = three(rng, given), choices = [], parts = [];
    let at = 0, answer;
    for (const m of text.matchAll(PART)) {
      if (m.index > at) parts.push([text.slice(at, m.index), null]);
      if (m[1]) answer = choices.length;
      parts.push([m[1] ? m[3] : m[5], choices.length]);
      choices.push(m[1] ? { text: m[3] } : { text: m[5], slip: FINE[m[4]](m[5], m[6]) });
      at = m.index + m[0].length;
    }
    if (at < text.length) parts.push([text.slice(at), null]);
    const [, code, right] = text.match(WRONG), whole = text.replace(PART, (_, code, good, bad, c, plain) => good ?? plain);
    return { topic: spotTopic(line), text: 'Three parts are marked. Which one is wrong?', picture: '', sentence: parts.map(p => p[0]).join(''), choices, answer, steps: [why], keys: [whole],
      inside: { tip: 'Tap the wrong part.', parts, right, code, told: `The wrong part is ${q(choices[answer].text)}.` } };
  }

  // ---------- Where the mark goes ----------
  const NAMES = { '.': 'full stop', ',': 'comma', '“': 'speech mark', '”': 'speech mark' }, LETTERS = 'ABCDEF';
  const whereTopic = line => ({ '.': 'mt_wtbCz5hBdw', '“': SPEECH, '”': SPEECH })[line[0]] ?? (/part\. |tells us (when|where|how)/.test(line.split(' :: ')[1]) ? 'mt_wq-1OJ_8s5' : 'mt_ntqNLHsj5n');
  const cut = (s, n) => s.split(' ').slice(0, n).join(' ');
  // What is wrong with a place. before, after: the words on each side of it. early: it comes before the right one
  function misplaced(mark, before, after, early, why) {
    if (mark === '.') return `Try it there: “${before.replace(/^.*[.?!] /, '')}. ${cap(after.split(' ').length > 5 ? cut(after, 5) + ' …' : after)}” That does not make two good sentences.`;
    if (mark === '“') return early ? 'Right after that place, nobody is talking yet.' : 'The talking has begun before that place.';
    if (mark === '”') return early ? 'Somebody is still talking after that place.' : 'Before that place there are words that tell us who is talking. Nobody says them.';
    if (/things in the list|words in the list|names in the list/.test(why)) return /^and /.test(after) ? 'The word “and” comes next, and it does the job of the comma.' : 'Read what stands on each side of that place. These are not two things of the list.';
    if (/keeps/.test(why)) return 'Find the name or the short answer that stands apart from the rest. Your place is not next to it.';
    return early ? `“${before}” is only a bit of the first part. Read on.` : `“${before}” is too long. The second part has begun already.`;
  }
  function where(rng, level, topic) {
    const line = about(rng, D.where[level - 1], whereTopic, topic), [text, why] = line.split(' :: '), mark = text[0], bare = text.slice(2), parts = [], choices = [];
    let answer, plain = '';
    for (const bit of bare.split(/([*|])/)) {
      if (bit !== '*' && bit !== '|') { parts.push([bit, null]); plain += bit; continue; }
      if (bit === '*') answer = choices.length;
      parts.push(['', choices.length]);
      choices.push({ text: LETTERS[choices.length], at: plain.length });
    }
    const spot = choices[answer].at, open = mark === '“', rest = plain.slice(spot), whole = open ? `${plain.slice(0, spot)} “${rest.trimStart()}` : plain.slice(0, spot) + mark + (mark === '.' ? rest.replace(/[a-z]/i, c => c.toUpperCase()) : rest);
    const listed = choices.map(({ text, at }, i) => i === answer ? { text } : { text, slip: misplaced(mark, plain.slice(0, at), plain.slice(at).trim(), i < answer, why) });
    return { topic: whereTopic(line), text: `One ${NAMES[mark]} is missing: <b class="mark">${mark}</b> Where does it go?`, picture: '', sentence: plain, choices: listed, answer, steps: [why], keys: [whole],
      inside: { tip: 'Tap a place.', parts, mark, whole, told: `It goes at place ${choices[answer].text}.` } };
  }

  // ---------- One word for two sentences ----------
  function both(rng, level) {
    const [body, first, second] = oneOf(rng, D.both[level - 1]).split(' :: '), [right, one, two, ...wrong] = body.split(' | ');
    const put = s => s.replace('___', /^___/.test(s) ? cap(right) : right);
    return { topic: 'mt__3hJj0H4HF', text: 'Which word fits in both sentences?', picture: '', sentence: `${one} ${two}`, two: [one, two],
      ...choose(rng, [{ text: right }, ...wrong.map(w => { const [text, fits] = w.split('/'); return { text: low(text), slip: `${Q(text)} fits in the ${fits === '1' ? 'first' : 'second'} sentence, but not in the ${fits === '1' ? 'second' : 'first'} one.` }; })]),
      steps: [`${Q(right)} has two meanings. In the first sentence: ${first}.`, `In the second sentence: ${second}.`], keys: [put(one), put(two)] };
  }

  // ---------- The most exact word ----------
  const MEANS = w => `${Q(w)}: ${D.MEANS[w]}.`;
  function exact(rng, level) {
    const [line, clue] = oneOf(rng, D.exact[level - 1]).split(' :: '), [, inside] = line.match(/\[([^\]]+)\]/), [right, ...wrong] = inside.split('|');
    return { topic: 'mt_VLu59hpQ4T', text: 'Which word tells it best? Look for the clue.', picture: '', sentence: line.replace(/\[[^\]]+\]/, '___'), clue, ...choose(rng, [{ text: right }, ...wrong.map(text => ({ text, slip: MEANS(text) }))]),
      steps: [`The clue is ${q(clue)}.`, MEANS(right)], keys: [line.replace(/\[[^\]]+\]/, right)] };
  }

  // ---------- The screen ----------
  // pick(choice, i): the button of a choice. given: the chosen one, or null. done: the answer is known
  function sentence(x, pick, given, done) {
    if (x.two) return `<div class="paper two">${x.two.map(s => { const word = done ? x.choices[x.answer].text : given === null ? '' : x.choices[given].text, shown = /^___/.test(s) && word ? cap(word) : word; return `<p>${s.replace(/(\S*)___(\S*)/, `<span>$1<span class="slot">${done ? `<b>${shown}</b>` : shown}</span>$2</span>`)}</p>`; }).join('')}</div>`;
    const { parts, right, mark, whole } = x.inside;
    if (done) return `<p class="paper">${mark ? whole.slice(0, end(x)) + `<b class="put">${whole[end(x)]}</b>` + whole.slice(end(x) + 1) : parts.map(([t, i]) => i === x.answer ? `<s>${t}</s> <b>${right}</b>` : t).join('')}</p>`;
    return `<p class="paper ${mark ? 'places' : 'parts'}">${parts.map(([t, i]) => i === null ? t : pick({ text: mark ? given === i ? mark : x.choices[i].text : t }, i)).join('')}</p>`;
  }
  // Where the missing mark stands in the finished sentence
  const end = x => { const plain = x.sentence, { whole } = x.inside; let i = 0; while (whole[i] === plain[i]) i++; return x.inside.mark === '“' && whole[i] === ' ' ? i + 1 : i; };

  const KINDS = [
    { id: 'spot', name: '三处里找错', codes: ['AC9E2LY07', 'AC9E3LY07'], topics: [...new Set(D.spot.flat().map(spotTopic))], make: spot },
    { id: 'where', name: '标点放哪里', codes: ['AC9E2LA10', 'AC9E3LA06', 'AC9E4LA12'], topics: [...new Set(D.where.flat().map(whereTopic))], make: where },
    { id: 'both', name: '一个词放进两句', codes: ['AC9E3LA10'], topics: ['mt__3hJj0H4HF'], make: both },
    { id: 'exact', name: '最准的词', codes: ['AC9E2LA09', 'AC9E3LA10'], topics: ['mt_VLu59hpQ4T'], make: exact },
  ].map(k => ({ ...k, make: (rng, level, topic) => k.make(rng, Math.min(level, 3), topic) })); // no level 4: then level 3, as in language-type.js
  return { KINDS, sentence };
})();

if (typeof module !== 'undefined') module.exports = LANGUAGE_5;
