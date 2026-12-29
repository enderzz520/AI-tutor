// The small lessons about English: where a sentence ends, apostrophes, the past, speech marks, words that sound the same,
// kinds of words, words that join, he and him, more than one, and bigger and biggest.
// Each one is registerSteps({ subject: 'english', … }), the same way as lesson-times.js. See lesson-steps.js for what a lesson says.
// They have no recordings yet: the iPad reads the lines aloud. docs/english-lesson-lines.md is the list to record.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./lesson-common.js'), require('./lesson-steps.js'));

// There are two kinds of step, and a question is a list of them, as plain data. Each file part below says its steps with these two:
//   tap(say, 'the dog* ran', errs)          tap the word with the star. errs: [the line for a word before it, for a word after it], or the word says its own: ran/doing
//   pick(say, 'The ___ bowl', 'dog’s | dogs/plural | dogs’/many', why)   choose what goes in the gap, the right one first. /code: the line that tells what is wrong
// say and code are the ends of the names of lines: say 'where' in the lesson en-stop is en-stop-step-where, its help en-stop-help-where, and its answer en-stop-told-where.
// above: a sentence that stands over a pick
function enTap(say, text, errs = []) {
  const parts = text.split(' '), want = parts.findIndex(w => w.includes('*'));
  return { hand: true, say, words: parts.map(w => w.replace('*', '').split('/')[0]), want, errs: parts.map((w, i) => w.split('/')[1] ?? (i < want ? errs[0] : i > want ? errs[1] : null)) };
}
const enPick = (say, text, choices, why, above = '') => ({ say, text, choices: choices.split(' | '), why, above });
// Something to put in its place. parts: [what is on it, where it goes or null for nowhere, the line for a wrong place]…. slots: [[name, what stands over it]…]
const enPut = (say, ask, slots, parts, more = {}) => ({ hand: true, say, put: { ask, slots, parts, ...more }, errs: parts.map(p => p[2] ?? null) });
// The gaps of a sentence: 'I saw a cow | a pig and a hen.' Every | is the right gap for the mark. codes: the line for a gap, by its number, else the last one
const enGaps = (say, ask, text, mark, codes, spare = 1) => {
  const parts = text.split(' '), words = parts.filter(w => w !== '|'), right = parts.flatMap((w, i) => w === '|' ? [i - 1 - parts.slice(0, i).filter(x => x === '|').length] : []);
  return enPut(say, ask, words.slice(0, -1).map((_, i) => [`g${i}`, '']), [...right.map(i => [mark, `g${i}`]), ...Array(spare).fill([mark, null])], { words, codes });
};
// Sentences to put in order, as they are mixed up: 'and then/code | the first one* | …'. order: which of them is first, second, third
const enOrder = (say, ask, text, order, names = ['First', 'Then', 'At the end']) => enPut(say, ask, names.map((name, i) => [`o${i}`, name]), text.split(' | ').map((s, i) => [...s.replace('*', '/begin').split('/').slice(0, 1), `o${order.indexOf(i)}`, s.includes('*') ? 'begin' : s.split('/')[1]]), { tall: true });
const enPutStep = (base, s, line) => {
  const { slots, parts, words, codes, tall } = s.put, want = {}, chips = parts.map(p => p[0]);
  for (const [chip, slot] of parts) if (slot) (want[slot] ??= []).push(chip);
  return { ...base, ...placeStep({ say: base.say, chips, slots, want, tall, other: line(`err-${codes?.at(-1) ?? s.errs.find(Boolean)}`),
    slip: (chip, slot) => line(`err-${codes ? codes[Number(slot.slice(1))] ?? codes.at(-1) : parts.find(p => p[0] === chip)[2]}`),
    line: words && (box => `<p class="put-line">${words.map((w, i) => `${w}${i < words.length - 1 ? box(`g${i}`) : ''}`).join(' ')}</p>`) }) };
};
// The choices in any order, and where the right one is now
const enShuffled = (step, rng) => {
  if (step.hand) return step;
  const all = shuffleWith(step.choices.map((c, i) => [...c.split('/'), i]), rng);
  return { ...step, choices: all.map(c => c[0]), errs: all.map(c => c.length === 3 ? c[1] : null), want: all.findIndex(c => c.at(-1) === 0) + 1 };
};

let enOpen = null; // the step on the screen, for the buttons and the gap
const enWords = (words, at, pick) => `<p class="en-words">${words.map((w, i) => pick ? `<button data-cell="${i}" class="${at === i ? 'on' : ''}">${w}</button>` : `<span class="${at === i ? 'on' : ''}">${w}</span>`).join(' ')}</p>`;
// A short text, a sentence or a question that stands over it, and the sentences that are marked. enTapLines: every sentence is a button (lesson-reading.js, lesson-writing.js)
const enPassage = (list, lit = [], ask = '') => `<div class="en-card en-read">${ask && `<p class="en-ask">${ask}</p>`}<p>${list.map((s, i) => `<span class="${lit.includes(i) ? 'lit' : ''}">${s}</span>`).join(' ')}</p></div>`;
const enTapLines = ({ words, ask, lit }, at, pick) => `<p class="en-ask">${ask}</p><div class="en-lines">${words.map((s, i) => { const look = `class="${at === i ? 'on' : lit.includes(i) ? 'lit' : ''}"`; return pick ? `<button data-cell="${i}" ${look}>${s}</button>` : `<span ${look}>${s}</span>`; }).join('')}</div>`;
const enCard = html => `<p class="en-card">${html}</p>`;

// together, alone: lists of questions to draw from, one list for each place. watch: the pictures
function englishLesson({ id, together, alone, watch, lines, ...rest }) {
  const line = name => `${id}-${name}`;
  const make = rng => { const draw = list => ({ steps: list[Math.floor(rng() * list.length)].map(s => enShuffled(s, rng)) }); return { together: together.map(draw), alone: alone.map(draw) }; };
  const shown = (s, l) => s.seen || l.misses > 1 || l.done ? s.proof : []; // the marked sentences
  const stepFrom = s => {
    const base = { say: line(`step-${s.say}`), help: line(`help-${s.say}`), told: line(`told-${s.say}`), data: s }, other = s.errs.find(Boolean);
    if (s.put) return enPutStep(base, s, line);
    if (s.hand) return { ...base, hand: true, ok: work => work.at === s.want, solve: work => { work.at = s.want; }, empty: work => work.at === null, after: work => { work.at = null; }, wrong: work => line(`err-${s.errs[work.at] ?? other}`),
      cell: (work, name) => { work.at = Number(name); }, isOn: (work, name) => work.at === Number(name), note: () => 'Tap one. Then tap Check.' };
    const [before, after] = s.text.split('___');
    return { ...base, want: s.want, sum: before, unit: after, noPad: true, wrong: n => line(`err-${s.errs[n - 1] ?? other}`), text: s.above || (s.passage ? 'Read this first.' : 'What goes in the gap?'), explain: [s.why, `${before}<b>${s.choices[s.want - 1]}</b>${after}`],
      picture: l => { enOpen = s; return s.passage ? enPassage(s.passage, shown(s, l)) : ''; } };
  };
  return registerSteps({
    subject: 'english', id, key: id, frames: 6, pool: together, lines: Object.fromEntries(Object.entries(lines).map(([k, v]) => [line(k), v])), ...rest,
    make, steps: p => p.steps.map(stepFrom), alone: p => stepFrom(p.steps[0]), begin: () => ({ at: null, on: {}, held: null }),
    captions: watch.map(w => w[1]), watch: frame => watch[frame][0].startsWith('<div') ? watch[frame][0] : enCard(watch[frame][0]),
    stage(l, step) { enOpen = step.data; return step.data.put ? `<p class="en-ask">${step.data.put.ask}</p>${step.table(l.work, l.done)}` : step.data.ask ? enTapLines(step.data, l.work.at, !l.done) : step.data.passage ? enPassage(step.data.passage, shown(step.data, l)) : step.hand ? enWords(step.data.words, l.work.at, !l.done) : step.data.above ? enCard(step.data.above) : ''; },
    wrote: n => `You chose <b>${enOpen.choices[n - 1]}</b><br>`, // on its own line: many choices end with a mark
    write: n => n === '' || n === null ? '' : enOpen.choices[n - 1] ?? '',
    press: (_, digit) => digit,
    keys: () => `<div class="en-choices">${enOpen.choices.map((c, i) => `<button data-digit="${i + 1}" aria-pressed="${typed === String(i + 1)}">${c}</button>`).join('')}</div><button class="go" data-do="check" ${typed ? '' : 'disabled'}>Check</button>`,
  });
}
const enPicture = (fill, ink, inside) => `<svg viewBox="0 0 160 110" aria-hidden="true"><path d="M8 10Q80 2 152 9Q157 55 151 101Q80 108 9 102Q3 55 8 10Z" fill="${fill}"/><g font-family="Edu SA Beginner" font-weight="700" text-anchor="middle" fill="${ink}">${inside}</g></svg>`;
const enText = (x, y, size, text, more = '') => `<text x="${x}" y="${y}" font-size="${size}" ${more}>${text}</text>`;
const enParent = (learnt, ask, good) => () => `<li><b>今天学了：</b>${learnt}</li>
    <li><b>问孩子：</b>${ask}</li>
    <li><b>听到这个意思就是懂了：</b>${good}用中文、英文说都行。</li>`;

