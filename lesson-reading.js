// Four small lessons about reading: find the proof, put clues together, guess a new word, and what a text is mostly about.
// Made with englishLesson in lesson-english.js. Every short text here was written for these lessons; none is from the reading practice.
// Two more steps, for questions about a short text. In a text, sentences are apart with |
//   enLine(say, ask, text)              tap a sentence. text: the right one ends with *, a wrong one with /code. lit: a sentence that is marked from the start
//   enAsk(say, text, ask, choices, why) choose the answer. The sentences with * are the proof: they are marked after two slips and at the end. enSeen: from the start
if (typeof module !== 'undefined') Object.assign(globalThis, require('./lesson-english.js'));

const enSentences = text => text.split(' | ').map(s => s.replace(/\*$|\/[a-z-]+$/, ''));
const enProof = text => text.split(' | ').flatMap((s, i) => s.endsWith('*') ? [i] : []);
function enLine(say, ask, text, lit = []) {
  const parts = text.split(' | ');
  return { hand: true, say, ask, lit, words: enSentences(text), want: parts.findIndex(s => s.endsWith('*')), errs: parts.map(s => s.match(/\/([a-z-]+)$/)?.[1] ?? null) };
}
const enAsk = (say, text, ask, choices, why = '') => ({ ...enPick(say, `${ask} ___`, choices, why), passage: enSentences(text), proof: enProof(text) });
const enSeen = q => ({ ...q, seen: true });
const enShow = list => list.map(([[ask, text], caption]) => [enPassage(enSentences(text), enProof(text), ask), caption]);
// The lesson asks for itself when this kind of question went wrong in two texts (canHelp in core.js). find and infer are one point on the map, so the point alone could not tell them apart
const enMissed = (...kinds) => ({ reading }) => Object.values(reading?.texts ?? {}).filter(t => t.missed.some(k => kinds.includes(k))).map(t => t.date);

