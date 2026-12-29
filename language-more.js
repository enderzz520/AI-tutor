// More sentences for language.js, in the same form as in language-data.js, and a fourth level for the kinds that tests ask most.
// They are added to the old lists here. exam.html does not load this file, so a monthly test that is half done keeps its questions.
if (typeof module !== 'undefined') Object.assign(globalThis, { LANGUAGE_DATA: require('./language-data.js') });
if (typeof lines === 'undefined') globalThis.lines = text => text.trim().split('\n').map(l => l.trim()); // in Node every file has its own names
const LANGUAGE_MORE = {
  spfind: [lines(`
    The *goat put its head through my kite.
    We rowed across the *lake in a bathtub with oars.
    A very muddy *sheep walked into the school library today.
    I hid on the toy *train until the goose went away.
    The *snail left a shiny line across my homework.
    My uncle can balance a *spoon on his nose.
    The clown threw a *cream pie at the king.
    The mermaid brushed her *teeth with a tiny fish.
    Nobody can *sleep when Grandpa plays the trumpet.
    The king spread jam on his *brown shoes instead of his toast.
    The dragon burnt his own *tail when he sneezed.
    The *clown forgot his red nose on the bus.
    The magpie took my *green sock and flew away with it.
    The pirate tied his *boat to the leg of a giraffe.
    My brother won a *game of cards against the robot.
    There is a bike *chain in my bed and nobody knows why.
    The *crown was so heavy that the king had a nap.
    Our dog can *shake hands with both front paws.
    We used a *bucket to fill the pool for the ducks.
    The baby put a green *leaf in her porridge.
    A cheeky *duck sat down in the front row.
    The *moon looked like a slice of melon last night.`),
  lines(`
    Our dog *chased the big red balloon around the yard.
    Tom *slipped on the jelly and landed in the pond.
    The rabbit was *skipping around the kitchen in a tiny hat.
    We *planted a lemon seed inside an old boot.
    The *puppies chewed every left shoe in the house.
    Grandma was *baking bread when the goat walked in.
    The *ladies in the band all played the tuba.
    He *grabbed the rope just before the raft floated away.
    We were *sitting on a log that began to move.
    The *cherries rolled off the table and under the fridge.
    The baby *copied everything that the parrot said.
    Two *fairies were arguing about who had the best wand.
    She was *riding a donkey to meet the tooth fairy.
    The magician *tapped the hat and out came a pigeon.
    We *hurried past the cave because something was snoring inside.
    The emu was *dragging our picnic rug along the beach.
    The mice carried tiny *loaves of bread up the stairs.
    I was *grinning even though my tooth had just come out.
    The *ponies wore ribbons and looked rather grumpy about it.
    Max *hugged the tree when the ground began to shake.`),
  lines(`
    We had a *special cake with a volcano on the top.
    The *animal next door is a llama that thinks it is a dog.
    My *neighbour keeps a pet turkey in her front garden.
    Nobody could *believe that the smallest dog had won the race.
    The museum has a *collection of more than nine hundred spoons.
    We need a *hammer to fix the treehouse before it rains.
    The *temperature inside the tent was warmer than a sauna.
    A clever *squirrel undid the zip on my backpack.
    The road was closed *because a family of ducks was crossing.
    The people at the *station waved at the steam train.
    The *picture on the wall winked at me when I sneezed.
    The explorer wrote a *message and pushed it into a bottle.
    The *middle bear found his chair tipped upside down again.
    The *furniture in the giant’s house was as tall as trees.
    We heard a *terrible noise, but it was only Grandpa singing.
    There were *enough pancakes for us and for the whole band.
    The *famous singer lost her voice before the big show.
    My *shoulder was sore after I carried the wet dog home.
    The *circle of mushrooms looked like seats for tiny people.
    The *captain steered the ship around a sleeping whale.`),
  lines(`
    When the storm was over, we found our *umbrella hanging from the very top of the flagpole.
    The museum guide told us that the *dinosaur in the hall had teeth as long as bananas.
    Although the *crocodile looked as if it was asleep, one yellow eye was watching our boat.
    My grandfather still has the *camera that he bought when he was only ten years old.
    The bus driver was so *surprised by the emu on the back seat that she forgot to stop.
    If you climb to the top of the tower, you can see the *hospital where I was born.
    The scientist wrote down the *temperature of the water before she let the turtles go.
    It was so *dangerous to cross the flooded bridge that the police closed the whole road.
    The *astronaut waved through the window, but nobody on the ground could see her.
    We planned a party for Grandma, but the parrot told her about the *surprise before lunch.
    After three days of rain, our *neighbour floated past the window in a blue canoe.
    The *vegetables that my class grew behind the shed won first prize at the show.
    The *elephant at the front of the parade stopped to eat the mayor’s flowers.
    Nobody in my *family will admit who left the hose running all night.
    The *different sounds that came from the cave made all of us walk a bit faster.
    My *favourite part of the camp was when the teacher fell out of her hammock.
    Before you open the box, you should *believe me when I say that it bites.
    The girl who sits beside me brought an *interesting fossil that she found near the creek.
    The *chocolate that I was saving for later has melted all over my library book.
    The *library was so quiet that we could hear a moth walking across the page.
    The boy with the longest *shoelaces tripped over them twice before the race had even begun.
    Our *holiday by the sea was cut short when a seagull stole the car keys.
    The *enormous pumpkin rolled off the truck and followed us all the way down the hill.
    We had to *remember the secret word before the guard would lower the bridge.
    The *lightning lit up the whole valley, and for a second the night looked like day.
    The *creature in the story had the feet of a duck and the voice of a lion.
    Every year the *village holds a race for people who are dressed as fruit.
    The *mysterious parcel on the doorstep was humming a tune that I almost knew.
    The *butterflies that hatched in our classroom flew out of the window before the bell rang.
    We walked *quietly past the giant, but then the baby dropped her rattle.
    The *explorer took off his helmet because a bee had flown in through the gap.
    The *engineer who built the bridge crossed it first, with her cat on a lead.
    The *hammer was so heavy that two people had to carry it up the ladder.
    We could not open the gate *because a very large pig was asleep against it.
    A *spider had made its web across the door, so we climbed in through the window.
    The *people who live on the hill can see the whale before anybody else does.
    When the *teacher opened the piano, a family of mice ran out of it.
    The *doctor listened to my chest and said that she could hear a song in there.
    Our old *computer makes a noise like a sheep when we switch it on.
    My *shoulder still hurts from the day when I carried the pumpkin home.
    The *station was empty, but a cup of hot tea was standing on the bench.
    Everybody in the *middle of the row had to stand up when the giant came in late.
    The *squirrel hid so many nuts in my boot that I could not put it on.
    The *message inside the bottle said that somebody needed more biscuits.
    We drew a *circle on the grass so that the balloon would know where to land.
    The *captain of the other team shook my hand and gave me half of his orange.
    There was a *terrible smell in the bus until we found the old fish sandwich.
    The *monster under the bridge only wanted somebody to play cards with.
    My uncle has a *collection of clocks, and all of them show a different time.
    I drew a *picture of my grandmother, but she said that it looked like the dog.`)],

  verb: [lines(`
    The spiders [are|is|am|be] having a party in the shed. :: + spiders
    My nose [is|are|am|be] colder than a penguin’s feet. :: 1 nose
    The parrot [has|have|having|are] a rude word for every visitor. :: 1 parrot
    Our gumboots [are|is|am|be] full of tadpoles. :: + gumboots
    The witches [have|has|having|is] a rocket instead of a broom. :: + witches
    I [am|is|are|be] the only one who likes cold porridge. :: w I
    The sheep in this photo [is|are|am|be] standing on its own. :: “Its own” tells us there is just one sheep, so we use “is”.
    Max and Emma [have|has|having|is] jam on their elbows. :: + Max and Emma
    The scarecrow [has|have|having|are] a nest in his pocket. :: 1 scarecrow
    The pancakes [are|is|am|be] stuck to the ceiling. :: + pancakes
    You [are|is|am|be] standing on the cat’s tail. :: w you
    This sandwich [has|have|having|are] sand in it. :: 1 sandwich
    The penguins [are|is|am|be] sliding on their tummies. :: + penguins
    We [have|has|having|is] a secret door behind the bookcase. :: w we
    The volcano [is|are|am|be] making a rumbling sound. :: 1 volcano
    Those socks [have|has|having|is] holes for all ten toes. :: + socks
    The babies [are|is|am|be] all crying at once. :: + babies
    The lion [has|have|having|are] a thorn in its paw. :: 1 lion
    They [are|is|am|be] building a boat out of milk bottles. :: w they
    My shadow [is|are|am|be] taller than Dad this evening. :: 1 shadow
    Lizards [have|has|having|is] tails that can grow back. :: + Lizards
    The ice cream van [has|have|having|are] a flat tyre. :: 1 van`),
  lines(`
    Last night a bat [flew|fly|flyed|flown] in through the bathroom window. :: t Last night
    Yesterday the goat [wore|wear|weared|worn] my best hat to the show. :: t Yesterday
    This morning I [woke|wake|waked|waking] up with a frog on my pillow. :: t This morning
    Last week we [caught|catch|catched|catching] a cold from the snowman. :: t Last week
    Long ago a giant [slept|sleep|sleeped|sleeping] in this valley. :: t Long ago
    Yesterday Dad [drove|drive|drived|driven] all the way with the handbrake on. :: t Yesterday
    Last Friday Emma [won|win|winned|winning] a goldfish at the fair. :: t Last Friday
    An hour ago the ducks [were|was|is|are] in the bathtub. :: “An hour ago” is in the past, and “ducks” means more than one, so we use “were”.
    Last summer the creek [was|were|is|are] completely dry. :: “Last summer” is in the past, and there is one creek, so we use “was”.
    Yesterday the baby [threw|throw|throwed|thrown] her peas at the postman. :: t Yesterday
    Last night we [built|build|builded|building] a tent out of blankets. :: t Last night
    Two weeks ago Jack [lost|lose|losed|losing] his other front tooth. :: t Two weeks ago
    Yesterday the monkey [hid|hide|hided|hidden] my sandwich up a tree. :: t Yesterday
    Last term our school [bought|buy|buyed|buying] six noisy chickens. :: t Last term
    This morning the cat [sprang|spring|springed] onto the table. :: t This morning
    Last Monday Grace [taught|teach|teached|teaching] her dog to shake hands. :: t Last Monday
    Yesterday the clown [stuck|stick|sticked|sticking] a feather on his nose. :: t Yesterday
    Last winter we [dug|dig|digged|digging] a tunnel through the snow. :: t Last winter
    A minute ago the balloon [burst|bursts|bursted|bursting] with a loud bang. :: t A minute ago
    Yesterday Sam [forgot|forget|forgetted|forgotten] his lunch, so we shared mine. :: t Yesterday
    Last night the wind [shook|shake|shaked|shaken] every window in the house. :: t Last night
    Last Tuesday the twins [ran|run|runned|running] a lemonade stall. :: t Last Tuesday`),
  lines(`
    The bucket of worms behind the shed [is|are|am|be] for the fish. :: 1 bucket
    The children in the back row [have|has|having|is] the best view of the whale. :: + children
    The noise from the drums next door [was|were|are|am] shaking our windows. :: 1 noise
    One of my slippers [has|have|having|are] a mouse asleep in it. :: 1 One
    The boxes under Grandpa’s bed [are|is|am|be] full of old comics. :: + boxes
    The lady with the seven dogs [was|were|are|am] walking all of them at once. :: 1 lady
    The feathers on the pirate’s hat [were|was|is|am] bright green. :: + feathers
    One of the balloons [is|are|am|be] lifting my little brother off the ground. :: 1 One
    Each of the penguins [has|have|having|are] a number on its flipper. :: 1 Each
    The boy between the two giants [is|are|am|be] standing on a ladder. :: 1 boy
    Ruby shut her eyes and [made|makes|make|making] a wish. :: “Shut” is matched by “made”: both happened already.
    The crab waved its claws and [ran|runs|run|running] sideways under a rock. :: “Waved” is in the past, so we use “ran”.
    Every winter the bears find a cave and [sleep|slept|sleeps|sleeping] until spring. :: “Every winter” tells us it happens again and again, and “bears” means more than one: “sleep”.
    Whenever the phone rings, our parrot [says|said|say|saying] hello first. :: “Whenever” tells us it happens again and again, so we use “says”.
    Tomorrow the class [will paint|painted|has painted|painting] the old bus yellow. :: “Tomorrow” has not come yet, so we use “will paint”.
    Next week my cousins [will bring|brought|have brought|bringing] their pet snake. :: “Next week” has not come yet, so we use “will bring”.
    The dentist smiled and [gave|gives|give|giving] me a sticker with a tooth on it. :: “Smiled” is in the past, so we use “gave”.
    I have [eaten|ate|eat|eating] all the crusts, so can I have a biscuit? :: After “have”, we use “eaten”, not “ate”.
    The geese have [flown|flew|fly|flying] over our house every day this week. :: After “have”, we use “flown”, not “flew”.
    The dog has [hidden|hid|hide|hiding] a bone in my bed again. :: After “has”, we use “hidden”, not “hid”.`),
  lines(`
    The box of old photos that Grandma keeps under the stairs [is|are|am|be] covered in dust. :: 1 box
    The ducks that live on the pond behind our school [have|has|having|is] learnt to open lunch boxes. :: + ducks
    The boy who sits behind the twins [has|have|having|are] a lizard in his pencil case. :: 1 boy
    The lights along the edge of the old jetty [were|was|is|am] left on all night. :: + lights
    The sound of a hundred frogs in the creek [was|were|are|am] louder than our television. :: 1 sound
    Neither of the two clowns [has|have|having|are] remembered to bring a nose. :: “Neither” means not one and not the other, so it goes with “has”.
    Each of the pancakes on the plates [has|have|having|are] a smiley face made of berries. :: 1 Each
    Everyone who came to the three concerts [was|were|are|am] given a paper crown. :: “Everyone” goes with the same verb as one person, so we use “was”.
    The feathers that fell from the eagle’s nest [are|is|am|be] longer than my arm. :: + feathers
    One of the horses near the wooden gates [is|are|am|be] eating the farmer’s hat. :: 1 One
    The queen, with her nine noisy puppies, [was|were|are|am] blocking the whole path. :: “Queen” is who the sentence is about. She is just one, so we use “was”.
    The keys that open the gate to the secret garden [were|was|is|am] hanging on the scarecrow. :: + keys
    A basket of eggs, still warm from the hens, [was|were|are|am] waiting on the step. :: 1 basket
    The teacher, together with all her students, [has|have|having|are] planted a tree. :: “Teacher” is who the sentence is about. She is just one, so we use “has”.
    The cracks in the wall beside the front door [have|has|having|is] been there for years. :: + cracks
    By the time we reached the station, the last train had already [gone|went|go|going]. :: After “had”, we use “gone”, not “went”.
    If you had shaken the bottle, it would have [sprayed|spray|sprays|spraying] everywhere. :: After “would have”, we use “sprayed”.
    The puppy that we found last winter has [grown|grew|grow|growing] bigger than the couch. :: After “has”, we use “grown”, not “grew”.
    I have never [seen|saw|see|seeing] a cow climb the steps of a library before. :: After “have”, we use “seen”, not “saw”.
    The song that the campers had [sung|sang|sing|singed] was still stuck in my head on Monday. :: After “had”, we use “sung”, not “sang”.
    When Tom opened the lid, dozens of moths flew out and [filled|fill|fills|filling] the room. :: “Opened” and “flew” are in the past, so we use “filled”.
    As soon as the giant falls asleep, the mice creep out and [tie|tied|ties|tying] his shoelaces together. :: “Falls” and “creep” are about now, and “mice” means more than one: “tie”.
    While we were waiting for the ferry, a pelican [stole|steals|steal|stealing] Dad’s hot chips. :: “Were waiting” is in the past, so we use “stole”.
    Once the paint is dry, we [will hang|hung|hangs|hanging] the picture above the piano. :: The paint is not dry yet, so this has not happened: “will hang”.
    The magician who pulled rabbits from a hat last week now [pulls|pulled|pull|pulling] hats from a rabbit. :: “Now” tells us about today, and there is one magician, so we use “pulls”.
    Yesterday the captain checked the map, turned the wheel and [steered|steers|steer|steering] us past the rocks. :: “Checked” and “turned” are in the past, so we use “steered”.
    The number of ants in our kitchen [is|are|am|be] getting bigger every day. :: 1 number
    My brother and the girl from next door [are|is|am|be] building a raft with my bed. :: + My brother and the girl
    The boots that the giant left outside the cave [are|is|am|be] big enough to sleep in. :: + boots
    Nobody in the three front rows [was|were|are|am] ready for the giant water balloon. :: “Nobody” goes with the same verb as one person, so we use “was”.
    The baby has [drunk|drank|drink|drinking] all the milk that we left out for the cat. :: After “has”, we use “drunk”, not “drank”.
    Although the clown fell off his bike twice, he [got|gets|get|getting] up and bowed each time. :: “Fell” and “bowed” are in the past, so we use “got”.`)],

  end: {
    tells: lines(`
    A possum has moved into our roof.
    My sandwich tastes like the beach.
    The robot is learning to knit.
    Our cat is scared of cucumbers.
    There is a boot in the letterbox.
    The snowman wore my scarf all week.
    Pelicans can carry fish in their beaks.
    Someone has drawn a beard on the king.
    We raced our snails along the path.
    The giant used a tree as a toothbrush.
    My uncle can play two flutes at once.
    The goat ate the tickets to the show.
    This puddle is deeper than it looks.
    The octopus shook hands with everyone.
    Her bike sounds like an angry duck.
    The scarecrow has better shoes than Dad.
    We made a slide out of cardboard.
    His pocket is full of sticky shells.
    The pig won first prize for singing.
    Your kite is on top of the bus.
    A bee landed on my ice cream.
    The band marched right through our picnic.
    Dad put salt in his tea by mistake.
    That cloud is shaped like a teapot.`),
    calm: lines(`
    When the moon is full, our dog sings.
    What the parrot said made Grandma blush.
    Where we camped, the mud was up to my knees.
    How the cow got onto the roof is still a mystery.
    Please put the snake back in its box.
    Who won the race does not matter to me.
    Why the clown was crying was a secret.`),
    asks: lines(`
    Whose false teeth are in this glass?
    Did you hear that croak?
    Are those my socks on the dog?
    When will the paint be dry?
    Could a mouse ride on a tortoise?
    Has anyone seen my other glove?
    Where do the ducks go at night?
    Can you hear the rain on the roof?
    Who left the gate open?
    Why does my soup smell like socks?
    Is that your kite in the tree?
    How did the frog get into my hat?
    Have you fed the chickens yet?
    Which way is the library?
    Did anybody see a small grey donkey?
    When does the last bus leave?
    What are you hiding behind your back?
    Do snails have teeth?
    Will the ice hold a penguin?
    Whose muddy boots are these?
    Are we nearly at the beach?
    Does your robot like toast?`),
    asksCalmly: lines(`
    How long does it take to boil an egg?
    What do you call a baby goat?
    How far is it to the lighthouse?
    What colour is a ripe plum?
    How many eggs are in the nest?
    What time does the baker get up?`),
    feels: lines(`
    What a clever dog you are!
    How funny that hat looks!`),
    reports: lines(`
    Tom asked if he could keep the spider.
    The vet asked what our goat had eaten.
    We asked the captain how far away the island was.
    Ruby asked whether the cake was meant to be blue.
    The guard asked who had rung the bell.
    My cousin asked why I was wearing two hats.
    Dad asked which of us had fed the ducks his lunch.
    The ghost asked if we were scared.
    Emma asked how you say hello to a horse.
    The baker asked what kind of cake a dragon likes.
    I asked the clown where he bought his shoes.
    The coach asked whether we had stretched.
    Grandma asked when the noise would stop.
    The wizard asked who had borrowed his wand.
    Max asked how the ship got into the bottle.
    The nurse asked if my arm still hurt.
    We asked Jack why there was a snail on his ear.
    The bear asked who had broken the smallest chair.
    Sam asked what was inside the parcel.
    The farmer asked which gate we had left open.
    My sister asked if clouds taste like cotton wool.
    The judge asked whose pumpkin was the heaviest.
    Grace asked how long an elephant sleeps.
    The driver asked where the bus stop had gone.
    Ben asked whether worms get cold.`),
    // Level 4: two marks. Two sentences, or a comma and the mark at the end.
    both: lines(`
    Did you hear that thump? | The possum is back on the roof.
    I asked Max where the rake was. | Did he hear me?
    Why is the cat wet? | It was asleep a minute ago.
    We wondered who had eaten the cake. | Was it the dog?
    Can you hold my snake for a moment? | I need to tie my shoelace.
    Dad asked how the paint got on the ceiling. | Nobody said a word.
    What the wizard needs is a new wand. | Do you know where to buy one?
    Is that your boot in the tree? | I wonder how it got there.
    Grandma asked if we were hungry. | We had already found the biscuits.
    Where does this tunnel go? | The map does not show it.
    I know why the goat is smiling. | Have you seen my sandwich?
    How the frog got into the jug is a puzzle. | Who left the lid off?
    Who drew a moustache on the queen? | The guards would like to know.
    The pilot asked who wanted the window seat. | Are you brave enough?
    Have the pancakes landed yet? | Tom threw them very high.
    Please ask the lifeguard when the pool closes. | Is it at six?`),
    comma: lines(`
    When the lights went out, | who screamed first?
    If a snail loses its shell, | can it grow a new one?
    After the parrot escaped, | where did you find it?
    When the cake fell on the floor, | did the dog get there before you?
    If the bridge is closed, | how will we cross the river?
    Before you jumped in, | did you check for crabs?
    When the band stopped playing, | why did the goat keep dancing?
    If everyone is here, | whose shoes are those?
    While we were asleep, | who tied our shoelaces together?
    When the lift broke, | did you carry the piano up the stairs?
    When the giant sneezed, | how far did your tent fly?
    If it snows tonight, | will the school be closed?
    After you fed the ducks, | what happened to your lunch box?
    When it started to rain, | did the ants stop their picnic?
    When the tide comes in, | where do the crabs hide?
    If the soup is cold, | why is it steaming?`),
  },

  cap: [lines(`
    The pelican stole *Ruby’s best sandwich.
    My baby sister calls *Jack a banana.
    Have you told *Grace about the tadpoles?
    The snowman looks a bit like *Ben.
    On the bus *Emma sat next to a chicken.
    The robot will only dance with *Tom.
    Dad gave *Max the drum by mistake.
    We hid *Sam in the washing basket.
    Can *Ruby hold the end of the snake?
    The clown squirted water at *Grace.
    My shadow and *I had a race.
    The goose hissed when *I sang.
    Tomorrow *I will teach the cat to swim.
    May *I ride on the front of the raft?
    The baby laughs whenever *I sneeze.
    Yesterday *I left my boots on the roof.
    Our noisy rooster is called *Trumpet.
    She named her pet rock *Gary.
    The slowest horse was called *Rocket.
    The puppy they chose is called *Waffles.
    A pig called *Pudding won the prize.
    The farmer calls his tractor *Bertha.
    My aunt has a parrot named *Captain.`),
  lines(`
    The snow in *Canberra last *July covered our ~letterbox.
    On *Friday a ~goat got onto the *Hobart ferry.
    My ~cousin from *Cairns brought us a coconut in *May.
    Every *Wednesday the ~baker gives us the burnt buns.
    Our ~class will visit *Sydney in *September.
    The ~parade in *Perth begins on *Sunday.
    We flew from *Darwin to *Brisbane with a ~piano.
    By *Thursday the ~pumpkin was as big as a car.
    In ~winter the wind in *Hobart can steal your hat.
    The *Melbourne tram was full of ~clowns last *Monday.
    My ~dentist moved to *Broome in *March.
    It was so hot in *February that the ~crayons melted.
    On *Tuesday our ~neighbour painted his car with a broom.
    The ~pirate festival in *Hobart starts in *October.
    A ~whale waved at the *Sydney ferry in *June.
    In ~spring we planted beans, and by *December we had a jungle.
    The ~museum in *London has a blue whale.
    My ~brother learnt to swim in *Cairns last *August.
    The ~kitten arrived on a *Saturday in *April.
    Next *January my ~uncle will ride a camel to *Broome.
    We saw a ~dolphin near *Darwin on *Sunday.
    The ~baker in *Paris made a bun shaped like a snail.
    Each *November the ~bees come back to our shed.`),
  lines(`
    We lost our hats on *Kangaroo *Island, an ~island with strong winds.
    We were sick in *Bass *Strait, which is a very rough ~strait.
    *Aunt *Ruby is the only ~aunt I know who can juggle.
    The *Murray *River is the longest ~river in Australia.
    *Lake *George is a ~lake that sometimes has no water.
    *Captain *Max is the ~captain with the wooden spoon.
    *Mount *Kosciuszko is a ~mountain with snow in winter.
    The tram stops at *Collins *Street, a busy ~street.
    *Sergeant *Emma is a ~sergeant who is scared of ducks.
    The *Tasman *Bridge is a ~bridge in Hobart.
    The *Pacific *Ocean is the biggest ~ocean of all.
    *Prince *Ben was a ~prince who slept in a barn.
    We walked along *Cable *Beach, a ~beach with camels.
    *Uncle *Sam is the ~uncle who taught our dog to ski.
    The *Simpson *Desert is a red, sandy ~desert.
    *Fraser *Street is the ~street with the giant letterbox.
    *Professor *Tom is a ~professor who studies slime.
    *Moreton *Bay is a ~bay where dugongs swim.
    The *Sahara *Desert is a ~desert in Africa.
    *Queen *Grace was a ~queen who rode a donkey.
    *South *Australia is a big, dry ~state with pink lakes.
    *Maria *Island is an ~island where wombats eat the lawn.
    The ship took weeks to cross the *Atlantic *Ocean, a very wide ~ocean.`),
  lines(`
    On *Monday our ~captain, *Ruby, sailed a bathtub across *Sydney *Harbour.
    Last *August *Uncle *Tom climbed a ~mountain near *Alice *Springs in his slippers.
    The ~ferry from *Hobart was late, so *Emma missed the first *Tuesday of term.
    When ~winter comes, *Aunt *Grace drives from *Perth to *Broome to find the sun.
    In *January, *Doctor *Sam and his ~doctor friends rowed to *Rottnest *Island.
    My ~teacher says that *Lake *Eyre was full of pelicans last *July.
    The ~train that *Max caught on *Friday goes all the way to *Darwin.
    Every *December our ~street sends a giant card to *Jack in *London.
    Did *Ben tell you that a ~river called the *Snowy *River runs through this valley?
    The *Sydney *Opera *House was full of ~frogs in *Emma’s dream last *Thursday.
    We met *Captain *Jack, a ~captain with no boat, on *Bondi *Beach.
    On the first *Sunday in *May, ~grandparents race wheelbarrows in *Ballarat.
    Our ~neighbour, *Doctor *Ruby, found a fossil near the *Murray *River.
    Before ~summer ends, *Grace and *Tom want to swim at *Cottesloe *Beach.
    The ~bus to *Melbourne *Zoo leaves on *Saturday, and *Ben has the tickets.
    My ~uncle sent *Emma a postcard of the *Eiffel *Tower in *March.
    Last *Wednesday the ~baker gave *Max a medal beside the *Brisbane *River.
    In ~spring, *Jack counts whales from a cliff on *Phillip *Island.
    The ~museum on *King *Street is closed in *June, so *Ruby went home.
    A ~giant called *Bertha once sat on *Cradle *Mountain and broke it.
    When *Sam moved to *New *Zealand, his ~dog had its own passport.
    The ~letter that *Princess *Emma posted in *April got here on *Monday.
    This ~year *Aunt *Ruby will spend *October in *Hong *Kong.
    On *Christmas *Island, *Tom saw a red ~crab as big as his boot.
    At *Luna *Park last *Saturday, *Grace rode the ~dragon nine times.
    The ~storm that hit *Darwin in *November blew *Jack’s tent into the sea.
    Our ~coach, *Mister *Max, runs around *Albert *Park every *Thursday.
    Although it was ~autumn, *Ben wore shorts on *Mount *Buller.
    The best ~beach in *Tasmania, says *Emma, is *Wineglass *Bay.
    Two ~penguins from *Phillip *Island sent *Sam a feather in *September.`)],
};
for (const [id, more] of Object.entries(LANGUAGE_MORE)) {
  if (id === 'end') for (const [list, sentences] of Object.entries(more)) (LANGUAGE_DATA.end[list] ??= []).push(...sentences);
  else more.forEach((sentences, i) => (LANGUAGE_DATA[id][i] ??= []).push(...sentences));
}
