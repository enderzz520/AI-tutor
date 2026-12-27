// The words of the Writing door: six units, all written by us. The screens and the rules are in writing.js.
//
// To add a unit, copy one and change it. Units come up in the order of the list, so keep the kinds taking turns.
//   id      a short name in small letters, never changed later: it is in the children's records
//   kind    'opinion' or 'story'
//   level   1: about 3 sentences. 2: 5 or 6 sentences. 3: two or three paragraphs. `ask` says how much to write
//   title, model: the text to read first. model is a list of parts, 3 to 5 of them. Each part is one card when the text is put in order again,
//           so the order must be clear from the words (First, Second, Then, At last)
//           { job, para, lines: [[sentence, what this sentence does], …] }. job: what the whole part does, from JOBS. para: true where a new paragraph begins
//   topics  what the child can write about. The model must not be one of them.
//     opinion: { ask, sides: [side, side], off: [2 sentences that are true but do not help either side] }
//              side: { say: the words on the button, idea: the idea as a whole sentence, reasons: [3 sentences] }
//     story:   { ask, who: [3], where: [3], problems: [3 that give a story a problem], flat: [2 where nothing goes wrong] }
//              any who goes with any where and any problem
// Australian spelling, short sentences, nothing that a seven-year-old cannot read. Names only from the list in pictures.js.
// test/writing.test.js checks the shape.
const JOBS = {
  idea: 'the idea', reason: 'a reason', both: 'the idea and a reason', end: 'the ending',
  start: 'who and where', trouble: 'the problem', startTrouble: 'who, where and the problem', try: 'what they try',
};
const WRITING_UNITS = [
  { id: 'snail', kind: 'opinion', level: 1, ask: 'Write 3 sentences.', title: 'A Snail for Our Class', model: [
    { job: 'both', lines: [['I think our class should have a pet snail because snails are very quiet.', 'It says the idea. After “because” comes the first reason.']] },
    { job: 'reason', lines: [['Snails also eat old lettuce, so their dinner costs nothing.', 'It gives one more reason. The word “also” tells you that.']] },
    { job: 'end', lines: [['Please help me ask our teacher for a class snail!', 'It ends the writing. It asks the reader to do something.']] },
  ], topics: [
    { ask: 'Should we eat lunch outside every day?', sides: [
      { say: 'Yes, outside!', idea: 'We should eat lunch outside every day.', reasons: ['There is more room outside to sit with friends.', 'Crumbs fall on the grass, not on the carpet.', 'Fresh air helps us feel awake.'] },
      { say: 'No, inside!', idea: 'We should not eat lunch outside every day.', reasons: ['The wind blows our lunch bags away.', 'Ants and flies get into our food.', 'Some days are too hot or too wet.'] },
    ], off: ['My lunch box is blue.', 'Carrots grow under the ground.'] },
    { ask: 'Should we play outside when it rains?', sides: [
      { say: 'Yes, let us out!', idea: 'We should play outside when it rains.', reasons: ['Jumping in puddles is great fun.', 'Boots and raincoats keep us dry.', 'Running around outside helps us sit still later.'] },
      { say: 'No, stay inside!', idea: 'We should stay inside when it rains.', reasons: ['Wet socks feel horrible all day.', 'Wet ground is slippery, so we could fall.', 'We would bring mud into the classroom.'] },
    ], off: ['My pencil case has spots on it.', 'Rain falls from clouds.'] },
  ] },
  { id: 'boot', kind: 'story', level: 1, ask: 'Write 3 sentences.', title: 'The Missing Boot', model: [
    { job: 'startTrouble', lines: [['One windy day at the beach, Max lost his left boot.', 'It tells you who and where. It gives the story a problem, too.']] },
    { job: 'try', lines: [['He looked under every towel and behind every bucket.', 'It tells you what Max does about the problem.']] },
    { job: 'end', lines: [['At last he found it, with a crab fast asleep inside!', 'It ends the story. The problem is over, and there is a surprise.']] },
  ], topics: [
    { ask: 'Write a story about a day when something goes wrong.', who: ['a sleepy wombat', 'a robot who loves jam', 'two noisy cousins'], where: ['at the beach', 'on a train', 'in a toy shop'],
      problems: ['Something important gets lost.', 'A strange noise will not stop.', 'Something big gets stuck.'], flat: ['Everyone has a nice nap.', 'It is a sunny day.'] },
  ] },
  { id: 'cushions', kind: 'opinion', level: 2, ask: 'Write 5 or 6 sentences.', title: 'Cushions for the Book Corner', model: [
    { job: 'idea', lines: [['Our book corner needs some big, soft cushions.', 'It says the idea. Now we know what the writer wants.']] },
    { job: 'reason', lines: [['First, the floor is so hard that our legs get sore.', 'It gives the first reason.']] },
    { job: 'reason', lines: [['Second, cushions would make the corner quiet.', 'It gives the second reason.'], ['Nobody wants to shout when they are sitting on a cloud!', 'It tells you more about the second reason. The cushions feel as soft as a cloud.']] },
    { job: 'end', lines: [['We could make the cushions from old T-shirts.', 'It shows that the idea can really work.'], ['Please bring an old T-shirt from home this week!', 'It ends the writing. It asks the reader to do something.']] },
  ], topics: [
    { ask: 'Should our class keep chickens?', sides: [
      { say: 'Yes, get chickens!', idea: 'Our class should keep chickens.', reasons: ['We could collect the eggs and cook them.', 'We would learn how to look after an animal.', 'Chickens can eat our fruit scraps.'] },
      { say: 'No chickens, please!', idea: 'Our class should not keep chickens.', reasons: ['Somebody has to feed them every weekend.', 'They would cluck while we are reading.', 'Chicken poo is smelly and messy.'] },
    ], off: ['A spider has eight legs.', 'Some chickens are brown.'] },
    { ask: 'Should we bring toys to school on Fridays?', sides: [
      { say: 'Yes, bring toys!', idea: 'We should bring toys to school on Fridays.', reasons: ['We could share our toys and make new friends.', 'Toy day would give us something fun to look forward to.', 'We could tell the class about a special toy.'] },
      { say: 'No, leave them at home!', idea: 'We should not bring toys to school on Fridays.', reasons: ['A special toy could get lost or broken.', 'Children may fight over whose turn it is.', 'We would think about toys and not about our work.'] },
    ], off: ['There are seven days in a week.', 'My teddy sleeps on my bed.'] },
  ] },
  { id: 'cake', kind: 'story', level: 2, ask: 'Write 5 or 6 sentences.', title: 'The Runaway Cake', model: [
    { job: 'start', lines: [['On Saturday, Grace baked a tall pink cake in Grandpa’s kitchen.', 'It tells you who is in the story and where they are.']] },
    { job: 'trouble', lines: [['Then the table wobbled, and the cake began to slide!', 'It gives the story a problem. Now we want to know what happens.']] },
    { job: 'try', lines: [['Grace held out a tray, but the cake bounced right over it.', 'It tells you the first thing Grace tries. Her idea does not work.'], ['Quickly, she made a net with her apron.', 'It tells you the next thing she tries.']] },
    { job: 'end', lines: [['At last the cake landed in it, upside down.', 'The problem is over. The cake is safe.'], ['“Upside-down cake is my favourite!” said Grandpa.', 'It ends the story with something funny.']] },
  ], topics: [
    { ask: 'Write a story about a surprise that causes trouble.', who: ['a very small dragon', 'twins who never agree', 'an old pirate'], where: ['at a school fair', 'in a snowy forest', 'on top of a tall hill'],
      problems: ['The wind blows something away.', 'Something is stuck in a box and wants to get out.', 'A bird has taken the lunch.'], flat: ['Everyone sits down and eats a sandwich.', 'The sky is blue all day.'] },
  ] },
  { id: 'tree', kind: 'opinion', level: 3, ask: 'Write 2 or 3 paragraphs.', title: 'A Fruit Tree for Every School', model: [
    { job: 'idea', para: true, lines: [['I believe every school should plant a fruit tree.', 'It says the idea. Now we know what the writer wants.'], ['One small tree can do two big jobs.', 'It tells you that two reasons are coming.']] },
    { job: 'reason', para: true, lines: [['First, a fruit tree gives us healthy food.', 'It gives the first reason.'], ['If we plant a mandarin tree, we can pick our own snack.', 'It gives an example, so we can see how it helps.']] },
    { job: 'reason', lines: [['Second, looking after a tree teaches us to wait.', 'It gives the second reason.'], ['We would water it every week and watch the flowers turn into fruit.', 'It tells you more about the second reason.']] },
    { job: 'end', para: true, lines: [['A packet of chips is gone in one minute, but a tree can feed children for years.', 'It puts chips next to a tree, to show that a tree is better.'], ['Please help us find a sunny spot and start digging!', 'It ends the writing. It asks the reader to do something.']] },
  ], topics: [
    { ask: 'Should children help to plan a new playground?', sides: [
      { say: 'Yes, ask the children!', idea: 'Children should help to plan a new playground.', reasons: ['Children know which games are the most fun.', 'Children are the ones who will play there every day.', 'We take care of things that we helped to make.'] },
      { say: 'No, leave it to grown-ups!', idea: 'Grown-ups should plan a new playground.', reasons: ['Grown-ups know how to make it safe.', 'Children may argue and never agree on a plan.', 'Planning takes a long time, and children would get bored.'] },
    ], off: ['Our slide is yellow.', 'Some birds sleep in tall trees.'] },
    { ask: 'Should reading be our only homework?', sides: [
      { say: 'Yes, only reading!', idea: 'Reading should be our only homework.', reasons: ['Reading teaches us lots of new words.', 'We can choose a book that we enjoy.', 'A quiet story helps us get ready for bed.'] },
      { say: 'No, not only reading!', idea: 'Reading should not be our only homework.', reasons: ['We need to practise maths at home, too.', 'We need to practise writing at home, too.', 'Doing the same homework every night is boring.'] },
    ], off: ['My favourite book has a red cover.', 'Paper is made from trees.'] },
  ] },
  { id: 'goat', kind: 'story', level: 3, ask: 'Write 2 or 3 paragraphs.', title: 'The Goat in the Lift', model: [
    { job: 'start', para: true, lines: [['Jack and Nan were riding the lift to the top of the library.', 'It tells you who is in the story and where they are.'], ['On floor two, the doors opened and a goat walked in.', 'Something odd happens, so we want to read on.']] },
    { job: 'trouble', para: true, lines: [['The goat looked at the buttons and ate number three.', 'It tells you how the problem begins.'], ['Then the lift stopped with a bump.', 'This is the problem. They are stuck!']] },
    { job: 'try', lines: [['Jack pushed all the other buttons, but nothing happened.', 'It tells you the first thing Jack tries. His idea does not work.'], ['So Nan pulled a feather from her hat, and Jack tickled the goat’s nose.', 'It tells you the next thing they try.'], ['“Ah-choo!” went the goat, and out flew the button.', 'Their idea works! “Ah-choo!” helps us hear the sneeze.']] },
    { job: 'end', para: true, lines: [['Jack pushed the button back into its hole, and up they went.', 'The problem is over.'], ['The goat got off at floor three, because that is where the cookbooks are.', 'It ends the story with something funny.']] },
  ], topics: [
    { ask: 'Write a story about a very strange place.', who: ['a brave snail', 'a shy giant', 'two best friends'], where: ['in a museum at night', 'on a big ship', 'in a city under the sea'],
      problems: ['A machine starts and will not stop.', 'Something tiny becomes very big.', 'Nobody can find the way home.'], flat: ['Everything looks nice and clean.', 'They have a rest and then go home.'] },
  ] },
];

if (typeof module !== 'undefined') module.exports = { JOBS, WRITING_UNITS };
