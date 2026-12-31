// What a child hears, how a fast tap counts, and the words on the child's map.
// Nothing here makes a sound. The page speaks, and only when this iPad has a voice.

// Language kinds whose whole sentence was checked and does not give the answer away.
// A kind that is not in this list, including any kind added later, is read as the instruction only.
const ALOUD = new Set(['verb', 'class', 'pron', 'prep', 'conj', 'art', 'comp', 'plural', 'same', 'opposite', 'parts', 'compound', 'meanings', 'context', 'shades', 'abc', 'both', 'exact']);
const LEAVES = new Set(['next', 'another', 'right', 'wrong', 'marked', 'step', 'toOrder', 'choose', 'checked', 'redo', 'lesson',
  'forward', 'mend', 'found', 'added', 'leaveOut', 'toOld', 'chosen', 'wroteBetter', 'swap', 'againDone', 'pause', 'swapped',
  'copied', 'copyAgain', 'copyLeave', 'copyGreen', 'stopsDone', 'putStops', 'greenPen', 'burstDone', 'what', 'goOn', 'burstWords',
  'saidBoth', 'saidAgain', 'bestSeen']); // from the second line on: step 4 of a text (writing-better.js), and the end of ten minutes in one go (writing-burst.js)
const SUM_SAY = {
  within10: 'add and take away small numbers',
  add20: 'add by making 10',
  sub20: 'take away within 20',
  add2d1d: 'add a one-digit number',
  add2d2d: 'add tens and ones',
  add2d2dCarry: 'add with regrouping',
  sub2d2d: 'take away tens and ones',
  sub2d2dBorrow: 'take away with regrouping',
  twos: 'double and halve',
  place3: 'say what a digit is worth',
  add3: 'add hundreds, tens and ones',
  sub3: 'take away with regrouping',
  times5and10: 'count in 5s and 10s',
  times3and4: 'do the 3 and 4 times tables',
  divide: 'share into equal groups',
  times6to9: 'do the 6 to 9 times tables',
  times2d1d: 'multiply a two-digit number',
  fractions: 'find a half, a third or a quarter',
};

function tidy(text) {
  return String(text ?? '').replace(/<[^>]+>/g, ' ').replace(/[“”]/g, '').replace(/[‘’]/g, "'").replace(/\*/g, '').replace(/___+/g, ' blank ').replace(/\s+/g, ' ').trim();
}

