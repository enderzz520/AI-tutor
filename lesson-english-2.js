// Three more small lessons about English: beginnings and endings of words, commas in a list, and is or are. How they are written: lesson-english.js.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./lesson-english.js'));

// ---------- Beginnings and endings ----------
// pieces: the word in its parts, a star on the added one. says: what that part means. then the whole word in a sentence
const enParts = (pieces, word, says, sentence, choices) => {
  const part = pieces.split(' ').find(x => x.includes('*')).replace('*', '');
  return [enTap('cut', pieces.split(' ').map(x => x.includes('*') ? x : `${x}/word`).join(' ')), enPick('part', `The part “${part}” means ___.`, says, '', word), enPick('mean', sentence, choices, '', word)];
};
const EN_PARTS = englishLesson({
  id: 'en-parts', name: 'Beginnings and endings', zh: '词头和词尾：un-、re-、-ful、-less', minutes: 8, helps: ['mt_aw0PldeT_L', 'mt_HrgDjxcWvf'],
  picture: enPicture('#e4dcf5', '#1d2f3f', enText(80, 50, 28, '<tspan fill="#b4501a">un</tspan>happy') + enText(80, 86, 28, 'help<tspan fill="#1b6b4f">ful</tspan>')),
  lines: {
    'watch-0': 'Here is a long word. Do not read it all at once. Look for a small word in it.', 'watch-1': 'The small word is happy. Something was added at the beginning.', 'watch-2': 'This beginning often means not. So this cat is not happy.',
    'watch-3': 'Another beginning means again. When you redo a drawing, you do it again.', 'watch-4': 'Endings can change a word too. One of these means full of, and one means without.', 'watch-5': 'So cover the part that was added, read the small word, and put both together. Next, we will do some together.',
    'step-cut': 'Here is a long word in its parts. *Tap the part that was added.', 'help-cut': 'Which word did we start with? The other part was added.', 'told-cut': 'This part was added.', 'err-word': 'That is the word we started with. Tap the other part.',
    'step-part': '*What does this part mean?', 'help-part': 'Think of other words with this part. What do they have in common?', 'told-part': 'This is what the part means.',
    'err-again': 'Another part means again, like in the word redo.', 'err-not': 'Another part means not, like in the word unkind.', 'err-full': 'Another part means full of, like in the word joyful.', 'err-without': 'Another part means without, like in the word endless.',
    'step-mean': 'Now put both parts together. *What does the whole word mean?', 'help-mean': 'Say the small word first. Then add what the other part means.', 'told-mean': 'Both parts together mean this.',
    'err-lost': 'You left out the part that was added. It changes the word.', 'err-other': 'The part that was added does not mean that. What did we say it means?',
    'step-alone': 'Now try one by yourself. Find the part that was added.', 'help-alone': '*Cover the first letters. *Which word is left? Then put the beginning back.', 'told-alone': 'Here is what the word means.',
    'step-next': 'Here is another one. Look at the ends of the words.', 'help-next': 'Is there a lot of it, or is there none of it?', 'told-next': 'This ending fits here.', 'err-plain': 'That word needs an ending to fit here. Read the whole sentence with it.', 'err-opposite': 'That says just the opposite. Read the whole sentence again.',
    'step-last': 'Here is the last one. Is it a person, or does it tell how?', 'help-last': '*Ask, who is it? *Or ask, how is it done? One of them fits.', 'told-last': 'This is the word that fits.', 'err-base': 'That word has no ending yet. *Read the sentence with it. Something is missing.', 'err-ending': 'That ending does not fit here. Read the whole sentence with it.',
    right: 'Yes, that is right.', end: 'All done for today. Tell a grown-up how a long word can come from a short one.', 'end-soon': 'Good try today. Tell a grown-up what unhappy means.',
  },
  watch: [['unhappy', 'A long word'], ['<b>un</b> + happy', 'A small word is in it.'], ['The cat is <b>un</b>happy. → <b>not</b> happy', 'un = not'], ['<b>re</b>do → do <b>again</b>', 're = again'], ['use<b>ful</b> · use<b>less</b>', 'full of · without'], ['<b>un</b> + kind → not kind', 'Take it apart, put it together.']],
  together: [
    [enParts('un* happy', 'unhappy', 'not | again/again | full of/full', 'An unhappy cat is ___.', 'not happy | very happy/lost | happy again/other'), enParts('un* tidy', 'untidy', 'not | again/again | without/without', 'An untidy room is ___.', 'not tidy | very tidy/lost | tidy again/other'), enParts('un* fair', 'unfair', 'not | full of/full | again/again', 'An unfair game is ___.', 'not fair | very fair/lost | fair again/other'), enParts('un* safe', 'unsafe', 'not | without/without | again/again', 'An unsafe ladder is ___.', 'not safe | very safe/lost | safe again/other')],
    [enParts('re* fill', 'refill', 'again | not/not | full of/full', 'When we refill the bottle, we ___.', 'fill it again | do not fill it/other | fill it for the first time/lost'), enParts('re* read', 'reread', 'again | not/not | without/without', 'When we reread the letter, we ___.', 'read it again | do not read it/other | read it for the first time/lost'), enParts('re* build', 'rebuild', 'again | full of/full | not/not', 'When we rebuild the tower, we ___.', 'build it again | do not build it/other | build it for the first time/lost'), enParts('re* paint', 'repaint', 'again | not/not | without/without', 'When we repaint the shed, we ___.', 'paint it again | do not paint it/other | paint it for the first time/lost')],
    [enParts('pain less*', 'painless', 'without | full of/full | again/again', 'A painless visit to the dentist is ___.', 'without pain | full of pain/other | a pain/lost'), enParts('joy ful*', 'joyful', 'full of | without/without | not/not', 'A joyful song is ___.', 'full of joy | without joy/other | a joy again/other'), enParts('cloud less*', 'cloudless', 'without | again/again | full of/full', 'A cloudless sky is ___.', 'without clouds | full of clouds/other | a big cloud/lost'), enParts('colour ful*', 'colourful', 'full of | again/again | without/without', 'A colourful kite is ___.', 'full of colour | without colour/other | one colour/lost')],
  ],
  alone: [
    [['The box is ___.', 'unlocked', 'It is not locked any more.', 'not locked', 'locked very well', 'locked again'], ['The soup is ___.', 'reheated', 'It was cold for a while.', 'heated again', 'not heated', 'heated just once'], ['The dog was ___.', 'unhurt', 'It got up and ran on.', 'not hurt', 'badly hurt', 'hurt again'], ['The words were ___.', 'rewritten', 'Now we can all read them.', 'written again', 'not written', 'written just once']].map(([t, w, next, a, b, c]) => [enPick('alone', `“${w[0].toUpperCase() + w.slice(1)}” means ___.`, w.startsWith('un') ? `${a} | ${b}/lost | ${c}/other` : `${a} | ${b}/other | ${c}/lost`, `The beginning “${w.slice(0, 2)}” means “${w.startsWith('un') ? 'not' : 'again'}”.`, `${t.replace('___', `<b>${w}</b>`)} ${next}`)]),
    [['The cup has a hole in it. It is ___.', 'useless', 'useful', 'use', 'It has no use, so the ending is “less”.'], ['Ben carries all our bags. He is very ___.', 'helpful', 'helpless', 'help', 'He gives a lot of help, so the ending is “ful”.'], ['Emma jumps over the high wall. She is ___.', 'fearless', 'fearful', 'fear', 'She has no fear, so the ending is “less”.'], ['Take care with that knife! Please be ___.', 'careful', 'careless', 'care', 'We want a lot of care, so the ending is “ful”.']].map(([t, a, b, c, why]) => [enPick('next', t, `${a} | ${b}/opposite | ${c}/plain`, why)]),
    [['The ___ waved from the tractor.', 'farmer', 'farm', 'farmed', 'The ending “er” makes a person. A farmer works on a farm.'], ['The snail moved ___ over the path.', 'slowly', 'slow', 'slowest', 'The ending “ly” tells us how. How did it move? In a slow way.'], ['Our ___ showed us how to float.', 'teacher', 'teach', 'teaching', 'The ending “er” makes a person. A teacher teaches.'], ['Grace closed the door ___.', 'quietly', 'quiet', 'quietest', 'The ending “ly” tells us how. How did she close it? In a quiet way.']].map(([t, a, b, c, why]) => [enPick('last', t, `${a} | ${b}/base | ${c}/ending`, why)]),
  ],
  tell: 'Tell a grown-up how a long word can come from a short one.', tellSoon: 'Tell a grown-up what “unhappy” means.',
  parent: enParent('长词拆开看：先找里面认识的小词，再看前后加了什么。un- 是「不」，re- 是「再一次」，-ful 是「满是」，-less 是「没有」。', '指着 careless 问「这里面有哪个你认识的词？后面加的是什么意思？」', '里面是 care，-less 是「没有」，所以是不小心。'),
});

