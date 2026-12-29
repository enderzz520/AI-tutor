// What happens after the writing: the child is the teacher and marks the text, looks at two samples, and makes one sentence better.
// Nothing here is marked by the page, and nothing uses an AI. The page counts marks and sentences, compares words, and asks.
// Rules first, so Node can test them. Then the screens of step 4, an old text made better, and "只看 3 处" for grown-ups. Everything sits in WRITE_BETTER; the store and the paper come from writing.js.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./writing-pairs.js'), require('./writing.js'), { WRITE_BURST: require('./writing-burst.js') }, { addDays: require('./core.js').addDays, writingRests: require('./core.js').writingRests });

const WRITE_BETTER = (() => {
  // ---------- Rules ----------
  // The parts of step 4, one thing at a time. p.at is a place in this list. pen: marks on the paper. typed: taps on the sentences
  const isTyped = p => p.more?.mode === 'type', isStory = p => unitOf(p).kind === 'story';
  function stationsOf(p) {
    if (p.more?.move && p.more.said) return ['stop', 'say', 'pair']; // by hand, since round six: the stops, the two sentences that matter most, one sentence again
    if (p.more?.move) return isTyped(p) ? ['look', 'part0', 'part1', 'part2', 'topic', 'pair'] : ['stop', 'part0', 'part1', ...(isStory(p) ? ['part2'] : []), 'cap', 'copy', 'pair']; // one thing to get better at: the last part
    // A text from before that
    const drill = drillOf(p) ? ['drill'] : [], swap = p.more?.drill?.id === 'words' ? [] : ['word']; // the practice “words” asks for the same. New parts go last: p.at is in the records
    return isTyped(p) ? ['look', 'part0', 'part1', 'part2', 'topic', ...drill, 'pair', ...swap] : ['stop', 'part0', 'part1', ...(isStory(p) ? ['part2'] : []), 'cap', ...(p.more?.copy !== undefined ? ['copy', ...drill, 'pair'] : [...drill, 'pair', ...swap])]; // without copy: a text that was half checked before every one had it
  }
  // How many sentences the plan needs: one for every box, or as many as the unit asks for
  const plannedOf = p => p.more?.move ? unitOf(p).stage === 3 ? 6 : [4, 8, 9][unitOf(p).level - 1] : [4, 5, 6][unitOf(p).level - 1]; // the second: texts that were begun when they were shorter
  // No stop, or not even half of the plan: the page does not say that this is all right. The child puts one in, or a grown-up has a look
  const tooFew = (p, stops) => !!unitOf(p) && stops !== undefined && stops < plannedOf(p) / 2;
  // The stops do not fit the paper: more than two on every line, or a text of only a few lines. Then the page says nothing good, and a grown-up has a look
  const oddText = (p, { stop = 0, lines } = {}) => lines !== undefined && (oddCount(stop, lines) || lines < Math.ceil(plannedOf(p) * .6));
  const seen = p => !!p.more?.read || !!p.more?.marks || threeDone(p);
  // What a grown-up should still look at, as the end of “Ask them …”. Null: the child really checked everything
  function leftOver(p) {
    const { count, parts, text } = p.more ?? {}, none = (parts ?? []).findIndex(x => x?.how === 'none');
    if (isTyped(p) ? sureOf(text ?? '').length : count?.stop !== undefined && tooFew(p, count.stop)) return isTyped(p) ? 'what to mend next' : 'to help you find the stops';
    if (!isTyped(p) && oddText(p, count)) return 'to read it with you';
    if (p.more?.said) {
      const { main = '', end = '' } = p.more.said, name = SAYS_TWO[unitOf(p).kind], odd = ['main', 'end'].find(k => unsure(p, k));
      return !main.trim() || !end.trim() ? 'to read it with you' : odd ? `to help you with ${name[odd].name}` : sureOf(`${main}\n${end}`).length ? 'what to mend next' : null;
    }
    if (!isTyped(p) && count?.cap === 0) return 'to help you find the capital letters';
    return none < 0 ? null : `to help you with ${PARTS[unitOf(p).kind][none].name}`;
  }
  const PARTS = {
    opinion: [
      { name: 'your first reason', zh: '理由 1', how: 'A reason says why.', begin: 'I think this because …' },
      { name: 'your second reason', zh: '理由 2', how: 'It must be a new reason.', begin: 'Another reason is …' },
      { name: 'your ending', zh: '结尾', how: 'It tells the reader what you want.', begin: 'So please …' }],
    story: [
      { name: 'the beginning', zh: '开头', how: 'It tells us who and where.', begin: 'One day, …' },
      { name: 'the problem', zh: '出了什么事', how: 'It tells us what goes wrong.', begin: 'But then …' },
      { name: 'the part where it is fixed', zh: '怎么解决', how: 'It tells us how the problem is fixed.', begin: 'At last, …' }],
  };
  // The two sentences from the paper that matter most. The child types them, and the page asks about what they say before it looks at the spelling
  const SAYS_TWO = {
    opinion: { main: { name: 'your reason', zh: '理由句', head: 'Your best reason' }, end: { name: 'your ending', zh: '结尾句', head: 'Your last sentence' } },
    story: { main: { name: 'the problem', zh: '出事的那句', head: 'The sentence where it goes wrong' }, end: { name: 'your ending', zh: '结尾句', head: 'Your last sentence' } },
  };
  const GOES_WRONG = /\b(?:but|suddenly|until|too|lost|los(?:e|es|ing)|br[eo]ak\w*|broke|broken|f[ae]ll|stuck|gone|missing|not|no|never|nobody|nothing|nowhere|cannot|scared|afraid|frightened|hurt|cr(?:y|ied|ying)|stole|stolen|crash\w*|ripped|tore|dropped|forgot|storm|trapped|locked|angry|empty|wrong|late|escaped|ran away|dark|flood\w*|fire|burn\w*|sank|sinking|leak\w*|chased|roared|screamed|disappeared|vanished|problem|trouble|sick)\b|n[’']t\b/i;
  const STORY_ENDS = /\b(?:at last|finally|in the end|after that|from then|from that|now|home|again|never|always|every|ever|happy|happily|glad|proud|safe\w*|sorry|found|fixed|saved|together|friends?|won|smiled|laughed|hugged|better|asleep|bed|back|so|the end|learn(?:ed|t))\b|[!?”]$/i;
  // What the page asks about one of them, once: [what it saw, the question, where to look]. Null: nothing to ask. It never says that something is wrong
  function unsure(p, key) {
    const said = p.more.said, text = (said[key] ?? '').trim(), plain = t => wordsOf(t ?? '').join(' ').toLowerCase(), words = [...mainWords(text)], topic = topicOf(p), near = words.some(w => topic.has(w)), question = unitOf(p).prompt ?? aboutOf(p)?.say ?? '';
    if (wordsOf(text).length < 3 || strangeWords(text)) return ['I cannot read this sentence yet.', 'Is it just as you wrote it?', ''];
    if (key === 'end' && plain(text) === plain(said.main)) return ['You typed this sentence two times.', 'What is your last sentence?', ''];
    if (isStory(p)) {
      if (key === 'main') return GOES_WRONG.test(text) ? null : ['Look at the problem.', 'Does something go wrong here?', 'Look for but, suddenly, lost or broke.'];
      if (!STORY_ENDS.test(text)) return ['Look at your last sentence.', 'Does it tell us how the story ends?', ''];
      const both = `${said.main} ${text}`; // most sentences of a story only say he, she or it
      return [...mainWords(both)].some(w => topic.has(w)) || /\b(?:he|she|they|it|I|we|his|her|their|him|them)\b/i.test(both) || !question ? null : ['Look at your question again.', 'Is your story still about this?', `<i>${question}</i>`];
    }
    if (key === 'main') {
      const why = saysWhy(text), at = text.indexOf(why), before = mainWords(why ? text.slice(0, at) : ''), fresh = why ? [...mainWords(text.slice(at + why.length))].filter(w => !before.has(w)) : words;
      if (why && !fresh.length) return ['You began to say why.', 'Can you say more?', 'Tell us what will happen, or what we can do.'];
      if (!why && !(fresh.length && (LINKS.test(text) || /\b(?:they|it|you|we|us|them)\b/i.test(text)))) return ['Look at your reason.', 'Does it say why?', 'Look for because, so or also.'];
    } else if (!ENDS.test(text) && !/[!?]$/.test(text) && !near) return ['Look at your last sentence.', 'Does it finish your writing?', 'It tells the reader what you want.'];
    return near || /\b(?:they|them|it|this|that|these|those)\b/i.test(text) || key === 'end' && /\b(?:you|your|us|me|we|our|my)\b/i.test(text) || !question ? null : ['Look at your question again.', 'Does this sentence go with it?', `<i>${question}</i>`];
  }
  // Marks with the pen: every circle is one, also when it is drawn in two lines. Lines that touch or nearly touch belong together
  function countMarks(strokes) {
    const boxes = strokes.map(s => s.pts.reduce(([l, t, r, b], [x, y]) => [Math.min(l, x), Math.min(t, y), Math.max(r, x), Math.max(b, y)], [1e9, 1e9, -1e9, -1e9]));
    const near = (a, b) => a[0] - 4 <= b[2] && b[0] - 4 <= a[2] && a[1] - 4 <= b[3] && b[1] - 4 <= a[3], left = new Set(boxes.keys());
    let n = 0;
    for (const i of left) { n++; const group = [i]; left.delete(i); for (const g of group) for (const j of left) if (near(boxes[g], boxes[j])) { left.delete(j); group.push(j); } }
    return n;
  }
  // The words that carry the meaning, without endings
  const SMALL = new Set(`a about after again all also am an and another any are as at be because been before being best better big but by came can come could day did do does done eat ever every everybody everyone first for from fun get gets give go goes going good got great had has have having he help her here him his how i idea if in into is it its just last let like lots love lot made make makes many me more most much must my need needs never next nice no not now of off old on one only or our out over people place please put really reason said say second see she should so some something story take tell than that the their them then there these they thing things think this time to too two up us use very want was way we well went were what when where which who why will with would year yes you your`.split(' '));
  const stem = w => w.replace(/[’'].*$/, '').replace(/(?:ies)$/, 'y').replace(/(?:ing|ed|es|s|e)$/, x => w.length - x.length >= 3 ? '' : x).replace(/([^aeiou])\1$/, '$1');
  const mainWords = text => new Set(wordsOf(text).map(w => w.toLowerCase().replace(/‘/g, '’')).filter(w => !SMALL.has(w.replace(/[’'].*$/, ''))).map(stem).filter(w => w.length > 1 && !SMALL.has(w)));
  // Two reasons with the same main words. topic: words that both must have, so they say nothing
  function sameReason(a, b, topic = '') {
    const about = mainWords(topic), [x, y] = [a, b].map(t => [...mainWords(t)].filter(w => !about.has(w))), few = Math.min(x.length, y.length);
    return few > 0 && x.filter(w => y.includes(w)).length / few > .7;
  }
  // What the text has to be about. The plan is in handwriting, so the page only knows what was tapped, or the question itself. Not every question has words that must come again
  const PROMPT_WORDS = { season: 'summer winter spring autumn season', parcel: 'box parcel package present moving moved', jobs: 'job chore help tidy clean wash feed cook dishes', lost: 'lost gone find found way alone where', city: 'city country town farm street', tiny: 'small tiny little ant big shrink', key: 'key lock door', film: 'book film movie read watch', zoo: 'zoo animal cage', crash: 'bang crash boom noise loud sound heard thud smash' };
  function aboutOf(p) {
    const u = unitOf(p);
    if (u.prompt) return PROMPT_WORDS[u.id] ? { words: PROMPT_WORDS[u.id], say: `${u.prompt} ${u.ask}` } : null;
    const t = u.topics[p.topic ?? 0], picks = (u.own === 2 ? [] : p.picks.map(i => choicesOf(p)[i]?.text ?? ''));
    if (isStory(p)) return p.who === null || p.where === null ? null : { words: [t.who[p.who], t.where[p.where], ...picks].join(' '), say: `${t.who[p.who]} ${t.where[p.where]}` };
    return p.side === null ? null : { words: [t.ask, t.sides[p.side].idea, ...picks].join(' '), say: t.ask };
  }
  function offTopic(p) {
    const t = aboutOf(p), text = p.more?.text ?? '';
    if (!t || wordsOf(text).length < 8) return null;
    const mine = mainWords(text), want = u => new Set(wordsOf(u).map(w => stem(w.toLowerCase()))), all = PROMPT_WORDS[p.unit] ? new Set(wordsOf(text).map(w => stem(w.toLowerCase()))) : mine;
    return [...(PROMPT_WORDS[p.unit] ? want(t.words) : mainWords(t.words))].some(w => all.has(w)) ? null : t.say;
  }
  // ---------- Is it really the part that it was tapped for? ----------
  // The page cannot know. When the place or the words do not fit it asks once about this sentence, and the child has the last word. Both give [what the page saw, the question, where to look] or null
  const LINKS = /\b(?:so|also|first|firstly|second|secondly|another|reasons?|if|when|for example)\b/i, ENDS = /\b(?:please|so|should|must|let[’']s|that(?: is|[’']s) why|finally|in the end|hope|think|believe)\b/i;
  const topicOf = p => { const u = unitOf(p); return mainWords(u.prompt ? `${u.prompt} ${PROMPT_WORDS[u.id] ?? ''}` : [aboutOf(p)?.words, ...u.topics[p.topic ?? 0].sides?.[p.side]?.reasons ?? []].join(' ')); };
  // i: which part. at: which of the sentences in all
  function askBack(p, i, at, all) {
    const text = all[at], names = PARTS[unitOf(p).kind], parts = p.more?.parts ?? [], old = parts.findIndex((x, n) => n < i && x?.text === text.slice(0, 300));
    if (old >= 0) return [`You tapped this for ${names[old].name}.`, `Is it ${names[i].name}, too?`, ''];
    if (isStory(p)) {
      if (i === 0) return at > 1 ? ['Your story began before this.', 'Does this tell us who and where?', ''] : null;
      if (i === 1) return at === 0 ? ['That is how your story begins.', 'Does something go wrong here?', ''] : null;
      return at < all.findIndex(t => t.slice(0, 300) === parts[1]?.text) ? ['This comes before the problem.', 'Is the problem fixed here?', ''] : null;
    }
    const topic = topicOf(p), words = [...mainWords(text)], near = words.some(w => topic.has(w));
    if (i === 2) return at < all.length - 2 ? ['There is more writing after this.', 'Is this your ending?', ''] : ENDS.test(text) || /[!?]$/.test(text) || near ? null : ['Look again.', 'Does this finish your writing?', 'It tells the reader what you want.'];
    if (LINKS.test(text) || saysWhy(text)) return null;
    if (at === 0) return ['That is how your writing begins.', 'Does this say why?', 'Look for because, so or also.'];
    const begin = mainWords(all[0]);
    return words.some(w => !begin.has(w)) && (near || /\b(?:they|them|it|us|you|your|we (?:can|could|will|would|need|get|might|do|are|learn|have))\b/i.test(text)) ? null : ['Look again.', 'Does this say why?', 'Look for because, so or also.'];
  }
  // By pen the page only sees where the lines are. spots: for every part so far [row, left, right], the rows of all pages in one count. last: the last row with writing
  function askPen(p, spots, last) {
    const i = spots.length - 1, names = PARTS[unitOf(p).kind], [row, left, right] = spots[i], over = s => s && s[0] === row && Math.min(s[2], right) - Math.max(s[1], left) > Math.min(s[2] - s[1], right - left) / 2, old = spots.slice(0, i).findIndex(over);
    if (old >= 0) return [`You drew a line here for ${names[old].name}.`, `Is it ${names[i].name}, too?`, ''];
    if (isStory(p)) return i === 2 && spots[1] && row < spots[1][0] ? ['This comes before the problem.', 'Is the problem fixed here?', ''] : null;
    return i === 2 && last - row > 2 ? ['There is more writing after this line.', 'Is this your ending?', ''] : null;
  }
  // What a weak text did all the same. Only what the page can count or find in it, so it is always true
  function didOf(p, text) {
    const all = sentencesOf(text), words = wordsOf(text), first = all[0]?.text ?? '', stops = all.filter(s => s.closed).length, topic = topicOf(p), out = [];
    if (!words.length || strangeWords(text)) return out;
    const own = mainWords(unitOf(p).prompt ?? aboutOf(p)?.say ?? ''), word = words.find(w => quotable(w) && [...mainWords(w)].some(x => topic.has(x) && own.has(x)));
    if (word) out.push(`You wrote about “${quotable(word)}”. That is in your ${isStory(p) && !unitOf(p).prompt ? 'plan' : 'question'}.`);
    const begins = isStory(p) ? /^(?:One (?:day|night|morning|afternoon|evening)|Once|Long ago|Last (?:week|night|year|summer|winter|spring|autumn))\b/.exec(first) : /\bI (?:think|believe)\b/.exec(first);
    if (begins) out.push(isStory(p) ? `You began with “${begins[0]}”. That is a good way to start a story.` : `You began with “${begins[0]}”. That tells us your idea.`);
    else if (!isStory(p) && /\bi (?:think|believe)\b/i.test(first)) out.push('You began with your idea.'); // its small i is not held up as good
    out.push(stops > 1 ? `You wrote ${stops} sentences and ended them with a stop.` : `You wrote ${words.length} words.`);
    return out;
  }
  // Two samples about the same question. what: the one thing to look at
  const pairOf = p => { const all = WRITING_PAIRS[p.unit], own = all[p.topic ?? 0] ?? all[0], id = p.more?.move?.id, more = WRITING_MOVES[id]?.pairs[unitOf(p).kind]; return !more || own.what === id ? own : { what: id, ...more[p.seed % more.length] }; };
  const WHAT = {
    why: 'Does the reason say why?', detail: { opinion: 'Is there something that really happened?', story: 'Can you see it or hear it?' }, open: WRITING_MOVES.open.ask, verb: WRITING_MOVES.verb.ask, end: 'Does the last sentence finish the job?',
  };
  // The next step after the pick: [more like the weak one, more like the strong one]
  const NEXT = {
    why: ['Write one reason again with “because”.', 'Yours says why, too? Tell us more about one reason.'],
    detail: { opinion: ['Write one reason again. Add something that really happened.', 'Yours does it, too? Add a name, a number or a place to one sentence.'],
      story: ['Write one sentence again, so we can see it or hear it.', 'Yours does it, too? Add a colour, a sound or a smell to one sentence.'] },
    end: { opinion: ['Write your last sentence again. Ask the reader to do something.', 'Yours does it, too? Make your last sentence stronger.'],
      story: ['Write your last sentence again. Tell us how the story ends.', 'Yours does it, too? Add a small surprise to your last sentence.'] },
    open: WRITING_MOVES.open.next, verb: WRITING_MOVES.verb.next,
    stop: 'Write one sentence again with a capital letter and a stop.',
  };
  // old: the sentence that the child picked. When it says why already, the page does not ask for “because” again
  const nextStep = (p, what, like, old = '') => {
    const why = what === 'why' && !like && saysWhy(old);
    if (why) return why.toLowerCase() === 'because' ? 'This sentence says why. Write it again and tell us more.' : `This sentence says why. Mend “${why}”, then tell us more.`;
    const n = NEXT[what][unitOf(p).kind] ?? NEXT[what]; return typeof n === 'string' ? n : n[like]; };
  // ---------- An old text, made better ----------
  // Before a new text: one sentence of the last one, two or three minutes. It takes turns with the little practice, so that this sitting stays at 7 minutes. Not before a text like in a test, that is long enough. n: how many texts were finished then
  function dueAgain(pieces, day) {
    const last = pieces.findLast(p => p.date && unitOf(p));
    return !last || openPiece(pieces) || last.more?.again?.date || last.more?.move && !last.more.drill && !last.more.again || testNext(pieces, day) ? null : last;
  }
  // Fewer stops than planned: that first. Else the thing that its samples were not about
  function againWhat(p) {
    if (p.more?.count && p.more.count.stop < plannedOf(p)) return 'stop';
    const was = pairOf(p).what;
    return isStory(p) ? was === 'end' ? 'detail' : 'end' : was === 'why' ? 'detail' : 'why';
  }
  // ---------- For Today ----------
  // The next small step of the Writing door: { id, say, minutes, doneToday }. A button with data-do="write" (or openWriting() and render()) opens exactly this step.
  // burst: five minutes in one go, once a week, on a day between two steps of a text (writing-burst.js). A whole text like in a test is 15 minutes in Today (data-steps="1" on the button), and 26 when the child opens the door.
  // When the step is finished, the page goes home, and the log has a new entry with door 'write' and done: true. Then doneToday is true. “Stop for today” in the middle of step 3 does the same, and the next step is 'write' again.
  // what: 'text' leaves the five minutes out, for a child who picked the text
  function nextWriting(state, today, what) {
    const doneToday = state.log.some(e => e.door === 'write' && e.done && e.date === today), step = (id, say, minutes) => ({ id, say, minutes, doneToday }), open = openPiece(state.writing);
    if (what !== 'text' && (WRITE_BURST.openOne(state.writing) || WRITE_BURST.due(state.writing, today) && writingRests(state, today))) return step('burst', 'Write in one go', WRITE_BURST.minutes(state.writing));
    if (testNext(state.writing, today)) return step('test', 'Write a whole text', 15);
    const long = () => LENGTHS[lengthOf(WRITING_UNITS.find(u => u.id === nextUnit(state.writing, today)))];
    if (!open) return dueAgain(state.writing, today) ? step('again', `Make one old sentence better. Then get ready to write ${long()}`, 7) : step('look', `Get ready to write ${long()}`, 7);
    if (open.step === 1) return step('look', 'Get ready to write', !open.more?.drill || open.more.drill.done ? 4 : 7);
    if (open.step === 2 && open.more?.quick) return step('write', 'Write your text', open.more.spent !== undefined ? Math.max(3, Math.ceil((limitOf(open, 'write') - open.more.spent) / 60)) : 26 - Math.floor((open.more.clock?.think ?? 0) / 60));
    if (open.step === 2) return step('plan', 'Plan your writing', 7);
    // Against the clock: the time that is left, and the five minutes to check. So one that was left in the middle fits into Today again
    if (open.step === 3) return step('write', 'Write your text', open.more?.spent !== undefined ? Math.max(3, Math.ceil((limitOf(open, 'write') - open.more.spent) / 60)) : open.more?.clock ? Math.max(5, Math.ceil((limitOf(open, 'write') - open.more.clock.write) / 60)) + limitOf(open, 'fix') / 60 : { 1: 8, 2: 12, 3: 15 }[unitOf(open).level]);
    return step('check', 'Be the teacher', open.more?.move && !isTyped(open) && !open.more.copy ? open.at ? 5 : 8 : stationsOf(open).length - open.at > 2 ? 10 : 5); // by hand: two minutes for the stops, four for the two sentences, two for the new one
  }
  // When the child opens the door: what there is, the best one first, each { what, say, minutes }. Only one before the first text is finished, or when the short one was done today.
  // Null: nothing to pick. The short one was begun, or a text was begun and the short one of this week is done
  function doorChoices(state, today) {
    const pieces = state.writing, open = openPiece(pieces), begun = WRITE_BURST.openOne(pieces), due = WRITE_BURST.due(pieces, today), short = { what: 'burst', say: 'Write in one go. Do not stop.', minutes: WRITE_BURST.minutes(pieces) };
    if (open ? !due : begun) return null;
    const next = nextWriting(state, today, 'text'), text = { what: 'text', ...next.id === 'test' ? { say: 'Write a whole text today', minutes: 26 } : { say: next.say, minutes: next.minutes } };
    if (!pieces.some(p => p.date && unitOf(p)) || pieces.some(p => WRITE_BURST.is(p) && p.date === today)) return [text];
    return due && !open ? [short, text] : [text, short];
  }
  // ---------- For grown-ups: three places to look at ----------
  // Each: [what to do, a right one, a wrong one, the buttons from the weakest to the best]. The number of the button is what is kept
  const THREE = [
    { id: 'stops', name: '有没有该停没停的地方', both: ['用手指着，从头到尾看一遍。每句话最后要有 <b>.</b>、<b>?</b> 或 <b>!</b>，每句话都要用大写字母开头。', 'We saw a frog. It was green.', 'We saw a frog it was green', ['有要改的地方', '都对了']] },
    { id: 'parts', name: ['数一数理由有几个', '有没有出事，有没有解决'],
      opinion: ['理由要说出「为什么」。找 because、First、Also、Another reason 后面的话。同一个意思说两遍，只算一个。没有这些词也可能写了，请孩子指给您看。', 'Dogs are good pets because they play with you.', 'I like dogs. Dogs are good.', ['没有', '1 个', '2 个或更多']],
      story: ['找 But then、Suddenly 后面：出了什么麻烦？再看最后：麻烦怎么解决的？没有这些词也可能写了，请孩子指给您看。', 'But then the ball fell in the pond. Sam hooked it out with a stick.', 'We went to the park. We played. We went home.', ['没有出事', '出了事，没解决', '出了事，也解决了']] },
    { id: 'aloud', name: '请孩子念一遍', both: ['您不用懂每个词，只听他在哪里卡住、念不下去。卡住了就停在那里，请他看看是不是漏了词、词的顺序不对。有错他自己改；只是词难念，就不用改。', 'I fell because I ran too fast.', 'I fell because ran fast too.', ['有不通的地方', '都念得通']] },
  ];
  // One question about the move of the text. Its answer is more.move.seen: 0 not yet, 1 nearly, 2 yes
  const oneOf = p => { const m = WRITING_MOVES[p.more.move.id]; return { name: m.zh, both: [...m.grown, ['还没有', '有一点', '有']] }; };
  const threeDone = p => p.more?.move ? p.more.move.seen !== undefined : !!p.more?.three && THREE.every(t => p.more.three[t.id] !== undefined);
  // The first weak one counts. praise and next: what to say to the child, in English and Chinese. drill: the little practice of the next text
  function threeResult(p, kind = unitOf(p).kind) {
    if (p.more.move) { const { say: [praise, next], drill } = WRITING_MOVES[p.more.move.id], { seen } = p.more.move; return { praise: seen ? praise : ['You wrote it all on your own.', '这篇全是你自己写的。'], next: seen === 2 ? null : next, drill: seen === 0 ? drill : null }; }
    const m = p.more.three, story = kind === 'story';
    const praise = m.parts === 2 ? story ? ['Your story has a problem, and you fixed it.', '你的故事出了麻烦，也解决了。'] : ['You gave two good reasons.', '你说出了两个理由。'] : m.stops ? ['You know where your sentences stop.', '你知道每句话停在哪里。'] : m.aloud ? ['It was good to listen to you.', '听你念很舒服。'] : ['You wrote it all on your own.', '这篇全是你自己写的。'];
    const next = !m.stops ? ['Let’s find one place that needs a full stop.', '我们一起找一个要加句号的地方。'] : m.parts < 2 ? story ? ['What went wrong? How was it fixed? Tell me first, then write it.', '出了什么事？怎么解决的？先讲给我听，再写下来。'] : ['Can you tell me one more reason why?', '还有什么理由？再说一个给我听。'] : !m.aloud ? ['Let’s fix the one sentence where you stopped.', '我们把你卡住的那一句改好。'] : null;
    return { praise, next, drill: !m.stops ? 'marks' : m.parts < 2 ? story ? 'close' : 'example' : !m.aloud ? 'join' : null };
  }

  // For the list of everything on the parent page: [what, how often]
  function doneRows(pieces) {
    const n = has => { const all = pieces.filter(p => has(p.more ?? {})).length; return all ? `${all} 篇` : ''; };
    return [['自己圈句号、勾大写（手写的）', n(m => m.count?.stop || m.count?.cap)], ['自己找理由和结尾，或故事的几部分', n(m => m.parts?.length)], ['和两段短范文比，改好自己的一句', n(m => m.pair?.like !== undefined)], ['开新的一篇以前，先改上一篇的一句', n(m => m.again?.date)], ['手写的，把理由句（或出事的那句）和结尾句打给网页查', n(m => m.said?.main || m.copy)], ['一口气写的短文', (all => all ? `${all} 篇` : '')(pieces.filter(WRITE_BURST.is).length)], ['大人看过这一招（以前是只看 3 处）', n(m => m.three || m.move?.seen !== undefined)]];
  }

  // For the top of the part on the parent page: how long the texts are now, and what the last one was about
  const moveSay = pieces => { const last = pieces.findLast(p => unitOf(p) && p.more?.move), level = longestYet(pieces); return `<p><b>现在写到「${['4 句', '8 句', '三段'][level - 1]}」这一级。</b>${last ? `最近一篇练的是：${WRITING_MOVES[last.more.move.id].zh}。` : ''}</p>`; };

  // For grown-ups: what the page could see in the two sentences
  function saidZh(p, key) {
    const text = p.more.said[key] ?? '', odd = unsure(p, key), story = isStory(p);
    if (odd) return `${{ 'What is your last sentence?': '和上一句打成了同一句', 'Can you say more?': '说了 because，后面的理由还很空，请问孩子：Why?', 'Does it say why?': '网页没看出「为什么」，请问孩子：Why?', 'Does something go wrong here?': '网页没看出哪里出了事，请孩子讲给您听', 'Does it tell us how the story ends?': '网页没看出故事怎么收尾，请孩子讲给您听', 'Does it finish your writing?': '网页没看出这是结尾，请孩子讲给您听' }[odd[1]] ?? (/^I cannot/.test(odd[0]) ? '网页读不懂这句，请孩子念给您听' : '网页没看出和题目的关系，请孩子讲给您听')}`;
    return key === 'end' ? '看起来是结尾' : story ? '看得出这里出了事' : saysWhy(text) ? '用 because 说出了理由' : '看起来说了理由，没有用 because';
  }

  const rules = { SAYS_TWO, unsure, saidZh, moveSay, oddText, askBack, askPen, didOf, doorChoices, seen, doneRows, stationsOf, plannedOf, tooFew, leftOver, PARTS, countMarks, mainWords, sameReason, offTopic, pairOf, WHAT, NEXT, nextStep, dueAgain, againWhat, nextWriting, THREE, threeDone, threeResult };
  if (typeof document === 'undefined') return rules;

  // ---------- Step 4 on the screen ----------
  // sub: where the child is inside one part. It starts again after the page was closed; the marks and the words are kept
  let saidNotes = null, saidAsked = new Set(), saidTimes = {}, saidLooks = 0; // the two sentences by hand: what the page says under each, what it asked already, how often it said a mistake, how often it looked
  let copySkip = [], copySaid = ''; // the two sentences that are typed: what stays as it is, and what the page said last
  let looks = 0; // how often the child counted the stops, or the capital letters, of this text and they did not fit
  let asked = new Set(), sure = null; // the sentences that the page asked about, and the question that is on the screen
  let sub = '', short = false, pick = null, before = 0, was = '', again = false; // short: "Write a bit more first". pick: the sentence that was tapped. before: green lines that were there already. again: this is an old text
  const STOPS = { stop: ['stop', 'stops'], cap: ['capital letter', 'capital letters'] }, many = (n, [one, more]) => `${n} ${n === 1 ? one : more}`;
  const here = p => again ? 'pair' : stationsOf(p)[p.at], partAt = p => Number(here(p).slice(4)), partName = p => `part${partAt(p) + 1}`;
  const marksOf = kind => Object.keys(kept.pages).filter(n => n.startsWith(`${kind}-`) && hasInk(n)).sort();
  const total = kind => marksOf(kind).reduce((n, name) => n + countMarks(kept.pages[name]), 0);
  const greens = () => pageNames().reduce((n, name) => n + kept.pages[name].filter(s => s.fix).length, 0);
  const OLD = () => again ? 'olda' : 'old', NEW = () => again ? 'newa-0' : 'new-0';
  const recordOf = p => again ? p.more.again : (p.more ??= {}).pair ??= {}, whatOf = p => again ? p.more.again.what : pairOf(p).what;
  const paper = (name, strokesOn = kept.pages[name]) => { showPage(name); strokes = strokesOn ?? []; };

  // Gets the part ready that comes now. Called when the text is opened and after every part
  function enter(p) {
    if (!again && p.step === 4 && !p.at && !isTyped(p)) if (p.more?.move && !p.more.copy) p.more.said ??= {}; else (p.more ??= {}).copy ??= ''; // every text by hand: the child types two sentences, and the page can read those. Without move: a text from before that
    saidNotes = null; saidAsked = new Set(); saidTimes = {}; saidLooks = 0;
    copySkip = []; copySaid = '';
    short = false; pick = null; asked = new Set(); sure = null; looks = 0;
    let at = here(p);
    if (at === 'topic' && !offTopic(p)) { p.at++; at = here(p); }
    if (at === 'look' || !at) { sub = ''; if (!isTyped(p)) paper('page-0'); return; }
    if (at === 'copy' || at === 'say') { sub = at; paper('page-0'); return; }
    if (at !== 'pair') { sub = at === 'topic' ? 'ask' : 'mark'; if (at === 'word') { was = p.more?.text ?? ''; if (!isTyped(p)) before = greens(); } if (!isTyped(p)) paper(['drill', 'word'].includes(at) ? 'page-0' : `${at.startsWith('part') ? partName(p) : at}-0`); return; }
    const r = recordOf(p), typed = isTyped(p);
    if (isSaid(p)) { sub = r.like === undefined ? 'pick' : 'new'; paper(NEW()); return; }
    sub = !again && r.like === undefined ? 'pick' : (typed ? !r.old : !marksOf(OLD()).length) ? 'old' : 'new';
    if (!typed) paper(sub === 'new' ? NEW() : `${OLD()}-0`);
  }
  const isSaid = p => !again && !!p.more?.said && !isTyped(p);
  function forward(p) { p.at++; enter(p); }

  const go = (act, text, ready) => `<button class="go" data-do="${act}" ${ready === undefined ? '' : `data-ready ${ready ? '' : 'disabled'}`}>${text}</button>`, plain = (act, text) => `<button data-do="${act}">${text}</button>`;
  // The same Hear it button as everywhere (use.js). The marks . ? ! are said as words
  const hears = html => { writerHeard = tidy(html.replace(/<b id="tally">.*?<\/b>/, '').replace(/ \. (and|or) \? \1 !/g, ' a full stop, a question mark $1 an exclamation mark')); };
  const says = (head, big, how, ...buttons) => { hears(`${big} ${how}`); return `${head ? `<p class="ask">${head}</p>` : ''}<div role="status"><p class="big">${big}</p>${how ? `<p class="how">${how}</p>` : ''}</div>${buttons.join('')}`; };
  const more = 'Write a bit more first.';
  const progress = () => again ? 'This is from your last text.' : '';
  // How many parts are left, at the top, in the same words as in the practice (roadView in app.js)
  function toGo(p) { const left = p.step === 4 && !p.date && unitOf(p) ? stationsOf(p).length - p.at : 0; return left > 0 ? `<b class="left">${left > 1 ? `${left} to go` : 'Last one'}</b>` : ''; }

  // Marks or sentences that are counted
  function countPanel(p, kind) {
    const n = total(kind), plan = plannedOf(p), stops = p.more?.count?.stop ?? 0;
    if (sub === 'mend') return says('Your green pen', kind === 'stop' ? 'Put in the stop that is missing.' : 'Make it a capital letter.', 'You can write on your own words now.', go('count', 'Count again'));
    if (sub === 'mark') return says(progress(), kind === 'stop' ? 'You are the teacher. Circle every stop.' : 'Tick every capital letter that begins a sentence.', `${kind === 'stop' ? 'Look for . and ? and !' : 'Do not tick small letters.'} <b id="tally">${tally(kind)}</b>`, go('counted', 'That is all'));
    const mend = kind === 'stop' ? 'Put in a stop' : 'Mend a letter';
    // Looked twice, and it still does not fit: that is enough for a child alone. The number is on the parent page (stopsSay, marksSay)
    if (looks > 1) return says('', 'You looked two times. Go on now.', 'A grown-up can look at this with you later.', go('forward', 'Go on'), plain('mend', mend));
    if (sub === 'ask') return says('', 'Show this to a grown-up, now or later.', kind === 'stop' ? 'Read it to them and listen for the stops.' : 'Look for the capital letters together.', go('forward', 'Go on'), plain('mend', mend));
    // Too few stops say nothing about the capital letters. Then the plan counts, so 0 is never enough
    const byPlan = kind === 'stop' || tooFew(p, stops), low = n < (byPlan ? plan : stops), stuck = kind === 'stop' ? tooFew(p, n) : n === 0;
    const first = !byPlan ? `You found ${many(stops, STOPS.stop)}.` : stageOf(p) === 3 ? `A text like this needs ${plan} sentences or more.` : `You need ${plan} sentences or more.`;
    if (kind === 'stop' && oddText(p, { stop: n, lines: linesNow() })) return says(progress(), `${linesSay()} You found ${many(n, STOPS.stop)}.`, 'Read it out loud, one word after the other. Can you read it all?', go('mend', 'Write more, or put in a stop'), plain('askGrownUp', 'Ask a grown-up to look'));
    const found = kind === 'stop' ? `You found ${many(n, STOPS.stop)}.` : `You ticked ${many(n, STOPS.cap)}.`;
    return says(progress(), `${first} ${found}`, !low ? 'I can only count. I cannot read your writing.' : kind === 'stop' ? 'Where does your voice stop?' : n ? 'Which sentence begins with a small letter?' : 'Look at the first letter after every stop.',
      ...low ? [go('mend', mend), stuck ? plain('askGrownUp', 'Ask a grown-up to look') : plain('forward', 'They are all there')] : [go('forward', 'Go on')]);
  }
  // Do the marks not fit the plan, the paper or the stops?
  const offCount = (p, kind) => { const n = p.more.count[kind], stops = p.more.count.stop ?? 0; return kind === 'stop' ? n < plannedOf(p) || oddText(p, p.more.count) : n < (tooFew(p, stops) ? plannedOf(p) : stops); };
  const tally = kind => `You ${kind === 'cap' ? 'ticked' : 'found'} ${total(kind)}.`;
  function partPanel(p) {
    const part = PARTS[unitOf(p).kind][partAt(p)], typed = isTyped(p);
    if (sub === 'add') return says(short ? more : 'No problem. Write it now.', part.name[0].toUpperCase() + part.name.slice(1), `You can begin: <i>${part.begin}</i>${typed ? '' : ' Then draw an arrow to its place.'}`, go('added', 'I wrote it'), plain('leaveOut', 'Not now'));
    if (sub === 'same') return says(progress(), 'Are these the same reason?', 'They use the same words.', go('forward', 'No, they are different'), plain('add', 'Yes. I will write a new one'));
    if (sure) return says(sure[0], sure[1], `${sure[2]} ${typed ? 'Or tap another one.' : 'Or rub it out and draw a new line.'}`.trim(), go('found', 'Yes'), plain('add', 'I cannot find it'));
    return says(progress(), `${typed ? 'Tap' : 'Draw a line under'} ${part.name}.`, short ? 'That was your first reason. Is there another one?' : part.how, go('found', typed ? 'This one' : 'I drew it', typed ? pick !== null : marksOf(partName(p)).length), plain('add', 'I cannot find it'));
  }
  const nextLine = p => nextStep(p, whatOf(p), again ? 0 : recordOf(p).like, sub === 'old' ? '' : recordOf(p).old);
  const oldPanel = p => says(progress(), nextLine(p), isTyped(p) ? 'Tap that sentence.' : 'Draw a line under that sentence.', go('chosen', 'This one', isTyped(p) ? pick !== null : marksOf(OLD()).length));

  // The writing with the marks of one kind on top. The writing itself cannot be changed here
  function markPaper(p, panel) {
    const [kind, n] = pageAt.split('-'), tabs = Array.from({ length: p.pages }, (_, i) => `<button data-do="page" data-n="${i}" aria-pressed="${i === Number(n)}" aria-label="Page ${i + 1}">${i + 1}</button>`).join('');
    return writer(`paper-and-plan step-4 marks-${kind}`, `<aside>${panel}</aside><section class="sheet-side">${inkTools(`<div class="pages"><span>Page</span>${tabs}</div>`)}
      <div class="pad ruled over" data-sheet="${PAGE}" style="--rows:${PAGE[2]}">${inkSvg(kept.pages[`page-${n}`], PAGE)}</div></section>`);
  }
  const choices = p => sentencesOf(p.more.text ?? '').map(s => s.text);
  const tapSheet = (p, panel) => writer('paper-and-plan step-4 tap-lines', `<aside>${panel}</aside><section class="sheet-side"><div class="own-lines">${choices(p).map((t, i) => `<button data-do="tap" data-n="${i}" aria-pressed="${pick === i}">${t}</button>`).join('')}</div></section>`);

  // Where the lines of one part are: [row, left, right]. The rows of all pages are counted on
  const rowOf = (name, list) => { const high = PAGE[1] / PAGE[2], rows = list.map(s => Math.max(0, Math.min(PAGE[2] - 1, Math.floor((s.pts.reduce((n, q) => n + q[1], 0) / s.pts.length - high * .3) / high)))); return [Math.min(...rows), Math.max(...rows)].map(r => r + PAGE[2] * Number(name.split('-')[1])); };
  function spotOf(kind) {
    const name = marksOf(kind)[0], xs = name ? kept.pages[name].flatMap(s => s.pts.map(q => q[0])) : [];
    return name ? [rowOf(name, kept.pages[name])[0], Math.min(...xs), Math.max(...xs)] : null;
  }
  // The rows of the paper that the line under the old sentence touches. The line is a little below its words
  function oldRows() {
    const name = marksOf(OLD())[0], ys = kept.pages[name].flatMap(s => s.pts.map(p => p[1])), high = PAGE[1] / PAGE[2], row = y => Math.max(0, Math.min(PAGE[2] - 1, Math.floor((y - high * .3) / high)));
    const from = row(Math.min(...ys)), to = Math.min(row(Math.max(...ys)), from + 2), w = PAGE[0], h = (to - from + 1) * high;
    return inkSvg(kept.pages[`page-${name.split('-')[1]}`], [w, h, to - from + 1]).replace(`viewBox="0 0 ${w} ${h}"`, `viewBox="0 ${from * high} ${w} ${h}" data-rows="${to - from + 1}"`);
  }
  const words = text => `<p class="own-words">${text}</p>`;
  // The first lines of the paper, or the whole page when the sentence was not typed
  const firstRows = whole => { const [w, h, rows] = PAGE, high = h / rows; return whole ? inkSvg(kept.pages['page-0'], PAGE) : inkSvg(kept.pages['page-0'], [w, high * 2, 2]).replace('<svg ', '<svg data-rows="2" '); };
  function rewriteView(p) {
    const r = recordOf(p), typed = isTyped(p), old = typed || r.old ? words(r.old) : isSaid(p) ? firstRows(whatOf(p) !== 'open') : oldRows(), done = sub === 'both';
    hears(done ? '' : nextLine(p));
    const now = typed ? done ? words(r.now) : `<textarea id="better" aria-label="Your new sentence" maxlength="900" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" placeholder="Write it here.">${r.now ?? ''}</textarea>`
      : done ? inkSvg(kept.pages[NEW()], STRIP) : `<div class="pad ruled" data-sheet="${STRIP}" style="--rows:${STRIP[2]}"></div>`;
    const swap = done && typed && !again && (p.more.text ?? '').split(r.old).length === 2 ? plain('swap', 'Put it in my writing') : '';
    return writer(`rewrite ${done ? 'both' : ''} ${typed ? 'typed-one' : ''}`, `<p class="says ${short ? 'again' : ''}" role="status">${done ? 'Read both out loud. What is better now?' : short ? more : nextLine(p)}</p>
      ${isSaid(p) ? `<p class="like-this">${HIGHLIGHT(pairOf(p).strong)}</p>` : ''}<div class="old-new"><section><h2>Before</h2>${old}</section><section class="now-side"><h2>Now</h2>${done || typed ? '' : inkTools('<p></p>')}${now}</section></div>`, `${swap}${done ? go(again ? 'againDone' : 'forward', again ? 'I am finished' : 'Go on') : go('wroteBetter', 'I wrote it', betterReady())}`);
  }
  const betterReady = () => isTyped(piece) ? !!recordOf(piece).now?.trim() : hasInk(NEW());
  const HIGHLIGHT = text => text.replace(/\*([^*]+)\*/g, '<mark>$1</mark>');
  function pairView(p) {
    const pair = pairOf(p), shown = sub === 'told', list = [['weak', 0], ['strong', 1]];
    if (p.seed % 2) list.reverse();
    hears(shown ? nextLine(p) : `Here are parts of two texts. Which one is more like yours? ${WHAT[pair.what][unitOf(p).kind] ?? WHAT[pair.what]}`);
    return writer('pair', `${p.more?.move && !shown ? `<p class="move"><b>${WRITING_MOVES[p.more.move.id].name}</b></p>` : ''}<p class="says" role="status">${shown ? `The yellow part does it.` : 'Which one is more like yours?'}</p><p class="own-ask">${shown ? nextLine(p) : `<b>${WHAT[pair.what][unitOf(p).kind] ?? WHAT[pair.what]}</b>`}</p>
      <div class="cards">${list.map(([k, n]) => `<button data-do="like" data-n="${n}" ${shown ? 'disabled' : ''} class="${shown && recordOf(p).like === n ? 'picked' : ''}">${shown ? HIGHLIGHT(pair[k]) : pair[k].replace(/\*/g, '')}</button>`).join('')}</div>
      <footer>${shown ? go('toOld', 'Show me my writing') : ''}</footer>`);
  }

  // The reason (or the problem) and the ending, typed from the paper. One thing under each: first what it says, then the spelling. The green pen mends the paper next to it
  function saidNote(p, key) {
    if (!saidAsked.has(key)) { saidAsked.add(key); const odd = unsure(p, key); if (odd) return { open: true, say: `${odd[0]} ${odd[1]}`, more: odd[2] }; }
    const text = p.more.said[key], fix = fixesOf(text, { least: 0 }).find(f => !COULD_BE.test(f.key) && (saidTimes[f.key] ?? 0) < 2);
    if (fix) { const n = saidTimes[fix.key] = (saidTimes[fix.key] ?? 0) + 1; return { open: true, say: fix.say, more: n > 1 ? fix.help : '' }; }
    return { say: !unsure(p, key) && praisesOf(text)[0]?.say || 'I found nothing to mend here.' };
  }
  function sayView(p) {
    const said = p.more.said, two = SAYS_TWO[unitOf(p).kind], open = saidNotes && ['main', 'end'].some(k => saidNotes[k].open), more = open && saidLooks < 4;
    const top = short ? 'Type both sentences first.' : !saidNotes ? 'Find these two sentences. Type them just as you wrote them.' : open ? 'Mend it here. Then mend your paper with the green pen.' : 'I can only check a few things. A grown-up can find more.';
    hears(`${top} ${saidNotes ? '' : `${two.main.head}. ${two.end.head}.`} ${['main', 'end'].map(k => saidNotes ? `${saidNotes[k].say} ${saidNotes[k].more ?? ''}` : '').join(' ')}`);
    const box = k => `<label class="said"><b>${two[k].head}</b><textarea data-said="${k}" maxlength="300" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" placeholder="Type it here.">${said[k] ?? ''}</textarea></label>${saidNotes ? `<p class="note ${saidNotes[k].open ? 'open' : ''}">${saidNotes[k].say}${saidNotes[k].more ? ` ${saidNotes[k].more}` : ''}</p>` : ''}`;
    return paperView(p, `<div class="saying"><p class="${short ? 'ask nudge' : 'ask'}" role="status">${top}</p>${box('main')}${box('end')}<div class="copy-buttons">${!saidNotes ? go('saidBoth', 'I typed them') + (short ? plain('forward', 'Not now') : '') : more ? go('saidAgain', 'Look again') + plain('forward', 'Go on') : go('forward', 'Go on')}</div></div>`);
  }
  // The two longest sentences from the paper with the keyboard, and the page reads them by the fixed rules
  const copyFix = p => fixesOf(p.more.copy ?? '', { least: 0 }).filter(f => !COULD_BE.test(f.key) && !copySkip.includes(f.key))[0];
  function copyView(p) {
    if (sub === 'green') return paperView(p, says('Your green pen', 'Now mend it on your paper, too.', 'Look for the same mistake in the rest of your writing.', go('forward', 'Go on')));
    const fix = sub === 'looked' ? copyFix(p) : null, good = sub === 'looked' ? praisesOf(p.more.copy)[0]?.say ?? didOf(p, p.more.copy)[0] ?? '' : '', n = Number(pageAt.split('-')[1]);
    const top = sub === 'copy' ? says(short ? 'Type a bit more first.' : '', 'Find your 2 longest sentences. Type them here.', 'Type them just as you wrote them.') : fix ? (good && !copySaid ? `<p class="how">${good}</p>` : '') + says(copySaid === fix.key ? 'Look here again:' : 'Make this better:', fix.say, copySaid === fix.key ? fix.help : fix.quote ? `<q>${fix.quote}</q>` : '')
      : says(good, (copySkip.length ? 'That is all I can check.' : 'I found nothing to mend here.'), 'I can only check a few things. A grown-up can find more.');
    const act = sub === 'copy' ? go('copied', 'I typed them') + (short ? plain('forward', 'Not now') : '') : fix ? go('copyAgain', 'Look again') + plain('copyLeave', 'Leave it like this') : go(copySaid ? 'copyGreen' : 'forward', 'Go on');
    return writer('paper-and-plan step-4 copying', `<aside>${top}<textarea id="copy" aria-label="Your two longest sentences" maxlength="900" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" placeholder="Type here.">${p.more.copy ?? ''}</textarea><div class="copy-buttons">${act}</div></aside><section class="sheet-side">${p.pages > 1 ? `<div class="tools"><div class="pages"><span>Page</span>${Array.from({ length: p.pages }, (_, i) => `<button data-do="page" data-n="${i}" aria-pressed="${i === n}" aria-label="Page ${i + 1}">${i + 1}</button>`).join('')}</div></div>` : ''}${inkSvg(kept.pages[`page-${n}`], PAGE)}</section>`);
  }

  function view(p) {
    const at = here(p), typed = isTyped(p), paperOr = panel => pageAt.startsWith('page') ? paperView(p, panel) : markPaper(p, panel);
    if (!at || at === 'look') return null; // writing.js has these two
    if (at === 'pair') return sub === 'pick' || sub === 'told' ? pairView(p) : sub === 'old' ? typed ? tapSheet(p, oldPanel(p)) : markPaper(p, oldPanel(p)) : rewriteView(p);
    if (at === 'copy') return copyView(p);
    if (at === 'say') return sayView(p);
    if (at === 'topic') return typeView(p, sub === 'mend' ? says(progress(), 'Mend it now.', `Write about this: <i>${aboutOf(p).say}</i>`, go('forward', 'Go on')) : says(progress(), 'Is your text still about this?', `<i>${offTopic(p)}</i>`, go('forward', 'Yes, it is'), plain('mend', 'No. I will mend it')));
    if (at === 'drill') { const d = drillOf(p), panel = says(progress(), d.find, d.how, go('forward', 'I checked this')); return typed ? typeView(p, panel) : paperView(p, panel); }
    if (at === 'word') { const panel = says(short ? 'Change one word first.' : '', 'Swap one plain word.', `Find a word like went, said, nice or big. ${typed ? 'Change it to a stronger one.' : 'Cross it out and write a stronger one.'} Ask:<br>${isStory(p) ? 'How did it move?<br>How did it sound?<br>How did it look or feel?' : 'What kind is it?<br>How big is it, or how many?<br>How does it look or feel?'}`, go('swapped', 'I swapped it'), plain('forward', 'Not now')); return typed ? typeView(p, panel) : paperView(p, panel); }
    if (at.startsWith('part')) return typed ? sub === 'add' ? typeView(p, partPanel(p)) : tapSheet(p, partPanel(p)) : paperOr(partPanel(p));
    return paperOr(countPanel(p, at));
  }
  // After every line of the pen, or a letter in the box
  function changed() {
    const box = document.getElementById('tally'), at = here(piece);
    if (box) box.textContent = tally(at);
    return again || at === 'pair' ? sub === 'new' ? betterReady() : marksOf(OLD()).length > 0 : at?.startsWith('part') ? sub === 'mark' && marksOf(partName(piece)).length > 0 : true;
  }
  // The last page when two lines on it are free, else a new one
  function freePage(p) {
    const n = p.pages - 1, low = Math.max(0, ...(kept.pages[`page-${n}`] ?? []).flatMap(s => s.pts.map(x => x[1])));
    return low < PAGE[1] * 4 / PAGE[2] || p.pages >= MOST_PAGES ? n : p.pages++;
  }
  const actions = {
    counted() { const p = piece, at = here(p); ((p.more ??= {}).count ??= {})[at] = total(at); if (at === 'stop') p.more.count.lines = linesNow(); sub = 'counted'; const off = offCount(p, at); looks += off; if (isSaid(p) && !off) forward(p); }, // the numbers fit: nothing to say, and it was not read, so no praise
    askGrownUp() { sub = 'ask'; },
    mend() { sub = 'mend'; if (!isTyped(piece)) paper(`page-${pageAt.split('-')[1]}`); },
    count() { sub = 'mark'; paper(`${here(piece)}-${pageAt.split('-')[1]}`); },
    forward() { const at = here(piece); if (at.startsWith('part') && sub === 'same') keepPart('found'); forward(piece); },
    tap({ n }) { pick = pick === Number(n) ? null : Number(n); short = false; sure = null; },
    found() {
      const p = piece, i = partAt(p), text = choices(p)[pick], one = p.more?.parts?.[0]?.text;
      if (isTyped(p) && i === 1 && !isStory(p) && one) {
        if (text === one) { short = true; pick = null; return; }
        if (sameReason(one, text, aboutOf(p)?.say)) { sub = 'same'; return; }
      }
      const key = isTyped(p) ? pick : 'pen';
      sure = asked.has(key) ? null : isTyped(p) ? askBack(p, i, pick, choices(p)) : askPen(p, Array.from({ length: i + 1 }, (_, n) => spotOf(`part${n + 1}`)), Math.max(...pageNames().filter(hasInk).map(n => rowOf(n, kept.pages[n]).at(-1))));
      if (sure) { asked.add(key); return; }
      keepPart('found'); forward(p);
    },
    add() { sub = 'add'; sure = null; short = false; pick = null; if (!isTyped(piece)) { paper(`page-${freePage(piece)}`); before = greens(); } else before = wordsOf(piece.more.text ?? '').length; },
    added() {
      short = isTyped(piece) ? wordsOf(piece.more.text ?? '').length < before + 3 : greens() <= before || noSentence(strokes.filter(s => s.fix).slice(before - greens()), PAGE);
      if (short) return;
      if (isTyped(piece)) { sub = 'mark'; return; } // now it can be tapped
      keepPart('added'); forward(piece);
    },
    swapped() { short = isTyped(piece) ? (piece.more.text ?? '').trim() === was.trim() : greens() <= before; if (!short) forward(piece); },
    leaveOut() { keepPart('none'); forward(piece); },
    like({ n }) {
      const p = piece, r = recordOf(p), what = whatOf(p); r.like = Number(n); sub = 'told';
      if (isSaid(p)) { const old = what === 'open' ? '' : p.more.said[what === 'end' ? 'end' : 'main']?.trim(); if (old) r.old = old; sub = 'new'; paper(NEW()); } // straight on: the sentence is there already
    },
    toOld() { enter(piece); },
    chosen() { if (isTyped(piece)) recordOf(piece).old = choices(piece)[pick].slice(0, 900); sub = 'new'; pick = null; if (!isTyped(piece)) paper(NEW()); },
    wroteBetter() { short = isTyped(piece) ? wordsOf(recordOf(piece).now).length < 3 : noSentence(strokes); if (short) return; if (isSaid(piece)) { forward(piece); return; } sub = 'both'; strokes = []; },
    swap() { const r = recordOf(piece); piece.more.text = keepText(piece.more.text.replace(r.old, () => r.now)); forward(piece); },
    againDone() { piece.more.again.date = today(); again = false; openWriting({ what: 'text' }); }, // and now the new text
    saidBoth() { const { main = '', end = '' } = piece.more.said; short = [main, end].some(t => wordsOf(t).length < 3); if (!short) actions.saidAgain(); },
    saidAgain() { saidLooks++; saidNotes = { main: saidNote(piece, 'main'), end: saidNote(piece, 'end') }; },
    copied() { short = fewWords(piece.more.copy ?? '') || wordsOf(piece.more.copy).length < 8; if (!short) { sub = 'looked'; copySaid = ''; } },
    copyAgain() { const f = copyFix(piece); copySaid = f?.key ?? copySaid; },
    copyLeave() { const f = copyFix(piece); copySkip.push(f.key); },
    copyGreen() { sub = 'green'; paper(pageAt); },
  };
  function keepPart(how) { const p = piece, text = isTyped(p) && pick !== null ? { text: choices(p)[pick].slice(0, 300) } : {}; ((p.more ??= {}).parts ??= [])[partAt(p)] = { how, ...text }; }
  document.addEventListener('input', e => { const key = e.target.dataset?.said; if (key) { piece.more.said[key] = keepText(e.target.value).replace(/\s+/g, ' ').slice(0, 300); save(); } if (e.target.id === 'copy') { piece.more.copy = keepText(e.target.value).slice(0, 900); save(); } if (e.target.id === 'better') { recordOf(piece).now = keepText(e.target.value).slice(0, 900); enough(); save(); } });

  // On the parent page: the child read this text to a grown-up
  document.addEventListener('click', e => { const b = e.target.closest?.('[data-seen]'), p = b && state.writing.find(p => p.id === b.dataset.seen); if (p) { (p.more ??= {}).read = true; save(); render(); } });

  // Opens an old text to make it better, or null. When its handwriting is no longer on this iPad it is let go, and the next unit comes
  function openAgain() {
    again = false;
    const p = dueAgain(state.writing);
    if (!p) return null;
    p.more ??= {};
    p.more.again ??= { n: finishedPieces().length, what: againWhat(p), date: null };
    again = true;
    return p;
  }
  const lostAgain = p => again && !isTyped(p) && !pageNames().some(hasInk);
  function letGo(p) { p.more.again.date = today(); again = false; save(); }

  // ---------- Marks for grown-ups ----------
  const KINDS = ['stop', 'part1', 'part2', 'part3', 'cap', 'old', 'olda'];
  const withMarks = (pages, name) => inkSvg([...pages[name], ...KINDS.flatMap(k => pages[`${k}-${name.split('-')[1]}`] ?? [])], PAGE);
  function stopsSay(p) {
    const n = p?.more?.count?.stop;
    if (n === undefined || !unitOf(p)) return '';
    return `<p class="child-marks"><b>这篇自己圈了 ${n} 个句号（问号、感叹号也算），计划至少写 ${plannedOf(p)} 句。</b>${tooFew(p, n) ? '圈得太少：可能没写句号，也可能没找到。请陪孩子念一遍，声音停下来的地方，看看有没有句号。' : ''}</p>`;
  }
  function marksSay(p) {
    if (!p || !unitOf(p)) return '';
    const { count, parts } = p.more ?? {}, all = PARTS[unitOf(p).kind], out = [];
    if (count?.cap !== undefined) out.push(`勾出 ${count.cap} 个句首大写${count.cap < (count.stop ?? 0) ? `，比圈的句号少 ${count.stop - count.cap} 个，请一起看看哪一句开头是小写` : ''}`);
    (parts ?? []).forEach((x, i) => x && out.push(`${all[i].zh}：${{ found: '找到了', added: '检查时补写的', none: '没找到' }[x.how]}`));
    return stopsSay(p) + (out.length ? `<p class="child-marks">孩子自己检查的：${out.join('；')}。${isTyped(p) ? '' : '紫色是孩子做的记号，绿色是检查时补的字。'}</p>` : '');
  }
  // The two sentences that matter most, first on the page
  function saidSay(p) {
    if (!p?.more?.said?.main && !p?.more?.said?.end) return '';
    const two = SAYS_TWO[unitOf(p).kind];
    return `<h3>最要紧的两句（孩子从纸上打下来的）</h3>${['main', 'end'].filter(k => p.more.said[k]?.trim()).map(k => `<p><b>${two[k].zh}</b>：${saidZh(p, k)}。</p>${typedMarks(p.more.said[k])}`).join('')}`;
  }
  // The sentence that was written again, old and new
  function betterSay(p, pages) {
    const strip = name => pages[name]?.length ? inkSvg(pages[name], STRIP) : '';
    const pairs = [[p?.more?.pair, 'new-0', '改写的一句'], [p?.more?.again, 'newa-0', '过了一阵再改的一句']].map(([r, name, title]) => { const now = r?.now ? words(r.now) : strip(name); return now ? `<h3>${title}</h3><div class="sheets" lang="en">${r?.old ? `${words(r.old)}` : ''}${now}</div>` : ''; });
    return (p?.more?.copy ? `<h3>从纸上打下来的句子</h3>${typedMarks(p.more.copy)}` : '') + pairs.join('');
  }
  // A typed text with a number at every place that is surely wrong, and one line for each number. What the page is not sure of is not here
  function typedMarks(text) {
    const sure = sureOf(text), spots = sure.flatMap((f, i) => f.places.map(([from, to]) => ({ from, to, n: i + 1 }))).sort((a, b) => a.from - b.from || a.to - b.to);
    let at = 0, out = '';
    for (const { from, to, n } of spots) { const begin = Math.max(from, at); out += `${text.slice(at, begin)}${to > begin ? `<mark>${text.slice(begin, to)}</mark>` : ''}<sup>${n}</sup>`; at = Math.max(to, at); }
    const list = sure.map(f => `<li>${f.places.length ? `<q lang="en">${text.slice(...f.places[0])}</q>` : `<q lang="en">${f.quote}</q>`} ${f.zh}。</li>`).join('');
    return `${sure.length ? `<div class="sure"><p><b>网页查出 ${sure.length} 个问题，有把握的才标（同一个错出现几次，用同一个号码）：</b></p><ol>${list}</ol></div>` : '<p class="sure">网页没有查出有把握的错。它只查得出一部分，还是请您看一遍。</p>'}<div class="typed" lang="en">${out}${text.slice(at)}</div>`;
  }
  function threeView(p, pages, at) {
    const kind = unitOf(p).kind, list = p.more?.move ? [oneOf(p)] : THREE, t = list[at], head = '<p class="ask">';
    let side;
    if (t) {
      const [what, good, bad, buttons] = t[kind] ?? t.both, name = Array.isArray(t.name) ? t.name[+(kind === 'story')] : t.name;
      side = `${head}${list.length > 1 ? `${at + 1} / 3　` : '这一篇练的是：'}${name}</p><p class="how">${what}</p><p class="how eg-line">对：<q lang="en">${good}</q></p><p class="how eg-line bad">错：<q lang="en">${bad}</q></p>
        <div class="levels">${buttons.map((b, i) => `<button data-do="three" data-n="${i}" aria-pressed="${(p.more?.move ? p.more.move.seen : p.more?.three?.[t.id]) === i}"><b>${b}</b></button>`).join('')}</div>${at ? '<button class="plain-button" data-do="threeBack">上一处</button>' : ''}`;
    } else {
      const { praise, next, drill } = threeResult(p), lesson = typeof LESSONS === 'undefined' ? null : LESSONS.find(l => drill && l.drills?.includes(drill) && canHelp(l, state, today())), say = ([en, zh]) => `<q lang="en">${en}</q><span class="zh">${zh}</span>`;
      side = `${head}先夸一句</p><p class="how">${say(praise)}</p>${head}${next ? '再改一处，只改这一处' : list.length > 1 ? '三处都好' : '这一招用上了'}</p><p class="how">${next ? say(next) : '今天不用改了。'}</p>
        ${next ? `<p class="how">${drill ? '下一篇开头的小练习，会练这一样。' : '下一篇换一招。'}${lesson ? `首页 Lessons 里的小课「${lesson.zh}」正好教这个，约 ${lesson.minutes} 分钟。` : ''}</p>` : ''}<button class="go" data-do="closeDesk">好了</button><button class="plain-button" data-do="threeAgain">重新看一遍</button>`;
    }
    return `<div class="marking three"><section class="sheet-text">${saidSay(p)}${marksSay(p)}${sheetOf(p, pages)}</section><aside>${side}<button class="plain-button" data-do="table">想细看（7 个方面的对照表）</button></aside></div>`;
  }
  const deskMore = {
    three({ n }) { const p = desk.texts[0]; if (p.more?.move) { p.more.move.seen = Number(n); if (p.more.move.id === 'why') (p.more.three ??= {}).parts = Number(n); desk.at = 3; return; } /* three.parts: the small lesson about reasons looks there */ ((p.more ??= {}).three ??= {})[THREE[desk.at].id] = Number(n); desk.at = threeDone(p) ? 3 : desk.at + 1; },
    threeBack() { desk.at--; },
    threeAgain() { desk.at = 0; },
    table() { openDesk('marks', desk.texts[0].id); },
  };
  return { ...rules, markPaper, toGo, enter, view, changed, actions, deskMore, openAgain, lostAgain, letGo, isAgain: () => again, endAgain() { again = false; }, withMarks, marksSay, saidSay, betterSay, typedMarks, threeView };
})();

if (typeof module !== 'undefined') module.exports = WRITE_BETTER;
else { Object.assign(writingActions, WRITE_BETTER.actions); Object.assign(deskActions, WRITE_BETTER.deskMore); }