// ---------- Where a sentence ends ----------
const enEnds = (text, last, mark, next, small = '') => { // one text, three steps: where, which mark, how the next word starts
  const [a, b] = text.split(' | '), marks = { '.': '. | ,/comma | ?/asking', '?': '? | ,/comma | ./telling' }[mark];
  const words = `${a}* ${b}`.split(' ').map(w => w === small ? `${w}/${small === 'because' ? 'because' : 'early'}` : w).join(' ');
  return [enTap('where', words, ['early', 'late']), enPick('mark', `${last}___`, marks, '', `${a} … ${b}`), enPick('next', `${a[0].toUpperCase() + a.slice(1)}${mark} ___`, `${next[0].toUpperCase() + next.slice(1)} | ${next}/small`, '')];
};
const EN_STOP = englishLesson({
  id: 'en-stop', name: 'Where a sentence ends', zh: '一句话到哪里结束', minutes: 7,
  helps: ['mt_wtbCz5hBdw', 'mt_QEr24lqzvH', 'mt_u1-UfD0rTH'],
  picture: enPicture('#d9efd0', '#1d2f3f', enText(80, 48, 26, 'I ran.') + enText(80, 84, 26, 'He hid?', 'fill="#b4501a"')),
  lines: {
    'watch-0': 'Read this. It is hard, because it never stops.', 'watch-1': 'Who is it about first? It is about the goat. What did the goat do? It ate my hat.',
    'watch-2': 'That is one whole idea. So we stop here, with a full stop.', 'watch-3': 'Then a new idea starts. A new sentence starts with a capital letter.',
    'watch-4': 'This one asks something. So it ends with a question mark.', 'watch-5': 'Look out for because. It joins the reason to the first part, so we do not stop before it. Now we will do some together.',
    'step-where': 'There are two sentences here. *Tap the last word of the first one.', 'help-where': '*Read it aloud. Where does your voice stop? After that, a new idea starts.', 'told-where': 'Here is the last word of the first sentence.',
    'err-early': 'The idea is not finished there. Read on a little more.', 'err-late': 'You have gone too far. That word is in the second sentence.', 'err-because': 'Because gives the reason. The reason belongs to the same sentence.',
    'step-mark': 'Which mark goes at the end?', 'help-mark': 'Is it telling us something, or is it asking us something?', 'told-mark': 'Here is the mark that fits.',
    'err-comma': 'A comma is only a little rest. It cannot end a sentence.', 'err-asking': 'It does not ask anything. It tells us something.', 'err-telling': 'It is asking something. So a full stop is not enough.',
    'step-next': 'How do we write the first word of the next sentence?', 'help-next': 'Look at the first letter. A new sentence needs a big one.', 'told-next': 'Here it is, with a capital letter.', 'err-small': 'A new sentence starts here. What kind of letter does it need?',
    'step-alone': 'Now try one by yourself. Choose the words that fit in the gap.', 'help-alone': 'Find the end of the first idea. Then look at the mark and at the next letter.', 'told-alone': 'Here is how we write it.',
    'step-ask': 'Here is another one. Read it to the end first.', 'help-ask': 'One part asks something. Which mark does it need?', 'told-ask': 'Here is the right mark, and a capital letter after it.',
    'step-reason': 'Here is the last one. Is it one sentence, or two?', 'help-reason': 'Read the second part by itself. Can it stand alone?', 'told-reason': 'It is just one sentence. The second part cannot stand alone.',
    'err-none': 'There is no mark. The two ideas run into each other.', 'err-alone-small': 'The mark is right. Now look at the first letter after it.', 'err-cut': 'The second part cannot stand alone. It belongs to the first part.', 'err-cut-comma': 'We do not need a mark here. Read both parts in one breath.',
    right: 'Yes, that is right.', end: 'All done for today. Tell a grown-up how you know where a sentence ends.', 'end-soon': 'Good try today. Tell a grown-up what comes at the end of a sentence.',
  },
  watch: [['the goat ate my hat it looked very happy', 'Where does it stop?'], ['<u>the goat ate my hat</u> it looked very happy', 'One whole idea'], ['The goat ate my hat<b>.</b> it looked very happy', 'Stop here.'], ['The goat ate my hat<b>. I</b>t looked very happy<b>.</b>', 'A new sentence, a capital letter'],
    ['Where is my hat<b>?</b> The goat looks happy<b>.</b>', 'It asks, so we use ?'], ['The goat is happy <b>because</b> it ate my hat.', 'One sentence, not two']],
  together: [
    [enEnds('the frog sat on my hat | it would not move', 'hat', '.', 'it'), enEnds('our bus is very late | we sing a song', 'late', '.', 'we'), enEnds('the baby found a drum | nobody can sleep', 'drum', '.', 'nobody'), enEnds('a duck walked into class | it sat on my chair', 'class', '.', 'it')],
    [enEnds('where is my other shoe | the dog looks very happy', 'shoe', '?', 'the'), enEnds('who ate all the pancakes | there is syrup on the cat', 'pancakes', '?', 'there'), enEnds('can you hear that noise | it is coming from the cupboard', 'noise', '?', 'it'), enEnds('why is the horse inside | it is on the couch', 'inside', '?', 'it')],
    [enEnds('we ran home because it rained | our socks were wet', 'rained', '.', 'our', 'because'), enEnds('the cat hid because the dog sang | it hates that song', 'sang', '.', 'it', 'because'), enEnds('I laughed because the king fell over | he laughed too', 'over', '.', 'he', 'because'), enEnds('we whispered because the lion was asleep | it did not wake up', 'asleep', '.', 'it', 'because')],
  ],
  alone: [
    [['The tent fell ___ slept outside.', 'down. We', 'down we', 'down, we', 'down. we'], ['The soup is ___ need a spoon.', 'hot. You', 'hot you', 'hot, you', 'hot. you'], ['The rain has ___ can play now.', 'stopped. We', 'stopped we', 'stopped, we', 'stopped. we'], ['The pig got ___ ran to the beach.', 'out. It', 'out it', 'out, it', 'out. it']].map(([t, a, b, c, d]) => [enPick('alone', t, `${a} | ${b}/none | ${c}/comma | ${d}/alone-small`, 'The first idea ends, and a new one starts.')]),
    [['Where is the ___ looked everywhere.', 'key? I', 'key. I', 'key I'], ['Is that your ___ is in our tree.', 'kite? It', 'kite. It', 'kite it'], ['Who let the cow ___ is eating my homework.', 'in? She', 'in. She', 'in she'], ['Did you hear that ___ came from the roof.', 'bang? It', 'bang. It', 'bang it']].map(([t, a, b, c]) => [enPick('ask', t, `${a} | ${b}/telling | ${c}/none`, 'The first sentence asks something.')]),
    [['We ___ the duck wore boots.', 'laughed because', 'laughed. Because', 'laughed, because'], ['The baby ___ the balloon popped.', 'cried because', 'cried. Because', 'cried, because'], ['Dad ___ there was a frog in his shoe.', 'jumped because', 'jumped. Because', 'jumped, because'], ['The dog ___ it saw a wombat.', 'barked because', 'barked. Because', 'barked, because']].map(([t, a, b, c]) => [enPick('reason', t, `${a} | ${b}/cut | ${c}/cut-comma`, '“Because” joins the reason to the first part.')]),
  ],
  tell: 'Tell a grown-up how you know where a sentence ends.', tellSoon: 'Tell a grown-up what comes at the end of a sentence.',
  parent: enParent('一件事说完，就是一句话，后面加句号或问号；下一句开头用大写。because 后面是原因，不能自己当一句话。', '指着书里一句话问「你怎么知道这句话到这里就完了？」', '一件事说完了，下面开始说另一件事。'),
});

// ---------- Apostrophes ----------
const enShort = (letters, gone, right, wrong) => [enTap('letter', letters.split('').map((c, i) => c === ' ' ? 'space/space' : i === gone ? c + '*' : c + '/stays').join(' ')), enPick('short', '___', `${right} | ${wrong[0]}/no-mark | ${wrong[1]}/spot`, '', letters)];
const enOwn = (sentence, owner, thing, one) => [enTap('who', sentence), enPick('own', `the ___ ${thing}`, `${owner}’s | ${owner}s/plural | ${owner}s’/many`, '', one)];
const enMore = (text, word) => [enPick('belongs', '___', 'no | yes/nothing', '', text.replace('___', `<b>${word}s</b>`)), enPick('more', text, `${word}s | ${word}’s/not-owner | ${word}s’/not-owners`, '')];
const EN_APOS = englishLesson({
  id: 'en-apos', name: 'Two jobs for one mark', zh: '撇号的两种用法', minutes: 8,
  helps: ['mt_IntmJBg4VQ', 'mt_mKAZTqItRG', 'mt_HdI1y5KsBl'],
  picture: enPicture('#fdeeb5', '#1d2f3f', enText(80, 50, 30, 'don<tspan fill="#b4501a">’</tspan>t') + enText(80, 86, 24, 'the dog<tspan fill="#b4501a">’</tspan>s hat')),
  lines: {
    'watch-0': 'This little mark is an apostrophe. It has two jobs.', 'watch-1': 'Job one. We push two words together, and a letter falls out.', 'watch-2': 'The apostrophe stands where the letter was. Do not turns into don\'t.',
    'watch-3': 'Job two. It shows who owns something. The bowl belongs to the dog.', 'watch-4': 'First we write the owner. Then we add an apostrophe and an s.', 'watch-5': 'But when there are just more dogs, and nobody owns anything, there is no apostrophe. Now we will do some together.',
    'step-letter': 'We want to push these two words together. *Tap the letter that falls out.', 'help-letter': 'Say the short word slowly. Which letter can you not hear any more?', 'told-letter': 'This is the letter that falls out.', 'err-stays': 'That letter stays. You can still hear it in the short word.', 'err-space': 'That is only the space. Look for a letter that goes away too.',
    'step-short': 'Now choose the short word.', 'help-short': 'Put the apostrophe just where the letter was.', 'told-short': 'Here is the short word.', 'err-no-mark': 'A letter fell out. Something has to stand in its place.', 'err-spot': 'The apostrophe is there, but it is in the wrong spot.',
    'step-who': 'Who owns something here? *Tap the owner.', 'help-who': 'Who has it? Look at the start of the sentence.', 'told-who': 'This is the owner.', 'err-thing': 'That is the thing. Who does it belong to?', 'err-not-owner-word': 'That word does not name anyone. Look for the one who has something.',
    'step-own': 'Now show who owns it. *Choose the right word.', 'help-own': 'There is just one owner. *Write the owner. *Then add an apostrophe and an s.', 'told-own': 'Here it is. First the owner, then an apostrophe and an s.', 'err-plural': 'That only means more than one. It does not show who owns something.', 'err-many': 'That is for more than one owner. How many are there here?',
    'step-belongs': 'Look at the word that stands out. *Does something belong to it here?', 'help-belongs': 'Look at the next word. Is it a thing that someone can own?', 'told-belongs': 'No. The word only tells us that there are more.', 'err-nothing': 'Read on. Is there a thing that they own?',
    'step-more': 'Then how do we write it?', 'help-more': 'Nobody owns anything here. So we do not need the mark.', 'told-more': 'We only add an s. There is no apostrophe.', 'err-not-owner': 'That shows an owner. But nobody owns anything here.', 'err-not-owners': 'That shows more than one owner. But nobody owns anything here.',
    'step-alone': 'Now try one by yourself. Choose the word that is written correctly.', 'help-alone': 'Which two words are in it? Find where the letter fell out.', 'told-alone': 'Here is the short word, with its apostrophe.',
    'step-next': 'Here is another one. Does somebody own something?', 'help-next': 'There is one owner. What do we add to the name of the owner?', 'told-next': 'Here is the owner, with an apostrophe and an s.',
    'step-last': 'Here is the last one. *Think first. *Which job is it, or is it no job at all?', 'help-last': 'Is there a thing that belongs to them? If not, just add an s.', 'told-last': 'There are just more of them. So there is no apostrophe.',
    right: 'Yes, that is right.', end: 'All done for today. Tell a grown-up the two jobs of an apostrophe.', 'end-soon': 'Good try today. Tell a grown-up what the apostrophe does in don\'t.',
  },
  watch: [['<b>’</b>', 'One mark, two jobs'], ['do n<b>o</b>t', 'One letter falls out.'], ['do not → don<b>’</b>t', 'Job one: a letter is gone.'], ['The dog has a bowl.', 'Who owns the bowl?'], ['the dog<b>’s</b> bowl', 'Job two: the owner, then ’s'], ['Two dog<b>s</b> are barking.', 'No job, no apostrophe']],
  together: [
    [enShort('do not', 4, 'don’t', ['dont', 'do’nt']), enShort('is not', 4, 'isn’t', ['isnt', 'is’nt']), enShort('it is', 3, 'it’s', ['its', 'i’ts']), enShort('she is', 4, 'she’s', ['shes', 'sh’es'])],
    [enOwn('The/not-owner-word dog* has/not-owner-word a/not-owner-word bowl/thing', 'dog', 'bowl', 'The dog has a bowl.'), enOwn('The/not-owner-word witch* has/not-owner-word a/not-owner-word broom/thing', 'witch', 'broom', 'The witch has a broom.'), enOwn('The/not-owner-word robot* has/not-owner-word a/not-owner-word hat/thing', 'robot', 'hat', 'The robot has a hat.'), enOwn('The/not-owner-word snail* has/not-owner-word a/not-owner-word house/thing', 'snail', 'house', 'The snail has a house.')],
    [enMore('Three ___ ran past.', 'emu'), enMore('Five ___ sat on the fence.', 'parrot'), enMore('Two ___ fell into the pool.', 'clown'), enMore('Ten ___ danced in the rain.', 'frog')],
  ],
  alone: [
    [['The cat ___ like baths.', 'doesn’t', 'doesnt', 'does’nt'], ['We ___ find the frog.', 'can’t', 'cant', 'ca’nt'], ['It ___ my turn yet.', 'isn’t', 'isnt', 'is’nt'], ['The ducks ___ hear us.', 'didn’t', 'didnt', 'did’nt']].map(([t, a, b, c]) => [enPick('alone', t, `${a} | ${b}/no-mark | ${c}/spot`, 'The “o” of “not” fell out. The apostrophe is in its place.')]),
    [['The ___ crown is made of paper.', 'king'], ['The ___ ladder is too short.', 'painter'], ['The ___ nose is red.', 'clown'], ['The ___ boat has a hole in it.', 'pirate']].map(([t, w]) => [enPick('next', t, `${w}’s | ${w}s/plural | ${w}s’/many`, 'There is one owner. We add ’s.', `One ${w} has something.`)]),
    [['All the ___ are asleep.', 'kitten'], ['Both ___ are full of jelly.', 'bucket'], ['Many ___ live in this pond.', 'frog'], ['These ___ are too hot.', 'pancake']].map(([t, w]) => [enPick('last', t, `${w}s | ${w}’s/not-owner | ${w}s’/not-owners`, 'Nobody owns anything here. The word just means more than one.')]),
  ],
  tell: 'Tell a grown-up the two jobs of an apostrophe.', tellSoon: 'Tell a grown-up what the apostrophe does in “don’t”.',
  parent: enParent('撇号有两种用法：代替掉了的字母（do not → don’t），或者说东西是谁的（the dog’s bowl）。只是「不止一个」（two dogs）不用撇号。', '「two dogs 为什么没有撇号？」', '这里没有东西是狗的，只是狗不止一只。'),
});