// ---------- Find the proof ----------
const enFind = (ask, text, choices) => [enLine('proof', ask, text), enSeen(enAsk('answer', text, ask, choices))];
const EN_FIND = englishLesson({
  id: 'en-find', subject: 'reading', name: 'Find the proof', zh: '在文中找到证据', minutes: 7,
  helps: ['mt_E5KC4AnRLW'], asks: enMissed('find'),
  picture: enPicture('#d6e9f5', '#1d2f3f', '<path d="M34 34H126M34 52H126M34 70H92" stroke="#1d2f3f" stroke-width="5" stroke-linecap="round" opacity=".35"/><path d="M34 52H126" stroke="#fbc02d" stroke-width="14" stroke-linecap="round" opacity=".7"/><circle cx="104" cy="58" r="21" fill="none" stroke="#b4501a" stroke-width="6"/><path d="M119 74L134 90" stroke="#b4501a" stroke-width="8" stroke-linecap="round"/>'),
  lines: {
    'watch-0': 'Here is a short text, and a question. Do not guess. The answer is in the text.', 'watch-1': 'First, find the main word in the question. Here, it is ticket.', 'watch-2': 'Now look for that word in the text. Here it is.',
    'watch-3': 'Read the whole sentence. The ticket was in its mouth. But whose mouth?', 'watch-4': 'Read the sentence before it. It is about a goat. So the ticket was in the goat\'s mouth.', 'watch-5': 'Now you can prove it. Put your finger there and say, it says so here. Now we will do some together.',
    'step-proof': 'Read the question and the text. *Tap the sentence that gives the answer.', 'help-proof': 'Say the question again. Read one sentence at a time, and ask, does this one answer it?', 'told-proof': 'This is the sentence that gives the answer.',
    'err-near': 'That sentence is about the same thing. But does it answer this question?', 'err-far': 'That sentence tells us something else. What does the question ask about?',
    'step-answer': 'You found the proof. *Now choose the answer.', 'help-answer': 'Look at the marked part. Read it slowly, and then choose.', 'told-answer': 'Here is the answer. The marked part proves it.',
    'err-other': 'That is in the text. But it is the answer to a different question.', 'err-made': 'Can you put your finger on that in the text? If not, it is a guess.',
    'step-alone': 'Now try one by yourself. Find the proof first, and then choose.', 'help-alone': 'The proof is marked now. Read it once more.', 'told-alone': 'Here is the answer, and the marked part proves it.',
    'step-next': 'Here is another one. The text may say it in other words.', 'help-next': 'The marked part gives the answer, but in other words. What does it mean?', 'told-next': 'Here is the answer. The text only used other words for it.',
    'step-last': 'Here is the last one. This time, choose the proof.', 'help-last': '*Try each one. *Say, I know it, because the text says so. Which one fits?', 'told-last': 'This one proves it.',
    'err-no-proof': 'That is in the text. But it does not show that this is true.', 'err-maybe': 'That could happen for other reasons too. Look for something that shows it for sure.',
    right: 'Yes, that is right.', end: 'All done for today. Tell a grown-up how you prove an answer.', 'end-soon': 'Good try today. Tell a grown-up where the answer to a question is.',
  },
  watch: enShow([
    [['Where was the ticket?', 'The ferry was full. | A goat stood beside the captain. | It had a ticket in its mouth. | Nobody sat near it.'], 'The answer is in the text.'],
    [['Where was the <b>ticket</b>?', 'The ferry was full. | A goat stood beside the captain. | It had a ticket in its mouth. | Nobody sat near it.'], 'The main word: ticket'],
    [['Where was the <b>ticket</b>?', 'The ferry was full. | A goat stood beside the captain. | It had a <b>ticket</b> in its mouth. | Nobody sat near it.'], 'Look for the same word.'],
    [['Where was the ticket?', 'The ferry was full. | A goat stood beside the captain. | It had a ticket in its mouth.* | Nobody sat near it.'], 'Whose mouth?'],
    [['Where was the ticket?', 'The ferry was full. | A goat stood beside the captain.* | It had a ticket in its mouth.* | Nobody sat near it.'], 'Read the sentence before it, too.'],
    [['Where was the ticket? <b>In the goat’s mouth.</b>', 'The ferry was full. | A goat stood beside the captain.* | It had a ticket in its mouth.* | Nobody sat near it.'], 'It says so here.'],
  ]),
  together: [
    [enFind('What did Ruby put in her pocket?', 'Ruby walked along the beach./far | She put a shell in her pocket.* | She put her shoes in a bag./near | Her hat blew into the sea./far', 'a shell | her shoes/other | her hat/other | some sand/made'),
      enFind('Who fed the ducks?', 'Two ducks live behind the shop./near | Max gave them some peas.* | Ben cleaned the pond./near | The ducks slept in the sun./near', 'Max | Ben/other | both boys/made'),
      enFind('When does the bakery shut?', 'The bakery sells hot pies./near | It opens at six in the morning./near | It shuts at two in the afternoon.* | The pies cost four dollars./far', 'at two | at six/other | at four/made')],
    [enFind('Which animal was the fastest?', 'Four animals ran a race./near | The pig stopped to eat./near | The hen got to the end before all the others.* | The dog came last./near', 'the hen | the pig/other | the dog/other'),
      enFind('Why was Emma late?', 'Emma was late for school on Monday./near | She said sorry to her teacher./far | A cow was asleep on the road, so the bus had to wait.* | The bus driver was singing./far', 'A cow was in the way. | She was asleep./made | The driver was singing./other'),
      enFind('What was wrong with the tent?', 'Dad put up the tent./near | It was big enough for all of us./near | At night, rain dripped on our noses.* | We had soup for breakfast./far', 'It let the rain in. | It was too small./made | It fell down./made')],
    [enFind('What colour is Tom’s boat?', 'There are two boats at the jetty./near | The big one is green, and it belongs to Grace./near | The little red one is Tom’s.* | Both boats need paint./near', 'red | green/other | blue/made'),
      enFind('What did the wombat eat?', 'The wombat came to our camp at night./near | It pushed over the milk./near | Then it ate all the bread.* | We ate the carrots in the morning./near', 'the bread | the carrots/other | the milk/other'),
      enFind('Who found the key?', 'Sam lost the key to the shed./near | Jack looked under the mat./near | Nan saw it in the dog’s bed.* | Sam gave the dog a bath./far', 'Nan | Jack/other | the dog/made')],
  ],
  alone: [
    [enAsk('alone', 'The parrot belongs to Nan. | It can say six words. | It says “Goodbye” when the phone rings.* | It says “Hello” to the cat.', 'What does it say when the phone rings?', 'Goodbye | Hello/other | Who is it?/made', 'The word “phone” is in the marked sentence.'),
      enAsk('alone', 'Jack made three sandwiches. | The first one had egg in it. | The second one had cheese.* | He dropped the third one.', 'What was in the second sandwich?', 'cheese | egg/other | ham/made', 'The words “the second one” are in the marked sentence.'),
      enAsk('alone', 'The library has a new chair. | It looks like a giant frog.* | Six children can sit on it. | It came on a truck.', 'What does the new chair look like?', 'a frog | a truck/other | a big book/made', 'The marked sentence tells us what it looks like.'),
      enAsk('alone', 'Grace has swimming on Monday. | She has drums on Wednesday.* | On Friday she stays at home. | Her brother likes Fridays best.', 'What does Grace do on Wednesday?', 'She plays the drums. | She swims./other | She stays at home./other', 'The word “Wednesday” is in the marked sentence.')].map(s => [s]),
    [enAsk('next', 'The baker was up before the sun.* | He made forty rolls. | A magpie took one. | He sold the rest by nine.', 'When did the baker start his day?', 'when it was still dark | at nine/other | at lunch time/made', '“Before the sun” means that it was still dark.'),
      enAsk('next', 'The bridge is very old. | Only one car can go over it at a time.* | A troll is painted on the side. | Children wave at it.', 'Why must some cars wait at the bridge?', 'There is only room for one. | A troll stops them./made | Children are on it./made', 'If only one can go over, the others must wait.'),
      enAsk('next', 'Ben’s robot can sweep. | It cannot climb stairs.* | It is afraid of the cat. | Ben calls it Crumb.', 'What is too hard for the robot?', 'going up the stairs | sweeping the floor/other | finding the cat/made', '“It cannot” means that it is too hard for it.'),
      enAsk('next', 'The shop had one pair of boots left. | They were the right size for Dad. | But they cost more than he had.* | He went home in his thongs.', 'Why did Dad not buy the boots?', 'He did not have enough money. | They were too small./made | He liked his thongs more./made', 'They cost more than he had.')].map(s => [s]),
    [enAsk('last', 'Mr Plum’s cat is called Moss. | She is older than Mr Plum’s son.* | She has a red bed. | She likes fish.', 'His son is ten. How do we know that Moss is more than ten?', 'She is older than his son. | She has a red bed./no-proof | She likes fish./no-proof', 'The son is ten, and the cat is older than he is.'),
      enAsk('last', 'Emma’s team wore yellow. | They jumped and shouted at the end. | They had the top score.* | Then it rained.', 'How do we know that Emma’s team won?', 'They had the top score. | They jumped and shouted./maybe | They wore yellow./no-proof', 'The top score wins. Teams can shout for other reasons, too.'),
      enAsk('last', 'The box came on Tuesday. | It was heavy. | It had Sam’s name on the lid.* | The dog sniffed at it.', 'How do we know that the box was for Sam?', 'It had his name on it. | It was heavy./no-proof | The dog sniffed at it./no-proof', 'A name on a box tells us who it is for.'),
      enAsk('last', 'Snow Street is long. | The bus does not stop there any more.* | Max has a blue bike. | He rides past the bus stop.', 'How do we know that you cannot take a bus from Snow Street?', 'The bus does not stop there. | Max has a bike./maybe | The street is long./no-proof', 'If no bus stops there, you cannot get on one.')].map(s => [s]),
  ],
  tell: 'Tell a grown-up how you prove an answer.', tellSoon: 'Tell a grown-up where the answer to a question is.',
  parent: enParent('答案在文章里，不靠猜。先找出问题里最要紧的词，再到文章里找它（有时换了个说法），连前后一句一起读，然后用手指着说：「这里写了。」', '随便读一小段，问一个问题，再问「你从哪一句看出来的？指给我看。」', '他能指到那一句，而不是说「我就是知道」。'),
});

