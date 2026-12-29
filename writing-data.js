// The words of the Writing door: 24 units, all written by us. The screens and the rules are in writing.js.
//
// To add a unit, copy one and change it. Units come up in the order of the list, so keep the kinds taking turns.
//   id      a short name in small letters, never changed later: it is in the children's records
//   kind    'opinion' or 'story'
//   level   1: 4 sentences, one for every box of the plan. 2: 5 or 6 sentences. 3: two or three paragraphs. `ask` says how much to write
//   title, model: the text to read first. model is a list of parts, 3 to 5 of them. Each part is one card when the text is put in order again,
//           so the order must be clear from the words (First, Second, Then, At last)
//           { job, para, lines: [[sentence, what this sentence does], …] }. job: what the whole part does, from JOBS. para: true where a new paragraph begins
//   topics  what the child can write about. The model must not be one of them.
//     opinion: { ask, sides: [side, side], off: [2 sentences that are true but do not help either side] }
//              side: { say: the words on the button, idea: the idea as a whole sentence, reasons: [3 sentences] }
//     story:   { ask, who: [3], where: [3], problems: [3 that give a story a problem], flat: [2 where nothing goes wrong] }
//              any who goes with any where and any problem
//   drill   the little practice before it, from DRILLS in writing-drills.js. After a grown-up filled in the table, that one is used instead
//   own     1: the child finds the second reason alone. 2: nothing to pick, so there are no reasons, problems, off and flat
//   stage   missing: a text to read, reasons and first words are given (units 1 to 10). 2: only the prompt and three hints (11 to 18).
//           3: like the test, only a prompt or a picture, with a clock for those who want it (19 to 24). These two have no title, model and topics, but
//     prompt, hints (stage 2), picture (some of stage 3, from WRITING_PICTURES)
//     sample: [[job, paragraph], …] and notice: one way to do it, only shown when the child has finished
// Australian spelling, short sentences, nothing that a seven-year-old cannot read. Names only from the list in pictures.js.
// test/writing.test.js checks the shape.
const JOBS = {
  idea: 'the idea', reason: 'a reason', both: 'the idea and a reason', end: 'the ending',
  start: 'who and where', trouble: 'the problem', startTrouble: 'who, where and the problem', try: 'what they try',
};
const WRITING_UNITS = [
  { id: 'snail', kind: 'opinion', level: 1, drill: 'join', ask: 'Write 4 sentences.', title: 'A Snail for Our Class', model: [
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
  { id: 'boot', kind: 'story', level: 1, drill: 'detail', ask: 'Write 4 sentences.', title: 'The Missing Boot', model: [
    { job: 'startTrouble', lines: [['One windy day at the beach, Max lost his left boot.', 'It tells you who and where. It gives the story a problem, too.']] },
    { job: 'try', lines: [['He looked under every towel and behind every bucket.', 'It tells you what Max does about the problem.']] },
    { job: 'end', lines: [['At last he found it, with a crab fast asleep inside!', 'It ends the story. The problem is over, and there is a surprise.']] },
  ], topics: [
    { ask: 'Write a story about a day when something goes wrong.', who: ['a sleepy wombat', 'a robot who loves jam', 'two noisy cousins'], where: ['at the beach', 'on a train', 'in a toy shop'],
      problems: ['Something important gets lost.', 'A strange noise will not stop.', 'Something big gets stuck.'], flat: ['Everyone has a nice nap.', 'It is a sunny day.'] },
  ] },
  { id: 'cushions', kind: 'opinion', level: 2, drill: 'example', ask: 'Write 8 sentences.', title: 'Cushions for the Book Corner', model: [
    { job: 'idea', lines: [['Our book corner needs some big, soft cushions.', 'It says the idea. Now we know what the writer wants.'], ['It is a lovely place, but nobody stays there for long.', 'It tells you that something is wrong with the corner now.']] },
    { job: 'reason', lines: [['First, the floor is so hard that our legs get sore.', 'It gives the first reason.'], ['We wriggle about and lose our place on the page.', 'It tells you more about the first reason. We can see what happens.']] },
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
  { id: 'cake', kind: 'story', level: 2, drill: 'words', ask: 'Write 8 sentences.', title: 'The Runaway Cake', model: [
    { job: 'start', lines: [['On Saturday, Grace baked a tall pink cake in Grandpa’s kitchen.', 'It tells you who is in the story and where they are.'], ['It had five layers and a sugar frog on top.', 'It helps us see the cake.']] },
    { job: 'trouble', lines: [['Then the table wobbled, and the cake began to slide!', 'It gives the story a problem. Now we want to know what happens.'], ['It zoomed out of the door and down the hill.', 'It makes the problem bigger.']] },
    { job: 'try', lines: [['Grace held out a tray, but the cake bounced right over it.', 'It tells you the first thing Grace tries. Her idea does not work.'], ['Quickly, she made a net with her apron.', 'It tells you the next thing she tries.']] },
    { job: 'end', lines: [['At last the cake landed in it, upside down.', 'The problem is over. The cake is safe.'], ['“Upside-down cake is my favourite!” said Grandpa.', 'It ends the story with something funny.']] },
  ], topics: [
    { ask: 'Write a story about a surprise that causes trouble.', who: ['a very small dragon', 'twins who never agree', 'an old pirate'], where: ['at a school fair', 'in a snowy forest', 'on top of a tall hill'],
      problems: ['The wind blows something away.', 'Something is stuck in a box and wants to get out.', 'A bird has taken the lunch.'], flat: ['Everyone sits down and eats a sandwich.', 'The sky is blue all day.'] },
  ] },
  { id: 'tree', kind: 'opinion', level: 3, drill: 'marks', ask: 'Write 3 paragraphs.', title: 'A Fruit Tree for Every School', model: [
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
  { id: 'goat', kind: 'story', level: 3, drill: 'open', ask: 'Write 3 paragraphs.', title: 'The Goat in the Lift', model: [
    { job: 'start', para: true, lines: [['Jack and Nan were riding the lift to the top of the library.', 'It tells you who is in the story and where they are.'], ['On floor two, the doors opened and a goat walked in.', 'Something odd happens, so we want to read on.']] },
    { job: 'trouble', para: true, lines: [['The goat looked at the buttons and ate number three.', 'It tells you how the problem begins.'], ['Then the lift stopped with a bump.', 'This is the problem. They are stuck!']] },
    { job: 'try', lines: [['Jack pushed all the other buttons, but nothing happened.', 'It tells you the first thing Jack tries. His idea does not work.'], ['So Nan pulled a feather from her hat, and Jack tickled the goat’s nose.', 'It tells you the next thing they try.'], ['“Ah-choo!” went the goat, and out flew the button.', 'Their idea works! “Ah-choo!” helps us hear the sneeze.']] },
    { job: 'end', para: true, lines: [['Jack pushed the button back into its hole, and up they went.', 'The problem is over.'], ['The goat got off at floor three, because that is where the cookbooks are.', 'It ends the story with something funny.']] },
  ], topics: [
    { ask: 'Write a story about a very strange place.', who: ['a brave snail', 'a shy giant', 'two best friends'], where: ['in a museum at night', 'on a big ship', 'in a city under the sea'],
      problems: ['A machine starts and will not stop.', 'Something tiny becomes very big.', 'Nobody can find the way home.'], flat: ['Everything looks nice and clean.', 'They have a rest and then go home.'] },
  ] },
  // Fewer things are given: own 1, no first words and only one reason to pick. own 2, nothing to pick
  { id: 'pyjamas', kind: 'opinion', level: 3, own: 1, drill: 'close', ask: 'Write 3 paragraphs.', title: 'Pyjama Day Every Month', model: [
    { job: 'idea', para: true, lines: [['Our school should have a pyjama day every month.', 'It says the idea. Now we know what the writer wants.'], ['It would be warm, fun and free.', 'It tells you quickly why the idea is good.']] },
    { job: 'reason', para: true, lines: [['First, pyjamas are the softest clothes in the world.', 'It gives the first reason.'], ['It is easy to sit still when nothing is tight or itchy.', 'It tells you how soft clothes help at school.']] },
    { job: 'reason', lines: [['Second, nobody needs to buy anything new.', 'It gives the second reason.'], ['A costume can cost a lot, but everyone has something to sleep in.', 'It puts a costume next to pyjamas, to show that pyjamas are better.']] },
    { job: 'end', para: true, lines: [['Some people say that we would feel sleepy.', 'It tells you what other people think.'], ['I say we would be the happiest sleepyheads in town, so please say yes!', 'It answers them, and it asks the reader to say yes.']] },
  ], topics: [
    { ask: 'Should every classroom have a quiet corner?', sides: [
      { say: 'Yes, we need one!', idea: 'Every classroom should have a quiet corner.', reasons: ['We could calm down there when we feel cross.', 'It would be a good place to read.', 'Some children need a rest from noise.'] },
      { say: 'No, we do not!', idea: 'Classrooms do not need a quiet corner.', reasons: ['It would take up space that we need.', 'Everyone would want to use it at once.', 'We can go to the library when we want quiet.'] },
    ], off: ['Our classroom door is green.', 'A corner is where two walls meet.'] },
    { ask: 'Should children choose what is for dinner?', sides: [
      { say: 'Yes, let us choose!', idea: 'Children should choose what is for dinner.', reasons: ['We would eat more if we liked the food.', 'Choosing would teach us how to plan a meal.', 'Mum and Dad would not have to think of ideas every night.'] },
      { say: 'No, grown-ups should!', idea: 'Grown-ups should choose what is for dinner.', reasons: ['Children might pick chips every single night.', 'Grown-ups know which foods help us grow.', 'Brothers and sisters would argue about it.'] },
    ], off: ['There are six chairs at our table.', 'Some plates are round.'] },
  ] },
  { id: 'kite', kind: 'story', level: 3, own: 1, drill: 'talk', ask: 'Write 3 paragraphs or more.', title: 'The Kite That Would Not Land', model: [
    { job: 'start', para: true, lines: [['Emma’s new kite was shaped like a hungry shark.', 'It tells you who is in the story. We want to know what the kite will do.'], ['On the first windy day, she ran to the park with her brother Ben.', 'It tells you when and where the story happens.']] },
    { job: 'trouble', para: true, lines: [['The shark shot up into the sky and pulled so hard that Emma’s boots began to slide.', 'It gives the story a problem.'], ['“It wants to go to the sea!” she yelled.', 'Emma talks. Now we know how she feels.']] },
    { job: 'try', lines: [['First, Ben grabbed Emma’s jumper, but they both slid across the grass.', 'It tells you what they try. It does not work.'], ['Then Emma let out more string, and the shark went soft and slow.', 'It tells you the next thing they try. This one works!']] },
    { job: 'end', para: true, lines: [['It floated down and landed on top of the slide.', 'The problem is over.'], ['“Next time,” said Ben, “can we get a kite shaped like a snail?”', 'It ends the story with something funny.']] },
  ], topics: [
    { ask: 'Write a story about something that will not do what it is told.', who: ['a very tidy witch', 'three hungry mice', 'a boy who talks to trees'], where: ['at the swimming pool', 'in a school kitchen', 'on a farm'],
      problems: ['A broom starts to sweep everything away.', 'A door will not open, and it is nearly dark.', 'A little cloud follows them and rains on them.'], flat: ['They say hello to a friend.', 'Lunch is ready on time.'] },
  ] },
  { id: 'bikes', kind: 'opinion', level: 3, own: 2, drill: 'para', ask: 'Write 3 paragraphs or more.', title: 'Let Us Ride to School', model: [
    { job: 'idea', para: true, lines: [['More children should ride bikes to school.', 'It says the idea. Now we know what the writer wants.'], ['It is good for us, and it is good for our street.', 'It tells you that two reasons are coming.']] },
    { job: 'reason', para: true, lines: [['First, riding wakes up your body and your brain.', 'It gives the first reason.'], ['When I ride, I am ready to work, but when I sit in the car, I just yawn.', 'It gives an example from the writer’s own life.']] },
    { job: 'reason', lines: [['Second, more bikes would mean fewer cars at the school gate.', 'It gives the second reason.'], ['For example, lots of bikes can fit in the space of one car.', 'It gives an example, so we can see how it helps.']] },
    { job: 'end', para: true, lines: [['Of course, we must wear helmets and ride with a grown-up.', 'It thinks about what might worry the reader.'], ['So pump up your tyres and roll to school with us!', 'It ends the writing. It asks the reader to do something.']] },
  ], topics: [
    { ask: 'Should we have a longer lunch break?', sides: [
      { say: 'Yes, make it longer!', idea: 'We should have a longer lunch break.' },
      { say: 'No, keep it the same!', idea: 'We should not have a longer lunch break.' },
    ] },
    { ask: 'Which is the better pet, a cat or a dog?', sides: [
      { say: 'A cat!', idea: 'A cat is a better pet than a dog.' },
      { say: 'A dog!', idea: 'A dog is a better pet than a cat.' },
    ] },
  ] },
  { id: 'thief', kind: 'story', level: 3, own: 2, drill: 'vary', ask: 'Write 3 paragraphs or more.', title: 'The Sandwich Thief', model: [
    { job: 'start', para: true, lines: [['Every day, somebody stole Tom’s sandwich from the bag hooks.', 'It tells you who and where. It gives us a mystery straight away.'], ['On Monday it was cheese, and on Tuesday it was egg.', 'It gives us details, and they are funny.']] },
    { job: 'trouble', para: true, lines: [['By Wednesday, Tom’s tummy was roaring like a lion.', 'It shows us how bad the problem is.'], ['He had to catch the thief!', 'A short sentence. It tells us what Tom wants.']] },
    { job: 'try', lines: [['First, he hid behind the coats, but he sneezed and scared the thief away.', 'It tells you the first thing Tom tries. It does not work.'], ['Next, he tied a tiny bell to his lunch bag.', 'It tells you the next thing he tries.'], ['When it rang, Tom raced outside and saw a magpie with a beak full of cheese.', 'His idea works! We find out who did it.']] },
    { job: 'end', para: true, lines: [['“So it was you!” laughed Tom.', 'The problem is over. We know how Tom feels.'], ['Now he zips up his bag, and the magpie has to find its own lunch.', 'It ends the story. It tells us what is different now.']] },
  ], topics: [
    { ask: 'Write a story about a mystery.', who: ['a duck who solves crimes', 'two clever sisters', 'a boy with a very good nose'], where: ['in a library', 'at a camping ground', 'in a cake shop'] },
  ] },
  // Only the prompt and three hints
  { id: 'season', kind: 'opinion', level: 3, stage: 2, drill: 'spell', ask: 'Write 3 paragraphs or more.', prompt: 'Which season is the best? Tell us why.',
    hints: ['Pick one season. What can you do then that you cannot do at other times?', 'Close your eyes. What can you see, hear and smell?', 'Somebody likes another season better. What would you say to them?'],
    sample: [['idea', 'I like summer best because it is sunny and fun.'], ['reason', 'First, we can swim in summer. I go to the pool with my cousins, and we play sharks. The water is cool, and everyone smells like sunscreen.'],
      ['reason', 'Also, the days are long in summer. We can ride our bikes after dinner because it is still light.'], ['end', 'Some people like winter because it is cosy. But you cannot swim outside in winter, so I think summer is the best.']],
    notice: 'This writer gives a reason, and then tells us more about it.' },
  { id: 'parcel', kind: 'story', level: 3, stage: 2, drill: 'detail', ask: 'Write 3 paragraphs or more.', prompt: 'A box comes to your door. Something inside it is moving. Write the story.',
    hints: ['Who finds the box? What do they hear, see or smell?', 'What goes wrong when the box is opened?', 'How do they fix it? How do they feel at the end?'],
    sample: [['start', 'Bump. Bump. Bump. The box on our doormat was hopping.'], ['trouble', '“Did you order a kangaroo?” I asked Dad. He shook his head. I lifted one corner, and a hundred rubber balls burst out! They bounced down the hall, over the cat and into the soup.'],
      ['try', 'Dad chased them with a saucepan. I shut all the doors. At last the balls stopped, but the cat sat on the biggest one and would not move.'], ['end', 'At the bottom of the box was a note. “Happy birthday! Love, Nan. P.S. Open this outside.”']],
    notice: 'We hear the box before we see it. That makes us want to read on.' },
  { id: 'jobs', kind: 'opinion', level: 3, stage: 2, drill: 'example', ask: 'Write 3 paragraphs or more.', prompt: 'Should every child have a job to do at home? Tell us what you think.',
    hints: ['Which jobs could a child do? Which jobs are too hard?', 'Who does it help? How does it help them?', 'Think of a time when you helped at home. Use it as an example.'],
    sample: [['idea', 'Yes, every child should have a job at home. A family is a team, and nobody in a team just sits on the grass.'], ['reason', 'First, jobs teach us things. I feed our fish, so I know how much food is too much. One day I will have to look after a whole house!'],
      ['reason', 'Another reason is that jobs give Mum and Dad a rest. When I set the table, Dad has time to tell a joke while he cooks.'], ['end', 'Some jobs are too hard for children, like using a hot oven. But anybody can match socks! Pick one small job tonight and see how good it feels.']],
    notice: 'The examples come from the writer’s own home. That makes them easy to believe.' },
  { id: 'lost', kind: 'story', level: 3, stage: 2, drill: 'feel', ask: 'Write 3 paragraphs or more.', prompt: 'Write a story about somebody who gets lost.',
    hints: ['Where are they going, and who is with them?', 'When do they know that they are lost? What does it feel like?', 'Who or what helps them find the way?'],
    sample: [['start', 'Ruby only stopped for one second to look at the pink jellyfish.'], ['trouble', 'When she turned around, Dad was gone. The room was full of legs, but none of them were Dad’s. Ruby’s tummy did a flip.'],
      ['try', 'She wanted to run. Instead, she stood very still, just as Dad had told her. She counted the jellyfish to stay calm. One, two, three …'], ['end', '“Sixteen!” said a voice behind her. “I counted sixteen, too.” Ruby grabbed Dad’s hand and did not let go until they got to the car.']],
    notice: '“Ruby’s tummy did a flip” shows us that she is scared. The writer does not have to say it.' },
  { id: 'city', kind: 'opinion', level: 3, stage: 2, drill: 'join', ask: 'Write 3 paragraphs or more.', prompt: 'Is it better to live in the city or in the country? Tell us why.',
    hints: ['Pick one. You can pick it even if you do not live there.', 'What could you do there every day?', 'What is good about the other place? Why is yours still better?'],
    sample: [['idea', 'I would pick the country, even though I live in the city.'], ['reason', 'In the country there is room for everything. You could build a cubby as big as a bus, and nobody would tell you to move it. In my street, the only place to ride is our driveway.'],
      ['reason', 'The country has better nights, too. When we stayed on my uncle’s farm, I saw so many stars that I gave up counting. At home I can see four.'], ['end', 'The city does have more shops. But you cannot toast marshmallows in a shop, can you?']],
    notice: 'This writer is fair. The ending says one good thing about the city, and then answers it.' },
  { id: 'tiny', kind: 'story', level: 3, stage: 2, drill: 'open', ask: 'Write 3 paragraphs or more.', prompt: 'You wake up and you are as small as an ant. Write the story.',
    hints: ['What do you see first? What looks huge now?', 'What do you want, and what is in your way?', 'Do you get big again? How?'],
    sample: [['start', 'My pillow was a mountain.'], ['trouble', 'I slid down it and landed on the carpet, which came up to my chin. My slippers looked like two furry buses. Then I heard a roar. It was not a lion. It was the vacuum cleaner!'],
      ['try', 'I ran as fast as my tiny legs could go. The wind pulled at my hair. I jumped onto a toy car, pushed off from the wall and rolled under the bed.'], ['end', 'The roaring stopped. The dust made my nose tickle, and I sneezed. BOING! I was big again, and I was stuck under the bed.']],
    notice: 'The first sentence is very short, and it gives us a surprise.' },
  { id: 'town', kind: 'opinion', level: 3, stage: 2, drill: 'persuade', ask: 'Write 3 paragraphs or more.', prompt: 'What is one thing that every town should have? Make people agree with you.',
    hints: ['Think of a place or a thing that you love. It can be silly or serious.', 'Who would use it? What would they do there?', 'End with a line that makes people say yes.'],
    sample: [['idea', 'Every town should have a giant slide that goes all the way to the shops.'], ['reason', 'First, nobody would moan about going shopping. My little brother cries when Mum says “shops”, but he would be the first one on the slide.'],
      ['reason', 'Second, slides do not need petrol. You just sit down and let go.'], ['end', 'You may be thinking, “How do we get back up?” Easy! We walk, and then we have earned an ice cream. Vote for the slide!']],
    notice: 'The writer guesses what the reader will ask, and answers it.' },
  { id: 'key', kind: 'story', level: 3, stage: 2, drill: 'talk', ask: 'Write 3 paragraphs or more.', prompt: 'Write a story that has a key in it.',
    hints: ['Where is the key, and who finds it?', 'What does it open? Is that good or bad?', 'What is different at the end?'],
    sample: [['start', 'The key was in my porridge.'], ['trouble', 'It was gold, and it was no bigger than a bean. I tried it in the front door, the piano and Dad’s old suitcase. It did not fit.'],
      ['try', 'Then I saw a tiny door behind the fridge. Click! The key turned.\n“At last!” said a voice by my foot. It was a mouse in a blue coat. “I have been locked out since Tuesday.”'],
      ['end', '“How did your key get into my porridge?” I asked.\nThe mouse went pink. “I dropped it in the oats when I was having a snack,” he said.\nNow he has his own bowl, and nobody loses any keys.']],
    notice: 'The story begins with a puzzle. The last paragraph gives us the answer.' },
  // Like the test
  { id: 'film', kind: 'opinion', level: 3, stage: 3, drill: 'marks', ask: 'Persuade people to agree with you.', prompt: 'Which is better, reading a book or watching a film?',
    sample: [['idea', 'Books are better than films. I love films, but a book wins every time.'], ['reason', 'In a book, I am the one who makes the pictures. When I read about a dragon, my dragon has purple spots and smells like toast. In a film, everybody gets the same dragon.'],
      ['reason', 'A book also waits for you. If I need a drink, I just put in a bookmark. When I get up in the middle of a film, I miss the best part, and my cousin will not tell me what happened.'], ['reason', 'Another good thing is that you can take a book anywhere. I have read one in a tent, on a bus and up a tree.'],
      ['end', 'Some people say that films are more exciting. I think they have not found the right book yet. Go to the library this week and look for yours!']],
    notice: 'Every paragraph has one reason, and something from real life to prove it.' },
  { id: 'door', kind: 'story', level: 3, stage: 3, drill: 'para', ask: 'Write a narrative (a story) about it.', prompt: 'Look at the picture.', picture: 'door',
    sample: [['start', 'Sam had climbed this tree a hundred times. He had never seen the door before.'], ['trouble', 'It was small and round, and yellow light came from under it. Sam knocked.\n“Go away,” said a grumpy voice. “I am trying to finish the moon.”\nSam pushed the door open. Inside, an old owl was painting a big white circle. “It has to be up by tonight,” she sniffed, “and I have run out of silver.”'],
      ['try', 'Sam looked in his pockets. He found some string, a shell and the shiny paper from his chocolate. “Will this help?” he asked. They rubbed and rubbed until the moon began to glow.'], ['end', 'That night, Sam looked out of his window. The moon was full and bright. If you looked very closely, one little patch still said “milk chocolate”.']],
    notice: 'The chocolate paper comes back at the end. Good stories often do that.' },
  { id: 'zoo', kind: 'opinion', level: 3, stage: 3, drill: 'vary', ask: 'Persuade people to agree with you.', prompt: 'Some people say that animals should not live in zoos. What do you think?',
    sample: [['idea', 'I think zoos are a good idea, but only if they are good zoos.'], ['reason', 'First, some animals would be gone without them. When there are only a few left in the wild, a zoo can keep them safe and help them have babies.'],
      ['reason', 'Zoos also teach us to care. Before I saw a real giraffe, I did not think about giraffes at all. Now I know how gently they eat, and I want to save the trees that they need.'], ['reason', 'Some people say that cages are cruel. They are right about tiny cages! An animal needs space to run, places to hide and something to do all day.'],
      ['end', 'So let’s keep the good zoos and make them even better. The animals cannot ask us for help, so we have to ask for them.']],
    notice: 'The writer does not just say yes or no. They tell us when zoos are good and when they are not.' },
  { id: 'crash', kind: 'story', level: 3, stage: 3, drill: 'spell', ask: 'Who hears it? What happens next?', prompt: 'Write a narrative (a story) that begins with a loud noise.',
    sample: [['start', 'CRASH! Every plate in the café jumped.\nGrace put down her milkshake and looked at Grandpa. Grandpa looked at the kitchen door. A river of pancake mix was coming out from under it.'], ['trouble', '“Help!” called the cook. “The mixer will not stop!” Grace ran in. The mixer was spinning around the kitchen like a wild horse and spitting at the walls. A blob of batter hit the clock and slid down to six. The cook pressed the red button, but it came off in his hand.'],
      ['try', 'Grace thought hard. What did every machine need? Power! She got down on her tummy and slid across the slippery floor. The mixer jumped over her, bumped into the fridge and bounced off the oven. Grace stretched out her arm as far as it would go and found the switch on the wall. Click! The mixer gave a little cough and stopped.'], ['end', 'Nobody spoke. Then Grandpa wiped his glasses and picked up a frying pan. “Well,” he said, “who wants pancakes?”\nEverybody put up a hand.']],
    notice: 'Short sentences like “Nobody spoke.” make us stop and listen.' },
  { id: 'land', kind: 'opinion', level: 3, stage: 3, drill: 'persuade', ask: 'What should go here? Persuade the town to agree with you.', prompt: 'This spot is empty.', picture: 'land',
    sample: [['idea', 'Our town should turn this empty spot into a garden where anyone can grow food.'], ['reason', 'First, it would feed people. One small packet of seeds can grow more beans than my family can eat. We could put the extra food in a box by the gate for anyone who needs it.'],
      ['reason', 'Second, a garden helps people to meet. My neighbour is eighty, and she knows everything about pumpkins. I can dig fast. We would be a great team.'], ['reason', 'Some people want a car park instead. But a car park is only a place to leave your car. A garden is a place where you want to stay.'],
      ['end', 'Please do not fill this land with cars. Give us some shovels, and come back in spring!']],
    notice: 'The writer puts a car park next to a garden, to show that a garden is better.' },
  { id: 'prints', kind: 'story', level: 3, stage: 3, drill: 'feel', ask: 'Write a narrative (a story) about it.', prompt: 'Look at the picture.', picture: 'prints',
    sample: [['start', 'The footprints were as long as Jack’s surfboard. They went past the bucket, across the wet sand and behind the tallest hill.'], ['trouble', '“It could be a dinosaur,” whispered Jack.\n“Dinosaurs are all gone,” said Emma, but she held his hand.\nThey crept up the hill on their tummies. On the other side sat a giant with his knees under his chin. “I built a sandcastle,” he sobbed, “and everyone ran away.”'],
      ['try', 'Jack looked up. The castle was bigger than his school. It had towers and a bridge, but it had no flag. He pulled off his red towel and held it up. “I think it needs this,” he said.'], ['end', 'The giant stopped crying. By lunchtime, every child on the beach was inside the castle, and the giant was learning to play hide-and-seek. He was not very good at it.']],
    notice: 'When somebody new talks, the writer starts a new line.' },
];

// Pictures to write about
const WRITING_PICTURES = {
  door: `<svg viewBox="0 0 600 340" role="img" aria-label="A big tree at night. There is a small round door in it with light around it, and a ladder."><rect width="600" height="340" fill="#26345a"/><g fill="#fff3c4"><circle cx="60" cy="50" r="3"/><circle cx="140" cy="100" r="2.5"/><circle cx="90" cy="170" r="2.5"/><circle cx="520" cy="60" r="3"/><circle cx="560" cy="140" r="2.5"/><circle cx="470" cy="110" r="2.5"/></g>
    <path d="M0 290Q300 262 600 290V340H0Z" fill="#33583f"/><path d="M226 300Q262 240 250 130L200 80L214 70L262 106L282 40H318L330 106L392 66L402 78L352 136Q342 240 382 300Q300 286 226 300Z" fill="#6b4730" stroke="#1d2f3f" stroke-width="4"/>
    <g fill="#3f7d4f" stroke="#1d2f3f" stroke-width="4"><path d="M150 96a46 46 0 0 1 20-78a56 56 0 0 1 96-14a60 60 0 0 1 104 4a50 50 0 0 1 84 46a40 40 0 0 1-22 60q-40 14-70-14q-30 24-62 2q-34 24-64-2q-40 24-86-4Z"/></g>
    <circle cx="301" cy="190" r="46" fill="#ffe38a" opacity=".35"/><circle cx="301" cy="190" r="33" fill="#c9823e" stroke="#ffe38a" stroke-width="7"/><path d="M301 160V220M286 163V217M316 163V217" stroke="#8a5527" stroke-width="3"/><circle cx="322" cy="192" r="4" fill="#ffd65c" stroke="#1d2f3f" stroke-width="2"/>
    <path d="M284 302L290 228M322 302L316 228M285 288H321M287 270H320M288 252H318M290 236H317" fill="none" stroke="#e0b67a" stroke-width="6" stroke-linecap="round"/></svg>`,
  land: `<svg viewBox="0 0 600 340" role="img" aria-label="An empty spot between houses, with a fence and a sign with a question mark."><rect width="600" height="340" fill="#cfe8f5"/><circle cx="520" cy="54" r="28" fill="#ffd65c"/><path d="M0 200H600V340H0Z" fill="#c9b27c"/>
    <g stroke="#1d2f3f" stroke-width="4" stroke-linejoin="round"><path d="M14 206V116L74 70L134 116V206Z" fill="#ef8a78"/><path d="M466 206V126L526 84L586 126V206Z" fill="#8fbcd8"/><path d="M34 134h28v28h-28ZM486 142h28v28h-28Z" fill="#fff6dc"/><path d="M82 206v-50h30v50ZM538 206v-46h28v46Z" fill="#8a5a2b"/></g>
    <g stroke="#8a6410" stroke-width="7" stroke-linecap="round"><path d="M150 176V214M200 176V214M250 176V214M350 176V214M400 176V214M450 176V214M142 186H458M142 202H458"/></g>
    <path d="M300 250V150" stroke="#6b4730" stroke-width="10"/><rect x="246" y="92" width="108" height="76" rx="8" fill="#fffdf6" stroke="#1d2f3f" stroke-width="4"/><text x="300" y="150" text-anchor="middle" font-family="Edu SA Beginner" font-size="58" font-weight="700" fill="#1d2f3f">?</text>
    <g fill="#8f7a48"><ellipse cx="130" cy="280" rx="34" ry="8"/><ellipse cx="430" cy="300" rx="44" ry="9"/></g><g stroke="#4c8a48" stroke-width="5" stroke-linecap="round" fill="none"><path d="M200 300q2-18-8-26M200 300q2-20 10-28M372 262q0-14-8-20M372 262q2-16 10-22M520 292q0-16-8-22M520 292q2-16 10-24"/></g></svg>`,
  prints: `<svg viewBox="0 0 600 340" role="img" aria-label="A beach. Huge footprints go past a small bucket and behind a sand hill."><rect width="600" height="340" fill="#bfe3f4"/><circle cx="90" cy="56" r="28" fill="#ffd65c"/><path d="M0 130H600V190H0Z" fill="#4d9cc4"/><path d="M0 146q30-10 60 0t60 0t60 0t60 0t60 0" fill="none" stroke="#fff" stroke-width="4"/>
    <path d="M0 176Q200 160 330 176L600 170V340H0Z" fill="#f3dca6"/><path d="M300 214Q420 40 540 104Q580 124 600 170V236Q440 250 300 214Z" fill="#e8c67f" stroke="#b98d3e" stroke-width="4"/>
    <g fill="#c49a55" stroke="#9a7434" stroke-width="3">${[[150, 296, 1, 62], [214, 246, .84, 58], [262, 262, .74, 62], [304, 220, .6, 56]].map(([x, y, k, a]) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})"><path d="M-18 40Q-26 18-14-4Q-26-32 0-36Q28-32 18-2Q12 18 18 40Q0 56-18 40Z"/><circle cx="-18" cy="-46" r="7"/><circle cx="-4" cy="-52" r="8"/><circle cx="12" cy="-50" r="7"/><circle cx="24" cy="-42" r="6"/></g>`).join('')}</g>
    <g stroke="#1d2f3f" stroke-width="3" stroke-linejoin="round"><path d="M448 286h44l-6 40h-32Z" fill="#d9533a"/><path d="M450 286q20-34 40 0" fill="none"/></g></svg>`,
};

if (typeof module !== 'undefined') module.exports = { JOBS, WRITING_UNITS, WRITING_PICTURES };