// ---------- The past ----------
const enWhen = (sentence, text, choices) => [enTap('when', sentence), enPick('rule', text, choices, '')];
const enOdd = (text, right, rule, now) => [enPick('odd', text, `${right} | ${rule}/made-up | ${now}/now`, '')];
const enWrongVerb = (sentence, text, choices) => [enTap('find', sentence), enPick('put-right', text, choices, '')];
const EN_PAST = englishLesson({
  id: 'en-past', name: 'It happened yesterday', zh: '过去式：规则的和不规则的', minutes: 7,
  helps: ['mt_enj1sMcfOT', 'mt_Of-WsrRQ8B', 'mt_Jq0MjURrRC'],
  picture: enPicture('#d6ebf5', '#1d2f3f', enText(80, 48, 24, 'jump → jump<tspan fill="#b4501a">ed</tspan>') + enText(80, 84, 24, 'go → <tspan fill="#b4501a">went</tspan>')),
  lines: {
    'watch-0': 'Today the frogs jump. This is happening now.', 'watch-1': 'Yesterday the frogs jumped. It is over. We added e d.', 'watch-2': 'Sometimes the last letter doubles first. Hop turns into hopped.',
    'watch-3': 'Some words do not follow the rule. Go turns into went. We never say goed.', 'watch-4': 'And a few words do not change at all. Today I cut the cake. Yesterday I cut the cake.', 'watch-5': 'So first, find out when it happened. Then choose the word. Now we will do some together.',
    'step-when': '*When did it happen? *Tap the word that tells you.', 'help-when': 'Look at the first word. Is it about now, or about a time that is over?', 'told-when': 'This word tells us that it is over.', 'err-not-when': 'That word does not tell us the time.',
    'step-rule': 'It is over. *So which word do we need?', 'help-rule': 'Look at the end of the words. Which one ends with e d, and is spelt right?', 'told-rule': 'Here is the word for the past.', 'err-now': 'That word is for now. But this is already over.', 'err-spelling': 'It sounds right. But look at how the end is written.',
    'step-odd': 'This word does not follow the rule. *Which one is right?', 'help-odd': 'Say each word aloud in the sentence. Which one have you heard in stories?', 'told-odd': 'This word is special. We have to remember it.', 'err-made-up': 'Good thinking. You used the rule, but this word breaks the rule.',
    'step-find': '*One word does not fit the time. Tap it.', 'help-find': 'It is about a time that is over. Which word tells us what somebody does?', 'told-find': 'This word is for now. But the story is over.', 'err-fine': 'That word is fine. Look for what somebody does.',
    'step-put-right': 'Now put it right.', 'help-put-right': 'It happened before today. Does the word follow the rule?', 'told-put-right': 'Now the word fits the time.',
    'step-alone': 'Now try one by yourself. Look at the time first.', 'help-alone': 'It is over. Which word ends the right way?', 'told-alone': 'Here is the word, with e d at the end.',
    'step-next': 'Here is another one. Take care. *Does this word follow the rule?', 'help-next': 'This word is special. Say each one aloud.', 'told-next': 'This is a special word. Remember it.',
    'step-last': 'Here is the last one. This word is very lazy.', 'help-last': 'A few words never change. This is one of them.', 'told-last': 'It is the same word for now and for the past.', 'err-lazy': 'We cannot put e d on this one. It is too lazy to change.', 'err-with-s': 'That is for now, when one person does it. But this is over.',
    right: 'Yes, that is right.', end: 'All done for today. Tell a grown-up two words that break the rule.', 'end-soon': 'Good try today. Tell a grown-up what you did yesterday.',
  },
  watch: [['Today the frogs <b>jump</b>.', 'Now'], ['Yesterday the frogs jump<b>ed</b>.', 'It is over: + ed'], ['hop → ho<b>pp</b>ed', 'Double the last letter'], ['go → <b>went</b>', 'This word breaks the rule.'], ['cut → <b>cut</b>', 'This word never changes.'], ['When? Then which word?', 'First the time, then the word']],
  together: [
    [enWhen('Yesterday* we/not-when ___/not-when the/not-when pig/not-when', 'Yesterday we ___ the pig.', 'washed | wash/now | washt/spelling'), enWhen('Yesterday* they/not-when ___/not-when over/not-when a/not-when crab/not-when', 'Yesterday they ___ over a crab.', 'jumped | jump/now | jumpt/spelling'), enWhen('Yesterday* the/not-when ducks/not-when ___/not-when at/not-when us/not-when', 'Yesterday the ducks ___ at us.', 'quacked | quack/now | quackt/spelling'), enWhen('Yesterday* we/not-when ___/not-when a/not-when cake/not-when', 'Yesterday we ___ a cake.', 'baked | bake/now | bakt/spelling')],
    [enOdd('Last night the owl ___ away.', 'flew', 'flyed', 'flies'), enOdd('Yesterday we ___ to the zoo.', 'went', 'goed', 'go'), enOdd('Last week I ___ a whale.', 'saw', 'seed', 'see'), enOdd('Yesterday the goat ___ my sock.', 'ate', 'eated', 'eats')],
    [enWrongVerb('Last/fine night/fine the/fine frog/fine jumps* on/fine my/fine bed/fine', 'Last night the frog ___ on my bed.', 'jumped | jumping/now | jumpt/spelling'), enWrongVerb('Yesterday/fine a/fine bear/fine looks* into/fine our/fine tent/fine', 'Yesterday a bear ___ into our tent.', 'looked | looking/now | lookt/spelling'), enWrongVerb('Last/fine week/fine Dad/fine paints* the/fine cat/fine', 'Last week Dad ___ the cat.', 'painted | painting/now | paintid/spelling'), enWrongVerb('Yesterday/fine the/fine king/fine trips* over/fine a/fine snail/fine', 'Yesterday the king ___ over a snail.', 'tripped | tripping/now | triped/spelling')],
  ],
  alone: [
    [['Yesterday I ___ the ball.', 'kicked', 'kick', 'kickt'], ['Last night we ___ at the moon.', 'looked', 'look', 'lookt'], ['Yesterday they ___ for an hour.', 'walked', 'walk', 'walkt'], ['Last week we ___ the robot.', 'fixed', 'fix', 'fixt']].map(([t, a, b, c]) => [enPick('alone', t, `${a} | ${b}/now | ${c}/spelling`, 'It is over, so the word ends with ed.')]),
    [['Yesterday Ruby ___ a crown.', 'found', 'finded', 'finds'], ['Last night the baby ___ on the cat.', 'sat', 'sitted', 'sits'], ['Yesterday Ben ___ home.', 'ran', 'runned', 'runs'], ['Last week Mum ___ a camel.', 'bought', 'buyed', 'buys']].map(([t, a, b, c]) => [enPick('next', t, `${a} | ${b}/made-up | ${c}/now`, 'This word breaks the rule. We have to remember it.')]),
    [['Yesterday Emma ___ the melon.', 'cut', 'cutted', 'cuts'], ['Last night Sam ___ a frog in the sink.', 'put', 'putted', 'puts'], ['Yesterday Max ___ the drum.', 'hit', 'hitted', 'hits'], ['Last night the wind ___ the door.', 'shut', 'shutted', 'shuts']].map(([t, a, b, c]) => [enPick('last', t, `${a} | ${b}/lazy | ${c}/with-s`, 'This word is the same for now and for the past.')]),
  ],
  tell: 'Tell a grown-up two words that break the rule.', tellSoon: 'Tell a grown-up what you did yesterday.',
  parent: enParent('事情已经过去了，多数词加 ed（jumped）；有些词要单独记（go → went）；还有几个不变（cut → cut）。', '「昨天去动物园，为什么不能说 goed？」', 'go 是特别的词，过去要说 went。'),
});