// ---------- Commas in a list ----------
// The things of a list. verb: the word before it. early: the words of a thing that is not finished
const enList = (start, a, b, c, n = '', drag = false) => { // three things: how many, where the comma goes, and the whole list
  const flat = `${start} ${a} ${b} and ${c}`, end = a.split(' ').length - 1;
  const words = [...start.split(' ').map(w => `${w}/before`), ...a.split(' ').map((w, i) => i === end ? `${w}*` : `${w}/early`), ...b.split(' ').map((w, i, l) => i === l.length - 1 ? `${w}/and` : `${w}/late`), 'and/and', ...c.split(' ').map(w => `${w}/late`)].join(' ');
  const [verb] = start.split(' ').slice(-1), who = start.split(' ').slice(0, -1).join(' ');
  const codes = words.split(' ').slice(0, -1).map(w => w.split('/')[1] ?? 'late'), gaps = `${start} ${a} | ${b} and ${c}.`;
  return [enPick('count', `There are ___ ${n || 'things'} in the list.`, '3 | 2/few | 4/many', '', `${flat}.`), drag ? enGaps('comma', 'Where does the comma go?', gaps, ',', codes) : enTap('where', words), enPick('write', `${who} ___.`, `${verb} ${a}, ${b} and ${c} | ${verb} ${a} ${b} and ${c}/none | ${verb} ${a}, ${b} and, ${c}/after-and`, '')];
};
const enThree = (say, text, [verb, a, b, c], why) => [enPick(say, text, `${verb} ${a}, ${b} and ${c} | ${verb} ${a} ${b} and ${c}/none | ${verb}, ${a}, ${b} and ${c}/start | ${verb} ${a}, ${b} and, ${c}/after-and`, why)];
const EN_LIST = englishLesson({
  id: 'en-list', name: 'Commas in a list', zh: '列举的逗号', minutes: 7, helps: ['mt_ntqNLHsj5n'],
  picture: enPicture('#d3ecf7', '#1d2f3f', enText(80, 50, 24, 'a hat<tspan fill="#b4501a" font-size="34">,</tspan> a cup') + enText(80, 84, 24, 'and a kite')),
  lines: {
    'watch-0': 'Read this. It is hard, because all the things run into each other.', 'watch-1': 'Let us count what Max has. A hat, a cup, and a kite. Three things.', 'watch-2': 'We put a comma between the things. It is a little rest. Now we see where one thing ends.',
    'watch-3': 'Before the last thing, we say and. Here and does the job, so we do not need a comma.', 'watch-4': 'And there is no comma before the list starts.', 'watch-5': 'With just two things, we only need and. There is no comma at all. Now we will do some together.',
    'step-count': 'Here is a list without a comma. *How many are in it?', 'help-count': 'Say the list slowly. Put up one finger for each one.', 'told-count': 'There are three of them.', 'err-few': 'You missed one. Look at the front of the list, too.', 'err-many': 'That is too many. Only count what is in the list.',
    'step-comma': '*Put a comma where it belongs. You will not need both.', 'help-comma': '*Read it aloud. The comma goes after the first one in the list. There is none next to and.', 'told-comma': 'The comma goes here, after the first one in the list.',
    'step-where': '*Which word does the comma come after? *Tap it.', 'help-where': 'Read it aloud. Stop when the first one in the list is finished.', 'told-where': 'The first one ends here. So here comes the comma.', 'err-before': 'The list has not started there. What is the first one in the list?', 'err-early': 'That one is not finished yet. Read on a little more.', 'err-and': 'There is the word and. It does the job, so no comma is needed.', 'err-late': 'You have gone too far. Look at the first one in the list.',
    'step-write': 'So how do we write it? *Choose the right one.', 'help-write': 'There is one comma, after the first one in the list. There is no comma next to and.', 'told-write': 'Here is the list with its comma.',
    'err-none': 'They run into each other. Where does the first one end?', 'err-after-and': 'We do not stop after and. Read it aloud, and you can hear it.', 'err-start': 'The list has just begun. We do not stop before the first one.',
    'step-alone': 'Now try one by yourself. Where does the first thing end?', 'help-alone': 'Look at each comma. Is it between two things in the list?', 'told-alone': 'The comma stands between the first two things.',
    'step-next': 'Here is another one. This list tells us what somebody or something is like.', 'help-next': 'Each of the words in the list tells us one thing. Where do we need a rest?', 'told-next': 'The comma stands between the first two words of the list.',
    'step-last': 'Here is the last one. Count the things first. *Which one is right?', 'help-last': 'There are only two things here. Which word goes between them?', 'told-last': 'With two things, the word and is enough.', 'err-two': 'There are only two things. The word and is enough.', 'err-no-and': 'The word and is missing. A comma cannot do its job here.',
    right: 'Yes, that is right.', end: 'All done for today. Tell a grown-up where the commas go in a list.', 'end-soon': 'Good try today. Tell a grown-up three things that you like.',
  },
  watch: [['Max has a hat a cup and a kite.', 'Where does one thing end?'], ['Max has <u>a hat</u> <u>a cup</u> and <u>a kite</u>.', 'Three things'], ['Max has a hat<b>,</b> a cup and a kite.', 'A comma between the things'], ['a hat<b>,</b> a cup <b>and</b> a kite', '“and” before the last one'], ['Max has a hat<b>,</b> a cup and a kite.', 'No comma after “has”'], ['Max has a hat <b>and</b> a kite.', 'Two things: no comma']],
  together: [
    [enList('Ruby packed', 'a torch', 'a map', 'an apple', '', true), enList('Tom found', 'a shell', 'a feather', 'a boot', '', true), enList('We saw', 'a goat', 'a duck', 'a pony', '', true), enList('Dad dropped', 'a plate', 'a spoon', 'a cake', '', true)],
    [enList('The monster is', 'big', 'green', 'shy', 'words'), enList('My socks are', 'old', 'wet', 'smelly', 'words'), enList('The bread was', 'warm', 'soft', 'fresh', 'words'), enList('Our bus is', 'slow', 'loud', 'yellow', 'words')],
    [enList('The pirates', 'sang songs', 'ate soup', 'fell asleep').map((s, i) => i < 2 ? s : enPick('write', 'The ___.', 'pirates sang songs, ate soup and fell asleep | pirates sang songs ate soup and fell asleep/none | pirates sang songs, ate soup and, fell asleep/after-and', '')), enList('Emma', 'ran home', 'fed the cat', 'made tea').map((s, i) => i < 2 ? s : enPick('write', 'Emma ___.', 'ran home, fed the cat and made tea | ran home fed the cat and made tea/none | ran home, fed the cat and, made tea/after-and', '')),
      enList('The robot', 'can cook', 'can clean', 'can dance').map((s, i) => i < 2 ? s : enPick('write', 'The robot ___.', 'can cook, can clean and can dance | can cook can clean and can dance/none | can cook, can clean and, can dance/after-and', '')), enList('The baby', 'threw a pea', 'spilt the milk', 'laughed').map((s, i) => i < 2 ? s : enPick('write', 'The baby ___.', 'threw a pea, spilt the milk and laughed | threw a pea spilt the milk and laughed/none | threw a pea, spilt the milk and, laughed/after-and', ''))],
  ],
  alone: [
    [['Jack ___.', ['bought', 'a pen', 'a ruler', 'a book']], ['The crow ___.', ['stole', 'a ring', 'a key', 'a sandwich']], ['We ___.', ['need', 'some eggs', 'some flour', 'some milk']], ['Nan ___.', ['grows', 'beans', 'carrots', 'pumpkins']]].map(([t, l]) => enThree('alone', t, l, 'There are three things. The comma goes between the first two.')),
    [['The dog ___.', ['was', 'wet', 'muddy', 'happy']], ['The cave ___.', ['is', 'dark', 'cold', 'quiet']], ['The giant ___.', ['is', 'tall', 'kind', 'hungry']], ['The road ___.', ['was', 'long', 'dusty', 'hot']]].map(([t, l]) => enThree('next', t, l, 'There are three words in the list. The comma goes between the first two.')),
    [['I like ___.', 'cheese', 'pickles'], ['Sam plays with ___.', 'his brother', 'the dog'], ['The bag is full of ___.', 'sand', 'shells'], ['We painted ___.', 'the door', 'the fence']].map(([t, a, b]) => [enPick('last', t, `${a} and ${b} | ${a}, and ${b}/two | ${a}, ${b}/no-and`, 'There are only two things, so “and” is enough.')]),
  ],
  tell: 'Tell a grown-up where the commas go in a list.', tellSoon: 'Tell a grown-up three things that you like.',
  parent: enParent('一样一样列出来时，每两样中间用逗号；最后一样前面用 and，不用逗号。只有两样就只用 and。', '「我有一顶帽子、一个杯子和一个风筝，用英文写，逗号放哪里？为什么 and 前面没有？」', '逗号把前面的东西隔开；最后一样前面已经有 and 了。'),
});