// ---------- Put clues together ----------
// One clue is marked. The child finds the other one, and then says what both tell. ^ stands after the clue that is marked
const enClues = (ask, text, choices) => { const at = text.split(' | ').findIndex(s => s.endsWith('^')); return [enLine('clue', ask, text.replace('^', '/same'), [at]), enSeen(enAsk('sum', text.replace('^', '*'), ask, choices))]; };
const EN_CLUES = englishLesson({
  id: 'en-clues', subject: 'reading', name: 'Put the clues together', zh: '把线索合起来，推出没写的事', minutes: 8,
  helps: ['mt_E5KC4AnRLW', 'mt_ukLvUD8DFA'], asks: enMissed('infer', 'feel'),
  picture: enPicture('#fdeeb5', '#1d2f3f', '<path d="M22 38h22c-4-14 16-14 12 0h20v18c14-4 14 16 0 12v20H22Z" fill="#8cc6a0" stroke="#1d2f3f" stroke-width="3"/><path d="M92 38h42v50H92V68c14 4 14-16 0-12Z" fill="#f2a65a" stroke="#1d2f3f" stroke-width="3"/>'),
  lines: {
    'watch-0': 'What did Ben do outside? The text does not tell us. So we look for clues.', 'watch-1': 'Here is one clue. There is dirt all over his hands.', 'watch-2': 'Here is another clue. In the morning there was a little tree in the pot. Now the pot is empty.',
    'watch-3': 'Put the clues together, and think of what you know. Where does a little tree go?', 'watch-4': 'He planted it. The text never says so, but the clues do.', 'watch-5': 'Now check. Does it fit every clue? If one clue does not fit, think again. Now we will do some together.',
    'step-clue': 'The text does not tell us the answer. One clue is marked. *Tap the other clue.', 'help-clue': 'Ask of each sentence, does it help me to answer the question?', 'told-clue': 'This is the other clue.',
    'err-same': 'That is the clue that we have already. There is one more.', 'err-plain': 'That is true. But it does not help us with this question.',
    'step-sum': 'Now put both clues together. *What do they tell us?', 'help-sum': 'Say both clues aloud. Then ask of each answer, does it fit both of them?', 'told-sum': 'This one fits both clues.',
    'err-one': 'That could fit one of the clues. Now try it with the other one.', 'err-none': 'Which clue tells you that? There is none in the text.',
    'step-alone': 'Now try one by yourself. Look for the clues first.', 'help-alone': 'The clues are marked now. Put them together.', 'told-alone': 'Here is the answer that fits all the clues.',
    'step-next': 'Here is another one. *How does somebody feel? *Look at what they do and say.', 'help-next': 'The clues are marked now. When do you do things like that?', 'told-next': 'Here is the feeling that fits what they do.',
    'err-not-shown': 'Do people act like that when they feel this way? Look at what they do.', 'err-event': 'People can feel that way at other times. But what has just happened here?',
    'step-last': 'Here is the last one. What will most likely happen next?', 'help-last': 'The clues are marked now. What do they lead to?', 'told-last': 'This is what the clues lead to.',
    'err-could': 'It could happen. But no clue in the text leads to it.', 'err-against': 'Look again. One of the clues says that this cannot be right.',
    right: 'Yes, that is right.', end: 'All done for today. Tell a grown-up how clues can tell you what the text does not say.', 'end-soon': 'Good try today. Tell a grown-up what a clue is.',
  },
  watch: enShow([
    [['What did Ben do outside?', 'In the morning, there was a little tree in a pot. | Ben went outside. | He came back with dirt on his hands. | The pot was empty.'], 'The text does not tell us.'],
    [['What did Ben do outside?', 'In the morning, there was a little tree in a pot. | Ben went outside. | He came back with dirt on his hands.* | The pot was empty.'], 'Clue 1'],
    [['What did Ben do outside?', 'In the morning, there was a little tree in a pot.* | Ben went outside. | He came back with dirt on his hands. | The pot was empty.*'], 'Clue 2'],
    [['What did Ben do outside?', 'In the morning, there was a little tree in a pot.* | Ben went outside. | He came back with dirt on his hands.* | The pot was empty.*'], 'The clues, and what you know'],
    [['What did Ben do outside? <b>He planted the tree.</b>', 'In the morning, there was a little tree in a pot.* | Ben went outside. | He came back with dirt on his hands.* | The pot was empty.*'], 'The clues say so.'],
    [['He planted the tree.', 'Dirt on his hands <b>✓</b> | An empty pot <b>✓</b>'], 'Does it fit every clue?'],
  ]),
  together: [
    [enClues('Where are Tom and Mum?', 'Tom sat down next to Mum./plain | Outside the round window, there were only clouds.^ | Tom had a red jumper on./plain | “We land in one hour,” said a voice.*', 'on a plane | in a tall tower/one | at the doctor’s/none'),
      enClues('What day is it for Emma?', 'Emma came down in her pyjamas./plain | There were seven candles on the table.^ | Her dog was under a chair./plain | Everybody began to sing to her.*', 'her birthday | her first day at school/none | the day of her concert/one'),
      enClues('What is Jack’s job?', 'Jack puts on his thick gloves.^ | He has a sandwich in his bag./plain | He holds the big hose, and the flames go out.* | His sister is called Ruby./plain', 'He is a firefighter. | He is a gardener./one | He is a painter./none')],
    [enClues('What happened to the snowman?', 'We made a snowman on Saturday./plain | On Sunday the sun was hot.^ | We ran out to say hello to him./plain | We found a hat, a carrot and a puddle.*', 'He melted. | Somebody took him away./one | A rabbit ate him./none'),
      enClues('What did the puppy do?', 'Ruby put on one of her slippers./plain | The other one was full of tiny holes.* | The puppy had fluff on its nose.^ | It was a sunny day./plain', 'It chewed her slipper. | It hid in her bed./one | It ran in the garden./none'),
      enClues('Why did the lights go out?', 'It was dark in every house in our street.* | We were eating noodles./plain | A big storm had pulled down a wire.^ | Dad found a torch./plain', 'The storm cut off the power. | Dad turned them off./none | Our lamp was broken./none')],
    [enClues('Who is at the door?', 'The dog barked at the door./plain | Dad picked up some money from the table.^ | I had my green socks on./plain | We could smell hot cheese.*', 'somebody with a pizza | somebody who sells soap/one | a teacher/none'),
      enClues('What season is it?', 'Max kicked a pile of orange leaves.^ | His sister laughed./plain | The trees were nearly bare.* | They were on their way home./plain', 'autumn | spring/none | summer/none'),
      enClues('Why did Sam wear one shoe?', 'Sam walked down the hall./plain | He had a thick white bandage on his left foot.^ | He said hello to the cleaner./plain | He leaned on two sticks.*', 'He hurt his foot. | He lost a shoe./none | He was going to bed./none')],
  ],
  alone: [
    [enAsk('alone', 'Nan’s glasses were on her head.* | “Where can they be? I can’t read without them,” she said. | She looked in every drawer.* | The cat watched her.', 'What was Nan looking for?', 'her glasses | her cat/none | her keys/one', 'She looks everywhere, but they are on her head.'),
      enAsk('alone', 'Ben had a towel on his shoulder.* | His hair dripped on the bus seat.* | He ate an apple. | The bus was half full.', 'Where had Ben been?', 'at the pool | at the library/none | at the hairdresser/one', 'A towel and wet hair fit a swim best.'),
      enAsk('alone', 'The teacher whispered. | All the blinds were down.* | Twenty children lay on their mats.* | One of them snored.', 'What time is it in this class?', 'rest time | lunch time/none | time to go home/none', 'It is dark, and the children lie on mats. So it is rest time.'),
      enAsk('alone', 'There were feathers on the kitchen floor.* | The back door was open.* | Something said “cluck” in the cupboard.* | Mum put down her tea.', 'What is in the cupboard?', 'a hen | a mouse/one | a baby/none', 'Feathers and “cluck” tell us that it is a hen.')].map(s => [s]),
    [enAsk('next', 'It was Max’s turn to sing. | He held on to the curtain.* | “Can somebody else go first?” he said.*', 'How does Max feel?', 'nervous | proud/not-shown | bored/not-shown', 'He holds on, and he does not want to go first.'),
      enAsk('next', 'Ruby’s best friend moved away. | Ruby looked at the empty chair.* | She did not eat her lunch.*', 'How does Ruby feel?', 'sad | angry with her lunch/not-shown | excited/not-shown', 'She looks at the empty chair and cannot eat. She misses her friend.'),
      enAsk('next', 'Jack made a kite all by himself. | It flew higher than the roof.* | He called everybody to come and see.*', 'How does Jack feel?', 'proud | worried/event | shy/not-shown', 'He wants everybody to see what he made.'),
      enAsk('next', 'Grace built a tower of cards. | Her brother slammed the door, and it fell.* | Grace put her hands on her hips.* | “Not again!” she said.*', 'How does Grace feel?', 'cross | sleepy/not-shown | glad/event', 'Her tower fell, and “Not again!” shows that she is cross.')].map(s => [s]),
    [enAsk('last', 'Dad’s ice cream was as tall as his head. | It leaned to one side.* | He turned to wave at us.*', 'What will most likely happen next?', 'The ice cream will fall. | He will buy a hat./could | It will start to snow./could', 'It leans already, and now he moves.'),
      enAsk('last', 'The mouse smelled the cheese. | It did not see the cat behind the chair.* | The cat’s tail began to twitch.*', 'What will most likely happen next?', 'The cat will jump. | The mouse will pat the cat./against | They will both go to sleep./could', 'The cat is ready, and the mouse does not know.'),
      enAsk('last', 'Emma’s bag had a hole in it.* | She filled it with marbles.* | Then she ran for the bus.', 'What will most likely happen next?', 'She will lose some marbles. | She will find a coin./could | The bag will stay full./against', 'There is a hole, so marbles can fall out.'),
      enAsk('last', 'Tom’s plants need water every day.* | Tom went away for three hot weeks.* | Nobody had a key to his house.*', 'What will most likely happen next?', 'The plants will dry out. | Tom’s plants will win a prize./against | A friend will water them./against', 'It is hot, and nobody can get in to water them.')].map(s => [s]),
  ],
  tell: 'Tell a grown-up how clues can tell you what the text does not say.', tellSoon: 'Tell a grown-up what a clue is.',
  parent: enParent('有些事文章不直接说，要把两三个线索合起来，再加上自己知道的，推出来。推出来以后要回头查：每条线索都对得上吗？', '看图画书或动画片时停一下，问「你怎么知道他在生气？哪些地方告诉你的？」', '他能说出两个线索，不只说一个答案。'),
});

