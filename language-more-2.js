// More sentences for language-2.js, in the same form as in language-data-2.js, and a fourth level. See language-more.js.
if (typeof module !== 'undefined') Object.assign(globalThis, { LANGUAGE_DATA_2: require('./language-data-2.js') });
if (typeof lines === 'undefined') globalThis.lines = text => text.trim().split('\n').map(l => l.trim()); // in Node every file has its own names
const LANGUAGE_MORE_2 = {
  short: lines(`
      The robot [isn’t] allowed near the cake. :: is not | o
      My gumboots [aren’t] big enough for the frog. :: are not | o
      Our cat [doesn’t] know that it is a cat. :: does not | o
      The magician [didn’t] mean to vanish. :: did not | o
      The snowman [hasn’t] melted yet. :: has not | o
      My cousins [haven’t] seen the goat on the roof. :: have not | o
      The puddle [wasn’t] this deep yesterday. :: was not | o
      Those chips [weren’t] for the seagull. :: were not | o
      Penguins [don’t] need raincoats. :: do not | o
      Dad thinks [it’s] funny to wear odd shoes. :: it is | i
      Grace says [she’s] taller than the fridge. :: she is | i
      I think [that’s] the last of the custard. :: that is | i`),
  owner: lines(`
      The [pirate’s] parrot tells terrible jokes. :: one pirate, parrot
      A seagull flew off with [Ben’s] lunch. :: Ben, lunch
      The [giant’s] sneeze blew the tent away. :: one giant, sneeze
      We hid behind the [clown’s] enormous trousers. :: one clown, trousers
      The [goat’s] beard was full of glitter. :: one goat, beard
      The [queen’s] slippers squeak on the stairs. :: one queen, slippers
      Dad sat on [Ruby’s] cream bun. :: Ruby, bun
      My [cousin’s] tooth fell into the soup. :: one cousin, tooth
      The [robot’s] battery went flat during the dance. :: one robot, battery
      A [wombat’s] burrow can be very long. :: one wombat, burrow`),
  owners: lines(`
      Both [robots’] batteries went flat at once. :: two robots, batteries
      The six [clowns’] noses were in one box. :: six clowns, noses
      The two [goats’] beards were tied together. :: two goats, beards
      All the [pirates’] hats blew into the sea. :: many pirates, hats
      The three [bears’] beds were still warm. :: three bears, beds
      The five [penguins’] scarves are red. :: five penguins, scarves`),
  marked: lines(`
      The octopus’s gloves would cost a lot.
      Ruby’s frog jumped into the custard.
      I can’t hear you over the trombone.
      The wizard’s hat has a bird in it.
      That’s not a log, it is a crocodile.
      Max’s raft lasted about one minute.`),
  unmarked: lines(`
      The *monkeys threw their hats at us. :: +
      Our *neighbours are having a noisy party. :: +
      The goat *eats anything with buttons. :: v
      I found two *worms in my gumboot. :: +
      Grandma *drives a bright red tractor. :: v
      The *pirates were scared of the parrot. :: +`),
  // Level 4, three words to look at. [right|wrong]
  apos: lines(`
      The two [boys’|boy’s] tent [isn’t|isnt] as big as the one my [cousins|cousins’] have.
      Three of the [clowns|clown’s] said that the [lion’s|lions] cage [wasn’t|wasnt] locked.
      My [brother’s|brothers] frog [doesn’t|does’nt] like the other [frogs|frog’s] in the pond.
      [We’re|Were] hiding all of [Dad’s|Dads] odd [socks|sock’s] in the piano.
      The [robot’s|robots] left arm fell off, so it [can’t|cant] carry the [plates|plate’s].
      Both [wizards’|wizard’s] hats are full of [spiders|spider’s], so [don’t|dont] put them on.
      I think [it’s|its] time to feed [Emma’s|Emmas] two hungry [goats|goat’s].
      The [children’s|childrens’] kites [weren’t|were’nt] as high as the [seagulls|seagull’s].
      [Grandpa’s|Grandpas] teeth [aren’t|arent] in the glass with the [spoons|spoon’s].
      [They’re|Theyre] looking for the [captain’s|captains] parrot behind the [barrels|barrel’s].
      My three [sisters’|sister’s] bikes have flat [tyres|tyre’s], so [we’ll|well’] all walk.
      The [baker’s|bakers] cat [hasn’t|hasnt] eaten any of the [buns|bun’s] yet.
      [Ruby’s|Rubys] two pet [snails|snail’s] [haven’t|havent] finished the race.
      All six [dogs’|dog’s] bowls were empty, but the [puppies|puppies’] [didn’t|did’nt] bark.
      [That’s|Thats] the [giant’s|giants] toothbrush, and those are his [combs|comb’s].
      [I’m|Im] sure that the [pirates|pirate’s] took [Ben’s|Bens] sandwich.
      The [women’s|womens’] team won four [games|game’s], but they [couldn’t|could’nt] win the last one.
      The [bus driver’s|bus drivers] hat [won’t|wont] fit any of the [penguins|penguin’s].
      The four [bears’|bear’s] chairs [aren’t|are’nt] strong enough for [elephants|elephant’s].
      [You’ve|Youve] got two of [Jack’s|Jacks] [crayons|crayon’s] stuck in your hair.
      The [queen’s|queens] guards say that [she’s|shes] scared of [moths|moth’s].
      [Mum’s|Mums] phone rang while the [actors|actor’s] were singing, so she [wasn’t|was’nt] happy.
      Our two [neighbours’|neighbour’s] roosters crow at five, so we [don’t|do’nt] need [clocks|clock’s].
      The [men’s|mens’] boots are drying beside the [towels|towel’s], but [they’re|theyre] still wet.
      My [teacher’s|teachers] car [wouldn’t|would’nt] start until the [ducks|duck’s] moved.
      [Sam’s|Sams] robot beeps when it [sees|see’s] cake, and it [won’t|wont] stop.
      The [snake’s|snakes] old skin [didn’t|didnt] scare the [mice|mice’s] at all.
      The two [kings’|king’s] crowns [weren’t|wer’ent] made of gold, only [bottle tops|bottle top’s].
      [There’s|Theres] a nest in [Max’s|Maxs’] helmet, and it is full of [eggs|egg’s].
      The [vet’s|vets] parrot [knows|know’s] when a dog [isn’t|is’nt] really sick.
      My [uncle’s|uncles] van is full of [drums|drum’s], so [there’s|theres] no room for us.
      The three [boys’|boy’s] sandcastles [hadn’t|hadnt] been hit by any [waves|wave’s] yet.`),
  whole: lines(`
      The giant yawned.
      A frog croaked.
      My sock has a hole.
      The robot fell over.
      Penguins can dive.
      Our boat is sinking.
      The clown lost his nose.
      Pigs like mud.
      The toast is burnt.
      Ruby drew a dragon.
      A bee chased Dad.
      The baby ate a crayon.
      The wind blew.
      We hid the drum.
      My shoes are too big.
      The parrot can count.
      Grandpa snores.
      The soup exploded.
      The bus broke down.
      Our cat hates baths.
      The door creaked.
      I found your glove.`),
  two: lines(`
      The goat got out. | It ate the washing.
      My hat blew off. | A pelican caught it.
      We dug a big hole. | Dad fell into it.
      The baby has a drum. | Nobody can sleep.
      The robot waved. | Its arm fell off.
      Grandpa made soup. | It was bright green.
      The cave was dark. | Something sneezed.
      Emma has a snake. | It lives in her sock drawer.
      The clown tripped. | The pie went everywhere.
      We painted the shed. | The dog is blue now.
      The lift was stuck. | We told jokes for an hour.
      Max planted a button. | Nothing grew.
      The parrot was bored. | It hid all the spoons.
      The bus stopped. | An emu got on.
      Our raft was made of bottles. | It floated very well.
      Grace blew a huge bubble. | It landed on the cat.
      The snowman looked cold. | We gave him a scarf.
      The band was loud. | Even the cows danced.
      I lost my tooth. | It was in my sandwich.
      The king was sad. | He had run out of jam.
      The tent fell down. | We slept in the car.
      The monkey took my phone. | It rang the zoo.`),
  three: lines(`
      The goat fainted | when the band began. | It woke up at the end.
      We hid the biscuits | because Dad was hungry. | He found them in one minute.
      Emma wore goggles | while she cut the onions. | She looked like a beetle.
      The parrot swears | when it is cross. | Grandma covers her ears.
      The robot stopped | because its battery was flat. | We had to carry it home.
      My brother sings | while he is in the shower. | The neighbours close their windows.
      We ran inside | when the hail started. | It sounded like drums.
      The clown cried | because his balloon popped. | A little girl gave him hers.
      Max checked his bed | before he got in. | There was a crab under the blanket.
      The snowman shrank | after the sun came out. | Only his hat was left.
      Our raft sank | because the goat jumped on. | We swam to the bank.
      The baby laughs | when the dog sneezes. | The dog does not think it is funny.
      Ruby kept digging | until she hit something hard. | It was only a pipe.
      The bus waited | while the ducks crossed. | The last one was very slow.
      Grandma wins | because she practises at night. | Nobody can beat her at marbles.
      Tom held his breath | when the spider moved. | It walked over his nose.
      The king slept | until his crown fell off. | It rolled down the stairs.
      We painted the fence | before it rained. | Now the grass is purple.
      The pirates turned back | because they forgot the map. | It was on the kitchen table.
      The puppy barked | when it saw the mirror. | It thought there was another dog.
      I saved my sandwich | because I was full. | A seagull was watching me.
      The lights went out | while we were eating. | Somebody took my last chip.
      The horse stopped | when it saw the puddle. | Jack did not stop.`),
  // Level 4: two sentences of two parts each. The second and the fourth part cannot stand alone
  four: lines(`
      The goat climbed onto the car | because it wanted a better view. | Dad was not pleased | when he saw the scratches.
      We put the tent away | before the storm arrived. | The people next to us stayed outside | until their blanket floated away.
      Ruby kept a snail in her pocket | while she was at school. | The snail did not mind | because the pocket was full of lettuce.
      The robot made us breakfast | while we were still asleep. | The toast was as hard as wood | because it had been cooked four times.
      The baby hid the keys | when nobody was looking. | We found them in the fish tank | after we had searched for an hour.
      My uncle wears a helmet | when he bakes bread. | He started doing that | after a loaf exploded in the oven.
      The band played louder | because the crowd was asleep. | An old man fell off his chair | when the trumpet began.
      Emma would not get out of the pool | until her fingers looked like prunes. | She was shivering | when she finally climbed out.
      The parrot learnt to ring the bell | while the teacher was away. | The whole school ran outside | because they thought it was lunch time.
      The pirates dug all night | because the map said there was gold. | They were very cross | when they found a box of odd socks.
      Grandpa built a boat in the shed | while it rained all winter. | He had to knock down a wall | because the boat was wider than the door.
      The monkey copied the guide | whenever he scratched his head. | We could not stop laughing | until the guide turned around.
      Sam kept his eyes shut | while the dentist looked at his teeth. | He was surprised | when it was over in one minute.
      The clown rode the tiny bike | until the wheel fell off. | He carried it home | because he could not fix it.
      We could not cross the river | because the bridge had gone. | A farmer took us over in his tractor | after we waved our shirts at him.
      The cows followed Grace | because she was carrying a bucket. | They walked away | when they saw that it was empty.
      The king would not come down | because he was scared of the mouse. | The queen picked it up | while the guards stood on their chairs.
      The snowman stood in our yard | until the first warm day. | My sister kept his carrot nose | because she wanted to remember him.
      Tom told the class a joke | while the teacher was outside. | Everyone went quiet | when she walked back in.
      The ferry could not leave | because a seal was asleep on the ramp. | The captain rang a bell | until it opened one eye.
      Our kite flew well | until it met a tall tree. | It is still up there | because nobody has a long enough ladder.
      The dragon breathed on the marshmallows | because the campers had no matches. | They thanked him | after they had put out the tent.
      I slept in the bath | when my cousins came to stay. | I woke up with a wet back | because the tap was dripping.
      The dog waits at the gate | when it is nearly four. | He runs in circles | because he can hear the school bus.
      Max painted his room green | while his parents were at work. | They did not say anything | until they saw the cat.
      The bakers were busy | because the mayor had ordered a giant pie. | It needed six people to lift it | when it was ready.
      The old lift stopped | while eleven people were inside it. | They sang songs in the dark | until somebody fixed it.
      Jack threw his boomerang | before anyone was ready. | We all ducked | when it came back.
      The ants marched into our tent | because we had left the jam open. | We moved outside | while they finished the picnic.
      My tooth fell out | while I was eating corn. | I could not tell which one it was | because the whole plate was yellow.`),
  speech: lines(`
      The goat is on the roof, | said Dad.
      Who put jelly in my boots? | asked Grandpa.
      Run for the shed! | yelled the farmer.
      I only ate nine pancakes, | said Tom.
      Is that a real crocodile? | asked Ruby.
      My wand is broken, | said the wizard.
      Help, the raft is sinking! | cried Max.
      Can robots get hiccups? | asked Grace.
      The moon is following us, | said my little sister.
      What is that smell? | asked the king.
      You are standing on my tail, | said the cat.
      Watch out for the custard! | shouted the clown.
      Where do snowmen go in summer? | asked the baby bear.
      I lost my map again, | said the pirate.
      Are those worms or noodles? | asked Jack.
      There is a duck in the bath, | whispered Emma.
      The cake is alive! | screamed the cook.
      Do ants have ears? | asked Sam.
      This bus goes to the moon, | said the driver.
      Give back my sandwich! | shouted Ben.
      Which button did you push? | asked the captain.
      I have a snail in my pocket, | said the girl.
      May I hold the spider? | asked the vet.
      The soup needs more slugs, | said the witch.`),
  speechFirst: lines(`
      The robot said, | My arm is loose again.
      Jack shouted, | The river is rising!
      The dentist asked, | When did you last eat a toffee?
      Grandpa said, | That is not my moustache.
      The queen asked, | Who has been sitting on my throne?
      Ruby yelled, | Catch that chicken!
      The wizard said, | This spell will not hurt a bit.
      Sam asked, | Can we take the penguin home?`),
  speechTwo: lines(`
      If you feed that gull, | said Dad, | it will bring its friends.
      When the music stops, | said Ben, | jump onto a chair.
      Without my glasses, | said Grandma, | you look like a teapot.
      Behind that curtain, | whispered Emma, | there is a very small elephant.
      In my day, | said the snail, | we walked to school.
      If you are quiet, | said the ranger, | the wombat may come out.
      At the top of the hill, | said Tom, | you can see four rivers.
      Before breakfast, | said the giant, | I like to lift a cow.`),
  told: lines(`
      Emma told me that | the bath was full of frogs.
      The clown said that | his shoes were hiding.
      Sam told the class that | his uncle had met a shark.
      The driver said that | the bus was too full.
      Grandma told us that | she had once been a spy.
      The captain said that | the storm had passed.
      Max told his dog that | the ball was behind the tree.`),
  // Level 4: words that were said, who said them, and then a new sentence that was said too. The mark before the closing speech marks has to be right as well
  speechNew: lines(`
      Where are my boots? | asked Dad. | They were here a minute ago.
      I found your hat, | said Max. | It was under the goat.
      Look at that wave! | shouted Ruby. | It is as high as our house.
      Who wants to go first? | asked the guide. | The bridge will only hold one person.
      My soup is moving, | said Grandpa. | I think it has legs.
      Is this your parrot? | asked the police officer. | It has been directing the traffic.
      Do not wake the giant, | whispered Emma. | He was up all night.
      Can I keep the lizard? | asked Tom. | It has already picked a bed.
      We are lost, | said the pilot. | That island looks like a pizza.
      The cake is on fire! | cried the baker. | Somebody fetch some water.
      Which way is north? | asked Grace. | My compass has jam on it.
      I am not scared, | said Ben. | My knees are only cold.
      Have you seen my teeth? | asked Grandma. | I left them in a glass.
      This hat is magic, | said the wizard. | Please do not feed it.
      Stop the bus! | yelled Jack. | My sister is still on the roof.
      Why is the floor wet? | asked the teacher. | It has not rained for weeks.
      The goat is a genius, | said the farmer. | She opened the gate by herself.
      How did you get in? | asked the king. | The doors are all locked.
      There is a sock in my pie, | said the captain. | It is not even clean.
      Did you hear that? | whispered Sam. | Something is breathing in the cupboard.
      Your robot is broken, | said the mechanic. | It keeps asking for a hug.
      We won! | screamed the smallest player. | I have never won anything before.
      May I borrow your ladder? | asked the neighbour. | My cow is on the shed again.
      The tide is coming in, | said the lifeguard. | You should move your sandcastle.
      What is in the box? | asked Ruby. | It just sneezed at me.
      Hold on tight! | shouted the driver. | This road is full of holes.
      I counted the sheep, | said the boy. | One of them is a dog.
      Are you a real pirate? | asked the baby bear. | Your beard is falling off.
      My tooth is loose, | said Jack. | Please do not make me laugh.
      Is it lunch time yet? | asked the twins. | We can smell the noodles.`),
  conj: [lines(`
      The soup was far too hot, [but|because|or|so] the giant drank it in one gulp. :: x
      My robot can cook, [but|because|or|so] it cannot wash up. :: x
      The path was short, [but|because|or|so] it took us all day. :: x
      My favourite sock has nine holes, [but|because|or|so] I still wear it. :: x
      The goat looks sweet, [but|because|or|so] it bites. :: x
      The mouse was small, [but|because|or|so] it was not scared of the cat. :: x
      The boat had a hole, [but|because|or|so] it did not sink. :: x
      We were very late, [but|because|or|so] nobody noticed. :: x
      Is that your real nose [or|but|so|because] a clown nose? :: o
      Would you rather be a bat [or|but|so|because] a whale? :: o
      Did the noise come from the cave [or|but|so|because] from the tent? :: o
      Is the spider on the wall [or|but|so|because] on your hat? :: o
      Do you want to feed the goat [or|but|so|because] brush the pony? :: o
      Shall I wear a crown [or|but|so|because] a helmet? :: o
      Is this a hill [or|but|so|because] a sleeping giant? :: o
      Do pirates sleep in beds [or|but|so|because] in hammocks? :: o
      The clown has red shoes [and|but|or|because] a nose to match. :: +
      The witch [and|but|or|so] the wizard are dancing together. :: +
      Pick up the snail [and|but|or|because] put it on this leaf. :: +
      The robot beeped twice [and|or|because|if] then it fell asleep. :: +
      Both of us like jam [and|but|or|because] peanut butter in the same sandwich. :: +
      Stir the paint [and|but|or|because] then dip in your brush. :: +
      The horse [and|but|or|so] the donkey are best friends. :: +
      Ten [and|but|or|so] ten make twenty. :: +`), lines(`
      The goat ate the map, [so|because|or] we got lost. :: s
      We got lost [because|so|or] the goat had eaten the map. :: b
      The giant was lonely, [so|because|or] he invited the whole village to tea. :: s
      Emma wore odd socks [because|so|or] the dog had stolen the others. :: b
      The bridge was too narrow, [so|because|or] the elephant swam across. :: s
      The clown was sad [because|so|or] nobody had laughed. :: b
      The floor was covered in jelly, [so|because|or] we danced on our toes. :: s
      The robot fell over [because|so|or] its laces were undone. :: b
      It was too dark to read, [so|because|or] Max lit a lamp. :: s
      The seagull followed us [because|so|or] we had hot chips. :: b
      My sandwich fell in the sand, [so|because|or] the crabs had a feast. :: s
      Grandpa hid under the table [because|so|or] a bee was after him. :: b
      Nobody shut the lid, [so|because|or] the frogs climbed out. :: s
      The king could not sleep [because|so|or] there was a pea in his bed. :: b
      The raft was too heavy, [so|because|or] we left the piano behind. :: s
      The class was quiet [because|so|or] a snake was asleep on the mat. :: b
      Our tent had a hole, [so|because|or] we all woke up wet. :: s
      Ruby held her nose [because|so|or] the cheese was very old. :: b
      The parrot’s cage was filthy, [so|because|or] Grandma scrubbed it. :: s
      Tom ran home [because|so|or] he had left the bath running. :: b
      The snow was too soft, [so|because|or] our snowman fell apart. :: s
      The magician was worried [because|so|or] the rabbit had not come back. :: b
      The bus had no driver, [so|because|or] nobody went anywhere. :: s
      The penguins stood close together [because|so|or] the wind was icy. :: b`), lines(`
      Either the dog [or|and|but|nor] the goat ate my homework. :: “Either” goes with “or”.
      Neither the king [nor|and|but|so] the queen could open the jam. :: “Neither” goes with “nor”.
      Both the clown [and|or|but|so] his dog have red noses. :: “Both” goes with “and”.
      Neither my left boot [nor|and|but|so] my right boot fits. :: “Neither” goes with “nor”.
      We hid in the shed [until|unless|or|nor] the goose had gone. :: “Until” tells us how long we hid.
      The baby will not sleep [until|so|or|nor] somebody sings to her. :: The singing has to come first. “Until” tells us how long she stays awake.
      Do not move [until|so|or|nor] the bull has gone past. :: “Until” tells us how long to stay still.
      [Although|Because|Unless|So] the giant was huge, his voice was tiny. :: A giant should be loud. “Although” shows the surprise.
      [Although|Because|Unless|So] Emma had never surfed before, she did not fall off once. :: New surfers fall off. “Although” shows the surprise.
      [Although|Because|Unless|So] the goat had eaten a huge lunch, it was still hungry. :: After a huge lunch it should be full. “Although” shows the surprise.
      [Because|So|Or|But] the lift was broken, we climbed two hundred stairs. :: The broken lift is the reason, so we use “because”.
      [Because|So|Or|But] the parrot was asleep, everybody whispered. :: The sleeping parrot is the reason, so we use “because”.
      [Because|So|Or|But] Jack had lost his shoes, he hopped to school. :: The lost shoes are the reason, so we use “because”.
      The dragon will not let you pass [unless|and|or|nor] you tell it a joke. :: “Unless” means “if you do not”. No joke, no way past.
      The plant will die [unless|because|and|nor] somebody waters it soon. :: “Unless” means “if nobody does”. No water, no plant.
      The robot will not start [unless|and|or|nor] you press both buttons. :: “Unless” means “if you do not”. Without both buttons, it stays still.
      [If|Although|Until|Unless] you drop an egg on a rock, it breaks. :: One thing makes the other happen, so we use “if”.
      [If|Although|Until|Unless] you tickle my brother, he squeals. :: One thing makes the other happen, so we use “if”.
      Tie the boat up [before|although|nor|so] it drifts away. :: The tying has to come first, so we use “before”.
      Brush the sand off your feet [before|although|nor|but] you get into the car. :: The brushing comes first, so we use “before”.
      The grass was flat [where|unless|or|nor] the elephant had slept. :: “Where” tells us the place.
      I kept a finger on the page [while|unless|or|nor] I answered the phone. :: Both things happened at the same time, so we use “while”.
      The crowd cheered [when|unless|or|nor] the smallest horse won. :: “When” tells us the moment they cheered.
      Wear a helmet [whenever|although|or|nor] you ride your scooter. :: “Whenever” means every time.`), lines(`
      [Although|Because|Unless|Whenever] the pirate had buried the gold himself, he could not remember where it was. :: He should remember, but he does not. “Although” shows the surprise.
      The guard will not open the gate [unless|because|since|so that] you show him the ticket with the gold star. :: “Unless” means “if you do not”. No ticket, no way in.
      We left our muddy boots outside the door [so that|although|unless|until] the new carpet would stay clean. :: “So that” tells us what we wanted to happen.
      The puppy sat beside the empty bowl and stared at it [until|unless|because|whenever] somebody finally gave in and filled it. :: “Until” tells us how long it stared.
      [While|Unless|So that|Until] Dad was stirring the soup, the cat was quietly eating the fish behind him. :: Both things happened at the same time, so we use “while”.
      Emma spoke in a very low voice [so that|unless|until|since] the birds in the tree would not fly away. :: “So that” tells us what she wanted to happen.
      [Even though|Because|Unless|So that] the box was only as big as a book, two people could not lift it. :: A small box should be easy to lift. “Even though” shows the surprise.
      The ferry cannot leave the island [unless|because|since|so that] the captain comes back with the key. :: “Unless” means “if he does not”. No key, no ferry.
      [Because|Until|Unless|So that] the river had washed the road away, the postman delivered our letters by boat. :: The washed-out road is the reason, so we use “because”.
      Grandma has painted a picture every single day [since|unless|although|so that] she was seven years old. :: “Since” tells us when it began. She still does it.
      I will hold the ladder steady [while|unless|although|or] you climb up and rescue the kite. :: Both things have to happen at the same time, so we use “while”.
      [Unless|Because|Although|So that] we fix the hole in this boat, we will all be swimming home. :: “Unless” means “if we do not”. No repair, and we swim.
      The scientist wore thick gloves [so that|unless|whenever|nor] the crab could not pinch her fingers. :: “So that” tells us what she wanted to happen.
      The twins look exactly the same, [but|because|so that|unless] only one of them can whistle. :: The second part is a difference, so we use “but”.
      [Whenever|Although|Unless|So that] a train goes past, every cup in Grandpa’s kitchen rattles. :: It happens every time, so we use “whenever”.
      The old elephant would not cross the bridge [until|so that|whenever|or] the keeper had walked over it first. :: The keeper went first. “Until” tells us how long the elephant waited.
      [Although|Because|Until|So that] nobody believed her story about the whale, it was completely true. :: A true story should be believed. “Although” shows the surprise.
      The museum was closed for the day, [so|because|although|unless] we ate our sandwiches on the steps and went home. :: The second part tells us what happened because of the first part.
      You may keep the lizard in your room [as long as|although|until|so that] you promise that it will never get into my bed. :: “As long as” means “only if”. The promise is what matters.
      [If|Although|So that|Until] the wind changes before noon, the balloon will drift over the sea instead of the town. :: The wind decides what will happen, so we use “if”.
      The runner kept going [even though|because|unless|so that] one of his shoes had come off in the mud. :: A lost shoe should stop him. “Even though” shows the surprise.
      Do not lift the lid of the pot [until|so that|or|nor] the timer has rung twice. :: “Until” tells us how long to leave the lid on.
      [Before|After|Although|Unless] you dive into the pool, always check that there is enough water in it. :: The checking has to come first, so we use “before”.
      [After|Before|Unless|So that] the egg had hatched, the father penguin gave the chick its very first meal. :: The egg hatched first and the meal came next, so we use “after”.
      The baker gets up at three in the morning [because|although|unless|until] the bread has to be ready by six. :: The second part tells us why.
      The crabs on this beach come out to feed only [when|although|unless|so that] the tide has gone all the way out. :: “Only when” tells us the one time that it happens.
      The path was covered in thick fog, [yet|because|unless|so that] the old horse knew the way home. :: Fog should make it hard. “Yet” means “but”, and it shows the surprise.
      Neither the map in my pocket [nor|and|or|but] the signs beside the road told us where we were. :: “Neither” goes with “nor”.
      [Because|Although|Unless|Until] the clown had glue on his shoes, he was still standing there at bedtime. :: The glue is the reason, so we use “because”.
      Grace practised the trick every night for a month, [so|because|although|unless] she did not drop a single plate at the show. :: The second part tells us what happened because of the first part.`)],
  homo: [lines(`
      The [bear|bare|bar] is wearing my pyjamas. :: A bear is a big, furry animal.
      My feet are [bare|bear|bar] because the dog has my shoes. :: “Bare” means with nothing on.
      A [bee|be|by] is sitting on my ice cream. :: A bee is the insect that makes honey.
      It will [be|bee|by] dark very soon. :: “Will be” is about later. A bee is an insect.
      The dog wagged its [tail|tale|tall]. :: The tail is at the back of the dog.
      Grandpa told us a [tale|tail|tall] about a dragon. :: A tale is a story.
      The clown wore a [red|read|rode] nose. :: Red is a colour.
      Last night I [read|red|rode] a book about sharks. :: “Read” is what we did with a book.
      Our ship has a white [sail|sale|sell]. :: The sail catches the wind.
      This old bike is for [sale|sail|sell]. :: “For sale” means you can buy it.
      The giant broke a window [pane|pain|pan]. :: A pane is a sheet of glass.
      I have a [pain|pane|pan] in my knee. :: A pain is something that hurts.
      The [night|knight|neat] was dark and full of owls. :: Night is when the sun has gone.
      The [knight|night|neat] fell off his horse. :: A knight wears armour. It starts with a silent k.
      A [deer|dear|door] ate the roses. :: A deer is an animal.
      My [dear|deer|door] old teddy has one eye. :: “Dear” means that we love it.
      The clown has curly green [hair|hare|hear]. :: Hair grows on a head or a body.
      The [hare|hair|hear] ran faster than the dog. :: A hare is like a big rabbit.
      Take your shoes [off|of|or] before you jump on the bed. :: “Off” is the opposite of “on”.
      The [flower|flour|floor] in my hat has a bee in it. :: A flower grows in the garden.
      We need [flour|flower|floor] to bake the bread. :: Flour is the white powder in bread.
      The hole in the [road|rode|read] is full of ducks. :: Cars drive on a road.`), lines(`
      The pirates forgot where [their|there|they’re] gold was. :: The gold belongs to the pirates, so we use “their”.
      The penguins slid on [their|there|they’re] tummies. :: The tummies belong to the penguins, so we use “their”.
      Is [there|their|they’re] any custard left? :: “Is there” asks if something is in a place.
      I left my hat right [there|their|they’re], beside the goat. :: “There” is a place. The word “here” is in it.
      Look at the monkeys! [They’re|Their|There] wearing our hats. :: x they are
      The boots are tiny because [they’re|their|there] for a mouse. :: x they are
      Please keep [your|you’re|yours] elbows out of the jelly. :: The elbows belong to you, so we use “your”.
      [Your|You’re|Yours] kite is stuck on my chimney. :: The kite belongs to you, so we use “your”.
      I heard that [you’re|your|yours] good at catching frogs. :: x you are
      [You’re|Your|Yours] taller than the letterbox now. :: x you are
      The clown cannot find [his|he’s|him] other shoe. :: The shoe belongs to the clown, so we use “his”.
      Grandpa says [he’s|his|him] too old for the trampoline. :: x he is
      Nobody knows [where|wear|were] the noise is coming from. :: “Where” asks about a place. The word “here” is in it.
      The scarecrow wants to [wear|where|were] Dad’s coat. :: You wear clothes and hats.
      The cows [were|where|wear] standing in our kitchen. :: “Were” tells us how it was before now.
      I think [we’re|were|where] on the wrong bus. :: x we are
      The giant’s [feet|feat|fit] stuck out of the bed. :: Feet are at the end of your legs.
      We rowed around a small [island|highland|inland] full of crabs. :: An island has water all around it.
      Please do not [waste|waist|west] the last drop of glue. :: To waste something is to use it badly. Your waist is where your belt goes.
      The belt goes around your [waist|waste|west]. :: Your waist is the middle of your body.
      There was a big [piece|peace|peas] of cake in his beard. :: A piece is a part of something. The word “pie” is in it.
      The bike has no [brakes|breaks|bricks], so go slowly. :: Brakes make a bike stop.
      If you sit on that chair, it [breaks|brakes|bricks]. :: “Breaks” means it comes apart.`), lines(`
      The kangaroo carried a baby in [its|it’s|is] pouch. :: The pouch belongs to the kangaroo. “Its” has no apostrophe, just like “his”.
      The dragon burnt [its|it’s|is] own tail by mistake. :: The tail belongs to the dragon. “Its” has no apostrophe, just like “his”.
      The parrot will not come down because [it’s|its|is] cross with us. :: x it is
      We think [it’s|its|is] a whale, but it could be a rock. :: x it is
      You must [have|of|off] left your boots in the canoe. :: “Must have” can sound like “must of”, but it is always “have”.
      The goat might [have|of|off] eaten the invitation. :: “Might have” can sound like “might of”, but it is always “have”.
      Our snail is faster [than|then|that] yours. :: We use “than” to compare two things.
      The robot beeped, and [then|than|when] its head spun around. :: “Then” tells us what comes next.
      Tie the rope tightly so that the raft does not come [loose|lose|loss]. :: “Loose” means not tied tightly. “Lose” means you cannot find it.
      Did our team [lose|loose|loss] the last game? :: To lose is the opposite of to win.
      The parade went [past|passed|pest] our front door. :: “Past our door” tells us where it went.
      Emma has [passed|past|pest] her swimming test. :: “Passed” is what Emma did.
      I wonder [whose|who’s|who] teeth these are. :: The teeth belong to somebody, so we use “whose”.
      I wonder [who’s|whose|who] coming to the picnic. :: x who is
      The mouse ate the [whole|hole|while] cheese by itself. :: “The whole cheese” means all of it.
      The robot is made of [steel|steal|still]. :: Steel is a strong metal. To steal is to take what is not yours.
      Foxes [steal|steel|still] eggs from our hens at night. :: To steal is to take what is not yours. Steel is a metal.
      The queen sat on her [throne|thrown|thorn]. :: A throne is a chair for a king or queen.
      Somebody has [thrown|throne|thorn] a boot onto the roof. :: “Thrown” is from “throw”.
      The bride walked slowly down the [aisle|isle|oil]. :: An aisle is a path between rows of seats. An isle is an island.
      We were not [allowed|aloud|loud] to feed the crocodiles. :: “Allowed” means that somebody says you may.
      Dad reads the comics [aloud|allowed|allow] in a funny voice. :: “Aloud” means so that others can hear. The word “loud” is in it.
      We rowed to a tiny [isle|aisle|oil] with one palm tree. :: An isle is a small island. An aisle is a path between rows of seats.`), lines(`
      The boys left [their|there|they’re] boots over there, and now a family of mice has moved in. :: The boots belong to the boys, so we use “their”.
      The boys left their boots over [there|their|they’re], and now they are full of rain. :: “There” is a place. The word “here” is in it.
      My cousins say that [they’re|their|there] bringing their goat to the wedding. :: x they are
      Although [its|it’s|is] wings are tiny, this beetle can fly right across the paddock. :: The wings belong to the beetle. “Its” has no apostrophe, just like “his”.
      The museum looks shut, but the sign says that [it’s|its|is] open until five. :: x it is
      If [you’re|your|yours] going to borrow your sister’s skates, you should ask her first. :: x you are
      The coach told us to leave [your|you’re|yours] skates and mine beside the gate. :: The skates belong to you, so we use “your”.
      We [passed|past|pest] the bakery twice before we noticed the giant bun on its roof. :: “Passed” is what we did.
      It was already half [past|passed|pest] nine when the last clown got off the bus. :: We say “half past” for the time.
      The girl [whose|who’s|who] parrot won the prize taught it to sing in three languages. :: The parrot belongs to the girl, so we use “whose”.
      Can you guess [who’s|whose|who] coming to the chess final dressed as a king? :: x who is
      The biscuits smelt [too|to|two] good to leave on the plate, so we ate all of them. :: They smelt so good that we could not leave them. For “more than enough” we write “too”.
      Grandpa gave one coin [to|too|two] each of us and kept two for himself. :: “To” tells us who got the coin.
      If you had asked me, I would [have|of|off] told you that the paint was still wet. :: “Would have” can sound like “would of”, but it is always “have”.
      The second pirate dug deeper [than|then|that] the first, but he only found a spoon. :: We use “than” to compare two things.
      First the lights went out, and [then|than|when] something licked my hand. :: “Then” tells us what comes next.
      We could hardly [hear|here|hair] the teacher because the rain on the roof was so loud. :: You hear with your ear. The word “ear” is in it.
      Hold the rope tightly, because if you [lose|loose|loss] it, the boat will drift away. :: If you lose something, you do not have it any more.
      One of the screws was so [loose|lose|loss] that the chair wobbled when the cat sat on it. :: “Loose” means not tight.
      It was so [quiet|quite|quit] in the cave that we could hear a drop of water fall. :: “Quiet” means without noise.
      The old bridge is [quite|quiet|quit] safe, even though it makes a terrible noise. :: “Quite safe” means safe enough.
      Nobody [knew|new|now] that the new teacher had once been a circus clown. :: “Knew” is from “know”, so it has a k too.
      The [weather|whether|wetter] was so windy that our picnic landed in the next paddock. :: Weather is wind, rain and sun.
      I do not know [whether|weather|wetter] the goat ate my hat or the wind took it. :: “Whether” is about two things that could be true.
      The mayor asked for some [peace|piece|peas] and quiet, but the band played on. :: “Peace” means calm. A piece is a part of something.
      I [threw|through|though] the ball over the fence, and a cow kicked it back. :: “Threw” is from “throw”.
      A tiny crab crawled [through|threw|though] the hole in my shoe while I was asleep. :: “Through” means in at one side and out at the other.
      Please wait [here|hear|hair] until you can hear the bell. :: “Here” is a place. You hear with your ear.
      The wind was so strong that it [blew|blue|blow] our blue tent into the lake. :: “Blew” is what the wind did. Blue is a colour.
      The twins could not decide [which|witch|with] hat to wear, so they each wore two. :: “Which” is for choosing. A witch has a broom.
      We had to [wait|weight|white] an hour before the scales could show the weight of the whale. :: To wait is to stay until something happens. Weight is how heavy it is.
      The king could not [buy|by|bye] the painting because it was made by a mouse who would not sell it. :: You buy things with money.
      The neighbours painted [their|there|they’re] fence orange while we were away. :: The fence belongs to the neighbours, so we use “their”.
      If [they’re|their|there] still asleep at ten, we will ring the big bell. :: x they are
      Is [there|their|they’re] a reason why your bike is up in the tree? :: “Is there” asks if something is so.
      The snake left [its|it’s|is] old skin beside the path and slid away. :: The skin belongs to the snake. “Its” has no apostrophe, just like “his”.
      Take a jumper with you, because [it’s|its|is] much colder at the top. :: x it is
      I am sure that [you’re|your|yours] the only person who saw the comet. :: x you are
      You left [your|you’re|yours] glasses in the fridge, right behind the milk. :: The glasses belong to you, so we use “your”.
      They must [have|of|off] walked for hours, because their boots were full of sand. :: “Must have” can sound like “must of”, but it is always “have”.
      The boy [whose|who’s|who] boat sank swam back to the beach with his hat still on. :: The boat belongs to the boy, so we use “whose”.
      The guide asked [who’s|whose|who] afraid of the dark before we went into the cave. :: x who is
      My brother is taller [than|then|that] our front door, so he always has to bend down. :: We use “than” to compare two things.
      Stir the paint slowly, and [then|than|when] add one drop of water. :: “Then” tells us what comes next.
      A train [passed|past|pest] us, and every window had a dog looking out of it. :: “Passed” is what the train did.
      We ran [past|passed|pest] the lion’s cage without looking back. :: “Past the cage” tells us where we ran.
      Nobody wanted to [lose|loose|loss] the last game before the holidays. :: To lose is the opposite of to win.
      The river goes [through|threw|though] the middle of the town and out to the sea. :: “Through” means in at one side and out at the other.
      Tell me [which|witch|with] road goes to the lighthouse. :: “Which” is for choosing. A witch has a broom.
      The bag of potatoes was [too|to|two] heavy, so we rolled it down the hill. :: “Too heavy” means more than we want.`)],
};
for (const [id, more] of Object.entries(LANGUAGE_MORE_2)) {
  if (typeof more[0] === 'string') (LANGUAGE_DATA_2[id] ??= []).push(...more);
  else more.forEach((sentences, i) => (LANGUAGE_DATA_2[id][i] ??= []).push(...sentences));
}
