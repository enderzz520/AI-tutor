// What to say about each wrong choice, for the kinds of language.js, language-2.js and language-4.js where the child chooses a word:
// what the chosen word means, and what it does to this sentence. It also adds a fourth choice where there is a mistake that children really make.
// It works on the finished question, so the lists stay as they are. exam.html does not load this file: a monthly test that is half done keeps its questions.
if (typeof module !== 'undefined') {
  Object.assign(globalThis, { LANGUAGE: require('./language.js'), LANGUAGE_2: require('./language-2.js'), LANGUAGE_4: require('./language-4.js'), LANGUAGE_DATA: require('./language-data.js'), LANGUAGE_DATA_2: require('./language-data-2.js'), LANGUAGE_DATA_4: require('./language-data-4.js') });
  for (const n of ['', '-2', '-3']) require(`./language-more${n}.js`);
}
const LANGUAGE_WHY = (() => {
  const { cap, low } = LANGUAGE.tools, q = s => `“${s}”`, Q = s => q(cap(s)), set = s => new Set(s.split(' '));
  const first = note => note.match(/“([^”]+)”/)?.[1];

  // ---------- Verbs ----------
  const MADE_UP = set('runned goed maked eated swimmed drawed haved stealed falled comed finded freezed writed gived blowed growed breaked rided taked telled sayed heared flyed weared waked catched sleeped drived winned throwed builded losed hided buyed springed teached sticked digged bursted forgetted shaked hitted shutted putted drinked readed goned holded sitted slided keeped standed spinned seed knowed beginned creeped weeped feeled ringed singed drunked');
  const WITH_HAVE = set('gone eaten swum drawn stolen fallen frozen written given blown grown broken ridden sung taken flown worn driven thrown hidden forgotten shaken drunk seen');
  const PAST = set('tore sank shrank chose spoke rang bit ran went saw made ate swam drew had stole fell came found froze wrote gave blew grew broke rode sang took told said heard flew wore woke caught slept drove won threw built lost hid bought sprang taught stuck dug burst forgot shook was were sold stood hung kept spun crept began knew sat slid spilt burnt got sank shone put hit shut held met rang rose lit read left fed swept wept drank thought brought');
  const BE = set('is are am be was were'), HAVE = set('has have had');
  const isIng = w => /ing$/.test(w) && !/^(bring|sing|ring|spring)$/.test(w), isPast = w => PAST.has(w) || (/ed$/.test(w) && !MADE_UP.has(w) && !/^(need|feed)$/.test(w));
  const ing = w => `${Q(w)} needs a helper in front of it, like “is ${w}” or “was ${w}”.`;
  // Answers of two words, and what is wrong with the others
  const TWO_WORDS = {
    'will clean': '“Will clean” is for a promise that Tom makes now. But he promised in the past.', 'has climbed': '“Has climbed” is told from now. But the story is already in the past.', 'did not found': 'After “did not”, we say “find”: “did not find”.',
    'had not find': 'After “had not”, we say “found”, not “find”.', 'never say': '“Never say” goes with “I” or “they”. Here it is about one parrot.', 'had never say': 'After “had never”, we say “said”, not “say”.', 'has grown': '“Has grown” is told from now. But the story is already in the past.',
  };
  function tenses(w, right, note) {
    if (TWO_WORDS[w]) return TWO_WORDS[w];
    if (isIng(w)) return /^After “(would )?ha[vds]/.test(note) ? `${Q(w)} goes with “is” or “was”. After ${q(first(note))}, we say ${q(right)}.` : ing(w);
    if (right.startsWith('would ')) return `${Q(w)} is for now. But Tom promised in the past.`;
    if (right.startsWith('will ')) return isPast(w.split(' ').at(-1)) || /^ha[sv]e? /.test(w) ? `${Q(w)} means that it is over. But this has not happened yet.` : `${Q(w)} is for now. But this has not happened yet.`;
    if (/^After “(would )?ha[vds]/.test(note)) { const helper = first(note); return isPast(w) ? `${Q(w)} stands by itself, without a helper. With ${q(helper)}, it changes to ${q(right)}.` : `${Q(w)} is for now. With ${q(helper)}, it changes to ${q(right)}.`; }
    if (MADE_UP.has(w)) return `${Q(w)} follows the “ed” rule, but this word breaks the rule. We say ${q(right)}.`;
    if (right.includes(' ')) return `${Q(w)} is for now. But this was over before the rest of the story.`;
    if (isPast(right)) {
      if (WITH_HAVE.has(w)) return `${Q(w)} needs a helper, like “have ${w}”. By itself we say ${q(right)}.`;
      const clues = note.match(/^(“[^”]+”(?:(?:,| and) “[^”]+”)*) (?:is|are) in the past/)?.[1] ?? note.match(/^t (.+)$/)?.[1];
      return `${Q(w)} is for now. ${clues ? clues.startsWith('“') ? `But ${low(clues).replace(/“(\w)/g, (_, c) => `“${c.toLowerCase()}`)} ${/ and |, /.test(clues) ? 'tell' : 'tells'} us that it is over.` : `But ${q(low(clues))} tells us that it is over.` : 'But this is already over.'}`;
    }
    if (isPast(w)) return `${Q(w)} means that it is over. But this still happens.`;
    return /s$/.test(w) ? `${Q(w)} goes with just one. Here, more than one of them does it.` : `${Q(w)} goes with “I”, “you”, “we” or “they”. Here, just one of them does it.`;
  }
  function verbs(w, right, note) {
    if (!BE.has(right) && !HAVE.has(right) || /^t /.test(note)) return tenses(w, right, note);
    if (isIng(w)) return ing(w);
    if (w === 'be') return `“Be” needs a helper, like “will be”. By itself we say ${q(right)}.`;
    if (HAVE.has(right) && BE.has(w)) return `${Q(w)} belongs to “am, is, are”. Here we need “has” or “have”.`;
    const [, code, clue] = note.match(/^([1+w]) (.+)$/) ?? [], past = isPast(right), now = /^(is|are|am)$/.test(w);
    if (w === 'am' && /with “I”/.test(note)) return `“Am” is for now. But this is over, so we use ${q(right)}.`;
    if (w === 'am') return `“Am” only goes with “I”. ${/^its own$/i.test(clue ?? first(note) ?? '') ? 'Here we talk about just one sheep.' : past && !code ? `Here we need ${q(right)}.` : `Here we talk about ${q(clue ?? first(note))}.`}`;
    if (code === 'w') return `We do not say “${clue} ${w}”. We say “${clue} ${right}”.`;
    if (w === 'are' && right === 'was') return `“Are” goes with more than one.${/^“Everyone|^“Nobody/.test(note) ? ` But we use ${q(low(first(note)))} like a word for just one, so we say “was”.` : ' Here we need the word for just one: “was”.'}`;
    if (past && !code && now) return `${Q(w)} is for now. But this is over.`;
    if (/with “I”/.test(note)) return `We do not say “I ${w}”. We say “I ${right}”.`;
    const many = /^(are|were|have)$/.test(w), one = code ? clue : note.match(/one (\w+)|“(puddles|kittens|ducks)”/)?.slice(1).find(Boolean) ?? first(note);
    if (many && /^(neither|and|person)$/i.test(one)) return `${Q(w)} goes with more than one. But we use ${q(low(first(note)))} like a word for just one, so we say ${q(right)}.`;
    return many ? `${Q(w)} goes with more than one. ${Q(one)} is just one.` : `${Q(w)} goes with just one. ${Q(one)} means more than one.`;
  }

  // ---------- Tap a word ----------
  // n a name, v what happens, a what it is like, d how or when, l where, t a small word, q how many, o in place of a name, b is or was
  const CLASS = Object.fromEntries(Object.entries({
    n: 'frog puddles puddle grandma scarves kite baby spoon ducks car bee jack ruby rock wolf night goat socks max bed rain nose fish water clown eggs spider window moon cushion volcano tree soup monster honey crocodile bridge dog couch crab rope noise shed pirate hat tom bucket goats king seagull chips pillow cloud emma shell rocks cave koala branch nurse tooth cow gate dragon egg boy boots river town grace milk cup man stairs shoe puppy girl mountain witch cat feet sand shop apple sailor kitten box ben snail wall lion truck children bus tent princess jelly troll stars forest team end fox farmer grandpa crab beach fence brother wind hill lamp train station present circus sam owl baker bread teacher parrot',
    v: 'leaps knits flies throws swim rattles lands climbs howls eats hides drips breathe juggles jump look open sit run stir tickle jumped sat heard wore carried stole found turned fell licked poured climbed lives slept looked lost sank drove pulled hid shut moved roared held waited ate answered shone cheered crept sang ran runs dug whispered blew hatched leaves can comes woke shouted will hunt should pack leave gets bake arrived',
    a: 'long old big hairy round bright soft tall loud hot salty tiny shy old wobbly muddy strange purple heavy hungry broken dark sleepy kind brown rusty lazy golden small huge wide quiet cold blue steep new wet clean brave snowy grumpy black bare fast empty rotten thick large warm late last green grumpy icy orange spotty wobbly noisy grey cheerful fresh famous clever',
    d: 'high loudly slowly never back gently carefully patiently heavily greedily politely brightly wildly silently happily sideways quickly nervously fiercely noisily yesterday soon later tomorrow today early tonight now up',
    l: 'over past on under at in near off behind through into beside above along with from by here down',
    t: 'to the a my our and too as so when it that for please very all', q: 'two three', o: 'us we you her his its your', b: 'is was',
  }).flatMap(([code, words]) => words.split(' ').map(w => [w, code])));
  // The words of language-more-6.js
  for (const [code, words] of Object.entries({ n: 'pie bag jam sock stick drum duck road grass lunch mouse sandwich cousins hut boxes kick goalie match days elephants bandage knee dinner bowl potatoes snake firefighter ladder kitchen cook pot bunk hands sunflowers magpie picnic goose postman morning sister chickens curtain kangaroo basket torch scissors train lizard fire',
    v: 'flew see has swam nibbled built saved creaks splash wrapped peeled slid carried stirs waved bend stole chased feeds wait gone come were hiding did carry needed do carrying', a: 'red fat full sweet sad thin little flat dry tired shady one wooden quick busy strong shiny cheeky', d: 'quietly', t: 'this each other after before until how not every both', q: 'six', o: 'i me' })) for (const w of words.split(' ')) CLASS[w] ??= code;
  const SAYS = { n: 'is a name for somebody or something', v: 'is about what happens', a: 'tells us what something is like', l: 'is a small word about where', t: 'is just a small helping word', q: 'tells us how many', o: 'stands for a person', b: 'only joins the two parts of the sentence' };
  const WHEN = set('yesterday soon later tomorrow today early tonight now');
  function taps(text, words, answer, note, i) {
    const word = words[i], code = CLASS[word.toLowerCase()], want = CLASS[words[answer].toLowerCase()];
    const need = /action/.test(text) ? 'We want the word for what happens.' : /naming/.test(text) ? 'We want the name of a thing or an animal.' : /tells (how|when)/.test(text) ? `We want the word that tells ${text.match(/(how|when) .*(?=\?)/)[0]}.` : `We want the word that tells what the ${note} ${/[^su]s$|^feet$/.test(note) ? 'are' : 'is'} like.`;
    if (code === 'a' && want === 'a') return `${Q(word)} tells us about the ${words.slice(i + 1).find(w => CLASS[w.toLowerCase()] === 'n')}, not about the ${note}.`;
    if (/^(will|can|should|us|we)$/i.test(word)) return `${Q(word)} ${/^[uw][se]$/i.test(word) ? 'stands for people' : 'is a small helping word'}. ${need}`;
    if (code === 'd') return `${Q(word)} tells us ${WHEN.has(word.toLowerCase()) ? 'when' : /^(up|back)$/.test(word) ? 'where to' : word.toLowerCase() === 'never' ? 'how often' : 'how'}. ${need}`;
    return code ? `${Q(word)} ${SAYS[code]}. ${need}` : null;
  }

  // ---------- Pronouns ----------
  const PERSON = { she: 'one girl or woman', her: 'one girl or woman', he: 'one boy or man', him: 'one boy or man', it: 'one thing or animal', they: 'more than one', them: 'more than one', we: 'me and somebody else', us: 'me and somebody else', i: 'the one who is talking', me: 'the one who is talking' };
  const WHO = { f: 'is one girl or woman', m: 'is one boy or man', n: 'is one thing', '+': 'means more than one' };
  // The sentences where a word stands for one of three things: what goes wrong with each of the others
  const STANDS_FOR = {
    'Tom put the eggs': ['A basket is just one thing. “Them” means more than one.', 'Tom is one boy. We would say “him”.'], 'The shoes were': ['Ruby is one girl. We would say “her”.', 'The cousin gets something here. Ruby did not give her cousin to her cousin.'],
    'The cat sat': ['A mat lies still. It cannot purr.', 'A fire can crackle, but it cannot purr.'], 'Jack poured': ['You drink from a glass. You do not drink the glass.', 'Jack is a boy. We would say “him”, not “it”.'],
    'The children fed': ['Children cannot fly away.', 'Corn is not alive. And we would say “it”, not “they”.'], 'Grace dropped': ['A rug is soft. It does not smash.', 'Grace is a girl. We would say “she”, not “it”.'],
    'The monkeys stole': ['The monkeys did the putting on. What did they put on?', 'You cannot put on a tourist.'], 'The farmer washed': ['The farmer is just one. “They” means more than one.', 'You roll in mud. The mud does not roll in itself.'],
    'The boys picked': ['The boys did the eating. What did they eat?', 'Home is where they were going. You cannot eat it.'], 'The bus hit': ['A bus is far too big to snap.', 'A road lies flat. It does not snap.'],
    'Emma took': ['An oven stays the same. It does not turn golden.', 'Emma is a girl. We would say “she”, not “it”.'],
  };
  function pronouns(w, right, note, line, sentence) {
    const [, code, clue] = note.match(/^(f|m|n|\+|s|o|take) (.+)$/) ?? [], is = PERSON[w.toLowerCase()], should = PERSON[right.toLowerCase()];
    if (/mean here\?/.test(line)) { const whys = Object.entries(STANDS_FOR).find(([start]) => sentence.startsWith(start))[1]; return whys[line.match(/\[([^\]]+)\]/)[1].split('|').indexOf(w) - 1]; }
    if (WHO[code]) return `${Q(w)} is for ${is}. ${Q(clue)} ${WHO[code]}.`;
    if (code === 'take') {
      const [leave, short] = clue.split(' | '), tried = short.replace(/^(I|he|she|we|they)\b|\b(me|I|him|her|us|them)\b/i, w);
      return w === 'my' ? `“My” needs a thing after it, like “my hat”. “${cap(tried)}” sounds wrong.` : `Leave out ${q(leave)} and say it aloud. ${Q(tried)}? That sounds wrong.`;
    }
    if (code) {
      const after = sentence.slice(sentence.indexOf('___') + 4).split(' ')[0].replace(/\W+$/, ''), say = x => code === 's' ? `${low(x)} ${after}` : `${clue} ${x}`;
      return is === should ? `Say it aloud: ${q(say(w))}. That sounds wrong. We say ${q(say(right))}.` : `${Q(w)} means ${is}. Here we need the word for ${/^(we|us)$/i.test(w) && should === 'more than one' ? 'the others, without me' : should}.`;
    }
    const thing = first(note), person = right === 'who';
    return FORMS[low(w)] ?? { which: `“Which” is for things and animals. ${Q(thing)} names a person.`, who: `“Who” is for people. ${Q(thing)} names a thing, not a person.`, what: `“What” asks a question. It cannot point back to ${q(thing)}.`,
      where: `“Where” is for a place. ${Q(thing)} names ${person ? 'a person' : 'a thing'}.`, when: `“When” is for a time. ${Q(thing)} names ${person ? 'a person' : 'a thing'}.` }[w];
  }

  // Level 4 (language-more-6.js): what each form is for
  const FORMS = Object.fromEntries(Object.entries({
    i: 'goes in front of what I do: “I run”', me: 'comes after a doing word or a small word: “help me”, “with me”', my: 'needs a thing after it: “my hat”', mine: 'stands for my thing: “It is mine”', myself: 'is for something that I do to myself',
    he: 'goes in front of what he does: “he runs”', him: 'comes after a doing word or a small word: “help him”', his: 'shows that it belongs to him', we: 'goes in front of what we do: “we run”', himself: 'is for something that he does to himself', she: 'goes in front of what she does: “she runs”', her: 'needs a thing after it, or it comes after a doing word: “her hat”, “help her”', hers: 'stands for her thing: “It is hers”',
    it: 'stands for a thing, but it does not show an owner', its: 'shows an owner: “its tail”', itself: 'is for something that it does to itself', 'it’s': 'is short for “it is”', us: 'comes after a doing word or a small word: “help us”', our: 'needs a thing after it: “our tent”',
    their: 'needs a thing after it: “their tent”', ours: 'stands for our thing: “It is ours”', theirs: 'stands for their thing: “It is theirs”', them: 'comes after a doing word or a small word: “help them”', there: 'is about a place', 'there’s': 'is short for “there is”', 'they’re': 'is short for “they are”',
    you: 'does not show an owner', your: 'needs a thing after it: “your hat”', yours: 'stands for your thing: “It is yours”', yourself: 'is for talking to just one person', yourselves: 'is for talking to more than one person', whose: 'asks or tells who the owner is', 'who’s': 'is short for “who is”', whom: 'is not the one who does something', who: 'is for a person who does something, not for an owner', which: 'is for things and animals',
    this: 'points at just one that is near', that: 'points at just one that is far', these: 'points at more than one that are near', those: 'points at more than one that are far', anybody: 'means any person at all', somebody: 'means a person whom we do not name', everybody: 'means all of the people',
  }).map(([w, s]) => [w, `${Q(w)} ${s}.`]));
  for (const w of ['hisself', 'theirselves', 'her’s', 'our’s', 'your’s', 'their’s']) FORMS[w] = `We never write ${q(w)}.`;

  // ---------- Prepositions ----------
  const PLACE = { on: ['on top', o => `on top of the ${o}`], in: ['inside', o => `inside the ${o}`], under: ['below it', o => `below the ${o}`], 'next to': ['beside it', o => `beside the ${o}`], between: ['with one on each side', () => 'in the middle of two things'], above: ['higher up, without touching', o => `up in the air over the ${o}`] };
  const TIME = { d: 'the day', m: 'the month', s: 'the season', y: 'the year', c: 'a point in the day', p: 'the part of the day' };
  const SPAN = {
    at: '“At” is for an exact time, like “at six o’clock”.', on: '“On” is for days, like “on Monday”.', in: '“In” is for a longer time, like “in June” or “in winter”.', to: '“To” is about where somebody goes. It does not help us here.',
    of: '“Of” joins things, like “a cup of tea”. It does not tell us when.', for: '“For” tells how long, like “for two days”.', since: '“Since” tells when something began, like “since Monday”.', until: '“Until” tells when something stops.',
    before: '“Before” means that it comes first.', after: '“After” means that it comes later.', during: '“During” goes with a thing that lasts, like “during lunch”.',
  };
  // The words that belong together, and what the others would say. In the order of the wrong choices
  const TOGETHER = {
    'wait for': '“Wait at” goes with a place, like “wait at the gate”. | We do not say “wait to the goats”. | We do not say “wait of” somebody.', 'listen to': 'You look at something, but you do not “listen at” it. | We hear of things, but we do not “listen of” them. | “Listen with” goes with your ears, not with the story.',
    'look after': 'We do not say “look of” somebody. | “Look with” goes with your eyes. | “Look on” means just to watch. Here somebody feeds the chickens.', 'good at': '“In” goes with “take part in whistling”, not with “good”. | We do not say “good on” a thing that you can do. | “Good to” means kind to somebody. You cannot be kind to whistling.',
    'afraid of': '“From” goes with “run away from mice”, not with “afraid”. | We do not say “afraid to” in front of a naming word. | “Afraid with the mice” would mean that the mice are scared too.', 'full of': 'We say “filled with”, but “full of”. | “From” tells where something comes from. | “By” means next to, or who did it.',
    'laugh at': 'We talk of a thing, but we do not laugh “of” it. | We listen to a thing, but we do not laugh “to” it. | We do not laugh “for” a hat. The hat is what is funny.', 'belong to': 'Something can be “for Max”, but it belongs “to” him. | “At” is about a place. Max is not a place. | We say “a scooter of his”, but not “belongs of”.',
    'thank you for': 'We do not say “thank you of”. | “At” is about a place or a time. | “Thank you to” goes with a person: “thank you to Ben”. A drawing is not a person.', 'agree with': 'We say “listen to you”, but not “agree to you”. | “Of” goes with “think of you”, not with “agree”. | “At” goes with “look at you”, not with “agree”.',
    'proud of': '“For” tells who gets something. The sandcastle gets nothing. | “At” goes with “look at our sandcastle”, not with “proud”. | “With” means together with it. We say “happy with”, but “proud of”.', 'scared of': '“From” goes with “hide from it”, not with “scared”. | “Scared to” needs a doing word, like “scared to jump”. | “Scared with it” would mean that the vacuum cleaner is scared too.',
    'late for': '“Of” does not go with “late”. | “On” goes with “on time”, not with “late”. | “Late by” tells how much, like “late by an hour”.', 'look for': '“Look at” means to see it. But the shoe is lost. | We do not say “look of” a thing. | “Look to” does not mean to search.',
    'interested in': '“On” does not go with “interested”. We say “interested in”. | “At” goes with “look at volcanoes”, not with “interested”. | “Of” goes with “afraid of volcanoes”, not with “interested”.', 'smile at': 'We talk to a duck, but we smile “at” it. | “Into” means going inside. A smile does not go inside a duck. | “Of” does not go with “smile”.',
    'famous for': '“Of” goes with “proud of its pineapple”, not with “famous”. | “With” means together with it. | “At” is about a place. A pineapple is not a place.', 'kind to': '“At” goes with “shout at”, not with “kind”. | “Kind of” means “a sort of”. | We do not say “kind on” somebody.',
    'ask for': 'You can ask a person to do something, but you cannot ask “to” a spoon. | “Of” does not go with “ask” here. | “At” goes with “look at a spoon”, not with “ask”.', 'take care of': '“Care for” is right, but “take care” goes with “of”. | “At” is about a place. The bird is not a place. | We do not say “take care to” in front of a naming word.',
    'dream of': '“At” is about a place or a time. | “To” is about where something goes. | We do not say “dream with” a thing. We say “dream of” it.', 'allergic to': 'You stay away “from” peanuts, but you are allergic “to” them. | “At” does not go with “allergic”. | We say “afraid of”, but “allergic to”.',
    'share with': '“To” is about where something goes. They are both in the tent. | “Of” does not go with “share”. | “At” is about a place. Her cousin is not a place.', 'borrow from': '“Of” does not go with “borrow”. | “At” is about a place. You are not a place. | “By” means next to, or who did it.',
    'think about': '“At” goes with “look at”, not with “think”. | “To” does not go with “thinking” here. | “From” tells where something comes from.', 'point at': '“Of” does not go with “point”. | We wait for somebody, but we point “at” them. | “Into” means going inside. Your finger stays outside.',
    'hide from': '“Of” goes with “afraid of the dog”, not with “hide”. | “At” is about a place. A dog is not a place. | “To” means towards it. The cat wants to get away.', 'say sorry to': '“At” goes with “shout at”, not with “say sorry”. | “Of” does not go with “say sorry”. | “From” would mean that the snail sends the sorry.',
  };
  function prepositions(w, right, note, line, sentence, wrong) {
    if (line.includes(' >> ')) {
      const [thing, ...who] = line.split(' >> ')[0].split(', '), one = who[0].split(' ')[0];
      return `${Q(w)} means ${PLACE[w][0]}. In the picture, the ${one} is not ${PLACE[w][1](thing)}.`;
    }
    if (TOGETHER[note]) return TOGETHER[note].split(' | ')[wrong];
    const after = sentence.split('___ ')[1].replace(/ every morning/, '').replace(/[.?]$/, ''), when = after.split(' ').slice(0, 3).join(' ');
    return `${SPAN[w]} ${TIME[note] ? `${Q(when.length > 22 || after.split(' ').length < 4 ? after : /^(half|nine|six|the)/.test(when) ? after : when)} tells us ${TIME[note]}.` : /ten minutes|two weeks/.test(after) ? 'Here we need the word for how long we still have to wait.' : note === 'We say “at night”, but “in the morning”.' ? '“Night” is special: we say “at night”.' : `Here we need the word for ${{ for: 'how long it was', since: 'when it began', before: 'what comes first', after: 'what came later', until: 'when we have to stop' }[right]}.`}`;
  }

  // ---------- Joining words ----------
  const JOINS = {
    because: 'gives a reason', so: 'tells what happened because of the first part', or: 'gives us a choice', but: 'shows a surprise or a difference', and: 'just adds one more thing', if: 'tells what has to happen first', nor: 'means “and not”', until: 'tells how long, or how far',
    unless: 'means “if not”', although: 'shows a surprise', 'even though': 'shows a surprise', than: 'compares two things', when: 'tells the time it happens', while: 'means at the same time', 'so that': 'tells what somebody wants to happen', since: 'tells when it began, or gives a reason',
    whenever: 'means every time', before: 'would turn the two things around in time', after: 'would turn the two things around in time', yet: 'means “but”', 'as long as': 'means “only if”', where: 'tells the place',
    whereas: 'shows how different two things are', 'in case': 'means that we get ready for something that may happen', 'as soon as': 'means right after that moment', 'even if': 'means that it does not matter what happens', once: 'means from that moment on', 'now that': 'means “because this has happened”', as: 'means at the same time', 'as if': 'means that it only looks that way',
  };
  const NEEDS = {
    because: ['the second part is the reason', 'the first part is the reason'], so: ['the second part is what happened next'], or: ['we choose between two things'], but: ['the second part is a surprise or a difference'], and: ['we just put two things together'], if: ['one thing makes the other happen'],
    nor: ['“neither” is waiting for its partner'], until: ['we need to know how long'], unless: ['we need “if not”'], although: ['the second part is a surprise', 'the second part is not what we expect'], 'even though': ['the second part is not what we expect'], when: ['we need to know the time it happens'],
    while: ['both things happen at the same time'], 'so that': ['we need what somebody wanted'], since: ['we need to know when it began'], whenever: ['it happens every time'], before: ['we need to know what to do first, and what comes later'], after: ['we need to know what came first, and what came later'], yet: ['the second part is a surprise'], 'as long as': ['we need “only if”'], where: ['we need the place'],
  };
  function joins(w, right, note) {
    const r = low(right), front = right !== r, code = note.length < 3;
    if (LANGUAGE_DATA_4.complex[3]?.some(l => l.endsWith(` :: ${note}`))) return `${Q(w)} ${JOINS[low(w)]}. That does not go with this sentence.`; // the sentences of level 4 say the rest themselves
    if (/^“(Either|Both|Neither)” goes/.test(note)) return `${Q(w)} ${JOINS[low(w)]}. Here, ${q(first(note).toLowerCase())} goes with ${q(right)}.`;
    if (front && r === 'because' && w === 'So') return '“So” comes after the reason: “It rained, so we ran.” Here the reason comes first.';
    return `${Q(w)} ${JOINS[low(w)]}. Here, ${NEEDS[r][front ? 1 : 0] ?? NEEDS[r][0]}${code ? `, so we use ${q(r)}` : ''}.`;
  }

  // ---------- a, an, each, many ----------
  const COUNTS = { many: ['goes with more than one', '+'], these: ['points at more than one', '+'], those: ['points at more than one', '+'], all: ['means every one of them together', '+'], both: ['means two', '+'], few: ['goes with things that we can count', '+'], much: ['goes with things that we cannot count, like water', 'u'], little: ['goes with things that we cannot count, like water', 'u'],
    each: ['goes with just one at a time', '1'], every: ['goes with just one at a time', '1'], this: ['points at just one', '1'], that: ['points at just one', '1'], one: ['means just one', '1'], neither: ['means not this one and not that one', '1'] };
  const ALSO = {
    'n’t any some': '“Some” goes with “there is”. After “isn’t”, it changes to “any”.', 'n’t any no': '“Isn’t” already says “not”. With “no”, we would say “not” twice.', 'n’t any none': '“None” stands by itself: “There is none.” It cannot stand in front of “juice”.',
    'no any': '“Any” needs a “not”: “there were not any biscuits”.', 'no none': '“None” stands by itself: “There were none.” It cannot stand in front of “biscuits”.', 'no not': '“Not” cannot stand in front of “biscuits”. We say “not any biscuits”, or “no biscuits”.',
  };
  const SMALL = { few: 'is for things that we can count, and it means not many', 'a few': 'is for things that we can count', little: 'is for things that we cannot count, like water', 'a little': 'is for things that we cannot count, like water', much: 'is for things that we cannot count, like water', many: 'is for things that we can count', several: 'is for things that we can count, more than two',
    a: 'is for just one thing', an: 'is for just one, in front of a vowel sound', each: 'is for one at a time', every: 'is for one at a time, out of a whole group', all: 'means every one of them together', both: 'means the two of them together', neither: 'means not this one and not that one', most: 'is for the top one of three or more', more: 'compares two', fewer: 'compares things that we can count', less: 'compares things that we cannot count',
    another: 'means one more, out of many', other: 'needs “the” in front of it here', others: 'stands by itself and never has a thing after it', 'the others': 'means more than one', that: 'points at just one', this: 'points at just one', some: 'does not go with “not”', no: 'already means “not any”, so we would say “not” twice', none: 'stands by itself and never has a thing after it', any: 'needs a “not”', not: 'cannot stand right in front of a thing' };
  function articles(w, right, note, line, sentence) {
    const x = low(w), r = low(right), [, code, clue] = note.match(/^([vc1+u]) (.+)$/) ?? [], next = sentence.split(/___ ?/)[1].split(' ')[0].replace(/\W+$/, '');
    if (r !== 'a' && r !== 'an' && LANGUAGE_DATA_2.art[3]?.includes(line)) return `${Q(x)} ${SMALL[x]}.`; // the sentences of level 4 say the rest themselves
    if (ALSO[`${r === 'any' ? 'n’t ' : ''}${r} ${x}`]) return ALSO[`${r === 'any' ? 'n’t ' : ''}${r} ${x}`];
    if (r === 'an' && x === 'a') return `“A” goes in front of a sound like b, c or d. ${Q(next)} starts with a vowel sound.`;
    if (r === 'a' && x === 'an') return `“An” goes in front of a vowel sound. ${Q(next)} does not start with one.`;
    const [says, kind] = COUNTS[x];
    if (r === 'neither') return `${Q(x)} ${says}. But “is” tells us about one sock at a time.`;
    if (r === 'both') return `${Q(x)} ${says}. But “are” means more than one.`;
    const thing = clue ?? next, here = /^an?$/.test(r) ? 'one' : { 1: 'one', '+': 'many', u: 'u' }[code];
    if (here === 'one' && /^an?$/.test(r)) return `${Q(x)} ${says}. Here there is just one.`;
    return `${Q(x)} ${says}. ${here === 'one' ? `${Q(thing)} is just one.` : here === 'many' ? kind === '+' && r === 'few' ? 'We do not say “only a many”.' : `${Q(thing)} means more than one.` : `We cannot count ${q(thing)} one by one.`}`;
  }

  // ---------- Words that sound the same ----------
  // What each word means. ~ means short for
  const MEANS = Object.fromEntries(`hear=is what you do with your ears|here=means in this place|hair=grows on your head|sun=is the bright light in the sky|son=is a boy in a family|soon=means in a short time|sea=is the big, salty water|see=is what you do with your eyes|say=is what you do with your mouth
    won=is from “win”|one=is the number 1|on=means on top|two=is the number 2|to=tells where something goes, or who gets it|too=means also, or more than we want|blew=means that the blowing is over|blue=is a colour|blow=is what the wind does|ate=means that the eating is over|eight=is the number 8|eat=is what you do with food|for=tells who gets it, or why
    four=is the number 4|far=means a long way away|write=is what you do with a pencil|right=means not left, or not wrong|white=is a colour|buy=is what you do with money in a shop|by=means next to|bye=is what you say when you leave|know=means to have it in your head|no=means not any|now=means at this moment|meet=means to come together with somebody|meat=is a food from animals|met=means that the meeting is over
    knew=is from “know”|new=is the opposite of old|hour=is 60 minutes|our=means that it belongs to us|are=goes with “you”, “we” and “they”|bear=is a big, furry animal|bare=means with nothing on|bar=is a long, thin piece of something|bee=is an insect that makes honey|be=goes with “will”, as in “will be”|tail=is at the back of an animal|tale=is a story|tall=is the opposite of short
    red=is a colour|read=is what you do with a book|rode=is from “ride”|sail=catches the wind on a boat|sale=is when things are sold|sell=means to give something for money|pane=is a sheet of glass|pain=is something that hurts|pan=is for cooking|night=is the time when it is dark|knight=is a fighter in armour|neat=means tidy|deer=is an animal that can run fast|dear=means that we love it|door=is what you open to go in
    hare=is an animal like a big rabbit|off=is the opposite of “on”|of=joins two things, as in “a cup of milk”|or=gives us a choice|flower=grows in the garden|flour=is the white powder in bread|floor=is what you stand on inside a house|road=is for cars|their=means that it belongs to them|there=is about a place|they’re=~they are|your=means that it belongs to you|you’re=~you are|yours=stands by itself, as in “It is yours”
    his=means that it belongs to him|he’s=~he is|him=comes after a doing word, as in “help him”|where=is about a place|wear=is what you do with clothes|were=is the past of “are”|we’re=~we are|feet=are at the end of your legs|feat=is a brave or clever thing that somebody did|fit=means to be the right size|island=is land with water all around it|highland=is land that is high up|inland=means far from the sea
    waste=means to use something up for nothing|waist=is the middle of your body|west=is where the sun goes down|piece=is a part of something|peace=means that all is calm|peas=are small, green and round|brakes=make a bike stop|breaks=means that it comes apart|bricks=are for building walls|its=shows an owner, as in “The dog wagged its tail”|it’s=~it is|is=is from “be”, as in “It is hot”|have=goes with “should”, “could” and “must”|than=compares two things|then=tells what comes next|that=points at something|when=asks about a time
    quiet=means without noise|quite=goes in front of a word like “funny”, and makes it a little less strong|quit=means to stop doing something|loose=means not tight|lose=means not to have it any more, or not to win|loss=is a naming word: “It was a big loss”|lost=is the past of “lose”|past=means going by something, or after a time|passed=is a doing word, from “pass”|pest=is an animal that makes trouble|whose=asks who owns it|who’s=~who is|who=asks about a person|whom=does not have “is” in it
    whole=means all of it|hole=is an empty place|while=means at the same time|bore=means to be so dull that people yawn|steel=is a strong metal|steal=means to take what is not yours|still=means not moving|throne=is a chair for a king or queen|thrown=is from “throw”|thorn=is a sharp point on a plant|aisle=is a path between rows of seats|isle=is a small island|oil=is for cooking, or for a machine|allowed=means that somebody says you may|aloud=means so that others can hear|loud=means with a lot of noise|allow=means to let somebody do something
    weather=is wind, rain and sun|whether=is about two things that could be true|wetter=means more wet|threw=is from “throw”|through=means in at one side and out at the other|though=means “but”|which=is for choosing|witch=has a broom and a pointed hat|with=means together|wait=means to stay until something happens|weight=is how heavy something is`.split(/[|\n]/).map(x => x.trim().split('=')));
  Object.assign(MEANS, Object.fromEntries(`stationary=means not moving|stationery=is paper, pens and envelopes|station=is where trains stop|principal=is the head of a school|principle=is a rule that you live by|prince=is the son of a king|practise=is an action word, as in “I practise”|practice=is a naming word, as in “football practice”|practical=means useful in real life
    bored=means with nothing to do|board=is a flat piece of wood|bird=is an animal with feathers|cereal=is what we eat with milk for breakfast|serial=is a story in many parts|several=means more than two|scent=is a smell|sent=is the past of “send”|cent=is a very small coin|course=is the way that a ship or a race goes|coarse=means rough|cause=is the reason why something happens
    stare=means to look for a long time|stair=is one step|star=shines at night|heal=means to get well again|heel=is the back of your foot|hill=is a small mountain|route=is the way from one place to another|root=is the part of a plant under the ground|rut=is a deep line that wheels leave in mud|rot=is what old fruit does|plain=is flat land, or means simple|plane=flies in the sky|plan=is what you want to do later
    male=means a man, a boy or an animal like that|mail=is letters and parcels|mall=is a big place full of shops|border=is the line between two countries|boarder=is somebody who pays to live in a house|boulder=is a very big rock|dye=means to give something a new colour|die=means to stop living|day=is 24 hours
    fare=is the money that you pay for a ride|fair=means the same for everybody, or a place with rides|groan=is a low, unhappy sound|grown=is from “grow”|green=is a colour|guest=is somebody whom you invite|guessed=is the past of “guess”|guess=means to say what you think without knowing|reign=is the time when a king or queen rules|rain=is water from the clouds|rein=is a strap for a horse
    role=is a part in a play|roll=means to turn over and over|rule=tells you what you must do|seam=is the line where cloth is sewn together|seem=means to look as if|same=means not different|soar=means to fly high|sore=means that it hurts|saw=is the past of “see”|tow=means to pull a car or a boat|toe=is a part of your foot|vain=goes with “in”: “in vain” means with no luck at all|vein=carries blood in your body|van=is a kind of car
    leak=means to drip out|leek=is a long, green vegetable|lick=is what you do with your tongue`.split(/\||\n/).map(x => x.trim().split(/=(.*)/).slice(0, 2))));
  // A fourth choice: how a child may write the right word, and what is wrong with it
  const MISSPELT = Object.fromEntries(`their=thier=The e comes before the i in “their”.|there=ther=There is an e at the end of “there”.|they’re=theyre=It is short for “they are”, so it needs an apostrophe.|your=yor=There is a u in “your”.|you’re=youre=It is short for “you are”, so it needs an apostrophe.|he’s=hes=It is short for “he is”, so it needs an apostrophe.|its=its’=We never put an apostrophe after the s in “its”.|it’s=its’=The apostrophe has to stand where the letter i fell out: “it’s”.
    whose=who’se=There is no apostrophe in “whose”. Nothing is left out.|who’s=whos=It is short for “who is”, so it needs an apostrophe.|have=ov=That is only how “have” sounds when we talk fast.|write=rite=“Write” starts with a silent w.|hear=heer=The word “ear” is in “hear”.|here=heer=It ends like “where” and “there”: “here”.|two=tow=The w comes before the o in “two”.|eight=eigt=There is an h in “eight” too.|buy=biy=There is a u in “buy”.|know=kno=“Know” ends with a silent w.
    knew=knowed=“Know” breaks the “ed” rule. We say “knew”.|won=winned=“Win” breaks the “ed” rule. We say “won”.|ate=eated=“Eat” breaks the “ed” rule. We say “ate”.|blew=blowed=“Blow” breaks the “ed” rule. We say “blew”.|threw=throwed=“Throw” breaks the “ed” rule. We say “threw”.|thrown=throwed=“Throw” breaks the “ed” rule. After “has”, we say “thrown”.|hour=howr=The ow sound is written ou in “hour”.|tail=tayl=The long a sound is written ai in “tail”.|night=nite=The long i sound is written igh in “night”.|knight=nite=“Knight” has a silent k, and the long i sound is written igh.
    flower=flowr=There is an e before the r in “flower”.|road=roade=There is no e at the end of “road”.|piece=peice=The i comes before the e in “piece”.|quiet=qwiet=The kw sound is written qu in “quiet”.|island=iland=“Island” has a silent s.|where=whare=There is an e in the middle of “where”.|weather=wheather=There is no h after the w in “weather”.|whether=wheather=There is no a in “whether”.|peace=peece=The long e sound is written ea in “peace”.|through=thrugh=There is an o before the u in “through”.|which=wich=“Which” has a silent h after the w.
    wait=wate=The long a sound is written ai in “wait”.|allowed=alowed=“Allowed” has a double l.|aloud=alowd=The ow sound is written ou in “aloud”.|whole=whol=There is an e at the end of “whole”.|lose=loos=“Lose” has one o, and an e at the end.|passed=passt=It already happened, so it ends with “ed”.|their =|sun=sunn=There is just one n in “sun”.|white=wite=“White” has a silent h.|blue=bloo=The oo sound is written ue in “blue”.|loose=luse=The oo sound is written oo in “loose”.|quite=qwite=The kw sound is written qu in “quite”.`.split(/[|\n]/).map(x => x.trim().split('=')).filter(x => x.length === 3).map(([w, ...rest]) => [w, rest]));
  function sounds(w, right, note, line, sentence) {
    const x = low(w), r = low(right);
    if (MEANS[x].startsWith('~')) return `${Q(w)} is short for ${q(MEANS[x].slice(1))}. Read it like that: “${sentence.replace('___', /^___/.test(sentence) ? cap(MEANS[x].slice(1)) : MEANS[x].slice(1))}” It does not make sense.`;
    if (r === 'bear') return `${Q(w)} ${MEANS[x]}. ${/cannot|can’t/.test(sentence) ? 'Here “bear” means to put up with something that you do not like.' : '“Bear” is a big, furry animal.'}`;
    return `${Q(w)} ${MEANS[x]}. ${MEANS[r].startsWith('~') ? `Here we need ${q(MEANS[r].slice(1))}.` : `${Q(right)} ${MEANS[r]}.`}`;
  }

  // ---------- Comparing ----------
  const THREE = { good: 'good, better, best', bad: 'bad, worse, worst', much: 'many, more, most', many: 'many, more, most', little: 'little, less, least' };
  const BADLY_MADE = { gooder: 'good', goodest: 'good', badder: 'bad', baddest: 'bad', littler: 'little' };
  // Level 4: what this form is for. The sentence says the rest itself
  function form(w, right) {
    if (w === 'badder' || w === 'gooder') return `We do not say ${q(w)}. ${w === 'badder' ? '“Bad” breaks the rule: bad, worse, worst.' : '“Good” breaks the rule: good, better, best.'}`;
    if (/^more and more/.test(w)) return `${Q(w)} says it twice. “More” and “er” do the same job.`;
    if (/ and /.test(w)) return `We do not say ${q(w)}. For something that grows, we say the comparing word twice.`;
    if (/^more \w+er$|^most \w+(est|er)$/.test(w)) return `${Q(w)} says it twice: ${/^more/.test(w) ? '“more” and “er”' : '“most” and the ending'} do the same job.`;
    if (/^(less|fewer|least|fewest)$/.test(w)) return `${Q(w)} is for ${/^few/.test(w) ? 'things that we can count' : 'things that we cannot count, or for what something is like'}${/est$|^least$/.test(w) ? ', and only for the lowest of them all' : ''}.`;
    if (w === 'little') return '“Little” does not compare.';
    if (/^mo(re|st) /.test(w) && !/^mo(re|st) /.test(right)) return `${Q(w.slice(5))} is a short word. It does not go with ${q(w.slice(0, 4))} here.`;
    if (/^most |est$|^(worst|best)$/.test(w)) return `${Q(w)} is for the top one of three or more.`;
    if (/^usefuller$|^quicklier$/.test(w)) return `We do not say ${q(w)}. This word goes with “more”.`;
    if (/^more |er$|^(worse|better)$|er than$/.test(w)) return /ly$/.test(right) && !/ly$/.test(w) ? `${Q(w)} tells us what something is like. We need how it is done.` : `${Q(w)} compares just two.`;
    return `${Q(w)} does not compare anything.`;
  }
  function comparisons(w, right, note, line, sentence) {
    if (LANGUAGE_DATA_2.comp[3]?.includes(line)) return form(w, right);
    if (/^mostly/.test(w)) return '“Mostly” means nearly always. It does not compare.';
    if (/^as /.test(w)) return '“As” needs another “as” after it. With “than”, we use “more”.';
    if (/^mo(re|st) /.test(w) && /^mo(re|st) /.test(right)) return right.startsWith('more') ? `${Q(w)} is for three or more. “Than” compares just two.` : `${Q(w)} compares just two. Here there are more than two.`;
    if (/^more /.test(w)) return `${Q(w)} says it twice: “more” and “er” do the same job. We need only one of them: ${q(right)}.`;
    if (/^most /.test(w)) return `${Q(w)} says it twice: “most” and “est” do the same job. We need only one of them: ${q(right)}.`;
    if (BADLY_MADE[w]) return `We do not say ${q(w)}. ${Q(BADLY_MADE[w])} breaks the rule. We say ${q(THREE[BADLY_MADE[w]])}.`;
    if (/^how /.test(note) || /^The word tells us how/.test(note)) {
      const does = note.match(/^how (\w+)/)?.[1] ?? 'plays';
      return /ness$|^(peace|care|patience)$/.test(w) ? `${Q(w)} is a naming word. We need the word that goes with “${does}”.` : /^(better|best|worse|worst)$/.test(w) ? `${Q(w)} compares. Here we do not compare anybody.` : `${Q(w)} tells us what somebody is like. We need how it is done.`;
    }
    if (/^The word tells us what/.test(note)) return /ly$/.test(w) ? `${Q(w)} tells us how something is done. Here we need what it is like.` : /ness$|^strength$/.test(w) ? `${Q(w)} is a naming word. We need the word that tells what it is like.` : /est$/.test(w) ? `${Q(w)} is for the top one of three or more. Here we do not compare.` : `${Q(w)} compares two things. ${/\b(too|so)\b/.test(sentence) ? `We do not say “${sentence.match(/\b(too|so)\b/)?.[0] ?? 'very'} ${w}”.` : `We do not say “very ${w}”.`}`;
    const est = /est$/.test(right) || right === 'most' || right === 'worst' || right === 'best' || right === 'least' || /^most /.test(right), top = /est$/.test(w) || /^(most|worst|best|least)$/.test(w), two = /er$/.test(w) && !/^(clever)$/.test(w) || /^(more|worse|better|less)$/.test(w);
    if (top) return `${Q(w)} is for three or more. “Than” compares just two.`;
    if (two) return `${Q(w)} compares just two. Here there are more than two.`;
    return est ? `${Q(w)} does not compare. Here we need the top one of them all.` : `${Q(w)} does not compare. With “than”, we need ${q(right)}.`;
  }

  // ---------- More than one ----------
  const ODD = 'foot,feet tooth,teeth mouse,mice child,children man,men woman,women goose,geese sheep,sheep deer,deer person,people leaf,leaves wolf,wolves knife,knives loaf,loaves shelf,shelves half,halves calf,calves life,lives thief,thieves ox,oxen fireman,firemen snowman,snowmen grandchild,grandchildren policewoman,policewomen postman,postmen wife,wives bookshelf,bookshelves penknife,penknives werewolf,werewolves dormouse,dormice salesman,salesmen'.split(' ').map(x => x.split(','));
  // Level 4: is it just one, more than one, or no word at all?
  function amounts(w, right, note) {
    const [, one, many] = note.match(/one ([\w-]+), two ([\w-]+)/i) ?? [];
    if (w === 'it is' || w === 'that is' || w === 'he is' || w === 'is' || w === 'was' || w === 'has') return `${Q(w)} is for just one.`;
    if (/^(are|were|have)$/.test(w)) return `${Q(w)} is for more than one.`;
    if (/^trouser/.test(w)) return /^trousers/.test(w) ? '“Was” is for just one. “Trousers” ends with an s, so it goes with “were”.' : 'We never say “trouser” for the thing that we wear.';
    if (/’/.test(w)) return `${Q(w)} would show that something belongs to somebody.`;
    if (w === one) return right === one ? null : `${Q(w)} is just one.`;
    if (w === many) return `${Q(w)} means more than one.`;
    return `We do not write ${q(w)}.`;
  }
  function plurals(w, right, note, line) {
    if (LANGUAGE_DATA_2.plural[3]?.includes(line)) return amounts(w, right, note);
    const [one, many] = ODD.find(pair => pair.includes(right)), needsMany = right === many;
    if (w === 'ship') return 'A ship is a big boat. It is not an animal.';
    if (w === 'dear') return '“Dear” means that we love it. The animal is a “deer”.';
    if (w === 'peeple') return '“Peeple” sounds right, but the long e sound in “people” is written eo.';
    if (/’s$/.test(w)) return `${Q(w)} shows that something belongs to the ${one}. Here nothing does.`;
    if (one === many) return `We do not say ${q(w)}. ${Q(one)} does not change. One ${one}, two ${one}: no s.`;
    if (w === one) return `${Q(w)} is just one. Here we need more than one.`;
    if (w === many) return `${Q(w)} means more than one. Here we need just one.`;
    if (!needsMany && one !== many && (w === `${many}s` || w === `${one}s` || w === `${one}es` || w === 'mices')) return `${Q(w)} is not how we write it, and here we need just one: ${q(one)}.`;
    if (w === many + 's' || w === 'mices') return `${Q(w)} has an s too many. ${Q(many)} already means more than one.`;
    if (w === `${one}s` || w === `${one}es`) return `We do not say ${q(w)}. Most words just add s, but ${q(one)} is special: one ${one}, two ${many}.`;
    if (w === many.replace('ves', 'vs')) return `${Q(w)} is nearly right. The f does change to v, but then we add es: ${q(many)}.`;
    return null;
  }

  // ---------- Who owns it ----------
  function owners(w, right) {
    if (/^(it|her|our|your|their)/i.test(right)) return w === 'it’s' ? '“It’s” is short for “it is”. Read it like that. It does not make sense.' : `${Q(w)} is not a word. ${Q(right)} already shows the owner, so it needs no apostrophe.`;
    if (/^(knows|sees)$/i.test(right)) return `${Q(w)} would show that something belongs to somebody. ${Q(right)} tells us what happens, so it needs no apostrophe.`;
    if (right === 'cousins') return '“Cousins” just means more than one here. An owner needs a thing after it, like “my cousins’ tent”.';
    if (!right.includes('’')) return `${Q(w)} would show that something belongs to somebody. Here nothing belongs to the ${low(right)}. ${Q(right)} just means more than one.`;
    if (!w.includes('’')) return `${Q(w)} has no apostrophe. We cannot see that something belongs to somebody.`;
    if (/s’s$/.test(w)) return /s’$/.test(right) ? `${Q(w)} has one s too many. After s’ we do not add one more s: ${q(right)}.` : !w.startsWith(right.replace(/’s$/, '')) ? `${Q(w)} starts with the word for more than one. Here there is just one: ${q(right)}.` : `${Q(w)} has one s too many. For one owner we write the owner and then ’s: ${q(right)}.`;
    if (/^(child|m[ei]n|wom[ea]n|mice|people|geese|firemen|oxen|deer)/.test(right)) { const stem = right.replace(/’s$/, ''); return `The word is ${q(stem)}, and we add ’s to it: ${q(right)}.`; }
    return w.endsWith('’') ? /^(babys|buss|ladys|puppys)’$/i.test(w) ? `${Q(w)} is not a word. There is just one owner: ${q(right)}.` : `${Q(w)} is for more than one owner. Here there is just one.` : /men’s$/i.test(w) ? `${Q(w)} is for more than one owner. Here there is just one.` : `${Q(w)} is for just one owner. Here there is more than one.`;
  }

  // ---------- Short words ----------
  // What children write for the short words. The first one has no apostrophe
  const SHORT = { 'it’s': 'its its’ it’is', 'she’s': 'shes shes’ she’is', 'he’s': 'hes hes’ he’is', 'that’s': 'thats thats’ that’is', 'you’re': 'youre your you’r', 'they’re': 'theyre their they’r', 'we’re': 'were where we’r', 'i’m': 'Im Im’ I’am', 'i’ll': 'Ill Il’l I’l', 'you’ll': 'youll youl’l you’l', 'we’ll': 'well wel’l we’l', 'they’ll': 'theyll their they’l',
    'should’ve': 'shouldve should’of shouldv’e', 'could’ve': 'couldve could’of couldv’e', 'would’ve': 'wouldve would’of wouldv’e', 'must’ve': 'mustve must’of mustv’e', 'might’ve': 'mightve might’of mightv’e', 'we’ve': 'weve wev’e we’v', 'you’ve': 'youve youv’e you’v', 'she’d': 'shed sh’ed she’ld', 'he’d': 'hed h’ed he’ld', 'they’d': 'theyd the’yd they’ld' };
  function shorts(w, right, long) {
    if (/^its$/i.test(w)) return '“Its” shows an owner, as in “The dog wagged its tail”. Here we need “it is”.';
    if (/^ill$/i.test(w)) return '“Ill” means sick. Here we need “I will”.';
    if (/^(your|their)$/i.test(w)) return `${Q(w)} means that it belongs to ${low(w) === 'your' ? 'you' : 'them'}. Here we need “${long}”.`;
    if (/^(were|where|well)$/i.test(w)) return `${Q(w)} is a different word: it ${{ were: 'is the past of “are”', where: 'is about a place', well: 'means in a good way' }[low(w)]}. Here we need “${long}”.`;
    if (/’of$/.test(w)) return `${Q(w)} is only how it sounds when we talk fast. It is short for ${q(long)}, so it ends with ve.`;
    if (w === 'shed') return '“Shed” is a small building. Here we need “she would”.';
    if (/’v$|’ld$|v’e$|^sh’|^h’|e’yd$/.test(w)) return `In ${q(w)}, a letter is in the wrong place or missing. ${Q(right)} is short for ${q(long)}.`;
    if (!w.includes('’')) return `${Q(w)} has no apostrophe. Letters fell out, so something has to stand in their place.`;
    if (/’is$/.test(w)) return `${Q(w)} still has its i. The apostrophe stands where the i was. So the i has to go: ${q(right)}.`;
    if (/’am$/.test(w)) return `${Q(w)} still has its a. The apostrophe stands where the a was. So the a has to go: ${q(right)}.`;
    if (/’r$|’l$/.test(w) && !/^.*l’l$/.test(w)) return `${Q(w)} lost a letter too many. ${/r$/.test(w) ? '“Are” ends with re' : '“Will” ends with ll'}: ${q(right)}.`;
    return `In ${q(w)}, the apostrophe is in the wrong spot. It stands where the ${long === 'cannot' ? 'n and the o' : long.endsWith('not') ? 'o' : /a(re|m)$/.test(long) ? 'a' : /will$/.test(long) ? 'wi' : 'i'} fell out: ${q(right)}.`;
  }
  // The wrong ways to write a short word, each with its slip
  const short = (right, long) => (SHORT[low(right)] ?? `${right.replace('’', '')} ${right.replace('n’t', '’nt')} ${right.replace('’', '')}’`).split(' ').map(w => right === low(right) ? w : cap(w)).map(text => ({ text, slip: shorts(text, right, long) }));
  function apostrophes(question, lines, rng) {
    if (!question.sentence) return question;
    const line = lines.get(question.keys[0]), right = question.choices[question.answer].text, long = line.split(' :: ')[1].split(' | ')[0], own = !line.includes(' | ');
    const wrong = own ? question.choices.filter(c => c.text !== right).map(({ text }) => ({ text, slip: owners(text, right) })) : short(right, long);
    return { ...question, ...LANGUAGE.tools.choose(rng, [{ text: right }, ...wrong]), steps: question.steps.map(x => x.replace(/owner: ([a-z]\w*)\./, 'owner, the $1.')) };
  }

  // ---------- Putting it together ----------
  // [text, slip] of a fourth choice, or nothing
  const NEVER_CHANGES = /^(put|hit|shut|cut)$/;
  const HOW_SPELT = { slowly: 'slowley', quietly: 'quietley', peacefully: 'peacefuly', carefully: 'carefuly', happily: 'happyly', sadly: 'sadley', kindly: 'kindely', patiently: 'patientley', heavily: 'heavyly', politely: 'politly' };
  function fourth(id, right, wrong, note, sentence) {
    if (id === 'homo') return MISSPELT[low(right)] && (([w, slip]) => [right === low(right) ? w : cap(w), /^(It|There|The|In) /.test(slip) ? `${Q(w)} sounds right, but look at the letters. ${slip}` : slip])(MISSPELT[low(right)]);
    if (id === 'comp') return HOW_SPELT[right] && [HOW_SPELT[right], `It sounds right, but we write ${q(right)}. ${/ily$/.test(right) ? 'The y changes to i before “ly”.' : /fully$/.test(right) ? '“Ful” and “ly” together have a double l.' : right === 'politely' ? 'The word “polite” keeps its e.' : 'We just add “ly”.'}`];
    if (id === 'owner' && /[^s]s(’|’s)?$/.test(right) || id === 'owner' && /[a-z]’s$/.test(right)) { const s = wrong.find(w => /s’$/.test(w)) ?? (/s’$/.test(right) ? right : null); return s && !/^(child|m|wom|people|geese|firemen|oxen|deer|it|her|our|your|their)/.test(right) && right.includes('’') ? [`${s}s`, owners(`${s}s`, right)] : null; }
    if (id !== 'tense' && !(id === 'verb' && NEVER_CHANGES.test(right)) || right.includes(' ') || isPast(right) && /beside us|very cross duck|top window/.test(sentence)) return null;
    const base = wrong.find(w => !isPast(w) && !MADE_UP.has(w) && !/s$/.test(w)) ?? (/^(put|hit|shut)$/.test(right) || !isPast(right) && !/s$/.test(right) ? right : null);
    if (!base || BE.has(base)) return null;
    const made = isPast(right) && [`${base}ed`, `${base}d`, `${base}${base.at(-1)}ed`].find(w => MADE_UP.has(w) && !wrong.includes(w));
    return made ? [made, tenses(made, right, note)] : null;
  }
  const KINDS = { apos: [LANGUAGE_DATA_2], verb: [LANGUAGE_DATA, verbs], class: [LANGUAGE_DATA], pron: [LANGUAGE_DATA, pronouns], prep: [LANGUAGE_DATA, prepositions], conj: [LANGUAGE_DATA_2, joins], art: [LANGUAGE_DATA_2, articles], homo: [LANGUAGE_DATA_2, sounds], comp: [LANGUAGE_DATA_2, comparisons], plural: [LANGUAGE_DATA_2, plurals], tense: [LANGUAGE_DATA_4, tenses], complex: [LANGUAGE_DATA_4, joins], owner: [LANGUAGE_DATA_4, owners] };
  // Wrong words that no child writes there: “I am” is learnt early, and “Emma winning a goldfish” only shows that a word is missing. They go when two others are left
  const ODD_THERE = { verb: /^(am|be)$|(?<!^(br|s|r|spr))ing$/, tense: /^(am|be)$|(?<!^(br|s|r|spr))ing$/, pron: /^(my|when|where)$/i, art: /^(every|many|these)$/i, comp: /^mostly / };
  // Words that only look a little like the right one: “soon” for “sun”
  const ODD_SOUND = /^(soon|say|on|eat|far|white|door|tall|sell|pan|neat|or|floor|inland|west|peas|bricks|pest|bore|bar|still|thorn|oil|loud|wetter|with|while) |^hair for he(ar|re)$|^hear for ha(ir|re)$|^rode for re[ad]d?$|^read for ro(ad|de)$/i;
  // For “is” and “has” and their family: what children mix up
  const MIXED_UP = { is: 'are were', are: 'is was', was: 'were are', were: 'was is', am: 'is are', has: 'have haves', have: 'has haves' };
  function natural(id, x, note) {
    const right = x.choices[x.answer].text, mixed = id === 'verb' && !/^t /.test(note) && !/ (will|to|can|should|must|might|could|would|not|n’t) ___/.test(x.sentence) && MIXED_UP[low(right)];
    const odd = w => id === 'homo' ? ODD_SOUND.test(`${w} for ${right}`) : id === 'art' && !/^an?$/i.test(right) ? /^every$/i.test(w) : ODD_THERE[id]?.test(w);
    const wrong = mixed ? mixed.split(' ').map(w => ({ text: right === low(right) ? w : cap(w), slip: w === 'haves' ? `We never say “haves”. With just one we say “has”, and with more than one we say “have”.` : verbs(w, right, note) }))
      : x.choices.filter((c, i) => i !== x.answer && !odd(c.text));
    // “I need umbrella”: children leave the little word out
    if (id === 'art' && /^an?$/i.test(right)) wrong.push({ text: '(nothing)', slip: '“(Nothing)” is not enough. It is just one, so a little word goes in front: “a” or “an”.' });
    if (wrong.length < 2 || !mixed && wrong.length === x.choices.length - 1) return x;
    const kept = x.choices.filter((c, i) => i === x.answer || wrong.some(w => w.text === c.text)).map(c => wrong.find(w => w.text === c.text) ?? c), fresh = wrong.filter(w => !kept.some(c => c.text === w.text));
    const choices = [...kept, ...fresh]; // a new one goes in front of the answer, or behind it
    if (fresh.length && x.answer % 2) choices.unshift(choices.pop());
    return { ...x, choices, answer: choices.findIndex(c => c.text === right) };
  }
  const plain = line => line.replace(/^.* >> /, '').replace(/ :: .*$/, '').replace(/\[([^|\]]+)[^\]]*\]/, '$1').replace('*', '').replace(' | ', ' ');
  // question: a finished one. rng: only for the place of a fourth choice
  function explain(id, question, lines, slip, rng) {
    const line = lines.get(question.keys[0]), [, note = ''] = line.split(' :: '), { choices, answer, sentence } = question;
    if (question.tap) { const words = choices.map(c => c.text); return { ...question, choices: choices.map((c, i) => i === answer ? c : { ...c, slip: c.slip ?? taps(question.text, words, answer, note, i) ?? `${Q(c.text)} is another kind of word. ${/action/.test(question.text) ? 'We want the word for what happens.' : /naming/.test(question.text) ? 'We want the name of a thing or an animal.' : 'We want the word that tells what something is like.'}` }) }; }
    if (!line.includes('[')) return question;
    const listed = line.match(/\[([^\]]+)\]/)[1].split('|'), [right, ...wrong] = listed;
    if (id === 'tense' && LANGUAGE_DATA.of?.has(line)) return question; // it says what every form means already
    const all = choices.map((c, i) => i === answer ? c : { ...c, slip: slip(c.text, right, note, line, sentence, wrong.indexOf(c.text)) }), more = all.length === 3 && fourth(id, right, wrong, note, sentence);
    if (more && !listed.includes(more[0])) all.splice(Math.floor(rng() * 4), 0, { text: more[0], slip: more[1] });
    return natural(id, { ...question, choices: all, answer: all.findIndex(c => c.text === right) }, note);
  }
  for (const kind of [...LANGUAGE.KINDS, ...LANGUAGE_2.KINDS, ...LANGUAGE_4.KINDS]) if (KINDS[kind.id]) {
    const [data, slip] = KINDS[kind.id], make = kind.make, lines = new Map((kind.id === 'apos' ? [...data.short, ...data.hardShort ?? [], ...data.owner, ...data.owners, ...data.first?.short ?? [], ...data.first?.owner ?? []] : data[kind.id].flat()).map(l => [plain(l), l]));
    kind.make = kind.id === 'apos' ? (rng, level) => apostrophes(make(rng, level), lines, rng) : (rng, level) => explain(kind.id, make(rng, level), lines, slip, rng);
  }
  return { PAST, MADE_UP, owners, short };
})();

if (typeof module !== 'undefined') module.exports = LANGUAGE_WHY;