// ---------- Is or are ----------
const enVerb = (words, how, right, wrong) => {
  const sentence = words.replace(/(\/\w+)$/, '.$1'), plain = sentence.replace(/\*|\/[a-z]+/g, ''), who = plain.split(' ').slice(0, 2).join(' '); // “The ducks”
  return [enTap('who', sentence), enPick('number', `“${who}” means ___.`, how === 'many' ? 'more than one | only one/some' : 'only one | more than one/single', '', plain), enPick('verb', plain, `${right} | ${wrong}/${how === 'many' ? 'for-one' : 'for-many'}`, '')];
};
const enAgree = (say, list) => list.map(([t, right, wrong, how, why]) => [enPick(say, t, `${right} | ${wrong}/${how === 'many' ? 'for-one' : 'for-many'}`, why)]);
const EN_AGREE = englishLesson({
  id: 'en-agree', name: 'One or more?', zh: '主语和动词要配：is 还是 are', minutes: 8, helps: ['mt_u7Jxjjatkh'],
  picture: enPicture('#fde0d6', '#1d2f3f', enText(80, 48, 24, 'the frog <tspan fill="#b4501a">is</tspan>') + enText(80, 84, 24, 'the frogs <tspan fill="#1b6b4f">are</tspan>')),
  lines: {
    'watch-0': 'Every sentence is about somebody or something. This one is about a frog. There is only one, so we say is.', 'watch-1': 'Now there are more frogs. So we say are.', 'watch-2': 'Other doing words change as well. One frog jumps. The doing word has an s.',
    'watch-3': 'Many frogs jump. Now the frogs have the s, and the doing word has none.', 'watch-4': 'Take care with this one. It is about the box. There is only one box, so we say is.', 'watch-5': 'So first ask, who or what is it about? Then ask, is it one, or more? Now we will do some together.',
    'step-who': 'A word is missing here. *Who or what is the sentence about? *Tap it.', 'help-who': 'Look before the gap. Who does it, or what are we talking about?', 'told-who': 'The sentence is about this.', 'err-gap': 'A word is missing there. Who or what comes before it?', 'err-else': 'Not that word. Look for the person, animal or thing that the sentence is about.', 'err-near': 'That word is close to the gap, but it only tells us more. What is it all about?',
    'step-number': 'Now think about that word. *Is it one, or more than one?', 'help-number': 'Make a picture in your head. How many do you see?', 'told-number': 'This is how many there are.', 'err-some': 'Look at the end of the word, or think of a picture. There is more than one.', 'err-single': 'Think only of the word you tapped. How many of those are there?',
    'step-verb': '*So which word fits in the gap?', 'help-verb': 'For one, we say is, was, has or jumps. For more than one, we say are, were, have or jump.', 'told-verb': 'These two belong together.', 'err-for-one': 'That goes with only one. Here there is more than one.', 'err-for-many': 'That goes with more than one. Here there is only one.',
    'step-alone': 'Now try one by yourself. Is it about one, or about more?', 'help-alone': 'Find who or what it is about. Say it aloud with both words.', 'told-alone': 'This one fits.',
    'step-next': 'Here is another one. Look at the ends of the words.', 'help-next': 'When there is only one, the doing word ends in s.', 'told-next': 'Now the two words fit together.',
    'step-last': 'Here is the last one. Be careful, there is a trick.', 'help-last': 'Do not look only at the word next to the gap. What is the sentence really about?', 'told-last': 'This is right. The first part of the sentence decides.',
    right: 'Yes, that is right.', end: 'All done for today. Tell a grown-up when we say is, and when we say are.', 'end-soon': 'Good try today. Tell a grown-up something about one dog, and about two dogs.',
  },
  watch: [['The frog <b>is</b> green.', 'One: is'], ['The frogs <b>are</b> green.', 'More than one: are'], ['The frog jump<b>s</b>.', 'One: the doing word has an s.'], ['The frog<b>s</b> jump.', 'More: the doing word has no s.'], ['<u>The box</u> of pencils <b>is</b> full.', 'One box'], ['Who or what? One or more?', 'Ask these two things.']],
  together: [
    [enVerb('The/else ducks* ___/gap in/else the/else bath/else', 'many', 'are', 'is'), enVerb('The/else moon* ___/gap very/else bright/else', 'one', 'is', 'are'), enVerb('My/else boots* ___/gap full/else of/else mud/else', 'many', 'are', 'is'), enVerb('The/else soup* ___/gap too/else hot/else', 'one', 'is', 'are')],
    [enVerb('The/else dog* ___/gap at/else the/else moon/else', 'one', 'barks', 'bark'), enVerb('The/else birds* ___/gap in/else our/else tree/else', 'many', 'sing', 'sings'), enVerb('The/else children* ___/gap in/else the/else rain/else', 'many', 'dance', 'dances'), enVerb('The/else baby* ___/gap all/else night/else', 'one', 'sleeps', 'sleep')],
    [enVerb('The/else bag* of/else apples/near ___/gap heavy/else', 'one', 'is', 'are'), enVerb('The/else flowers* in/else the/else pot/near ___/gap red/else', 'many', 'are', 'is'), enVerb('The/else girl* with/else the/else kites/near ___/gap fast/else', 'one', 'runs', 'run'), enVerb('The/else buttons* on/else my/else coat/near ___/gap gold/else', 'many', 'are', 'is')],
  ],
  alone: [
    enAgree('alone', [['The lions ___ asleep.', 'were', 'was', 'many', 'There is more than one lion, so we say “were”.'], ['My tooth ___ loose.', 'is', 'are', 'one', 'There is only one tooth, so we say “is”.'], ['The twins ___ the same hat.', 'have', 'has', 'many', 'There are two twins, so we say “have”.'], ['The house ___ a red door.', 'has', 'have', 'one', 'There is only one house, so we say “has”.']]),
    enAgree('next', [['Our teacher ___ a big yellow bike.', 'rides', 'ride', 'one', 'There is only one teacher, so “rides” has an s.'], ['Snails ___ very slowly.', 'move', 'moves', 'many', 'There is more than one snail, so “move” has no s.'], ['The kettle ___ when it is hot.', 'whistles', 'whistle', 'one', 'There is only one kettle, so “whistles” has an s.'], ['Those men ___ our roof.', 'fix', 'fixes', 'many', 'There is more than one man, so we say “fix”.']]),
    enAgree('last', [['Tom and Emma ___ late again.', 'are', 'is', 'many', 'Tom and Emma are two people, so we say “are”.'], ['One of the eggs ___ broken.', 'is', 'are', 'one', 'It is about one egg, so we say “is”.'], ['The dog and the cat ___ under the bed.', 'hide', 'hides', 'many', 'The dog and the cat are two animals, so we say “hide”.'], ['The jar of beans ___ empty.', 'is', 'are', 'one', 'It is about the jar. There is only one jar, so we say “is”.']]),
  ],
  tell: 'Tell a grown-up when we say “is”, and when we say “are”.', tellSoon: 'Tell a grown-up something about one dog, and about two dogs.',
  parent: enParent('先看句子说的是谁、是一个还是好几个：一个用 is、was、has，动词加 s（The dog runs）；好几个用 are、were、have，动词不加 s（The dogs run）。', '「The bag of apples 后面用 is 还是 are？为什么？」', '用 is，因为说的是一个袋子，不是苹果。'),
});
const ENGLISH_LESSONS_2 = [EN_PARTS, EN_LIST, EN_AGREE];
if (typeof module !== 'undefined') module.exports = { ENGLISH_LESSONS_2 };
