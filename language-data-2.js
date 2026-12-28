// Every sentence for language-2.js, written for this site. Only the right answer may fit: read a new sentence with each wrong choice before adding it.
//   [right|wrong|wrong]   the choices for the gap, the right one first
//   ::                    after it: what the explanation needs (see language-2.js)
//   |                     where a sentence comes apart: between the things in a list, two sentences, or the words that somebody says and the rest
const LANGUAGE_DATA_2 = (() => {
  const lines = text => text.trim().split('\n').map(l => l.trim());
  return {
    // Level 2, short forms. :: the long form, and the letters that are left out
    short: lines(`
      The back door [isn’t] locked tonight. :: is not | o
      The two magpies [aren’t] scared of us. :: are not | o
      My little brother [doesn’t] like mushrooms. :: does not | o
      The old clock [didn’t] ring this morning. :: did not | o
      Grandpa [hasn’t] found his glasses yet. :: has not | o
      The seeds [haven’t] come up yet. :: have not | o
      Ruby [wasn’t] at the pool on Monday. :: was not | o
      The shops [weren’t] open after dinner. :: were not | o
      Kangaroos [don’t] walk backwards very well. :: do not | o
      I think [it’s] going to rain soon. :: it is | i
      Emma says [she’s] the captain today. :: she is | i
      Ben says [he’s] too full for cake. :: he is | i
      Look, [that’s] my kite up there! :: that is | i
      We hope [you’re] coming to the picnic. :: you are | a
      Tom and Max think [they’re] lost. :: they are | a
      Tomorrow [we’re] going to the snow. :: we are | a
      Next week [I’ll] bring my guitar. :: I will | wi
      Tonight [we’ll] sleep in the tent. :: we will | wi
      Maybe [they’ll] let us feed the goats. :: they will | wi`),
    // Level 2, one owner. :: who, what
    owner: lines(`
      I found [Tom’s] boots behind the shed. :: Tom, boots
      The [dog’s] tail knocked over my drink. :: one dog, tail
      We painted [Grandma’s] gate bright blue. :: Grandma, gate
      The [king’s] crown was made of paper. :: one king, crown
      My [sister’s] bike has a flat tyre. :: one sister, bike
      A [spider’s] web is very strong. :: one spider, web
      The [teacher’s] chair squeaks all day. :: one teacher, chair
      The puppy chewed [Emma’s] left shoe. :: Emma, shoe
      The [baby’s] nose is covered in jam. :: one baby, nose
      The [farmer’s] hat blew into the dam. :: one farmer, hat`),
    // Level 3, many owners. :: who, what
    owners: lines(`
      Both [girls’] helmets are in the car. :: two girls, helmets
      The four [dogs’] leads are in a knot. :: four dogs, leads
      All the [players’] boots were muddy. :: many players, boots
      The three [boys’] tents blew away. :: three boys, tents
      Both [teachers’] cars are parked under the tree. :: two teachers, cars
      The two [cats’] bowls are empty again. :: two cats, bowls
      All my [cousins’] bags are in the hall. :: many cousins, bags
      Many [birds’] nests are high in the gum trees. :: many birds, nests`),
    // Level 3, whole sentences. right: the apostrophe is where it has to be. *word: a word with s that must not get one. :: + more than one, v a doing word
    marked: lines(`
      Jack’s torch fell into the creek.
      The rabbit’s ears are very soft.
      We can’t find the end of the rope.
      That’s the biggest pumpkin at the show.
      Sam’s kite got stuck on the roof.
      I don’t know the way home.
      The bus driver’s hat is orange.
      They’re making soup for the whole street.
      Mum’s keys were in the fridge.
      The lizard’s tail grew back.
      It isn’t raining any more.
      We’re going to need a longer ladder.
      Grace’s boat was the first to sink.
      The robot’s arm came off.
      You’ll need a coat on the ferry.
      The clown’s shoes were enormous.`),
    unmarked: lines(`
      The *clouds look like sheep today. :: +
      We picked six *lemons from the tree. :: +
      Two *ducks sat on the slide. :: +
      My *socks are both wet. :: +
      Dad *bakes bread every Sunday. :: v
      The *stars are bright tonight. :: +
      A frog *jumps onto the step. :: v
      Three *trucks drove past the school. :: +
      The baby *laughs at the washing machine. :: v
      We saw some *whales near the beach. :: +
      Ruby *sings in the bath. :: v
      The *windows are covered in dust. :: +
      Max *feeds the chickens before school. :: v
      Those *shells came from the island. :: +
      The wind *blows the leaves away. :: v
      I drew ten *rockets on the wall. :: +`),

    // Level 1: whole sentences, and pieces of sentences that hide among them
    whole: lines(`
      The baby laughed.
      Our bus was late.
      Snow fell all night.
      A crab pinched my toe.
      The lights went out.
      My tooth is loose.
      Ducks can swim.
      The kettle is hot.
      Emma found a coin.
      The cat hid.
      Bees make honey.
      Our tent leaks.
      Ben hurt his knee.
      The soup smells good.
      Our team won.
      Frogs eat flies.
      The gate is open.
      Dad lost his keys.
      The bell rang.
      The moon is full.
      Two birds sang.
      I like plums.
      The ice melted.
      Grace waved.
      The puppy sneezed.
      We made a raft.
      The road is wet.
      Jack can whistle.`),
    pieces: { // what is wrong with them
      'It only tells us where.': lines(`
        Under the old bed.
        Behind the big shed.
        On top of the bus.
        In my left pocket.
        Next to the lamp.
        At the end of the street.
        Between the two chairs.
        Inside the empty box.`),
      'It does not tell us what happens.': lines(`
        A big red balloon.
        My friend from school.
        The tall man in the hat.
        Three hungry pelicans.
        The last piece of cake.
        Some very old boots.
        The girl with the drum.
        A bag of green apples.`),
      'It does not tell us who or what did it.': lines(`
        Ran down the hill.
        Fell into the pool.
        Ate all the toast.
        Jumped over the log.
        Forgot the tickets.
        Climbed up the ladder.
        Went to the shop.
        Slept until lunch.`),
      'It only tells us when.': lines(`
        After the long rain.
        Before breakfast.
        On Monday morning.
        When the music stopped.
        In the middle of the night.
        Late last week.
        During the storm.
        While we were asleep.`),
    },
    // Level 2: two things that happened, so two sentences
    two: lines(`
      We made a fort. | It was huge.
      The sun came out. | Everyone cheered.
      I dropped my cup. | It did not break.
      The dog barked. | Nobody was there.
      Ruby has a new scooter. | Her old one was too small.
      The path was muddy. | My shoes got stuck.
      We went to the beach. | The water was freezing.
      Tom told a joke. | Only the parrot laughed.
      The cake is ready. | It has nine candles.
      My kite flew away. | We found it in a tree.
      The train was full. | We had to stand.
      Dad lit the fire. | The room got warm.
      There was a loud bang. | The cat ran outside.
      I like this book. | The pictures are funny.
      The bucket has a hole. | All the water ran out.
      Sam climbed the hill. | He could see the sea.
      The lamb was hungry. | Emma gave it some milk.
      We planted some beans. | They grew very fast.
      The snow was deep. | Our car was stuck.
      Max opened the box. | A moth flew out.
      My sister is asleep. | Please be quiet.
      The bridge was closed. | We took the ferry.
      Jack lost a sock. | The puppy was chewing it.
      The shop was shut. | We went home again.
      Grandma has six chickens. | They all have names.
      I heard a noise. | It came from the cupboard.
      The rain stopped. | A snail came out.
      Ben won the race. | His legs were very tired.`),
    // Level 3: the middle part belongs to the first sentence and cannot stand alone
    three: lines(`
      I wear my boots | when it is wet. | My feet stay dry.
      The dog hides | when it hears thunder. | It sleeps under my bed.
      We stayed inside | because it was hailing. | Dad taught us a card game.
      Emma was cross | because her ice cream fell. | A seagull ate it.
      The baby smiles | when we sing. | She likes loud songs best.
      We could not play | because the oval was flooded. | Two ducks were swimming on it.
      I hold the rail | when I go down the stairs. | The steps are slippery.
      Tom laughed | because the goat ate his map. | We had to ask the way.
      The lights come on | when it gets dark. | The street looks pretty.
      The bus was late | because a tree had fallen. | We walked to school.
      Grandpa claps | when our team scores. | He never misses a game.
      Ruby ran home | because she forgot her flute. | The concert was at six.
      The frogs croak | after it rains. | They keep me awake.
      I brush my teeth | before I go to bed. | My toothbrush is purple.
      The chickens run | when they see the bucket. | They know it is lunch time.
      Max wore a jumper | because the wind was cold. | It was his brother’s.
      We ate our lunch | after we climbed the hill. | I had two sandwiches.
      The cat meows | when her bowl is empty. | She is always hungry.
      The class cheered | because the bell rang. | Everyone packed up fast.
      The boat rocked | when the whale swam past. | We all held on tight.
      I read a book | while the bread was baking. | It smelled wonderful.
      Jack looked both ways | before he crossed. | The road was empty.
      The soup is cold | because the stove broke. | We can have toast.
      The possum froze | when I turned on my torch. | Its eyes were shining.
      Mum hums | while she paints. | She does not even notice.
      Sam went to bed early | because he had a cold. | He slept for ten hours.
      The clown fell over | when he bowed. | His hat rolled away.`),

    // before the list | the things | after the list
    list: [lines(`
      We saw a | crab | shell | fish | .
      I packed | socks | soap | shorts | .
      The soup has | carrots | peas | beans | in it.
      Emma drew a | horse | cow | goat | .
      My kite is | red | yellow | blue | .
      We need | eggs | milk | flour | for the cake.
      Ben can | swim | skate | surf | .
      The shop sells | bread | cheese | fruit | .
      I can see a | boat | plane | train | .
      Grandpa grows | corn | garlic | pumpkins | .
      The baby has a | hat | bib | rattle | .
      Our flag is | green | white | black | .
      Tom likes | plums | grapes | melons | .
      The box has | nails | screws | bolts | in it.
      At the farm we fed | lambs | ducks | pigs | .
      The clown can | juggle | sing | dance | .
      Ruby found a | coin | button | key | .
      The room was | cold | dark | dusty | .
      We made a | robot | rocket | castle | from boxes.
      Please bring a | towel | hat | drink | .
      My cat is | old | fat | sleepy | .
      Sam plays | cricket | tennis | hockey | .
      The puppy ate my | sock | slipper | homework | .
      I spotted an | emu | echidna | owl | .
      The path was | long | steep | rocky | .
      Dad cleaned the | oven | sink | bath | .`), lines(`
      We took | apples | crackers | cheese | juice | to the park.
      In the shed there is a | rake | spade | ladder | hose | .
      Jack collects | stamps | coins | badges | shells | .
      The parade had | drums | flags | clowns | horses | .
      Emma can say hello to | Ben | Tom | Max | Grace | .
      The pizza has | ham | cheese | olives | onion | on it.
      My pencils are | red | green | blue | orange | .
      At the zoo we saw | lions | otters | zebras | snakes | .
      The old car is | slow | noisy | rusty | smelly | .
      Our band needs a | singer | drummer | pianist | dancer | .
      I put | lettuce | tomato | egg | beetroot | in my sandwich.
      The rug has | circles | squares | stars | stripes | on it.
      We play on | Monday | Tuesday | Thursday | Friday | .
      The beach was | sunny | windy | sandy | crowded | .
      The giant ate | bread | butter | jam | honey | for breakfast.
      Grandma knits | scarves | socks | gloves | blankets | .
      The pirates found | gold | silver | pearls | rubies | .
      You will need | paper | glue | scissors | string | .
      The creek has | frogs | fish | turtles | yabbies | in it.
      Our street has a | bakery | library | playground | pool | .
      The wizard has a | wand | cloak | broom | toad | .
      Grace washed the | forks | spoons | plates | cups | .
      The nest was made of | twigs | grass | mud | feathers | .
      We ran past the | school | church | bridge | station | .
      The sheep were | muddy | wet | cold | hungry | .
      My sister plays the | flute | violin | drums | piano | .`), lines(`
      I bought a | bag of rice | tin of beans | fresh fish | .
      We saw a | pelican on a post | seal on a rock | crab in a bucket | .
      Ruby | fed the chickens | swept the yard | shut the gate | .
      The bag has a | bottle of water | box of matches | very long rope | in it.
      On Sunday we | rode our bikes | flew a kite | ate ice cream | .
      Mum ordered a | cup of tea | piece of toast | bowl of berries | .
      The dog | dug a hole | buried a bone | went to sleep | .
      There is a | hole in the roof | bird in the kitchen | puddle on the floor | .
      I need a | ball of string | sheet of paper | pair of scissors | .
      The farmer has a | flock of sheep | herd of cows | very old horse | .
      Sam | packed his bag | kissed his mum | ran for the bus | .
      We passed a | field of corn | row of trees | big red barn | .
      Emma wore a | purple hat | pair of boots | long green scarf | .
      The robot can | open doors | carry boxes | make toast | .
      At camp we | climbed a tower | paddled a canoe | sang by the fire | .
      Tom drew a | dragon with wings | king on a horse | castle on a hill | .
      The shop had a | jar of buttons | basket of eggs | stack of old books | .
      Grandpa | opened the window | sniffed the air | grabbed his coat | .
      My lunch is a | cheese sandwich | handful of nuts | slice of melon | .
      The possum | ate the pears | broke the pot | woke the baby | .
      I got a | book about sharks | puzzle of a map | set of paints | .
      Jack can | stand on his hands | walk on a rope | whistle a tune | .
      The queen has a | palace by the lake | boat with gold sails | dog called Biscuit | .
      Before school I | make my bed | feed the cat | brush my hair | .
      We found a | nest in the grass | feather on the path | snail under a leaf | .
      The kids | built a dam | caught some tadpoles | got very wet | .`)],

    // Level 2: the words that are said | who says them. Level 3: first who, or the words in two parts, or told without speech marks
    speech: lines(`
      Lunch is ready, | called Dad.
      I can see a dolphin, | said Emma.
      Where is my other shoe? | asked Tom.
      Look out for the wave! | shouted Ruby.
      My ears are cold, | said the snowman.
      Can we keep the kitten? | asked Sam.
      The bridge is too old, | said the guide.
      Who ate my porridge? | asked the bear.
      We won the cup! | yelled the team.
      Please close the gate, | said the farmer.
      I am not a real pirate, | said Max.
      How deep is the lake? | asked Grace.
      There is a frog in my boot! | cried Jack.
      It is your turn, | whispered Ben.
      Do snails have teeth? | asked the boy.
      The show starts at two, | said the clown.
      I dropped the eggs, | said Grandpa.
      Stop that goat! | shouted the baker.
      Is it time for bed? | asked the owl.
      The paint is still wet, | said Mum.
      Hold my hand, | said the nurse.
      Why is the moon so big? | asked Ruby.
      My tooth came out! | cried Emma.
      I found the map, | said the captain.
      Are we there yet? | asked the twins.
      You can pat the pony, | said the girl.`),
    speechFirst: lines(`
      Dad said, | The tent is dry.
      Ruby asked, | Where does this road go?
      The queen shouted, | Bring me my slippers!
      Tom whispered, | There is a possum up there.
      The teacher asked, | Who can reach the top shelf?
      Emma said, | This soup needs salt.
      The parrot yelled, | Go away!
      Grandma asked, | Are your hands clean?
      Max said, | I will carry the big one.`),
    speechTwo: lines(`
      If it rains, | said Grace, | we can play inside.
      When I was small, | said Grandpa, | we had no fridge.
      After lunch, | said the coach, | we will practise kicking.
      In that cave, | whispered Jack, | there are a thousand bats.
      Under the bridge, | said the troll, | it is lovely and cool.
      One day, | said Ruby, | I will fly to the moon.
      At six o’clock, | said Mum, | the baker opens his shop.
      On my farm, | said the man, | even the pigs can dance.
      Before you go, | said the witch, | try my green jelly.`),
    told: lines(`
      Ruby said that | she was tired.
      Dad told us that | the car was fixed.
      The guard said that | the museum was closed.
      Tom told me that | his fish could count.
      The girl said that | her boots were too big.
      Mum told Ben that | dinner was nearly ready.
      The boy said that | he had never seen snow.
      Grace told the vet that | her rabbit would not eat.
      The pilot said that | we were above the clouds.`),

    // :: + one more thing, x a surprise or a difference, b why, s what happened because of it, o one or the other. Anything else is the explanation itself.
    conj: [lines(`
      I like plums, [but|because|or|so] I hate prunes. :: x
      The box is small, [but|because|or|so] it is very heavy. :: x
      Emma ran fast, [but|because|or|so] she still missed the bus. :: x
      My bike is old, [but|because|or|so] it still goes well. :: x
      The soup looks strange, [but|because|or|so] it tastes great. :: x
      Grandma is old, [but|because|or|so] she still beats me at running. :: x
      The puppy is tiny, [but|because|or|so] its bark is loud. :: x
      I have a map, [but|because|or|so] I am still lost. :: x
      The sun was shining, [but|because|or|so] the wind was icy. :: x
      Tom tried to whistle, [but|because|or|so] no sound came out. :: x
      Do you want the red cup [or|but|so|because] the blue one? :: o
      Is that a stick [or|but|so|because] a snake? :: o
      We can walk [or|but|because|if] take the bus. You choose. :: o
      Is the baby awake [or|but|so|because] asleep? :: o
      Shall we swim now [or|but|so|because] after lunch? :: o
      Was it Ben [or|but|so|because] Max who won the race? :: o
      Would you like to sit here [or|but|so|because] over there? :: o
      Is your birthday in May [or|but|so|because] in June? :: o
      I have a hat [and|but|so|because] a scarf to match. :: +
      Mix the eggs [and|but|or|because] the milk together. :: +
      The cat [and|but|or|so] the dog are both asleep. :: +
      Ruby [and|but|or|so] Sam are holding hands. :: +
      Wash your hands [and|but|or|because] then come to the table. :: +
      Two [and|but|or|so] two make four. :: +
      Put on your socks [and|but|or|because] then your shoes. :: +
      The bus stopped [and|or|because|if] then the doors opened. :: +`), lines(`
      Dad put on his boots [because|so|or] the ground was muddy. :: b
      The ground was muddy, [so|because|or] Dad put on his boots. :: s
      Emma is happy [because|so|or] her tooth fell out. :: b
      We took the stairs [because|so|or] the lift was broken. :: b
      The lift was broken, [so|because|or] we took the stairs. :: s
      The baby cried [because|so|or] her balloon popped. :: b
      My shoes were too tight, [so|because|or] I took them off. :: s
      The plants died [because|so|or] they had no water. :: b
      It was very hot, [so|because|or] we went for a swim. :: s
      Tom got a bandaid [because|so|or] his knee was bleeding. :: b
      The milk was sour, [so|because|or] we tipped it out. :: s
      I wore a coat [because|so|or] there was ice on the path. :: b
      The cake was burnt, [so|because|or] Mum made another one. :: s
      We whispered [because|so|or] we did not want to wake the baby. :: b
      The bell rang, [so|because|or] we stopped our game. :: s
      Jack missed the bus [because|so|or] he woke up too late. :: b
      My torch was flat, [so|because|or] I changed the battery. :: s
      The road was closed [because|so|or] a tree had fallen on it. :: b
      Ruby was thirsty, [so|because|or] she drank a big glass of water. :: s
      The birds flew off [because|so|or] they saw a cat. :: b
      The jar was stuck, [so|because|or] Ben asked for help. :: s
      Grandpa laughed [because|so|or] the joke was so silly. :: b
      The rope was too short, [so|because|or] we tied on another one. :: s
      The horse could not get out [because|so|or] the gate was shut. :: b
      Max had a sore throat, [so|because|or] he could not sing. :: s
      The ice cream melted [because|so|or] the day was so hot. :: b`), lines(`
      You can have either soup [or|and|but|nor] a sandwich. :: “Either” goes with “or”.
      Either Tom [or|and|but|nor] Ruby will feed the fish. :: “Either” goes with “or”.
      We can go either today [or|and|but|nor] tomorrow. :: “Either” goes with “or”.
      The bird is either a crow [or|and|but|nor] a raven. :: “Either” goes with “or”.
      Both the cat [and|or|but|so] the dog need a bath. :: “Both” goes with “and”.
      The cave was both cold [and|or|but|so] dark. :: “Both” goes with “and”.
      Emma can both sing [and|or|but|so] dance. :: “Both” goes with “and”.
      Both my knees [and|or|but|so] my elbows are sore. :: “Both” goes with “and”.
      Neither Ben [nor|and|but|so] Sam likes olives. :: “Neither” goes with “nor”.
      Stay in the car [until|because|although] I come back. :: “Until” tells us how long to stay.
      We waited [until|unless|or] the rain stopped, and then we left. :: “Until” tells us how long we waited.
      The bread must bake [until|than|nor] it is brown. :: “Until” tells us how long it must bake.
      Keep walking [until|although|but] you reach the bridge. :: “Until” tells us how far to walk.
      Neither the cat [nor|and|but|so] the dog will eat this food. :: “Neither” goes with “nor”.
      [Although|Because|Unless|So] it was raining, we still had our picnic. :: Rain should stop a picnic, but it did not. “Although” shows that surprise.
      [Although|Because|Unless|So] the dog is big, it is still scared of kittens. :: A big dog should not be scared of kittens. “Although” shows that surprise.
      [Although|Because|Unless|So] Max was tired, he still kept running. :: Tired people stop, but Max did not. “Although” shows that surprise.
      [Although|Because|Unless|So] the cage was open, the bird still did not fly out. :: An open cage lets a bird out, but this one stayed. “Although” shows that surprise.
      [Because|Although|Or|But] the shop was shut, we could not buy any milk. :: The shut shop is the reason, so we use “because”.
      [Because|Although|Or|But] the lake was frozen, the ducks could not swim. :: The ice is the reason, so we use “because”.
      [Because|Although|Or|But] it was her birthday, Grace wore a crown. :: The birthday is the reason, so we use “because”.
      You cannot go in [unless|so|or|and] you have a ticket. :: “Unless” means “if you do not”. No ticket, no way in.
      You will get wet [unless|because|but] you open your umbrella. :: “Unless” means “if you do not”. No umbrella, and you get wet.
      Do not open the oven [unless|so|or|but] a grown-up is with you. :: “Unless” means “if a grown-up is not there”.
      [If|Although|Until|Unless] you mix blue and yellow, you get green. :: One thing makes the other happen, so we use “if”.
      [If|Although|Until|Unless] you heat ice, it melts. :: One thing makes the other happen, so we use “if”.`)],

    // :: v word = starts with a vowel sound, c word = does not, 1 word = just one, + word = more than one, u word = cannot be counted. Anything else is the explanation itself.
    art: [lines(`
      I need [an|a|many|these] umbrella today. :: v umbrella
      We saw [an|a|many|these] emu by the road. :: v emu
      Emma ate [an|a|many|these] apple on the bus. :: v apple
      There is [an|a|many|these] ant in my sock. :: v ant
      Tom drew [an|a|many|these] elephant with wings. :: v elephant
      The chef cracked [an|a|many|these] egg. :: v egg
      I heard [an|a|many|these] owl last night. :: v owl
      We rowed to [an|a|many|these] island. :: v island
      Dad peeled [an|a|many|these] onion. :: v onion
      The ship has [an|a|many|these] anchor. :: v anchor
      Ruby found [an|a|many|these] insect on the wall. :: v insect
      [An|A|Many|These] octopus lives in that tank. :: v octopus
      We watched [an|a|many|these] otter float on its back. :: v otter
      Put the tray in [an|a|many|these] oven. :: v oven
      Sam has [a|an|many|these] kite. :: c kite
      There is [a|an|many|these] frog in the bath. :: c frog
      Grandma made [a|an|many|these] cake. :: c cake
      Ben rode [a|an|many|these] camel. :: c camel
      We found [a|an|many|these] shell on the sand. :: c shell
      [A|An|Many|These] wombat dug under our fence. :: c wombat
      I can see [a|an|many|these] rainbow. :: c rainbow
      Max built [a|an|many|these] robot. :: c robot
      The king sat on [a|an|many|these] cushion. :: c cushion
      Grace has [a|an|many|these] loose tooth. :: c loose
      There was [a|an|many|these] hole in the bucket. :: c hole
      Jack caught [a|an|many|these] cold. :: c cold`), lines(`
      We found [an|a|many|these] old map in the shed. :: v old
      I have [a|an|many|these] blue umbrella. :: c blue
      Emma wore [an|a|many|these] orange scarf. :: v orange
      That is [a|an|many|these] very old egg. :: c very
      It was [an|a|many|these] easy puzzle. :: v easy
      There is [a|an|many|these] tiny ant on your nose. :: c tiny
      We saw [an|a|many|these] enormous whale. :: v enormous
      Tom told us [an|a|many|these] amazing story. :: v amazing
      I ate [a|an|many|these] green apple. :: c green
      The fox lives in [an|a|many|these] empty log. :: v empty
      Ruby met [a|an|many|these] friendly emu. :: c friendly
      The clown has [an|a|many|these] ugly tie. :: v ugly
      Dad needs [a|an|many|these] sharp axe. :: c sharp
      We heard [an|a|many|these] awful noise. :: v awful
      Sam drew [a|an|many|these] square island. :: c square
      The baby has [an|a|many|these] itchy ear. :: v itchy
      It was [a|an|many|these] hot afternoon. :: c hot
      The queen rode [an|a|many|these] angry camel. :: v angry
      I saw [a|an|many|these] purple octopus. :: c purple
      We had [an|a|many|these] early lunch. :: v early
      Grace has [a|an|many|these] funny uncle. :: c funny
      It took [an|a|many|these] extra day. :: v extra
      The bird built [an|a|many|these] untidy nest. :: v untidy
      My cat is [a|an|many|these] lazy animal. :: c lazy
      They live in [an|a|many|these] icy cave. :: v icy
      Ben has [a|an|many|these] sore elbow. :: c sore`), lines(`
      [Each|All|Many|These] child in the team has a number. :: 1 child
      [Every|All|Many|Both] seat on the bus was taken. :: 1 seat
      There is a sticker on [each|all|many|both] page. :: 1 page
      [Each|These|Many|Both] cup holds the same amount. :: 1 cup
      We water the garden [every|many|these|both] morning. :: 1 morning
      [Every|Many|These|Both] duck in the pond was asleep. :: 1 duck
      [Many|Much|Every|Each] people came to the fair. :: + people
      How [many|much|every|each] legs does a spider have? :: + legs
      There are too [many|much|every|each] toys on the floor. :: + toys
      How [many|much|every|each] sleeps until your birthday? :: + sleeps
      [These|This|That|Each] shoes are too tight. :: + shoes
      [Those|That|This|Every] hills are far away. :: + hills
      I ate only a [few|much|little|many] grapes. :: + grapes
      How [much|many|few|each] milk is in the jug? :: u milk
      There is too [much|many|few|every] sand in my shoes. :: u sand
      We do not have [much|many|few|each] time. :: u time
      Do not use too [much|many|few|every] glue. :: u glue
      Add a [little|few|many|each] water to the paint. :: u water
      How [much|many|few|each] rice do we need? :: u rice
      The ride takes [an|a|many|these] hour. :: “Hour” starts with a silent h. We hear a vowel sound, so we use “an”.
      Tom wears [a|an|many|these] uniform. :: “Uniform” starts with the letter u, but we hear “you”. So we use “a”.
      The queen saw [a|an|many|these] unicorn. :: “Unicorn” starts with the letter u, but we hear “you”. So we use “a”.
      [Neither|Both|All|Many] of my two socks is dry. :: “Is” tells us about one sock at a time. “Neither” means not this one and not that one.
      [Both|Each|Every|One] of my hands are cold. :: “Are” means more than one, and I have two hands. So we use “both”.
      There isn’t [any|some|no|none] juice left. :: After “isn’t”, we use “any”.
      I looked in the jar, but there were [no|any|none|not] biscuits left. :: “No biscuits” means there was not one.
      It was [an|a|many|these] honest mistake. :: “Honest” starts with a silent h. We hear a vowel sound, so we use “an”.`)],

    // Words that sound the same or look alike. :: x they are = say the long form instead. Anything else is the explanation itself.
    homo: [lines(`
      Can you [hear|here|hair] the rain on the roof? :: You hear with your ear. The word “ear” is in it.
      Please put the box [here|hear|hair]. :: “Here” is a place. It has the same last letters as “there”.
      The [sun|son|soon] went behind a cloud. :: The sun shines in the sky.
      The king has a daughter and a [son|sun|soon]. :: A son is somebody’s boy.
      Fish live in the [sea|see|say]. :: The sea is the big, salty water.
      I can [see|sea|say] a rainbow from my window. :: You see with your eyes.
      We [won|one|on] the game by two goals. :: “Won” is what happened to the winner.
      There is only [one|won|on] egg left. :: “One” is the number 1.
      I have [two|to|too] hands. :: “Two” is the number 2.
      We are going [to|two|too] the beach. :: “To” tells us where we are going.
      This soup is [too|to|two] hot to eat. :: “Too hot” means more than we want.
      The wind [blew|blue|blow] my hat away yesterday. :: “Blew” is what the wind did.
      Emma has a [blue|blew|blow] bucket. :: Blue is a colour.
      I [ate|eight|eat] all my peas last night. :: “Ate” is what we did with food.
      An octopus has [eight|ate|eat] arms. :: “Eight” is the number 8.
      This present is [for|four|far] you. :: “For you” means that you get it.
      A horse has [four|for|far] legs. :: “Four” is the number 4.
      Did you [write|right|white] your name on it? :: You write with a pencil.
      Turn [right|write|white] at the corner. :: “Right” is the other side from left.
      Dad went to the shop to [buy|by|bye] some bread. :: You buy things with money.
      We sat [by|buy|bye] the fire. :: “By” means next to.
      I [know|no|now] the way home. :: You know things in your head.
      We have [no|know|now] milk left. :: “No milk” means there is not any.
      Let us [meet|meat|met] at the gate. :: We meet people.
      Lions eat [meat|meet|met]. :: Meat is food.
      The lost dog [knew|new|now] the way home. :: “Knew” is from “know”, so it has a k too.
      Grace has a [new|knew|now] raincoat. :: “New” is the opposite of old.
      The bus came an [hour|our|are] late. :: An hour is 60 minutes.`), lines(`
      The twins lost [their|there|they’re] hats. :: The hats belong to them, so we use “their”.
      The kids painted [their|there|they’re] own faces. :: The faces belong to them, so we use “their”.
      The birds flew back to [their|there|they’re] nest. :: The nest belongs to them, so we use “their”.
      Put the ladder over [there|their|they’re]. :: “There” is a place. The word “here” is in it.
      Look, [there|their|they’re] is a crab under that rock! :: “There is” tells us that something is in a place.
      We went [there|their|they’re] by boat. :: “There” is a place. The word “here” is in it.
      I think [they’re|their|there] asleep. :: x they are
      Ruby and Tom say [they’re|their|there] coming too. :: x they are
      My socks are wet, and [they’re|their|there] smelly too. :: x they are
      Is this [your|you’re|yours] jumper? :: The jumper belongs to you, so we use “your”.
      Hang [your|you’re|yours] bag on the hook. :: The bag belongs to you, so we use “your”.
      Do not forget [your|you’re|yours] lunch. :: The lunch belongs to you, so we use “your”.
      I think [you’re|your|yours] standing on my foot. :: x you are
      Tell me when [you’re|your|yours] ready. :: x you are
      Hurry up, or [you’re|your|yours] going to be late! :: x you are
      Ben forgot [his|he’s|him] towel. :: The towel belongs to Ben, so we use “his”.
      The wizard lost [his|he’s|him] wand in the soup. :: The wand belongs to the wizard, so we use “his”.
      I hope [he’s|his|him] not lost. :: x he is
      Look at Max. Now [he’s|his|him] upside down! :: x he is
      Do you know [where|wear|were] the scissors are? :: “Where” asks about a place. The word “here” is in it.
      You should [wear|where|were] a helmet. :: You wear clothes and hats.
      The pears [were|where|wear] not ripe yet. :: “Were” tells us how the pears were before now.
      We found out [where|wear|were] the noise came from. :: “Where” is about a place. The word “here” is in it.
      I like to [wear|where|were] odd socks. :: You wear clothes and hats.
      The lights [were|where|wear] on all night. :: “Were” tells us how the lights were before now.
      Tomorrow [we’re|were|where] going to the museum. :: x we are
      Mum thinks [we’re|were|where] still in bed. :: x we are`), lines(`
      The snake shed [its|it’s|is] skin. :: The skin belongs to the snake. “Its” has no apostrophe, just like “his”.
      The tree lost all [its|it’s|is] leaves. :: The leaves belong to the tree. “Its” has no apostrophe, just like “his”.
      The robot dropped [its|it’s|is] left arm. :: The arm belongs to the robot. “Its” has no apostrophe, just like “his”.
      I think [it’s|its|is] too cold to swim. :: x it is
      Take a coat, because [it’s|its|is] windy. :: x it is
      Grandpa says [it’s|its|is] time to go. :: x it is
      We should [have|of|off] brought a map. :: “Should have” can sound like “should of”, but it is always “have”.
      You could [have|of|off] told me sooner. :: “Could have” can sound like “could of”, but it is always “have”.
      The cat must [have|of|off] knocked it over. :: “Must have” can sound like “must of”, but it is always “have”.
      I would [have|of|off] helped you. :: “Would have” can sound like “would of”, but it is always “have”.
      An ant is smaller [than|then|that] a beetle. :: We use “than” to compare two things.
      I would rather walk [than|then|that] wait for the bus. :: We use “than” to compare two things.
      Wash the apple first, [then|than|when] eat it. :: “Then” tells us what comes next.
      We swam, and [then|than|when] we had a nap. :: “Then” tells us what comes next.
      Please be [quiet|quite|quit] in the library. :: “Quiet” means without noise.
      The film was [quite|quiet|quit] funny. :: “Quite funny” means rather funny.
      I can wobble my [loose|lose|loss] tooth. :: “Loose” means it can wobble. “Lose” means you cannot find it.
      Do not [lose|loose|lost] your ticket. :: If you lose something, you cannot find it.
      We drove [past|passed|pest] the old mill. :: “Past the mill” tells us where we drove.
      Emma [passed|past|pest] the ball to Sam. :: “Passed” is what Emma did.
      [Whose|Who’s|Who] boots are these? :: We ask who the boots belong to, so we use “whose”.
      [Who’s|Whose|Whom] at the door? :: x who is
      The clown fell [off|of|have] his bike. :: “Off” is the opposite of “on”.
      I drank a cup [of|off|have] warm milk. :: “A cup of milk” is a cup with milk in it.
      We waited a [whole|hole|while] week for the parcel. :: “The whole week” means all of it.
      My jumper has a [hole|whole|while] in it. :: A hole is an empty place.
      I cannot [bear|bare|bore] that noise. :: “I cannot bear it” means it is too much for me.`)],

    // :: 2 = than, so two things. 3 words = more than two, and these words say so. ever = the word “ever” says so. how word = tells us how it is done. Anything else is the explanation itself.
    comp: [lines(`
      A giraffe is [taller|tall|tallest|more taller] than a horse. :: 2
      My soup is [hotter|hot|hottest|more hotter] than yours. :: 2
      Tom is [older|old|oldest|more older] than Sam. :: 2
      A snail is [slower|slow|slowest|more slower] than a mouse. :: 2
      This rope is [longer|long|longest|more longer] than that one. :: 2
      Today is [colder|cold|coldest|more colder] than yesterday. :: 2
      The moon is [smaller|small|smallest|more smaller] than the sun. :: 2
      Your bag is [heavier|heavy|heaviest|more heavier] than mine. :: 2
      The red car is [faster|fast|fastest|more faster] than the truck. :: 2
      My room is [cleaner|clean|cleanest|more cleaner] than the shed. :: 2
      Feathers are [lighter|light|lightest|more lighter] than rocks. :: 2
      A whale is [bigger|big|biggest|more bigger] than a shark. :: 2
      Our street is [quieter|quiet|quietest|more quieter] than the main road. :: 2
      The river is [deeper|deep|deepest|more deeper] than the pool. :: 2
      Honey is [sweeter|sweet|sweetest|more sweeter] than milk. :: 2
      The new bridge is [stronger|strong|strongest|more stronger] than the old one. :: 2
      Emma’s joke was [funnier|funny|funniest|more funnier] than mine. :: 2
      A cat is [softer|soft|softest|more softer] than a hedgehog. :: 2
      The drum is [louder|loud|loudest|more louder] than the flute. :: 2
      My hair is [shorter|short|shortest|more shorter] than Ruby’s. :: 2
      This path is [wider|wide|widest|more wider] than the bridge. :: 2
      Grandpa is [taller|tall|tallest|more taller] than the fridge. :: 2
      The kitten is [younger|young|youngest|more younger] than the dog. :: 2
      The puddle is [warmer|warm|warmest|more warmer] than the sea. :: 2
      Your hands are [dirtier|dirty|dirtiest|more dirtier] than your boots. :: 2
      This pillow is [thicker|thick|thickest|more thicker] than that one. :: 2`), lines(`
      Max is the [tallest|taller|tall|most tallest] of all the boys. :: 3 of all the boys
      That is the [best|better|good|goodest] song I have ever heard. :: ever
      My cold is bad, but Dad’s cold is [worse|bad|worst|badder] than mine. :: “Than” compares two colds. We say bad, worse, worst.
      That was the [worst|worse|bad|baddest] storm we have ever had. :: ever
      Your drawing is [better|good|best|gooder] than mine. :: “Than” compares two drawings. We say good, better, best.
      That is the [fastest|faster|fast|most fastest] horse I have ever ridden. :: ever
      This is the [coldest|colder|cold|most coldest] night we have ever had. :: ever
      That is the [longest|longer|long|most longest] snake we have ever found. :: ever
      Of the three pies, this one is the [biggest|bigger|big|most biggest]. :: 3 of the three pies
      This is the [oldest|older|old|most oldest] house I have ever seen. :: ever
      Ruby told the [funniest|funnier|funny|most funniest] story of all. :: 3 of all
      This is the [heaviest|heavier|heavy|most heaviest] box I have ever lifted. :: ever
      I feel [better|good|best|gooder] today than I did yesterday. :: “Than” compares two days. We say good, better, best.
      This is the [quietest|quieter|quiet|most quietest] room I have ever been in. :: ever
      Of the four kittens, Button is the [smallest|smaller|small|most smallest]. :: 3 of the four kittens
      This is the [hottest|hotter|hot|most hottest] day we have ever had. :: ever
      Of all the seasons, I like spring [best|better|good|goodest]. :: 3 of all the seasons
      The road is [worse|bad|worst|badder] now than it was last year. :: “Than” compares two times. We say bad, worse, worst.
      That is the [tiniest|tinier|tiny|most tiniest] frog I have ever held. :: ever
      Sam has [more|many|most|much] shells than Ben. :: “Than” compares Sam and Ben. We say many, more, most.
      Of all my cousins, Grace has the [most|more|many|much] pets. :: 3 of all my cousins
      We had [less|little|least|littler] rain this week than last week. :: “Than” compares two weeks. We say little, less, least.
      She is the [happiest|happier|happy|most happiest] baby I have ever met. :: ever
      This is the [deepest|deeper|deep|most deepest] hole we have ever dug. :: ever
      This is the [ripest|riper|ripe|most ripest] mango I have ever eaten. :: ever
      The last hill was the [steepest|steeper|steep|most steepest] of them all. :: 3 of them all`), lines(`
      This puzzle is [more difficult|most difficult|difficult|as difficult] than the last one. :: “Difficult” is a long word, so we put “more” in front of it. “Than” compares two puzzles.
      The peacock is the [most beautiful|more beautiful|beautiful|mostly beautiful] bird of all. :: “Beautiful” is a long word, so we put “most” in front of it. “Of all” means that there are many birds.
      A tiger is [more dangerous|most dangerous|dangerous|as dangerous] than a goat. :: “Dangerous” is a long word, so we put “more” in front of it. “Than” compares two animals.
      That was the [most exciting|more exciting|exciting|mostly exciting] ride of all. :: “Exciting” is a long word, so we put “most” in front of it. “Of all” means that there were many rides.
      This chair is [more comfortable|most comfortable|comfortable|as comfortable] than the floor. :: “Comfortable” is a long word, so we put “more” in front of it. “Than” compares two things.
      Of all the hats, this one is the [most expensive|more expensive|expensive|mostly expensive]. :: “Expensive” is a long word, so we put “most” in front of it. There are more than two hats.
      This book is [more interesting|most interesting|interesting|as interesting] than that one. :: “Interesting” is a long word, so we put “more” in front of it. “Than” compares two things.
      He is the [most famous|more famous|famous|mostly famous] clown of them all. :: “Famous” takes “most”. “Of them all” means that there are many clowns.
      The snail moved [slowly|slow|slowness] across the path. :: how moved
      Please close the door [quietly|quiet|quietness]. :: how close
      The baby slept [peacefully|peaceful|peace] in the pram. :: how slept
      Emma carried the eggs [carefully|careful|care]. :: how carried
      The children waved [happily|happy|happiness]. :: how waved
      Ben sang the song [sadly|sad|sadness]. :: how sang
      The old man smiled [kindly|kind|kindness]. :: how smiled
      Ruby waited [patiently|patient|patience] for her turn. :: how waited
      The rain fell [heavily|heavy|heaviness] all night. :: how fell
      Tom answered [politely|polite|politeness]. :: how answered
      The soup is too [hot|hotly|hotter|hottest] to eat. :: The word tells us what the soup is like, not how something is done. So we use “hot”.
      The lake looks very [calm|calmly|calmer|calmness] today. :: The word tells us what the lake is like, not how something is done. So we use “calm”.
      These pears taste [sweet|sweetly|sweetness]. :: The word tells us what the pears are like, not how something is done. So we use “sweet”.
      The kitten feels very [soft|softly|softer|softness]. :: The word tells us what the kitten is like, not how something is done. So we use “soft”.
      The room was so [quiet|quietly|quieter|quietest] that we could hear the clock. :: The word tells us what the room was like, not how something was done. So we use “quiet”.
      That cheese smells very [strong|stronger|strongest|strength]. :: The word tells us what the cheese is like, not how something is done. So we use “strong”.
      Grace plays the piano very [well|good|better|best]. :: The word tells us how Grace plays. After a doing word we use “well”, not “good”.
      I slept very [badly|bad|worse|worst] last night. :: The word tells us how I slept, so we use “badly”.`)],

    // :: one, many = the two forms. Anything else is the explanation itself.
    plural: [lines(`
      I have two [feet|foot|foots|feets]. :: foot, feet
      The baby has four [teeth|tooth|tooths|teeths]. :: tooth, teeth
      Three [mice|mouse|mouses|mices] ran under the stove. :: mouse, mice
      Six [children|child|childs|childrens] are on the slide. :: child, children
      Two [men|man|mans|mens] carried the piano. :: man, men
      Five [women|woman|womans|womens] sang on the stage. :: woman, women
      Four [geese|goose|gooses|geeses] chased the postman. :: goose, geese
      Clean all your [teeth|tooth|tooths|teeths] before bed. :: tooth, teeth
      My [feet|foot|foots|feets] are both cold. :: foot, feet
      The [mice|mouse|mouses|mices] are eating our cheese. :: mouse, mice
      All the [children|child|childs|childrens] have hats on. :: child, children
      The [geese|goose|gooses|geeses] are flying in a line. :: goose, geese
      A crocodile has many [teeth|tooth|tooths|teeths]. :: tooth, teeth
      Three [women|woman|womans|womens] are in the boat. :: woman, women
      The two [men|man|mans|mens] are my uncles. :: man, men
      A duck has two wide [feet|foot|foots|feets]. :: foot, feet
      Ten [children|child|childs|childrens] came to the party. :: child, children
      We saw two [geese|goose|gooses|geeses] on the lake. :: goose, geese
      The cat chased three [mice|mouse|mouses|mices]. :: mouse, mice
      Both of my front [teeth|tooth|tooths|teeths] fell out. :: tooth, teeth
      Some [men|man|mans|mens] are fixing the road. :: man, men
      The giant has very big [feet|foot|foots|feets]. :: foot, feet
      Seven [children|child|childs|childrens] are hiding. :: child, children
      Many [women|woman|womans|womens] ran in the race. :: woman, women
      These [mice|mouse|mouses|mices] live in a teapot. :: mouse, mice
      The [geese|goose|gooses|geeses] are very noisy today. :: goose, geese`), lines(`
      Ten [sheep|sheeps|sheep’s|ship] are in the paddock. :: sheep, sheep
      Two [deer|deers|deer’s|dear] crossed the road. :: deer, deer
      A few [sheep|sheeps|sheep’s|ship] have black faces. :: sheep, sheep
      Many [people|person|peoples|peeple] were at the market. :: person, people
      Three [people|person|peoples|peeple] got off the tram. :: person, people
      Some red [leaves|leaf|leafs|leaf’s] fell off the tree. :: leaf, leaves
      Two [wolves|wolf|wolfs|wolf’s] howled at the moon. :: wolf, wolves
      Put four [knives|knife|knifes|knife’s] on the table. :: knife, knives
      The baker made six [loaves|loaf|loafs|loaf’s] of bread. :: loaf, loaves
      All the [shelves|shelf|shelfs|shelf’s] are full of books. :: shelf, shelves
      Cut the apple into two [halves|half|halfs|half’s]. :: half, halves
      The farmer has four new [calves|calf|calfs|calf’s]. :: calf, calves
      Cats do not really have nine [lives|life|lifes|life’s]. :: life, lives
      The two [thieves|thief|thiefs|thief’s] dropped the gold. :: thief, thieves
      Some [people|person|peoples|peeple] do not like cheese. :: person, people
      A cow and two [calves|calf|calfs|calf’s] stood by the gate. :: calf, calves
      The [wolves|wolf|wolfs|wolf’s] live in a big pack. :: wolf, wolves
      We raked up all the [leaves|leaf|leafs|leaf’s]. :: leaf, leaves
      Those [shelves|shelf|shelfs|shelf’s] are too high for me. :: shelf, shelves
      The [knives|knife|knifes|knife’s] are very sharp. :: knife, knives
      Two [halves|half|halfs|half’s] make one whole. :: half, halves
      Several [sheep|sheeps|sheep’s|ship] got out of the gate. :: sheep, sheep
      These [loaves|loaf|loafs|loaf’s] are still warm. :: loaf, loaves
      A hundred [people|person|peoples|peeple] can fit in this hall. :: person, people
      We saw three [deer|deers|deer’s|dear] on the hill. :: deer, deer
      The police caught both [thieves|thief|thiefs|thief’s]. :: thief, thieves`), lines(`
      Every [child|children|childs|childrens] has a torch. :: “Every” goes with just one: one child, two children.
      One of the [geese|goose|gooses|geeses] is missing. :: There is a whole group, and one of them is missing: one goose, two geese.
      Each [person|people|peeple|peoples] gets one ticket. :: “Each” goes with just one: one person, two people.
      One of my [teeth|tooth|tooths|teeths] is loose. :: I have many, and one of them is loose: one tooth, two teeth.
      A [mouse|mice|mouses|mices] has made a nest in my boot. :: “A” goes with just one: one mouse, two mice.
      Each of the [children|child|childs|childrens] has a job. :: There is a whole group, and each one has a job: one child, two children.
      Every [woman|women|womans|womens] in the team is fast. :: “Every” goes with just one: one woman, two women.
      One of the [wolves|wolf|wolfs|wolf’s] was white. :: There is a whole pack, and one of them was white: one wolf, two wolves.
      My left [foot|feet|foots|feets] is asleep. :: “Is” and “left” tell us about just one: one foot, two feet.
      This [loaf|loaves|loafs|loaf’s] is still warm. :: “This” goes with just one: one loaf, two loaves.
      Another [goose|geese|gooses|geeses] has joined the line. :: “Another” means one more: one goose, two geese.
      Neither of the [men|man|mans|mens] had a map. :: There are two of them, and not one had a map: one man, two men.
      That [shelf|shelves|shelfs|shelf’s] is broken. :: “That” goes with just one: one shelf, two shelves.
      A pair of [mice|mouse|mouses|mices] live in the wall. :: A pair is two: one mouse, two mice.
      One [half|halves|halfs|half’s] of the pie is gone. :: “One” goes with just one: one half, two halves.
      Each [leaf|leaves|leafs|leaf’s] on this tree is shaped like a heart. :: “Each” goes with just one: one leaf, two leaves.
      The [oxen|ox|oxes|oxens] are pulling a cart. :: “Are” means more than one: one ox, two oxen.
      None of the [people|person|peeple|peoples] could swim. :: There is a whole group: one person, many people.
      A flock of [geese|goose|gooses|geeses] flew over us. :: A flock is many birds: one goose, two geese.
      The [thief|thieves|thiefs|thief’s] was hiding in a barrel. :: “Was” tells us about just one: one thief, two thieves.
      There is a [calf|calves|calfs|calf’s] in the kitchen! :: “A” goes with just one: one calf, two calves.
      The [thieves|thief|thiefs|thief’s] were hiding in the attic. :: “Were” means more than one: one thief, two thieves.
      This [knife|knives|knifes|knife’s] is not sharp. :: “This” goes with just one: one knife, two knives.
      Some of the [women|woman|womans|womens] have drums. :: “Some of” means more than one: one woman, two women.
      A herd of [deer|deers|deer’s|dear] ran past the tent. :: A herd is many animals. We say one deer and two deer. The word does not change.
      Every [sheep|sheeps|sheep’s|ship] in the show has a ribbon. :: We say one sheep and two sheep. The word does not change.`)],
  };
})();

if (typeof module !== 'undefined') module.exports = LANGUAGE_DATA_2;