// ---------- Guess a new word ----------
const enNew = (word, text, choices) => [enLine('near', `What does “${word}” mean?`, text), enSeen(enAsk('swap', text, `“${word[0].toUpperCase() + word.slice(1)}” means`, choices))];
const EN_GUESS = englishLesson({
  id: 'en-guess', subject: 'reading', name: 'Guess a new word', zh: '从前后文猜词的意思', minutes: 7,
  helps: ['mt_WZnwITSWr8'], asks: enMissed('word'),
  picture: enPicture('#eadcf5', '#1d2f3f', enText(80, 48, 22, 'a ? hat') + enText(80, 84, 24, 'huge!', 'fill="#b4501a"')),
  lines: {
    'watch-0': 'Here is a word that you may not know. You can often work it out.', 'watch-1': 'Cover the word. What could go there? Read what comes before it and after it.', 'watch-2': 'He fell into the pond, and he had to wring out his socks. That helps us.',
    'watch-3': 'So the word may mean very wet. Put that in its place.', 'watch-4': 'Read it all again. It makes sense. So that is what the word means here.', 'watch-5': 'Some words mean more than one thing. So always look at the words around them. Now we will do some together.',
    'step-near': 'Here is a new word. *Tap the sentence that helps you most to work it out.', 'help-near': 'Which sentence gives you a hint about what the new word means?', 'told-near': 'This sentence helps us most.',
    'err-itself': 'The new word is in that sentence. Now look for another one that explains it.', 'err-plain': 'That does not tell us what the word means. Look for a sentence that does.',
    'step-swap': 'Now choose what the word means.', 'help-swap': 'Put each one in the place of the new word. Then read the marked part again.', 'told-swap': 'This one makes sense in the whole text.',
    'err-half': 'That could fit in the one sentence. Now read the sentence that helps us.', 'err-against': 'The text shows that it is not like that. *Read the sentences around the word again.',  'err-looks': 'The two words look a bit alike. But does it make sense here?',
    'step-alone': 'Now try one by yourself. Read what comes before the word and after it.', 'help-alone': 'The part that helps you is marked now. Put each one in the place of the word.', 'told-alone': 'Here is what the word means.',
    'step-next': 'Here is another one. What could go in the place of the word?', 'help-next': 'The part that helps you is marked now. Which one goes with it?', 'told-next': 'This one makes sense with the part that is marked.',
    'step-last': 'You know this word. But it can mean more than one thing. *What does it mean here?', 'help-last': 'The words around it are marked now. What are they about?', 'told-last': 'Here is what it means in this text.',
    'err-elsewhere': 'It can mean that in another place. Does it make sense here?', 'err-mix': 'It never means that. Read the words around it.',
    right: 'Yes, that is right.', end: 'All done for today. Tell a grown-up what you do when you meet a new word.', 'end-soon': 'Good try today. Tell a grown-up where to look when you do not know a word.',
  },
  watch: enShow([
    [['', 'Dad fell into the pond. | He was <b>drenched</b>. | He had to wring out his socks.'], 'A new word: drenched'],
    [['', 'Dad fell into the pond. | He was <b>_____</b>. | He had to wring out his socks.'], 'Cover it. What could go there?'],
    [['', 'Dad fell into the pond.* | He was <b>_____</b>. | He had to wring out his socks.*'], 'These parts help us.'],
    [['', 'Dad fell into the pond. | He was <b>very wet</b>. | He had to wring out his socks.'], 'Try it in its place.'],
    [['drenched = very wet', 'Dad fell into the pond. | He was <b>drenched</b>. | He had to wring out his socks.'], 'It makes sense.'],
    [['<b>bat</b>', 'The <b>bat</b> slept in a cave. | Hit the ball with your <b>bat</b>.'], 'The same word, two meanings'],
  ]),
  together: [
    [enNew('enormous', 'Nan grew an enormous pumpkin./itself | It took four people to lift it.* | She gave it to the school./plain | It was a Tuesday./plain', 'very big | very old/half | very small/against'),
      enNew('ancient', 'This is an ancient tree./itself | It was here long before our town.* | A bird sits in it./plain | We had lunch under it./plain', 'very old | very tall/half | very young/against'),
      enNew('famished', 'Max was famished./itself | He ate six rolls and asked for more.* | His hat was green./plain | The table was round./plain', 'very hungry | very tired/half | not hungry at all/against')],
    [enNew('fragile', 'This cup is fragile./itself | It is white and blue./plain | Mum says that one little knock can break it.* | It has flowers on it./plain', 'easy to break | easy to wash/half | very strong/against'),
      enNew('timid', 'Our new kitten is timid./itself | Her name is Pip./plain | She hides when somebody comes in.* | She has white paws./plain', 'shy | hungry/half | very brave/against'),
      enNew('vanished', 'The coin vanished./itself | Grace had put it in her hand./plain | She looked and looked, but it was not there any more.* | It was her last coin./plain', 'was gone | was shiny/half | got bigger/against')],
    [enNew('gobbled', 'The dog gobbled his dinner./itself | His bowl was empty before I could sit down.* | It is a red bowl./plain | He sleeps next to it./plain', 'ate very fast | ate very slowly/against | sniffed at/half'),
      enNew('peered', 'Tom peered at the tiny letters./itself | He put his nose close to the page and nearly shut his eyes.* | It was a card from Pop./plain | Pop lives on a farm./plain', 'looked hard | cried/half | put a peg on/looks'),
      enNew('soggy', 'The chips were soggy./itself | They had been left out in the rain, and they bent in my hand.* | A seagull looked at them./plain | It had one leg./plain', 'wet and soft | hot and crisp/against | full of soap/looks')],
  ],
  alone: [
    [enAsk('alone', 'The path was <u>slippery</u>. | Ruby slid, and Ben landed on his bottom.* | They both laughed.', '“Slippery” means', 'easy to slide on | full of slippers/looks | dry and rough/against', 'Two people slid on it.'),
      enAsk('alone', 'The bell was <u>deafening</u>. | We put our hands over our ears.* | Then it stopped.', '“Deafening” means', 'very loud | very quiet/against | very pretty/half', 'They cover their ears because of the noise.'),
      enAsk('alone', 'Jack was <u>drowsy</u>. | His eyes shut, and his head dropped on his book.* | It was a good book.', '“Drowsy” means', 'sleepy | cross/half | wide awake/against', 'His eyes shut and his head drops.'),
      enAsk('alone', 'The soup was <u>scorching</u>. | Emma blew on it for a long time.* | It had peas in it.', '“Scorching” means', 'very hot | very cold/against | very salty/half', 'We blow on soup when it is too hot.')].map(s => [s]),
    [enAsk('next', 'Water was <u>scarce</u> that summer. | There was only one bucket for ten horses.* | It did not rain.*', '“Scarce” means', 'hard to find | scary/looks | easy to find/against', 'One bucket for ten horses is not much.'),
      enAsk('next', 'The knight was <u>reluctant</u> to go in. | He stopped at the door and took one step back.* | The dragon said, “Tea?”', '“Reluctant” means', 'not happy | in a hurry/against | too tired/half', 'He stops and steps back.'),
      enAsk('next', 'The crab <u>scuttled</u> over the sand. | Its little legs went so fast that we could not catch it.* | It was orange.', '“Scuttled” means', 'ran with quick little steps | lay very still/against | jumped very high/half', 'Its little legs went very fast.'),
      enAsk('next', 'The old gate was <u>rusty</u>. | It was brown, and it left orange dust on my hands.* | It had stood in the rain for years.*', '“Rusty” means', 'gone brown in the wet | new and shiny/against | made of wood/half', 'Metal gets orange dust on it when it stands in the rain.')].map(s => [s]),
    [enAsk('last', 'The <u>trunk</u> was thick and brown.* | Two children could not reach around it.* | Leaves fell on their heads.*', '“Trunk” here means', 'part of a tree | part of an elephant/elsewhere | a kind of truck/mix', 'Leaves fall from a tree.'),
      enAsk('last', 'The dog gave one loud <u>bark</u>.* | The postman jumped.* | Then the dog licked his hand.', '“Bark” here means', 'the noise of a dog | the outside of a tree/elsewhere | a big bite/mix', 'It is loud, and a dog makes it.'),
      enAsk('last', 'This bag is very <u>light</u>.* | I can lift it with one finger.* | There is only a scarf in it.*', '“Light” here means', 'not heavy | a lamp/elsewhere | very small/mix', 'We can lift it with one finger.'),
      enAsk('last', 'Sam had a <u>cold</u>.* | He sneezed all day.* | He stayed in bed with a hot drink.', '“Cold” here means', 'an illness | not hot/elsewhere | a bad temper/mix', 'He sneezes and stays in bed.')].map(s => [s]),
  ],
  tell: 'Tell a grown-up what you do when you meet a new word.', tellSoon: 'Tell a grown-up where to look when you do not know a word.',
  parent: enParent('遇到不认识的词，先盖住它，读前一句和后一句，想想放个什么词进去才通；放进去再读一遍，通了就是它。有的词不止一个意思，要看用在哪里。', '读书遇到生词先不翻译，问「盖住它，你会放个什么词进去？是哪几个字告诉你的？」', '他会看前后的句子，再说一个放进去读得通的词。'),
});