// ---------- Speech marks ----------
// before | the words said | after, and what the pick shows
const enSaid = (before, words, after, choices) => {
  const said = words.split(' '), b = before ? before.split(' ').map(w => `${w}/teller`) : [], a = after ? after.split(' ').map(w => `${w}/teller`) : [], put = at => [...b, ...said.map((w, i) => i === at ? `${w}*` : `${w}/middle`), ...a].join(' ');
  return [enTap('first', put(0)), enTap('last', put(said.length - 1)), enPick('marks', `${before} ___ ${after}`.trim(), choices, '')];
};
const enQuote = (words, mark) => `“${words}${mark}” | ${words}${mark}/none | “${words}”${mark}/outside`;
const EN_SPEECH = englishLesson({
  id: 'en-speech', name: 'Who said that?', zh: '引号', minutes: 7,
  helps: ['mt_own_speech'],
  picture: enPicture('#fbdccf', '#1d2f3f', enText(80, 66, 30, '<tspan fill="#b4501a">“</tspan>Hello!<tspan fill="#b4501a">”</tspan>')),
  lines: {
    'watch-0': 'The bear is talking. These are the words that come out of its mouth.', 'watch-1': 'In a book, there is no bubble. So we put speech marks around the words.', 'watch-2': 'One goes before the first word. One goes after the last word.',
    'watch-3': 'The words that tell us who is talking stay outside.', 'watch-4': 'Look at the comma. It sits inside, next to the last word.', 'watch-5': 'A question mark sits inside too, when the words ask something. Now we will do some together.',
    'step-first': 'Somebody is talking. *Tap the first word that they say.', 'help-first': 'What comes out of the mouth? Say only those words aloud.', 'told-first': 'The talking starts here.', 'err-teller': 'That word tells us who is talking. Nobody says it.', 'err-middle': 'They do say that word. But look for the one at the very edge.',
    'step-last': 'Now tap the last word that they say.', 'help-last': 'Where does the talking stop? Say it aloud once more.', 'told-last': 'The talking stops here.',
    'step-marks': 'Now choose the one with the speech marks in the right place.', 'help-marks': 'One before the first word. One at the end, after the other mark.', 'told-marks': 'The speech marks go around the words, and around the other mark too.', 'err-none': 'Somebody is talking. How can we see that?', 'err-outside': 'Look at the other mark. It has to sit inside.',
    'step-alone': 'Now try one by yourself. Which one is written correctly?', 'help-alone': 'Find the words that are said. The marks go around them.', 'told-alone': 'Here is how we write it.',
    'step-next': 'Here is another one. This time, somebody is asking.', 'help-next': 'The question belongs to the words that are said. So where does its mark go?', 'told-next': 'The question mark sits inside.',
    'step-end': 'Here is the last one. Look at where the talking starts.', 'help-end': 'Who is talking? Those words stay outside.', 'told-end': 'Only the words that are said are inside.', 'err-all': 'That is too much. Nobody says who is talking.',
    right: 'Yes, that is right.', end: 'All done for today. Tell a grown-up what goes inside speech marks.', 'end-soon': 'Good try today. Say something, and show a grown-up where the marks go.',
  },
  watch: [['🐻 I am hungry', 'The bear says this.'], ['<b>“</b>I am hungry<b>”</b>', 'Speech marks'], ['<b>“</b><u>I</u> am <u>hungry</u><b>”</b>', 'Before the first, after the last'], ['“I am hungry,” <u>said the bear.</u>', 'Nobody says these words.'], ['“I am hungry<b>,</b>” said the bear.', 'The comma sits inside.'], ['“Are you hungry<b>?</b>” asked the bear.', 'The question mark sits inside.']],
  together: [
    [['I am hungry', 'said the bear.'], ['We are lost', 'said the pirate.'], ['My hat is gone', 'said the king.'], ['It is snowing', 'said the camel.']].map(([w, a]) => enSaid('', w, a, enQuote(w, ','))),
    [['Where is my hat', 'asked Tom.'], ['Is it lunch time', 'asked the goat.'], ['Who are you', 'asked the owl.'], ['Can fish sing', 'asked Ruby.']].map(([w, a]) => enSaid('', w, a, enQuote(w, '?'))),
    [['Emma said,', 'I can see a whale'], ['Max said,', 'The soup is moving'], ['The robot said,', 'I need a nap'], ['Grandma said,', 'We are going up']].map(([b, w]) => enSaid(b, w, '', enQuote(w, '.'))),
  ],
  alone: [
    [['I love jelly', 'said the giant.'], ['The bus is late', 'said Grace.'], ['You are too loud', 'said the mouse.'], ['We won the race', 'said the snail.']].map(([w, a]) => [enPick('alone', `___ ${a}`, enQuote(w, ','), 'The words that are said are inside, and so is the comma.')]),
    [['Is the lion asleep', 'asked Jack.'], ['Where are we going', 'asked the hen.'], ['Do frogs have teeth', 'asked Ben.'], ['Who ate my pie', 'asked the baker.']].map(([w, a]) => [enPick('next', `___ ${a}`, enQuote(w, '?'), 'The words ask something, so ? is inside.')]),
    [['Sam said,', 'My boots are full of fish'], ['Ruby said,', 'The moon looks like cheese'], ['Dad said,', 'The dog can drive'], ['Mum said,', 'There is a cow in the bath']].map(([b, w]) => [enPick('end', '___', `${b} “${w}.” | “${b} ${w}.”/all | ${b} “${w}”./outside`, `“${b.slice(0, -1)}” tells us who is talking. It stays outside.`)]),
  ],
  tell: 'Tell a grown-up what goes inside speech marks.', tellSoon: 'Say something, and show a grown-up where the marks go.',
  parent: enParent('说出口的话，前后加引号；「谁说的」留在外面；逗号、问号和句号在引号里面。', '「“I am hungry,” said the bear. 哪几个词是熊说的？」', '只有 I am hungry 是熊说的，后面是告诉我们谁在说。'),
});

