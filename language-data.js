// Every sentence for language.js, written for this site. Only the right answer may fit: read a new sentence with each wrong choice before adding it.
//   [right|wrong|wrong]   the choices for the gap, the right one first
//   *word                 the word to tap, to spell, to give a capital letter, or to explain
//   ~word                 a common word that must not have a capital letter
//   >>                    a question of its own comes before the sentence
//   ::                    after it: what the explanation needs (see language.js)
const lines = text => text.trim().split('\n').map(l => l.trim());
const LANGUAGE_DATA = {
  // Marked wrong words. The words and sentences in words.js are used as well, but a sentence here replaces the one there for the same word. Sorted into levels by the length of the word.
  spfix: lines(`
    A *duck sat on her eggs all day.
    The *goat chewed a hole in my hat.
    We put the *soap next to the tap.
    The lizard lost its *tail in the grass.
    Yesterday Grandpa *said the tent was too small.
    The *snake hissed and slid under a log.
    That grey *cloud is full of rain.
    Yesterday the magpie *hopped along the fence.
    Yesterday the frog *jumped into the pond.
    Last night the baby *cried for his bottle.
    Last summer the bean plant *grew very tall.
    There is a nest in the old *tree.
    A red *leaf fell into my cup.
    We mixed the *food for the chickens.
    Please *wait for the green light.
    We saw a *cow in the car park.
    We ran up the *hill to fly the kite.
    I know *what is in the box.
    The boys forgot *they had wet shoes.
    Her *room is full of shells.
    The *dolphin jumped over our little boat.
    A *butterfly landed on my sleeve.
    We saw the *lightning before we heard the thunder.
    My *teacher can play the drums.
    The *elephant sprayed water on its back.
    I dropped my *sandwich in the sand.
    The *monster under the bridge only eats cheese.
    Our *holiday by the sea was too short.
    That is the *biggest pumpkin at the show.
    We need an *umbrella today.`),

  // Find the wrong word, then write it. 1: words from words.js and a few more. 2: endings. 3: long words and weak vowels.
  // :: gives a word that sounds the same, and how to tell the two apart.
  spfind: [lines(`
    The hungry seagull stole the last *cake from our plate.
    A long brown *snake hissed at us from the warm rock.
    We missed the *train because the dog hid my shoe.
    There was a *green frog in the watering can this morning.
    My little cousin can *sleep through a very loud storm.
    We found *three baby crabs in the same rock pool.
    Please help me *clean the mud off the tent.
    My old *bike makes a funny noise on the hill.
    The owl flew past our tent late at *night.
    He skipped a flat *stone across the pond four times.
    The little *boat tipped over when the whale came up.
    A fat wombat walked along the *road in the dark.
    You need a big *spoon to stir this thick soup.
    Last summer the bean plant *grew taller than the garden shed.
    The *shark swam under the glass floor of the boat.
    A tiny *bird took some wool for its nest.
    It was my *turn to hold the class lizard.
    That grey *cloud in the sky looks like a whale.
    We made a *house for the snails out of sticks.
    The magic *coin was hidden inside an old boot.
    A grey *rabbit dug a hole under our back fence.
    My *yellow raincoat has a frog on each pocket.
    I can *write my name with my left hand too.
    The *lamb followed us all the way to the gate.
    Do you *know where the spare torch is?
    Only one sock was left in the *brown basket.
    My sister painted her bedroom door *blue last week. :: blew | “Painted” tells us it is a colour: blue. The wind blew.
    We could *see the whole beach from the top. :: sea | We use our eyes to see. The sea is water.
    There is a *hole in the toe of my sock. :: whole | A gap in a sock is a hole. The whole sock means all of it.
    A spider has *eight legs, two more than an ant. :: ate | “Legs” tells us it is a number: eight. I ate my lunch.
    The children left *their wet towels on the fence. :: there | The towels belong to the children: their towels. There is a place.`),
  lines(`
    Yesterday the puppy *hopped over every puddle on the way home.
    Last Sunday we *stopped at the creek to look for tadpoles.
    The baby *cried until someone found her toy rabbit.
    Two kangaroos *jumped over the fence and ran into the bush.
    My brother is *making a robot out of old boxes.
    The children were *running from the waves and laughing loudly.
    We picked so many *berries that the bucket was too heavy.
    Grandma told us three *stories about a dragon with a cold.
    The twin *babies were asleep in the same cot.
    The wind blew all the *leaves into our swimming pool.
    We could hear *wolves somewhere in the snow that night.
    Yesterday Ruby *walked backwards all the way to the gate.
    Dad *dropped the eggs when the parrot said hello.
    We packed the *boxes into the back of the truck.
    The pirates were *hiding the gold under a palm tree.
    Yesterday Jack *wanted to sit next to the window on the bus.
    She *opened the tiny door and saw a long tunnel.
    The snow was *shining like glass in the morning sun.
    All the *foxes in the story wore red boots.
    Last night the cook *tried to catch the pancake with his hat.
    I was *digging in the sand when my shovel hit a box.
    We made three *wishes and then blew out the candles.
    The ducks were *swimming in a line behind their mother.
    Our team *clapped when the smallest boy reached the top.
    Last night he *carried the sleepy kitten home in his hat.
    The clowns were *riding very small bikes around the tent.
    Two *butterflies landed on the edge of my plate.
    Max *picked up the phone, but it was a banana.
    My grandparents have visited eleven *countries together so far.
    Yesterday the frog *slipped off the wet log and into the pond.`),
  lines(`
    The *doctor gave my teddy a bandage as well.
    We saw a huge *crocodile asleep on the river bank.
    The *library has a whole shelf of books about sharks.
    My *favourite part of the film was the flying pig.
    An *elephant can drink a whole bucket of water at once.
    It is *different from every other shell in my jar.
    I left my *umbrella on the bus again this morning.
    We grow *vegetables behind the old shed at our school.
    The *animal with the longest neck is the giraffe.
    We will finish the puzzle *tomorrow if the baby lets us.
    The *dinosaur in the museum is taller than our house.
    Grandpa put the *camera away before it started to rain.
    Our *family sleeps in one big tent every summer.
    The party was a *surprise, so we had to whisper.
    The *dragon was afraid of mice and very small dogs.
    We watched the *astronaut float past the tiny round window.
    Put a little *sugar on the pancakes before you eat them.
    A tiny *spider built a web across our letterbox.
    The *camel carried our bags across the hot sand.
    This book is full of *interesting facts about the moon.
    We need another *bottle of water for the long walk.
    Last night nobody *remembered to bring the spoons for the soup.
    The *chocolate melted before we got back to the car.
    Her uncle works at the *hospital near the railway bridge.
    The *kitten chased its own tail until it fell over.
    Every *person in the boat must wear a life jacket.
    We made a *computer out of a big cardboard box.
    The *potatoes rolled down the hill and into the creek.
    The tiny *penguin slid down the ice on its tummy.
    It was too *dangerous to swim near the rocks today.`)],

  // :: 1 word = one, + word = more than one, w word = the word that decides, t words = it already happened. Anything else is the explanation itself.
  verb: [lines(`
    The giants [are|is|am|be] afraid of one small mouse. :: + giants
    My left boot [is|are|am|be] full of sand. :: 1 boot
    The mice [are|is|am|be] inside the piano again. :: + mice
    Our tent [has|have|having|are] a hole in the roof. :: 1 tent
    Snails [have|has|having|is] thousands of very tiny teeth. :: + Snails
    The moon [is|are|am|be] bigger than it looks from here. :: 1 moon
    The children [are|is|am|be] under the table with a torch. :: + children
    An octopus [has|have|having|are] three hearts. :: 1 octopus
    My feet [are|is|am|be] colder than ice blocks. :: + feet
    The baby [has|have|having|are] porridge in his hair. :: 1 baby
    I [am|is|are|be] taller than the letterbox now. :: w I
    You [are|is|am|be] next in line for the slide. :: w you
    Ruby and Jack [are|is|am|be] in the same canoe. :: + Ruby and Jack
    This key [is|are|am|be] too big for the little door. :: 1 key
    These keys [have|has|having|is] green tags on them. :: + keys
    The king [has|have|having|are] seven hats and no crown. :: 1 king
    Frogs [have|has|having|is] sticky tongues. :: + Frogs
    My sister [is|are|am|be] the goalkeeper today. :: 1 sister
    The geese [are|is|am|be] angry with the gardener. :: + geese
    The cake [is|are|am|be] shaped like a hedgehog. :: 1 cake
    Our chickens [have|has|having|is] their own little ladder. :: + chickens
    The clouds [are|is|am|be] moving very fast this morning. :: + clouds
    A wombat [has|have|having|are] a very strong back. :: 1 wombat
    Tom and his dog [have|has|having|is] matching scarves. :: + Tom and his dog
    My teeth [are|is|am|be] cleaner than yours. :: + teeth
    That bus [is|are|am|be] too full to stop for us. :: 1 bus
    We [are|is|am|be] nearly at the top of the hill. :: w we
    The robot [has|have|having|are] two left hands. :: 1 robot`),
  lines(`
    Last night a possum [ran|run|runned|running] across our roof. :: t Last night
    Yesterday we [went|go|goed|gone] down the big slide backwards. :: t Yesterday
    Last week Ruby [saw|see|seen|seeing] a whale from the jetty. :: t Last week
    Last Sunday Grandpa [made|make|maked|making] pancakes for ten people. :: t Last Sunday
    Long ago, dinosaurs [ate|eat|eated|eaten] plants as tall as houses. :: t Long ago
    Last summer we [swam|swim|swimmed|swum] with tiny silver fish. :: t Last summer
    Yesterday the baby [drew|draw|drawed|drawn] on the clean white wall. :: t Yesterday
    Last night I [had|have|haved|having] a dream about a talking sandwich. :: t Last night
    This morning a magpie [stole|steal|stealed|stolen] my toast. :: t This morning
    Two days ago my tooth [fell|fall|falled|fallen] out in class. :: t Two days ago
    Yesterday the puddles [were|was|are|is] frozen. :: “Yesterday” is in the past, and “puddles” means more than one, so we use “were”.
    Last night the moon [was|were|is|are] bright orange. :: “Last night” is in the past, and there is one moon, so we use “was”.
    A minute ago the kittens [were|was|are|is] in this basket. :: “A minute ago” is in the past, and “kittens” means more than one, so we use “were”.
    Last year I [was|were|am|is] too small for this ride. :: “Last year” is in the past, and with “I” we use “was”.
    Last Friday the bus [came|come|comed|coming] ten minutes early. :: t Last Friday
    Yesterday Sam [found|find|finded|finding] a key inside a shell. :: t Yesterday
    Last winter the pond [froze|freeze|freezed|frozen] all the way across. :: t Last winter
    In the old days, children [wrote|write|writed|written] with chalk. :: t In the old days
    Yesterday I [gave|give|gived|given] my last grape to a duck. :: t Yesterday
    Yesterday the wind [blew|blow|blowed|blown] my kite into the sea. :: t Yesterday
    Last term our class [grew|grow|growed|grown] a giant pumpkin. :: t Last term
    A week ago Emma [broke|break|breaked|broken] her arm on the slide. :: t A week ago
    Yesterday the clown [rode|ride|rided|ridden] a bike with square wheels. :: t Yesterday
    Last night Mum [sang|sing|singing|sung] to the new puppy. :: t Last night
    Last Monday we [took|take|taked|taken] the wrong bus home. :: t Last Monday
    An hour ago the queen [told|tell|telled|telling] us a secret. :: t An hour ago
    Yesterday the parrot [said|say|sayed|saying] a very rude word. :: t Yesterday
    Last night the campers [heard|hear|heared|hearing] a strange howl. :: t Last night`),
  lines(`
    The bag of marbles [is|are|am|be] under the couch. :: 1 bag
    The wheels on the old cart [are|is|am|be] square. :: + wheels
    One of the goats [is|are|am|be] wearing my scarf. :: 1 One
    The girl with the two parrots [is|are|am|be] my cousin. :: 1 girl
    The keys to the treasure chest [are|is|am|be] in the fish tank. :: + keys
    The dog with the muddy paws [has|have|having|are] a new bed. :: 1 dog
    The stickers on my lunch box [are|is|am|be] starting to peel. :: + stickers
    The bowl of cherries [is|are|am|be] nearly empty. :: 1 bowl
    The boats near the jetty [have|has|having|is] red sails. :: + boats
    The teacher of the twins [has|have|having|are] a pet tarantula. :: 1 teacher
    The ducks in the pond [were|was|is|am] louder than the band. :: + ducks
    The smell of the onions [was|were|are|am] very strong. :: 1 smell
    The door between the two rooms [was|were|are|am] locked. :: 1 door
    The lights on top of the tower [were|was|is|am] green last night. :: + lights
    The jar of buttons [was|were|are|am] too heavy to lift. :: 1 jar
    Ben opened the gate and [ran|runs|run|running] into the paddock. :: “Opened” is in the past, so the next action is in the past too: “ran”.
    When the music stopped, we all [froze|freeze|frozen|freezing]. :: “Stopped” is in the past, so we use “froze”.
    Grace grabbed her helmet and [rode|rides|ride|riding] to the park. :: “Grabbed” is in the past, so we use “rode”.
    Every morning the rooster crows and [wakes|woke|wake|waking] the whole street. :: “Crows” tells us it happens every morning, so we use “wakes”.
    The seal balances a ball and then [throws|threw|throw|throwing] it to us. :: “Balances” is happening now, so the next action matches it: “throws”.
    The lid fell off and the beans [went|go|goes|going] everywhere. :: “Fell” is in the past, so we use “went”.
    Every Friday we bake bread and [sell|sold|sells|selling] it at the market. :: “We bake” tells us it happens every Friday, so we use “sell”.
    Jack was tired, so he [went|goes|go|going] to bed early. :: “Was” is in the past, so we use “went”.
    The giant sneezed and [blew|blows|blow|blowing] the roof off. :: “Sneezed” is in the past, so we use “blew”.
    When it rains, the frogs [come|came|comes|coming] out to sing. :: “Rains” tells us it happens again and again, and “frogs” means more than one: “come”.
    Max always waves when he [sees|saw|see|seeing] our dog. :: “Always waves” tells us it happens again and again, so we use “sees”.
    I looked up and [saw|see|sees|seeing] a balloon shaped like a cow. :: “Looked” is in the past, so we use “saw”.
    The bell rang and everyone [stood|stands|stand|standing] up. :: “Rang” is in the past, so we use “stood”.
    She picked up the shell and [heard|hears|hear|hearing] the sea. :: “Picked” is in the past, so we use “heard”.
    After lunch we washed the plates and [dried|dry|dries|drying] them. :: “Washed” is in the past, so we use “dried”.`)],

  // Whole sentences without mistakes. language.js puts the mistakes in.
  end: {
    tells: lines(`
    The wombat is asleep in my tent.
    My goldfish likes to look at me.
    A crab walks sideways.
    The baby put her hat on the dog.
    We built a castle for the ants.
    Our bus has a squeaky door.
    The pirate lost his only sock.
    You can borrow my red pencil.
    They made soup out of mud.
    It is very dark inside the cave.
    Her kite got stuck on the roof.
    The moon looks like a banana tonight.
    Bees can dance.
    This rope is strong enough for two.
    Some birds sleep with one eye open.
    The dragon sneezed on the toast.
    He hid the map inside a hollow log.
    Sharks never run out of teeth.
    We saw a rainbow after the storm.
    Your shoelace is in the jam.
    The tall clown can juggle eggs.
    An emu ran beside our car.
    Three ducks sat in the bathtub.
    I can whistle like a bird.
    Grandpa snores like a tractor.
    That hat is too big for a frog.
    The paint is still wet.`),
    // Nobody could be asking these. The choices are . ? , because ! would fit too.
    calm: lines(`
    When the bell rang, we all lined up.
    What I like best is warm mango.
    Where the path ends, we built a tiny bridge.
    I know how to make a hat out of newspaper.
    When it rains, I like to count the drips.
    Please shut the gate so the goats stay in.
    How I lost my shoe is a long story.
    I will show you my wobbly tooth after lunch.
    Do not feed the magpies near the tent.
    What I need is a longer rope.`),
    asks: lines(`
    Where did the lizard go?
    Can a snail walk backwards?
    Who put a sock in the fridge?
    Do fish ever sleep?
    Why is the moon out in the daytime?
    Is there room for one more in the canoe?
    How do bees find their way home?
    Have you ever seen a purple crab?
    Which boot is yours?
    Did the egg hatch last night?`),
    // Calm questions. The choices are ! ? ,
    asksCalmly: lines(`
    What time does the pool open?
    How many legs does a crab have?
    What does a wombat eat?
    How old is your tortoise?
    What is the name of this bird?`),
    // The choices are ! ? , because a full stop would fit too.
    feels: lines(`
    What a huge whale that is!
    How tall you are now!
    What a mess the monkeys made!
    How quickly that snail moves!
    What big teeth you have!
    What a silly place to hide!
    How beautiful the stars are tonight!
    What a loud drum that is!
    How lucky we are!`),
    reports: lines(`
    Ruby asked if the soup was hot.
    The bus driver asked where we were going.
    The giant asked who was in his bed.
    My brother asked me how fish breathe.
    We asked the farmer if we could hold a chick.
    The new boy asked where the cat sleeps.
    Tom asked the zookeeper what wombats eat.
    The queen asked when the cake would be ready.
    I asked Grandma why her cat was wearing a hat.
    The teacher asked whose lizard it was.
    Sam asked how deep the pool was.
    They asked us which path went to the waterfall.
    Grace asked whether penguins have knees.
    The pilot asked if everyone was ready.
    The old man asked me how tall I was.
    The robot asked what a hug was.
    Mum asked who had eaten the last peach.
    The baby bear asked where his chair was.
    Jack asked the dentist if sharks need a toothbrush.
    My little sister asked why the moon was following us.
    We all asked when the rain would stop.
    Max asked how many stars there are.
    The shopkeeper asked which hat I liked.
    Emma asked if she could pat the snake.
    The pirates asked each other where the map was.
    Ben asked why the bread was green.`),
  },

  cap: [lines(`
    We gave *Ruby the biggest slice of melon.
    My friend *Jack can hop all the way home.
    Is *Emma hiding behind the curtain?
    The goat ate the hat that *Ben made.
    Please tell *Tom that his boots are on the roof.
    Yesterday *Grace found a blue feather.
    The magpie follows *Sam to the bus stop.
    Our coach says *Max is a very fast runner.
    There is a letter for *Ruby under the door.
    The puppy likes to sit on *Emma.
    Tom and *I made a raft out of bottles.
    My dog and *I share a blanket.
    Can *I try on the pirate hat?
    When it is hot, *I sleep in the tent.
    The parrot said that *I was noisy.
    The ducks run when *I clap.
    Do you think *I can fit in this box?
    Every night *I look for the first star.
    The fat cat next door is called *Pickles.
    Our pony is called *Biscuit.
    We named the lizard *Spike.
    The goldfish is called *Bubbles.
    Her pet snail *Turbo won the race.
    The class hamster is called *Noodle.
    His old dog *Rusty snores all day.
    They called the new calf *Daisy.
    The puppet with the big nose is called *Button.`),
  lines(`
    Next *July we will drive to *Darwin to see our ~cousins.
    The circus brings its ~tent to *Hobart every *November.
    On *Monday the ~class planted beans.
    My ~birthday is in *August.
    We take our ~books back on *Sunday.
    The *Sydney ferry was full of ~tourists.
    It is cold in *Canberra in *June, so pack a ~coat.
    Every *Tuesday we have soup for ~dinner.
    In ~summer we drive to *Melbourne.
    The ~puppets dance at six on *Friday.
    Whales swim past *Brisbane in ~winter.
    The longest ~day in *Perth is in *December.
    Our ~teacher was born in *London.
    We saw a ~crocodile near *Cairns last *April.
    My ~grandparents live in *Paris.
    The ~frogs get noisy again in *October.
    Last *Wednesday the ~dentist gave me a sticker.
    The ~lambs were born in *September.
    The ~train to *Sydney leaves on *Thursday.
    It is ~autumn here in *May.
    Every *Saturday we feed the ~ducks.
    The ~dragons in the *Melbourne parade were made of paper.
    We had a ~picnic on the first day of *January.
    Does it rain a lot in *Tokyo in ~summer?
    My ~uncle drove from *Perth to *Broome.
    The ~children get in free on *Thursday.
    The new ~baby is due in *February.`),
  lines(`
    *Bondi *Beach is a very busy ~beach.
    The *Yarra *River is a brown ~river.
    We climbed a ~mountain in the *Blue *Mountains.
    Quokkas live on *Rottnest *Island, a small ~island near Perth.
    The ~bridge we like best is the *Sydney *Harbour *Bridge.
    *Lord *Howe *Island is an ~island far out at sea.
    Black swans swim on the *Swan *River, a wide ~river in Perth.
    The *Great *Barrier *Reef is the biggest ~reef in the world.
    We camped at *Jervis *Bay, a quiet ~bay with white sand.
    *Mount *Everest is the tallest ~mountain.
    *Luna *Park is a ~park with rides.
    The longest ~street near us is *Banksia *Street.
    *Doctor *Grace is the ~doctor with the funny socks.
    *Captain *Ruby is the ~captain of our cardboard ship.
    I have one ~uncle, and his name is *Uncle *Tom.
    *New *Zealand is a ~country with two big islands.
    *Hong *Kong is a ~city with very tall buildings.
    The *Eiffel *Tower is a ~tower in Paris.
    *Lake *Eacham is a deep ~lake in an old volcano.
    *Cradle *Mountain is a ~mountain in Tasmania.
    *Phillip *Island is an ~island where penguins live.
    My funniest ~aunt is *Aunt *Emma.
    *Princess *Ruby was a ~princess who loved mud.
    *Taronga *Zoo is a ~zoo in Sydney.
    The *Indian *Ocean is the ~ocean near Perth.
    *King *Jack was a ~king with no shoes.
    *Magnetic *Island is an ~island with wild koalas.
    We saw a tree frog in the *Daintree *Rainforest, the oldest ~rainforest here.`)],

  // Only one word in the sentence may answer the question.
  class: [lines(`
    Tap the action word. >> The frog *leaps over puddles.
    Tap the action word. >> Grandma *knits long scarves.
    Tap the action word. >> My kite *flies very high.
    Tap the action word. >> The baby *throws her spoon.
    Tap the action word. >> Two ducks *swim past us.
    Tap the action word. >> The old car *rattles loudly.
    Tap the action word. >> A bee *lands on Jack.
    Tap the action word. >> Ruby *climbs the big rock.
    Tap the action word. >> The wolf *howls at night.
    Tap the action word. >> Our goat *eats socks.
    Tap the action word. >> Max *hides under the bed.
    Tap the action word. >> The rain *drips on my nose.
    Tap the action word. >> Fish *breathe under water.
    Tap the action word. >> The clown *juggles three eggs.
    Tap the naming word. >> Jump over the *puddle.
    Tap the naming word. >> Look under the *bed.
    Tap the naming word. >> The *spider is very hairy.
    Tap the naming word. >> Please open the *window.
    Tap the naming word. >> The *moon is round and bright.
    Tap the naming word. >> Sit on the soft *cushion.
    Tap the naming word. >> The *volcano is loud and hot.
    Tap the naming word. >> Run to the tall *tree.
    Tap the naming word. >> Is the *soup too salty?
    Tap the naming word. >> The *monster is tiny and shy.
    Tap the naming word. >> Stir the *honey in slowly.
    Tap the naming word. >> Never tickle a *crocodile.
    Tap the naming word. >> The *bridge is old and wobbly.
    Tap the naming word. >> Swim to the big *rock.`),
  lines(`
    Tap the describing word. >> The *muddy dog jumped on the couch. :: dog
    Tap the describing word. >> A *tiny crab sat on the rope. :: crab
    Tap the describing word. >> We heard a *strange noise in the shed. :: noise
    Tap the describing word. >> The pirate wore a *purple hat. :: hat
    Tap the describing word. >> Tom carried the *heavy bucket to the goats. :: bucket
    Tap the describing word. >> The soup was too *salty for the king. :: soup
    Tap the describing word. >> The *hungry seagull stole the chips. :: seagull
    Tap the describing word. >> The pillow is as *soft as a cloud. :: pillow
    Tap the describing word. >> Emma found a *broken shell near the rocks. :: shell
    Tap the describing word. >> The cave was *dark, so we turned back. :: cave
    Tap the describing word. >> The *sleepy koala fell off the branch. :: koala
    Tap the describing word. >> A *kind nurse found the tooth. :: nurse
    Which word describes the gate? >> The brown cow licked the *rusty gate. :: gate
    Which word describes the dragon? >> The *lazy dragon sat on a golden egg. :: dragon
    Which word describes the boots? >> The small boy wore *huge boots. :: boots
    Which word describes the river? >> The *wide river runs past a quiet town. :: river
    Which word describes the milk? >> Grace poured *cold milk into the blue cup. :: milk
    Which word describes the stairs? >> The old man climbed the *steep stairs. :: stairs
    Which word describes the spider? >> A *hairy spider lives in my new shoe. :: spider
    Which word describes the pillow? >> The wet puppy slept on a *clean pillow. :: pillow
    Which word describes the mountain? >> The brave girl looked at the *snowy mountain. :: mountain
    Which word describes the witch? >> The *grumpy witch lost her black cat. :: witch
    Which word describes the sand? >> Our bare feet sank into the *hot sand. :: sand
    Which word describes the car? >> A *fast car drove past the empty shop. :: car
    Which word describes the apple? >> The *rotten apple fell into the clean bucket. :: apple
    Which word describes the rope? >> The tall sailor pulled the *thick rope. :: rope
    Which word describes the kitten? >> The *shy kitten hid behind a large box. :: kitten`),
  lines(`
    Which word tells how Ben shut the gate? >> Ben *gently shut the old gate.
    Which word tells how the snail moved? >> The tiny snail moved *slowly up the wall.
    Which word tells how the lion roared? >> The hungry lion roared *loudly at the truck.
    Which word tells how Ruby held the egg? >> Ruby held the warm egg *carefully.
    Which word tells how the children waited? >> The children waited *patiently for the late bus.
    Which word tells how the rain fell? >> The cold rain fell *heavily on our tent.
    Which word tells how the princess ate? >> The princess *greedily ate the last green jelly.
    Which word tells how Jack answered? >> Jack *politely answered the grumpy troll.
    Which word tells how the stars shone? >> The stars shone *brightly above the dark forest.
    Which word tells how the team cheered? >> The small team cheered *wildly at the end.
    Which word tells how the fox crept? >> The clever fox crept *silently past the farmer.
    Which word tells how Grandpa sang? >> Grandpa sang *happily in the old car.
    Which word tells how the crab ran? >> The orange crab ran *sideways along the beach.
    Which word tells how the dog dug? >> The muddy dog dug *quickly beside the tall fence.
    Which word tells how Max whispered? >> Max whispered *nervously to his brave brother.
    Which word tells how the wind blew? >> The icy wind blew *fiercely all night.
    Which word tells how the bus climbed? >> The old bus *noisily climbed the steep hill.
    Which word tells when the egg hatched? >> The spotty egg hatched *yesterday near the warm lamp.
    Which word tells when the train leaves? >> The long train leaves *soon from the old station.
    Which word tells when you can open the present? >> You can open the big present *later.
    Which word tells when the circus comes? >> The famous circus comes here *tomorrow.
    Which word tells when Sam lost the tooth? >> Sam lost a wobbly tooth *today.
    Which word tells when the baby woke? >> The noisy baby woke *early and shouted happily.
    Which word tells when the owl will hunt? >> The grey owl will hunt silently *tonight.
    Which word tells when we should leave? >> We should pack quickly and leave *now.
    Which word tells when the baker gets up? >> The cheerful baker gets up *early to bake fresh bread.
    Which word tells when the teacher arrived? >> The new teacher arrived *yesterday with a noisy parrot.`)],

  // :: f, m = one woman or man, n = one thing, + = more than one, s = does the action, o = comes after this word, take = leave the other person out
  pron: [lines(`
    My aunt has a new boat. [She|He|It|They] is painting it pink. :: f aunt
    The king lost his crown. [He|She|It|They] was very cross. :: m king
    The boots are wet. [They|It|He|She] are full of rain. :: + boots
    The kite is stuck. [It|He|She|They] is at the top of the tree. :: n kite
    My brother can hop fast. [He|She|It|They] is practising for sports day. :: m brother
    The ducks found a big puddle. [They|It|He|She] were very happy. :: + ducks
    Grandma has a drum kit. [She|He|It|They] has lessons every Monday. :: f Grandma
    The soup is too hot. [It|They|He|She] has steam coming off it. :: n soup
    Ruby and Sam have a secret. [They|She|He|It] are hiding something. :: + Ruby and Sam
    The queen has a sore toe. [She|He|It|They] has to wear slippers. :: f queen
    My uncle is a baker. [He|She|It|They] gets up before the sun. :: m uncle
    The pancakes are ready. [They|It|He|She] smell like butter. :: + pancakes
    This torch is broken. [It|They|He|She] does not turn on. :: n torch
    The girl next door has a goat. [She|He|It|They] walks it to school. :: f girl
    The boy next to me is sad. [He|She|It|They] has lost his shoe. :: m boy
    The mice are in the kitchen. [They|It|He|She] are eating the cheese. :: + mice
    The train is late. [It|They|He|She] is stuck behind a cow. :: n train
    My mum fixes planes. [She|He|It|They] has a very big toolbox. :: f mum
    The stars are bright tonight. [They|It|He|She] look like tiny lamps. :: + stars
    The prince could not sleep. [He|She|It|They] was lying on a pea. :: m prince
    Our tent is very old. [It|They|He|She] has three holes in it. :: n tent
    My cousins live on a farm. [They|He|She|It] have their own pony. :: + cousins
    The witch opened her book. [She|He|It|They] was looking for a spell. :: f witch
    The biscuits are gone. [They|It|He|She] were on this plate. :: + biscuits
    My dad is up the ladder. [He|She|It|They] is saving the cat. :: m dad
    The clock is wrong. [It|They|He|She] is two hours slow. :: n clock
    Emma and Jack are in the canoe. [They|He|She|It] are going in circles. :: + Emma and Jack`),
  lines(`
    Grace and I built a raft. [We|Us|Them|Me] sailed it on the dam. :: s Grace and I
    The chicks were cold. Grandma wrapped [them|they|it|he] in a towel. :: o wrapped
    Ben and I were lost. A kind ranger helped [us|we|they|I]. :: o helped
    The twins are tired. [They|Them|Us|Him] ran all the way home. :: s The twins
    My brother is under the bed. Can you see [him|he|she|they]? :: o see
    Our aunt is coming. We made a cake for [her|she|he|they]. :: o for
    My friends and I were hungry. [We|Us|Them|Me] ate the whole watermelon. :: s My friends and I
    The goats got out. We chased [them|they|he|she] down the road. :: o chased
    I was hiding. Nobody could find [me|I|we|he]. :: o find
    We waved at the pilot, and she waved back at [us|we|they|he]. :: o at
    The ants found the jam. Now [they|them|us|him] are everywhere. :: s The ants
    My sister and I are wet. The dog shook water all over [us|we|they|I]. :: o over
    The boys lost their map. [They|Them|Him|Us] had to ask a wombat. :: s The boys
    Grandpa cannot reach the shelf. Please help [him|he|she|they]. :: o help
    Emma and I have a plan. [We|Us|Me|Them] will hide the drum. :: s Emma and I
    The queen is asleep. Do not wake [her|she|he|they]. :: o wake
    These socks smell. Please take [them|they|it|he] outside. :: o take
    I dropped my ice cream. The seagull looked at [me|I|we|she]. :: o at
    Sam and Ruby are late. [They|Them|Us|Her] missed the bus. :: s Sam and Ruby
    The bees are busy. Do not bump [them|they|he|she]. :: o bump
    My team and I won. [We|Us|Them|Me] jumped up and down. :: s My team and I
    My uncle has a trumpet. [He|Him|Her|Them] plays it in the bath. :: s My uncle
    The monkeys wanted our lunch. We gave [them|they|he|she] one banana. :: o gave
    Tom and I are on the top bunk. Mum cannot see [us|we|they|I]. :: o see
    The princess was bored. [She|Her|Him|Them] climbed out of the window. :: s The princess
    My cousins have a new puppy. [They|Them|Him|Us] named it Pickles. :: s My cousins
    The giant was lonely, so the mice sang to [him|he|she|they]. :: o to`),
  lines(`
    Ruby and [I|me|my|us] made a den out of sheets. :: take Ruby and | I made a den
    The clown threw a pie at Sam and [me|I|my|we]. :: take Sam and | threw a pie at me
    My sister and [I|me|my|us] share one umbrella. :: take My sister and | I share one umbrella
    Mum read the last chapter to Jack and [me|I|my|we]. :: take Jack and | read the last chapter to me
    Max and [I|me|my|us] found a fossil in the creek. :: take Max and | I found a fossil
    The pony followed Grace and [me|I|my|we]. :: take Grace and | The pony followed me
    Emma and [I|me|my|us] can hear the drums. :: take Emma and | I can hear the drums
    There is no room for Tom and [me|I|my|we] in the boat. :: take Tom and | no room for me
    Dad and [I|me|my|us] painted the fence green. :: take Dad and | I painted the fence
    The girl [who|which|what|where] won the race is my neighbour. :: The “girl” is a person, so we use “who”.
    This is the drum [which|who|what|where] woke the baby. :: The “drum” is a thing, not a person, so we use “which”.
    I know a man [who|which|what|when] can juggle five oranges. :: The “man” is a person, so we use “who”.
    We live in a house [which|who|what|when] has a round door. :: The “house” is a thing, not a person, so we use “which”.
    The boy [who|which|what|where] sits beside me hums all day. :: The “boy” is a person, so we use “who”.
    Here is the key [which|who|what|when] opens the red chest. :: The “key” is a thing, not a person, so we use “which”.
    The nurse [who|which|what|where] fixed my arm told me a joke. :: The “nurse” is a person, so we use “who”.
    She wore shoes [which|who|what|where] squeaked with every step. :: The “shoes” are things, not people, so we use “which”.
    The pirate [who|which|what|when] buried the gold forgot the place. :: The “pirate” is a person, so we use “who”.
    What does “them” mean here? [eggs|basket|Tom] >> Tom put the eggs in a basket and carried *them home. :: “Them” means more than one, and Tom carried the eggs.
    What does “them” mean here? [shoes|Ruby|cousin] >> The shoes were too small, so Ruby gave *them to her cousin. :: “Too small” tells us why Ruby gave the shoes away.
    What does “it” mean here? [cat|mat|fire] >> The cat sat on the mat beside the fire, and then *it began to purr. :: “Purr” tells us. Only the cat can purr.
    What does “it” mean here? [juice|glass|Jack] >> Jack poured the juice into a glass and drank *it. :: “Drank” tells us. You can drink juice, but not a glass.
    What does “they” mean here? [ducks|children|corn] >> The children fed the ducks some corn, and then *they flew away. :: “Flew” tells us. Ducks can fly, but children cannot.
    What does “it” mean here? [vase|rug|Grace] >> Grace dropped the vase on the rug and *it smashed. :: “Smashed” tells us. A vase can smash, but a rug cannot.
    What does “them” mean here? [hats|monkeys|tourists] >> The monkeys stole the hats from the tourists and put *them on. :: “Put on” tells us. You put on hats.
    What does “they” mean here? [pigs|farmer|mud] >> The farmer washed the pigs, but *they rolled in the mud again. :: “They” means more than one, and the pigs rolled in the mud.
    What does “them” mean here? [berries|boys|home] >> The boys picked the berries and ate *them on the way home. :: “Ate” tells us. The boys ate the berries.
    What does “it” mean here? [branch|bus|road] >> The bus hit a branch on the road, and *it snapped. :: “Snapped” tells us. A branch can snap, but a bus cannot.
    What does “it” mean here? [cake|oven|Emma] >> Emma took the cake out of the oven when *it was golden. :: “Golden” tells us. A cake turns golden when it is ready.`)],

  // The first level has a picture. Before >>: the big thing, then who is where. The first one is the one in the sentence.
  // :: d day, m month, s season, y year, c clock time, p part of the day. For level 3 the words that belong together.
  prep: [lines(`
    table, cat under, ball on >> The cat is resting [under|on|in|next to] the table.
    table, mouse on, ball under >> A mouse is dancing [on|under|next to|in] the table.
    table, book next to, cat on >> I left my book [next to|on|under|in] the table.
    table, hat under, book on >> Dad cannot find his hat. It is [under|on|next to|in] the table.
    box, cat in, hat next to >> The cat fits perfectly [in|on|under|next to] the box.
    box, frog on, ball next to >> The frog is singing [on|in|under|next to] the box.
    box, book next to, mouse on >> Look for the book. It is [next to|in|on|under] the box.
    basket, mouse in, hat next to >> There is a mouse [in|on|under|next to] the picnic basket.
    basket, ball next to, cat in >> The ball does not fit in. It is [next to|in|on|under] the basket.
    bucket, crab in, shell next to >> A crab is hiding [in|on|under|next to] the bucket.
    bucket, shell next to, crab in >> The best shell is [next to|in|under|on] the bucket.
    bed, cat on, mouse under >> The cat is stretched out [on|under|next to|between] the bed.
    bed, mouse under, cat on >> The mouse feels safe [under|on|next to|between] the bed.
    bed, hat next to, mouse on >> My hat landed [next to|on|under|between] the bed.
    stool, bird on, ball under >> The bird is showing off [on|under|next to|between] the stool.
    stool, ball under, bird on >> The ball is stuck [under|on|next to|between] the stool.
    stool, cat next to, bird on >> The cat wants to catch the bird. The cat is [next to|under|on|between] the stool.
    log, frog on, mouse next to >> The frog is sunbaking [on|under|next to|in] the log.
    log, mouse next to, frog on >> The mouse is waiting [next to|on|under|in] the log.
    umbrella, cat under, ball next to >> The cat is keeping cool [under|on|next to|in] the umbrella.
    umbrella, bird on, cat under >> A bird is sitting [on|under|next to|in] the umbrella.
    umbrella, mouse next to, frog under >> The mouse likes the sun. It is [next to|under|on|in] the umbrella.
    boat, frog in, crab next to >> The frog is sailing [in|under|next to|between] the boat.
    boat, crab next to, frog in >> The crab is swimming [next to|in|under|on] the boat.
    boat, bird in, frog next to >> The bird has the best seat [in|under|next to|between] the boat.
    bridge, cat on, frog under >> The cat is walking [on|under|next to|in] the bridge.
    bridge, frog under, cat on >> The frog is resting in the shade [under|on|next to|in] the bridge.
    rocks, crab between, bird on >> The crab is stuck [between|on|under|above] the rocks.
    rocks, bird on, crab between >> The bird is standing [on|under|in|between] one of the rocks.`),
  lines(`
    Our swimming lesson starts [at|on|in|to] nine o’clock. :: c
    The fun run is [on|in|at|to] Saturday. :: d
    My baby brother was born [in|on|at|to] June. :: m
    We eat mangoes [in|on|at|to] summer. :: s
    Owls wake up [at|on|in|to] night. :: We say “at night”, but “in the morning”.
    I lost my first tooth [on|in|at|to] the last day of term. :: d
    Grandpa has a nap [in|on|at|to] the afternoon. :: p
    The moon looked huge [on|in|at|to] Friday night. :: d
    We plant the beans [in|on|at|to] spring. :: s
    The ferry leaves [at|on|in|to] half past two. :: c
    The shop opens again [on|in|at|to] Monday morning. :: d
    This bridge was built [in|on|at|to] 1932. :: y
    The bell rings [at|on|in|to] noon. :: c
    We stayed in the tent [for|at|to|since] three nights. :: “Three nights” is how long we stayed, so we use “for”.
    It has been raining [since|for|in|to] Monday. :: “Monday” is when the rain started, so we use “since”.
    Put on your helmet [before|after|until|during] you ride your bike. :: The helmet comes first and the ride comes next, so we use “before”.
    We dried our hair [after|before|until|during] we got out of the pool. :: The pool came first and the towel came next, so we use “after”.
    The party is [on|in|at|to] the second of May. :: d
    Snow falls here [in|on|at|to] July. :: m
    My alarm goes off [at|on|in|to] six every morning. :: c
    The market is only open [on|in|at|to] Sundays. :: d
    Bats fly home [at|in|of|to] sunrise. :: c
    The grass is wet [in|on|at|to] the morning. :: p
    The beach was busy [on|in|at|to] New Year’s Day. :: d
    We can play outside [until|since|on|in] it gets dark. :: We stop when “it gets dark”, so we use “until”.
    The cake will be ready [in|on|to|since] ten minutes. :: “Ten minutes” is how long we still wait, so we use “in”.
    The circus will be here [in|on|at|to] two weeks. :: “Two weeks” is how long we still wait, so we use “in”.
    I always read a story [at|on|in|to] bedtime. :: c`),
  lines(`
    We had to wait [for|at|to|of] the goats to cross. :: wait for
    Please listen [to|at|of|with] the story. :: listen to
    Who will look [after|of|with|on] the chickens this weekend? :: look after
    Ruby is very good [at|in|on|to] whistling. :: good at
    The giant is afraid [of|from|to|with] mice. :: afraid of
    This jar is full [of|with|from|by] buttons. :: full of
    Everyone laughed [at|of|to|for] the funny hat. :: laugh at
    That red scooter belongs [to|for|at|of] Max. :: belong to
    Thank you [for|of|at|to] the lovely drawing. :: thank you for
    I agree [with|to|of|at] you about the spiders. :: agree with
    We are proud [of|for|at|with] our sandcastle. :: proud of
    My little sister is scared [of|from|to|with] the vacuum cleaner. :: scared of
    Hurry, or we will be late [for|of|on|by] the puppet show. :: late for
    Sam looked everywhere [for|at|of|to] his lost shoe. :: look for
    Are you interested [in|on|at|of] volcanoes? :: interested in
    The baby is smiling [at|to|into|of] the duck. :: smile at
    This town is famous [for|of|with|at] its giant pineapple. :: famous for
    Be kind [to|at|of|on] the new puppy. :: kind to
    I asked [for|to|of|at] a bigger spoon. :: ask for
    We took care [of|for|at|to] the sick bird. :: take care of
    The pirate dreams [of|at|to|with] gold. :: dream of
    My cousin is allergic [to|from|at|of] peanuts. :: allergic to
    Emma shares a tent [with|to|of|at] her cousin. :: share with
    Can I borrow a pencil [from|of|at|by] you? :: borrow from
    Jack is thinking [about|at|to|from] his holiday. :: think about
    Do not point [at|of|for|into] the sleeping guard. :: point at
    The cat is hiding [from|of|at|to] the dog. :: hide from
    Say sorry [to|at|of|from] the snail. :: say sorry to`)],
};

if (typeof module !== 'undefined') module.exports = LANGUAGE_DATA;