// Pick the best voice of an accent: Premium, Enhanced or Siri first, then any ordinary one. A joke or robot voice only when the iPad offers the page nothing else
const FUNNY_VOICE = /\b(bells?|zarvox|whisper|bahh|boing|bubbles|cellos|good news|bad news|jester|organ|superstar|trinoids|wobble|albert|junior|ralph|fred|kathy|princess|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b/i;
function chooseVoice(voices) {
  for (const funny of [false, true]) for (const lang of ['en-AU', 'en-GB', 'en']) {
    const same = (voices || []).filter(v => v?.lang?.replace('_', '-').startsWith(lang) && FUNNY_VOICE.test(v.name || '') === funny);
    if (same.length) return same.map((v, i) => ({ v, i, good: /premium|enhanced|siri/i.test(v.name || '') })).sort((a, b) => (b.good - a.good) || (a.i - b.i))[0].v;
  }
  return null;
}

// One sentence at a time, for a voice that stops between them. para: the first one of a new paragraph
function speechParts(text) {
  return String(text ?? '').replace(/[“”]/g, '').replaceAll('’', "'").split(/\n+/).map(s => s.trim()).filter(Boolean).flatMap((para, p) => {
    const bits = (para.match(/[^.?!]+[.?!]*/g) ?? []).map(s => s.trim()).filter(Boolean), whole = [];
    for (const s of bits) if (whole.length && /^[a-z0-9]/.test(s)) whole.push(`${whole.pop()} ${s}`); else whole.push(s); // "Is it yours?" he asked. No stop in between
    return whole.map((s, i) => ({ text: s, para: p > 0 && i === 0 }));
  });
}

// The words for the speaker. A sum is silent. Spelling and listening already have their own button, and it says the word, not a choice.
// A language kind that is not on the checked list speaks only the instruction, until it is wrong.
// A new way of answering (pick, order, table, the wrong step, a passage to fix) never reads the answer.
// It reads the question, and the words on the cards. A card that states the answer is left out.
function formSay(q) {
  const bits = [];
  if (q.text) bits.push(q.text);
  if (q.form === 'slip') {
    for (const t of q.lines || []) bits.push(t);
    for (const t of q.whys || []) bits.push(t);
  } else {
    for (const c of q.cards || []) if (c && c.t) bits.push(c.t);
    for (const s of q.slots || []) if (s && s.name) bits.push(s.name);
    for (const h of q.head || []) if (h) bits.push(h);
    for (const row of q.rows || []) for (const cell of row || []) if (typeof cell === 'string' && cell) bits.push(cell);
  }
  const hidden = q.form === 'slip' ? tidy(q.right) : '';
  const kept = hidden ? bits.filter(t => tidy(t) !== hidden) : bits;
  return tidy(kept.join(' '));
}
function hearLine(q) {
  if (!q) return '';
  if (['pick', 'aloud', 'decode', 'lines'].includes(q.kind) || q.tell) return aloudSay(q); // read-aloud-page.js
  if (q.kind === 'quick') return QUICK_SUMS.says(q);
  if (q.form) return formSay(q);
  if (q.fix) return tidy(q.text);
  if (q.kind === 'math' || q.kind === 'word' || q.kind === 'dict' || q.kind === 'read' || q.kind === 'sound' || q.kind === 'which' || q.kind === 'build' || q.kind === 'hear') return '';
  if (q.ok === false && !q.example && !q.trying) {
    const bits = [];
    if (q.kind === 'think') bits.push('You wrote ' + q.given + '. The answer is ' + q.answer + '.');
    if (Array.isArray(q.steps) && q.steps.length) bits.push(...q.steps);
    else if (q.hint) bits.push(q.hint);
    return tidy(bits.join(' '));
  }
  if (q.kind === 'language' && !ALOUD.has(q.name)) return tidy(q.text);
  const bits = [];
  if (q.text) bits.push(q.text);
  if (q.kind === 'language' && q.sentence) bits.push(q.sentence);
  const choices = Array.isArray(q.choices) ? q.choices : [];
  const sayChoice = q.kind !== 'language' || !q.tap && !q.type; // a typed answer is not said: its choices are not on the page
  if (sayChoice) for (const c of choices) if (c && c.text && !c.pic) bits.push(c.text);
  return tidy(bits.join(' '));
}

function hearHtml(line) {
  if (!line) return '';
  return '<button class="hear" data-do="hear" aria-label="Hear it">Hear it</button>';
}

// How many are left is already said once, at the top (roadView in app.js).
const hearRow = hear => hear ? '<div class="askline">' + hear + '</div>' : '';

// A tap that stays on this page always counts. A tap that opens the next page waits, so one double tap cannot skip a question.
function clickCounts(action, msSinceRender, placement) {
  if (!action) return false;
  const leaves = LEAVES.has(action) || (placement && (action === 'check' || action === 'unsure'));
  if (!leaves) return true;
  return msSinceRender > 350;
}

function sumShown(text) {
  return String(text || '').replace(/\s*=\s*\?\s*$/, '').replace(/\?/g, 'what').trim();
}

// What a question was about, in words that fit between "a question about" and "right". So never "turning a tile" or "where things are". By knowledge point, and for the thinking and challenge questions by kind.
const ABOUT = {
  mt_THl9GLxwoL: 'tens and ones', mt_aPBzD28_mT: 'hundreds, tens and ones', mt_8gy7uxRlF6: 'hundreds and tens', mt_ewmuMMPAzP: 'adding and taking away', mt_VFsuftfvYM: 'numbers up to 1000',
  mt_W3VOAuFwVw: 'number patterns', mt_OkSJfrmFb_: 'counting in 10s', mt_g3W0mdADVu: 'halves and quarters', 'mt_gC-6JXAG5S': 'halves, quarters and eighths', mt_hyvHv2BCwb: 'fair shares', 'mt_cFltwUQi-d': 'fractions', 'mt_-hTTat0mBR': 'halves',
  mt_AF2BeFQwfX: 'money', mt_pbuhUQJjtt: 'dollars and cents', mt_iQYPw8bMfN: 'money', mt_0XxyaQLRhn: 'clocks', mt_HNOPGJYiRK: 'clocks', mt_4emC463IyW: 'time', mt_IL86kadLSS: 'clocks',
  mt_sBcRdUfAzV: 'shapes', mt_zuOGOGFAKb: 'shapes', mt_fEuoBYw6bU: 'shapes', mt_Mnodea7mG_: 'solid shapes', mt_UooUHC_V7U: 'solid shapes', mt_Xt1cRqaBOW: 'shapes', mt_MFfYcnv6Tv: 'square corners',
  mt_KaF0SQvaiu: 'length', mt_6oxQPNLHNv: 'measuring', mt_4lp_b5Pzik: 'jugs and cups', mt_c29FaCTNsx: 'a graph', mt_VhBH8wrFC6: 'a graph', mt_r8XnXwRA6g: 'a graph',
  'mt_iFFKZd-Vgv': 'chance', mt_TdV9YGJEoY: 'places on a grid', mt_ezc2m_0dzN: 'take-away sums', mt_ehGS_uVSJv: 'adding and taking away', mt_3JgrHY221M: 'a missing number', mt_oIzycTBeE4: 'the equals sign', mt_XuHmIn2xje: 'a missing number',
  mt_PZ909yPrEC: 'times sums', mt_VAWV_l7J0D: 'adding and taking away', mt_yTWxkzzoOZ: 'a two-step story', mt_gtTl3R5buH: 'times sums', 'mt_iNdrM2-oJf': 'fair shares', 'mt_Zdv-b-iW5K': 'times and sharing',
  mt_M5PPDJStGm: 'counting numbers', mt_M2v1A9OEuM: 'counting numbers', mt_U0waNfD8PB: 'numbers in order', mt_AQcVRBddko: 'numbers in order', mt_19j_5AuuQI: 'number lines', mt_F_zEAJ8VIo: 'numbers up to 1000', mt_9L3NQqgqRd: 'numbers up to 120', mt_MHaiUd2FLA: 'big numbers',
  mt_61Pa4Eksva: 'a map', mt_w4cUnN_SsQ: 'a map', mt_HX8VtJRt0Y: 'a map', mt_tVvZVWO5d6: 'the calendar', mt_bj1YCgNWUx: 'days and months', mt_EXlmTURK_o: 'days and months',
  'mt_-P1kdZhHbL': 'weight', mt_zd0YkB3xNj: 'weight', mt_bnwHo5wfCD: 'weight', mt_hR2Y7NhMSY: 'folded shapes', mt_hRZyKvz1KN: 'folded shapes', mt_own_nearest: 'numbers that are close', 'mt_QaYfeVL-0C': 'good guesses',
  mt_UNzojLkNdm: 'clocks', mt_a1FdAsRKOF: 'fraction sums', mt_AYzE1EAvI0: 'fractions', mt_e7tLi9SCIE: 'measuring', mt_u23IGDxOpk: 'lines', mt_GRWwTDZ3wD: 'rows of dots', mt_zOWwLxa77y: 'times and sharing',
  mt_oDU_8zMZjp: 'big sums', mt_w6MxaaoMXZ: 'the times tables', mt_QpJydot2Kh: 'graphs', mt_jY7uf0Cb7o: 'digits', mt_lC_Q5mSL_I: 'big numbers', mt_K5jM7vlVhA: 'the times tables', mt_18fK9sQdIz: 'times sums', mt_MCu_SNg_OW: 'fair shares',
  mt_ndGqFPWyen: 'fractions', mt_Ep7TDFuYUa: 'fractions', mt_YzM5goBctT: 'tenths', mt_TqDq6jyOmL: 'tenths and hundredths', 'mt_wE7-Gs9ENL': 'the outside of a shape', mt_y1n0Zwhoca: 'squares in a shape', mt_8OAGVdeTJ_: 'angles', mt_h0CVtqI2xo: 'angles',
  mt_4m8BimI4G5: 'am and pm', 'mt_AR-K72OIIO': 'a two-step story', mt_CDa5AVakLE: 'adding and taking away', 'mt_p-nbe0w_lf': 'a long number story', mt_aHAM29nidj: 'counting in 3s', 'mt_Xp-rj46S2w': 'equal shares', mt_izien3ZX51: '10 more and 10 less',
  mt_Lb2ZnMdkYR: 'times sums', mt_pjfmCMMPjO: 'times and sharing', mt_DOe893F6gN: 'measuring', mt_K3R0yaHVcx: 'measuring', mt_zQfWqImxva: 'steps to follow', mt_QqG6IdmTSE: 'tens, hundreds and thousands', mt_JwP9QFv6gQ: 'very big numbers',
};
const ABOUT_THINK = { gainLose: 'adding and taking away', moreThan: 'more and less', groupsPlus: 'equal groups', shareRest: 'fair shares', change: 'money', time: 'time', pattern: 'number patterns', enoughSeats: 'boats and seats', backwards: 'a secret number', timesAsMany: 'times sums', sumAndGap: 'more and less', legs: 'hens and sheep',
  busStop: 'people on a bus', eggsUsed: 'equal groups', readBook: 'pages in a book', chain: 'more and fewer', threeDays: 'a missing part', lineBetween: 'places in a line', emptyChairs: 'rows of chairs', halfThen: 'halves', comparePay: 'money', lineBoth: 'places in a line',
  beforeGift: 'a hidden start number', moneyBefore: 'money', giveSame: 'making two groups equal', saveUp: 'saving up', repack: 'packing bags', packsSpare: 'packs and spares', recipe: 'a recipe', halfBack: 'a hidden start number', restOfThree: 'a missing part',
  snail: 'a climbing snail', cuts: 'cutting a plank', busesCome: 'a timetable', growTotal: 'number patterns', ageLater: 'ages', fencePieces: 'the outside of a square', basket: 'weight' };
const ABOUT_CHALLENGE = { backwards: 'a hidden number', ways: 'coins', both: 'two clues', spare: 'a two-step story', enough: 'things in order', crossout: 'clues', cheapest: 'the lowest price', cycle: 'patterns', twice: 'two groups', gaps: 'gaps', view: 'cubes', hidden: 'hidden cubes',
  jigsaw: 'a puzzle piece', halves: 'halves of a shape', spin: 'a turning tile', space: 'squares in a shape', around: 'the outside of a shape', punch: 'folded paper', latin: 'a picture puzzle', overlay: 'a picture puzzle', odd: 'the odd one out', changes: 'patterns', pairs: 'shapes that change', walkers: 'patterns',
  shoptable: 'prices', holes: 'a table with gaps', secret: 'a secret number', threesteps: 'a three-step story', slipstep: 'finding a mistake', moneytime: 'money and time', timetable: 'a timetable', budget: 'time and money', stall: 'money in a table', packtrip: 'a place for everyone', clockback: 'planning the time', threedigits: 'a secret number' };

// The question in the text, when it also makes sense away from the page: "how many muffins are left". Otherwise nothing.
// Left out: words that point at the page (this, these, it, the shape), and word order that is only right in a question (does, is the, are the).
const ONLY_THERE = /\b(row|this|that|these|those|it|its|I|you|they|both|ones?|now|here|next|missing|first|second|third|other|same|match(es)?|fits?|shows?|finds?|called|coloured|numbers?|sum|sums|words|line|lines|shape|shapes|clocks?|picture|pictures|piece|pieces|part|parts|cuts?|square|squares|arrow|graph|table|plant|dots|jar|altogether|angle|blocks|column|lists?|sentence|unit|likely|best|of the four)\b/i;
const ONLY_ASKED = /\b(do|does|did|can|could|will|would|should|has|have|had)\b|^what (is|are)\b|^(where|when) |^how (much|many) [a-z ]*\b(is|are) (the|a|an|[A-Z])|^how (far|long|big|high|old|tall|heavy|wide|likely)\b|closest to$|^how many \w+ (is|of)\b|^what day\b/;
function askedIn(text) {
  const last = tidy(text).split(/(?<=[.?!])\s+/).filter(s => /^(How|Which|What|Where|Who|When)\b.*\?$/.test(s)).at(-1);
  if (!last) return '';
  const s = last[0].toLowerCase() + last.slice(1, -1).replace(' are there in ', ' there are in '); // only the first word: names, days and I keep their capital
  return s.length > 70 || ONLY_THERE.test(s) || ONLY_ASKED.test(s) ? '' : s;
}
function gotRight(q) {
  const asked = askedIn(q.text), about = q.kind === 'think' ? ABOUT_THINK[q.id] : q.kind === 'challenge' ? ABOUT_CHALLENGE[q.id] : ABOUT[q.topic ?? q.id];
  return asked ? 'Today you worked out ' + asked + '.' : about ? 'Today you got a question about ' + about + ' right.' : '';
}

// One true thing from this practice. One right answer is not the same as knowing it. Examples and wrong answers do not count.
// The hardest one: by the year of its point on the map, then by its own level. Challenges have no point: they are the hardest. A word comes before the sums of the first year.
const hardness = q => q.kind === 'challenge' ? 5 : q.kind === 'word' ? 1.5 : (INDEX.byId[topicOf(q)]?.level ?? 2.5) + (q.level ?? 1) / 10;
let wonFrom = []; // the questions of the practice that was just finished, for growth.js
function wonLine(items) {
  wonFrom = items;
  const real = (Array.isArray(items) ? items : []).filter(q => q && !q.example && q.ok === true);
  const line = q => q.kind === 'math' ? q.text && 'Today you worked out ' + sumShown(q.text) + '.' : q.kind === 'word' ? q.id && 'Today you spelled ' + q.id + '.' : ['think', 'made', 'challenge'].includes(q.kind) ? gotRight(q) : '';
  return real.map(q => ({ n: hardness(q), says: line(q) })).filter(x => x.says).reduce((best, x) => x.n >= best.n ? x : best, { n: -1, says: '' }).says; // of two the later one
}

const CHILD = {
  "Reading +, −, and = symbols": "I can read plus, take away and equals",
  "Showing addition and subtraction": "I can show adding and taking away",
  "Fluent adding and subtracting within 5": "I can add and take away up to 5",
  "Fluent adding and subtracting within 20": "I can add and take away up to 20 quickly",
  "Fluent adding and subtracting within 100": "I can add and take away up to 100",
  "Fluent adding and subtracting within 1000": "I can add and take away up to 1000 quickly",
  "Addition undoes subtraction": "I can use adding to check taking away",
  "Addition and subtraction within 1000": "I can add and take away up to 1000",
  "Adding and subtracting ones and tens": "I can add and take away ones and tens",
  "Written addition and subtraction": "I can add and take away on paper",
  "Two-step problems, four operations": "I can do a sum with two steps",
  "Written adding and subtracting to 4 digits": "I can add and take away big numbers on paper",
  "Following number algorithms": "I can follow the steps of a sum",
  "Rote counting to 100": "I can count to 100",
  "Representing numbers with objects": "I can show a number with objects",
  "Subitising to 5": "I can see how many, up to 5, without counting",
  "Interpreting categorical data": "I can read a chart of groups",
  "Data display vocabulary": "I can name the parts of a chart",
  "Carrying out a statistical investigation": "I can ask a question and make a chart",
  "Comparing displays and distributions": "I can compare two charts",
  "Simple fraction sums": "I can add and take away fractions",
  "Fractions as sums of unit fractions": "I can build a fraction from unit fractions",
  "Halves and quarters as decimals": "I can write a half and a quarter as decimals",
  "Equivalent fractions": "I can find fractions that are the same amount",
  "Tenths and hundredths as decimals": "I can write tenths and hundredths as decimals",
  "Making equivalent fractions": "I can make fractions that mean the same",
  "Mixed numbers and improper fractions": "I can work with fractions bigger than one",
  "Defining attributes of shapes": "I can say what makes a shape that shape",
  "Parallel and perpendicular lines": "I can find parallel lines and square corners",
  "Straight, reflex and full-turn angles": "I can name a straight angle and a full turn",
  "Rotational symmetry": "I can turn a shape and see if it matches",
  "Approximating objects with shapes": "I can match an object to a shape",
  "Using objects to model real problems": "I can use objects to work out a problem",
  "Turning real life into maths": "I can turn a real problem into a sum",
  "Modelling with multiplication and fractions": "I can use times and fractions in a problem",
  "Using a calculator well": "I can use a calculator and check it",
  "Measurable attributes of objects": "I can say what we can measure on an object",
  "Comparing mass and capacity indirectly": "I can compare weight by using another object",
  "Telling time: hours and half hours": "I can tell the time to the hour and half hour",
  "Telling time to 5 minutes": "I can tell the time to 5 minutes",
  "Smaller units for accuracy": "I can pick a smaller unit to be more exact",
  "Calculating elapsed duration": "I can work out how long something took",
  "Calculating with measurements": "I can add and take away measurements",
  "Choosing measurement units": "I can pick the right unit",
  "Time to the nearest minute": "I can tell the time to the nearest minute",
  "Reading between scale marks": "I can read between the marks on a scale",
  "Changing units": "I can change one unit into another",
  "Working with measures and money": "I can work with measures and money",
  "Commutative multiplication": "I can swap the numbers in a times sum",
  "Multiplication and division word problems": "I can do story sums with times and sharing",
  "Reading ×, ÷, and = symbols": "I can read times, share and equals",
  "Multiply and add problems": "I can times and then add",
  "Written multiplication and division": "I can times and share on paper",
  "Properties of operations": "I can use what I know about sums",
  "Mental multiplication and division": "I can times and share in my head",
  "Multiplying by a one-digit number": "I can times by a one-digit number",
  "Division with remainders": "I can share and say what is left over",
  "Multi-step word problems": "I can work out a story sum with more than one step",
  "Representing numbers to 120": "I can show numbers up to 120",
  "Representing numbers to 1000": "I can show numbers up to 1000",
  "Each place is ten times bigger": "I can see that each place is ten times bigger",
  "Simple chance experiments": "I can try a chance experiment",
  "Independent and dependent events": "I can tell if one chance changes another",
  "Experimental probability": "I can use tries to talk about chance",
  "Regular plural nouns": "I can make a naming word mean more than one",
  "Grammar words: letter, word, sentence": "I can tell a letter, a word and a sentence",
  "Grammar terms: noun, verb, tense": "I can name a thing-word, a doing-word and the time",
  "Basic nouns and verbs": "I can tell a naming word from a doing word",
  "Pronouns for clarity": "I can use he, she and they so the sentence is clear",
  "Leaving out words readers know": "I can leave out words the reader already knows",
  "Determiners and articles": "I can use a, an, the and some",
  "Expanded noun phrases": "I can add words to say which thing I mean",
  "Past, present and progressive tense": "I can say what happened, what happens and what is happening",
  "Irregular plural nouns": "I can make tricky more-than-one words",
  "Doing, thinking and saying verbs": "I can tell doing, thinking and saying words",
  "Grammar terms: clause, conjunction": "I can see a sentence part and a joining word",
  "Modal verbs and possibility": "I can use can, will and might",
  "Simple past, present and future": "I can say past, now and later",
  "Apostrophes: missing letters, owning": "I can use an apostrophe for a missing letter or for owning",
  "Subject-verb agreement": "I can match the doing word to who does it",
  "Pencil grip and lowercase letters": "I can hold a pencil and write small letters",
  "Letter formation families": "I can write letters that start the same way",
  "Writing neatly at speed": "I can write neatly and keep going",
  "Understanding print": "I can follow print on a page",
  "Hearing and counting syllables": "I can clap the beats in a word",
  "Reading high-frequency words by sight": "I can read common words straight away",
  "Reading decodable texts fluently": "I can read a simple book smoothly",
  "Spotting and making alliteration": "I can hear words that start with the same sound",
  "Reading contractions": "I can read words like don’t and I’m",
  "Counting words in spoken sentences": "I can count the words in a spoken sentence",
  "Consonant blends: st, cl, nd": "I can read blends like st, cl and nd",
  "Splitting blends into sounds": "I can split a blend into its sounds",
  "Two letters, one sound: sh, ch, th": "I can read sh, ch and th",
  "Vowel pairs: ai, ee, oa": "I can read ai, ee and oa",
  "Magic e": "I can read words with a magic e",
  "Reading unusual spellings": "I can read words with tricky spelling",
  "Reading with expression and accuracy": "I can read smoothly and with feeling",
  "Reading words with endings": "I can read words with endings",
  "Decoding multi-syllable words": "I can read a long word in parts",
  "Adding, deleting and swapping sounds": "I can add, drop or swap a sound in a word",
  "Vowels with r: ar, er, or": "I can read ar, er and or",
  "Changing vowels: ow, ou, ew": "I can read ow, ou and ew",
  "Three letters, one sound: igh, air": "I can read igh and air",
  "Prefixes, suffixes and word roots": "I can use the start, the end and the root of a word",
  "Connecting reading to experience": "I can join a book to something I know",
  "Reading between the lines": "I can work out what the text does not say straight out",
  "What is this text for?": "I can say what a text is for",
  "Rhythm in rhymes and songs": "I can hear the beat in a rhyme or song",
  "Pictures and text working together": "I can use the picture and the words together",
  "Making pictures in your head": "I can make a picture in my head while I read",
  "Navigating print and screen texts": "I can find my way in a book or on a screen",
  "Main topic of informational texts": "I can say what an information text is about",
  "Different types of texts": "I can tell a story from an information text",
  "Listening to texts read aloud": "I can listen to a text read aloud",
  "Self-correcting while reading": "I can fix a word when my reading does not make sense",
  "Characters, settings, and events": "I can say who, where and what happens",
  "Discussing texts as a group": "I can talk about a text with others",
  "Retelling stories with structure": "I can retell a story in order",
  "Main topic and key details": "I can say the main idea and some details",
  "What holds a poem together": "I can say what holds a poem together",
  "Non-fiction text features": "I can use headings, labels and contents",
  "Expressive and sensory language": "I can notice words that show a feeling or a sense",
  "Characters' points of view": "I can say how a character sees things",
  "How texts in subjects differ": "I can see that a maths text and a story are different",
  "Comparing characters across stories": "I can compare characters from two stories",
  "Same topic, different texts": "I can compare two texts on the same topic",
  "Why the author wrote it": "I can say why the writer wrote it",
  "How features shape meaning": "I can say how a heading or a picture changes the meaning",
  "Who is this text for?": "I can say who a text is for",
  "How characters and places connect": "I can say how a character and a place fit together",
  "Main ideas and note-taking": "I can pick out main ideas and note them",
  "Words that show characters": "I can find words that show a character",
  "Characters and settings in depth": "I can say more about a character and a place",
  "Character traits and motivation": "I can say what a character is like and why they act",
  "Same purpose, different audience": "I can see the same job written for different readers",
  "Stories from other places, times": "I can read a story from another place or time",
  "Forms of poetry and performance": "I can tell different kinds of poems",
  "Sound and meaning in poems": "I can hear how the sound of a poem fits the meaning",
  "Structure of information texts": "I can see how an information text is built",
  "Themes across cultures": "I can see the same big idea in different stories",
  "Inferring feelings and motives": "I can work out how someone feels and why",
  "Story lessons and morals": "I can say the lesson of a story",
  "Themes and messages": "I can say the message of a text",
  "Language for different roles": "I can change how I speak for who I am talking to",
  "Describing aloud": "I can describe something out loud",
  "Expressing and justifying opinions": "I can say what I think and why",
  "Listening and responding": "I can listen and then say something that fits",
  "Asking, offering and requesting": "I can ask, offer and request",
  "Group discussions": "I can take turns in a group talk",
  "Reciting poetry aloud": "I can say a poem out loud",
  "Reporting and recounting": "I can tell what happened, in order",
  "Giving and following instructions": "I can give instructions and follow them",
  "Valuing viewpoints in discussion": "I can listen to a different idea",
  "Oral presentations with visuals": "I can talk to the class and show a picture",
  "Precise words in presentations": "I can pick a clear word when I speak",
  "Same sound, different spellings": "I can spell the same sound in different ways",
  "Endings that change the word": "I can add an ending that changes the word",
  "The prefix un-": "I can use un- to mean not",
  "Homophones and confusing words": "I can pick the right word when two words sound the same",
  "Apostrophes for many owners": "I can show that more than one owner has something",
  "Spelling contractions": "I can spell words like don’t and I’m",
  "Longer endings: -ation, -ous, -ture": "I can spell endings like -ation, -ous and -ture",
  "Discussing and questioning new words": "I can talk about a new word and ask about it",
  "Using new vocabulary": "I can use a new word",
  "Word parts as clues": "I can use parts of a word to work out its meaning",
  "Sorting and categorising words": "I can sort words into groups",
  "Root words and inflections": "I can find the root word and its endings",
  "Formal and informal English": "I can tell careful English from everyday English",
  "Shades of meaning": "I can tell words that are a bit different",
  "Word families and root words": "I can see words that belong to one family",
  "Subject words": "I can use the special words of a topic",
  "Words with several meanings": "I can tell two meanings of one word",
  "Changing a familiar story": "I can change a story I know",
  "Improving writing with feedback": "I can use a comment to make my writing better",
  "Saying sentences before writing them": "I can say a sentence before I write it",
  "Writing to inform": "I can write to tell facts",
  "Revising and editing": "I can read my writing again and fix it",
  "Borrowing from books you've read": "I can use an idea from a book I have read",
  "Structured opinion writing": "I can write my opinion in order",
  "Structured information writing": "I can write facts in order",
  "Planning ideas before writing": "I can plan my ideas before I write",
  "Making multimodal texts": "I can make a text with words and pictures",
  "Organising writing into paragraphs": "I can put my writing into paragraphs",
  "Sharing and publishing your writing": "I can share my writing",
  "Editing on your own": "I can edit my writing by myself",
  "Choosing form and tone": "I can choose the kind of writing and the tone",
  "Narrative writing": "I can write a story",
  "What multiplication means": "I can say what times means",
  "What division means": "I can say what sharing means",
  "What the equals sign means": "I can say that equals means the same as",
  "What is a half?": "I can say what a half is",
  "Odd and even number rules": "I can tell odd and even numbers",
  "A hundred is ten tens": "I can say that a hundred is ten tens",
  "A ten is ten ones": "I can say that a ten is ten ones",
  "The last number tells how many": "I can use the last number I say as how many",
  "The teen numbers": "I can read and write the teen numbers",
  "One more each time": "I can count on by one each time",
  "One-to-one counting": "I can count one object at a time",
  "More shares, smaller shares": "I can see that more shares means smaller shares",
  "Whole numbers as fractions": "I can write a whole number as a fraction",
  "Division as equal sharing": "I can share into equal groups",
  "Multiplication as repeated addition": "I can see times as adding the same number again",
  "Addition as putting together": "I can put two groups together",
  "Subtraction as taking away": "I can take some away and say what is left",
  "Subtraction as a missing number": "I can turn a take-away into “how many more?”",
  "Addition in any order": "I can add numbers in any order",
  "Number bonds to 10": "I can find the pair that makes 10",
  "Number bonds to 20": "I can find the pair that makes 20",
  "Seeing parts within 10": "I can see the parts inside a number up to 10",
  "Splitting numbers up to 10": "I can split a number up to 10",
  "Splitting shapes into equal shares": "I can split a shape into equal shares",
  "Finding the unknown number": "I can find the missing number",
  "Finding the repeating unit": "I can find the part that repeats",
  "Missing number problems": "I can fill in a missing number",
  "Estimating by rounding": "I can round a number to estimate",
  "Describing growing number patterns": "I can describe a pattern that grows",
  "Patterns and sequences": "I can see a pattern and what comes next",
  "Patterns in times tables": "I can see patterns in the times tables",
  "Shape patterns": "I can continue a shape pattern",
  "Position words": "I can use words like beside, above and under",
  "Position, direction, and movement": "I can say where something is and which way it moves",
  "Turns and directions": "I can follow a turn and a direction",
  "Right angles and turns": "I can find a square corner and a turn",
  "Understanding angles": "I can say what an angle is",
  "Types of angles": "I can name kinds of angles",
  "Edges, vertices, and faces": "I can count edges, corners and faces",
  "Sides and symmetry of 2-D shapes": "I can talk about sides and a line of symmetry",
  "Why objects suit their uses": "I can say why an object’s shape fits its job",
  "Building and drawing shapes": "I can build and draw shapes",
  "Building with 3-D shapes": "I can build with 3-D shapes",
  "Composing shapes": "I can put shapes together to make another shape",
  "Drawing shapes by their features": "I can draw a shape from its features",
  "Drawing and making shapes": "I can draw and make shapes",
  "Sorting 2-D and 3-D shapes": "I can sort flat shapes and solid shapes",
  "2-D shapes": "I can name flat shapes",
  "3-D shapes": "I can name solid shapes",
  "Describing shapes": "I can describe a shape",
  "Comparing groups: more or fewer": "I can say which group has more or fewer",
  "Comparing numerals to 10": "I can compare numbers up to 10",
  "Comparing and ordering numbers": "I can compare numbers and put them in order",
  "Comparing large numbers": "I can compare big numbers",
  "Comparing mass": "I can compare how heavy things are",
  "Comparing lengths and heights": "I can compare length and height",
  "Comparing capacity": "I can compare how much something holds",
  "Comparing and ordering durations": "I can compare how long things take",
  "Ordering events in time": "I can put events in time order",
  "Ordering by length": "I can put things in order by length",
  "Ordering numbers to 20": "I can put numbers up to 20 in order",
  "Ordering numbers to 1000": "I can put numbers up to 1000 in order",
  "Ordering likelihoods": "I can order how likely things are",
  "Time comparison words": "I can use words like longer, shorter, earlier and later",
  "Days, weeks, months and years": "I can use days, weeks, months and years",
  "Time units and calendar facts": "I can use minutes, hours, days and the calendar",
  "Using a calendar": "I can use a calendar",
  "Times with am and pm": "I can use am and pm",
  "Dollars and cents": "I can use dollars and cents",
  "Adding prices and giving change": "I can add prices and give change",
  "Money, length and time problems": "I can do problems about money, length and time",
  "Measuring length": "I can measure length",
  "Measuring capacity": "I can measure how much something holds",
  "Measuring mass": "I can measure how heavy something is",
  "Measuring and recording durations": "I can measure how long something takes and write it down",
  "Measuring perimeter": "I can measure around the outside",
  "Perimeter problems": "I can work out the distance around a shape",
  "Area and perimeter of rectangles": "I can find the area and the perimeter of a rectangle",
  "Area in squares": "I can find area by counting squares",
  "Reading and writing fractions": "I can read and write fractions",
  "Reading and writing decimals": "I can read and write decimals",
  "Reading and writing numbers to 20": "I can read and write numbers to 20",
  "Reading and writing numbers to 120": "I can read and write numbers to 120",
  "Reading and writing numbers to 1000": "I can read and write numbers to 1000",
  "Number words to twenty": "I can read number words up to twenty",
  "Number words to 100": "I can read number words up to 100",
  "Numbers to one million": "I can read numbers up to a million",
  "Numbers to 10,000": "I can read numbers up to 10,000",
  "Place value to 4 digits": "I can say what each digit is worth, up to 4 digits",
  "Hundreds, tens and ones": "I can use hundreds, tens and ones",
  "Tens and ones": "I can use tens and ones",
  "Renaming two-digit numbers": "I can rename a two-digit number",
  "10 more or 10 less": "I can find 10 more or 10 less",
  "10 or 100 more or less": "I can find 10 or 100 more or less",
  "Rounding to 10, 100, 1000": "I can round to 10, 100 or 1000",
  "Halves and quarters": "I can find halves and quarters",
  "Halves, quarters and eighths": "I can find halves, quarters and eighths",
  "Fractions of amounts": "I can find a fraction of an amount",
  "Fractions of a whole": "I can find a fraction of a whole",
  "Fractions on a number line": "I can place a fraction on a number line",
  "Tenths": "I can use tenths",
  "Hundredths": "I can use hundredths",
  "Dividing by 10 and 100": "I can divide by 10 and by 100",
  "Arrays for multiplication": "I can use rows and columns for times",
  "2, 5 and 10 times tables": "I can do the 2, 5 and 10 times tables",
  "3, 4 and 8 times tables": "I can do the 3, 4 and 8 times tables",
  "Times tables to 10 × 10": "I can do the times tables up to 10 times 10",
  "Counting on and counting back": "I can count on and count back",
  "Counting objects to 20": "I can count objects up to 20",
  "Counting big collections in groups": "I can count a big group in smaller groups",
  "Counting in 2s, 5s and 10s": "I can count in 2s, 5s and 10s",
  "Counting within 1,000": "I can count up to 1000",
  "Counting in 10s from any number": "I can count in 10s from any number",
  "Counting in 3s": "I can count in 3s",
  "Word problems within 10": "I can do a story sum within 10",
  "Word problems within 20": "I can do a story sum within 20",
  "Three-number word problems": "I can add three numbers in a story sum",
  "Two-step word problems": "I can do a story sum with two steps",
  "Two-step addition and subtraction problems": "I can add and take away in two steps",
  "Mental maths with 3-digit numbers": "I can do 3-digit sums in my head",
  "Adding three small numbers": "I can add three small numbers",
  "Addition and subtraction within 20": "I can add and take away up to 20",
  "Using maths in real problems": "I can use maths in a real problem",
  "Sorting data into categories": "I can sort data into groups",
  "Pictograms and tally charts": "I can read a pictogram and a tally chart",
  "Choosing displays for a purpose": "I can pick a chart that fits the question",
  "Picture and bar graphs": "I can read a picture graph and a bar graph",
  "Collecting data for a question": "I can collect data for a question",
  "Scaled picture and bar graphs": "I can read a graph where one picture means more than one",
  "Column graphs and time graphs": "I can read a column graph and a time graph",
  "Likelihood language": "I can use words like certain, likely and impossible",
  "Building sentences": "I can build a sentence",
  "Starting and ending sentences": "I can start and end a sentence the right way",
  "Spaces between words": "I can leave spaces between words",
  "Capitals for names, days and I": "I can use capitals for names, days and I",
  "Pronouns": "I can use words like he, she, they and it",
  "Four types of sentences": "I can tell a statement, a question, a command and an exclamation",
  "Simple sentences: one idea": "I can write a simple sentence with one idea",
  "Joining words with 'and'": "I can join words with and",
  "Capital letters in titles": "I can use capital letters in a title",
  "Commas in lists": "I can use commas in a list",
  "Joining with because, when, but": "I can join ideas with because, when and but",
  "Forming capital letters": "I can form capital letters",
  "Writing digits 0-9": "I can write the digits 0 to 9",
  "Joining letters": "I can join letters",
  "Rhyming words": "I can hear words that rhyme",
  "Compound words": "I can read a word made of two words",
  "Single letter sounds": "I can say the sound of a letter",
  "First, middle and last sounds": "I can hear the first, middle and last sound",
  "Blending sounds to read words": "I can blend sounds to read a word",
  "Knowing all letters": "I can name and sound every letter",
  "Predicting what happens next": "I can guess what happens next",
  "Parts of a book": "I can use the parts of a book",
  "Asking questions": "I can ask a question",
  "Spelling by sounds": "I can spell a word by its sounds",
  "Tricky words": "I can spell tricky words",
  "Adding -s, -ing, -ed, -er": "I can add -s, -ing, -ed and -er",
  "Writing opinions": "I can write what I think",
  "Simple stories": "I can write a simple story",
  "Writing poetry": "I can write a short poem"
};

function childName(topic) {
  const name = topic && (typeof topic === 'string' ? topic : topic.name);
  return CHILD[name] || name || '';
}

if (typeof module !== 'undefined') module.exports = { spoken: hearLine, hearHtml, hearRow, clickCounts, wonLine, sumShown, gotRight, childName, ALOUD, tidy, SUM_SAY, chooseVoice, speechParts };