// ---------- Words that sound the same ----------
const enThere = (text, which) => {
  const all = [['their', 'who owns it', 'own'], ['there', 'a place', 'place'], ['they’re', 'they are', 'they-are']], own = all.find(x => x[0] === which), rest = all.filter(x => x !== own), list = (i) => [own[i], ...rest.map(x => `${x[i]}/${x[2]}`)].join(' | ');
  return [enPick('meaning', 'It means: ___', list(1), '', text), enPick('which', text, list(0), '')];
};
const enYour = (text, which) => {
  const [right, wrong] = which === 'your' ? [['your', 'who owns it'], ['you’re/you-are', 'you are/you-are']] : [['you’re', 'you are'], ['your/yours', 'who owns it/yours']];
  return [enPick('test', 'It means: ___', `${right[1]} | ${wrong[1]}`, '', text), enPick('your', text, `${right[0]} | ${wrong[0]}`, '')];
};
const EN_SOUND = englishLesson({
  id: 'en-sound', name: 'Same sound, other word', zh: '读音一样的词', minutes: 7,
  helps: ['mt_37QCuGOxFe'],
  picture: enPicture('#e6dcf0', '#1d2f3f', enText(80, 38, 23, 'their') + enText(80, 66, 23, 'there') + enText(80, 94, 23, 'they’re')),
  lines: {
    'watch-0': 'These words sound the same. But they are not the same word.', 'watch-1': 'This one shows who owns something. It is their dog.', 'watch-2': 'This one is about a place. The word here is hiding inside it.',
    'watch-3': 'This one is short for they are. The apostrophe tells us that a letter is gone.', 'watch-4': 'Here is a trick. Read the sentence with they are. Does it make sense?', 'watch-5': 'If it does, we need the short word. If not, think. Is it an owner, or a place? Now we will do some together.',
    'step-meaning': 'What does the missing word mean here?', 'help-meaning': 'Try they are in the gap. If that sounds silly, look for a thing that somebody owns.', 'told-meaning': 'This is what the word has to mean.',
    'step-which': 'So which word goes in the gap?', 'help-which': 'The word for a place has here in it. The short word has an apostrophe.', 'told-which': 'Here is the word that fits.',
    'err-own': 'That one is for an owner. Does somebody own something here?', 'err-place': 'That one is for a place. Is this about where something is?', 'err-they-are': 'Read it with they are in the gap. Does it make sense?',
    'step-test': 'Here are two more words that sound the same. *What does the missing word mean?', 'help-test': 'Try you are in the gap. Does it make sense?', 'told-test': 'This is what it has to mean.',
    'step-your': 'So which one goes in the gap?', 'help-your': 'Only the short word has an apostrophe. It means you are.', 'told-your': 'Here is the one that fits.', 'err-you-are': 'Read it with you are in the gap. That sounds silly.', 'err-yours': 'Nobody owns anything here. Try it with you are.',
    'step-alone': 'Now try one by yourself. Think about the meaning first.', 'help-alone': 'Is it an owner, a place, or they are? Try all three.', 'told-alone': 'Here is the word that fits the meaning.',
    'step-next': 'Here is another one. These three sound the same too.', 'help-next': '*One is a number. *One means also, or more than we want. *One is for all the rest.', 'told-next': 'Here is the one that fits.', 'err-number': 'That one is a number. Are we counting here?', 'err-too': 'That one means also, or more than we want.', 'err-to': 'That one goes with a place or a doing word. We need the one that means more than we want.',
    'step-last': 'Here is the last one. Try the long words in the gap.', 'help-last': 'Read it with it is. If that sounds silly, there is no apostrophe.', 'told-last': 'Here is the right one.', 'err-it-is': 'That is short for it is. *Read it like that. *Does it make sense?', 'err-its': 'That one shows an owner. Try it with it is.', 'err-never': 'We never put the apostrophe there in this word.',
    right: 'Yes, that is right.', end: 'All done for today. Tell a grown-up the trick with they are.', 'end-soon': 'Good try today. Tell a grown-up which word has here inside it.',
  },
  watch: [['their · there · they’re', 'Same sound'], ['It is <b>their</b> dog.', 'Who owns it'], ['The dog is over t<b>here</b>.', 'A place'], ['<b>They’re</b> asleep.', 'They are asleep.'], ['<s>they are</s> dog', 'Try it: silly!'], ['they are? owner? place?', 'Three things to ask']],
  together: [
    [enThere('The twins lost ___ hats.', 'their'), enThere('The pirates ate ___ map.', 'their'), enThere('My cousins painted ___ goat.', 'their'), enThere('The clowns forgot ___ noses.', 'their')],
    [enThere('Look at the ducks. ___ wearing boots.', 'they’re').map(s => ({ ...s, choices: s.choices.map(c => c.replace(/^(their|there|they’re)/, w => w[0].toUpperCase() + w.slice(1))) })), enThere('I like the clowns because ___ funny.', 'they’re'), enThere('The cows are here, and ___ hungry.', 'they’re'), enThere('Do not wake the bats when ___ asleep.', 'they’re')],
    [enYour('Is this ___ snake?', 'your'), enYour('I think ___ very brave.', 'you’re'), enYour('There is jam on ___ nose.', 'your'), enYour('Tell me when ___ ready.', 'you’re')],
  ],
  alone: [
    [['Put the pie over ___, please.', 'there | their/own | they’re/they-are', 'It is about a place.'], ['We went ___ by camel.', 'there | their/own | they’re/they-are', 'It is about a place.'], ['The boys fed ___ snail.', 'their | there/place | they’re/they-are', 'The snail belongs to the boys.'], ['The girls sold ___ old boat.', 'their | there/place | they’re/they-are', 'The boat belongs to the girls.']].map(([t, c, w]) => [enPick('alone', t, c, w)]),
    [['This soup is ___ hot.', 'too | to/to | two/number', 'It is hotter than we want.'], ['The hat is ___ big for the baby.', 'too | to/to | two/number', 'It is bigger than we want.'], ['We ran ___ the beach.', 'to | too/too | two/number', 'It tells us where we ran.'], ['The snail went ___ school.', 'to | too/too | two/number', 'It tells us where the snail went.']].map(([t, c, w]) => [enPick('next', t, c, w)]),
    [['The dog chased ___ tail.', 'its | it’s/it-is | its’/never', 'The tail belongs to the dog.'], ['The bird built ___ nest.', 'its | it’s/it-is | its’/never', 'The nest belongs to the bird.'], ['I think ___ raining frogs.', 'it’s | its/its | its’/never', 'It means “it is”.'], ['Hurry, because ___ very late.', 'it’s | its/its | its’/never', 'It means “it is”.']].map(([t, c, w]) => [enPick('last', t, c, w)]),
  ],
  tell: 'Tell a grown-up the trick with “they are”.', tellSoon: 'Tell a grown-up which word has “here” inside it.',
  parent: enParent('their 是「他们的」，there 是地方，they’re 是 they are 的缩写。不确定时，把 they are 放进去读一读。', '「The twins lost their hats. 为什么不是 they’re？」', '放进 they are 读不通，帽子是双胞胎的，所以用 their。'),
});

// ---------- Kinds of words ----------
// The small word, what it is like, who or what, what it does
const enKinds = text => {
  const names = ['small', 'like', 'name', 'doing'], words = text.split(' '), put = want => words.map((w, i) => names[i] === want ? `${w}*` : `${w}/${names[i]}`).join(' ');
  return [enTap('name', put('name')), enTap('doing', put('doing')), enTap('like', put('like'))];
};
const EN_JOBS = { name: 'a naming word', doing: 'a doing word', like: 'a describing word' };
const enJob = (say, sentence, job, why = '') => [enPick(say, 'It is ___.', [EN_JOBS[job], ...Object.keys(EN_JOBS).filter(j => j !== job).map(j => `${EN_JOBS[j]}/${j}`)].join(' | '), why, sentence)];
const EN_WORDS = englishLesson({
  id: 'en-words', name: 'What job has this word?', zh: '名词、动词、形容词怎么认', minutes: 7,
  helps: ['mt_yBJyCfhtem', 'mt_qzwQAOfurw'],
  picture: enPicture('#d6ebf5', '#1d2f3f', enText(80, 48, 24, 'a <tspan fill="#b4501a">tiny</tspan> frog') + enText(80, 84, 24, 'it <tspan fill="#2c6b3f">jumps</tspan>')),
  lines: {
    'watch-0': 'Every word has a job. Let us look at three jobs.', 'watch-1': 'Camel is a naming word. It names a person, an animal, a place or a thing. We call it a noun.', 'watch-2': 'Sneezed is a doing word. It tells us what the camel did. We call it a verb.',
    'watch-3': 'Grumpy is a describing word. It tells us what the camel is like. We call it an adjective.', 'watch-4': 'Take care. Some words can do two jobs. Here, paint is a thing. It is a naming word.', 'watch-5': 'And here, paint is what we do. So look at the whole sentence. Now we will do some together.',
    'step-name': '*Tap the naming word. Who or what is it about?', 'help-name': 'Which one could you draw, all by itself?', 'told-name': 'This is the naming word, the noun.',
    'step-doing': '*Now tap the doing word. What happened?', 'help-doing': 'Which word can you act out?', 'told-doing': 'This is the doing word, the verb.',
    'step-like': '*Now tap the describing word. What is it like?', 'help-like': 'Which word tells us more about the one in the sentence?', 'told-like': 'This is the describing word, the adjective.',
    'err-small': 'That is only a little helping word. It has none of the three jobs.', 'err-name': 'That is a name for somebody or something. We need a different job.', 'err-doing': 'That tells us what somebody does. We need a different job.', 'err-like': 'That tells us what somebody or something is like. We need a different job.',
    'step-job': 'Look at the word that stands out. *Which job does it have in this sentence?', 'help-job': 'Can you put the in front of it here? Or does somebody do it?', 'told-job': 'This is its job in this sentence.',
    'step-alone': 'Now try one by yourself. Which job has the word that stands out?', 'help-alone': 'Can you draw it, do it, or does it tell what something is like?', 'told-alone': 'This is the job of the word that stands out.',
    'step-next': 'Here is another one. Read the whole sentence.', 'help-next': 'Ask three things. *Who or what? *What do they do? *What is it like?', 'told-next': 'This is the job that it has here.',
    'step-last': 'Here is the last one. This word can do two jobs. *Which one is it here?', 'help-last': 'Look at the words next to it. Does somebody do it, or is it a thing?', 'told-last': 'In this sentence, this is its job.',
    right: 'Yes, that is right.', end: 'All done for today. Tell a grown-up a naming word, a doing word and a describing word.', 'end-soon': 'Good try today. Tell a grown-up one doing word, and act it out.',
  },
  watch: [['The grumpy camel sneezed.', 'Every word has a job.'], ['The grumpy <b>camel</b> sneezed.', 'Naming word: noun'], ['The grumpy camel <b>sneezed</b>.', 'Doing word: verb'], ['The <b>grumpy</b> camel sneezed.', 'Describing word: adjective'], ['The <b>paint</b> is wet.', 'A thing: naming word'], ['We <b>paint</b> the shed.', 'What we do: doing word']],
  together: [
    [enKinds('The tiny spider danced'), enKinds('The sleepy giant yawned'), enKinds('The muddy pig rolled'), enKinds('The noisy parrot shouted')],
    [enKinds('A brave mouse climbs'), enKinds('A silly clown trips'), enKinds('A hungry goat chews'), enKinds('A tall robot sings')],
    [enJob('job', 'We <b>water</b> the beans.', 'doing'), enJob('job', 'The <b>water</b> is cold.', 'name'), enJob('job', 'They <b>brush</b> the horse.', 'doing'), enJob('job', 'The <b>brush</b> is under the bed.', 'name')],
  ],
  alone: [
    [enJob('alone', 'The <b>slimy</b> frog sat on my foot.', 'like', '“Slimy” tells us what the frog is like.'), enJob('alone', 'We saw a <b>huge</b> pumpkin.', 'like', '“Huge” tells us what the pumpkin is like.'), enJob('alone', 'The <b>angry</b> goose ran after us.', 'like', '“Angry” tells us what the goose is like.'), enJob('alone', 'Max has a <b>purple</b> tongue.', 'like', '“Purple” tells us what the tongue is like.')],
    [enJob('next', 'The kitten <b>chased</b> a leaf.', 'doing', '“Chased” tells us what the kitten did.'), enJob('next', 'Grandpa <b>juggled</b> six eggs.', 'doing', '“Juggled” tells us what Grandpa did.'), enJob('next', 'A <b>wombat</b> slept in our tent.', 'name', '“Wombat” names an animal.'), enJob('next', 'The old <b>bridge</b> wobbled.', 'name', '“Bridge” names a thing.')],
    [enJob('last', 'The ducks <b>swim</b> to us.', 'doing', 'Here “swim” is what the ducks do.'), enJob('last', 'We had a <b>swim</b> before lunch.', 'name', 'Here “swim” is a thing that we had.'), enJob('last', 'I <b>dream</b> about jelly.', 'doing', 'Here “dream” is what I do.'), enJob('last', 'My <b>dream</b> was about a whale.', 'name', 'Here “dream” is a thing that I had.')],
  ],
  tell: 'Tell a grown-up a naming word, a doing word and a describing word.', tellSoon: 'Tell a grown-up one doing word, and act it out.',
  parent: enParent('名词是名字（camel），动词是做什么（sneezed），形容词是什么样（grumpy）。同一个词在不同句子里可以不一样：The paint is wet. / We paint the shed.', '「We paint the shed. 这里 paint 是哪一种词？为什么？」', '这里 paint 是我们在做的事，所以是动词。'),
});

