// Every sentence for language-5.js, written for this site. Only the right answer may fit: read a new sentence with each wrong choice before adding it.
// spot: three parts are marked. {code:right|what it says} is the wrong one, [code:text] is right as it is, and [v:was/the dog] says what “was” goes with. After :: why.
//   codes: v a verb, a is or has or was, s spelling, h a word that sounds the same, p a mark at the end, c a capital letter, l a small letter, o an apostrophe, t a short word with an apostrophe, r a pronoun
// where: the mark that is missing, then the sentence. * is its place, | a wrong place. A full stop makes the next letter a capital. After :: why.
// both: the word | sentence | sentence | word/the sentence it fits … :: what the word means in the first :: in the second
// exact: [right|wrong|wrong|wrong] :: the clue, word for word. What each word means is in MEANS.
const LANGUAGE_DATA_5 = (() => {
  const lines = text => text.trim().split('\n').map(l => l.trim());
  return {
    spot: [lines(`
      The [s:puppy] {v:ran|runned} [s:under] the [s:table] last night. :: “Run” does not add ed. We say “ran”.
      My sister and I [a:are/two of us] {s:going|gowing} to the [s:pool] [s:today]. :: “Going” is “go” and “ing”. There is no w.
      {c:Ben|ben} [v:has/one boy] a pet [l:snail]. :: “Ben” is a name, so it starts with a capital letter.
      The [s:frogs] {a:are|is} in the [s:bath] [s:again]. :: “Frogs” means more than one, so we use “are”.
      [s:Mum] {v:gave|gived} me a [s:big] [l:hug] last night. :: “Give” does not add ed. We say “gave”.
      We [v:saw/it is over] a [s:green] bird in the {s:tree|chree}. :: “Tree” starts with t, then r.
      Did you [s:feed] the [s:fish] this {p:morning?|morning.} :: It is asking, so it needs a question mark.
      {t:I’m|Im} too [s:big] for this [s:chair]. :: “I’m” is short for “I am”. The apostrophe stands where the a was.
      The [s:baby] {a:has|have} [s:jam] on her [s:nose]. :: The baby is just one, so we use “has”.
      Our bus [v:comes/our bus] at nine on {c:Monday|monday} [s:morning]. :: “Monday” is the name of a day, so it starts with a capital letter.
      The [s:duck] {v:swam|swimmed} [s:across] the [s:pond] yesterday. :: “Swim” does not add ed. We say “swam”.
      Dad [v:cut/it is over] the [s:apple] in {s:half|harf}. :: The end of “half” is written alf. The l is silent.
      {r:He|Him} and Sam [v:made/it is over] a [s:boat]. :: Leave out “and Sam”. We say “he made”, not “him made”.
      I [v:put/it is over] my [s:shoes] by the {p:door.|door?} :: It is not asking. It tells us something, so it needs a full stop.
      The [s:snow] {a:was|were} cold and [s:white]. :: The snow is just one thing, so we use “was”.
      We [v:went/it is over] to the {s:shop|shopp} with [c:Emma]. :: “Shop” has just one p.
      [s:Where] {a:is|are} my [s:other] [s:sock]? :: The sock is just one, so we use “is”.
      {h:Two|Too} [s:birds] sat on the [s:gate]. :: “Two” is the number 2. “Too” means also.
      Jack [v:has/one boy] a cold, so {r:he|him} is in [s:bed]. :: “Is” comes next, so we use “he”.
      The [s:king] lost {o:his|his’} [s:gold] [s:ring]. :: “His” already shows the owner. It needs no apostrophe.
      My [s:tooth] {v:fell|falled} [s:out] at [s:lunch] yesterday. :: “Fall” does not add ed. We say “fell”.
      It [v:rained/it is over] on the [l:beach] all day in {c:July|july}. :: “July” is the name of a month, so it starts with a capital letter.
      I {t:can’t|cant} find the [s:lid] of the [s:jar]. :: “Can’t” is short for “cannot”, so it needs an apostrophe.
      The [s:horse] eats [s:grass] and {s:carrots|carots}. :: “Carrots” has a double r.
      {v:Look|Looks} at the [s:moon] with [r:me]. :: When we ask somebody to do something, the verb has no s.
      How [s:many] legs [a:does/one spider] a spider {p:have?|have.} :: It is asking, so it needs a question mark.
      We [v:sang/it is over] a song for {c:Grace|grace} and her [l:dog]. :: “Grace” is a name here, so it starts with a capital letter.
      The [s:goat] {v:ate|eated} my [s:straw] [s:hat] yesterday. :: “Eat” does not add ed. We say “ate”.`), lines(`
      The [s:children] {a:were|was} [s:waiting] in the [s:hall]. :: “Children” means more than one, so we use “were”.
      [s:Yesterday] I {v:did|done} my [s:homework] [s:before] dinner. :: We say “I did”. “Done” needs a helper: “I have done”.
      Last night the [o:dog’s] tail {v:knocked|knock} over my [s:glass]. :: It was last night, so “knock” gets ed.
      We [s:climbed] the hill and {v:saw|seen} the [s:whole] town. :: “Seen” needs a helper, like “have seen”. By itself we say “saw”.
      Ruby [s:thought] the {s:noise|noyse} [a:was/one noise] a [s:ghost]. :: In “noise”, the oy sound is written oi.
      The twins {t:don’t|do’nt} [v:like/the twins] [s:mushrooms]. :: The apostrophe stands where the o fell out: “don’t”.
      Grandma [v:lives/just Grandma] near {c:Green Lake|Green lake}, not near the [l:sea]. :: “Green Lake” is the name of one place, so both words need a capital letter.
      Can you [h:hear] the [s:thunder] over {h:there|their}? :: “There” is about a place. “Their” means that it belongs to them.
      My [s:uncle] {v:catches|catchs} the [s:train] [s:every] day. :: After ch we add es, not just s: “catches”.
      {s:Because|Becos} it was [s:raining], we [s:stayed] at home. :: “Because” ends with the letters ause.
      The [s:teacher] gave Tom and {r:me|I} a [s:sticker]. :: Leave out “Tom and”. She gave “me” a sticker, not “I”.
      Are you [s:coming] to my [s:party] on {c:Friday|friday}? :: “Friday” is the name of a day, so it starts with a capital letter.
      [s:Our] {o:cat’s|cats} [s:whiskers] are [s:longer] than mine. :: The whiskers belong to one cat, so we write ’s.
      We [v:left/it is over] {h:our|are} muddy [s:boots] outside. :: The boots belong to us, so we use “our”.
      Last night two [s:mice] {v:hid|hided} [s:behind] the [s:cupboard]. :: “Hide” does not add ed. We say “hid”.
      The [s:kitten] is {s:playing|plaiing} [s:with] a [s:ribbon]. :: Keep the y in “play” and add ing.
      I [v:wrote/it is over] a [s:letter] to Grandma and Dad, but {r:they|them} did not write back. :: The word comes before “did”, so we say “they”, not “them”.
      Max [v:has/one boy] {v:broken|broke} his [s:pencil] [s:again]. :: After “has”, we say “broken”, not “broke”.
      The [s:boxes] {a:are|is} too [s:heavy] for one [s:person]. :: “Boxes” means more than one, so we use “are”.
      What a [s:funny] [s:story] that {p:was!|was?} :: It is not asking. It shows a strong feeling, so it needs an exclamation mark.
      My [s:brother] [s:carried] the {s:shopping|shoping} inside. :: The vowel in “shop” is short, so double the p before ing.
      {t:Let’s|Lets} [s:build] a [s:cubby] in the garden. :: “Let’s” is short for “let us”. The apostrophe stands where the u was.
      The [l:museum] is on {c:King Street|king Street}, next to the [l:bank]. :: “King Street” is the name of one street, so both words need a capital letter.
      Emma [s:tripped] on the step, but she {v:didn’t cry|didn’t cried} for [s:long]. :: After “didn’t”, we say “cry”, not “cried”.
      Yesterday the [s:queen] {v:wore|weared} a hat [s:full] of [s:feathers]. :: “Wear” does not add ed. We say “wore”.
      Where [a:did/it is over] you {v:put|putted} the [s:scissors]? :: “Put” never changes. We say “did you put”.
      [s:Nobody] {v:knows|know} [s:how] the [s:trick] works. :: We use “nobody” like a word for just one, so we say “knows”.
      The [s:potatoes] {v:grew|growed} [s:under] the [s:ground] last spring. :: “Grow” does not add ed. We say “grew”.`), lines(`
      The box of [s:pencils] {a:is|are} on the [s:top] [s:shelf]. :: The box is on the shelf, and the box is just one. So we use “is”.
      We should {h:have|of} [v:brought/should have] our [s:umbrellas]. :: “Of” only sounds like “have”. We say “should have”.
      The [o:pirates’] ship was {s:hidden|hiden} in a [s:cave]. :: The vowel in “hid” is short, so “hidden” has a double d.
      By the [s:time] we [s:arrived], the bus had already {v:gone|went}. :: After “had”, we say “gone”, not “went”.
      Sam and [r:I] [v:gave/it is over] the lost dog {h:its|it’s} dinner. :: “It’s” means “it is”. The dinner belongs to the dog, so we use “its”.
      The scientist who [v:found/it is over] the [s:bones] {a:was|were} [s:surprised]. :: “Who found the bones” tells us more about the scientist. The scientist is just one, so we use “was”.
      {h:Whose|Who’s} [s:jacket] is hanging [s:behind] the door? :: “Who’s” means “who is”. We ask who owns the jacket, so we use “whose”.
      My [s:cousins] {t:aren’t|are’nt} [s:allowed] to swim [s:without] an adult. :: The apostrophe stands where the o fell out: “aren’t”.
      The [s:audience] [s:clapped] when the clown {v:fell|fallen} over. :: “Fallen” needs a helper, like “has fallen”. By itself we say “fell”.
      Our class [v:visited/our class] {c:Phillip Island|Phillip island} to see the [l:penguins]. :: “Phillip Island” is the name of one island, so both words need a capital letter.
      The {o:children’s|childrens’} paintings [a:are/paintings] in the [s:library]. :: “Children” means more than one already, so we add ’s to it.
      This puzzle is {v:easier|more easier} than the [s:one] we did [s:yesterday]. :: “More” and “er” do the same job. We need only one of them: “easier”.
      Each of the [s:players] {a:has|have} a [s:number] on the [s:back]. :: We use “each” like a word for just one, so we say “has”.
      [s:Neither] of us {h:knew|new} the way [s:back] to the [s:station] last night. :: “New” means not old. “Knew” is the past of “know”.
      Yesterday I [s:accidentally] {v:left|leaved} my [s:lunch] on the [s:train]. :: “Leave” does not add d. We say “left”.
      The [s:mountain] was so high {h:that|than} we needed a [s:rest]. :: “Than” compares two things. Here “so high” goes with “that”.
      {r:She|Her} and her [s:neighbour] planted a [l:lemon] tree. :: Leave out “and her neighbour”. We say “she planted”, not “her planted”.
      The [s:weather] [a:was/one thing] {s:beautiful|beautifull}, so we ate [s:outside]. :: The ending “ful” has only one l.
      Yesterday the [s:firefighter] {v:taught|teached} us how to [s:use] a [s:ladder]. :: “Teach” does not add ed. We say “taught”.
      The two [o:clowns’] shoes were {h:too|to} big for the [s:suitcase]. :: “Too” with a double o means more than we want.
      Jack [s:asked] if he [v:could/asked] [s:borrow] my {p:ruler.|ruler?} :: “Asked” tells us about a question. The sentence is not asking, so it ends with a full stop.
      If you [v:see/if you] a snake, {v:stand|stands} still and stay [s:calm]. :: We tell somebody what to do, so the verb has no s.
      The [s:geese] {v:flew|flied} over the [s:paddock] at [s:sunset] yesterday. :: “Fly” does not add ed. We say “flew”.
      It was the {v:worst|worstest} [s:storm] that the [s:town] had seen. :: “Worst” is the top one already. It never gets est.
      The [s:recipe] needs three eggs, a cup of flour and a {s:little|littel} [s:butter]. :: “Little” ends with the letters le.
      {h:They’re|There} [s:practising] the song for the [s:concert]. :: “They’re” is short for “they are”. “There” is about a place.
      My [s:grandparents] {v:have been|has been} to [s:nine] [s:countries]. :: “Grandparents” means more than one, so we use “have”.
      Last night the [s:magician] {v:chose|choosed} Ruby from the [s:front] [s:row]. :: “Choose” does not add d. We say “chose”.`)],

    where: [lines(`
      . The dog| is wet* it fell| into the pond. :: “The dog is wet” tells us one thing. Then a new sentence starts.
      . I have| a new| kite* it is red. :: “I have a new kite” tells us one thing. Then a new sentence starts.
      . We ran* the big| goose was| right behind| us. :: “We ran” is short, but it is a whole sentence.
      . My| tooth| fell out* I put it| in a cup. :: “My tooth fell out” tells us one thing. Then a new sentence starts.
      . The soup| is too| hot* we have| to wait. :: “The soup is too hot” tells us one thing. Then a new sentence starts.
      . Ben| is| asleep* do not wake him. :: “Ben is asleep” tells us one thing. Then a new sentence starts.
      . The sun| came| out* we put| on our hats. :: “The sun came out” tells us one thing. Then a new sentence starts.
      . Look| out* a big| wave| is coming. :: “Look out” tells somebody what to do. It is a whole sentence.
      , I ate a pear* a plum| and| a bun. :: The comma goes between two things in the list. Before the last one we write “and”.
      , We saw a cow* a pig| and| a hen. :: The comma goes between two things in the list. Before the last one we write “and”.
      , The hat is red* blue| and| green. :: The comma goes between two words in the list. Before the last one we write “and”.
      , My| cat| can run* jump and hide. :: The comma goes between two words in the list. Before the last one we write “and”.
      , Tom* Emma| and Jack| are in| the tent. :: The comma goes between two names in the list. Before the last one we write “and”.
      , Dad| put| nuts* seeds| and oats in the bowl. :: The comma goes between two things in the list. Before the last one we write “and”.
      , The bag| was old* wet| and| heavy. :: The comma goes between two words in the list. Before the last one we write “and”.
      , I| packed| socks* a torch and a map. :: The comma goes between two things in the list. Before the last one we write “and”.
      . The| baby| is happy* she has a drum. :: “The baby is happy” tells us one thing. Then a new sentence starts.
      . I can| hear| a bee* it is| in my hat. :: “I can hear a bee” tells us one thing. Then a new sentence starts.
      . It is| late* the stars| are| out. :: “It is late” is short, but it is a whole sentence.
      . The bus was full* we| had to| walk. :: “The bus was full” tells us one thing. Then a new sentence starts.`), lines(`
      . The ducks| crossed| the road* every car| had to| stop. :: “The ducks crossed the road” tells us one thing. Then a new sentence starts.
      . Grandpa| lost his| glasses* they were| on his| head. :: “Grandpa lost his glasses” tells us one thing. Then a new sentence starts.
      . My sister| is learning| the drums* our dog| has moved| outside. :: “My sister is learning the drums” tells us one thing. Then a new sentence starts.
      . The wind| was strong* my hat| flew| over the| fence. :: “The wind was strong” tells us one thing. Then a new sentence starts.
      . Please| shut| the gate* the goats| like to| escape. :: “Please shut the gate” tells somebody what to do. Then a new sentence starts.
      . The cake| looked| lovely* it tasted| like| soap. :: “The cake looked lovely” tells us one thing. Then a new sentence starts.
      , The farm| has| sheep* goats, ducks| and one| cross rooster. :: [LIST]
      , We need| string* tape| and two| long| sticks. :: [LIST]
      , Emma washed| the car* fed the| fish and| watered| the plants. :: [LIST]
      , The giant’s| house was| cold* dark| and very| quiet. :: [LIST]
      , Ruby drew| a whale* a ship| and a| tiny| island. :: [LIST]
      , We had| some| rice* beans| and| corn. :: [LIST]
      , Yes* I would| like| another| pancake. :: “Yes” is the answer. The comma keeps it apart from the sentence that follows.
      , No* the baby| did not| eat| the crayon. :: “No” is the answer. The comma keeps it apart from the sentence that follows.
      , Max* your| shoes are| in the| fridge. :: We talk to Max. The comma keeps his name apart from what we tell him.
      , Come| inside* Grace. It is| starting| to rain. :: We talk to Grace. The comma keeps her name apart from what we tell her.
      “ Tom said,* I can| see| a whale.” :: “I can see a whale” is what Tom said. The speech marks open before his first word.
      “ The| vet asked,* What| did he| eat?” :: “What did he eat?” is what the vet asked. The speech marks open before the first word of that.
      ” “I am| not| tired,* said| the| baby. :: The baby said “I am not tired”. The speech marks close after that, behind the comma.
      ” “Can we| keep| it?* asked| Sam| again. :: Sam asked “Can we keep it?”. The speech marks close after that, behind the question mark.
      ” “Watch| the| step!* shouted| Dad| from the door. :: Dad shouted “Watch the step!”. The speech marks close after that, behind the exclamation mark.
      “ Grandma whispered,* The| cake| is behind| the couch.” :: Grandma whispered the words about the cake. The speech marks open before the first of them.`), lines(`
      , When the| bell rang* everybody| ran to| the gate. :: “When the bell rang” is the first part. The comma goes after it.
      , If you| are cold* you can| wear| my jumper. :: “If you are cold” is the first part. The comma goes after it.
      , After| the storm* we found| a boat| in our| tree. :: “After the storm” tells us when. The comma goes after it.
      , Because the| road was| flooded* the bus| turned| back. :: “Because the road was flooded” is the first part. The comma goes after it.
      , Before you| dive in* check| that the| water is| deep. :: “Before you dive in” is the first part. The comma goes after it.
      , Although| he was| tired* Jack finished| the whole| puzzle. :: “Although he was tired” is the first part. The comma goes after it.
      , While the| cat slept* two mice| danced| on the| piano. :: “While the cat slept” is the first part. The comma goes after it.
      , Late| last night* somebody| knocked| on our| window. :: “Late last night” tells us when. The comma goes after it.
      , As soon| as the lights| went out* the ghost| began| to sneeze. :: “As soon as the lights went out” is the first part. The comma goes after it.
      , In the| middle of| the lake* there is| a tiny| island. :: “In the middle of the lake” tells us where. The comma goes after it.
      , We packed| the tent* the stove, two torches| and a very| long rope. :: [LIST]
      , The robot| can sweep| the floor* peel| potatoes and| sing. :: [LIST]
      . We| waited until| the rain stopped* the grass| was full| of snails. :: “Until the rain stopped” belongs to “We waited”. After that a new sentence starts.
      . Ruby| laughed because| the hat was| too big* it covered| her eyes. :: “Because the hat was too big” belongs to “Ruby laughed”. After that a new sentence starts.
      . The| museum closes at| five* if you| hurry, you| can still| see the bones. :: “The museum closes at five” is a whole sentence. “If you hurry” starts the next one.
      . The knight| dropped| his sword when| he sneezed* the dragon| offered him| a tissue. :: “When he sneezed” belongs to the first sentence. After that a new sentence starts.
      . Our goat| ate the| map* we had| to ask| the way. :: “Our goat ate the map” is a whole sentence. “We” starts the next one.
      “ “If it rains,” said Mum,* we| will| eat| in the car.” :: Mum is still talking. The speech marks open again before “we”.
      ” “My robot| can cook,* said| Max,| “but it cannot wash up.” :: Max said “My robot can cook”. The speech marks close after that, before “said”.
      “ The guide pointed at the cave and said,* Nobody| has| ever slept| in there.” :: The guide said the words about the cave. The speech marks open before “Nobody”.
      ” “Where| did you| find that shell?* the| old| sailor asked. :: The question is what the sailor said. The speech marks close after the question mark.
      , Without| a sound* the owl| landed| on the| roof. :: “Without a sound” tells us how. The comma goes after it.`)].map(list => list.map(l => l.replace('[LIST]', 'The comma goes between two things in the list. Before the last one we write “and”.'))),

    both: [lines(`
      bat | A ___ sleeps upside down. | Hit the ball with the ___. | sloth/1 | stick/2 | club/2 :: an animal that flies at night :: a thing for hitting a ball
      ring | I heard the bell ___. | She has a gold ___ on her finger. | chime/1 | band/2 | sticker/2 :: to make the sound of a bell :: a thing that we wear on a finger
      park | We play in the ___. | Dad could not ___ the car. | garden/1 | stop/2 | yard/1 :: a place with grass and trees :: to leave a car in its place
      watch | Mum looked at the time on her ___. | We ___ a film on Friday nights. | phone/1 | see/2 | clock/1 :: a small clock on the arm :: to look at something for a while
      light | Turn on the ___. | The bag is empty, so it is ___. | lamp/1 | small/2 | tap/1 :: a lamp :: not heavy
      fly | A ___ landed on my jam. | Birds can ___. | wasp/1 | sing/2 | bee/1 :: a small insect :: to move through the air with wings
      cold | It is ___ in the snow. | I stayed in bed with a ___. | icy/1 | book/2 | fever/2 :: not warm :: an illness that makes you sneeze
      back | My ___ hurts when I sit too long. | We will be ___ at six o’clock. | neck/1 | home/2 | leg/1 :: a part of the body :: here again
      wave | A big ___ knocked over the sandcastle. | We ___ to Grandma from the bus. | dog/1 | shout/2 | talk/2 :: water that rolls onto the beach :: to move your hand to say hello or goodbye
      left | She writes with her ___ hand. | We ___ the party early. | right/1 | joined/2 | other/1 :: the other side from right :: went away from
      nail | Hang the picture on the ___. | I broke the ___ on my thumb. | wall/1 | skin/2 | hook/1 :: a thin piece of metal :: the hard end of a finger
      bark | We heard the dog ___. | The tree has rough ___. | growl/1 | leaves/2 | howl/1 :: the noise of a dog :: the outside of a tree
      kind | Our bus driver is very ___. | What ___ of cake is that? | funny/1 | sort/2 | nice/1 :: good to others :: sort
      train | We rode the ___ to the city. | You have to ___ hard for a race. | bus/1 | run/2 | ferry/1 :: it runs on rails :: to practise a sport
      star | A bright ___ came out at night. | She is the ___ of the film. | light/1 | hero/2 | moon/1 :: a small light in the night sky :: the main person
      orange | I peeled an ___. | The sunset was pink and ___. | egg/1 | purple/2 | onion/1 :: a round fruit :: a colour
      duck | A ___ swam across the pond. | You must ___ under the low branch. | frog/1 | crawl/2 | swan/1 :: a bird :: to bend down quickly
      play | The children ___ in the sand. | Our class was in a ___ about a dragon. | dig/1 | book/2 | sit/1 :: to have fun with a game :: a story that is acted for people`), lines(`
      bank | We sat on the ___ of the river. | Dad took his money to the ___. | edge/1 | shop/2 | side/1 :: the land beside a river :: a place that keeps money
      match | These two socks do not ___. | He lit the candle with a ___. | fit/1 | flame/2 | stretch/1 :: to look the same :: a small stick that makes fire
      trunk | The elephant drank with its ___. | The ___ of the old tree is hollow. | mouth/1 | branch/2 | friends/1 :: the long nose of an elephant :: the thick part of a tree
      spring | The flowers open in ___. | The frog can ___ over the log. | summer/1 | climb/2 | hop/2 :: the season after winter :: to jump
      point | The pencil has a sharp ___. | It is rude to ___ at people. | end/1 | stare/2 | shout/2 :: the sharp end :: to show with a finger
      right | Turn ___ at the corner. | Your answer is ___. | left/1 | wrong/2 | long/2 :: the other side from left :: with no mistake in it
      letter | The first ___ of my name is B. | Grandma sent me a ___. | sound/1 | parcel/2 | present/2 :: a part of the alphabet :: a message on paper
      rock | We climbed over a huge ___. | Please ___ the baby to sleep. | log/1 | sing/2 | wall/1 :: a big stone :: to move gently from side to side
      block | We put one wooden ___ on top of the other. | Do not ___ the door with your bike. | box/1 | open/2 | plank/1 :: a piece with flat sides :: to stand in the way
      change | We ___ our wet clothes. | The shopkeeper gave me my ___. | dry/1 | bread/2 | wash/1 :: to put on other ones :: the money that you get back
      seal | A ___ was sleeping on the rocks. | ___ the envelope before you post it. | crab/1 | Close/2 | bird/1 :: a sea animal with flippers :: to close it tight
      break | Be careful, or the cup will ___. | We ate our fruit at the morning ___. | fall/1 | meeting/2 | tip/1 :: to go into pieces :: a short rest
      tie | I can ___ my own laces. | Dad wore a ___ to the wedding. | knot/1 | suit/2 | hat/2 :: to make a knot :: a long, thin thing to wear at the neck
      shake | You must ___ the bottle first. | I drank a banana ___. | open/1 | juice/2 | smoothie/2 :: to move it up and down fast :: a drink with milk
      sink | A stone will ___ in water. | Put the dirty plates in the ___. | drop/1 | kitchen/2 | dishwasher/2 :: to go down under the water :: the place where we wash the dishes
      roll | The ball will ___ down the hill. | I had soup with a bread ___. | bounce/1 | crust/2 | slide/1 :: to turn over and over :: a small, round piece of bread for one person
      ruler | Draw the line with a ___. | The king was a fair ___. | pencil/1 | man/2 | crayon/1 :: a straight thing for measuring :: a person who leads a country
      hard | The old bread was as ___ as a rock. | We worked ___ all day. | heavy/1 | together/2 | outside/2 :: not soft :: with a lot of effort`), lines(`
      present | Everybody was ___ when the teacher called the names. | I wrapped the ___ in blue paper. | there/1 | box/2 | quiet/1 :: here, not away :: a gift
      bark | The ___ of this gum tree peels off in summer. | That puppy has a very loud ___. | trunk/1 | voice/2 | skin/1 :: the outside of a tree :: the noise of a dog
      fair | It is only ___ to share the last piece. | We rode on the big wheel at the ___. | right/1 | show/2 | polite/1 :: the same for everybody :: a place with rides and games
      scale | The fish lost a silver ___. | The map has a ___ that shows how far a kilometre is. | fin/1 | line/2 | hook/1 :: a thin, hard piece of a fish’s skin :: the part of a map that helps us measure
      sentence | Begin every ___ with a capital letter. | The judge gave the thief a long ___. | name/1 | speech/2 | look/2 :: a group of words that makes sense :: a time in prison
      leaves | The ___ on the tree turned red. | She ___ for school at eight. | flowers/1 | walks/2 | branches/1 :: the flat, green parts of a tree :: goes away
      square | A ___ has four equal sides. | The market is in the town ___. | rhombus/1 | hall/2 | centre/2 :: a flat shape :: an open place in a town
      file | Keep the papers in a ___. | The ants walked in single ___. | folder/1 | lines/2 | drawer/1 :: a thing that holds papers :: a line, one behind the other
      current | The strong ___ pulled the boat down the river. | Who is the ___ captain of the team? | wind/1 | best/2 | new/2 :: water that moves one way :: the one we have now
      type | What ___ of music do you like? | I can ___ my name on the computer. | sort/1 | write/2 | kind/1 :: sort :: to write with keys
      bright | The ___ torch lit up the whole cave. | That was a ___ idea. | silver/1 | silly/2 | clever/2 :: giving a lot of light :: clever
      fine | You must pay a ___ if you park here. | I was sick, but now I feel ___. | dollar/1 | better/2 | well/2 :: money that you pay when you break a rule :: well
      board | Write the answer on the ___. | The captain let us ___ the ship. | page/1 | visit/2 | paper/1 :: a flat thing to write on :: to get onto a ship or a plane
      stick | Use glue to ___ the pieces together. | The dog chased the ___. | hold/1 | cat/2 | join/1 :: to make things stay together :: a thin piece of wood
      draw | I will ___ a map of the island. | The game ended in a ___, two goals each. | make/1 | tie/2 | paint/1 :: to make a picture :: when nobody wins
      stand | I cannot ___ the noise any more. | We bought lemonade at a ___ by the road. | bear/1 | shop/2 | hear/1 :: to put up with it :: a small, open shop
      mine | That red bike is ___. | The workers dug for gold in the ___. | yours/1 | ground/2 | new/1 :: it belongs to me :: a deep hole where people dig
      plant | Give the ___ some water, or it will die. | My aunt works at a ___ that makes cars. | tree/1 | place/2 | seedling/1 :: a living thing with roots and leaves :: a factory`)],

    exact: [lines(`
      The mouse [crept|ran|jumped|danced] past the sleeping cat without a sound. :: without a sound
      Tom [whispered|said|shouted|asked] the secret so that only I could hear it. :: only I could hear it
      The thirsty dog [gulped|drank|sipped|licked] down the whole bowl in one second. :: in one second
      The soldiers [marched|walked|crept|skipped] in step, left, right, left, right. :: in step
      “Watch out for that wave!” Dad [shouted|said|whispered|asked] across the noisy beach. :: across the noisy beach
      Grace [sipped|drank|gulped|poured] the hot soup, a tiny bit at a time. :: a tiny bit at a time
      The rabbit [hopped|walked|crawled|marched] away on its strong back legs. :: on its strong back legs
      I [peeped|looked|stared|gazed] through the keyhole for just one second. :: for just one second
      The baby [crawled|walked|ran|hopped] over the rug on her hands and knees. :: on her hands and knees
      The glass fell on the stone floor and [smashed|broke|cracked|bent] into a hundred pieces. :: into a hundred pieces
      The bus was leaving, so we [raced|walked|strolled|crawled] to the stop. :: The bus was leaving
      The film was so sad that Sam [sobbed|smiled|giggled|yawned] until his sleeve was wet. :: until his sleeve was wet
      The hungry boy [gobbled|ate|nibbled|tasted] his whole lunch in four bites. :: in four bites
      The mouse [nibbled|ate|gobbled|swallowed] the edge of the cheese with tiny bites. :: with tiny bites
      Ruby [scribbled|wrote|drew|copied] the note so fast that nobody could read it. :: so fast that nobody could read it
      Max [grabbed|took|touched|held] the rope quickly, just before it slipped away. :: just before it slipped away
      The happy girls [skipped|walked|crept|limped] down the path, with a little hop at every step. :: with a little hop at every step
      Emma heard the joke and [giggled|laughed|sobbed|roared] quietly behind her hand. :: quietly behind her hand`), lines(`
      After he hurt his foot, Ben [limped|walked|skipped|marched] slowly home. :: hurt his foot
      We were in no hurry, so we [strolled|walked|raced|marched] along the beach and looked for shells. :: in no hurry
      The tired hikers [trudged|walked|skipped|raced] through the deep mud with heavy legs. :: with heavy legs
      Grandpa [mumbled|said|yelled|sang] with his mouth full, so we could not make out one word. :: could not make out one word
      The twins [stared|looked|peeped|glanced] at the magician and did not blink for a whole minute. :: did not blink for a whole minute
      Mum [glanced|looked|stared|gazed] at her watch and quickly went on driving. :: quickly went on driving
      The cat [pounced|jumped|sat|strolled] on the toy mouse and held it down with both paws. :: held it down with both paws
      The eagle [soared|flew|fluttered|flapped] high above the hills and never moved its wings. :: never moved its wings
      The moth [fluttered|flew|soared|zoomed] around the lamp on its soft little wings. :: on its soft little wings
      The waiter [balanced|held|dropped|threw] nine plates on one arm, and not one of them fell. :: not one of them fell
      “This bag is too heavy, and my feet hurt,” [grumbled|said|cheered|joked] Jack. :: my feet hurt
      The old gate [creaked|moved|banged|buzzed] every time that somebody opened it slowly. :: opened it slowly
      I [dashed|went|wandered|crept] inside when the hail began, and I left my shoes behind. :: when the hail began
      The lost puppy [shivered|moved|stretched|rolled] in the icy wind until we wrapped it in a towel. :: in the icy wind
      The drawer was stuck, so she [tugged|pulled|pushed|patted] at the handle with short, strong pulls. :: with short, strong pulls
      The giant [stomped|walked|tiptoed|strolled] up the stairs, and the whole house shook. :: the whole house shook
      The kitten [snatched|took|gave|dropped] the fish from my plate before I could stop it. :: before I could stop it
      The dancer [twirled|turned|marched|leaned] on one toe, round and round like a top. :: round and round like a top`), lines(`
      The explorers [wandered|walked|marched|raced] through the forest for days, with no idea where they were. :: no idea where they were
      The detective [examined|saw|glimpsed|ignored] every fingerprint on the cup with a magnifying glass. :: with a magnifying glass
      From the fast train we only [glimpsed|saw|examined|studied] the castle before it was gone. :: before it was gone
      “I did not take the last biscuit,” [insisted|said|whispered|wondered] Max for the third time. :: for the third time
      “I broke the window,” Grace [admitted|said|boasted|joked], and her face went red. :: her face went red
      “I am the fastest runner in the whole world,” [boasted|said|admitted|sighed] the hare. :: the fastest runner in the whole world
      The river [trickled|ran|flooded|rushed] between the stones, thin and slow after the long, dry summer. :: thin and slow
      The crowd [surged|moved|strolled|shuffled] forward like a wave as soon as the gates opened. :: like a wave
      Grandpa [shuffled|walked|dashed|marched] to the door in his slippers and hardly lifted his feet. :: hardly lifted his feet
      The thief [sneaked|went|stomped|strolled] out of the back door while the guard was looking away. :: while the guard was looking away
      The old wall [crumbled|fell|exploded|bent] slowly, one small piece after the other. :: one small piece after the other
      The sun was in her eyes, so she [squinted|looked|stared|winked] at the board. :: The sun was in her eyes
      The mountain goat [scrambled|went|strolled|slid] up the steep rocks with all four feet. :: up the steep rocks with all four feet
      “Please, please let me stay up late,” [begged|said|ordered|promised] Emma. :: Please, please
      “Put that sword down at once,” the queen [ordered|said|begged|wondered]. :: at once
      The candle [flickered|burned|blazed|exploded] in the breeze and nearly went out. :: nearly went out
      The campfire [blazed|burned|flickered|glowed] so high that we all had to step back. :: so high that we all had to step back
      Hot and tired, the dogs [flopped|sat|perched|leapt] down in the shade with their legs in the air. :: Hot and tired`)],
    // What the words of “exact” say. The plain ones only say what happens, not how
    MEANS: Object.fromEntries(`crept=moved slowly and quietly|ran=went fast|jumped=went up off the ground|danced=moved to music|whispered=said it very softly|said=only tells us that somebody talked, not how|shouted=said it very loudly|asked=wanted an answer|gulped=drank in big, fast swallows|drank=only tells us what happened, not how
      sipped=drank a very little at a time|licked=used the tongue|marched=walked in step, like soldiers|walked=only tells us that somebody went on foot, not how|skipped=walked with little hops|poured=let it run out|hopped=jumped along|crawled=moved on hands and knees|peeped=looked quickly, and in secret|looked=only tells us that somebody used the eyes, not how
      stared=looked for a long time without a break|gazed=looked for a long time, because it was lovely|smashed=broke into many pieces|broke=only tells us that it is not whole, not how it happened|cracked=got a thin line in it|bent=was not straight any more|raced=went as fast as possible|strolled=walked slowly, for fun|sobbed=cried hard|smiled=looked happy|giggled=laughed softly, in a silly way
      yawned=opened the mouth wide, like somebody who is sleepy|gobbled=ate very fast, in big bites|ate=only tells us what happened, not how|nibbled=ate in tiny bites|tasted=tried a little to see if it was good|swallowed=let it go down the throat|scribbled=wrote fast and messily|wrote=only tells us what happened, not how|drew=made a picture|copied=wrote the same thing again
      grabbed=took quickly and roughly|took=only tells us who got it, not how|touched=put a finger on it|held=kept it in the hand|limped=walked badly because of a sore foot|laughed=only tells us that it was funny, not how it sounded|roared=laughed very loudly|trudged=walked slowly because every step was hard|mumbled=talked in a way that is hard to understand|yelled=said it very loudly
      sang=made music with the voice|glanced=looked for a very short time|pounced=jumped on something to catch it|sat=was on a seat or on the ground|soared=flew high without flapping|flew=only tells us that it was in the air, not how|fluttered=flew with quick, light wings|flapped=moved the wings up and down|zoomed=went past very fast|balanced=kept it steady, so that it did not fall
      dropped=let it fall|threw=sent it through the air|grumbled=talked in a cross way about what was wrong|cheered=shouted in a happy way|joked=said it to be funny|creaked=made a long, squeaky noise|moved=only tells us that it was not still, not how|banged=made one loud noise|buzzed=made the noise of a bee|dashed=ran very suddenly|went=only tells us that somebody or something moved, not how
      wandered=walked around without a plan|shivered=shook because of the cold|stretched=made the body long|rolled=turned over and over|tugged=gave short, strong pulls|pulled=only tells us which way, not how|pushed=moved it away|patted=touched softly with a flat hand|stomped=walked with loud, heavy steps|tiptoed=walked quietly on the toes|snatched=took it suddenly, without asking
      gave=let somebody have it|twirled=turned fast on the spot|turned=only tells us that somebody went round, not how|leaned=was not up straight|examined=looked very closely at every part|saw=only tells us that somebody used the eyes, not how|glimpsed=saw it for just a moment|ignored=did not look at it at all|studied=looked at it for a long time to learn about it
      insisted=said it again and did not give up|wondered=asked yourself a question in your head|admitted=said that you did something wrong|boasted=talked too proudly about yourself|sighed=breathed out in a tired or sad way|trickled=ran in a very thin line of water|flooded=spread water everywhere|rushed=moved very fast|surged=pushed forward all at once|shuffled=walked without lifting the feet
      sneaked=went in secret|crumbled=broke into little bits|fell=only tells us that it came down, not how|exploded=broke with a loud bang|squinted=looked with the eyes nearly closed|winked=closed one eye for a moment|scrambled=climbed quickly with hands and feet|slid=moved smoothly over the ground|begged=asked again and again, as if it were very important
      ordered=told somebody what to do|promised=said that you will surely do it|flickered=burned in a shaky way|burned=only tells us that there was a fire, not how big|blazed=burned with big, bright flames|glowed=gave a soft light without flames|flopped=dropped down, tired and heavy|perched=sat on the edge of something high|leapt=made a big jump`.split(/[|\n]/).map(x => x.trim().split('='))),
  };
})();

if (typeof module !== 'undefined') module.exports = LANGUAGE_DATA_5;
