// More sentences, so that no two levels of a kind share one, and 40 or more for each level of end, apos, where, both and exact. The forms are those of the files they are added to.
// Here are also the easy sentences of level 1 for apos and speech. exam.html does not load this file, see language-more.js.
if (typeof module !== 'undefined') Object.assign(globalThis, { LANGUAGE_DATA: require('./language-data.js'), LANGUAGE_DATA_2: require('./language-data-2.js'), LANGUAGE_DATA_3: require('./language-data-3.js'), LANGUAGE_DATA_4: require('./language-data-4.js'), LANGUAGE_DATA_5: require('./language-data-5.js') });
if (typeof lines === 'undefined') globalThis.lines = text => text.trim().split('\n').map(l => l.trim()); // in Node every file has its own names
const LANGUAGE_MORE_4 = {
  // Level 3 has its own telling and asking sentences. Longer ones than in levels 1 and 2
  endThird: {
    tells: lines(`
      Nobody on the ferry noticed that the dog was steering.
      Before breakfast, the goat had already eaten the newspaper.
      My grandmother keeps a spare tooth in the sugar bowl.
      The longest worm in our garden is called Spaghetti.
      Under the bridge lives a duck that hates bread.
      Three of the cakes were made of soap.
      Every night the lighthouse winks at our bedroom window.
      The knight took off his helmet to scratch his ear.
      Some of the pumpkins were bigger than our car.
      After the storm, there was a canoe in the tree.
      Our teacher can write on the board with both hands.
      The smallest elephant carried the biggest drum.
      Without his glasses, Grandpa waved at a letterbox.
      A family of possums has moved into the piano.
      The clown keeps his lunch in his left shoe.
      Only one of the seven rowers had brought an oar.
      Behind the curtain stood a very embarrassed ghost.
      The baker painted a moustache on every bun.
      Even the snail got to the bus stop before me.
      From the top of the tower, the cows look like ants.`),
    asks: lines(`
      Would you like to hold the end of this crocodile?
      Should we tell the king that his crown is a cake tin?
      Has the parrot learnt any polite words yet?
      Were the penguins supposed to be in the swimming pool?
      Whose idea was it to put jelly in the trumpet?
      Could somebody please help me out of this barrel?
      Which of these keys opens the dungeon?
      Did the astronaut really take a sandwich to the moon?
      How many clowns can fit into one small car?
      Does the moon follow everybody home?
      Where has the rest of my sandwich gone?
      Must the robot sleep in my bed again tonight?
      Why would anybody paint a cow green?
      Are you sure that this bridge is strong enough?
      When did you last see your other gumboot?
      Have the ants found our picnic already?
      What happened to the end of this story?
      Is it true that snails can sleep for years?
      Who taught your grandmother to skateboard?
      Will there be any cake left for the band?
      May I borrow your umbrella for my snowman?
      How on earth did the piano get up the stairs?
      Was the ghost wearing slippers?
      Do your cousins always arrive by helicopter?
      What on earth is that smell?`),
  },
  // Level 4, one mark, but the sentence sounds like the other kind. :: why
  endLast: lines(`
      I wonder what the whale is singing about. :: “I wonder” tells us what somebody is thinking. The sentence is not asking.
      You did shut the gate, didn’t you? :: “Didn’t you” at the end turns the sentence into a question.
      Nobody knows why the lighthouse keeper paints his toenails. :: “Nobody knows” tells us something. The word “why” in the middle does not make it a question.
      That is not your real nose, is it? :: “Is it” at the end turns the sentence into a question.
      Tell me where you hid the last biscuit. :: It tells somebody what to do. The word “where” in the middle does not make it a question.
      Can you tell me where you hid the last bun? :: “Can you tell me” asks something.
      What the goat did next surprised the whole street. :: “What the goat did next” is a thing that surprised the street. The sentence is not asking.
      What did the goat do next to surprise us all? :: “What did the goat do” asks something.
      The magician would not say how he did the trick. :: It tells us what the magician did. The word “how” in the middle does not make it a question.
      The soup is not supposed to move, is it? :: “Is it” at the end turns the sentence into a question.
      I would love to know who ate my crayons. :: It tells us what I would love. The word “who” in the middle does not make it a question.
      Would you love to know who ate your crayons? :: “Would you” asks something.
      Whoever left this tuba in the bath should come and get it. :: “Whoever” means the person who did it. The sentence is not asking.
      Do you know whether owls can swim? :: “Do you know” asks something.
      Emma had no idea which way the river went. :: It tells us about Emma. The word “which” in the middle does not make it a question.
      We should turn left at the giant prawn, shouldn’t we? :: “Shouldn’t we” at the end turns the sentence into a question.
      How the ants carried off the whole cake is still a mystery. :: “How the ants carried off the whole cake” is the mystery. The sentence is not asking.
      How far did the ants carry that cake? :: “How far did” asks something.
      Please find out when the last ferry leaves. :: It tells somebody what to do. The word “when” in the middle does not make it a question.
      Could you find out when the first ferry leaves? :: “Could you” asks something.
      Grandpa forgot where he had parked the tractor. :: It tells us what Grandpa forgot. The word “where” in the middle does not make it a question.
      Your cat has never driven a bus before, has she? :: “Has she” at the end turns the sentence into a question.
      It does not matter whose fault it was. :: It tells us that something does not matter. The word “whose” in the middle does not make it a question.
      Does it matter whose turn it is? :: “Does it matter” asks something.
      When the clock strikes twelve, the statues stretch their legs. :: “When the clock strikes twelve” only tells us the time. The sentence is not asking.
      Ruby explained why there was a tent in the kitchen. :: It tells us what Ruby did. The word “why” in the middle does not make it a question.
      Did Ruby explain why there was a horse in the hall? :: “Did Ruby explain” asks something.
      If nobody wants the last pancake, may I have it? :: “May I have it” asks something.
      The twins argued about who should pat the shark first. :: It tells us what the twins did. The word “who” in the middle does not make it a question.
      You can hear the drums from here, can’t you? :: “Can’t you” at the end turns the sentence into a question.`),

  // Level 1, short forms that children say every day, and one owner
  aposFirst: {
    short: lines(`
      I [can’t] find my hat. :: cannot | n and the o
      We [don’t] eat mud. :: do not | o
      [It’s] a hot day. :: It is | i
      [I’m] in the bath. :: I am | a
      The dog [isn’t] wet. :: is not | o
      Ben [didn’t] cry. :: did not | o
      [That’s] my bed! :: That is | i
      [He’s] up a tree. :: He is | i
      [She’s] a fast runner. :: She is | i
      Fish [can’t] sing. :: cannot | n and the o
      [We’re] on the bus. :: We are | a
      [You’re] on my foot. :: You are | a
      Cows [don’t] fly. :: do not | o
      The egg [isn’t] hot yet. :: is not | o
      [They’re] in the pool. :: They are | a
      [I’ll] feed the hens. :: I will | wi
      The van [didn’t] stop. :: did not | o
      I think [it’s] a frog. :: it is | i
      Look, [he’s] asleep! :: he is | i
      The cups [aren’t] clean. :: are not | o
      [We’ll] swim after lunch. :: We will | wi
      Mum said that [I’m] tall. :: I am | a
      Sam [can’t] reach the tap. :: cannot | n and the o
      Hens [don’t] have teeth. :: do not | o
      [You’ll] get wet out there. :: You will | wi`),
    owner: lines(`
      This is [Ben’s] hat. :: Ben, hat
      The [cat’s] bed is red. :: one cat, bed
      I like [Emma’s] bike. :: Emma, bike
      The [pig’s] nose is pink. :: one pig, nose
      Where is [Dad’s] cup? :: Dad, cup
      The [frog’s] legs are long. :: one frog, legs
      [Sam’s] sock has a hole. :: Sam, sock
      A [bird’s] nest fell down. :: one bird, nest
      We fed [Jack’s] fish. :: Jack, fish
      The [cow’s] bell rang. :: one cow, bell
      I sat in [Mum’s] chair. :: Mum, chair
      The [duck’s] egg is blue. :: one duck, egg
      Can I pat [Ruby’s] dog? :: Ruby, dog
      The [boy’s] kite is up high. :: one boy, kite
      The [girl’s] hands are cold. :: one girl, hands
      [Max’s] tent is green. :: Max, tent
      The [bear’s] cave is dark. :: one bear, cave
      The [hen’s] legs are thin. :: one hen, legs
      [Tom’s] cake has ants on it. :: Tom, cake
      The [ant’s] home is small. :: one ant, home
      The [snake’s] skin is dry. :: one snake, skin
      We hid in [Grace’s] shed. :: Grace, shed
      The [fox’s] tail is white. :: one fox, tail
      The [king’s] bath is full. :: one king, bath
      A [crab’s] shell is hard. :: one crab, shell`),
  },
  // Level 1: a few words, and then who says them
  speechFirst: lines(`
      I am hot, | said Ben.
      Look at me! | yelled Ruby.
      Where is my bag? | asked Sam.
      The bus is here, | said Mum.
      Can I come too? | asked Emma.
      I like plums, | said Jack.
      Stop! | shouted Dad.
      My dog can swim, | said Grace.
      Is it lunchtime? | asked Max.
      We are lost, | said Tom.
      I want a drink, | said the baby.
      Who has my pen? | asked the teacher.
      The pool is cold, | said Ruby.
      Get down! | shouted Mum.
      This is fun, | said Ben.
      What is in the box? | asked Grace.
      I can hop, | said the frog.
      My sock is wet, | said Sam.
      Are you awake? | asked Jack.
      Here comes the train! | yelled Max.
      It is my turn, | said Emma.
      I hid the key, | said the king.
      Did you see that? | asked Tom.
      The jam is all gone, | said Dad.
      I will help you, | said the nurse.
      Run! | yelled the pirate.
      You are very small, | said the giant.
      Do you like fish? | asked the cat.
      The moon is up, | said Grandma.
      I feel sick, | said Jack.
      Can we go home? | asked Ruby.
      My shoe is stuck, | said the clown.
      Is that my egg? | asked the hen.
      Go away! | shouted the troll.
      I made a card for you, | said Grace.
      The baby is asleep, | whispered Mum.
      How old are you? | asked the queen.
      I found a shell, | said Ben.
      We need more milk, | said Grandpa.
      Why are you sad? | asked the bear.
      The tent fell down, | said Emma.
      I am the winner! | cried the snail.
      The soup is ready, | said the cook.
      Where are my socks? | asked Dad.
      I can see the sea! | yelled Ben.
      You are next, | said the dentist.
      May I have a plum? | asked Sam.
      It is too dark, | said Emma.
      Wait for me! | shouted Jack.
      This bed is hard, | said the queen.`),

  where: [lines(`
      . The cat| is up| the tree* I| can hear it. :: “The cat is up the tree” tells us one thing. Then a new sentence starts.
      . We| ate| the cake* it| was very| good. :: “We ate the cake” tells us one thing. Then a new sentence starts.
      . The bell| rang* the children| ran| inside. :: “The bell rang” is short, but it is a whole sentence.
      . I lost| my| hat* the wind| took it. :: “I lost my hat” tells us one thing. Then a new sentence starts.
      . The milk| is| hot* do not| drink it. :: “The milk is hot” tells us one thing. Then a new sentence starts.
      . Max| hid| in a box* we could| see| his feet. :: “Max hid in a box” tells us one thing. Then a new sentence starts.
      . The frog| can| jump* it has| long legs. :: “The frog can jump” tells us one thing. Then a new sentence starts.
      . The duck| sat| down* it had| sore| feet. :: “The duck sat down” is short, but it is a whole sentence.
      . My| bed| is wet* the roof| has a| hole. :: “My bed is wet” tells us one thing. Then a new sentence starts.
      . Shut| the gate* the pigs| will| get out. :: “Shut the gate” tells somebody what to do. It is a whole sentence.
      . We| made| a boat* it sank| in the pool. :: “We made a boat” tells us one thing. Then a new sentence starts.
      . The snake| is| asleep* walk| past| it slowly. :: “The snake is asleep” tells us one thing. Then a new sentence starts.
      , We need eggs* milk| and| jam. :: [LIST]
      , I can see| a bus* a van| and| a truck. :: [LIST]
      , The dog| is big* wet| and| happy. :: The comma goes between two words in the list. Before the last one we write “and”.
      , Ruby* Sam| and Max| sat on| the wall. :: The comma goes between two names in the list. Before the last one we write “and”.
      , Ducks| can walk* swim| and| fly. :: The comma goes between two words in the list. Before the last one we write “and”.
      , We| saw| ants* bees| and a| spider. :: [LIST]
      , The cake| has| nuts* plums| and| jam in it. :: [LIST]
      , I| drew a cat* a house| and| the sun. :: [LIST]
      , The soup| is thick* green| and| cold. :: The comma goes between two words in the list. Before the last one we write “and”.
      , Mum| got a hat* a scarf| and a| red coat. :: [LIST]`), lines(`
      . The baby| dropped| her spoon* our dog| licked| it clean. :: “The baby dropped her spoon” tells us one thing. Then a new sentence starts.
      . Our| boat has| a hole* we should| not go| far. :: “Our boat has a hole” tells us one thing. Then a new sentence starts.
      . Jack| climbed| the tall tree* he could| see the| sea. :: “Jack climbed the tall tree” tells us one thing. Then a new sentence starts.
      . The robot| needs a| rest* its lights| are| going out. :: “The robot needs a rest” tells us one thing. Then a new sentence starts.
      . Do not| wake| the giant* he| gets very| cross. :: “Do not wake the giant” tells somebody what to do. Then a new sentence starts.
      . The library| was| quiet* a mouse| was reading| a map. :: “The library was quiet” tells us one thing. Then a new sentence starts.
      , The witch| put| frogs* socks| and old| cheese in the pot. :: [LIST]
      , Grandpa| grows| beans* corn, carrots| and very| big pumpkins. :: [LIST]
      , Sam can| juggle| eggs* spoons| and| wet sponges. :: [LIST]
      , We rode| a bus* a train| and then| a very slow| donkey. :: [LIST]
      , The pirate| lost his| hat* his map| and| his left boot. :: [LIST]
      , The kitten| is| soft* sleepy| and| full of milk. :: [LIST]
      , Yes* the shop| sells| hats| for dogs. :: “Yes” is the answer. The comma keeps it apart from the sentence that follows.
      , No* we| cannot| keep| the crocodile. :: “No” is the answer. The comma keeps it apart from the sentence that follows.
      , Ruby* your frog| is in| the| sink. :: We talk to Ruby. The comma keeps her name apart from what we tell her.
      , Hurry| up* Tom. The| bus| is here. :: We talk to Tom. The comma keeps his name apart from what we tell him.
      “ Ben asked,* Is| that| my| sandwich?” :: “Is that my sandwich?” is what Ben asked. The speech marks open before his first word.
      “ The| farmer shouted,* Get| off| the roof!” :: “Get off the roof!” is what the farmer shouted. The speech marks open before the first word of that.
      ” “My| kite| is stuck,* said| Emma| to the bird. :: Emma said “My kite is stuck”. The speech marks close after that, behind the comma.
      ” “Who| ate| the pie?* asked| the| cook. :: The cook asked “Who ate the pie?”. The speech marks close after that, behind the question mark.
      ” “The| whale| waved!* cried| Grace| and Max. :: They cried “The whale waved!”. The speech marks close after that, behind the exclamation mark.
      “ Mum| said,* Your| boots| are full of| sand.” :: Mum said the words about the boots. The speech marks open before the first of them.`), lines(`
      , When the| tide| went out* we found| a rusty| anchor. :: “When the tide went out” is the first part. The comma goes after it.
      , If the| parrot| gets loose* close| all| the windows. :: “If the parrot gets loose” is the first part. The comma goes after it.
      , Since the| lift| was broken* we carried| the piano| upstairs. :: “Since the lift was broken” is the first part. The comma goes after it.
      , Before| the show| began* the clown| lost| his nose. :: “Before the show began” is the first part. The comma goes after it.
      , Although| the box| was small* nobody| could| lift it. :: “Although the box was small” is the first part. The comma goes after it.
      , Unless| you like| spiders* do not| open| that cupboard. :: “Unless you like spiders” is the first part. The comma goes after it.
      , At the| end of| the street* you will| see a| purple house. :: “At the end of the street” tells us where. The comma goes after it.
      , Early| the next| morning* the campers| heard| a loud snore. :: “Early the next morning” tells us when. The comma goes after it.
      , With| a loud| pop* the balloon| flew| across the room. :: “With a loud pop” tells us how. The comma goes after it.
      , During| the| concert* a pigeon| sat| on the drummer. :: “During the concert” tells us when. The comma goes after it.
      , The dragon| cooked| the rice* burnt the toast| and| melted the spoons. :: [LIST]
      , We visited| a cheese factory* a castle| with a moat| and a| very small zoo. :: [LIST]
      . The| ferry left| while| we were eating* we had| to swim| back. :: “While we were eating” belongs to “The ferry left”. After that a new sentence starts.
      . Ben| wore gloves| because| the snake was cold* it| seemed| very grateful. :: “Because the snake was cold” belongs to “Ben wore gloves”. After that a new sentence starts.
      . The| lights| went out* when they| came on again, the| cake| had gone. :: “The lights went out” is a whole sentence. “When they came on again” belongs to the next one.
      . We| can cross| the river if| the bridge holds* I| will| go last. :: “If the bridge holds” belongs to “We can cross the river”. After that a new sentence starts.
      . The| scientist| opened the jar* although| it was tiny, the| bug| could sing. :: “The scientist opened the jar” is a whole sentence. “Although it was tiny” belongs to the next one.
      “ “This tunnel,” said the guide,* goes| all| the way| to the beach.” :: The guide is still talking. The speech marks open again before “goes”.
      “ “When I was young,” said Grandma,* I| had| a pet| goose.” :: Grandma is still talking. The speech marks open again before “I had a pet goose”.
      ” “The bridge| is| closed,* said| the guard,| “but you can swim.” :: The guard said “The bridge is closed”. The speech marks close after that, before “said”.
      ” “How| did a| horse get in here?* the| puzzled| dentist asked. :: The question is what the dentist said. The speech marks close after the question mark.
      “ The captain looked at the empty plate and asked,* Has| anybody| seen| the parrot?” :: The captain asked the question about the parrot. The speech marks open before “Has”.`)]
    .map(list => list.map(l => l.replace('[LIST]', 'The comma goes between two things in the list. Before the last one we write “and”.'))),

  both: [lines(`
      can | I ___ ride a bike. | Open the ___ of beans. | will/1 | tin/2 | jar/2 :: to be able to :: a tin for food
      band | The ___ played a loud song. | She put a rubber ___ around the cards. | singer/1 | ring/2 | choir/1 :: a group that makes music :: a thin, stretchy ring
      box | Put the toys in the ___. | The two men will ___ in a ring. | bag/1 | fight/2 | basket/1 :: a thing with four sides and a lid :: to fight with thick gloves on
      club | He joined a chess ___. | The giant carried a wooden ___. | team/1 | spoon/2 | chair/2 :: a group that meets to do something together :: a heavy stick
      dress | Emma wore a green ___. | Please ___ the baby. | hat/1 | wash/2 | coat/1 :: a thing that you wear :: to put clothes on somebody
      drop | Do not ___ the eggs. | A ___ of rain fell on my nose. | break/1 | bit/2 | cook/1 :: to let something fall :: a tiny bit of water
      dust | There is ___ under my bed. | I will ___ the shelf with a cloth. | dirt/1 | wipe/2 | fluff/1 :: very fine, dry dirt :: to clean something that is dry
      fall | Be careful, or you will ___. | He had a bad ___ from his bike. | slip/1 | cut/2 | trip/1 :: to go down to the ground :: what happens when somebody goes down hard
      fan | It was hot, so I turned on the ___. | I am a big ___ of that team. | tap/1 | friend/2 | light/1 :: a machine that moves the air :: a person who likes something a lot
      foot | I hurt my left ___. | We sat at the ___ of the hill. | arm/1 | top/2 | hand/1 :: the part of the body that we stand on :: the lowest part
      glasses | Grandma cannot read without her ___. | Put the juice into six tall ___. | books/1 | cups/2 | jugs/2 :: things that help us to see :: things that we drink from
      hand | I hold the pencil in my ___. | Please ___ me the salt. | mouth/1 | pass/2 | give/2 :: the end of the arm :: to give
      jam | I like ___ on my toast. | The cars were stuck in a traffic ___. | honey/1 | light/2 | butter/1 :: something sweet, made of fruit :: many cars that cannot move
      lie | I like to ___ on the grass. | It is not true. It is a ___. | sit/1 | story/2 | joke/2 :: to rest flat on something :: something that is not true
      line | Draw a straight ___. | We stood in a ___ at the shop. | path/1 | row/2 | crowd/2 :: a long, thin mark :: a row of people
      nut | The squirrel ate a ___. | The ___ came off the bolt. | seed/1 | cap/2 | plum/1 :: a seed with a hard shell :: a small piece of metal that goes on a bolt
      pet | My ___ is a lizard. | You can ___ the dog on its back. | brother/1 | scratch/2 | friend/1 :: an animal that lives with you :: to stroke
      pool | We swam in the ___. | Uncle Tom plays ___ with a long stick. | river/1 | hockey/2 | sea/1 :: water that people swim in :: a game with balls on a table
      row | We sat in the front ___. | We had to ___ the boat to the island. | seat/1 | sail/2 | bus/1 :: a line of seats :: to move a boat with oars
      sign | The ___ says “Stop”. | Please ___ your name here. | driver/1 | write/2 | paper/1 :: a board that tells you something :: to write your own name
      slide | The children went down the ___. | Socks help you ___ on the floor. | hill/1 | skate/2 | stairs/1 :: a thing to play on :: to move smoothly
      stamp | Put a ___ on the letter. | Do not ___ your feet. | sticker/1 | wet/2 | lid/2 :: a small piece of paper that pays for the post :: to put the foot down hard
      tap | Turn off the ___. | I felt a ___ on my shoulder. | radio/1 | hand/2 | lamp/1 :: the thing that water comes out of :: a light touch
      top | We climbed to the ___ of the hill. | The ___ spins on the table. | end/1 | wheel/2 | bottom/1 :: the highest part :: a toy that turns round and round`), lines(`
      bowl | I ate a ___ of soup. | It is your turn to ___ the ball. | cup/1 | hit/2 | plate/1 :: a deep, round dish :: to throw the ball in cricket
      calf | The cow licked her ___. | I have a sore ___ from running. | baby/1 | knee/2 | foot/2 :: a baby cow :: the back of the leg, under the knee
      check | ___ your work before you hand it in. | His shirt has a red ___ on it. | Read/1 | stripe/2 | stain/2 :: to look if it is right :: a pattern of squares
      coach | The ___ showed us how to kick. | We went to the city in a ___. | captain/1 | car/2 | taxi/2 :: a person who trains a team :: a big, comfortable bus
      cross | Look both ways before you ___ the road. | Dad was ___ about the mud. | enter/1 | angry/2 | sad/2 :: to go from one side to the other :: angry
      date | What is the ___ today? | He ate a sticky, brown ___. | time/1 | sweet/2 | cake/2 :: the day, the month and the year :: a sweet fruit from a palm
      deck | The sailors washed the ___ of the ship. | Take a card from the ___. | side/1 | table/2 | floor/1 :: the floor of a ship :: a set of cards
      field | The cows are in the ___. | It is our turn to ___, so stand near the fence. | shed/1 | throw/2 | barn/1 :: open land with grass :: to catch and stop the ball in cricket
      film | We saw a funny ___ at the cinema. | A thin ___ of ice covered the pond. | cartoon/1 | sheet/2 | layer/2 :: a movie :: a very thin layer
      ground | The nut fell to the ___. | He ___ the corn to make flour. | floor/1 | crushed/2 | grass/1 :: the earth under our feet :: broke it into powder
      iron | The old gate is made of ___. | I must ___ my shirt for the party. | wood/1 | wash/2 | steel/1 :: a strong metal :: to press clothes until they are smooth
      key | I cannot open the door without the ___. | Press the black ___ on the piano. | handle/1 | button/2 | code/1 :: a thing that opens a lock :: a part of the piano that you press
      lap | The cat slept on my ___. | We ran one ___ around the oval. | bed/1 | race/2 | chair/1 :: the top of your legs when you sit :: once around
      log | He sat on a ___ by the fire. | You must ___ on before you use the computer. | stool/1 | sign/2 | rock/1 :: a thick piece of a tree :: to type your name and password
      mean | What does this word ___? | It is ___ to laugh at him. | say/1 | rude/2 | nasty/2 :: to tell us something :: not kind
      note | She left a ___ on the fridge. | Sing the high ___ again. | message/1 | song/2 | part/2 :: a short message :: one sound in a song
      palm | We sat under a tall ___. | He held the coin in his ___. | tree/1 | hand/2 | fist/2 :: a tree that grows in warm places :: the inside of the hand
      pitch | We cannot ___ the tent in this wind. | The players ran onto the ___. | fold/1 | field/2 | oval/2 :: to put up :: a place where a team plays
      punch | A boxer can ___ very hard. | I drank a glass of fruit ___. | hit/1 | juice/2 | drink/2 :: to hit with the fist :: a drink made of many juices
      race | Who won the ___? | I will ___ you to the corner. | game/1 | follow/2 | prize/1 :: a test of who is the fastest :: to try to get there first
      second | Ruby came ___, just behind Tom. | Wait a ___, I am nearly ready. | last/1 | minute/2 | moment/2 :: after the first :: a very short time
      spot | Our dog has a black ___ on its ear. | Can you ___ the owl in the tree? | patch/1 | see/2 | mark/1 :: a small, round mark :: to see something that is hard to find
      stage | The singers walked onto the ___. | The first ___ of the race is all uphill. | bus/1 | part/2 | train/1 :: the high floor where a show is :: one part of something long
      chest | The pirate buried a ___ full of gold. | The doctor listened to my ___ because I had a cough. | box/1 | bag/1 | back/2 :: a big, strong box with a lid :: the front of your body, under your neck`), lines(`
      address | Write the ___ on the envelope. | The mayor will ___ the crowd at noon. | name/1 | join/2 | stamp/1 :: where somebody lives :: to give a talk to
      arms | The octopus waved all of its ___. | The guards laid down their ___ when the war ended. | legs/1 | flags/2 | shields/2 :: parts of the body :: things to fight with
      book | I read a ___ about whales. | You need to ___ a table, because the place is always full. | story/1 | find/2 | poem/1 :: pages with a cover :: to ask them to keep it for you
      branch | The owl sat on a ___. | The bank has a ___ in our town. | post/1 | building/2 | roof/1 :: an arm of a tree :: one of many offices or shops
      case | Pack your ___ for the trip. | The detective solved the ___. | bag/1 | puzzle/2 | trunk/1 :: a box for clothes :: something that the police try to find out
      charge | There is no ___ to visit the museum. | You must ___ the battery every night. | fee/1 | change/2 | need/1 :: money that you have to pay :: to fill it with power
      company | The dog keeps me ___ when I am alone. | She started a ___ that makes tents. | warm/1 | factory/2 | shop/2 :: being with somebody :: a business
      cover | ___ the bowl with a plate. | The ___ of the book is torn. | Fill/1 | page/2 | back/2 :: to put something over it :: the outside of a book
      crane | A ___ lifted the steel beams. | The ___ flew over the lake on its long wings. | truck/1 | eagle/2 | robot/1 :: a tall machine that lifts things :: a tall bird with long legs
      degree | The water got one ___ warmer. | She studied for years to get a ___ in science. | bit/1 | job/2 | prize/2 :: a small step on a thermometer :: what you get when you finish university
      express | It is hard to ___ my thanks in words. | The ___ does not stop at small stations. | show/1 | train/2 | bus/2 :: to say what you feel or think :: a very fast train
      figure | She drew a tall ___ in a cloak. | Write the number as a ___, not as a word. | man/1 | sum/2 | lady/1 :: the shape of a person :: a sign for a number
      firm | The ground is ___ enough to walk on. | He works for a ___ that builds boats. | dry/1 | shop/2 | hard/1 :: not soft :: a business
      grave | There were flowers on the old king’s ___. | The doctor looked ___ when he gave us the bad news. | bed/1 | sad/2 | table/1 :: a place where a dead person is buried :: very serious
      mind | Would you ___ opening the window? | A good puzzle keeps your ___ busy. | like/1 | brain/2 | try/1 :: to not like something, or be upset by it :: the part of you that thinks
      model | He built a ___ of a ship from matches. | The ___ walked up and down in a silver dress. | copy/1 | dancer/2 | queen/2 :: a small copy of something :: a person who shows clothes
      odd | Seven is an ___ number. | An ___ smell came from the cave. | important/1 | awful/2 | easy/1 :: not even :: strange
      patient | You have to be ___ when you fish. | The ___ had a broken arm. | quiet/1 | boy/2 | careful/1 :: able to wait calmly :: a person who sees a doctor
      pupil | The new ___ sat down at her desk. | In the dark, the ___ of your eye gets bigger. | teacher/1 | middle/2 | girl/1 :: a child at school :: the black part in the middle of the eye
      row | The twins had a noisy ___ about the last biscuit. | There was a ___ of boots along the wall. | fight/1 | pile/2 | argument/1 :: an argument :: a straight line of things
      season | Winter is the coldest ___. | ___ the soup with salt and pepper. | month/1 | Stir/2 | time/1 :: one of four parts of the year :: to add salt, pepper or herbs
      state | Victoria is a small ___. | The kitchen was in a terrible ___ after the food fight. | town/1 | mess/2 | country/1 :: one of the parts of Australia :: how something is
      table | Lunch is on the ___. | The ___ shows how many people live in each town. | stove/1 | map/2 | bench/1 :: a thing with legs and a flat top :: numbers in rows and columns
      volume | Turn down the ___ of the television. | The third ___ of the story is the best one. | sound/1 | part/2 | noise/1 :: how loud something is :: one book of a set`)],

  exact: [lines(`
      The horse [galloped|went|trotted|limped] so fast that its rider lost his hat. :: so fast that its rider lost his hat
      The frog [leapt|moved|crawled|stepped] over the wide puddle in one big jump. :: in one big jump
      Ruby [hugged|touched|tickled|patted] Grandma with both arms and would not let go. :: with both arms
      The kitten [licked|touched|bit|scratched] my hand with its rough little tongue. :: with its rough little tongue
      The lion [roared|said|purred|squeaked] so loudly that the birds flew away. :: so loudly that the birds flew away
      The little mouse [squeaked|said|barked|roared] in its tiny, high voice. :: in its tiny, high voice
      Jack [stacked|put|threw|hid] the boxes one on top of the other. :: one on top of the other
      Dad [chopped|cut|snipped|tore] the wood with a heavy axe. :: with a heavy axe
      Emma [snipped|cut|chopped|sawed] the thread with her tiny scissors. :: with her tiny scissors
      The snow [melted|went|froze|fell] in the warm sun and ran away as water. :: ran away as water
      The balloon [popped|broke|floated|shrank] with one loud bang. :: with one loud bang
      The baby [splashed|sat|slept|swam] in the bath and made us all wet. :: made us all wet
      The duck [waddled|walked|galloped|crept] to the pond and rocked from side to side. :: rocked from side to side
      The snake [slithered|went|hopped|waddled] over the sand on its long tummy. :: on its long tummy
      The car [skidded|moved|parked|crawled] on the ice and slid right off the road. :: slid right off the road
      I was thirsty, so I [guzzled|drank|sipped|spilt] three big glasses of water without stopping. :: three big glasses of water without stopping
      “This is our secret,” Emma [whispered|said|yelled|sang] in my ear. :: This is our secret
      The girls [paddled|moved|parked|painted] their canoe over the lake. :: their canoe over the lake
      Tom [slammed|shut|locked|painted] the door so hard that the windows shook. :: so hard that the windows shook
      The mud [squelched|sounded|rang|creaked] under our wet boots. :: under our wet boots
      The leaves [rustled|moved|banged|sank] softly in the wind. :: softly in the wind
      The bees [buzzed|sounded|barked|hissed] around the flowers. :: The bees
      The snake [hissed|sounded|buzzed|squeaked] at us, with a long sss. :: with a long sss
      Sam was so tired that he [yawned|breathed|laughed|coughed] with his mouth wide open. :: so tired`), lines(`
      The old bus [rattled|sounded|hummed|purred] like a tin full of spoons. :: like a tin full of spoons
      The runner [panted|breathed|sighed|yawned] after the race, with short, fast breaths. :: with short, fast breaths
      The kettle [whistled|sounded|rumbled|clicked] with a long, high note. :: with a long, high note
      Thunder [rumbled|sounded|squeaked|tinkled] far away, low and deep. :: low and deep
      The tiny bells [tinkled|sounded|boomed|rumbled] on the kitten’s collar. :: tiny bells
      The big drum [boomed|sounded|tinkled|clicked] through the whole hall. :: The big drum
      The branch [snapped|broke|bent|swayed] in two with a sharp crack. :: in two with a sharp crack
      Ruby [wobbled|stood|marched|balanced] on the log, left and right, and then fell in. :: left and right, and then fell in
      The tall trees [swayed|moved|snapped|leaned] gently from side to side. :: gently from side to side
      Grandma [clutched|held|dropped|swung] her bag tightly, because the seagulls were near. :: tightly
      The hungry dog [begged|asked|demanded|answered] for a sausage with big, sad eyes. :: with big, sad eyes
      A bee [stung|hurt|tickled|kicked] me, and now I have an itchy red lump. :: an itchy red lump
      The crab [scuttled|went|soared|hopped] sideways into its hole on quick little legs. :: on quick little legs
      “I won! I won!” Max [cheered|said|grumbled|sighed]. :: I won! I won!
      “I suppose we have lost again,” [sighed|said|cheered|boasted] the captain. :: we have lost again
      The rain [poured|fell|dripped|drizzled] down so hard that the street became a river. :: so hard that the street became a river
      Water [dripped|ran|poured|gushed] from the tap, one slow drop after another. :: one slow drop after another
      The baby elephant [squeezed|went|strolled|soared] through the narrow gate and nearly got stuck. :: nearly got stuck
      He was late, so Dad [bolted|ate|chewed|tasted] his toast in three seconds. :: in three seconds
      The dog [buried|put|dug up|dropped] its bone under a pile of soil so that nobody would find it. :: under a pile of soil
      The ship was full of holes, and it slowly [sank|went|floated|drifted] to the bottom of the sea. :: to the bottom of the sea
      The skater [glided|moved|stumbled|stomped] smoothly over the ice without a sound. :: smoothly over the ice
      I [stumbled|walked|skipped|glided] over a root in the dark, but I did not fall. :: over a root in the dark
      The tiger [prowled|walked|skipped|galloped] around the camp at night, slow and silent. :: slow and silent`), lines(`
      The knight [hesitated|stopped|charged|rested] for a moment, not sure which door to open. :: not sure which door to open
      The bull [charged|ran|strolled|hesitated] straight at the red gate with its head down. :: straight at the red gate with its head down
      “You must never do that again,” the coach [warned|said|joked|boasted]. :: You must never do that again
      “I will bring it back tomorrow,” [promised|said|wondered|ordered] Tom. :: I will bring it back tomorrow
      Emma [confessed|said|denied|pretended] that she had eaten the last bun, and she felt better afterwards. :: she felt better afterwards
      The cat [denied|said|confessed|agreed] that it had ever been in the kitchen. :: that it had ever been in the kitchen
      The magician’s rabbit [vanished|went|arrived|hid] into thin air. :: into thin air
      The old photo has [faded|changed|cracked|shrunk], and the bright red coat is pale pink now. :: the bright red coat is pale pink now
      My jumper [shrank|changed|stretched|faded] in the hot wash, and now it only fits the cat. :: now it only fits the cat
      The crowd [scattered|moved|gathered|queued] in all directions when the goat got loose. :: in all directions
      Hundreds of people [gathered|stood|scattered|departed] around the whale to help it. :: around the whale
      The waves [pounded|hit|stroked|splashed] the rocks so hard that the ground shook. :: so hard that the ground shook
      Smoke [billowed|came|trickled|dripped] from the chimney in huge, dark clouds. :: in huge, dark clouds
      The lamp [dazzled|lit|warmed|soothed] us, and for a minute we could not see a thing. :: we could not see a thing
      The climber [clung|pointed|waved|leaned] to the rope with all her strength. :: with all her strength
      Grace [rummaged|looked|peered|glanced] through the messy drawer and threw socks everywhere. :: threw socks everywhere
      The queen [strode|walked|crept|shuffled] into the hall with long, proud steps. :: with long, proud steps
      The spy [eavesdropped|listened|shouted|chatted] behind the curtain, and nobody knew that he was there. :: nobody knew that he was there
      The two dogs [devoured|ate|nibbled|sniffed] the whole roast before we had found our forks. :: the whole roast before we had found our forks
      The car [swerved|turned|stopped|reversed] suddenly to miss a duck on the road. :: suddenly to miss a duck
      The robot [assembled|made|dismantled|drew] the chair from nine loose parts. :: from nine loose parts
      The boys [dismantled|broke|assembled|smashed] the old radio carefully, until it was only a box of screws. :: carefully, until it was only a box of screws
      The scientist [discovered|saw|invented|collected] a new kind of beetle that nobody had ever seen before. :: that nobody had ever seen before
      Uncle Tom [invented|made|discovered|copied] a machine that butters toast. There was nothing like it in the world. :: There was nothing like it in the world`)],
  MEANS: `galloped=ran as fast as a horse can|trotted=ran at an easy speed, like a pony|leapt=made a big jump|stepped=put one foot in front of the other|hugged=put both arms around somebody|tickled=touched somebody softly to make them laugh|bit=used the teeth|scratched=used the claws or the nails|purred=made the soft noise of a happy cat|squeaked=made a short, very high sound|barked=made the noise of a dog|roared=was very loud, like a lion
      stacked=put things one on top of the other|put=only tells us that it has a place now, not how|hid=put it where nobody can see it|chopped=cut with hard, heavy blows|cut=only tells us that it is in pieces, not how|snipped=cut with small, quick cuts|tore=pulled it apart with the hands|sawed=cut with a saw, to and fro|melted=turned from hard to runny because it was warm|froze=turned to ice
      popped=broke suddenly with a bang|floated=stayed up in the air or on the water|shrank=got smaller|shrunk=got smaller|splashed=made water fly about|slept=had the eyes closed and was not awake|pointed=showed something with a finger|swam=moved through the water|waddled=walked like a duck, with short steps|slithered=moved smoothly along the ground, like a snake|skidded=slid along when it should stop|parked=was put in a place to stay there
      guzzled=drank a lot, very fast|spilt=let it run out by mistake|paddled=moved a small boat with a paddle|shut=only tells us that it is not open, not how|slammed=shut it hard, with a loud noise|locked=shut it with a key|painted=put colour on it|squelched=made a wet, sucking sound|sounded=only tells us that there was a noise, not which one|rang=made the noise of a bell|rustled=made a soft, dry noise, like paper
      sank=went down under the water|hissed=made a long sss, like a snake|breathed=only tells us that air went in and out, not how|coughed=pushed air out with a rough noise|rattled=made many short, hard noises|hummed=made one low, soft sound|panted=breathed in short, fast breaths|whistled=made a high, clear sound|rumbled=made a long, deep sound|clicked=made one short, sharp sound|tinkled=made a light, ringing sound|boomed=made a loud, deep sound
      snapped=broke suddenly into two parts|swayed=moved slowly from side to side|wobbled=shook from side to side and nearly fell|stood=was on the feet|clutched=held it tightly, because of a worry|swung=moved it to and fro|demanded=asked in a strong way, as if you must get it|answered=said something back|stung=made a small, sharp hole in the skin|hurt=only tells us that there was pain, not how|kicked=hit with the foot
      scuttled=ran with short, quick steps|poured=came down or ran out fast, and a lot of it|stretched=got longer, or made itself longer|dripped=fell in single drops|drizzled=fell in very fine, light drops|gushed=ran out fast, and a lot of it|squeezed=pushed through a small space|bolted=ate so fast that there was no time to chew|chewed=used the teeth for a while|buried=put it in the ground and covered it|dug up=took it out of the ground|drifted=was moved along slowly by water or wind
      glided=moved smoothly and easily|stumbled=hit something with the foot and nearly fell|prowled=walked around quietly, looking for food|hesitated=waited because it was hard to decide|stopped=only tells us that there was no more moving, not why|charged=ran forward to attack|rested=sat or lay down to get strong again|warned=told somebody about something bad that could happen|confessed=told the truth about something bad that you did
      denied=said that it was not true|pretended=acted as if something was true|agreed=said yes, or thought the same|vanished=went out of sight all at once|arrived=came to a place|faded=lost its colour|changed=only tells us that it is not the same, not how|scattered=went off in different ways|gathered=came together in one place|queued=stood in a line and waited|departed=went away|pounded=hit again and again, very hard
      hit=only tells us that it touched with force, not how hard|stroked=touched gently again and again|billowed=rolled out in big clouds|came=only tells us that it got here, not how|dazzled=was so bright that nobody could see|lit=only tells us that it was not dark, not how bright|warmed=made less cold|soothed=made calm|clung=held on very tightly|held on=only tells us that somebody did not let go, not how hard|waved=moved the hand to say hello
      rummaged=searched by moving things about in a messy way|peered=looked hard, because it was not easy to see|strode=walked with long steps|eavesdropped=listened in secret to other people|listened=only tells us that somebody used the ears, not how|chatted=talked in a friendly way|devoured=ate all of it, fast and hungrily|sniffed=smelt it with short breaths|swerved=turned suddenly to the side|reversed=went backwards
      assembled=put the parts together|made=only tells us that it is there now, not how|dismantled=took it apart, one piece at a time|discovered=found something that nobody knew about|invented=thought of something new and made it|collected=brought many of them together`,

  // Five words that start with the same letter, or four that do not all
  abc: [lines(`
      farm animals: cow duck goat sheep
      bush animals: bilby echidna kangaroo possum
      foods: cheese egg noodles rice
      vegetables: bean carrot onion pumpkin
      kitchen words: cup fork plate spoon
      school words: book desk pen teacher
      music words: drum flute piano trumpet
      body words: back finger leg toe
      party words: balloon cake game music
      camping words: fire map rope tent
      jobs: baker doctor farmer vet
      bird words: beak egg feather wing
      story words: castle dragon giant queen`), lines(`
      jobs: baker builder clown cook
      birds: duck eagle emu goose
      vegetables: carrot corn pea potato
      drinks: lemonade lime milk tea
      music words: band bell drum flute
      farm animals: chicken cow hen horse
      garden words: seed snail soil worm
      story words: king knight prince queen
      school words: board pen picture ruler
      ship words: sail sea wave whale
      zoo animals: lion llama tiger turtle
      wet words: drip puddle rain river
      bathroom words: soap sponge tap toothbrush`), lines(`
      jobs: painter pilot plumber postman printer
      foods: salad seeds soup spinach sushi
      clothes: cap cloak coat crown cuff
      action words: dance deliver dig dodge draw
      animals: tadpole tiger toad trout turtle
      animals: hamster hen hippo horse hummingbird
      action words: peel pick play point push
      action words: laugh lean lick lose lunge
      garden words: rake reed river rock rust
      music words: band bell bongo brass bugle
      school words: science seat sheet spelling story
      kitchen words: pan peeler pie pot pudding
      camping words: mat meal midge mosquito mug`)],

  // Level 4: a text that does not say how many mistakes it has
  // A few more for the kinds that had fewer than 30 for a level
  few: {
    class: [lines(`
      Tap the action word. >> The wolf *hides behind a rock.
      Tap the naming word. >> Look behind the *stairs.`), lines(`
      Tap the describing word. >> The *cheerful sailor sang to the cat. :: sailor
      Which word describes the tree? >> The small koala sat in the *tall tree. :: tree
      Which word describes the cat? >> The *black cat slept on a soft pillow. :: cat`), lines(`
      Which word tells how the koala climbed? >> The sleepy koala climbed *slowly into the tree.
      Which word tells how the girl sang? >> The brave girl sang *loudly in the cave.
      Which word tells when the bus leaves? >> The last bus leaves *early from the town.`)],
    pron: [lines(`
      The baker lost his hat. [He|She|It|They] looked in the oven. :: m baker
      The ducklings are lost. [They|It|He|She] cannot find the pond. :: + ducklings
      The bus is full. [It|They|He|She] cannot stop for us. :: n bus`), lines(`
      Max and I were late. The bus did not wait for [us|we|they|I]. :: o for
      The witch was angry. A frog had splashed [her|she|he|they]. :: o splashed
      The dogs were muddy. [They|Them|Us|Him] had to stay outside. :: s The dogs`), lines(`
      The dentist gave a sticker to Emma and [me|I|my|we]. :: take Emma and | gave a sticker to me`)],
    prep: [lines(`
      table, ball under, book on >> The ball has rolled [under|on|next to|in] the table.`), lines(`
      The library shuts [at|on|in|to] five o’clock. :: c
      My birthday is [in|on|at|to] October. :: m`), lines(`
      The bath is full [of|with|from|by] ducks. :: full of
      Nobody laughed [at|of|to|for] the clown. :: laugh at`)],
    list: [lines(`
      We planted | peas | carrots | corn | .
      The drawer has | spoons | forks | knives | in it.
      Max can | hop | run | skip | .
      On the wall there is a | clock | map | mirror | .`), lines(`
      We packed | tents | torches | blankets | matches | for the camp.
      Our cat has a | bed | bell | brush | bowl | .
      The clowns were | tall | thin | loud | silly | .
      At the beach I found | shells | feathers | seaweed | driftwood | .`), lines(`
      Max | climbed the fence | crossed the paddock | patted the pony | .
      The shelf has a | jar of honey | tin of paint | box of nails | on it.
      The baby | threw the spoon | spilt the milk | laughed at us | .
      We need a | loaf of bread | carton of milk | bag of apples | .`)],
    art: [lines(`
      Grandpa caught [an|a|many|these] eel. :: v eel
      The nurse gave me [an|a|many|these] ice block. :: v ice
      Emma has [a|an|many|these] pony. :: c pony
      There is [a|an|many|these] lizard in the letterbox. :: c lizard`), lines(`
      The cook made [an|a|many|these] apple pie. :: v apple
      [An|A|Many|These] orange crab hid in my shoe. :: v orange
      We slept in [a|an|many|these] round tent. :: c round
      Max has [a|an|many|these] new oar. :: c new`), lines(`
      [Each|All|Many|These] puppy has its own bowl. :: 1 puppy
      How [many|much|every|each] stairs does the tower have? :: + stairs
      There is not [much|many|few|each] bread left. :: u bread`)],
    comp: [lines(`
      A train is [longer|long|longest|more longer] than a bus. :: 2
      The sun is [brighter|bright|brightest|more brighter] than the moon. :: 2
      My dog is [noisier|noisy|noisiest|more noisier] than the baby. :: 2
      A stone is [harder|hard|hardest|more harder] than an egg. :: 2`), lines(`
      This is the [loudest|louder|loud|most loudest] drum we have ever heard. :: ever
      Of the five sheep, this one is the [dirtiest|dirtier|dirty|most dirtiest]. :: 3 of the five sheep
      That was the [longest|longer|long|most longest] film I have ever seen. :: ever
      The weather is [worse|bad|worst|badder] today than it was yesterday. :: “Than” compares two days. We say bad, worse, worst.`), lines(`
      This maze is [more confusing|most confusing|confusing|as confusing] than the last one. :: “Confusing” is a long word, so we put “more” in front of it. “Than” compares two mazes.
      That was the [most delicious|more delicious|delicious|mostly delicious] cake of all. :: “Delicious” is a long word, so we put “most” in front of it. “Of all” means that there were many cakes.
      The dog barked [happily|happy|happiness] at the waves. :: how barked
      The mouse ran [quietly|quiet|quietness] past the cat. :: how ran`)],
    plural: [lines(`
      Both [men|man|mans|mens] wore red hats. :: man, men
      The dentist counted all my [teeth|tooth|tooths|teeths]. :: tooth, teeth
      Four [mice|mouse|mouses|mices] slept in my shoe. :: mouse, mice
      Nine [women|woman|womans|womens] rowed the long boat. :: woman, women`), lines(`
      Five [wolves|wolf|wolfs|wolf’s] crossed the frozen lake. :: wolf, wolves
      The cook dropped two [loaves|loaf|loafs|loaf’s] in the mud. :: loaf, loaves
      Eight [sheep|sheeps|sheep’s|ship] were asleep on the road. :: sheep, sheep
      Both [shelves|shelf|shelfs|shelf’s] are made of glass. :: shelf, shelves`), lines(`
      Another [person|people|peeple|peoples] is waiting outside. :: “Another” means one more: one person, two people.
      Several of the [knives|knife|knifes|knife’s] are missing. :: “Several” means more than two: one knife, two knives.
      Each [tooth|teeth|tooths|teeths] in the giant’s mouth is gold. :: “Each” goes with just one: one tooth, two teeth.
      One of the [men|man|mans|mens] has a wooden leg. :: There is a whole group, and one of them has a wooden leg: one man, two men.`)],
    spot: [lines(`
      Last [s:week] we {v:made|maked} a [s:cake]. :: “Make” does not add ed. We say “made”.
      The [s:three] [s:birds] {a:are|is} in the [s:garden]. :: “Birds” means more than one, so we use “are”.`), lines(`
      The [s:children] {v:brought|bringed} their [s:towels] to the [s:beach]. :: “Bring” does not add ed. We say “brought”.
      My uncle [v:drives/my uncle] a {s:yellow|yello} [s:tractor]. :: “Yellow” ends with ow.`), lines(`
      The [s:actors] {a:have|has} [s:forgotten] all of their [s:lines]. :: “Actors” means more than one, so we use “have”.
      Nobody [v:knew/it is over] that the [s:secret] door was {s:behind|behinde} the [s:curtain]. :: There is no e at the end of “behind”.`)],
  },
  fix: lines(`
      The bus {v:was|were|are|be} so full that the driver sat on the roof. She steered with a long stick, and she {v:sang|sings|sung|singed} all the way. At the last stop, everybody clapped {s:their|there|they’re|thier} hands. “Same time {p:tomorrow?”|tomorrow.”|tomorrow,”|tomorrow”} she asked. We all took the train on {c:Tuesday.|tuesday.|TUESDAY.|Tuesday’s.} :: There is one bus, and it was in the past, so we use “was”. | “Steered” is in the past, so we use “sang”. | The hands belong to them, so we use “their”. | “She asked” tells us that it is a question. | “Tuesday” is the name of a day, so it starts with a capital letter.
      My uncle keeps bees on the roof of a hotel in {c:Perth.|perth.|PERTH.|Perth’s.} Every evening he puts on his white suit and {v:talks|talked|talk|talking} to them. If he forgets to say {p:goodnight,|goodnight.|goodnight|goodnight?} they fly into the kitchen and sit on the {s:cook’s|cooks|cooks’|cook’is} hat. The cook has asked for a taller door and a much longer spoon. :: “Perth” is the name of a city, so it starts with a capital letter. | “Every evening he puts on” tells us that it happens again and again, so we use “talks”. | The sentence goes on, so it needs a comma, not a full stop. | The hat belongs to one cook, so we write ’s.
      {p:Because|Because,|Because.|Because?} the lift was broken, we carried the piano up nine floors. Ruby and I {v:were|was|is|am} at the bottom, so the heavy end was ours. On the sixth floor, somebody opened a door and {v:asked|asks|ask|asking} us to play something. We {s:couldn’t|could’nt|couldnt|coudn’t} say no. We had no hands left for that. :: The first part is “Because the lift was broken”. Nothing comes between “because” and the rest of it. | “Ruby and I” means more than one, so we use “were”. | “Opened” is in the past, so we use “asked”. | “Couldn’t” is short for “could not”. The apostrophe stands where the o was.
      Each of the penguins {v:has|have|are|having} a name, but only the keeper can tell them apart. She says that {c:Jack|jack|JACK|Jack’s} walks like a king and that Emma never shares a fish. Last {s:Wednesday|Wensday|Wednsday|Wendsday} two of them got on a bus. They {v:sat|sit|sitted|sits} at the back, looked out of the window and got off at the beach. :: “Each” means one at a time, so we use “has”. | “Jack” is a name, so it starts with a capital letter. | “Wednesday” has a silent d: Wed-nes-day. | It was last Wednesday, so we use “sat”.
      Dear Sir, I am writing about your parrot. It {v:has|have|having|haves} learnt my phone number, and it calls me at {p:night.|night|night,|night?} It never says who it is. It only laughs. Last week I {v:taught|teached|teach|taughted} it the number of the zoo, but now the zoo calls me as well. Please buy your parrot a {s:quieter|quiter|quietter|quieta} hobby. Yours, a very {s:tired|tierd|tyred|tird} neighbour. :: The parrot is just one, so we use “has”. | “It never says who it is” is a new sentence, so the first one needs a full stop. | “Teach” does not add ed. We say “taught”. | “Quiet” and “er” make “quieter”. | “Tired” is tire with a d. A tyre is on a wheel.
      The first thing we saw in the cave was a sofa. The {v:second|two|twoth|secondly} thing was a dragon with a book. “Come {p:in,”|in”|in.”|in?”} he said, “but wipe your feet.” He had read {s:every|evry|everey|efery} story in the library at least twice, and he {v:wanted|wants|want|wanting} us to bring new ones. In {c:February|february|FEBRUARY|February’s} we took him a dictionary. He cried at the end. :: After “first” comes “second”. | The words that are said go on after “he said”, so there is a comma inside the marks. | “Every” has an e in the middle: ev-e-ry. | “Had read” is about the past, so we use “wanted”. | “February” is the name of a month, so it starts with a capital letter.
      Neither of my two brothers {v:knows|know|knowing|knowed} how to cook. On Sunday they made soup with {s:whole|hole|hoal|wole} potatoes, a lemon and some string. The string was a {p:mistake,|mistake.|mistake|mistake?} but they said that it was pasta. Dad ate it all and asked for more. Now they {v:are|is|am|be} opening a cafe, and I am worried about the people of {c:Hobart.|hobart.|HOBART.|Hobart’s.} :: “Neither” goes with the same verb as one person, so we use “knows”. | A whole potato is not cut. A hole is an empty place. | The sentence goes on with “but”, so it needs a comma, not a full stop. | “They” goes with “are”. | “Hobart” is the name of a city, so it starts with a capital letter.
      How to catch a cloud. Climb a hill {s:before|befor|befour|beefore} the sun comes up. Hold a clean pillowcase open and {v:wait|waited|waits|waiting} until it feels cold and damp. Then tie the end with a ribbon and walk home {s:quickly.|quikly.|quickley.|qickly.} Do not open the bag {p:indoors.|indoors|indoors,|indoors?} My sister did, and it {v:rained|rains|rain|raind} on her bed for a week. :: “Before” ends with ore, like “more”. | “Hold” tells you what to do, and “wait” goes with it. | “Quickly” is “quick” and “ly”. | “My sister did” starts a new sentence, so the first one needs a full stop. | “Did” is in the past, so we use “rained”.
      The oldest tree in our street has a door in it. {v:Nobody|Anybody|Somebody|Nobodies} has ever seen it open, but every morning there {v:is|are|am|be} a tiny wet boot on the step. {c:Grace|grace|GRACE|Grace’s} left a note that said, “Who are {p:you?”|you.”|you,”|you”} The next day there was an answer in very small {s:writing.|writting.|writeing.|riting.} It said, “Late for work.” :: The word “but” shows a surprise: no person has seen it open. So we need “nobody”. | There is one boot, so we use “is”. | “Grace” is a name, so it starts with a capital letter. | The note asks something, so it needs a question mark. | “Write” loses its e, and there is just one t: “writing”.
      When the circus left town, it forgot one elephant. She {v:stood|stands|standed|stand} in the middle of the oval and looked {s:lonely,|lonley,|lonly,|loanly,} so the whole town brought her pies. By {c:Friday|friday|FRIDAY|Friday’s} she could open the baker’s door with her trunk. The circus came back for her in June, but she hid behind the {s:baker’s|bakers|bakers’|baker’is} van. We {v:did|done|does|doing} not say a word. :: “Forgot” is in the past, so we use “stood”. | “Lonely” is “lone” and “ly”. | “Friday” is the name of a day, so it starts with a capital letter. | The van belongs to one baker, so we write ’s. | “Done” needs a helper, like “have done”. Here we say “did”.
      The twins built a robot to do {s:their|there|they’re|thier} homework. It was good at maths, but its stories {v:were|was|is|be} very strange. In every one of them, a brave little toaster saved the {p:world.|world|world,|world?} Mr Green gave it a star. Now the robot has its own desk, its own pencil case and {s:its|it’s|its’|is} own hat. The twins {v:have|has|having|haves} to do the washing-up. :: The homework belongs to the twins, so we use “their”. | “Stories” means more than one, so we use “were”. | “Mr Green gave it a star” is a new sentence, so the first one needs a full stop. | The hat belongs to the robot. “It’s” is short for “it is”. | “Twins” means more than one, so we use “have”.
      If you visit the island of {c:Tasmania,|tasmania,|TASMANIA,|Tasmania’s,} look out for the wombats. They {v:come|comes|came|coming} out when the sun goes down, and they eat grass all night. Their droppings are {s:shaped|shapped|shaiped|shapt} like little cubes, so they do not roll {p:away.|away|away,|away?} My cousin {v:brought|bringed|brang|bring} one home in a jar last year. Her mother has never opened the jar. :: “Tasmania” is the name of a place, so it starts with a capital letter. | “They eat” tells us that it happens every night, so we use “come”. | “Shape” ends with e, so we just add d. | “My cousin” starts a new sentence, so the first one needs a full stop. | “Bring” does not add ed. We say “brought”.
      The show began at six, and by seven the wizard had {v:lost|lose|losed|losing} his wand, his hat and his rabbit. “Has anybody seen a white {p:rabbit?”|rabbit.”|rabbit,”|rabbit”} he asked. A small girl in the front row put up her hand. The rabbit {v:was|were|are|am} asleep on her lap, and it {s:wouldn’t|would’nt|wouldnt|woudn’t} move. So the wizard sat {s:down|doun|dowen|douwn} beside them, and that was the end of the show. :: After “had”, we use “lost”. | The wizard is asking, so it needs a question mark. | There is one rabbit, and it was in the past, so we use “was”. | “Wouldn’t” is short for “would not”. The apostrophe stands where the o was. | In “down”, the ow sound is written ow.
      Emma has a jar of buttons that {v:belonged|belong|belonging|bilonged} to her great-grandmother a long time ago. There is a button from a queen’s coat, and there {v:are|is|am|be} two from a sailor. The smallest one is made of {s:bone.|boan.|bown.|boen.} On her birthday she {v:chose|choosed|choose|chosed} one and sewed it onto her old blue {p:jacket.|jacket|jacket,|jacket?} That night she dreamt about the sea. :: Her great-grandmother had them long ago, so we use “belonged”. | “Two” means more than one, so we use “are”. | In “bone”, the long o sound is written with o, and an e at the end. | “Choose” does not add d. We say “chose”. | “That night” starts a new sentence, so the first one needs a full stop.
      Notice! The pool {v:is|are|am|were} closed today because a crocodile is {v:having|haveing|have|had} a swim. He is very polite, but he does not like to share. Please do not throw {s:bread|bred|braed|breid} or children into the water. If he leaves before {c:Thursday,|thursday,|THURSDAY,|Thursday’s,} we will open again. Would you like to feed {p:him?|him.|him,|him} Ask at the desk for a long pole. :: There is one pool, and it is about today, so we use “is”. | “Have” loses its e before “ing”: “having”. | In “bread”, the short e sound is written ea. | “Thursday” is the name of a day, so it starts with a capital letter. | “Would you like” asks something, so it needs a question mark.
      Long ago the moon was much closer, and people could climb {v:onto|at|for|of} it with a ladder. They {v:grew|growed|grow|grown} cheese there, and the children had races in slow motion. One day a boy forgot to tie the {s:ladder|lader|laddar|latter} down. The moon drifted {p:away,|away.|away|away?} and nobody has been able to pull it back. In {c:China|china|CHINA|China’s} they still tell a story about the rabbit that stayed behind. :: You climb “onto” a thing and then stand on it. “At” does not say that. | “Grow” does not add ed. We say “grew”. | “Ladder” has a short a, so it has a double d. | The sentence goes on with “and”, so it needs a comma, not a full stop. | “China” is the name of a country, so it starts with a capital letter.
      Grandpa says that {v:he|him|his|her} was the fastest runner in the school. He won a race against a horse, although the horse was {s:probably|probly|probaly|probabley} tired. One of his medals {v:is|are|am|were} on the wall, and the cat sleeps on the others. Yesterday I asked him to race me to the {p:gate.|gate|gate,|gate?} He looked at his {s:knees,|nees,|kneas,|kness,} and then he sent the cat. :: “He” is the one who was fast. “Him” does not come before “was”. | Say it slowly: prob-a-bly. | “One of his medals” is just one, so we use “is”. | “He looked” starts a new sentence, so the first one needs a full stop. | “Knee” starts with a silent k and has a double e.
      The new neighbours {v:have|has|having|haves} a trampoline, a tuba and seven dogs. On Monday the dogs {v:learnt|learns|learn|lernt} to use the trampoline. We could see {v:them|they|their|it} over the fence, one after the other, with their ears in the air. By {c:Saturday|saturday|SATURDAY|Saturday’s} they could wave. We are waiting to see what they will do with the {s:tuba.|tubar.|toober.|tuber.} :: “Neighbours” means more than one, so we use “have”. | It was on Monday, so we use “learnt”. | We say “see them”. “They” comes before a verb. | “Saturday” is the name of a day, so it starts with a capital letter. | “Tuba” ends with just an a.
      It {v:had|has|have|haved} rained for so long that the frogs were bored. They sat on the steps of the town hall and {v:held|holded|hold|holds} up a sign. “More {p:sun!”|sun”|sun,”|sun?”} it said. The mayor {s:agreed|agread|agrede|aggreed} with them, but there was nothing that she could do. So she gave them tiny umbrellas, and they {s:paraded|perraded|paradid|parraded} through the streets of {c:Darwin|darwin|DARWIN|Darwin’s} until dark. :: “The frogs were bored” is in the past, and the rain came before it, so we use “had”. | “Hold” does not add ed. We say “held”. | A sign that shouts needs an exclamation mark. | “Agree” ends with ee. Add d: “agreed”. | “Parade” ends with e, so we just add d. | “Darwin” is the name of a city, so it starts with a capital letter.
      My sister wants to be a pilot, so she practises in a cardboard {p:box.|box|box,|box?} She has flown to {c:Paris|paris|PARIS|Paris’s} twice this week. The cat is the only passenger who {v:has|have|having|are} never complained. Yesterday the plane had to land in the bath, {s:because|becuase|becos|becorse} the kitchen was full of {s:enemies.|enemys.|ennemies.|enimies.} I was one of them, and I only wanted a biscuit. :: “She has flown” starts a new sentence, so the first one needs a full stop. | “Paris” is the name of a city, so it starts with a capital letter. | “The only passenger” is just one, so we use “has”. | The end of “because” is written ause. | “Enemy” ends in y after a consonant. Change the y to i, then add es.
      The museum guard walks past the old king’s {s:statue|statchoo|statew|stattue} every night. For years nothing happened. Then, last {c:October,|october,|OCTOBER,|October’s,} the statue asked him for the time. “It is ten past {p:three,”|three”|three.”|three?”} said the guard. The king said thank you and {v:shut|shutted|shuts|shuting} his eyes again. The guard has {v:worn|wore|wear|weared} a very loud watch ever since. :: “Statue” ends with the letters tue. | “October” is the name of a month, so it starts with a capital letter. | The guard goes on after the words that are said, so there is a comma inside the marks. | “Said” is in the past, and the word “shut” does not change. | After “has”, we use “worn”, not “wore”.
      Sam’s shoes {v:are|is|am|be} so big that a family of mice lives in the left one. They pay him in crumbs. In winter they {v:light|lights|litting|lites} a tiny fire, which keeps his toes warm. On {c:Christmas|christmas|CHRISTMAS|Christmas’s} Day they gave him a sock with only one {s:hole|whole|hoal|holle} in it. Is there anybody else whose shoe sings {p:carols?|carols.|carols,|carols} Sam does not think so. :: “Shoes” means more than one, so we use “are”. | “They” goes with “light”. | “Christmas” is the name of a special day, so it starts with a capital letter. | A hole is an empty place. “Whole” means all of it. | “Is there” asks something, so it needs a question mark.
      Every sheep on the hill {v:was|were|are|be} looking the same way. I looked {v:too,|to,|two,|tow,} but I could only see a fence, a bucket and a cloud. Then the cloud sneezed. The sheep {v:ran|runned|run|runs} down the hill, and I ran with them. When I got home, Mum {v:asked|asks|ask|asking} why there was grass in my hair. I {s:thought|thort|thougt|fought} for a moment and said, “It is the new {p:fashion.”|fashion”|fashion,”|fashion?”} :: “Every sheep” means one at a time, so we use “was”. | “Too” means also. | “Run” does not add ed. We say “ran”. | “Got” is in the past, so we use “asked”. | “Thought” is written with ough. We do not hear the gh. | The words that are said end here, so it needs a full stop inside the marks.
      The library has a new rule. If you {v:bring|brings|brought|bringing} a book back late, you must read it aloud to the librarian’s {s:goldfish.|goalfish.|goldfich.|golldfish.} Most {v:people|peoples|persons’|person} do not mind. The goldfish is a good listener, and she never {v:interrupts.|interrupt.|interupts.|interrupting.} Last {c:January|january|JANUARY|January’s} my brother read her a very long book about {p:cats.|cats|cats,|cats?} She has not come out of her castle since. :: “You” goes with “bring”. | It is a fish that looks like gold, so we write “gold” and “fish”. | “People” already means more than one. It does not need an s. | “She” is just one, so we use “interrupts”, and it has a double r. | “January” is the name of a month, so it starts with a capital letter. | “She has not come out” is a new sentence, so the first one needs a full stop.
      There {v:were|was|is|be} two doors at the end of the hall. The sign on the first one said “Danger”, and the sign on the other said “Even {v:more|much|most|many} danger”. Ben and {v:I|me|my|us} looked at each other. {p:“Which|Which|“which|”Which} one has the biscuits?” he asked. I listened, and I {s:heard|herd|heared|hurd} somebody chewing behind the second door. :: “Two doors” means more than one, so we use “were”. | It compares two signs, so we use “more”. | Leave out “Ben and”: we say “I looked”, not “me looked”. | Ben starts to talk here, so the speech marks open before “Which”. | “Heard” has the word “hear” in it.
      Before Jack goes to bed, he {v:checks|check|checked|checking} under it for monsters. Last night he found one. It was the size of a teapot, and it {v:shook|shaked|shakes|shaken} with fear. “Is there a boy up {p:there?”|there.”|there,”|there”} it whispered. Jack gave it a {s:blanket|blancket|blankit|blanked} and his second-best bear. Now each of them {v:sleeps|sleep|sleeping|slepts} well, and nobody {v:needs|need|needing|needes} to check any more. :: “Goes” tells us that it happens every night, so we use “checks”. | “Shake” does not add ed. We say “shook”. | The monster is asking, so it needs a question mark. | “Blanket” is written blan-ket. | “Each of them” means one at a time, so we use “sleeps”. | “Nobody” goes with the same verb as one person, so we use “needs”.
      The goat has {v:eaten|ate|eat|eated} the letter from the school, so we do not know what it said. Dad thinks that it was about the {s:picnic.|picnick.|pickenic.|piknic.} Mum thinks that it was about the {p:goat.|goat|goat,|goat?} We could ask the teacher, but then we would have to {s:explain|explane|exsplain|explian} why nobody has done any homework since {c:April.|april.|APRIL.|April’s.} The goat was hungry then, too. :: After “has”, we use “eaten”, not “ate”. | “Picnic” ends with c, not ck. | “We could ask” starts a new sentence, so the first one needs a full stop. | In “explain”, the long a sound is written ai. | “April” is the name of a month, so it starts with a capital letter.
      On the last night of camp, we {v:heard|hear|heared|hears} footsteps outside the tent. Max said that it was a bear. There are no bears in {c:Australia,|australia,|AUSTRALIA,|Australia’s,} but in the dark that does not help. Slowly, Ruby {v:lifted|lifts|lift|liffted} the flap and turned on her torch. It was our own {s:teacher,|teecher,|teachor,|teatcher,} and she had come to ask whether {v:we|us|our|them} had any marshmallows {p:left.|left?|left,|left} :: “Said” is in the past, so we use “heard”. | “Australia” is the name of a country, so it starts with a capital letter. | “Turned” is in the past, so we use “lifted”. | “Teacher” is “teach” and “er”. | “We” comes before the verb “had”. “Us” does not. | The sentence only tells us what she asked. It is not asking, so it ends with a full stop.
      A tortoise called Pudding {v:lives|live|living|lifes} behind our school. She is a hundred and four, and she has {v:seen|saw|see|sawn} nine principals come and go. If you scratch her {s:shell,|shel,|sheel,|schell,} she stretches out her neck and shuts her eyes. In {c:September|september|SEPTEMBER|September’s} she got out through a hole in the fence. We found her two weeks {p:later.|later|later,|later?} She had {v:gone|went|go|goed} eleven metres. :: The tortoise is just one, so we use “lives”. | After “has”, we use “seen”, not “saw”. | “Shell” ends with a double l. | “September” is the name of a month, so it starts with a capital letter. | “She had gone” starts a new sentence, so the first one needs a full stop. | After “had”, we use “gone”, not “went”.
      Nobody {v:believes|believe|beleives|believing} me, but the lighthouse winked. I was on the jetty with {c:Tom|tom|TOM|Tom’s} when it happened. The light went round twice, stopped, and {v:went|goes|go|gone} dark for a second. “Did you see {p:that?”|that.”|that,”|that”} I asked. Tom was busy with his {s:sandwich.|sandwitch.|samwich.|sandwhich.} So now I wave to it every evening, just to be polite, and I {v:think|thinks|thinking|thinked} that it waves back. :: “Nobody” goes with the same verb as one person, so we use “believes”. | “Tom” is a name, so it starts with a capital letter. | “Stopped” is in the past, so we use “went”. | “I asked” tells us that it is a question. | “Sandwich” ends with the letters wich. A witch is not in it. | “I” goes with “think”.`),
};
{
  const M = LANGUAGE_MORE_4;
  LANGUAGE_DATA.end.third = M.endThird; LANGUAGE_DATA.end.last = M.endLast;
  LANGUAGE_DATA_2.first = { ...M.aposFirst, speech: M.speechFirst };
  for (const [id, data] of [['where', LANGUAGE_DATA_5], ['both', LANGUAGE_DATA_5], ['exact', LANGUAGE_DATA_5], ['abc', LANGUAGE_DATA_3]]) M[id].forEach((l, i) => data[id][i].push(...l));
  for (const [w, means] of M.MEANS.split(/[|\n]/).map(x => x.trim().split('='))) LANGUAGE_DATA_5.MEANS[w] = means;
  for (const [id, levels] of Object.entries(M.few)) levels.forEach((l, i) => [LANGUAGE_DATA, LANGUAGE_DATA_2, LANGUAGE_DATA_5].find(d => d[id])[id][i].push(...l));
  LANGUAGE_DATA_4.fix[3] = M.fix;
}