// ---------- Words that join ----------
// 'text | right | wrong | wrong': the wrong words are joining words, and each one has the line of its own name
const enGap = (say, t, why = '') => { const [text, right, ...wrong] = t.split(' | '); return [enPick(say, text, [right, ...wrong.map(w => `${w}/${w}`)].join(' | '), why)]; };
const enJoiner = (sentence, word, wrong) => [enTap('join', sentence, ['idea', 'idea']), enPick('does', `“${word}” tells us ___.`, wrong, '')];
const EN_JOIN = englishLesson({
  id: 'en-join', name: 'Words that join', zh: '连词：and、but、because、so', minutes: 7,
  helps: ['mt_YXVQaufkKO', 'mt_wq-1OJ_8s5', 'mt_B8JOz79O6t'],
  picture: enPicture('#fbe3c0', '#1d2f3f', enText(80, 48, 22, 'I fell, <tspan fill="#b4501a">so</tspan>') + enText(80, 84, 22, 'I got muddy.')),
  lines: {
    'watch-0': 'Here are two ideas. A small word can join them. We have four small words for that.', 'watch-1': 'And brings one more thing. I packed a hat and a torch.', 'watch-2': 'But brings a surprise. A tiny dog with a very loud bark. We did not expect that.',
    'watch-3': 'Because tells us why. Why was I muddy? Because I fell in a puddle.', 'watch-4': 'So tells us what happened because of that. I fell in a puddle. So I was muddy.', 'watch-5': 'Look, the same two ideas. After because comes the reason. After so comes what happened next. Now we will do some together.',
    'step-join': '*Which word joins the two ideas? Tap it.', 'help-join': 'Find the end of the first idea. The joining word comes just after it.', 'told-join': 'This word joins the two ideas.', 'err-idea': 'That word is inside one of the ideas. Look for the small word between them.',
    'step-does': 'So what does this word tell us?', 'help-does': 'Read the part after the joining word. Is it a reason, a result, a surprise, or one more thing?', 'told-does': 'This is the job of that word.',
    'err-job-why': 'The word for a reason is because.', 'err-job-next': 'The word for what happened next is so.', 'err-job-more': 'The word for one more thing is and.', 'err-job-surprise': 'The word for a surprise is but.',
    'step-more': 'Which word joins these two parts?', 'help-more': 'Is the second part just one more thing, or is it a surprise?', 'told-more': 'Here is the word that fits.',
    'step-why': 'Look at the two parts. Which one came first? *Now choose the word.', 'help-why': 'Ask why it happened. If the answer comes after the gap, we need because.', 'told-why': 'Now the two parts go together.',
    'err-but': 'The word but tells us that the second part is not what we expect. Here the two parts go well together.', 'err-because': 'The word because brings the reason. The part after the gap is not the reason.', 'err-so': 'The word so tells what happened because of the first part. That does not fit here.',
    'step-alone': 'Now try one by yourself. Is it one more thing, or a surprise?', 'help-alone': 'Read the second part. Did you expect it?', 'told-alone': 'This is the word that joins them.',
    'step-next': 'Here is another one. Read both parts first.', 'help-next': 'Which part tells why? Is it before the gap or after it?', 'told-next': 'The reason comes after the gap, so we need because.',
    'step-last': 'Here is the last one. What is the second part doing?', 'help-last': 'One thing made the other thing happen. Which one happened first?', 'told-last': 'The second part is what happened next, so we need so.',
    right: 'Yes, that is right.', end: 'All done for today. Tell a grown-up why you are hungry, with the word because.', 'end-soon': 'Good try today. Tell a grown-up two things that you like, with the word and.',
  },
  watch: [['I fell in a puddle. I was muddy.', 'Two ideas'], ['I packed a hat <b>and</b> a torch.', 'And: one more thing'], ['The dog is tiny, <b>but</b> it barks loudly.', 'But: a surprise'], ['I was muddy <b>because</b> I fell in a puddle.', 'Because: why'], ['I fell in a puddle, <b>so</b> I was muddy.', 'So: what happened because of it'], ['… <b>because</b> I fell.<br>… <b>so</b> I was muddy.', 'The reason, or what happened?']],
  together: [
    [enJoiner('We ran home because* it rained', 'because', 'why | what happened next/job-next | one more thing/job-more | a surprise/job-surprise'), enJoiner('It got dark so* we lit a candle', 'so', 'what happened next | why/job-why | one more thing/job-more | a surprise/job-surprise'), enJoiner('The snail is slow but* it won the race', 'but', 'a surprise | why/job-why | what happened next/job-next | one more thing/job-more'), enJoiner('Grandpa has a drum and* Nan has a flute', 'and', 'one more thing | why/job-why | what happened next/job-next | a surprise/job-surprise')],
    ['We bought milk ___ bread. | and | but | because | so', 'The robot is huge, ___ it is scared of mice. | but | because | so', 'The soup smells awful, ___ it tastes great. | but | because | so', 'Emma has a red bike ___ a red helmet. | and | because | so'].map(t => enGap('more', t)),
    ['The ice melted ___ the sun came out. | because | so | but', 'The sun came out, ___ the ice melted. | so | because | but', 'The floor was wet ___ the sink leaked. | because | so | but', 'The sink leaked, ___ the floor was wet. | so | because | but'].map(t => enGap('why', t)),
  ],
  alone: [
    [['Ben is only four, ___ he can swim a long way. | but | because | so', 'A four-year-old who swims far is a surprise.'], ['We saw a koala ___ two emus. | and | but | because | so', 'The emus are one more thing that we saw.'], ['Grace fell off her bike, ___ she did not cry. | but | because | so', 'No tears after a fall: that is a surprise.'], ['Dad cooked rice ___ peas. | and | but | because | so', 'The peas are one more thing that Dad cooked.']].map(([t, why]) => enGap('alone', t, why)),
    [['We whispered ___ the baby had just gone to sleep. | because | so | but', 'The sleeping baby is the reason.'], ['Max limped ___ he had a stone in his boot. | because | so | but', 'The stone is the reason.'], ['The bus was late ___ a cow sat on the road. | because | so | but', 'The cow is the reason.'], ['Ruby put on gloves ___ her hands were cold. | because | so | but', 'The cold hands are the reason.']].map(([t, why]) => enGap('next', t, why)),
    [['A cow sat on the road, ___ the bus was late. | so | because | but', 'The cow came first. Then the bus was late.'], ['I forgot my lunch, ___ I had nothing to eat. | so | because | but', 'The lunch was at home. That is why I had nothing.'], ['The tent had a hole, ___ we got wet. | so | because | but', 'The hole was there first. Then we got wet.'], ['My pencil broke, ___ I could not draw. | so | because | but', 'The pencil broke first. Then I could not draw.']].map(([t, why]) => enGap('last', t, why)),
  ],
  tell: 'Tell a grown-up why you are hungry, with the word “because”.', tellSoon: 'Tell a grown-up two things that you like, with the word “and”.',
  parent: enParent('and 是再加一件，but 是没想到，because 后面说原因，so 后面说结果。', '「The ice melted ___ the sun came out. 填 because 还是 so？为什么？」', '太阳出来是原因，原因在后面，所以用 because。'),
});