// ---------- What is it mostly about? ----------
// One sentence does not belong: drag it out of the text
const enOut = (say, ask, text, title, choices) => [enPut(say, ask, [['out', 'Does not belong']], text.split(' | ').map(x => x.endsWith('*') ? [x.slice(0, -1), 'out', null] : [x.split('/')[0], null, x.split('/')[1]]), { tall: true }), enAsk('all', text.replace(/\*/, ''), title, choices)];
const enMain = (say, ask, text, title, choices) => [enLine(say, ask, text), enAsk('all', text.replace(/\*/, ''), title, choices)];
const EN_MAIN = englishLesson({
  id: 'en-main', subject: 'reading', name: 'What is it mostly about?', zh: '这一段主要讲什么', minutes: 7,
  helps: ['mt_aFvsj35QzC', 'mt_zlSoIKPyId', 'mt_OltpfaX7l6', 'mt_sMAcZW6vWM'], asks: enMissed('main'),
  picture: enPicture('#f7dcd0', '#1d2f3f', '<path d="M24 50Q80 -6 136 50Z" fill="#b4501a"/><path d="M80 50V88q0 10 12 6" fill="none" stroke="#1d2f3f" stroke-width="5" stroke-linecap="round"/><g fill="#fff" stroke="#1d2f3f" stroke-width="2.5"><circle cx="40" cy="70" r="9"/><circle cx="60" cy="84" r="9"/><circle cx="108" cy="78" r="9"/><circle cx="128" cy="66" r="9"/></g>'),
  lines: {
    'watch-0': 'What is this text mostly about? Not one bit of it, but all of it.', 'watch-1': 'Ask about every sentence, what does this one tell me? The first one says where they sleep.', 'watch-2': 'The second is about what they eat. The third is about their fur. Those are small parts.',
    'watch-3': 'What do all the parts tell us together? They tell us how koalas live in trees.', 'watch-4': 'What koalas eat is too small. It fits only one sentence. Animals is too big. The text is only about koalas.', 'watch-5': 'So test your answer on every sentence. It must fit them all. Now we will do some together.',
    'step-key': '*One sentence tells us what all of the text is about. Tap it.', 'help-key': 'Which sentence do all the others tell us more about?', 'told-key': 'This is it. The others tell us more about it.', 'err-part': 'That is only one part. Which sentence is about all the parts?',
    'step-odd': 'One sentence does not belong here. *Drag it out.', 'help-odd': 'Most of the sentences are about the same thing. Which one is not?', 'told-odd': 'This one does not belong. The others are all about one thing.', 'err-belongs': 'That one belongs. It is about the same thing as most of the others.',
    'step-turn': '*In this story, one sentence changes everything. Tap it.', 'help-turn': 'Look at the end. Which sentence made things turn out that way?', 'told-turn': 'This is where the story changes.', 'err-before': 'That is only how it begins. What happens then?', 'err-after': 'That comes after the big change. What made it happen?',
    'step-all': 'Now choose the one that fits the whole text.', 'help-all': 'Test each one. Does it fit the beginning, the middle and the end?', 'told-all': 'This one fits the whole text.',
    'err-small': 'That is only one small part. What do the other sentences tell us?', 'err-wide': 'That is too big. The text tells us only about one part of that.', 'err-not-there': 'The text does not tell us that.',
    'step-alone': 'Now try one by yourself. What is the text mostly about?', 'help-alone': '*Take one answer. *Count the sentences that it fits. Then try the next answer.', 'told-alone': 'This one fits every sentence.',
    'step-next': 'Here is a story. Which title fits all of it?', 'help-next': 'A good title fits the beginning and the end. Try each one.', 'told-next': 'This title fits the whole story.',
    'step-last': 'Here is the last one. What does the writer most want to tell us?', 'help-last': 'Put it all together. What does the writer want us to know or to do?', 'told-last': 'All the sentences help to say this.',
    right: 'Yes, that is right.', end: 'All done for today. Tell a grown-up how you find out what a text is mostly about.', 'end-soon': 'Good try today. Tell a grown-up what a text you read today was mostly about.',
  },
  watch: enShow([
    [['What is it mostly about?', 'Koalas sleep high up in the branches. | They eat the leaves around them. | Their thick fur is a cushion on hard wood.'], 'All of it, not one bit'],
    [['What is it mostly about?', 'Koalas sleep high up in the branches.* | They eat the leaves around them. | Their thick fur is a cushion on hard wood.'], 'where they sleep'],
    [['What is it mostly about?', 'Koalas sleep high up in the branches. | They eat the leaves around them.* | Their thick fur is a cushion on hard wood.*'], 'what they eat, what fur does'],
    [['<b>how koalas live in trees</b>', 'Koalas sleep high up in the branches.* | They eat the leaves around them.* | Their thick fur is a cushion on hard wood.*'], 'All the parts together'],
    [['', '<s>what koalas eat</s> too small | <s>animals</s> too big | <b>how koalas live in trees</b> just right'], 'Too small, too big, just right'],
    [['<b>how koalas live in trees</b>', 'where they sleep <b>✓</b> | what they eat <b>✓</b> | what their fur does <b>✓</b>'], 'It fits them all.'],
  ]),
  together: [
    [enMain('key', 'Which sentence is about all of it?', 'A school garden has many jobs.* | Somebody has to pull out the weeds./part | Somebody has to water the beans./part | Somebody has to chase the hens away./part', 'It is mostly about', 'jobs in a school garden | how to give the beans a drink/small | all the plants in the world/wide'),
      enMain('key', 'Which sentence is about all of it?', 'It has a bell for every stop./part | It has a slide at the back door./part | Our new bus is the best bus in town.* | It even has a shelf for hats./part', 'It is mostly about', 'why the new bus is so good | where you can put your hat/small | how you learn to drive a bus/not-there'),
      enMain('key', 'Which sentence is about all of it?', 'Octopuses are good at hiding.* | They can change their colour./part | They can squeeze into a tiny crack./part | They can look like a rock./part', 'It is mostly about', 'how an octopus hides | what colour an octopus can be/small | all the animals in the sea/wide')],
    [enOut('odd', 'Which sentence does not belong?', 'Pop’s hat keeps the sun off./belongs | He carries eggs in it./belongs | My shoes are too small.* | Once he caught a fish with it./belongs', 'The others are mostly about', 'what Pop’s hat is good for | how Pop once caught a fish/small | the clothes that people wear/wide'),
      enOut('odd', 'Which sentence does not belong?', 'First, wet the dog./belongs | Then rub in the soap./belongs | Cats like to sit in boxes.* | At the end, stand back when he shakes./belongs', 'The others are mostly about', 'how to wash a dog | what a wet dog does at the end/small | why dogs get so dirty/not-there'),
      enOut('odd', 'Which sentence does not belong?', 'Snow fell all night./belongs | In the morning, we could not open the door./belongs | The car was only a white hill./belongs | I have two brothers.*', 'The others are mostly about', 'a night with a lot of snow | a door that did not open/small | how to drive a car in the snow/not-there')],
    [enMain('turn', 'Which sentence changes everything?', 'Ruby wanted to win the pie contest./before | She made a lemon pie and put it by the window./before | Her goat ate it all.* | So Ruby took the goat, and won a prize for best pet./after', 'The best title is', 'A Prize for a Goat | The Lemon Pie by the Window/small | How to Make a Lemon Pie/not-there'),
      enMain('turn', 'Which sentence changes everything?', 'Max did not like his new house./before | It was too quiet./before | Then a ball came over the fence, and somebody shouted, “Can you throw it back?”* | Now Max plays next door every day./after', 'The best title is', 'A Ball Brings a Friend | The House That Was Quiet/small | Max Buys a New Ball/not-there'),
      enMain('turn', 'Which sentence changes everything?', 'The king wore his heavy crown every day./before | His neck was sore./before | Emma made him a crown of paper.* | He never took it off, not even in bed./after', 'The best title is', 'A Better Crown | The King Has a Sore Neck/small | The King Gets a New Bed/not-there')],
  ],
  alone: [
    [enAsk('alone', 'Bees do a dance in their hive. | The dance shows the way to the flowers. | A long dance means that they are far away.', 'It is mostly about', 'what the bees’ dance means | why flowers smell so good to bees/not-there | flowers that are far away/small', 'Every sentence is about the dance and what it tells.'),
      enAsk('alone', 'You can sleep in a tent. | You can sleep in a van. | You can even sleep in a hammock between two trees.', 'It is mostly about', 'places where you can sleep | how to put up a tent/not-there | what it is like to sleep in a van/small', 'Each sentence is about one more place to sleep.'),
      enAsk('alone', 'Long ago, people wrote on clay. | Later, they used feathers and ink. | Now many of us tap on a screen.', 'It is mostly about', 'how writing has changed | where the ink comes from/not-there | how to write with a feather/small', 'Long ago, later, now: it tells how writing changed.'),
      enAsk('alone', 'A camel can go for days without a drink. | It can shut its nose when sand blows. | Its wide feet do not sink in.', 'It is mostly about', 'how a camel can live in the desert | what a camel’s feet look like/small | all the animals that live in hot places/wide', 'No water, sand and soft ground: all of it is about the desert.')].map(s => [s]),
    [enAsk('next', 'Sam wanted to stay up all night. | He made a fort and got his torch. | By eight o’clock he was snoring.', 'The best title is', 'Too Sleepy to Stay Up | Sam Gets His Torch/small | A Whole Night on the Beach/not-there', 'He wants to stay awake, but he sleeps by eight.'),
      enAsk('next', 'The baby cried in the pram. | Dad sang, and Mum danced, but she still cried. | Then the dog sneezed, and she laughed and laughed.', 'The best title is', 'What Made the Baby Laugh? | Mum Does a Funny Dance/small | The Day the Dog Ran Away/not-there', 'Everybody tries to help the baby. In the end, the dog does it.'),
      enAsk('next', 'Tom planted a bean and looked at it every hour. | “Nothing!” he said, and he forgot about it. | In spring, it was taller than he was.', 'The best title is', 'The Slow Bean | Tom Looks Every Hour/small | Tom Eats All His Beans/not-there', 'At first there is nothing. In the end, it is very tall.'),
      enAsk('next', 'Grace was afraid of the big slide. | On Monday she climbed one step, and on Tuesday two. | On Friday she went down with a scream and a grin.', 'The best title is', 'Braver Every Day | A Sunny Monday at the Beach/not-there | One Step on Monday/small', 'She gets a bit braver every day.')].map(s => [s]),
    [enAsk('last', 'Our creek is full of old bags. | The ducks get stuck in them. | Come on Sunday, and bring a pair of gloves.', 'The writer most wants us to', 'help to clean the creek | look at the ducks for a while/not-there | go for a swim in the creek/not-there', 'The bags are bad for the ducks. We should come with gloves.'),
      enAsk('last', 'My brother hums when he eats. | He hums in the bath. | He even hums when he is asleep!', 'The writer most wants to tell us', 'that the brother always hums | that the brother likes to be clean/not-there | that the brother hums at dinner/small', 'He hums in every sentence.'),
      enAsk('last', 'Wear a hat, even when it is cloudy. | Put on sunscreen before you go out. | Play in the shade at noon.', 'The writer most wants us to', 'take care in the sun | stay inside all day long/not-there | wear a hat when there are clouds/small', 'A hat, sunscreen and shade all help in the sun.'),
      enAsk('last', 'The old playground has one swing. | It squeaks, and its seat is cracked. | There are eighty children at our school.', 'The writer most wants to tell us', 'that they need a better playground | that the swing makes a noise/small | that swings are only good for babies/not-there', 'One broken swing is not enough for eighty children.')].map(s => [s]),
  ],
  tell: 'Tell a grown-up how you find out what a text is mostly about.', tellSoon: 'Tell a grown-up what a text you read today was mostly about.',
  parent: enParent('「主要讲什么」要能盖住每一句。只对得上一句的，太小；比文章讲的还多的，太大。选好以后，拿它一句一句地试。', '读完一小段，问「如果只能用一句话告诉别人，你怎么说？」再问「这句话盖得住开头吗？盖得住结尾吗？」', '他说的是整段，不是最好玩的那一小处。'),
});

const READING_LESSONS = [EN_FIND, EN_CLUES, EN_GUESS, EN_MAIN];
if (typeof module !== 'undefined') module.exports = { READING_LESSONS, enLine, enAsk, enSentences, enProof };
