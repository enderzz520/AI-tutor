// The levels that a knowledge point did not have (before this, a child at level 4 got the sentences of level 1 or 3 again), for language.js, language-2.js, language-3.js and language-4.js.
// Level 3 and 4 have long sentences, two things that happen, one word that is a name here and an action there, and answers that only the rest of the sentence gives away.
// of: which point a sentence is for, where the level alone does not say so. exam.html does not load this file, see language-more.js.
if (typeof module !== 'undefined') { Object.assign(globalThis, { LANGUAGE: require('./language.js'), LANGUAGE_2: require('./language-2.js'), LANGUAGE_3: require('./language-3.js'), LANGUAGE_4: require('./language-4.js'), LANGUAGE_DATA: require('./language-data.js'), LANGUAGE_DATA_2: require('./language-data-2.js'), LANGUAGE_DATA_3: require('./language-data-3.js'), LANGUAGE_DATA_4: require('./language-data-4.js') }); for (const n of ['', '-2', '-3', '-4']) require(`./language-more${n}.js`); }
if (typeof lines === 'undefined') globalThis.lines = text => text.trim().split('\n').map(l => l.trim()); // in Node every file has its own names
(() => {
  const D = LANGUAGE_DATA, D2 = LANGUAGE_DATA_2, D3 = LANGUAGE_DATA_3, D4 = LANGUAGE_DATA_4;
  const of = D.of = new Map();
  const add = (list, level, topic, text, front = '') => { for (const l of lines(text)) { (list[level - 1] ??= []).push(front + l); of.set(front + l, topic); } };
  const level4 = (kinds, ...ids) => kinds.filter(k => ids.includes(k.id)).forEach(k => { k.levels = [1, 2, 3, 4]; });

  // ---------- Kinds of words ----------
  const [ACTION, TERMS] = ['mt_yBJyCfhtem', 'mt_qzwQAOfurw'];
  add(D.class, 2, ACTION, `
    After lunch the tired baker *slept under a shady tree.
    In the dark shed a small mouse *nibbled my sandwich.
    My two noisy cousins *built a hut out of old boxes.
    With one quick kick the goalie *saved the match.
    The old wooden gate *creaks in the cold wind.
    On hot days the elephants *splash each other with water.
    The kind nurse *wrapped a clean bandage round my knee.
    Before dinner Grandma *peeled a big bowl of potatoes.
    A long green snake *slid under the warm rock.
    The brave firefighter *carried a kitten down the ladder.
    In the busy kitchen the cook *stirs a huge pot of soup.
    From the top bunk Sam *waved to me with both hands.
    The tall sunflowers *bend in the strong wind.
    A cheeky magpie *stole a shiny spoon from our picnic.
    Behind the shop a grumpy goose *chased the postman.
    Every morning my little sister *feeds six hungry chickens.`, 'Tap the action word. >> ');
  add(D.class, 2, ACTION, `
    Wait here until the noisy *train has gone.
    Look how fast that tiny *lizard can run!
    Come and sit here beside the warm *fire.
    We were hiding quietly behind the long blue *curtain.
    Did you see how high the *kangaroo jumped?
    Please carry the heavy *basket carefully.
    It was so dark that we needed a *torch.
    Do not run when you are carrying *scissors.`, 'Tap the naming word. >> ');
  // Two things happen. After :: who does it | the other action word and who does that
  add(D.class, 3, ACTION, `
    Ruby >> Ruby *laughed when the clown fell off his tiny bike. :: fell=the clown
    the dog >> While the children ate their lunch, the dog *dug up a smelly old boot. :: ate=the children
    Grandpa >> When the kettle whistled, Grandpa *jumped out of his comfy chair. :: whistled=the kettle
    the baby >> The baby *giggled because her brother wore a bucket on his head. :: wore=her brother
    the thief >> The thief *escaped through the window before the guard woke. :: woke=the guard
    the wind >> As we crossed the old bridge, the wind *grabbed my hat. :: crossed=we
    Max >> The judge smiled, but Max *frowned at his muddy shoes. :: smiled=the judge
    the ducks >> When Emma opened the bag of corn, the ducks *paddled across the pond. :: opened=Emma
    the teacher >> The teacher *clapped as the last runner reached the finish line. :: reached=the last runner
    Tom >> The boat rocked so much that Tom *spilt his juice on the captain. :: rocked=the boat
    the cat >> Nobody noticed that the cat *licked the butter on the bench. :: noticed=nobody
    the farmer >> After the storm passed, the farmer *mended the broken fence. :: passed=the storm
    the king >> The king *snored while the queen won the last game of chess. :: won=the queen
    the bus >> Although Jack shouted and waved, the bus *drove straight past the stop. :: shouted=Jack | waved=Jack
    the possum >> The possum *vanished as soon as Dad shone the torch at it. :: shone=Dad
    Ben >> Ben *counted to fifty while his friends hid in the garden. :: hid=his friends
    the bell >> The players left the field before the bell *rang for lunch. :: left=the players
    the magician >> The crowd gasped when the magician *pulled a duck out of his sleeve. :: gasped=the crowd
    the snow >> The skiers cheered because the snow *melted later than last year. :: cheered=the skiers
    the parrot >> Whenever Dad sneezes, the parrot *coughs. :: sneezes=Dad
    Grace >> The puppy barked at the drum, so Grace *hid it in the cupboard. :: barked=the puppy
    the twins >> The twins *whispered so quietly that the guard heard nothing. :: heard=the guard
    the river >> The farmers moved their sheep because the river *rose in the night. :: moved=the farmers
    the chef >> The waiter dropped the plates, and the chef *yelled from the kitchen. :: dropped=the waiter`);
  // The same word twice. After :: what it is here | what the other one is. v an action, n a name, a tells what … is like, h tells how
  const TWICE = topic => (word, what, text) => add(D.class, 4, topic, text, `“${word}” is here twice. Tap the one that ${what}. >> `);
  const DOES = 'is an action word', NAME = 'is a naming word', LIKE = 'is a describing word';
  for (const [word, what, text] of [
    ['Park', DOES, 'Dad could not *park the car anywhere near the park. :: v | n'],
    ['Watch', DOES, 'Grandpa gave me his old watch so that I could *watch the time. :: v | n'],
    ['Water', DOES, 'Please *water the ferns with the water from the blue bucket. :: v | n'],
    ['Plant', DOES, 'If you *plant it in the shade, this plant will not burn. :: v | n'],
    ['Play', DOES, 'After the play had finished, we went outside to *play. :: v | n'],
    ['Fish', DOES, 'My uncles *fish from the jetty, but no fish has ever been that silly. :: v | n'],
    ['Paint', DOES, 'There was not enough paint left to *paint the back of the shed. :: v | n'],
    ['Brush', DOES, 'Take the soft brush when you *brush the pony. :: v | n'],
    ['Walk', DOES, 'The dog knows that we *walk home the long way after his walk on the beach. :: v | n'],
    ['Ring', DOES, 'Did the phone *ring while you were looking for your gold ring? :: v | n'],
    ['Dream', DOES, 'I often *dream about cheese, but last night’s dream was about a giant snail. :: v | n'],
    ['Cook', DOES, 'The new cook on the ship did not know how to *cook an egg. :: v | n'],
    ['Drink', DOES, 'The camel would not *drink until we took the drink out of the shiny cup. :: v | n'],
    ['Smell', DOES, 'Even with a blocked nose, I could *smell the terrible smell from the bin. :: v | n'],
    ['Dress', DOES, 'She was too late to *dress properly, so she wore a dress over her pyjamas. :: v | n'],
    ['Park', NAME, 'You must not park your truck on the grass in the *park. :: n | v'],
    ['Swing', NAME, 'The monkeys swing from the ropes because the *swing is broken. :: n | v'],
    ['Slide', NAME, 'The penguins slide down the ice as if it were a *slide at the pool. :: n | v'],
    ['Bat', NAME, 'It was my turn to bat, but somebody had sat on the *bat. :: n | v'],
    ['Race', NAME, 'My sister and I race to the gate, and the winner of the *race feeds the pigs. :: n | v'],
    ['Post', NAME, 'I wanted to post a letter, but a goat was tied to the *post beside the box. :: n | v'],
    ['Lock', NAME, 'Nobody can lock the shed, because the key has snapped in the *lock. :: n | v'],
    ['Queue', NAME, 'People who queue for the big wheel can see that the *queue goes right round the lake. :: n | v'],
    ['Kick', NAME, 'I kick with my left foot, and that *kick sent the ball over the fence. :: n | v'],
    ['Sail', NAME, 'We cannot sail home, because there is a huge hole in the *sail. :: n | v'],
    ['Hammer', NAME, 'You cannot hammer a nail into the wall with a chocolate *hammer. :: n | v'],
    ['Ship', NAME, 'The company will ship the bananas on a very old *ship. :: n | v'],
    ['Heat', NAME, 'We did not have to heat the soup, because the *heat of the sun had done it. :: n | v'],
    ['Rest', NAME, 'The hikers wanted to rest, but a short *rest was not enough for them. :: n | v'],
    ['Cut', NAME, 'I did not cut the ribbon, but I have a *cut on my thumb. :: n | v'],
  ]) TWICE(ACTION)(word, what, text);
  add(D.class, 1, TERMS, `
    The *red kite flew. :: kite
    I see a *big bus. :: bus
    My *new hat fell. :: hat
    We ate a *nice pie. :: pie
    The *fat cat sat. :: cat
    A *wet dog ran in. :: dog
    The bed is *old. :: bed
    This bag is *full. :: bag
    My feet are *sore. :: feet
    The bee is *busy. :: bee
    Ben has a *green sock. :: sock
    Here is a *long rope. :: rope
    The *sad clown sat. :: clown
    That is a *thin stick. :: stick
    That man is *funny. :: man
    A *loud drum woke us. :: drum
    The *little duck swam. :: duck
    The egg is *round. :: egg
    We sat on a *pink rug. :: rug
    The box is *blue. :: box`, 'Tap the describing word. >> ');
  for (const [word, what, text] of [
    ['Light', LIKE, 'The *light box was easy to lift, but it had no light inside. :: a box | n'],
    ['Cold', LIKE, 'Tom caught a bad cold after he swam in the *cold creek. :: a creek | n'],
    ['Orange', LIKE, 'The parrot in the *orange cage will only eat half an orange. :: a cage | n'],
    ['Kind', LIKE, 'What kind of dragon would be so *kind to a mouse? :: a dragon | n'],
    ['Square', LIKE, 'The clown sat on a *square drum in the middle of the square. :: a drum | n'],
    ['Dark', LIKE, 'My brother is afraid of the dark, so he never uses the *dark stairs. :: a stairs | n'],
    ['Sweet', LIKE, 'The sauce was so *sweet that it tasted like a sweet. :: a sauce | n'],
    ['Secret', LIKE, 'She told me a secret about the *secret door behind the shelf. :: a door | n'],
    ['Fair', LIKE, 'It was not *fair that everybody else went to the fair without me. :: a day | n'],
    ['Flat', LIKE, 'The people in the top flat had a *flat tyre this morning. :: a tyre | n'],
    ['Clean', LIKE, 'We clean the windows every week, so the glass is always *clean. :: a glass | v'],
    ['Open', LIKE, 'You do not have to open the gate, because it is already *open. :: a gate | v'],
    ['Dry', LIKE, 'Hang the towels up to dry, and bring the *dry shirts inside. :: a shirts | v'],
    ['Empty', LIKE, 'Please empty the bucket and put the *empty bucket back in the shed. :: a bucket | v'],
    ['Warm', LIKE, 'To warm her hands, she held a *warm cup of milk. :: a cup | v'],
    ['Calm', LIKE, 'The vet was very *calm, and she could calm the wildest horse. :: a vet | v'],
  ]) TWICE(TERMS)(word, what, text);
  for (const [word, what, text] of [
    ['Fast', 'tells how', 'The fast train did not go *fast enough for the driver. :: h go | a train'],
    ['Hard', 'tells how', 'We pushed *hard, but the hard rock did not move. :: h pushed | a rock'],
    ['Straight', 'tells how', 'On a straight road you can drive *straight home. :: h drive | a road'],
    ['High', 'tells how', 'The kite flew so *high that it got stuck on the high tower. :: h flew | a tower'],
    ['Deep', 'tells how', 'In the deep lake the divers swam *deep under the ice. :: h swam | a lake'],
    ['Late', 'tells when', 'The late show started so *late that I fell asleep. :: w started | a show'],
    ['Early', 'tells when', 'She got up *early to catch the early bus. :: w got up | a bus'],
    ['Low', 'tells how', 'The plane flew *low over the low hills behind the town. :: h flew | a hills'],
  ]) TWICE(TERMS)(word, what, text);
  level4(LANGUAGE.KINDS, 'class', 'pron');

  // ---------- Pronouns ----------
  const PRON = 'mt_sZXPK1FnRB';
  add(D.pron, 3, PRON, `
    Grandma sent a parcel full of odd socks to my brother and [me|I|my|we]. :: take my brother and | Grandma sent a parcel to me
    Tom and [he|him|his|them] took turns to push the heavy cart. :: take Tom and | he took turns
    When the bell rang, Grace and [she|her|hers|them] were still in the pool. :: take Grace and | she was still in the pool
    The coach asked Ruby and [him|he|his|they] to carry the nets. :: take Ruby and | the coach asked him
    Because of the storm, Emma and [I|me|my|us] slept in the bath. :: take Emma and | I slept in the bath
    The magician wanted Ben and [her|she|hers|they] to hold the rabbit. :: take Ben and | the magician wanted her
    My cousins and [I|me|my|us] have never seen snow. :: take My cousins and | I have never seen snow
    The bees flew straight at Dad and [me|I|my|we], so we ran. :: take Dad and | the bees flew straight at me
    Jack and [they|them|their|him] will sing the last song. :: take Jack and | they will sing
    Nobody told Max and [us|we|our|I] that the shop was shut. :: take Max and | nobody told us
    The pirates sent the captain and [him|he|his|they] to look for water. :: take the captain and | the pirates sent him
    Last summer Sam and [I|me|my|us] painted the letterbox purple. :: take Sam and | I painted the letterbox
    The dentist showed Emma and [them|they|their|he] a giant toothbrush. :: take Emma and | the dentist showed them
    You and [I|me|my|us] could build a better robot than that. :: take You and | I could build a better robot
    The ranger drove Grandpa and [us|we|our|I] back to the camp. :: take Grandpa and | the ranger drove us back
    My aunt and [he|him|his|them] argue about football all day. :: take My aunt and | he argues about football
    Mum bought tickets for my friends and [me|I|my|we]. :: take my friends and | Mum bought tickets for me
    The twins and [she|her|hers|them] know the way to the cave. :: take The twins and | she knows the way
    The goat followed the farmer and [her|she|hers|they] all the way home. :: take the farmer and | the goat followed her
    Grace and [we|us|our|them] are going to share the tent. :: take Grace and | we are going to share the tent`);
  add(D.pron, 4, PRON, `
    The old robot could not switch [itself|himself|its|it] off, so it danced all night. :: The robot does it to the robot. For one thing, we say “itself”.
    Nobody helped my grandfather with the roof. He fixed it all by [himself|hisself|him|his]. :: He did it with no help. We say “himself”.
    The twins cooked the whole dinner by [themselves|theirselves|them|their]. :: Two people did it with no help. We say “themselves”.
    I taught [myself|me|my|mine] to juggle while my leg was in plaster. :: I did the teaching, and I did the learning. So we say “myself”.
    We were so hungry that we made [ourselves|us|ours|our] a tower of pancakes. :: We made it, and it was for us. So we say “ourselves”.
    My sister looked at [herself|her|hers|she] in the bent mirror and screamed. :: She was the one looking, and she looked at her own face. So we say “herself”.
    “You two will have to carry the piano [yourselves|yourself|your|yours],” said the driver. :: He is talking to two people. We say “yourselves”.
    “Sam, did you really cut your hair [yourself|yourselves|your|yours]?” asked Mum. :: Mum is talking to just one person. We say “yourself”.
    This muddy boot is mine, but the clean one must be [hers|her’s|her|she]. :: The boot belongs to her. “Hers” can stand alone, and it has no apostrophe.
    Our tent has three holes in it, but [theirs|their|there’s|their’s] has a carpet. :: Their tent has a carpet. “Theirs” stands for “their tent”, and it has no apostrophe.
    Do not eat that cupcake, because it is [yours|your’s|your|you] only after dinner. :: “Yours” stands for “your cupcake”, and it has no apostrophe.
    The neighbours have a pool, but [ours|our|our’s|us] is only a bucket. :: “Ours” stands for “our pool”, and it has no apostrophe.
    My drawing won a ribbon, and [his|him|he|himself] won a new set of pencils. :: “His” stands for “his drawing”.
    That is the boy [whose|who’s|who|whom] parrot can sing the news. :: The parrot belongs to the boy. For that we say “whose”.
    We never found out [who|whose|whom|which] put the frog in the teapot. :: “Who” is for the person who does something.
    The girl [whose|who’s|who|which] kite got stuck had to climb the tree. :: The kite belongs to the girl. For that we say “whose”.
    The dragon was cross because somebody had sat on [its|it’s|it|itself] tail. :: The tail belongs to the dragon. “Its” has no apostrophe when it shows who owns something.
    I know that [it’s|its|it|itself] going to rain, because the cows are lying down. :: “It’s” is short for “it is”.
    “I think [they’re|their|there|theirs] hiding under the boat,” whispered Emma. :: “They’re” is short for “they are”.
    The explorers had lost [their|there|they’re|theirs] only map in the river. :: The map belongs to the explorers. For that we say “their”.
    “If [you’re|your|yours|you] late again, the ship will leave without you,” said the captain. :: “You’re” is short for “you are”.
    Between you and [me|I|my|myself], that cake tastes like soap. :: “Between” is followed by the word that we use in “with me”.
    My brother is taller than all of us, so the coach chose [him|he|his|himself] for goalie. :: The coach did the choosing. After “chose” we say “him”.
    The people [who|which|whose|whom] live in the lighthouse never need a night light. :: “Who” is for people who do something. They live there.
    Everybody in the girls’ team brought [her|their’s|hers|she] own bat. :: The bat belongs to one girl each time. “Her” goes before the thing that she owns.
    The vet and her helper gave the lion [its|it’s|their|it] bath, and the lion gave them a kiss. :: The bath is for one lion, so we say “its”.
    The painter was pleased with [himself|hisself|he|his], but nobody else could see a horse. :: He was pleased with what he had done. We say “himself”.
    I asked for a small dog, but [this|these|those|them] is a pony. :: The pony is one, and it is here. “Is” goes with “this”.
    The biscuits on the high shelf are stale, but [these|this|that|it] are still warm. :: The biscuits are more than one, and they are near. “Are” goes with “these”.
    Dad said that the last seat was for me and [nobody|anybody|somebody|everybody] else. :: There was just one seat left, so it was for one person only.`);
  add(D4.refer, 4, null, `
    Ruby lent Emma her coat because *she was shivering in her thin dress. :: Emma | Ruby=Ruby gave the coat away. She would not do that if she was the cold one. | the coat/t :: The one who was shivering needed the coat: Emma.
    Tom could not hear Ben over the drums, so *he shouted louder. :: Ben | Tom=Tom was listening. The one who wanted to be heard had to shout. | the drums/m :: Ben was the one who was talking, so he had to shout louder.
    The trophy did not fit in the suitcase because *it was too big. :: the trophy | the suitcase=If the suitcase was too big, the trophy would fit in it easily. | the clothes/m :: A thing does not fit when it is too big: the trophy.
    The trophy did not fit in the suitcase because *it was too small. :: the suitcase | the trophy=If the trophy was too small, it would fit in easily. | the clothes/m :: Nothing big fits into a thing that is too small: the suitcase.
    Sam phoned Max three times, but *he was in the shower and did not hear it. :: Max | Sam=Sam was making the calls. He could not do that in the shower. | the phone/t :: The one who did not hear the phone is the one who was called: Max.
    Grace thanked Ruby after *she had found the missing kitten. :: Ruby | Grace=Grace said thank you. We thank the person who helped us. | the kitten=A kitten that is missing does not find itself. :: We thank the one who has helped: Ruby.
    The lions stared at the zebras until *they ran away across the river. :: the zebras | the lions=Lions do not run away from zebras. | the river/1 :: The ones who were stared at got scared: the zebras.
    Dad took the cake off the plate and washed *it before the guests came. :: the plate | the cake=Nobody washes a cake. It would fall to bits. | the guests/m :: You wash a plate, not a cake.
    The farmers fed the chickens because *they had not laid any eggs for a week. :: the chickens | the farmers=Farmers do not lay eggs. | the eggs=The eggs are what was missing. Eggs do not lay eggs. :: Only the chickens can lay eggs.
    Jack beat Tom at chess, and *he has been practising in secret since that day. :: Tom | Jack=Jack won. The one who lost has a reason to practise in secret. | the chess set/t :: The one who lost wants to get better: Tom.
    When the teacher found the snake in the box, *it was fast asleep. :: the snake | the box=A box cannot sleep. | the teacher/p :: Only the snake can be asleep and is called “it”.
    The boys gave the monkeys some nuts because *they looked so hungry. :: the monkeys | the boys=The boys gave the food away. They would keep it if they were the hungry ones. | the nuts=Nuts do not get hungry. :: The hungry ones got the nuts: the monkeys.
    Emma asked Grace for help because *she had broken her arm. :: Emma | Grace=Somebody with a broken arm needs help. She is not the one to ask for it. | the arm/t :: The one with the broken arm needs help, so she asks: Emma.
    The wind blew the hat off the statue, and by noon *it was floating down the river. :: the hat | the statue=The statue stayed where it was. Only one thing was blown away. | the wind=You cannot see the wind float down a river. :: The hat was blown away, so it can float down the river.
    Mum told Ruby’s teacher that *she would be late because of a dentist visit, so the class started without her. :: Ruby | Mum=The class does not wait for Mum. | the dentist=The dentist is not in the class. :: The class started without her, so she is in the class: Ruby.
    The police chased the robbers until *they jumped into a rubbish truck and hid. :: the robbers | the police=The police were looking for somebody. They had no reason to hide. | the truck/1 :: The ones who are chased want to hide: the robbers.
    Ben’s grandfather taught him to swim when *he was only four years old. :: Ben | his grandfather=A grandfather is much older than four. | the pool/t :: A grandfather cannot be four, so it was Ben.
    The spoon fell into the soup, and I burnt my fingers when I took *it out. :: the spoon | the soup=You cannot take soup out with your fingers. | my fingers/m :: The spoon had fallen in, so I took the spoon out.
    Sam’s sister is taller than his mother, although *she is only fifteen. :: Sam’s sister | Sam’s mother=A mother is older than her children. | Sam/b :: Only the sister can be fifteen.
    The dogs barked at the possums because *they were eating the dog food. :: the possums | the dogs=The dogs would not bark at the possums for that. | the food/1 :: The dogs were cross about it, so the possums were the ones eating.
    Max threw the ball at the window, and *it broke into a hundred pieces. :: the window | the ball=A ball bounces. It does not break into a hundred pieces. | the pieces/m :: Glass breaks into pieces: the window.
    Grace’s mum cut her hair, and now *she cannot stop looking at herself in the mirror at school. :: Grace | Grace’s mum=The mirror is at school, where Grace is. | the hair/t :: Grace is the one at school, and she has the new hair.
    The tourists took pictures of the fishermen while *they were mending their nets. :: the fishermen | the tourists=Tourists do not have nets to mend. | the pictures=Pictures do not mend anything. :: Fishermen have nets: they were mending them.
    Tom hid behind Dad because *he was afraid of the goose. :: Tom | Dad=Dad was standing in front. The one who hides is the one who is afraid. | the goose=Nobody hides because the goose is afraid of itself. :: The one who hides is afraid: Tom.
    Although the elephant sat beside the piano, *it did not play a single note. :: the elephant | the piano=A piano does not play itself. Here, somebody is sitting beside it. | the notes/m :: The elephant sat there as if it was going to play.
    The pirates buried the coins under the palm trees, but the next morning *they had been dug up and spent. :: the coins | the pirates=Nobody buried the pirates. | the palm trees=Nobody spends trees. :: Only coins can be spent.
    Emma’s aunt drove her to the station, but *she forgot to let her out. :: Emma’s aunt | Emma=Emma was in the car, waiting to get out. | the station/t :: The driver has to let somebody out: the aunt.
    The bees left the flowers when *they had collected enough nectar. :: the bees | the flowers=Flowers have the nectar already. They do not collect it. | the nectar/1 :: Bees collect nectar.
    The bridge was closed after the flood because *it had washed two of the posts away. :: the flood | the bridge=The bridge lost its posts. It did not wash them away. | the posts/m :: Water washes things away: the flood.
    When Ruby saw the queen, *she nearly dropped the flowers that she had brought for her. :: Ruby | the queen=The flowers were for the queen, so she was not the one who brought them. | the flowers/m :: The one who brought the flowers nearly dropped them: Ruby.`);
  level4(LANGUAGE_4.KINDS, 'refer', 'tense', 'complex');

  // ---------- Verbs and time ----------
  const NOW = 'mt_enj1sMcfOT', TIMES = 'mt_Of-WsrRQ8B', AGREE = 'mt_u7Jxjjatkh';
  add(D4.tense, 3, NOW, `
    While Dad [was painting|is painting|paints] the fence, a magpie stole his brush. :: “Stole” is in the past. The painting was still going on then, so we use “was painting”.
    Be quiet, please, because the baby [is sleeping|slept|was sleeping] in the next room. :: The baby is doing it right now, so we use “is sleeping”.
    We were eating our soup when a frog [jumped|jumps|is jumping] onto the table. :: “Were eating” is in the past, so we use “jumped”.
    My grandparents [live|are living|lived] on a farm, and they still milk the cows by hand. :: “Still milk” tells us that it is so now, all the time, so we use “live”.
    Look at the harbour! Two whales [are swimming|swam|were swimming] beside the ferry. :: “Look” tells us that it is happening right now, so we use “are swimming”.
    The lights went out while we [were watching|are watching|watch] a film about sharks. :: “Went” is in the past. The film was still going on then, so we use “were watching”.
    Water [boils|boiled|was boiling] when it gets hot enough. :: This is true every time, so we use “boils”.
    I [was brushing|am brushing|brush] my teeth when the tap came off in my hand. :: “Came” is in the past. The brushing was going on then, so we use “was brushing”.
    Listen! Somebody [is knocking|knocked|was knocking] on the back door. :: “Listen” tells us that it is happening right now, so we use “is knocking”.
    The sun [rises|rose|is rising] in the east and sets in the west. :: “Sets” tells us that it is so every day, so we use “rises”.
    As the band [was playing|is playing|plays], the stage slowly fell over. :: “Fell” is in the past. The music was still going on then, so we use “was playing”.
    Emma cannot come to the phone, because she [is washing|washed|was washing] the dog. :: She is doing it right now, so we use “is washing”.
    The ducks [were resting|are resting|rest] on the grass until the lawnmower started. :: “Started” is in the past. The ducks were in the middle of it, so we use “were resting”.
    Bats [hunt|hunted|were hunting] at night and hang upside down all day. :: “Hang” tells us that it is always so, so we use “hunt”.
    Nobody noticed the monkey, because everybody [was looking|is looking|looks] at the clown. :: “Noticed” is in the past, so we use “was looking”.
    Take an umbrella, because it [is raining|rained|was raining] outside. :: It is raining right now, so we use “is raining”.
    When Tom opened his lunch box, a grasshopper [hopped|hops|is hopping] out. :: “Opened” is in the past, so we use “hopped”.
    The bakers start work while the rest of the town [is sleeping|slept|was sleeping]. :: “Start” tells us that it is about now, so we use “is sleeping”.
    We [were running|are running|run] for the bus when my shoe flew into a tree. :: “Flew” is in the past. The running was going on then, so we use “were running”.
    My brother always [forgets|forgot|is forgetting] his hat, and he always blames the cat. :: “Always” and “blames” tell us that it happens again and again, so we use “forgets”.`);
  add(D4.tense, 4, NOW, `
    Grandpa usually walks to the shop, but today he [is riding|rides|rode] his old bike. :: “Usually” is for every day. “But today he …” is about right now, so we use “is riding”.
    The dog that is barking outside our window now also [barked|barks|is barking] all last night. :: “Last night” is over, even if the dog still barks now. So we use “barked”.
    Although my aunt [lives|lived|is living] in the city now, she grew up on a boat. :: “Now” tells us about today, even if “grew” is in the past. So we use “lives”.
    When I was small, I thought that the moon [was following|is following|follows] our car. :: “Thought” is in the past, so the moon “was following” us then.
    Our teacher told us yesterday that the Earth [goes|is going|was going] round the sun. :: This is always true, even if the teacher said it yesterday. So we use “goes”.
    I know that you are cross, but nobody [noticed|notices|is noticing] that the cat ate your sandwich this morning. :: “Ate” tells us that it is over. So we use “noticed”.
    Every time the phone rang last night, the parrot [answered|answers|is answering] it. :: “Every time” can be in the past, too: it was last night. So we use “answered”.
    Right now the clowns [are filling|fill|filled] the car with water, and in a minute they will drive it. :: “Right now” tells us that it is going on at this moment, so we use “are filling”.
    The bus was already moving, but Dad [was still looking|is still looking|still looks] for his shoes. :: “Was already moving” is in the past, so Dad “was still looking” then.
    Even though the shop shut years ago, its sign still [hangs|hung|was hanging] over the door. :: “Still” tells us that it is there today, so we use “hangs”.
    The museum that we visited on Friday [has|had|is having] a dinosaur egg that you can touch any day. :: “You can touch” tells us that the egg is there today, so we use “has”.
    While the queen was making her speech, a small dog [stole|steals|is stealing] her crown. :: “Was making” is in the past, so we use “stole”.
    These days the old lighthouse [is|was|were] a café, but sailors once slept there. :: “These days” means now, even if “slept” is in the past. So we use “is”.
    Snails do not have ears, so the one you shouted at yesterday [did not hear|does not hear|is not hearing] you. :: You shouted yesterday, and that is over. So we use “did not hear”.
    I cannot find my glasses, but I [was wearing|am wearing|wear] them when we left the beach. :: “When we left” is in the past, so we use “was wearing”.
    The team that lost every game last year [is winning|won|was winning] this match so far. :: “So far” tells us that the match is still going on, so we use “is winning”.
    Whenever my cousins came to stay, we [camped|camp|are camping] in a tent behind the shed. :: “Came” tells us that it was in the past, again and again. So we use “camped”.
    The ice is thin today, and that is why nobody [is skating|skated|was skating] on the lake. :: “Is thin today” tells us about now, so we use “is skating”.
    Because penguins cannot fly, they [use|used|were using] their wings to swim. :: This is true all the time, so we use “use”.
    My sister is laughing now, but she [was crying|is crying|cries] when the wasp landed on her ice cream. :: “Landed” is in the past, so we use “was crying”.`);
  add(D4.tense, 1, TIMES, `
    Tomorrow we [will swim|swam|have swum] in the lake. :: “Tomorrow” has not come yet, so we use “will swim”.
    Yesterday I [lost|will lose|lose] a tooth. :: “Yesterday” is over, so we use “lost”.
    Last night it [rained|will rain|rains]. :: “Last night” is over, so we use “rained”.
    Next week Ben [will be|was|has been] seven. :: “Next week” has not come yet, so we use “will be”.
    Every day the dog [sleeps|slept|will sleep] on my bed. :: “Every day” means again and again, so we use “sleeps”.
    Wait here! The bus [will come|came|has come] in ten minutes. :: “In ten minutes” has not come yet, so we use “will come”.
    Last week we [planted|will plant|plant] beans. :: “Last week” is over, so we use “planted”.
    Tomorrow night we [will camp|camped|have camped] in the yard. :: “Tomorrow night” has not come yet, so we use “will camp”.
    An hour ago the cake [was|will be|is] hot. :: “An hour ago” is over, so we use “was”.
    When I grow up, I [will fly|flew|have flown] to the moon. :: “When I grow up” has not come yet, so we use “will fly”.
    Yesterday Emma [painted|will paint|paints] a pig. :: “Yesterday” is over, so we use “painted”.
    Next year my sister [will start|started|has started] school. :: “Next year” has not come yet, so we use “will start”.
    Long ago dinosaurs [lived|will live|live] here. :: “Long ago” is over, so we use “lived”.
    Tomorrow Mum [will bake|baked|has baked] bread. :: “Tomorrow” has not come yet, so we use “will bake”.
    Last summer we [saw|will see|see] a whale. :: “Last summer” is over, so we use “saw”.
    After lunch we [will play|played|have played]. Eat up first! :: Lunch is not over yet, so we use “will play”.
    Yesterday the shop [was|will be|is] shut. :: “Yesterday” is over, so we use “was”.
    Next Sunday Tom [will ride|rode|has ridden] a camel. :: “Next Sunday” has not come yet, so we use “will ride”.
    Last year I [had|will have|have] a red bike. :: “Last year” is over, so we use “had”.
    Every morning Dad [drinks|drank|will drink] tea. :: “Every morning” means again and again, so we use “drinks”.`);
  add(D4.tense, 4, TIMES, `
    By the time we got to the station, the train [had left|leaves|will leave]. :: The train went first, and then we got there. For the thing that came first in the past, we use “had left”.
    As soon as the rain [stops|will stop|stopped], we will put the tent up again. :: After “as soon as” we say “stops”, even if it has not happened yet.
    Grace was sure that the parrot [would come|will come|comes] back, and in the end it did. :: “Was sure” is in the past. For something later than that, we use “would come”.
    The pirates could not open the chest because they [had lost|lose|will lose] the key at sea. :: They lost the key first. For the thing that came first in the past, we use “had lost”.
    I will feed your fish when you [are|will be|were] on holiday. :: After “when” we say “are”, even if the holiday has not come yet.
    Nobody believed Max until he [showed|shows|will show] them the footprint. :: “Believed” is in the past, so we use “showed”.
    Unless somebody [fixes|will fix|fixed] the brakes, the cart will roll into the river. :: After “unless” we say “fixes”, even if it has not happened yet.
    The cake looked strange, because Ruby [had used|uses|will use] salt and not sugar. :: She used the salt first, and then the cake looked strange. So we say “had used”.
    My uncle [has lived|lives|will live] in that caravan since he was twenty. :: “Since” tells us that it began long ago and is still so. For that we use “has lived”.
    We hoped that the clown [would forget|will forget|forgets] about the water balloons. :: “Hoped” is in the past. For something later than that, we use “would forget”.
    If the noise starts again tonight, I [will call|called|have called] the lighthouse. :: “Tonight” has not come yet, so we use “will call”.
    The kitten was wet because it [had fallen|falls|will fall] into the fish tank. :: It fell first, and then it was wet. So we say “had fallen”.
    Before the guests arrive, we [will hide|hid|had hidden] the broken vase. :: The guests are not here yet, so this is still to come. We use “will hide”.
    The explorers knew that nobody [had reached|reaches|will reach] the top before them. :: “Before them” is earlier than “knew”, so we use “had reached”.
    The twins promised that they [would share|will share|shared] the last mango, but then it was gone. :: “Promised” is in the past. For something later than that, we use “would share”.`);
  add(D.verb, 2, AGREE, `
    The kittens and their mother [are|is|am|be] asleep in my drawer. :: + kittens and their mother
    My aunt [has|have|having|are] a boat with a slide on it. :: 1 aunt
    The windows of our bus [were|was|is|am] covered in mud. :: + windows
    Tom and his robot [have|has|having|is] the same haircut. :: + Tom and his robot
    The queen [was|were|are|am] the last one on the trampoline. :: 1 queen
    Those muddy shoes [are|is|am|be] not mine. :: + shoes
    Everybody [is|are|am|be] waiting for the giant pumpkin. :: 1 Everybody
    Some of the pancakes [are|is|am|be] stuck to the ceiling. :: + pancakes
    The girls in the front seat [have|has|having|is] the map. :: + girls
    A bucket of worms [was|were|are|am] left on the teacher’s desk. :: 1 bucket
    Emma and I [are|is|am|be] in the same tent. :: + Emma and I
    My uncle’s goats [have|has|having|is] their own letterbox. :: + goats
    The last slice of pizza [is|are|am|be] for the dog. :: 1 slice
    Our cousins [were|was|is|am] late because of a cow on the road. :: + cousins
    The clown with the big shoes [has|have|having|are] a very small car. :: 1 clown
    The stars over the desert [are|is|am|be] brighter than at home. :: + stars
    This pair of socks [is|are|am|be] full of holes. :: 1 pair
    The dentist and her helper [were|was|is|am] both dressed as teeth. :: + dentist and her helper
    Nobody [has|have|having|are] a key for this old box. :: 1 Nobody
    The eggs under the hen [were|was|is|am] still warm. :: + eggs`);

  for (const l of lines(`
    My brother has [torn|tore|tear|tearing] his trousers on the pirate ship. :: After “has”, we use “torn”, not “tore”.
    By midnight the little boat had [sunk|sank|sink|sinking] to the bottom of the pond. :: After “had”, we use “sunk”, not “sank”.
    My best jumper has [shrunk|shrank|shrink|shrinking], and now it fits the cat. :: After “has”, we use “shrunk”, not “shrank”.
    The queen has [chosen|chose|choose|choosing] a hat with a real nest on it. :: After “has”, we use “chosen”, not “chose”.
    Nobody had [spoken|spoke|speak|speaking] to the giant before Ruby did. :: After “had”, we use “spoken”, not “spoke”.
    The school bell has [rung|rang|ring|ringing] three times, but nobody has come out. :: After “has”, we use “rung”, not “rang”.
    The wind has [blown|blew|blow|blowing] all the washing into the neighbours’ pool. :: After “has”, we use “blown”, not “blew”.
    Our cat had [caught|catch|catched|catching] a cold, not a mouse. :: After “had”, we use “caught”.
    The old king has [worn|wore|wear|wearing] the same socks since the war. :: After “has”, we use “worn”, not “wore”.
    All my ice blocks have [frozen|froze|freeze|freezing] into one big lump. :: After “have”, we use “frozen”, not “froze”.
    Somebody has [bitten|bit|bite|biting] a piece out of the moon on my poster. :: After “has”, we use “bitten”, not “bit”.`)) D.verb[2].push(l);

  // ---------- Longer sentences ----------
  add(D4.complex, 4, null, `
    We will take the tent [in case|so that|even though|as soon as] the cabin is full. :: Perhaps the cabin is full, and perhaps not. “In case” means that we are ready for it.
    You may borrow my kite [as long as|even though|so that|before] you do not fly it near the wires. :: “As long as” means “only if”.
    My sister loves the cold, [whereas|because|until|in case] I wear two jumpers in summer. :: “Whereas” shows how different the two are.
    [Now that|Even if|Until|In case] the bridge has been mended, we can ride to school again. :: The bridge was mended, and that is the reason. “Now that” means “because this has happened”.
    The guard did not wake up, [even though|because|so that|in case] six elephants walked past him. :: He should have woken up, but he did not. “Even though” shows the surprise.
    I will not kiss the frog [even if|because|as soon as|so that] it turns out to be a prince. :: “Even if” means that it does not matter what happens.
    [Once|Although|Unless|In case] you have tasted my grandmother’s soup, you will never eat any other. :: The tasting comes first. “Once” means “from the moment when”.
    The thief wore gloves [so that|unless|although|until] nobody would find his fingerprints. :: This is what the thief wanted. “So that” tells us the plan.
    Dad kept digging [although|so that|in case|unless] everybody told him that the pipe was somewhere else. :: They told him, but he did it anyway. “Although” shows the surprise.
    [By the time|So that|Even if|Unless] the firefighters arrived, the kitten had climbed down by itself. :: The kitten was faster. “By the time” means “before that moment”.
    We cannot start the race [until|because|although|in case] the ducks have left the track. :: The start has to wait. “Until” tells us how long.
    The ship turned round [because|in case|unless|so that] the captain had seen ice ahead. :: The captain had really seen it, and that is the reason. So we use “because”.
    Pack a torch [in case|although|until|whereas] the lights go out in the cave. :: It may happen, and it may not. “In case” means that we are ready for it.
    [As|Unless|So that|Whereas] the balloon rose higher, the people below looked like ants. :: Both things happened at the same time, bit by bit. “As” shows that.
    [Unless|Because|Since|As soon as] we find the missing key, we will have to sleep in the car. :: “Unless” means “if we do not”.
    The cook tasted the soup again and again, [while|unless|so that|in case] the king was waiting at the table. :: Both things went on at the same time, so we use “while”.
    [Since|Although|Unless|Until] nobody had asked for the last pancake, the dog helped itself. :: Nobody wanted it, and that is the reason. “Since” can mean “because”.
    The magician bowed [as if|so that|because|unless] the trick had worked, but the rabbit was still on the table. :: The trick had not worked. “As if” means that he only looked like it.
    You can tell your brother the secret, [provided that|even though|so that|until] he does not tell the whole bus. :: “Provided that” means “only if”.
    My shoes were wet, [so|because|although|unless] I hung them over the fire, and that was a mistake. :: The wet shoes are the reason, and the second part tells us what I did. So we use “so”.
    [Whenever|Unless|So that|Although] it is windy, the old house sounds like a ghost. :: It happens every time. “Whenever” means “each time when”.
    The bees will not hurt you [if|unless|although|because] you stand still. :: Standing still is what you have to do to be safe, so we use “if”.
    Ruby still went on stage, [although|because|so that|in case] she had lost her voice an hour before. :: Nobody would expect that. “Although” shows the surprise.
    The baker gets up at three [so that|although|unless|whereas] there is fresh bread at six. :: The fresh bread is what the baker wants. “So that” tells us the plan.
    [After|Until|Unless|So that] the last guest had gone home, the statue scratched its nose. :: First the guests went, and then the statue moved. So we use “after”.
    Our cat behaves [as if|unless|so that|until] she had never been fed before. :: She has been fed. “As if” means that it only looks that way.
    The river was so high [that|because|although|if] the cows had to swim home. :: “So … that” go together: how high it was, and what happened then.
    We were about to give up [when|because|unless|so that] we saw a light between the trees. :: It happened at just that moment, so we use “when”.
    [Although|Because|As soon as|In case] it was the smallest dog in the show, it had the loudest bark. :: A small dog and a loud bark: that is a surprise, so we use “although”.
    [If|Although|Until|So that] the dragon had not sneezed, nobody would have found its cave. :: It did sneeze. “If” tells us what would have been different.`);
  const AND = 'mt_YXVQaufkKO';
  add(D2.conj, 2, AND, `
    I put on my hat [and|but|or|so] my gloves. :: +
    The cow sat down [and|but|or|because] went to sleep. :: +
    We need eggs, milk [and|so|but|because] flour for the cake. :: +
    Emma can swim [and|because|so|or] dive. She is good at both. :: +
    Ben [and|or|but|so] Sam are best friends. :: +
    The clown fell over, [and|or|because|but] his shoes flew off. :: +
    My two cats are called Salt [and|or|but|so] Pepper. :: +
    Mix the red paint [and|or|but|so] the blue paint to make purple. :: +
    It was dark [and|or|because|so] cold in the cave. :: +
    Grandpa plays the drums [and|or|but|so] the flute at the same time. :: +
    Wash your hands [and|but|or|because] then sit down. :: +
    The frog opened its mouth [and|or|but|because] ate the fly. :: +
    Jack is tall, [and|but|or|because] his brother is tall as well. :: +
    We sang [and|but|or|so] danced all night long. :: +
    The shop sells boats [and|or|but|so] nothing else. :: +
    Two [and|or|but|so] three make five. :: +`);
  add(D2.conj, 3, AND, `
    The baker burnt the bread [and|but|or|because] dropped the eggs, so he went back to bed. :: The baker did two bad things. The second one adds to the first, so we use “and”.
    Between the gate [and|or|but|so] the shed there is a very deep hole. :: “Between” needs two things, joined by “and”.
    The parrot can count to ten, [and|but|or|because] it can also say the alphabet. :: “Also” tells us that one more thing is added, so we use “and”.
    Neither shoe fits, [and|but|or|because] the laces are missing as well. :: “As well” adds one more bad thing, so we use “and”.
    Turn left at the bridge [and|or|but|because] you will see the giant pineapple. :: First you turn, and then you see it. “And” joins the two steps.
    The storm broke the window [and|but|or|because] even lifted the roof off the shed. :: “Even” adds one more thing, a bigger one. So we use “and”.
    All day long the children ran in [and|or|but|so] out of the water. :: “In and out” belong together.
    One more push [and|but|or|because] the piano will be through the door! :: First comes the push, and then it is through. “And” joins the two.
    The twins look the same [and|but|or|because] even sneeze the same way. :: The sneeze is one more thing that is the same, so we use “and”.
    The soup was cold, [and|but|or|because] to make things worse, there was a fly in it. :: “To make things worse” adds one more bad thing, so we use “and”.
    The road went round [and|or|but|so] round the mountain until we all felt ill. :: “Round and round” belong together.
    My uncle builds boats [and|or|but|because] sails them himself. :: He does two things, so we use “and”.
    I looked under the bed, behind the door [and|so|but|because] even inside the piano. :: It is the last one in a list, so we use “and”.
    The more the baby laughed [and|or|but|so] clapped, the faster the dog danced. :: The baby did two things at once, so we use “and”.
    Both the smell [and|or|but|so] the noise came from my brother’s cupboard. :: “Both” goes with “and”.`);
  add(D2.conj, 4, AND, `
    Try that trick once more, [and|or|but|because] you will be cleaning the floor until dinner. :: If you do it, then this will happen. “And” joins the two. “Or” would mean “if you do not”.
    Give the horse a carrot, [and|or|but|because] it will follow you anywhere. :: If you do it, then this will happen. “And” joins the two. “Or” would mean “if you do not”.
    The museum was closed, the bus had gone [and|but|so|because], to top it all, it began to snow. :: “To top it all” adds the last bad thing of the list, so we use “and”.
    Not only did the goat eat my homework, but it also ate the ruler [and|or|because|so] both of my pencils. :: The goat ate all of these things, so we use “and”.
    The mayor cut the ribbon, the band began to play [and|but|or|because], just as planned, a hundred balloons went up. :: “Just as planned” tells us that there is no surprise. It is the last thing in the list, so we use “and”.
    The old map was torn, [and|but|so|or] what was worse, somebody had spilt jam on the island. :: “What was worse” adds one more bad thing, so we use “and”.
    Say one more word about my hat [and|or|but|because] I will put it on your head. :: If you do it, then this will happen. “And” joins the two. “Or” would mean “if you do not”.
    She swam across the bay, climbed the cliff [and|but|or|because] then, without a rest, ran all the way home. :: “Then” leads to the last thing in the list, so we use “and”.
    The detective looked at the open window [and|but|or|because] at the muddy paw prints below it, and he smiled. :: He looked at two things, so we use “and”.
    What the crew needed was sleep [and|but|so|because], above all, dry socks. :: “Above all” adds the most important thing, so we use “and”.
    Neither the captain nor the cook could swim, [and|but|or|because] the ship’s cat could not swim either. :: “Either” adds one more who could not do it, so we use “and”.
    The gate, the fence [and|or|but|so] even the old scarecrow had been painted pink overnight. :: All of them were pink. It is the last one in the list, so we use “and”.
    Leave the lid off [and|or|but|because] the frogs will be in your bed by morning. :: If you do it, then this will happen. “And” joins the two. “Or” would mean “if you do not”.
    The judges tasted the pie, looked at each other [and|but|or|because], without a word, asked for more. :: It is the last thing that the judges did, so we use “and”.
    The puppy was tired after the walk, [and|but|or|because] so were we. :: “So were we” tells us that it was the same for us. So we use “and”.
    I have been to the top of that tower a hundred times, [and|or|so|because] it still makes my knees wobble. :: Of these words only “and” can join the two parts. “So” and “because” would tell us a reason, and there is none.`);

  // ---------- Two sentences, and three ----------
  D2.three4 = lines(`
    Max opened the old trunk. | A cloud of dust flew out. | Under the dust lay a pirate’s hat.
    The bus stopped in the middle of the bridge. | Nobody knew why. | Then a family of ducks walked past.
    We could not find the cat. | Dad looked in the oven. | Mum looked in the piano.
    The lighthouse keeper heard a splash. | Something large was swimming towards the rocks. | It was wearing a hat.
    Everybody in town had seen the giant pumpkin. | On Friday it was gone. | Orange footprints led to the school.
    Grandma does not like planes. | Last year she rowed to the island. | This year she will ride a horse there.
    The robot made us breakfast. | Our toast was perfect. | The eggs were still in their shells.
    It snowed all night. | In the morning the car had disappeared. | Only its mirror stuck out.
    The parrot would not talk to the judge. | It hid behind the flowers. | After an hour it said one very rude word.
    Tom put his tooth under the pillow. | The dog slept in the same bed. | By morning the tooth was gone.
    Our tent stood beside a river. | In the night the water rose. | We woke up on an island.
    The king wanted a new crown. | Gold was too heavy for him. | His cook made one out of bread.
    The wind took my umbrella. | For a moment it hung over the church. | It landed on a cow.
    Nobody had fed the goat. | It ate the gate. | Then it walked slowly into the kitchen.
    Emma built a boat out of milk cartons. | Her uncle laughed at it. | He is not laughing now.
    The museum closes at five. | One guard always counts the statues. | Tonight there was one too many.
    We picked berries all morning. | My bucket had a hole in it. | The birds had followed us the whole way.
    A strange egg lay on the beach. | Ruby touched it with one finger. | Something inside knocked back.
    The train was very late. | People sat on their bags. | One man had started to cook soup.
    Jack has a very old bike. | The wheels do not match. | It is still the fastest in our street.
    The baby pointed at the sky. | We all looked up. | A red shoe was floating past the moon.
    My brother planted a coin in the garden. | He waters it every day. | So far no money has come up.
    The clown lost his nose before the show. | Somebody gave him a tomato. | The children loved it.
    There is a hole behind our school. | Nobody knows how deep it is. | Every stone we drop makes no sound.
    The dragon was tired of eating knights. | Metal hurt its teeth. | One morning it ordered porridge.
    We sailed for nine days. | On the tenth day we saw land. | The land swam away.
    The old clock stopped at midnight. | All the mice came out. | They had been waiting for years.
    Sam wrote a letter to the moon. | He did not have a stamp. | The postman promised to try.
    The snail left on Monday. | It reached the gate on Thursday. | By then the party was over.
    A bear walked into our camp. | It sniffed at the stove. | Our soup was not good enough for it.`);
  level4(LANGUAGE_2.KINDS, 'list', 'art', 'comp', 'plural');

  // ---------- Marks at the end, short sentences ----------
  D.end.firstAsks = lines(`
    Is it hot?
    Can you hop?
    Who is that?
    Where is Ben?
    Did you win?
    What is this?
    Are we late?
    Do cows swim?
    May I sit here?
    How old are you?`);
  D.end.firstTells = lines(`
    I like jam.
    The cat is wet.
    We ran home.
    My sock is red.
    Dad can sing.
    The dog bit it.
    It is a big bus.
    Emma has a frog.
    The sun is hot.
    You can sit here.`);

  // ---------- Apostrophes ----------
  D2.hardShort = lines(`
    We [should’ve] shut the window before the magpie came in. :: should have | ha
    You [could’ve] told me that the paint was still wet. :: could have | ha
    I [would’ve] helped you, but I was stuck in the tree. :: would have | ha
    The thief [must’ve] left through the cellar. :: must have | ha
    The driver said that there [might’ve] been a goat on the bus. :: might have | ha
    Nobody knows how the piano got there, but it [wasn’t] me. :: was not | o
    If the rope breaks, we [wouldn’t] be able to climb back. :: would not | o
    The boys [weren’t] at home when the parcel danced away. :: were not | o
    You [mustn’t] wake the dragon before breakfast. :: must not | o
    The horse [hadn’t] seen an escalator before. :: had not | o
    You [needn’t] whisper, because the baby is awake already. :: need not | o
    The twins [haven’t] washed that jumper since winter. :: have not | o
    It [hasn’t] stopped raining since we put up the tent. :: has not | o
    You [shouldn’t] feed the ducks with pizza. :: should not | o
    Emma said that [she’d] rather sleep in the boat. :: she would | woul
    I knew that [they’d] forget the matches. :: they would | woul
    My uncle promised that [he’d] fix the swing. :: he would | woul
    By the time we arrived, [they’d] eaten all the cake. :: they had | ha
    [We’ve] been waiting here since the last ice age. :: we have | ha
    I am sure that [you’ve] met this frog before. :: you have | ha`);
  D2.apos.push(...lines(`
    [I’m|Im] sure that [they’re|theyre] late again because the [buses|buse’s] stopped at noon.
    [We’ll|Well] have to walk, because [there’s|theres] a cow on the [tracks|track’s].
    You [shouldn’t|shouldnt] laugh at the [pirates|pirate’s], because [they’ll|theyll] make you scrub the deck.
    [It’s|Its] raining, so [we’re|were] going to eat the [sandwiches|sandwich’s] in the car.
    [She’s|Shes] certain that the [eggs|egg’s] [weren’t|werent] cracked this morning.
    I [haven’t|havent] seen the [twins|twin’s] today, but [they’ve|theyve] left their boots here.
    [Don’t|Dont] open those [boxes|boxe’s], because [we’ve|weve] put the snake in one of them.
    The [drums|drum’s] [aren’t|arent] ours, so [you’ll|youll] have to ask the band.
    [He’s|Hes] afraid of [balloons|balloon’s], and he [won’t|wont] come to the party.
    The [clowns|clown’s] [couldn’t|couldnt] stop, and [that’s|thats] why the wall fell down.
    [You’re|Your] standing on my [fingers|finger’s], and [I’d|Id] like them back.
    The [doors|door’s] [didn’t|didnt] close, so [we’d|wed] have been cold without a blanket.
    [They’ve|Theyve] painted the [cows|cow’s] blue, and I [don’t|dont] know why.
    [There’s|Theres] no milk, and the [shops|shop’s] [don’t|dont] open before nine.
    [I’ve|Ive] counted the [stars|star’s] twice, and [it’s|its] still a big number.
    The [monkeys|monkey’s] know that [we’re|were] here, but they [can’t|cant] see us.
    We [mustn’t|mustnt] be late, because the [gates|gate’s] shut when [it’s|its] dark.
    [She’ll|Shell] bring the [candles|candle’s] if you [haven’t|havent] got any.
    The [waves|wave’s] [weren’t|werent] high, so [we’ve|weve] been swimming all day.
    [Isn’t|Isnt] it odd that the [chickens|chicken’s] know when [you’re|your] sad?`));
  add(D4.owner, 1, 'mt_HdI1y5KsBl', `
    The [boys’|boy’s|boys] kites are up in the air. :: two boys, kites
    The [cats’|cat’s|cats] beds are full of hair. :: three cats, beds
    My [sisters’|sister’s|sisters] room is very big. :: two sisters, room
    The [birds’|bird’s|birds] nest fell out of the tree. :: two birds, nest
    The [girls’|girl’s|girls] team won the cup. :: ten girls, team
    The [cows’|cow’s|cows] barn is warm. :: six cows, barn
    The [bees’|bee’s|bees] home is in that log. :: many bees, home
    The [ducks’|duck’s|ducks] pond is frozen. :: four ducks, pond
    My [brothers’|brother’s|brothers] tent has a hole in it. :: two brothers, tent
    The [frogs’|frog’s|frogs] song woke me up. :: five frogs, song
    The [pigs’|pig’s|pigs] mud is still wet. :: three pigs, mud
    The [ants’|ant’s|ants] hill is taller than my foot. :: many ants, hill
    The [horses’|horse’s|horses] hats are made of straw. :: two horses, hats
    The [rats’|rat’s|rats] cheese is gone. :: three rats, cheese
    The [vans’|van’s|vans] lights are all on. :: four vans, lights
    The [kings’|king’s|kings] crowns are on the shelf. :: two kings, crowns
    The [hens’|hen’s|hens] eggs are brown. :: nine hens, eggs
    My [friends’|friend’s|friends] bags are under the seat. :: two friends, bags
    The [goats’|goat’s|goats] gate is open. :: seven goats, gate
    The [bears’|bear’s|bears] cave smells of fish. :: three bears, cave`);

  // ---------- Commas in a list ----------
  add(D2.list, 4, null, `
    Before she left, Grandma | watered the ferns | fed the lizard | locked the shed | before dark.
    When the ship came in, we saw | two sailors with beards | a parrot in a hat | a crate of lemons | on the deck.
    For the long trip to the desert, we packed | enough water for a week | a map from 1920 | three spare tyres | in the van.
    The thief took | the clock from the hall | the spoons from the kitchen | the soap from the bath | on the same night.
    If it rains on Sunday, we can | bake a pie | build a hut out of blankets | teach the dog to sit | .
    My brother is afraid of | spiders in the bath | long dark hallways | the noise of the fridge | .
    After the flood, the farmers | dried the hay | mended the fences | counted the sheep | before dinner.
    The new teacher can | juggle five plums | speak Greek | walk on her hands | .
    In the giant’s pocket there was | half a cheese | the wheel of a bus | a sleeping cow | .
    To make the potion, you need | the tail of a sock | a cup of cold tea | two spoons of sand | in a pot.
    When nobody was looking, the monkey | opened the cage | put on the keeper’s hat | sold six tickets | .
    We could hear | the wind in the wires | the rain on the roof | the snoring of the goat | all night.
    The letter was | very long | rather rude | full of mistakes | from start to end.
    On her first day at the zoo, Ruby | washed an elephant | lost a penguin | found it in the café | .
    The robot can | peel potatoes | sing in tune | fold towels | all by itself.
    Although he was only small, Tom could | lift a goat | ride a unicycle | whistle with his nose | .
    The old house has | a crooked chimney | stairs that creak | doors that lead nowhere | .
    From the top of the tower, you can see | the whole harbour | our school | the back of a whale | on a clear day.
    The clowns | climbed out of the tiny car | threw cream pies | bowed to the king | one last time.
    Every morning my uncle | drinks a glass of lemon juice | swims in the cold river | talks to his bees | .
    We were sorry about | the broken window | the paint on the cat | the hole in the ceiling | .
    The museum shows | a boat made of paper | the shoes of a giant | a tooth as big as a brick | this month.
    When the lights went out, Max | bumped into the piano | sat on the cake | hugged a coat | by mistake.
    Our new neighbours have | twin boys | a noisy trumpet | eleven cats | .
    The captain looked at | the black clouds | the torn sail | the empty barrels | without a word.
    To win the race, you must | hop to the fence | crawl under the net | eat a dry biscuit | without a drink.
    I would like | a hut in a tree | a slide into a pool | a dog that can cook | when I am older.
    By the end of the party, the cousins had | broken the swing | eaten the candles | taught the baby to burp | .
    The vet looked at | a hen with a cough | a fish with a sad face | a snake with no appetite | before lunch.
    She keeps | shells from every beach | tickets from old trains | stones with holes in them | in a drawer.`);

  // ---------- Small words before a noun ----------
  add(D2.art, 4, null, `
    It took us [an|a|many|these] hour to get the sheep out of the bus. :: v hour
    My cousin wants to go to [a|an|many|these] university for clowns. :: “University” begins with the sound “you”, so we use “a”.
    That was [an|a|many|these] honest answer, even if it was not a kind one. :: v honest
    The knight rode [a|an|many|these] one-eyed horse. :: “One” begins with a “w” sound, so we use “a”.
    She wore [a|an|many|these] uniform with far too many buttons. :: “Uniform” begins with the sound “you”, so we use “a”.
    It was [an|a|many|these] unusual shape for a birthday cake. :: v unusual
    The scientist drew [an|a|many|these] X on the lid of the box. :: We say “ex” for this letter. That starts with a vowel sound.
    A platypus is [a|an|many|these] useful animal if you need a laugh. :: “Useful” begins with the sound “you”, so we use “a”.
    There was very [little|few|many|a few] water left in the last bottle. :: We cannot count “water” one by one, so we use “little”.
    Only [a few|a little|much|an] people know where the tunnel ends. :: We can count “people”, so we use “a few”.
    How [much|many|few|several] honey does one bear need? :: u honey
    How [many|much|little|a] stairs are there in the lighthouse? :: + stairs
    We waited for [several|much|a little|every] hours, but the comet never came. :: + hours
    There is not [much|many|few|several] time before the volcano wakes up. :: u time
    [Neither|Both|All|Many] of the two keys fits the lock. :: There are two keys, and not one of them fits. “Fits” goes with just one, so we use “neither”.
    [Both|Neither|Each|Every] of my grandfathers were sailors. :: There are two, and “were” is for more than one. So we use “both”.
    The twins look so alike that I greet [each|both|all|many] one with the same name. :: “One” tells us that they come one by one, so we use “each”.
    [Every|All|Both|Several] single sock in this drawer has a hole. :: 1 single sock
    There is not [enough|many|several|few] butter for a cake as big as a bus. :: We cannot count “butter” one by one. “Enough” means as much as we need.
    There were [fewer|less|little|much] people at the pool than last week. :: We can count “people”, so we use “fewer”.
    We should put [less|fewer|many|few] salt in the soup next time. :: We cannot count “salt” one by one, so we use “less”.
    Of all the children, Emma ate the [most|more|many|much] dumplings. :: “Of all” tells us that there are more than two, so we use “most”.
    I have two hats. One is red, and [the other|another|other|others] is green. :: There are just two, so the second one is “the other”.
    This cup is broken. Could I have [another|other|others|the others] one? :: “Another” means “one more” or “a different one”.
    I do not want [those|that|this|a] boots over there, but the ones in the window. :: “Boots” are more than one, and they are over there. So we use “those”.
    The dog ate [half|both|every|many] the cake and hid the rest. :: There was one cake, and a part of it was left: “half the cake”.
    There are not [any|some|no|none] biscuits left, so stop looking. :: After “not”, we use “any”.
    There is [no|any|none|not] way to open this jar without a hammer. :: There is not one way. Before a noun we say “no”.
    The queen gave [each|all|both|many] of her nine cats its own chair. :: “Its own chair” is about one cat at a time, so we use “each”.
    We saw [an|a|many|these] eagle and a hundred angry gulls. :: v eagle`);

  // ---------- Words that compare ----------
  add(D2.comp, 4, null, `
    Of the two brothers, Ben is the [kinder|kindest|kind|more kind]. :: There are just two of them, so we use “kinder”.
    The more the wind blew, the [tighter|tightest|tight|more tight] we held the rope. :: “The more …, the tighter …”: both of them grow together.
    My soup is not as [salty|saltier|saltiest|more salty] as the sea, but nearly. :: Between “as” and “as”, the word stays as it is: “salty”.
    The snail moved [more slowly|slower than|slowest|slow] than a man asleep. :: The word tells us how it moved. A word with “ly” takes “more”.
    This is the [least|less|little|fewest] comfortable chair in the whole house. :: “In the whole house” tells us that there are many. “Least” is the opposite of “most”.
    A pony is not as [expensive|more expensive|most expensive|expensiver] as an elephant, but it eats your hat. :: Between “as” and “as”, the word stays as it is: “expensive”.
    The ghost was far [friendlier|friendliest|friendly|more friendlier] than the people who lived there. :: “Than” compares two, so we use “friendlier”. The word “far” only makes it stronger.
    Of all the instruments, the bagpipes sang the [most loudly|more loudly|loudly|most loudlier]. :: “Of all” tells us that there are more than two. The word tells us how they sang.
    Tom’s first joke was weird, but the one about the potato was even [weirder|weirdest|weird|more weirder]. :: “Even” tells us that two jokes are compared, so we use “weirder”.
    The second cave was [darker|darkest|dark|more darker] and much colder than the first. :: “Than the first” compares two caves, so we use “darker”.
    The nearer we came, the [stranger|strangest|strange|more stranger] the music sounded. :: “The nearer …, the stranger …”: both of them grow together.
    Which is [angrier|angriest|angry|most angry], a wet cat or a hungry goose? :: Two animals are compared, so we use “angrier”.
    Which of these nine clocks is the [rarest|rarer|rare|most rare]? :: There are nine of them, so we use “rarest”.
    My cousin lives [farther|farthest|far|more far] from the sea than we do. :: “Than” compares two places. We say far, farther, farthest.
    The [oddest|odder|odd|most oddest] thing about our cat is her moustache. :: Of all the things about her, this one comes first. So we use “oddest”.
    Nobody got to the table [sooner|soonest|soon|more soon] than the goalie when lunch came. :: “Than” compares, so we use “sooner”.
    The princess was as [brave|braver|bravest|more brave] as the dragon was lazy. :: Between “as” and “as”, the word stays as it is: “brave”.
    The first web was sticky, but the one behind the door was even [stickier|stickiest|sticky|more stickier]. :: “Even” tells us that two things are compared, so we use “stickier”.
    Of the two maps, this one is [more useful|most useful|useful|usefuller]. :: There are just two maps. “Useful” takes “more”.
    The baby grew [heavier and heavier|heaviest and heaviest|heavy and heavier|more and more heavier] as we climbed. :: It went on and on. We say the same word twice: “heavier and heavier”.
    Dad sings [more happily|most happily|happily|happier] when nobody is listening than when we all sit there. :: “Than” compares. The word tells us how he sings, and a word with “ly” takes “more”.
    That was by far the [silliest|sillier|silly|most silliest] hat in the parade. :: “In the parade” tells us that there were many hats, so we use “silliest”.
    A cheetah runs [more quickly|most quickly|quickly|quicklier] than a car in the city. :: “Than” compares. A word with “ly” takes “more”.
    There is nothing [scarier|scariest|scary|more scarier] than a quiet two-year-old. :: “Than” compares, so we use “scarier”.
    The ice was thin at the edge, but it was [thinnest|thinner|thin|more thin] of all in the middle. :: “Of all” tells us that no place was thinner. So we use “thinnest”.
    The later it got, the [bolder|boldest|bold|more bolder] the possums became. :: “The later …, the bolder …”: both of them grow together.
    My left foot is a little [narrower|narrowest|narrow|more narrower] than my right one. :: “Than” compares two feet, so we use “narrower”.
    This puzzle has [fewer|less|fewest|least] pieces than the other one. :: We can count pieces, so we use “fewer”.
    The least expensive tent was also the [wettest|wetter|wet|more wet] one in the shop. :: “In the shop” tells us that there were many tents, so we use “wettest”.
    We were hungry, but the bears were [hungrier|hungriest|hungry|more hungrier]. :: We and the bears are compared, so we use “hungrier”.`);

  // ---------- More than one ----------
  add(D2.plural, 3, null, `
    Every [fireman|firemen|firemans|firemens] on the truck had a moustache. :: “Every” goes with just one: one fireman, two firemen.
    Two [snowmen|snowman|snowmans|snowmens] were guarding the gate when we came home. :: “Were” means more than one: one snowman, two snowmen.
    Several of her [grandchildren|grandchild|grandchilds|grandchildrens] were hiding in the wardrobe. :: “Several” means more than two: one grandchild, two grandchildren.
    Not one of the [policewomen|policewoman|policewomans|policewomens] had seen the goat. :: There is a whole group, and not one of them had seen it: one policewoman, two policewomen.
    Another [postman|postmen|postmans|postmens] has run away from our goose. :: “Another” means one more: one postman, two postmen.
    The [wives|wife|wifes|wife’s] of the two captains were both better sailors. :: “Were both” means two: one wife, two wives.
    There are three [bookshelves|bookshelf|bookshelfs|bookshelf’s] in the hall, and none of them is straight. :: “Three” means more than one: one bookshelf, two bookshelves.
    The gardener keeps all of his [penknives|penknife|penknifes|penknife’s] in one sock. :: “All of” means more than one: one penknife, two penknives.
    A few [werewolves|werewolf|werewolfs|werewolf’s] came to the party dressed as sheep. :: “A few” means more than one: one werewolf, two werewolves.
    Three [dormice|dormouse|dormouses|dormices] were fast asleep in the teapot. :: “Were” means more than one: one dormouse, two dormice.
    Each [salesman|salesmen|salesmans|salesmens] at the market shouted louder than the last. :: “Each” goes with just one: one salesman, two salesmen.
    Neither [half|halves|halfs|half’s] of the broken plate was big enough for a pea. :: “Neither” goes with just one: one half, two halves.
    The [grandchild|grandchildren|grandchilds|grandchildrens] of a pirate is never bored. :: “Is” tells us about just one: one grandchild, two grandchildren.
    Not a single [snowman|snowmen|snowmans|snowmens] was left when the sun came out. :: “Not a single” goes with just one: one snowman, two snowmen.
    Neither [calf|calves|calfs|calf’s] would drink from the bottle. :: “Neither” goes with just one: one calf, two calves.`);
  add(D2.plural, 4, null, `
    The two [passers-by|passer-bys|passers-bys|passer-by] helped us to push the car. :: The word for the people gets the s: one passer-by, two passers-by.
    Both of my [sisters-in-law|sister-in-laws|sisters-in-laws|sister-in-law] play the trumpet. :: The word for the people gets the s: one sister-in-law, two sisters-in-law.
    There were a dozen [octopuses|octopus|octopus’s|octopusses] in the painting. :: After an s, we add es: one octopus, two octopuses.
    We picked nine [tomatoes|tomatos|tomato|tomato’s] and one very lost snail. :: “Tomato” gets es: one tomato, two tomatoes.
    My scissors are blunt, and [they are|it is|that is|he is] full of glue. :: We say “scissors” and “they” even for one pair.
    Maths [is|are|were|have] the last lesson of the day. :: “Maths” ends with an s, but it is one thing.
    The news about the lost parrots [is|are|were|have] good at last. :: “News” ends with an s, but it is one thing.
    The police [are|is|was|has] looking for a man with a very big spoon. :: “Police” has no s, but it always means more than one.
    My grandfather keeps his [handkerchiefs|handkerchief|handkerchiefes|handkerchief’s] in a teapot. :: This word does not get es: one handkerchief, two handkerchiefs.
    The [roofs|roofes|roof|roof’s] of three houses blew away. :: “Roof” just gets an s, not es: one roof, two roofs.
    There are twenty [chiefs|chieves|chief|chief’s] in the story, and not one of them can cook. :: “Chief” does not change its f to v: one chief, two chiefs.
    The band has three [pianos|pianoes|piano|piano’s] but only one player. :: “Piano” just gets an s, not es: one piano, two pianos.
    The firefighters are the [heroes|heros|hero|hero’s] of this story. :: “Hero” gets es: one hero, two heroes.
    We heard two [echoes|echos|echo|echo’s] of every word. :: “Echo” gets es: one echo, two echoes.
    The boat sailed past seven [volcanoes|volcano|volcano’s|volcanose] in one day. :: “Volcano” gets es: one volcano, two volcanoes.
    One [species|specie|speciesses|speci] of frog can sleep for years. :: One species, two species. The word does not change.
    Three [aircraft|aircrafts|aircraft’s|airscraft] landed on the beach. :: One aircraft, two aircraft. The word does not change.
    The ranger counted ninety [bison|bisons|bison’s|bisen] in the valley. :: One bison, two bison. The word does not change.
    The [salmon|salmons|salmon’s|salmen] were jumping up the waterfall. :: One salmon, two salmon. The word does not change.
    One tiny [louse|lice|louses|lices] can make a whole class itch. :: “One” goes with just one: one louse, two lice.
    The head [lice|louse|louses|lices] were not invited to the sleepover. :: “Were” means more than one: one louse, two lice.
    The [mothers-in-law|mother-in-laws|mothers-in-laws|mother-in-law] sat at one end of the table. :: The word for the people gets the s: one mother-in-law, two mothers-in-law.
    We need two [spoonfuls|spoonsful|spoonful|spoonfulls] of honey. :: One spoonful, two spoonfuls. The s goes at the end.
    There were muddy [hoofprints|hoovesprints|hoofprint|hoofsprint] all over the cake. :: The s goes at the end of the whole word: one hoofprint, two hoofprints.
    The horse lifted its front [hooves|hoof|hoofes|hoofs’] and danced. :: One hoof, two hooves. The f changes to v.
    The [scarves|scarf|scarfes|scarf’s] that Grandma knits are three metres long. :: “Are” means more than one. The f changes to v: one scarf, two scarves.
    A [crisis|crises|crisises|crisi] is not the right time to look for your socks. :: “A” goes with just one: one crisis, two crises.
    The [cacti|cactus|cactis|cactuss] in the window were wearing tiny hats. :: “Were” means more than one: one cactus, two cacti. We can also say “cactuses”.
    All the king’s [elves|elf|elfs|elve] had gone home early. :: “All” means more than one. The f changes to v: one elf, two elves.
    Her [trousers were|trousers was|trouser were|trouser was] still hanging on the scarecrow. :: We say “trousers” and “were” even for one pair.`);
})();