// ---------- He or him, they or them ----------
const enStands = (sentence, above, text, choices) => [enTap('who', sentence), enPick('again', text, choices, '', above)];
const EN_THEY = englishLesson({
  id: 'en-they', name: 'He or him? They or them?', zh: '代词：he 和 him，they 和 them', minutes: 7,
  helps: ['mt_sZXPK1FnRB', 'mt_9yFAtUkoYr'],
  picture: enPicture('#e4dcf2', '#1d2f3f', enText(80, 48, 24, '<tspan fill="#b4501a">He</tspan> feeds it.') + enText(80, 84, 24, 'It bites <tspan fill="#2c6b3f">him</tspan>.')),
  lines: {
    'watch-0': 'The king has a goat. The king feeds the goat. We say the king again and again.', 'watch-1': 'So we use a small word. He feeds the goat. The king does it, so we say he.', 'watch-2': 'Now the goat does something. The goat bites him. It happens to the king, so we say him.',
    'watch-3': 'They come in pairs. He and him. She and her. They and them. We and us. I and me.', 'watch-4': 'After small words like to, for and with, we use the second kind. The goat plays with them.', 'watch-5': 'Two people? Take the other name away. I ran. So we say, Tom and I ran. Now we will do some together.',
    'step-who': '*Find the small word he, she or they. Who is that? *Tap the name of the person or the people.', 'help-who': 'Go back to the start of the sentence. Who is it about?', 'told-who': 'This is who the small word stands for.', 'err-thing': 'That is a thing. For one thing we say it.', 'err-not-who': 'That word does not name anybody. Look for a person or an animal.',
    'step-again': 'And here is what happened next. *Which word goes in the gap?', 'help-again': 'Does somebody do it here, or does it happen to them?', 'told-again': 'This is the word for the one who does it.',
    'step-pair': 'Which word fits here?', 'help-pair': '*Find the doing word. Who does it? And who does it happen to?', 'told-pair': 'Now we know who does it, and who it happens to.',
    'step-two': 'Here are two people. *Which word goes with the name?', 'help-two': 'Cover the name and the word and. Now read it aloud.', 'told-two': 'Take the name away, and it still sounds right.',
    'err-after': 'That word is for somebody it happens to. Here we need the one who does it.', 'err-doer': 'That word is for the one who does it. Here somebody else does it.', 'err-count': 'Count again. Is it one, or more than one?', 'err-owns': 'That word needs a thing after it, like my hat, or their hat.',
    'step-alone': 'Now try one by yourself. Who does it here?', 'help-alone': 'The gap comes before the doing word. So which kind do we need?', 'told-alone': 'This is the word for the one who does it.',
    'step-next': 'Here is another one. Look at the word just before the gap.', 'help-next': 'Somebody else does it here. So we need the second word of the pair.', 'told-next': 'This is the second word of the pair.',
    'step-last': 'Here is the last one. There are two people again.', 'help-last': 'Take the name away, and read what is left.', 'told-last': 'It is the same word as when I am alone.',
    right: 'Yes, that is right.', end: 'All done for today. Tell a grown-up what you and a friend did. Start with the name of your friend.', 'end-soon': 'Good try today. Tell a grown-up one thing that they gave to you.',
  },
  watch: [['The king has a goat.<br>The king feeds the goat.', 'The king, the king …'], ['<b>He</b> feeds the goat.', 'The king does it: he'], ['The goat bites <b>him</b>.', 'It happens to the king: him'], ['he – him, she – her,<br>they – them, we – us, I – me', 'They come in pairs.'], ['The goat plays <b>with them</b>.', 'After to, for, with: them'], ['<b>I</b> ran. Tom and <b>I</b> ran.', 'Take the name away.']],
  together: [
    [enStands('The/not-who king* dropped/not-who his/not-who crown/thing because/not-who he/not-who tripped/not-who', 'The king dropped his crown because he tripped.', 'Then ___ laughed.', 'he | him/after | they/count | his/owns'), enStands('The/not-who twins* shook/not-who the/not-who tree/thing until/not-who they/not-who got/not-who a/not-who plum/thing', 'The twins shook the tree until they got a plum.', 'Then ___ ate it.', 'they | them/after | he/count | their/owns'), enStands('The/not-who queen* lost/not-who a/not-who shoe/thing when/not-who she/not-who ran/not-who', 'The queen lost a shoe when she ran.', 'Then ___ hopped home.', 'she | her/after | they/count'), enStands('My/not-who brothers* hid/not-who in/not-who a/not-who box/thing and/not-who they/not-who giggled/not-who', 'My brothers hid in a box and they giggled.', 'Then ___ jumped out.', 'they | them/after | he/count | their/owns')],
    [['The king has a camel.', 'The camel kissed ___.', 'him | he/doer | them/count | his/owns'], ['The twins have a parrot.', 'The parrot copies ___.', 'them | they/doer | him/count | their/owns'], ['The queen has a robot.', '___ taught it to dance.', 'She | Her/after | They/count'], ['My uncles have a boat.', '___ painted it pink.', 'They | Them/after | He/count | Their/owns']].map(([above, t, c]) => [enPick('pair', t, c, '', above)]),
    [enPick('two', 'Ben and ___ made a kite.', 'I | me/after | my/owns', ''), enPick('two', 'Emma and ___ found a crab.', 'I | me/after | my/owns', ''), enPick('two', 'Mum made pancakes for Sam and ___.', 'me | I/doer | my/owns', ''), enPick('two', 'A wasp flew after Ruby and ___.', 'me | I/doer | my/owns', '')].map(s => [s]),
  ],
  alone: [
    [['The clowns are late.', '___ lost the map.', 'They | Them/after | He/count | Their/owns', 'The clowns lost it, so we say “They”.'], ['My brother is wet.', '___ fell in the pond.', 'He | Him/after | They/count | His/owns', 'My brother fell, so we say “He”.'], ['Our aunt is brave.', '___ held the snake.', 'She | Her/after | They/count', 'Our aunt held it, so we say “She”.'], ['The ducks are hungry.', '___ want our toast.', 'They | Them/after | It/count | Their/owns', 'The ducks want it, so we say “They”.']].map(([above, t, c, why]) => [enPick('alone', t, c, why, above)]),
    [['The pirates are sad.', 'We sang to ___.', 'them | they/doer | him/count | their/owns', 'We sang. The pirates listened, so we say “them”.'], ['My uncle is stuck.', 'Can you help ___?', 'him | he/doer | them/count | his/owns', 'You help. My uncle gets the help, so we say “him”.'], ['The puppies are muddy.', 'Dad washed ___.', 'them | they/doer | it/count | their/owns', 'Dad did the washing. The puppies got the bath, so we say “them”.'], ['The king is lost.', 'I waved to ___.', 'him | he/doer | them/count | his/owns', 'I waved. The king saw it, so we say “him”.']].map(([above, t, c, why]) => [enPick('next', t, c, why, above)]),
    [['Grace and ___ built a fort.', 'I | me/after | my/owns', 'I built a fort. So: Grace and I.'], ['Dad took Max and ___ to the beach.', 'me | I/doer | my/owns', 'Dad took me. So: Max and me.'], ['Jack and ___ fed the hens.', 'I | me/after | my/owns', 'I fed the hens. So: Jack and I.'], ['Nan waved to Tom and ___.', 'me | I/doer | my/owns', 'Nan waved to me. So: Tom and me.']].map(([t, c, why]) => [enPick('last', t, c, why)]),
  ],
  tell: 'Tell a grown-up what you and a friend did. Start with the name of your friend.', tellSoon: 'Tell a grown-up one thing that they gave to you.',
  parent: enParent('谁做的，用 he、she、they、I；事情落在谁身上，或者在 to、for、with 后面，用 him、her、them、me。两个人的时候，把另一个名字拿掉再读一遍。', '「Mum made pancakes for Sam and ___. 填 I 还是 me？怎么想的？」', '把 Sam and 拿掉：for me，所以是 Sam and me。'),
});

// ---------- More than one ----------
const enCount = (sentence, one, text, choices) => [enTap('count', sentence, ['not-count', 'not-count']), enPick('beat', text, choices, '', one)];
const EN_MANY = englishLesson({
  id: 'en-many', name: 'More than one', zh: '复数：s、es、ies 和不规则的', minutes: 7,
  helps: ['mt_nFBLNoChD0'],
  picture: enPicture('#d9efd0', '#1d2f3f', enText(80, 48, 24, 'fox → fox<tspan fill="#b4501a">es</tspan>') + enText(80, 84, 24, 'foot → <tspan fill="#b4501a">feet</tspan>')),
  lines: {
    'watch-0': 'One frog, two frogs. For more than one, we mostly just add s.', 'watch-1': 'One fox, two foxes. Say it aloud. You hear one more beat, so we add e s.', 'watch-2': 'One puppy, two puppies. The letter before y is a consonant. So y changes to i, and we add e s.',
    'watch-3': 'One monkey, two monkeys. The letter before y is a vowel. So y stays, and we just add s.', 'watch-4': 'Some words do not follow the rule. One foot, two feet. We have to remember them.', 'watch-5': 'And a sheep is very lazy. One sheep, two sheep. Now we will do some together.',
    'step-count': '*Which word tells you that there is more than one? Tap it.', 'help-count': 'Look for a number word.', 'told-count': 'This word tells us how many.', 'err-not-count': 'That word does not tell us how many.',
    'step-beat': 'Now write it for more than one.', 'help-beat': 'Say it for one, then for more. Can you hear one more beat at the end?', 'told-beat': 'We hear one more beat, so we add e s.',
    'err-beat': 'Say it aloud. You hear one more beat at the end, so s is not enough.', 'err-one': 'That is only one. But here we have more than one.', 'err-no-beat': 'There is no extra beat at the end. So we do not need e s.',
    'step-y': 'This word ends in y. *What happens to the y?', 'help-y': 'Look at the letter before y. Is it a, e, i, o or u?', 'told-y': 'Here is the word for more than one.',
    'err-y-goes': 'The letter before y is a consonant. So y cannot stay.', 'err-y-stays': 'The letter before y is a vowel. So y stays as it is.', 'err-half': 'You added e s. But y has to change to i first.',
    'step-odd': 'This word breaks the rule. *What do we say for more than one?', 'help-odd': 'Say each one aloud. Which one do we say for two?', 'told-odd': 'This one is special. We have to remember it.',
    'err-made-up': 'You used the rule, and that was good thinking. But this word breaks the rule.', 'err-twice': 'The word has changed already. So it does not need an s as well.',
    'step-alone': 'Now try one by yourself. Say it aloud first.', 'help-alone': 'Do you hear one more beat? Then we need e s.', 'told-alone': 'Here is the word for more than one.',
    'step-next': 'Here is another one, with y at the end.', 'help-next': 'Which letter comes just before the y? Is it a vowel?', 'told-next': 'The letter before y tells us what to do.',
    'step-last': 'Here is the last one. Take care, it breaks the rule.', 'help-last': 'Do not just add s. What do you say for two?', 'told-last': 'This is a word to remember.',
    right: 'Yes, that is right.', end: 'All done for today. Tell a grown-up two words that break the rule.', 'end-soon': 'Good try today. Count some things at home, and tell a grown-up how many.',
  },
  watch: [['one frog → two frog<b>s</b>', 'Mostly: + s'], ['one fox → two fox<b>es</b>', 'One more beat: + es'], ['one puppy → two pupp<b>ies</b>', 'Consonant and y: y → i, + es'], ['one monkey → two monkey<b>s</b>', 'Vowel and y: + s'], ['one foot → two <b>feet</b>', 'This word breaks the rule.'], ['one sheep → two <b>sheep</b>', 'This word never changes.']],
  together: [
    [enCount('Three* hungry ___ ran past', 'one fox', 'Three hungry ___ ran past.', 'foxes | foxs/beat | fox/one'), enCount('We need six* ___ for the paint', 'one brush', 'We need six ___ for the paint.', 'brushes | brushs/beat | brush/one'), enCount('Today four* ___ came late', 'one bus', 'Today four ___ came late.', 'buses | buss/beat | bus/one'), enCount('The two* ___ stirred the pot', 'one witch', 'The two ___ stirred the pot.', 'witches | witchs/beat | witch/one')],
    [['one puppy', 'Ben has five ___.', 'puppies | puppys/y-goes | puppyes/half | puppy/one'], ['one monkey', 'Two ___ stole my hat.', 'monkeys | monkies/y-stays | monkeyes/no-beat | monkey/one'], ['one story', 'Nan told us three ___.', 'stories | storys/y-goes | storyes/half | story/one'], ['one key', 'The giant has ten ___.', 'keys | kies/y-stays | keyes/no-beat | key/one']].map(([above, t, c]) => [enPick('y', t, c, '', above)]),
    [['one mouse', 'Three ___ live in my boot.', 'mice | mouses/made-up | mices/twice | mouse/one'], ['one tooth', 'The baby has two ___.', 'teeth | tooths/made-up | teeths/twice | tooth/one'], ['one child', 'Nine ___ sat on the log.', 'children | childs/made-up | childrens/twice | child/one'], ['one man', 'Two ___ carried the piano.', 'men | mans/made-up | mens/twice | man/one']].map(([above, t, c]) => [enPick('odd', t, c, '', above)]),
  ],
  alone: [
    [['one peach', 'Emma ate four ___.', 'peaches | peachs/beat | peach/one', 'We hear one more beat: peach-es.'], ['one spoon', 'We set out six ___.', 'spoons | spoones/no-beat | spoon/one', 'There is no extra beat, so s is enough.'], ['one box', 'The cat sat in both ___.', 'boxes | boxs/beat | box/one', 'We hear one more beat: box-es.'], ['one robot', 'Two ___ swept the floor.', 'robots | robotes/no-beat | robot/one', 'There is no extra beat, so s is enough.']].map(([above, t, c, why]) => [enPick('alone', t, c, why, above)]),
    [['one berry', 'I dropped all the ___.', 'berries | berrys/y-goes | berryes/half | berry/one', 'The letter before y is r, so y changes to i.'], ['one donkey', 'Two ___ pulled the cart.', 'donkeys | donkies/y-stays | donkeyes/no-beat | donkey/one', 'The letter before y is e, so y stays.'], ['one pony', 'The three ___ are brown.', 'ponies | ponys/y-goes | ponyes/half | pony/one', 'The letter before y is n, so y changes to i.'], ['one toy', 'Max hid seven ___.', 'toys | toies/y-stays | toyes/no-beat | toy/one', 'The letter before y is o, so y stays.']].map(([above, t, c, why]) => [enPick('next', t, c, why, above)]),
    [['one goose', 'Five ___ chased the postman.', 'geese | gooses/made-up | geeses/twice | goose/one', 'One goose, two geese. We have to remember it.'], ['one foot', 'A duck has two big ___.', 'feet | foots/made-up | feets/twice | foot/one', 'One foot, two feet. We have to remember it.'], ['one woman', 'Three ___ rowed the boat.', 'women | womans/made-up | womens/twice | woman/one', 'One woman, two women. We have to remember it.'], ['one child', 'Six ___ hid in the tent.', 'children | childs/made-up | childrens/twice | child/one', 'One child, two children. We have to remember it.']].map(([above, t, c, why]) => [enPick('last', t, c, why, above)]),
  ],
  tell: 'Tell a grown-up two words that break the rule.', tellSoon: 'Count some things at home, and tell a grown-up how many.',
  parent: enParent('多数加 s；读起来多一拍的加 es（foxes）；辅音加 y 结尾的，y 变 i 再加 es（puppies）；元音加 y 的只加 s（monkeys）；feet、mice、children 要单独记。', '「为什么是 puppies，可是 monkeys 不变 y？」', 'puppy 的 y 前面是 p，是辅音，所以变；monkey 的 y 前面是 e，是元音，所以不变。'),
});

