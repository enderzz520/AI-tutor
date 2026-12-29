// Every sentence for language-4.js, written for this site. Only the right answer may fit: read a new sentence with each wrong choice before adding it.
//   [right|wrong|wrong]   the choices for the gap, the right one first
//   ::                    after it: the explanation, or what it needs (see language-4.js)
const LANGUAGE_DATA_4 = (() => {
  const lines = text => text.trim().split('\n').map(l => l.trim());
  return {
    // Who owns it? 1: one owner. 2: one or many, and the question says how many. :: who, what. 3: the sentence itself says how many, or the word for many has no s
    owner: [lines(`
      The [dog’s|dogs|dogs’] bowl has a frog in it. :: one dog, bowl
      The [monkey’s|monkeys|monkeys’] banana is as long as my arm. :: one monkey, banana
      A [snail’s|snails|snails’] house goes with it everywhere. :: one snail, house
      The [witch’s|witchs|witches’] broom needs new batteries. :: one witch, broom
      The [dragon’s|dragons|dragons’] breath smells of burnt toast. :: one dragon, breath
      My [brother’s|brothers|brothers’] bed is full of rocks. :: one brother, bed
      The [horse’s|horses|horses’] hat has holes for its ears. :: one horse, hat
      A [frog’s|frogs|frogs’] tongue is quick and sticky. :: one frog, tongue
      The [driver’s|drivers|drivers’] seat was covered in jam. :: one driver, seat
      The [ghost’s|ghosts|ghosts’] sheet has flowers on it. :: one ghost, sheet
      We followed the [lion’s|lions|lions’] tracks to the kitchen. :: one lion, tracks
      The [boy’s|boys|boys’] kite is shaped like a sausage. :: one boy, kite
      The [duck’s|ducks|ducks’] feet left mud on the piano. :: one duck, feet
      The [mermaid’s|mermaids|mermaids’] comb is made of fish bones. :: one mermaid, comb
      A [crab’s|crabs|crabs’] claw got stuck in my sandal. :: one crab, claw
      The [cook’s|cooks|cooks’] apron can stand up by itself. :: one cook, apron
      Our [neighbour’s|neighbours|neighbours’] cat sleeps in our letterbox. :: one neighbour, cat
      The [spider’s|spiders|spiders’] web caught my hat. :: one spider, web
      The [elephant’s|elephants|elephants’] trunk is full of soapy water. :: one elephant, trunk
      The [prince’s|princes|princes’] horse refuses to jump. :: one prince, horse
      The [cat’s|cats|cats’] bed is the clean washing. :: one cat, bed
      The [singer’s|singers|singers’] voice cracked a window. :: one singer, voice
      My [aunt’s|aunts|aunts’] car makes a noise like a goose. :: one aunt, car
      The [bear’s|bears|bears’] honey jar is empty. :: one bear, honey jar
      The [alien’s|aliens|aliens’] three eyes blinked at me. :: one alien, eyes
      The [magician’s|magicians|magicians’] rabbit ran off with the hat. :: one magician, rabbit
      The [pilot’s|pilots|pilots’] sandwich is on the wing. :: one pilot, sandwich
      The [turtle’s|turtles|turtles’] shell has my name on it. :: one turtle, shell
      The [doctor’s|doctors|doctors’] bag is full of bananas. :: one doctor, bag
      I tripped over the [emu’s|emus|emus’] big foot. :: one emu, foot
      The [painter’s|painters|painters’] ladder is too short. :: one painter, ladder
      The [chicken’s|chickens|chickens’] egg rolled under the couch. :: one chicken, egg
      The [bird’s|birds|birds’] nest is made of my hair. :: one bird, nest
      The [scarecrow’s|scarecrows|scarecrows’] arm fell off in the wind. :: one scarecrow, arm
      The [kitten’s|kittens|kittens’] whiskers were white with milk. :: one kitten, whiskers
      The [girl’s|girls|girls’] drum is bigger than she is. :: one girl, drum
      We painted the [cow’s|cows|cows’] shed bright pink. :: one cow, shed
      The [baker’s|bakers|bakers’] nose was white with flour. :: one baker, nose
      The [postman’s|postmans|postmen’s] bag had a kitten in it. :: one postman, bag
      A [seagull’s|seagulls|seagulls’] feather landed in my soup. :: one seagull, feather`), lines(`
      The [dogs’|dog’s|dogs] bowls are lined up by the door. :: four dogs, bowls
      The [dog’s|dogs’|dogs] bowls have its name on them. :: one dog, bowls
      The [twins’|twin’s|twins] bikes are upside down in the pool. :: two twins, bikes
      The [giants’|giant’s|giants] footprints are as big as cars. :: two giants, footprints
      The [giant’s|giants’|giants] footprints go all the way to his castle. :: one giant, footprints
      The [bees’|bee’s|bees] hive hangs over the slide. :: many bees, hive
      The [penguins’|penguin’s|penguins] eggs sit on their feet. :: many penguins, eggs
      The [actor’s|actors’|actors] false beards were in his suitcase. :: one actor, beards
      The [actors’|actor’s|actors] false beards were all mixed up. :: six actors, beards
      The [horses’|horse’s|horses] tails were full of ribbons. :: three horses, tails
      My [cousins’|cousin’s|cousins] treehouse has a lift. :: five cousins, treehouse
      My [cousin’s|cousins’|cousins] teeth fell out one by one. :: one cousin, teeth
      The [pirates’|pirate’s|pirates] ship was made of cardboard. :: ten pirates, ship
      The [players’|player’s|players] shirts shrank in the wash. :: many players, shirts
      The [robot’s|robots’|robots] legs went off without it. :: one robot, legs
      The [robots’|robot’s|robots] dance looked like a car crash. :: three robots, dance
      The [clown’s|clowns’|clowns] trousers fell down when he bowed. :: one clown, trousers
      The [clowns’|clown’s|clowns] tiny car had no doors. :: eight clowns, car
      The [spiders’|spider’s|spiders] webs sparkled after the rain. :: many spiders, webs
      The [wizards’|wizard’s|wizards] hats are too tall for the bus. :: two wizards, hats
      The [wizard’s|wizards’|wizards] books bite him when he opens them. :: one wizard, books
      The [chickens’|chicken’s|chickens] house has a doorbell. :: seven chickens, house
      The [chicken’s|chickens’|chickens] feathers stuck to her muddy feet. :: one chicken, feathers
      The [kittens’|kitten’s|kittens] basket is in the shoe shop window. :: five kittens, basket
      The [guards’|guard’s|guards] helmets are full of birds. :: twenty guards, helmets
      The [guard’s|guards’|guards] boots squeaked with every step he took. :: one guard, boots
      The [teachers’|teacher’s|teachers] race ended in a big puddle. :: nine teachers, race
      The [teacher’s|teachers’|teachers] glasses were on top of her head. :: one teacher, glasses
      The [monkeys’|monkey’s|monkeys] tails were tied together. :: two monkeys, tails
      The [ants’|ant’s|ants] tunnel goes under our kitchen. :: many ants, tunnel
      The [goat’s|goats’|goats] horns got stuck in its jumper. :: one goat, horns
      The [goats’|goat’s|goats] milk made very odd cheese. :: six goats, milk
      The [swimmers’|swimmer’s|swimmers] towels blew over the fence. :: many swimmers, towels
      The [swimmer’s|swimmers’|swimmers] goggles left rings around her eyes. :: one swimmer, goggles
      The [boys’|boy’s|boys] tent has a hole in the floor. :: three boys, tent
      The [owls’|owl’s|owls] eyes shone in the torchlight. :: two owls, eyes
      The [owl’s|owls’|owls] eyes are bigger than its brain. :: one owl, eyes
      The [farmers’|farmer’s|farmers] market is in the school hall. :: many farmers, market
      The [snails’|snail’s|snails] race took all afternoon. :: ten snails, race
      The [singers’|singer’s|singers] scarves all match. :: four singers, scarves`), lines(`
      The [children’s|childrens’|childrens] paintings covered the whole hall. :: “Children” already means more than one. So we add ’s, not s’.
      The [men’s|mens’|mens] choir sang in a cave. :: “Men” already means more than one. So we add ’s, not s’.
      The [women’s|womens’|womens] team won by ninety points. :: “Women” already means more than one. So we add ’s, not s’.
      The [mice’s|mices’|mices] tiny door was behind the fridge. :: “Mice” already means more than one. So we add ’s, not s’.
      The [people’s|peoples’|peoples] umbrellas all blew inside out at once. :: “People” already means more than one. So we add ’s, not s’.
      We could hear the [geese’s|geeses’|geeses] angry honks from the road. :: “Geese” already means more than one. So we add ’s, not s’.
      The [firemen’s|firemens’|firemens] ladder reached the kitten. :: “Firemen” already means more than one. So we add ’s, not s’.
      The [children’s|childrens’|childrens] shoes were in a pile as high as the door. :: “Children” already means more than one. So we add ’s, not s’.
      The two [babies’|baby’s|babies] prams rolled down the hill together. :: There are two babies. “Babies” ends in s, so we just add ’ after it.
      The [baby’s|babies’|babys] first word was “goat”, and she shouted it. :: “She” tells us there is one baby. So we write “baby” and then ’s.
      All five [puppies’|puppy’s|puppies] ears are too big for them. :: There are five puppies. “Puppies” ends in s, so we just add ’ after it.
      One [puppy’s|puppies’|puppys] ears are longer than its legs. :: “One” tells us there is one puppy. So we write “puppy” and then ’s.
      The three [fairies’|fairy’s|fairies] wings got wet in the storm. :: There are three fairies. “Fairies” ends in s, so we just add ’ after it.
      The [ponies’|pony’s|ponies] stables are next to each other, so they can chat. :: “They” tells us there are more. “Ponies” ends in s, so we just add ’ after it.
      The [lady’s|ladies’|ladys] hat was so tall that she had to duck. :: “She” tells us there is one lady. So we write “lady” and then ’s.
      Both [ladies’|lady’s|ladies] hats had real birds on them. :: “Both” means two ladies. “Ladies” ends in s, so we just add ’ after it.
      The [wolves’|wolf’s|wolves] howls came from three different hills. :: The howls came from three hills, so there are more wolves. We just add ’ after the s.
      The [wolf’s|wolves’|wolfs] howl was sad because it was all alone. :: “All alone” tells us there is one wolf. So we write “wolf” and then ’s.
      The parrot lost [its|it’s|its’] voice after the concert. :: “Its” shows who owns the voice. It has no apostrophe, just like “his”.
      The tree dropped all of [its|it’s|its’] lemons on our car. :: “Its” shows who owns the lemons. It has no apostrophe, just like “his”.
      That muddy towel is [hers|her’s|hers’], but this clean one is mine. :: “Hers” already shows who owns it. It has no apostrophe, just like “his”.
      The red canoe is [ours|our’s|ours’], and the leaky one is yours. :: “Ours” already shows who owns it. It has no apostrophe, just like “his”.
      Is this sticky spoon [yours|your’s|yours’], or did the cat use it? :: “Yours” already shows who owns it. It has no apostrophe, just like “his”.
      The noisy tent is [theirs|their’s|theirs’], so we moved ours away. :: “Theirs” already shows who owns it. It has no apostrophe, just like “his”.
      Each of the [pirate’s|pirates’|pirates] ten fingers had a ring, so he could not make a fist. :: “He” tells us there is one pirate. So we write “pirate” and then ’s.
      The [pirates’|pirate’s|pirates] boots were full of sand, so they danced without them. :: “They” tells us there are more pirates. “Pirates” ends in s, so we just add ’ after it.
      My [sister’s|sisters’|sisters] rabbits follow her to the bus stop. :: “Her” tells us there is one sister. So we write “sister” and then ’s.
      There are nine rabbits in my two [sisters’|sister’s|sisters] bedroom. :: “Two” tells us there is more than one sister. We just add ’ after the s.
      The [knights’|knight’s|knights] horses waited while their riders had a nap. :: “Their riders” tells us there are more knights. We just add ’ after the s.
      The [knight’s|knights’|knights] horses waited while he had a nap. :: “He” tells us there is one knight. So we write “knight” and then ’s.
      I found [Emma’s|Emmas’|Emmas] left glove inside the snowman. :: The glove belongs to Emma. We write the owner and then ’s.
      Two of the [singers|singer’s|singers’] forgot the words and hummed. :: Nothing belongs to the singers here. The word just means more than one.
      The [bakers|baker’s|bakers’] were covered in flour when they came out. :: Nothing belongs to the bakers here. The word just means more than one.
      We saw six [camels|camel’s|camels’] on the beach at sunset. :: Nothing belongs to the camels here. The word just means more than one.
      A few of the [rockets|rocket’s|rockets’] landed in the neighbour’s pool. :: Nothing belongs to the rockets here. The word just means more than one.
      The [deer’s|deers’|deers] ears moved when it heard me coming. :: “It” tells us there is one deer. So we write “deer” and then ’s.
      Every [player’s|players’|players] name was printed on the back of a shirt. :: “Every player” means one at a time. So we write “player” and then ’s.
      Nobody could find the two [goalkeepers’|goalkeeper’s|goalkeepers] gloves. :: There are two goalkeepers. The word ends in s, so we just add ’ after it.
      The [bus’s|buss’|buses] back wheel came off, so it could not go on. :: “It” tells us there is one bus. So we write “bus” and then ’s.
      The [oxen’s|oxens’|oxens] cart was stuck, and the two of them would not pull. :: “Oxen” already means more than one. So we add ’s, not s’.`)],

    // The time stays the same. 1: one sentence. 2: two sentences. 3: longer, and the clue is far away. :: the clue is explained
    tense: [lines(`
      Ben picked up the drum and [banged|bangs|bang] it. :: “Picked” is in the past, so we use “banged”.
      The frog jumped up and [landed|lands|land] on my head. :: “Jumped” is in the past, so we use “landed”.
      Emma opened the box and [screamed|screams|scream]. :: “Opened” is in the past, so we use “screamed”.
      Every day the cat wakes up and [stretches|stretched|stretch] her back. :: “Wakes” tells us it happens every day, so we use “stretches”.
      Every night the possum climbs down and [steals|stole|steal] our plums. :: “Climbs” tells us it happens every night, so we use “steals”.
      The clown slipped and [dropped|drops|drop] all the plates. :: “Slipped” is in the past, so we use “dropped”.
      Dad burnt the toast, so he [opened|opens|open] the window. :: “Burnt” is in the past, so we use “opened”.
      We ran to the shed and [hid|hide|hides] behind the mower. :: “Ran” is in the past, so we use “hid”.
      The bell rang and we all [cheered|cheer|cheers]. :: “Rang” is in the past, so we use “cheered”.
      My tooth wobbled and then it [fell|falls|fall] out. :: “Wobbled” is in the past, so we use “fell”.
      The robot always beeps and [turns|turned|turn] red. :: “Always beeps” tells us it happens again and again, so we use “turns”.
      Grandpa always sits down and [falls|fell|fall] asleep at once. :: “Always sits” tells us it happens again and again, so we use “falls”.
      The goat saw my hat and [ate|eats|eat] it. :: “Saw” is in the past, so we use “ate”.
      The wind howled and the tent [shook|shakes|shake]. :: “Howled” is in the past, so we use “shook”.
      Ruby kicked the ball and it [hit|hits|hitted] the tuba. :: “Kicked” is in the past, so we use “hit”. The word does not change.
      The king stood up and his crown [slid|slides|slide] over his eyes. :: “Stood” is in the past, so we use “slid”.
      Each morning the ducks swim over and [quack|quacked|quacks] for bread. :: “Swim” tells us it happens each morning, so we use “quack”.
      Whenever it rains, the snails [come|came|comes] out. :: “Whenever it rains” tells us it happens again and again, so we use “come”.
      Max tripped over the cat and [spilt|spills|spill] the custard. :: “Tripped” is in the past, so we use “spilt”.
      The baby pointed at the moon and [said|says|say] “ball”. :: “Pointed” is in the past, so we use “said”.
      I shut my eyes and [counted|count|counts] to twenty before I looked for them. :: “Looked” is in the past, so we use “counted”.
      The snowman melted and we [kept|keep|keeps] his hat. :: “Melted” is in the past, so we use “kept”.
      A magpie swooped down and [took|takes|take] my chip. :: “Swooped” is in the past, so we use “took”.
      The dragon yawned and [burnt|burns|burn] the curtains. :: “Yawned” is in the past, so we use “burnt”.
      Every summer my uncle comes to stay and [breaks|broke|break] a chair. :: “Comes” tells us it happens every summer, so we use “breaks”.
      The bus stopped and a cow [got|gets|get] on. :: “Stopped” is in the past, so we use “got”.
      The lights went off and somebody [giggled|giggles|giggle]. :: “Went” is in the past, so we use “giggled”.
      We mixed the paint and it [turned|turns|turn] purple. :: “Mixed” is in the past, so we use “turned”.
      The raft hit a rock and [sank|sinks|sink]. :: The rest is in the past, so we use “sank”.
      Tom found a shell and [gave|gives|give] it to me. :: “Found” is in the past, so we use “gave”.
      Every Saturday Mum sings loudly and [washes|washed|wash] the car. :: “Sings” tells us it happens every Saturday, so we use “washes”.
      The horse sneezed and my hat [flew|flies|fly] off. :: “Sneezed” is in the past, so we use “flew”.
      The wizard waved his wand, but nothing [happened|happens|happen]. :: “Waved” is in the past, so we use “happened”.
      I looked under the bed and a crab [looked|looks|look] back. :: “Looked” is in the past, so the crab “looked” too.
      The giant sat on the bench and it [snapped|snaps|snap]. :: “Sat” is in the past, so we use “snapped”.
      Every time I sing, our dog [howls|howled|howl]. :: “Every time I sing” tells us it happens again and again, so we use “howls”.
      The band marched past and we [waved|wave|waves]. :: “Marched” is in the past, so we use “waved”.
      The parrot learnt a rude word and [taught|teaches|teach] it to Grandma. :: “Learnt” is in the past, so we use “taught”.
      The lizard ran up the wall and [vanished|vanishes|vanish]. :: “Ran” is in the past, so we use “vanished”.
      When the music starts, the baby [claps|clapped|clap]. :: “Starts” tells us it happens again and again, so we use “claps”.`), lines(`
      The boat rocked. We held on tight and [shut|shutted|shuts] our eyes. :: “Rocked” and “held” are in the past, so we use “shut”. The word does not change.
      The bear was hungry. It sniffed the air and [followed|follows|follow] the smell of jam. :: “Was” and “sniffed” are in the past, so we use “followed”.
      Grandma has a funny habit. She always [talks|talked|talk] to her tomatoes. :: “Has” is about now, and “always” means again and again, so we use “talks”.
      It was a very long flight. The baby [cried|cries|cry] the whole way. :: “Was” is in the past, so we use “cried”.
      The parade was a mess. The elephant [sat|sits|sit] on the drum. :: “Was” is in the past, so we use “sat”.
      The shop was full of hats. Emma [tried|tries|try] on every one. :: “Was” is in the past, so we use “tried”.
      Our cat is very fussy. She only [drinks|drank|drink] from the good cups. :: “Is” is about now, so we use “drinks”.
      The cave was dark. Something cold [touched|touches|touch] my neck. :: “Was” is in the past, so we use “touched”.
      My brother is a noisy sleeper. He [snores|snored|snore] like a tractor every night. :: “Is” and “every night” tell us it still happens, so we use “snores”.
      The snow was deep. Our boots [filled|fill|fills] with ice. :: “Was” is in the past, so we use “filled”.
      I forgot my lunch. A kind girl [shared|shares|share] her noodles with me. :: “Forgot” is in the past, so we use “shared”.
      Penguins are clever parents. They [keep|kept|keeps] their eggs warm on their feet. :: “Are” tells us what is true all the time, so we use “keep”.
      Bats are awake at night. They [hang|hung|hangs] upside down all day. :: “Are” tells us what is true all the time, so we use “hang”.
      The robot broke down. It [spun|spins|spin] in circles until it fell over. :: “Broke” and “fell” are in the past, so we use “spun”.
      The queen lost her crown. The guards [searched|search|searches] every room twice. :: “Lost” is in the past, so we use “searched”.
      There was a loud pop. Jelly [flew|flies|fly] all over the kitchen. :: “Was” is in the past, so we use “flew”.
      Our school has a goat. It [eats|ate|eat] the grass on the oval every day. :: “Has” and “every day” tell us it still happens, so we use “eats”.
      We went to the zoo. A camel [licked|licks|lick] my ice cream. :: “Went” is in the past, so we use “licked”.
      The clown had one trick. He [balanced|balances|balance] a fish on his nose. :: “Had” is in the past, so we use “balanced”.
      The storm came at midnight. It [blew|blows|blow] the roof off the shed. :: “Came” is in the past, so we use “blew”.
      Tomorrow is sports day. Our class [will run|ran|has run] the first race. :: “Tomorrow” has not come yet, so we use “will run”.
      The circus comes next week. My cousins [will see|saw|have seen] the first show. :: “Next week” has not come yet, so we use “will see”.
      Do not eat that cake now. We [will share|shared|have shared] it after dinner tonight. :: “After dinner tonight” has not come yet, so we use “will share”.
      Yesterday was windy. Sam [chased|chases|chase] his hat down the street. :: “Yesterday was” is in the past, so we use “chased”.
      The soup was too hot. The giant [blew|blows|blow] on it for an hour. :: “Was” is in the past, so we use “blew”.
      My aunt drives a rubbish truck. She [starts|started|start] work at four every morning. :: “Drives” and “every morning” tell us it still happens, so we use “starts”.
      Spiders have eight legs. They [spin|spun|spins] webs to catch their food. :: “Have” tells us what is true all the time, so we use “spin”.
      I met a talking snail. It [told|tells|tell] me the way to the beach. :: “Met” is in the past, so we use “told”.
      The class was silent. Then Ben [hiccuped|hiccups|hiccup] very loudly. :: “Was” is in the past, so we use “hiccuped”.
      The river was high. The farmer [moved|moves|move] all the sheep up the hill. :: “Was” is in the past, so we use “moved”.
      We built a tower of cups. It [stood|stands|stand] for nearly one minute. :: “Built” is in the past, so we use “stood”.
      The gate was open. All the chickens [walked|walk|walks] to the shops. :: “Was” is in the past, so we use “walked”.
      Dad is scared of moths. He [hides|hid|hide] under a blanket whenever he sees one. :: “Is” and “whenever he sees” tell us it still happens, so we use “hides”.
      My kite got away. It [went|goes|go] over the hill and into the clouds. :: “Got” is in the past, so we use “went”.
      Last week we had no power. We [cooked|cook|cooks] sausages over a fire. :: “Last week” and “had” are in the past, so we use “cooked”.
      A duck walked into the bank. It [asked|asks|ask] for bread. :: “Walked” is in the past, so we use “asked”.
      The picnic was a disaster. Ants [carried|carry|carries] off the sandwiches. :: “Was” is in the past, so we use “carried”.
      Grace is learning the tuba. The whole street [shuts|shut|shutted] its windows when she plays. :: “Is” and “plays” are about now, so we use “shuts”.
      The film was so sad. Even the popcorn man [wept|weeps|weep]. :: “Was” is in the past, so we use “wept”.
      We are camping on Friday. We [will sleep|slept|have slept] in a tent shaped like a shark. :: “Are camping on Friday” is about later, so we use “will sleep”.`), lines(`
      The old lighthouse was empty for years. Then one stormy night, a light [shone|shines|shine] from the very top window. :: “Was” is in the past, so we use “shone”.
      Every Sunday Grandpa polishes his trumpet, puts on his best hat and [plays|played|play] to the cows. :: “Polishes” and “puts” tell us it happens every Sunday, so we use “plays”.
      The explorers crossed the desert, climbed the mountain and finally [reached|reach|reaches] the lost city. :: “Crossed” and “climbed” are in the past, so we use “reached”.
      The goat that lived behind our school was very clever. It [knew|knows|know] when the lunch bell would ring. :: “Lived” and “was” are in the past, so we use “knew”.
      When the magician lifted the cloth, the rabbit was gone and a very cross duck [sat|sits|sit] in its place. :: “Lifted” and “was” are in the past, so we use “sat”.
      Whenever the ice cream van turns into our street, my sister drops her book and [runs|ran|run] outside. :: “Whenever” tells us it happens again and again, so we use “runs”.
      Tom promised that he [would clean|will clean|cleans] out the snail tank, but he forgot. :: “Promised” is in the past. For something later than that, we use “would clean”.
      By the time the firefighters arrived, the kitten [had climbed|climbs|has climbed] down all by itself. :: The climbing was over before they arrived, so we use “had climbed”.
      While Dad was painting the fence, the dog walked past and [got|gets|get] a white stripe down its back. :: “Was painting” and “walked” are in the past, so we use “got”.
      As soon as the sun goes down, the bats leave the cave and [fly|flew|flies] over the town. :: “Goes” and “leave” tell us it happens again and again, so we use “fly”.
      The king ordered a pie as big as a pond. It took nine cooks, and it [needed|needs|need] a crane to lift it. :: “Ordered” and “took” are in the past, so we use “needed”.
      When I was three, I had a toy whale. I took it everywhere and [cried|cries|cry] if it got dirty. :: “Was”, “had” and “took” are in the past, so we use “cried”.
      The train was late, the rain was cold, and the man beside us [sang|sings|sing] the same song nine times. :: “Was” is in the past, so we use “sang”.
      The robot was made to wash cars, but one day it [washed|washes|wash] a cow by mistake. :: “Was” is in the past, so we use “washed”.
      Our rooster is not very good at his job. He sleeps until noon and then [crows|crowed|crow] at the moon. :: “Is” and “sleeps” are about now, so we use “crows”.
      Next month our school turns one hundred years old. There [will be|was|has been] a cake with one hundred candles. :: “Next month” has not come yet, so we use “will be”.
      I have looked in the fridge, under the bed and in the bath, but I still [have not found|did not found|had not find] my frog. :: “Have looked” goes with “have not found”.
      Ruby had never been on a horse before. She held on to its neck and [hoped|hopes|hope] that it knew the way home. :: “Held” and “knew” are in the past, so we use “hoped”.
      The parrot has lived with us for ten years, and in all that time it [has never said|never say|had never say] a kind word. :: “Has lived” goes with “has never said”.
      If it rains tomorrow, the snail race [will be|was|has been] in the hall instead of on the oval. :: “Tomorrow” has not come yet, so we use “will be”.
      The pirate dug a hole, dropped in the chest and [drew|draws|draw] a map on his own arm. :: “Dug” and “dropped” are in the past, so we use “drew”.
      A beaver cuts down small trees with its teeth, drags them to the river and [builds|built|build] a dam. :: “Cuts” and “drags” tell us what beavers always do, so we use “builds”.
      First we mixed the flour and the eggs. Then the bowl slipped, and we [began|begin|begins] all over again. :: “Mixed” and “slipped” are in the past, so we use “began”.
      The museum guard walks past every painting at midnight and [checks|checked|check] that nobody has added a moustache. :: “Walks” tells us it happens every night, so we use “checks”.
      Emma was brushing her teeth when a possum [put|puts|putted] its head through the window. :: “Was brushing” is in the past, so we use “put”. The word does not change.
      The storm was so loud that nobody [heard|hears|hear] the tree fall on the chicken shed. :: “Was” is in the past, so we use “heard”.
      My great-grandmother rode a horse to school. She [tied|ties|tie] it to the fence and fed it at lunch time. :: “Rode” and “fed” are in the past, so we use “tied”.
      The seeds were tiny. We forgot about them, and by spring a pumpkin [had grown|grows|has grown] through the shed door. :: We looked in spring, and the growing was over by then. So we use “had grown”.
      When the tide goes out, the crabs [creep|crept|creeps] out of the rocks and look for lunch. :: “Goes” and “look” tell us it happens again and again, so we use “creep”.
      The judge tasted the green jam, pulled a terrible face and [gave|gives|give] it first prize. :: “Tasted” and “pulled” are in the past, so we use “gave”.
      The balloon rose over the trees while the crowd below [waved|waves|wave] and shouted. :: “Rose” and “shouted” are in the past, so we use “waved”.
      We thought the cave was empty until two yellow eyes [opened|open|opens] in the dark. :: “Thought” and “was” are in the past, so we use “opened”.
      The old sailor sat down, lit the lamp and [began|begins|begin] his story about the whale. :: “Sat” and “lit” are in the past, so we use “began”.
      Jack waters the giant sunflower every evening, measures it and [writes|wrote|write] the number on the wall. :: “Waters” and “measures” tell us it happens every evening, so we use “writes”.
      Last winter the lake froze. The ducks stood on the ice and [looked|look|looks] down at the fish. :: “Froze” and “stood” are in the past, so we use “looked”.
      The dog heard its name, wagged its tail and [knocked|knocks|knock] the cake off the table. :: “Heard” and “wagged” are in the past, so we use “knocked”.
      The ferry leaves at six every morning, stops at three islands and [comes|came|come] back in time for lunch. :: “Leaves” and “stops” tell us it happens every morning, so we use “comes”.
      Once there was a giant who [was|is|are] so shy that he hid whenever a mouse looked at him. :: “There was” and “hid” are in the past, so we use “was”.
      Sam had just closed his eyes when somebody [knocked|knocks|knock] on the tent. :: “Had closed” is in the past, so we use “knocked”.
      The clown told a joke, but nobody laughed, so he [told|tells|tell] it again in a sillier voice. :: “Laughed” is in the past, so we use “told”.`)],

    // Joining two parts. 1 and 2: the word for the gap. 3 (and a third of 2): where the comma goes: first part | second part
    complex: [lines(`
      The frog hid [because|so|but] it was scared of the duck. :: The second part tells us why, so we use “because”.
      I will help you [if|but|or] you ask me nicely. :: The asking has to happen first, so we use “if”.
      We cheered [when|but|or] the snail crossed the line. :: “When” tells us the moment they did it.
      The dog barks [when|but|or] the postman comes. :: “When” tells us the time it happens.
      Emma was hungry, [so|because|or] she ate the giant’s sandwich. :: The second part tells us what happened because of the first part.
      The bath was full, [but|because|or] the hippo still got in. :: The second part is a surprise, so we use “but”.
      The baby laughs [when|or|but] the cat sneezes. :: “When” tells us the time it happens.
      You can have a turn [if|but|or] you wait in line. :: The waiting has to happen, so we use “if”.
      Dad wore a helmet [because|so|or] the coconuts were falling. :: The second part tells us why, so we use “because”.
      The kite would not fly [because|so|or] there was no wind. :: The second part tells us why, so we use “because”.
      Brush your teeth [before|but|because] you go to bed. :: The brushing comes first, so we use “before”.
      We washed the pig [after|so|or] it rolled in the mud. :: The mud came first, so we use “after”.
      The tent fell down, [so|because|or] we slept under the stars. :: The second part tells us what happened because of the first part.
      The clown fell over, [but|because|or] he was not hurt. :: The second part is a surprise, so we use “but”.
      I hold my nose [when|or|but] I jump into the pool. :: “When” tells us the time it happens.
      The robot stops [if|but|or] you press the red button. :: One thing makes the other happen, so we use “if”.
      Max put on a coat [before|but|or] he went into the snow. :: The coat came first, so we use “before”.
      The ducks came back [after|or|so] the storm was over. :: The storm came first, so we use “after”.
      The ice cream melted [because|so|or] we talked for too long. :: The second part tells us why, so we use “because”.
      My shoes were wet, [so|because|or] I hung them in a tree. :: The second part tells us what happened because of the first part.
      The bear looks fierce, [but|because|or] it only eats berries. :: The second part is a surprise, so we use “but”.
      The bell rings [when|or|but] it is time for lunch. :: “When” tells us the time it happens.
      The cake will burn [if|but|or] you leave it in too long. :: One thing makes the other happen, so we use “if”.
      Ruby shut the window [because|so|or] a bee was coming in. :: The second part tells us why, so we use “because”.
      Look both ways [before|but|because] you cross the road. :: The looking comes first, so we use “before”.
      We clapped [after|or|so] the song was over. :: The song came first, so we use “after”.
      The map was wet, [so|because|or] we could not read it. :: The second part tells us what happened because of the first part.
      The spider was huge, [but|because|or] Grace was not scared. :: The second part is a surprise, so we use “but”.
      Grandpa sings [when|or|but] he is in the shower. :: “When” tells us the time it happens.
      The plant will grow [if|but|or] you give it water. :: One thing makes the other happen, so we use “if”.
      The goat was cross [because|so|or] we had taken its hat. :: The second part tells us why, so we use “because”.
      Shake the bottle [before|or|because] you open the paint. :: The shaking comes first, so we use “before”.
      Tom was dizzy [after|or|so] he rode the teacups six times. :: The ride came first, so we use “after”.
      The lift was full, [so|because|or] we took the stairs. :: The second part tells us what happened because of the first part.
      The shop was open, [but|because|or] it had no bread. :: The second part is a surprise, so we use “but”.
      The snowman will melt [if|but|or] you bring him inside. :: One thing makes the other happen, so we use “if”.
      The horse jumps [when|or|but] it sees a puddle. :: “When” tells us the time it happens.
      We tiptoed [because|so|or] we did not want to wake the lion. :: The second part tells us why, so we use “because”.
      Wash the spoon [before|or|because] you put it back. :: The washing comes first, so we use “before”.
      The balloon popped, [so|because|or] the party went quiet. :: The second part tells us what happened because of the first part.`), lines(`
      We waited under the tree [until|unless|or] the hail stopped. :: “Until” tells us how long we waited.
      Stir the custard [until|unless|or] it is thick. :: “Until” tells us how long to stir.
      The dog would not stop barking [until|unless|or] the emu had gone. :: “Until” tells us how long it barked.
      You cannot ride the rocket [unless|because|or] you wear a helmet. :: “Unless” means “if you do not”. No helmet, no ride.
      The cat will not come in [unless|and|or] you open a tin of fish. :: “Unless” means “if you do not”. No fish, no cat.
      We will miss the ferry [unless|because|or] we run very fast. :: “Unless” means “if we do not”. No running, no ferry.
      Emma held the ladder [while|unless|or] Dad rescued the kitten. :: Both things happened at the same time, so we use “while”.
      The mouse ate our cheese [while|unless|or] we were asleep. :: Both things happened at the same time, so we use “while”.
      My brother hums [while|unless|or] he cleans his teeth. :: Both things happen at the same time, so we use “while”.
      Ruby stood on a box [so that|unless|or] she could see the parade. :: “So that” tells us what she wanted.
      We tied up the tent [so that|unless|or] it would not blow away. :: “So that” tells us what we wanted.
      Speak up [so that|unless|or] Grandpa can hear you. :: “So that” tells us what we want.
      The hen sat on the egg [so that|unless|or] it would stay warm. :: “So that” tells us what the hen wanted.
      [Although|Because|Unless] the giant is huge, he is afraid of tiny mice. :: A giant should not be afraid of mice. “Although” shows the surprise.
      [Although|Because|Unless] the soup was purple, it tasted wonderful. :: Purple soup sounds bad. “Although” shows the surprise.
      [Although|Because|Unless] he has only three legs, our dog can run very fast. :: Three legs should make it hard. “Although” shows the surprise.
      [Although|Because|Unless] the clown is funny on stage, he is very shy at home. :: The two parts are very different. “Although” shows the surprise.
      [Although|Because|Unless] the raft was tiny, eleven sheep got on. :: A tiny raft should not hold them. “Although” shows the surprise.
      [Unless|Because|Although] you hurry, the monkeys will eat all the cake. :: “Unless” means “if you do not”. No hurry, no cake.
      [Unless|Because|Although] it stops raining, we cannot fly the kite. :: “Unless” means “if it does not”. More rain, no kite.
      [While|Unless|Or] the giant slept, we painted his toenails. :: Both things happened at the same time, so we use “while”.
      [While|Unless|Or] the soup was cooking, the goat ate the bowls. :: Both things happened at the same time, so we use “while”.
      Stay on the path [until|because|or] you come to a red gate. :: “Until” tells us how far to go.
      The king wore a paper crown [until|unless|or] his real one was found. :: “Until” tells us how long he wore it.
      Jack hid the biscuits [so that|unless|or] his cousins could not find them. :: “So that” tells us what he wanted.
      The bear will not hurt you [unless|and|or] you go near its cubs. :: “Unless” means “if you do not”. Stay away from the cubs, and the bear will not hurt you.
      When the whistle blew, | the pigs raced to the mud.
      If you feed the seagull, | it will never leave.
      Because the bridge was slippery, | we held the rail.
      Although the boat was old, | it was very fast.
      While Dad cooked dinner, | the dog set the table.
      After the clown bowed, | his nose fell off.
      Before you sit down, | check the chair for jelly.
      When my robot is sad, | it plays the violin.
      If the ants come back, | move the sugar.
      Because the king was late, | the feast went cold.
      Although I was tired, | I read one more page.
      While the baby slept, | we built a fort.
      After the rain stopped, | the frogs began to sing.
      Before the race began, | the snail had a nap.
      Unless you shut the gate, | the goats will get out.
      When the moon came up, | the owls opened their eyes.`), lines(`
      Although the tiny mouse had never been in a plane before, | it pressed the right button.
      When the last of the pancakes had been eaten, | the giant asked what was for lunch.
      Because somebody had left the gate open all night, | there were nine cows in the pool.
      If you find a green suitcase that is making a ticking noise, | do not sit on it.
      While the teacher was looking for her glasses, | the parrot was wearing them.
      Before the pirates could dig up the treasure, | the tide came in and covered the beach.
      After Emma had fixed the robot with sticky tape, | it could only walk backwards.
      Unless somebody finds the key to the lion’s cage, | he will have to eat his dinner through the bars.
      Until the new bridge is built, | everybody has to cross the river in a bathtub.
      Since the day that Max swallowed a whistle, | he has not been able to keep a secret.
      Although the snail was the slowest runner in the school, | she never gave up.
      When Grandma puts on her red boots, | the chickens know that it is dancing time.
      Because the wind had blown all the signs around, | the tourists ended up at our house.
      If the baby throws one more spoon at the cat, | the cat may throw one back.
      While we were putting up the tent, | a wombat walked off with our bread.
      Before you put your foot into that boot, | make sure that nobody lives there.
      After the king had counted his crowns, | he found that one of them was a cake tin.
      Unless you know the password, | the smallest guard will not let you into the treehouse.
      Until the snow melts on the mountain, | the bears stay curled up in their cave.
      Although my uncle has eleven clocks in his kitchen, | he is always late for dinner.
      When the lights came back on, | there was a camel standing beside the birthday cake.
      Because the ghost was afraid of the dark, | we left a small lamp on in the hall.
      If you listen carefully at the top of the well, | you can hear the frogs telling jokes.
      While the queen was asleep on her throne, | two mice slid down her long sleeve.
      Before Jack learnt to swim, | he used to wear a frying pan as a hat in the bath.
      After the band had played for three hours, | the only people left were asleep.
      Even though the sign said that the paint was wet, | Dad sat down to eat his sandwich.
      As soon as the baker opens her door, | the smell of hot buns fills the whole street.
      Whenever a train goes over the old bridge, | the teacups jump off the shelf.
      Although nobody had asked it to, | the goat walked onto the stage and began to sing.
      When the diver reached the bottom of the lake, | he found a bicycle and a very old shoe.
      Because the map had been drawn by a monkey, | every road on it went to a banana tree.
      If the volcano starts to rumble again, | we will need to pack up the picnic quickly.
      While the snowmen were melting in the garden, | the children were eating ice cream.
      Before the elephant could sit on the bus, | the driver had to take out six seats.
      After a long walk in the hot sun, | even warm water tastes wonderful.
      Unless the wind changes soon, | our hot air balloon is going to land in the zoo.
      Even though the box was marked “Do not open”, | Tom looked inside.
      As soon as the puppy saw the ocean, | it tried to drink the whole thing.
      Whenever my sister plays the violin, | every dog in the street joins in.
      Since there were no plates left in the cupboard, | we ate our spaghetti out of hats.`)],

    // Who or what does the word mean? *word is asked about. :: right | wrong/code | wrong/code :: how you can tell.
    // The word itself or another word in the sentence must rule out a wrong one, not only what we know about the world. Codes: 1 is just one, m is more than one,
    // p is a person, t is a thing, f is a woman or girl, b is a man or boy, s leaves me out. Instead of a code: =what is wrong with it
    refer: [lines(`
      Ruby gave Tom a frog, and *he screamed. :: Tom | Ruby/f | the frogs/m :: “He” is one man or boy. Tom is the only boy here.
      Dad chased Emma until *she hid in the shed. :: Emma | Dad/b | the shed/t :: “She” is one woman or girl. Emma is the only girl here.
      Ben lost his shoes, so he looked for *them in the pond. :: the shoes | Ben/1 | the pond/1 :: “Them” means more than one. Ben was looking for the shoes.
      Grandma made a cake for the boys, but *it fell in the bath. :: the cake | Grandma/p | the boys/m :: “It” is just one thing. The cake fell in the bath.
      The twins found a snail and named *it Turbo. :: the snail | the twins/m | the snails/m :: “It” is just one. They gave the snail a name.
      Jack waved to the ducks, but *they swam away. :: the ducks | Jack/1 | the pond/1 :: “They” means more than one. There were lots of ducks.
      Max and I built a raft, and *we sailed to the island. :: Max and I | the raft/s | the island/s :: “We” means me and somebody else: Max and I.
      Emma told her brother that *he had jam on his nose. :: her brother | Emma/f | the jam/t :: “He” is one man or boy: her brother.
      The queen asked the king if *he could bake a bigger pie. :: the king | the queen/f | the pie/t :: “He” is one man. The king is the only man here.
      The boys dropped the kite and *it blew into the sea. :: the kite | the boys/m | the kites/m :: “It” is just one thing: the kite.
      Grace fed the goats before *they ate her hat. :: the goats | Grace/1 | the hat/1 :: “They” means more than one. There were lots of goats.
      Tom’s aunt laughed when *she saw the purple dogs. :: Tom’s aunt | Tom/b | the dogs/m :: “She” is one woman or girl: his aunt.
      The kings sat on the chair and *it broke. :: the chair | the kings/m | the chairs/m :: “It” is just one thing. The chair broke.
      My sister and I called the cats, but they ran past *us. :: my sister and I | the cats/s | the cat/s :: “Us” means me and somebody else: my sister and I.
      The cows were in the kitchen, so Dad chased *them out. :: the cows | Dad/1 | the kitchen/1 :: “Them” means more than one: the cows.
      Mum threw the ball to Dad and *he caught it in his hat. :: Dad | Mum/f | the ball/t :: “He” is one man or boy: Dad.
      The girls saw Grandpa and gave *him a carrot. :: Grandpa | the girls/m | the carrot/t :: “Him” is one man or boy: Grandpa.
      The robot carried the eggs and broke *them all. :: the eggs | the robot/1 | the basket/1 :: “Them” means more than one. There were lots of eggs.
      Ruby pushed Ben on the swing until *he felt sick. :: Ben | Ruby/f | the swing/t :: “He” is one man or boy: Ben.
      Grandpa kissed my grandma, and *she turned red. :: my grandma | Grandpa/b | the kiss/t :: “She” is one woman or girl: my grandma.
      The baby threw the peas, and the cat ate *them. :: the peas | the baby/1 | the cat/1 :: “Them” means more than one. The cat ate the peas.
      Emma and Grace dug a hole and *they found a bone. :: Emma and Grace | the hole/1 | the bone/1 :: “They” means more than one: the two girls.
      The flies went near the web and got stuck in *it. :: the web | the flies/m | the webs/m :: “It” is just one thing: the web.
      Jack told Mum a joke, but *she did not laugh. :: Mum | Jack/b | the joke/t :: “She” is one woman or girl: Mum.
      The pirates opened the chest and lots of bats flew out of *it. :: the chest | the pirates/m | the bats/m :: “It” is just one thing: the chest.
      The dogs saw the postman and *they wagged their tails. :: the dogs | the postman/1 | the gate/1 :: “They” means more than one: the dogs.
      Max held the balloon until *it popped. :: the balloon | Max/p | the balloons/m :: “It” is just one thing: the balloon.
      My uncle met the princess and *she gave him a goat. :: the princess | my uncle/b | the uncles/m :: “She” is one woman or girl: the princess.
      The boys heard the bell, so *they ran inside. :: the boys | the bell/1 | the school/1 :: “They” means more than one: the boys.
      The children waved the flag and *it caught fire. :: the flag | the children/m | the flags/m :: “It” is just one thing. The flag caught fire.
      Tom and I hid, but the geese found *us. :: Tom and I | the geese/s | the goose/s :: “Us” means me and somebody else: Tom and I.
      Grandpa planted the beans, and *they grew taller than the shed. :: the beans | Grandpa/1 | the shed/1 :: “They” means more than one: the beans.
      Mum gave Emma’s dad a sticker, and *he put it on his nose. :: Emma’s dad | Emma/f | the sticker/t :: “He” is one man or boy, and he has the sticker: Emma’s dad.
      Mum put the pancakes on a plate and *they slid onto the floor. :: the pancakes | Mum/1 | the plate/1 :: “They” means more than one: the pancakes.
      The witches lost their cat, so they put up a photo of *it. :: the cat | the witches/m | the cats/m :: “It” is just one: the cat.
      The farmer washed the pigs, and *they squealed. :: the pigs | the farmer/1 | the bucket/1 :: “They” means more than one: the pigs.
      Ben asked his sister if *she could lend him a sock. :: his sister | Ben/b | the sock/t :: “She” is one woman or girl: his sister.
      The kids fed the horse, and *it licked their hands. :: the horse | the kids/m | the hands/m :: “It” is just one. The horse licked their hands.
      Mum and Dad danced in the street, and the dog watched *them. :: Mum and Dad | the dog/1 | the street/1 :: “Them” means more than one: Mum and Dad.
      The giants picked up the bus and looked inside *it. :: the bus | the giants/m | the buses/m :: “It” is just one thing: the bus.`), lines(`
      The goats ate the map before we could read *it. :: the map | the goats/m | you and I/m :: “It” is just one thing: the map.
      Emma put the frogs in the bath because *they kept jumping on her bed. :: the frogs | Emma/1 | the bath/1 | the bed/1 :: “They” means more than one: the frogs.
      The boat hit the rocks, and *it began to sink. :: the boat | the rocks/m | the waves/m :: “It” is just one thing: the boat.
      Dad took the cups off the shelf and filled *them with juice. :: the cups | Dad/1 | the shelf/1 | the juice/1 :: “Them” means more than one: the cups.
      Ruby poured water on the plants because *they were dry. :: the plants | Ruby/1 | the water/1 :: “They” means more than one: the plants.
      The monkey threw coconuts at the girl, so *she put on a helmet. :: the girl | the coconuts/m | the helmet/t :: “She” is one woman or girl: the girl.
      The trucks could not go under the bridge because *it was too low. :: the bridge | the trucks/m | the bridges/m :: “It” is just one thing: the bridge.
      The bus could not go under the trees because *they were too low. :: the trees | the bus/1 | the road/1 :: “They” means more than one: the trees.
      The cups did not fit in the bag because *it was too small. :: the bag | the cups/m | the bags/m :: “It” is just one thing: the bag.
      The hats did not fit in the box because *they were too big. :: the hats | the box/1 | the lid/1 :: “They” means more than one: the hats.
      Mum gave the ducks a pie because *they were hungry. :: the ducks | Mum/1 | the pie/1 :: “They” means more than one: the ducks.
      Dad gave the duck his chips because *they were cold and soggy. :: the chips | Dad/1 | the duck/1 :: “They” means more than one: the chips.
      The cats chased the mouse until *it ran into a tiny hole. :: the mouse | the cats/m | the mice/m :: “It” is just one: the mouse.
      The horses pulled the cart up the hill until *they needed a rest. :: the horses | the cart/1 | the hill/1 :: “They” means more than one: the horses.
      Grandma stopped Grandpa because *he had a goat on the roof of the car. :: Grandpa | Grandma/f | the car/t | the roof/t :: “He” is one man or boy: Grandpa.
      Grandma took the pies out of the box and washed *it. :: the box | the pies/m | Grandma/p :: “It” is just one thing: the box.
      The clown hit the drum with two spoons, and *they bent in half. :: the spoons | the drum/1 | the clown/1 :: “They” means more than one: the two spoons.
      Jack hit the drums with a stick until *it broke. :: the stick | the drums/m | Jack/p | the sticks/m :: “It” is just one thing: the stick.
      Tom’s parrot woke our neighbours, so *they rang him at five in the morning. :: our neighbours | the parrot/1 | Tom/1 :: “They” means more than one: our neighbours.
      The girls followed the ant because *it was carrying a whole biscuit. :: the ant | the girls/m | the ants/m :: “It” is just one: the ant.
      Grace followed the ants because *she wanted to see the nest. :: Grace | the ants/m | the nest/t :: “She” is one woman or girl: Grace.
      Max tied the balloons to the snail, and *they lifted it off the ground. :: the balloons | the snail/1 | Max/1 :: “They” means more than one: the balloons.
      The dragons breathed on the ice block and *it turned into water. :: the ice block | the dragons/m | the ice blocks/m :: “It” is just one thing: the ice block.
      Mum pulled two splinters out of my toe and dropped *them in the bin. :: the splinters | my toe/1 | the bin/1 | Mum/1 :: “Them” means more than one: the two splinters.
      Emma wiped the mud off her boots and put *them on. :: the boots | the mud/1 | Emma/1 :: “Them” means more than one: the boots.
      Jack put the letters in a bottle and threw *it into the sea. :: the bottle | the letters/m | the bottles/m | Jack/p :: “It” is just one thing: the bottle.
      The wolves blew at the house, but *it did not fall down. :: the house | the wolves/m | the houses/m :: “It” is just one thing: the house.
      The baker put the buns in the oven and waited for *them to turn brown. :: the buns | the oven/1 | the baker/1 :: “Them” means more than one: the buns.
      The branches fell on the car, and *it will never drive again. :: the car | the branches/m | the cars/m :: “It” is just one thing: the car.
      The tiles fell off the roof, so Dad fixed *them. :: the tiles | the roof/1 | Dad/1 :: “Them” means more than one: the tiles.
      The bees chased the bear because *it took the honey. :: the bear | the bees/m | the bears/m :: “It” is just one: the bear.
      The bees chased the bear because *they wanted their honey back. :: the bees | the bear/1 | the honey/1 :: “They” means more than one: the bees.
      The lions looked at the king and licked *their lips. :: the lions’ | the king’s/1 | the lion’s/1 :: “Their” means that it belongs to more than one: the lions.
      Grace took the battery out of the robots because *they would not stop singing. :: the robots | Grace/1 | the battery/1 :: “They” means more than one: the robots.
      The kids threw a ball at the mirror. “*I did not do it!” said the cat. :: the cat | the kids/m | the mirror=The mirror did not say it. “I” is the one who is talking. :: “I” is the one who is talking. “Said the cat” tells us who that is.
      Ruby read the books to the baby until *he was asleep. :: the baby | Ruby/f | the books/m :: “He” is one man or boy. Ruby is a girl, so it is the baby.
      The dogs barked at the possum until *it climbed back up the tree. :: the possum | the dogs/m | the possums/m :: “It” is just one: the possum.
      The farmer put a hat on the scarecrows because *they looked cold. :: the scarecrows | the farmer/1 | the hat/1 :: “They” means more than one: the scarecrows.
      The rivers flooded the road, so the police closed *it. :: the road | the rivers/m | the roads/m :: “It” is just one thing: the road.
      “Can *you hear a tuba?” Dad asked Emma. :: Emma | Dad=Dad is talking. He says “I” for himself and “you” for Emma. | the tuba=Dad is not talking to the tuba. “You” is the person he asks: Emma. :: “You” is the one that somebody talks to. Dad asked Emma.
      Tom’s boots are red, but *mine have wings. :: my boots | Tom’s boots=“Mine” means that it belongs to me, not to Tom. | my wings=We are talking about boots. The boots have wings. :: “Mine” means that it belongs to me. We are talking about boots.`), lines(`
      Emma could not lift the trunk with the books in it, so she took *them out one at a time. :: the books | the trunk/1 | Emma/1 :: “Them” means more than one: the books.
      The monkeys stole the guide’s hat, and it took us an hour to get *it back. :: the hat | the monkeys/m | the hour=We did not want an hour back. “It” is the thing that was stolen. | the guide/p :: “It” is just one thing, and it was stolen: the hat.
      Ben borrowed his sister’s skates because *his were at the bottom of the lake. :: Ben’s skates | his sister’s skates=A sister is a girl, so her skates would be “hers”. | the lake’s skates=A lake is a thing. We say “its” for a thing, not “his”. :: “His” means that they belong to a man or a boy: Ben.
      The mice were small, and the cat was big, but *they did the chasing. :: the mice | the cat/1 | the mouse/1 :: “They” means more than one: the mice.
      Baby Emma sat on her grandfather’s lap and pulled *his beard. :: her grandfather’s | Emma’s/f | the lap’s/t :: “His” means that it belongs to a man or a boy: her grandfather.
      All the visitors thought that the statue was made of stone until *it sneezed. :: the statue | the visitors/m | the statues/m :: “It” is just one thing: the statue.
      The wind blew the tents into a tree, and it took us all day to get *them down. :: the tents | the wind/1 | the tree/1 | the day/1 :: “Them” means more than one: the tents.
      The explorer gave the villagers some chocolate, but *they used it as paint. :: the villagers | the explorer/1 | the chocolate/1 :: “They” means more than one: the villagers.
      Ruby’s uncle drove her to the station, but *he forgot the suitcase. :: Ruby’s uncle | Ruby/f | the suitcase/t | the station/t :: “He” is one man or boy: her uncle.
      The sign on the gates said “No dogs”, but the dogs could not read *it. :: the sign | the gates/m | the dogs/m :: “It” is just one thing: the sign.
      The boys from the island beat our team, even though *they had only six players and we had nine. :: the boys from the island | our team=“We had nine” is about our team. “They” is the other side. | the island/1 :: “We” is our team. So “they” is the other team.
      Tom painted two horses, but his sister said that *they looked more like tables. :: the horses | Tom/1 | his sister/1 | the table/1 :: “They” means more than one: the two horses.
      The chickens ran under the wagons when the hawk flew over, and *it stayed until dark. :: the hawk | the chickens/m | the wagons/m :: “It” is just one: the hawk.
      Mum bought six eggs and a lettuce, and by the time she got home, four of *them were broken. :: the eggs | the lettuce/1 | Mum/1 :: “Four of them” means that there were more than four: the six eggs.
      The robots that Max built can cook, but *he has to tell them when to stop. :: Max | the robots/m | the cook=The robots do the cooking. There is no other person here. :: “He” is one man or boy: Max.
      When the giant’s mother visited him, *she had to bend down to fit through the door. :: the giant’s mother | the giant/b | the door/t :: “She” is one woman or girl. In “visited him”, the giant is “him”.
      Grace lent her umbrella to the old man because *his was on the train. :: the old man’s umbrella | Grace’s umbrella/f | the train’s umbrella/t :: “His” means that it belongs to a man or a boy: the old man.
      My brother rowed to the lighthouse with his dogs, and *they barked all the way. :: the dogs | my brother/1 | the lighthouse/1 :: “They” means more than one: the dogs.
      My brother rowed to the lighthouse with his dogs, and *he was sore the next day. :: my brother | the dogs/m | the lighthouse/t :: “He” is one man or boy: my brother.
      The snakes slid out of the basket and into the piano, and nobody has seen *them since. :: the snakes | the piano/1 | the basket/1 :: “Them” means more than one: the snakes.
      The scientists put the slime in a jar with two lids, but by morning *it had eaten both lids. :: the slime | the scientists/m | the lids/m :: “It” is just one, and it ate the lids: the slime.
      My sisters wanted the window seat, and so did I, but Dad gave *it to the cello. :: the window seat | my sisters/m | the seats/m :: “It” is just one thing: the window seat.
      The vans were behind a tractor for an hour, so *their cakes were warm and flat. :: the vans’ | the tractor’s/1 | the hour’s/1 :: “Their” means that they belong to more than one: the vans.
      Ruby shook the tree until the apples fell, and then *she ate until her tummy hurt. :: Ruby | the apples/m | the tree/t :: “She” is one woman or girl: Ruby.
      The queen sent the knights to find the dragon, but it found *them first. :: the knights | the queen/1 | the dragon/1 :: “Them” means more than one: the knights.
      The cooks looked everywhere for the goose, but *it found them first. :: the goose | the cooks/m | the geese/m :: “It” is just one, and “them” is the cooks. So “it” is the goose.
      Emma’s kite got tangled with Jack’s, and *hers was the one that ripped. :: Emma’s kite | Jack’s kite/b | Emma’s shirt=We are talking about kites. There is no shirt in the sentence. :: “Hers” means that it belongs to a woman or a girl: Emma’s kite.
      Our neighbours have two cars and a horse, and *it is always the first one out of the gate. :: the horse | the neighbours/m | the two cars/m :: “It” is just one. There is one horse, but there are two cars.
      The pirates tied the parrot’s beak shut because *it kept telling everyone about the gold coins. :: the parrot | the pirates/m | the gold coins/m :: “It” is just one: the parrot.
      The ladders were leaning on the shed, and when *they were knocked over, Dad was stuck. :: the ladders | the shed/1 | Dad/1 :: “They” means more than one: the ladders.
      The clown threw two pies at the judge, but *they hit the mayor. :: the pies | the judge/1 | the clown/1 | the mayor/1 :: “They” means more than one: the two pies.
      The goalie rolled the ball to the captain, *who fell over it. :: the captain | the goalie=“Who” goes with the words just before it: the captain. | the ball/t :: “Who” is a person, and it goes with the words just before it: the captain.
      The sailors painted the ship, and when the captain came back, he did not know *it. :: the ship | the sailors/m | the captain/p :: “It” is just one thing: the ship.
      Dad promised the twins that if *they cleaned the car, he would take them to the beach. :: the twins | Dad/1 | the car/1 | the beach/1 :: “They” means more than one: the twins.
      The old clock in the tower stopped last week, and the mayor says that *this is why he was late. :: the clock stopped | the tower fell=The sentence does not say that the tower fell. Only the clock stopped. | the week was long=The sentence does not say how long the week felt. It says that the clock stopped. :: “This” means the thing that we just read about: the clock stopped.
      Ruby practised every day for a month. *That is how she learnt to juggle five eggs. :: she practised every day | she ate five eggs=She juggled the eggs. She did not eat them. | she waited a month=She did not just wait. She practised all month. :: “That” means the thing that we just read about: her practice.
      The guide told us to walk slowly and be quiet. We did *neither, and now I have no trousers. :: walk slowly or be quiet | find the guide=The guide was with us. We did not have to find a guide. | lose our trousers=We did lose some trousers. “Neither” is about the two things that the guide said. :: “Neither” means not one and not the other of the two things that the guide said.
      Some frogs live in trees, and *others never leave the pond. :: other frogs | other trees=The frogs live in the trees. “Some frogs” and “others” are both about frogs. | other ponds=A pond cannot leave the pond. “Others” is about frogs, just like “some frogs”. :: “Some frogs” and “others” are both about frogs.
      My boots are blue, but I like the red *ones with wings. :: boots | wings=The red ones have wings, so they cannot be wings. | colours=“Red” only tells us the colour. The red things with wings are boots. :: “Ones” saves us from saying “boots” again.
      We camped beside a lake last summer. *There we met a swan who liked jam. :: beside the lake | at home=They were camping, so they were not at home. | in the jam=The swan liked the jam. We did not meet in it. | last summer=“Last summer” tells us when. “There” tells us where. :: “There” means the place that we just read about: beside the lake.
      Grandpa was born in 1950. *Then nobody had a phone in a pocket. :: in 1950 | in a pocket=“In a pocket” tells us where. “Then” tells us when. | today=Today many people have a phone in a pocket. “Then” goes back to 1950. :: “Then” means the time that we just read about: 1950.`)],
  fix: [lines(`
      Last night a possum came into our tent. It {s:knocked|nocked|knoked|knockt} over the milk and ate all the bread. Dad {v:woke|wakes|wake|waked} up and shone his torch at it. The possum just {v:looked|looks|look|lookt} at him and burped. In the morning we had nothing left for {p:breakfast.|breakfast|breakfast,|breakfast?} We had cold beans instead. :: “Knocked” starts with a silent k. | The story is about last night, so we use “woke”. | The possum did it last night too, so we use “looked”. | The sentence ends here, so it needs a full stop.
      My friend {c:Emma|emma|EMMA|Emma’s} has a very big dog called Button. He is so big that he {v:thinks|think|thinkes|thinked} the couch is his bed. On Sunday he sat on the {s:birthday|birfday|berthday|birthdey} cake. Do you know what he did {p:next?|next.|next,|next} He licked the cream off his tail and went back to sleep on the couch. :: “Emma” is a name, so it starts with a capital letter. | “He” is just one, so we use “thinks”. | In “birthday”, the er sound is written ir and there is a th in the middle. | It is asking, so it needs a question mark.
      We went to the beach on {c:Saturday.|saturday.|SATURDAY.|Saturday’s.} The sand was hot and the water {v:was|were|are|is} cold. I built a castle with a deep moat. Then a little crab moved in. He {v:walked|walks|walk|walkt} up and down like a king. When the waves came, he ran away. I hope he found a {s:better|beter|bettor|bettar} house that day. :: “Saturday” is the name of a day, so it starts with a capital letter. | The water is just one thing, and the story is in the past, so we use “was”. | The story is in the past, so we use “walked”. | “Better” has a double t, and it ends in er.
      Grandpa has a robot that {v:makes|make|maks|maked} pancakes. It is not a very good {p:robot.|robot|robot?|robot,} One pancake is always stuck on the ceiling. Yesterday the robot put {s:sugar|suger|shugar|sugger} in the salt and salt in the tea. My little brother {c:Tom|tom|TOM|Tom’s} still ate nine of them. He said that they tasted like the sea. :: The robot is just one, so we use “makes”. | The sentence ends here, so it needs a full stop. | “Sugar” has no h, and it ends in ar. | “Tom” is a name, so it starts with a capital letter.
      There is a snail in our {p:letterbox.|letterbox|letterbox,|letterbox?} He eats the letters before we can read them. Mum was cross because he ate a {s:card|kard|carde|cart} from my aunt. Now {v:we|us|our|me} leave him a lettuce leaf every morning. He still likes the letters {s:more.|mor.|moor.|moar.} I think that he is learning to read. :: The sentence ends here, so it needs a full stop. | In “card”, the k sound is written c. | “We” leave him a leaf. “Us” does not come before the verb. | “More” ends with ore.
      Our class has a pet {p:lizard.|lizard|lizard,|lizard?} Her name is {c:Biscuit.|biscuit.|Biscuit’s.|biscuit’s.} She {v:likes|like|lykes|liking} warm rocks and small green leaves. Last week she got out and hid in the piano. We {v:looked|look|looks|lookt} for her all day. Then the teacher played a song, and a very cross face popped out of the top. :: The sentence ends here, so it needs a full stop. | “Biscuit” is her name here, so it starts with a capital letter. | “She” is just one person or animal, so we use “likes”. | It was last week, so we use “looked”.
      Do you want to know how I lost my {p:tooth?|tooth.|tooth,|tooth} I bit into a toffee apple and it stuck. Dad pulled the apple and I pulled the other way. There was a loud pop. The tooth {v:flew|flied|fly|flies} over the fence and landed in the {s:neighbour’s|nayber’s|naighbour’s|neibour’s} soup. She {v:gave|give|gived|gives} it back in a paper bag. :: It is asking, so it needs a question mark. | It was in the past. We say “flew”, not “flied”. | In “neighbour”, the long a sound is written eigh. | It was in the past, so we use “gave”.
      The clown has a very small {p:car.|car|car,|car?} It is so small that his knees touch his ears. Last Friday he {v:drove|drived|drive|drives} it into a puddle and it sank. A duck sat on the {s:roof|rufe|roofe|ruff} and would not get off. The clown and the duck are now good friends, and they {v:swim|swims|swimms|swam} together every day. :: The sentence ends here, so it needs a full stop. | It was last Friday. We say “drove”, not “drived”. | In “roof”, the long oo sound is written oo. | “They” means more than one, and it happens every day, so we use “swim”.
      On {c:Monday|monday|MONDAY|Monday’s} it rained so hard that the ducks came inside. They sat in a row on the stairs and shook their {s:wings.|wingz.|wing’s.|winges.} Dad {v:gave|gived|give|gives} them a towel each. When the sun came out, they walked back to the {p:pond.|pond|pond,|pond?} One of them was wearing my hat. :: “Monday” is the name of a day, so it starts with a capital letter. | “Wings” means more than one wing, so we just add s. It needs no apostrophe. | It was in the past. We say “gave”, not “gived”. | The sentence ends here, so it needs a full stop.
      I have a cat {s:called|cauled|corled|calld} Pickles. She {v:is|are|am|were} grey with one white foot. She can open the fridge with her nose. Last night she took out a whole {p:chicken.|chicken|chicken,|chicken?} We found her under the table with a very fat tummy. She did not {v:look|looked|looks|lookt} sorry at all. :: “Called” has a double l, and it ends with ed. | “She” is just one person or animal, so we use “is”. | The sentence ends here, so it needs a full stop. | After “did not”, we say “look”, not “looked”.
      My uncle {c:Max|max|MAX|Max’s} keeps bees. He wears a white suit and a hat with a net. One day a bee got inside the hat. He {v:ran|runned|run|runs} around the garden and jumped into the {p:pool.|pool|pool,|pool?} The bee was fine. My uncle had to dry his {s:boots|bootes|butes|boats} in the sun for three days. :: “Max” is a name, so it starts with a capital letter. | It was one day in the past. We say “ran”, not “runned”. | The sentence ends here, so it needs a full stop. | “Boots” is just “boot” with an s. There is no e.
      Why does our bus smell like {p:cheese?|cheese.|cheese,|cheese} Nobody knows. The driver looked under every seat. She found six socks, an old {s:apple|appel|aple|appul} and a sleeping frog. She {v:took|taked|take|takes} them all away, but the smell stayed. Then {c:Jack|jack|JACK|Jack’s} opened his bag. His sandwich had been in there since the first day of term. :: It is asking, so it needs a question mark. | “Apple” has a double p, and it ends with le. | It was in the past. We say “took”, not “taked”. | “Jack” is a name, so it starts with a capital letter.`), lines(`
      When we got to the farm, a goose was standing on the {s:tractor.|tracter.|tracktor.|tractar.} It hissed at us and would not move. “She thinks that she is the driver,” said the farmer. He {v:gave|gived|give|given} her some corn, but she only {v:wanted|wants|want|wantid} the keys. In the end we all walked to the {c:Murray River|Murray river|murray River|murray river} instead. :: “Tractor” ends with or. | It was in the past. We say “gave”, not “gived”. | The story is in the past, so we use “wanted”. | It is the name of one special river, so both words need a capital letter.
      Ruby wanted to teach her goldfish a {p:trick.|trick|trick,|trick?} She held a tiny hoop in the water every day for a month. The fish {v:swam|swimmed|swum|swims} around it, under it and over it. Then one morning she {v:forgot|forgets|forget|forgotted} to bring the hoop. The fish jumped right out of the bowl and {s:through|threw|thru|thrugh} the handle of her cup. :: The sentence ends here, so it needs a full stop. | It was in the past. We say “swam”, not “swimmed”. | “One morning” is in the past, so we use “forgot”. | “Through” means in at one side and out at the other. “Threw” is from “throw”.
      Our school play was about a dragon who {v:was|were|are|be} afraid of fire. Ben was the front legs and I was the back legs. We {s:practised|practist|practisd|praktised} for weeks. On the big night {p:Ben|Ben,|Ben.|Ben?} turned left and I turned right. There was a long, slow ripping sound. Everyone clapped, because they {v:thought|thinked|think|thinks} it was part of the show. :: The dragon is just one, so we use “was”. | “Practised” already happened, so it ends with ed, even if you hear a t. | The sentence goes straight on, so there is no mark after “Ben”. | It was in the past. We say “thought”, not “thinked”.
      Have you ever tried to wash a {p:camel?|camel.|camel,|camel} My aunt works at a zoo, and last {c:July|july|JULY|July’s} she let me help. You need a ladder, two brushes and a very long hose. The camel {v:stood|standed|stand|stands} still until I washed behind its ears. Then it sneezed. I have never been so wet, or so green, in my {s:whole|hole|hoal|whoal} life. :: It is asking, so it needs a question mark. | “July” is the name of a month, so it starts with a capital letter. | It was in the past. We say “stood”, not “standed”. | “My whole life” means all of it. A hole is an empty place.
      Grandma {v:has|have|hav|haves} a motorbike with flames painted on the side. She rides it to the shops on {c:Thursdays.|thursdays.|THURSDAYS.|Thursdays’s.} Last week a police officer stopped her and asked to see inside her bag. There was a loaf of bread, a hammer and a sleeping {s:kitten.|kiten.|kittin.|kiton.} “Is that your {p:kitten?”|kitten.”|kitten,”|kitten”} he asked. “No,” said Grandma. “That is my mechanic.” :: Grandma is just one, so we use “has”. | “Thursday” is the name of a day, so it starts with a capital letter. | “Kitten” has a double t, and it ends with en. | He is asking, so it needs a question mark.
      The biggest pumpkin at the show was as {s:heavy|hevy|heavey|hevvy} as a horse. It took six people to lift {p:it.|it|it,|it?} The judge walked around it twice and knocked on the side. Then somebody inside {v:knocked|knocks|knock|knockt} back. My cousin {c:Sam|sam|SAM|Sam’s} climbed out with a spoon in his hand. He had been eating his way through it since breakfast. :: In “heavy”, the short e sound is written ea. | The sentence ends here, so it needs a full stop. | The story is in the past, so we use “knocked”. | “Sam” is a name, so it starts with a capital letter.
      On our first day in {c:Darwin|darwin|DARWIN|Darwin’s} it was so hot that my crayons melted. We {v:bought|buyed|buy|brought} some ice blocks and ran to the shade. They melted too, so we drank them. That night there was a {s:terrible|terrable|terribel|terible} storm. The rain sounded like a thousand {p:drums.|drums|drums,|drums?} In the morning there was a frog in every shoe. :: “Darwin” is the name of a place, so it starts with a capital letter. | “Bought” is from “buy”. “Brought” is from “bring”. | “Terrible” has a double r, and it ends with ible. | The sentence ends here, so it needs a full stop.
      The lost dog sat outside the bakery all {p:morning.|morning|morning,|morning?} He looked at the pies and the pies looked at him. The baker gave him a crust and he {v:shook|shaked|shake|shakes} her hand. By lunchtime {v:he|him|his|her} had a bowl, a blanket and a job. Now he carries the {s:bread|bred|braed|brede} to our street, and he only eats a little bit. :: The sentence ends here, so it needs a full stop. | It was in the past. We say “shook”, not “shaked”. | “He” comes before the verb “had”. “Him” does not. | In “bread”, the short e sound is written ea.
      My brother says that he {v:saw|seen|seed|see} a monster in the shed. Dad took a torch to look. The door creaked and two round eyes {s:stared|staired|starred|steared} at him. Dad ran back to the house and locked the door. “It is only an {p:owl,”|owl”|owl?”|owl.”} said {c:Grace.|grace.|GRACE.|Grace’s.} She walked in with it on her arm. It had Dad’s glove in its beak. :: We say “he saw”. “Seen” needs a helper: “he has seen”. | “Stared” means looked for a long time. Stairs are steps. | The sentence goes on after the speech marks, so it needs a comma. | “Grace” is a name, so it starts with a capital letter.
      Every {c:December|december|DECEMBER|December’s} our street has a race for homemade cars. Last year ours {v:was|were|are|is} a bathtub on wheels. We went so fast down the hill that Emma lost her hat, her glasses and her {s:sandwich.|sandwhich.|sandwitch.|samwich.} There were twenty teams. We did not win, but we were the {v:cleanest|cleaner|most cleanest|clean} of them all. The tub still had water in it. :: “December” is the name of a month, so it starts with a capital letter. | “Ours” is one car, and it was last year, so we use “was”. | “Sandwich” ends with ch. There is no t, and only one h. | There were twenty teams, so we use “cleanest”. It does not need “most”.
      The wizard lost his glasses, so he {v:read|readed|reads|red} the wrong spell. There was a puff of pink smoke. When it cleared, his cat was as big as a bus and it was very {s:hungry.|hungrey.|hungery.|hungary.} “Nice {p:kitty,”|kitty”|kitty?”|kitty.”} said the wizard. The cat licked its lips. He {v:ran|runned|run|runs} all the way to the next village in his slippers. :: It was in the past, and it is still written “read”, not “readed”. | “Hungry” has no e in it. | The sentence goes on after the speech marks, so it needs a comma. | It was in the past. We say “ran”, not “runned”.
      Tom found a bottle on the beach with a note {p:inside.|inside|inside,|inside?} The note said, “Help! I am stuck on an {s:island|iland|iseland|islend} with my brother, and he will not stop singing.” Tom {v:wrote|writed|write|written} back and put some ear plugs in the bottle. Three weeks later another note came. “Thank you,” it said. “Now {v:he|him|his|her} cannot hear me singing either.” :: The sentence ends here, so it needs a full stop. | “Island” has a silent s. | It was in the past. We say “wrote”, not “writed”. | “He” comes before the verb “cannot hear”. “Him” does not.`), lines(`
      Nobody in the village had ever seen snow, so when the first flakes fell, the {s:whole|hole|hoal|wole} school ran outside. The teacher, who {v:was|were|are|be} from {c:New Zealand,|new Zealand,|New zealand,|new zealand,} showed them how to roll a ball. By noon there were forty snowmen in the street. By three o’clock there {v:were|was|is|are} only forty hats in forty puddles. :: “The whole school” means all of it. A hole is an empty place. | “Teacher” is just one, so we use “was”. | It is the name of one country, so both words need a capital letter. | There were forty hats, and it was in the past, so we use “were”.
      The museum was closed, but one of the guards {v:was|were|are|is} still inside. He had just sat down with his soup when the oldest skeleton lifted {s:its|it’s|its’|is} head. “Excuse me,” said the dinosaur. “Could you please pass the {p:salt?”|salt.”|salt,”|salt”} The guard {v:gave|given|give|gives} it to him without a word, and they ate together until the sun came up. :: “One of the guards” is just one, and the story is in the past, so we use “was”. | “Its” shows who owns the head. “It’s” is short for “it is”. | The dinosaur is asking, so it needs a question mark. | The story is in the past, so we use “gave”.
      Although the tide was coming {p:in,|in|in.|in?} Jack would not leave his castle. He had worked on it since breakfast, and it had eleven towers and a drawbridge. The water filled the moat, and then it {v:reached|reaches|reach|reacht} the gate. “Only one queen lives here, and the {s:queen’s|queens|queens’|qween’s} slippers will get wet!” he shouted. A big wave {v:answered|answers|answer|anserd} him, and then there was only flat, shiny sand. :: The first part ends here, so it needs a comma. | “Filled” is in the past, so we use “reached”. | The slippers belong to one queen, so we write ’s. | The story is in the past, so we use “answered”.
      My grandfather {v:learnt|learns|learn|lernt} to swim in a river that was full of eels. He says that {v:they|them|their|it} tickled his feet, so he kicked harder than anybody else. In {c:March|march|MARCH|March’s} he won a medal, and he still wears it to the pool. If you ask for his {s:secret,|seecret,|secrit,|sekret,} he says, “Buy an eel.” :: It was long ago, so we use “learnt”. | “They” comes before the verb “tickled”. “Them” does not. | “March” is the name of a month here, so it starts with a capital letter. | In “secret”, the long e sound is written with just one e: se-cret.
      The new lift has a mind of its own. If you press {p:four,|four|four.|four?} it takes you to nine. It plays songs, too. On Tuesday the mayor shouted at the buttons, and the doors {v:shut|shutted|shuts|shuted} behind her. The lift went up, and it went down, and it went up again for two {s:hours.|owers.|houres.|howers.} Now she always {v:says|said|say|sayed} please. :: The first part ends here, so it needs a comma. | It was on Tuesday, and the word “shut” does not change. | “Hours” starts with a silent h. | “Now” and “always” tell us that it still happens, so we use “says”.
      Two of my cousins {v:live|lives|livs|living} in a lighthouse. There are two hundred and six steps, so nobody ever forgets {s:their|there|they’re|thier} hat twice. At night the walls hum when the wind blows. I stayed there last {c:August,|august,|AUGUST,|August’s,} and I did not {v:want|wanted|wants|wantid} to come home. My legs did, though. :: “Two of my cousins” means more than one, and the story is about now, so we use “live”. | The hat belongs to them, so we use “their”. | “August” is the name of a month, so it starts with a capital letter. | After “did not”, we say “want”, not “wanted”.
      When the bridge broke, the town had to find a new way to cross the {p:river.|river|river,|river?} The baker made a raft out of stale loaves. The twins {v:tied|tyed|ties|tie} forty balloons to a chair. The best idea came from {c:Doctor Ruby,|doctor Ruby,|Doctor ruby,|doctor ruby,} who asked the elephants to stand in a line. Everyone walked {s:across|accross|acros|a cross} on their backs, and nobody got wet. :: The sentence ends here, so it needs a full stop. | It was in the past: “tie” turns into “tied”. | “Doctor” is a part of her name here, so both words need a capital letter. | “Across” has one c and a double s.
      The pirates had a map, a spade and a very small boat. What they did not {v:have|had|has|haved} was a cook. For nine days they ate {s:biscuits|biscits|biskuits|bisquits} that were harder than wood. On the tenth day the captain threw one at a shark, and the shark swam away {p:crying.|crying|crying,|crying?} After that they {v:were|was|is|are} kept beside the cannon. :: After “did not”, we say “have”, not “had”. | “Biscuit” has a silent u after the c. | The sentence ends here, so it needs a full stop. | “They” means more than one, and it was in the past, so we use “were”.
      Our team had not won a game since {c:Easter,|easter,|EASTER,|Easter’s,} so nobody expected much on Saturday. Then a magpie flew down and {v:stole|stealed|steals|steal} the ball. It dropped it over the line, and the umpire, who had never seen that {p:before,|before|before?|before!} put up both hands. We won, and the magpie got a medal and {s:half|haf|harf|halve} of my orange. :: “Easter” is the name of a special time, so it starts with a capital letter. | It was in the past. We say “stole”, not “stealed”. | “Who had never seen that before” sits between two commas. | “Half” has a silent l. To halve is to cut in two.
      Last {c:Wednesday|wednesday|Wensday|WEDNESDAY} the bakery ran out of flour. The baker {v:thought|thinked|thinks|think} for a while and then used custard powder instead. The bread was bright {s:yellow,|yelow,|yello,|yeloe,} and it wobbled. “What is wrong with this {p:loaf?”|loaf.”|loaf,”|loaf”} asked the mayor. By Friday there was a line all the way to the station, and people were asking for wobbly bread. :: “Wednesday” is the name of a day, so it starts with a capital letter. | It was last week. We say “thought”, not “thinked”. | “Yellow” has a double l, and it ends with ow. | The mayor is asking, so it needs a question mark.
      Each of the three sisters {v:has|have|hav|haves} a different way of catching the bus. Ruby runs. Emma waves her arms and yells. {c:Grace,|grace,|GRACE,|Grace’s,} who is only five, sits down in the middle of the footpath and waits. The driver always stops for {v:her.|she.|hers.|herself.} He says that it is the most {s:sensible|sensable|sencible|sensibel} thing he sees all day. :: “Each” means one at a time, so we use “has”. | “Grace” is a name, so it starts with a capital letter. | The word comes after “for”, so we use “her”. | “Sensible” ends with ible.
      The storm had passed, but the lights were still {p:off.|off|off,|off?} We lit a candle and Dad told us about a ghost who could not find his way. Just then something {v:knocked|knocks|knock|knockt} three times on the window. Nobody {s:breathed.|breethed.|breathd.|brethed.} Mum pulled back the curtain, and there stood {c:Uncle Ben|uncle Ben|Uncle ben|uncle ben} with a pizza in each hand and a branch in his hair. :: The sentence ends here, so it needs a full stop. | The story is in the past, so we use “knocked”. | In “breathed”, the long e sound is written ea, and it ends with ed. | “Uncle Ben” is his name here, so both words need a capital letter.`)],
  };
})();

if (typeof module !== 'undefined') module.exports = LANGUAGE_DATA_4;