// ---------- Bigger, biggest ----------
const enCompare = (sentence, text, choices) => [enTap('clue', sentence, ['not-clue', 'not-clue']), enPick('how-many', text, choices, '')];
const EN_BIGGER = englishLesson({
  id: 'en-bigger', name: 'Bigger and biggest', zh: '比较：bigger、biggest、more', minutes: 7,
  helps: ['mt_own_comparing'],
  picture: enPicture('#ffe9c9', '#1d2f3f', enText(48, 74, 22, 'bigg<tspan fill="#b4501a">er</tspan>') + enText(108, 48, 26, 'bigg<tspan fill="#b4501a">est</tspan>')),
  lines: {
    'watch-0': 'Here are two animals. The horse is bigger than the dog. For two, the word ends in e r.', 'watch-1': 'Now there are three. The whale is the biggest of all. For three or more, it ends in e s t.', 'watch-2': 'Look at the spelling. Big gets one more g. Bigger.',
    'watch-3': 'And in funny, y changes to i. Funnier, funniest.', 'watch-4': 'Careful does not get a new ending. We put more in front, or most. Words that end in f u l do that, and very long words.', 'watch-5': 'A few words break the rule. Good, better, best. Bad, worse, worst. Now we will do some together.',
    'step-clue': '*Do we compare two, or all of them? *Tap the word that tells you.', 'help-clue': 'Look for than, or for all.', 'told-clue': 'Than is for two. All is for three or more.', 'err-not-clue': 'That word does not tell us how many we compare.',
    'step-how-many': 'So which word goes in the gap?', 'help-how-many': 'For two, it ends in e r. For all of them, it ends in e s t.', 'told-how-many': 'This word fits the number of things.',
    'err-for-all': 'That word is for three or more. Here we only compare two.', 'err-for-two': 'That word is for two. Here it wins against all the others.', 'err-double': 'That says it two times. One way is enough.', 'err-plain': 'That word does not compare. It only tells what one thing is like.',
    'step-spell': 'Take care with the spelling. *Which one is right?', 'help-spell': 'Look at the last letters before the ending. Does something double, or does y change?', 'told-spell': 'This is how we write it.',
    'err-one-letter': 'Look at the small word, like hot or big. It has a short vowel and one last letter, so that letter doubles.', 'err-y-change': 'Look at the word before it gets longer. It ends in a consonant and y. *So y changes to i.',
    'step-long': 'This word does not take a new ending. *How do we compare with it?', 'help-long': 'Which small word can we put in front of it?', 'told-long': 'With this word, we use more or most.', 'err-too-long': 'This word does not get a new ending. Put a small word in front.',
    'step-alone': 'Now try one by yourself. Is it two, or all of them?', 'help-alone': '*Look for than. *Look for all. Which one is there?', 'told-alone': 'This is the word that fits.',
    'step-next': 'Here is another one. *Clap the word. *How many beats has it got?', 'help-next': 'With three beats or more, we use more or most. The word stays the same.', 'told-next': 'The long word stays the same.',
    'step-last': 'Here is the last one. This word breaks the rule.', 'help-last': '*Good, better, best. *Bad, worse, worst. Which one fits?', 'told-last': 'This is a word to remember.', 'err-made-up': 'You used the rule, and that was good thinking. But good and bad break the rule.',
    right: 'Yes, that is right.', end: 'All done for today. Tell a grown-up who is taller, and who is the tallest at home.', 'end-soon': 'Good try today. Find two spoons, and tell a grown-up which one is bigger.',
  },
  watch: [['The horse is bigg<b>er</b> than the dog.', 'Two: + er'], ['The whale is the bigg<b>est</b> of all.', 'Three or more: + est'], ['big → bi<b>gg</b>er, bi<b>gg</b>est', 'Double the last letter'], ['funny → funn<b>i</b>er, funn<b>i</b>est', 'y → i'], ['<b>more</b> careful, <b>most</b> careful', 'No new ending: more, most'], ['good → <b>better</b> → <b>best</b><br>bad → <b>worse</b> → <b>worst</b>', 'These words break the rule.']],
  together: [
    [enCompare('My snail is ___ than* your snail', 'My snail is ___ than your snail.', 'faster | fastest/for-all | more faster/double | fast/plain'), enCompare('Grandpa has the ___ socks of all*', 'Grandpa has the ___ socks of all.', 'longest | longer/for-two | most longest/double | long/plain'), enCompare('This rock is ___ than* my head', 'This rock is ___ than my head.', 'harder | hardest/for-all | more harder/double | hard/plain'), enCompare('She told the ___ joke of all*', 'She told the ___ joke of all.', 'shortest | shorter/for-two | most shortest/double | short/plain')],
    ['Today is ___ than Monday. | hotter | hoter/one-letter | hottest/for-all | more hotter/double', 'Sam is ___ than the pig. | muddier | muddyer/y-change | muddiest/for-all | more muddier/double', 'That is the ___ pumpkin of all. | biggest | bigest/one-letter | bigger/for-two | most biggest/double', 'This is the ___ song of all. | silliest | sillyest/y-change | sillier/for-two | most silliest/double'].map(t => [enPick('spell', t.split(' | ')[0], t.slice(t.indexOf(' | ') + 3), '')]),
    ['A spider is ___ than a robot. | more careful | carefuller/too-long | most careful/for-all | careful/plain', 'This is the ___ book of all. | most exciting | excitingest/too-long | more exciting/for-two | exciting/plain', 'Your hat is ___ than mine. | more colourful | colourfuller/too-long | most colourful/for-all | colourful/plain', 'It was the ___ cake of all. | most delicious | deliciousest/too-long | more delicious/for-two | delicious/plain'].map(t => [enPick('long', t.split(' | ')[0], t.slice(t.indexOf(' | ') + 3), '')]),
  ],
  alone: [
    [['Ruby is ___ than her sister.', 'taller | tallest/for-all | more taller/double | tall/plain', '“Than” tells us that we compare two.'], ['It was the ___ night of all.', 'coldest | colder/for-two | most coldest/double | cold/plain', '“Of all” tells us that it wins against the others.'], ['My bag is ___ than a brick.', 'heavier | heaviest/for-all | more heavier/double | heavyer/y-change', '“Than” tells us that we compare two. And y changes to i.'], ['Tom has the ___ room of all.', 'tidiest | tidier/for-two | most tidiest/double | tidyest/y-change', '“Of all” tells us that it wins against the others. And y changes to i.']].map(([t, c, why]) => [enPick('alone', t, c, why)]),
    [['A tiger is ___ than a kitten.', 'more dangerous | dangerouser/too-long | most dangerous/for-all | dangerous/plain', '“Dangerous” is long, so we use “more”.'], ['This is the ___ chair of all.', 'most comfortable | comfortablest/too-long | more comfortable/for-two | comfortable/plain', '“Comfortable” is long, so we use “most”.'], ['The film was ___ than the book.', 'more interesting | interestinger/too-long | most interesting/for-all | interesting/plain', '“Interesting” is long, so we use “more”.'], ['That is the ___ bird of all.', 'most beautiful | beautifulest/too-long | more beautiful/for-two | beautiful/plain', '“Beautiful” is long, so we use “most”.']].map(([t, c, why]) => [enPick('next', t, c, why)]),
    [['My new drawing is ___ than my old one.', 'better | gooder/made-up | more better/double | best/for-all', 'Good, better, best. We have to remember it.'], ['That was the ___ smell of all.', 'worst | baddest/made-up | worse/for-two | most worst/double', 'Bad, worse, worst. We have to remember it.'], ['My cold is ___ than your cold.', 'worse | badder/made-up | more worse/double | worst/for-all', 'Bad, worse, worst. We have to remember it.'], ['You are the ___ helper of all.', 'best | goodest/made-up | better/for-two | most best/double', 'Good, better, best. We have to remember it.']].map(([t, c, why]) => [enPick('last', t, c, why)]),
  ],
  tell: 'Tell a grown-up who is taller, and who is the tallest at home.', tellSoon: 'Find two spoons, and tell a grown-up which one is bigger.',
  parent: enParent('两个比，用 er（bigger）；三个以上，用 est（biggest）；长的词前面放 more、most，词不变；good、bad 要单独记。不能两种一起用：不说 more better。', '「more bigger 错在哪？」', 'bigger 已经是「更大」了，再加 more 就说了两遍。'),
});

const ENGLISH_LESSONS = [EN_STOP, EN_APOS, EN_PAST, EN_SPEECH, EN_SOUND, EN_WORDS, EN_JOIN, EN_THEY, EN_MANY, EN_BIGGER];
if (typeof module !== 'undefined') module.exports = { ENGLISH_LESSONS, englishLesson, enPick, enTap, enPut, enGaps, enOrder, enPassage, enPicture, enText, enParent };
