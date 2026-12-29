// More words for the kinds of language-3.js, in the same form as in language-data-3.js: 60 or more for every kind and level.
// Many of them are also in the short texts of reading.js. For “meanings” a word and its sentences are on one line, with >> between them.
if (typeof module !== 'undefined') Object.assign(globalThis, { LANGUAGE_DATA_3: require('./language-data-3.js') });
if (typeof lines === 'undefined') globalThis.lines = text => text.trim().split('\n').map(l => l.trim()); // in Node every file has its own names
const LANGUAGE_WORDS = {
  same: [lines(`
      The *tiny crab hid in my shoe. :: little | huge/o | wet/t | angry/t
      Please *start your drawing now. :: begin | stop/o | share/t | hide/t
      Dad *mended the back window. :: fixed | broke/o | washed/t | opened/t
      The *entire cake fell on the floor. :: whole | hot/t | burnt/t | pink/t
      Ruby is *clever at chess. :: smart | silly/o | late/t | lucky/t
      The rabbit *hopped across the yard. :: jumped | slept/t | crept/t | rolled/t
      Tom *cried when his balloon popped. :: wept | laughed/o | waited/t | slept/t
      Can you *lift this heavy box? :: raise | lower/o | open=“Open” means taking the lid off. “Lift” means “raise”. | paint/t
      We have a *great friend in the next street. :: wonderful | terrible/o | tall/t | new/t
      The queen wore a *lovely gown. :: beautiful | ugly/o | long/t | blue/t
      Max *shoved the door with his foot. :: pushed | pulled/o | painted/t | kicked/t
      There was a *little mouse in the lunch box. :: small | giant/o | white/t | hungry/t
      The bus was *late again. :: not on time | early/o | full/t | noisy/t
      Tom *tossed the ball to me. :: threw | kicked/t | rolled/t | sold/t
      Grandma has a *silly hat with a bird on it. :: funny | sensible/o | warm/t | new/t
      The street was *quiet at night. :: silent | noisy/o | long/t | wet/t
      Ben *grinned at the camera. :: smiled | frowned/o | pointed/t | waved/t
      Our dog likes to *chase the ball. :: run after | hide/t | chew/t | drop/t
      Put the *rubbish in the bin. :: waste | food/t | toys/t | bags/t
      The bath water is *warm. :: a bit hot | icy/o | deep/t | clean/t
      Emma has a *sore knee. :: hurting | healthy/o | dirty/t | bent/t
      Sam found the *correct answer. :: right | wrong/o | short/t | last/t
      We *looked at the whales for an hour. :: gazed | shouted/t | waved/t | pointed/t
      The baby *dropped her spoon again. :: let go of | held/o | licked/t | bent/t
      A pair of doves *built a nest. :: made | broke/o | found/t | hid/t
      That is a *strange fish. :: odd | normal/o | fast/t | hungry/t
      The acrobat *fell off the rope. :: tumbled | climbed/t | jumped/t | waved/t
      This rope is too *short to use. :: not long | long/o | thin/t | wet/t
      The puppy is *naughty at bath time. :: badly behaved | good/o | sleepy/t | wet/t
      My *mum drives a big yellow truck. :: mother | sister/t | aunt/t | teacher/t
      Emma will *wrap the big gift. :: cover | unwrap/o | buy/t | break/t
      We had a long *trip to the desert. :: journey | sleep/t | song/t | street/t
      A *stone rolled down the hill. :: rock | wheel/t | ball/t | stick/t
      Jack *washed the car on Sunday. :: cleaned | dirtied/o | drove/t | painted/t
      The jelly is *wobbly. :: shaky | still/o | green/t | sweet/t
      Ruby *shook the box to guess the gift. :: rattled | opened/t | hid/t | painted/t
      I am *certain that I shut the gate. :: sure | unsure/o | sorry/t | proud/t
      The bread smells *fresh. :: newly made | stale/o | sweet/t | burnt/t
      The *kids ran to the playground. :: children | teachers/t | dogs/t | horses/t
      Mum *hugged me at the school gate. :: cuddled | pushed/t | called/t | followed/t
      Sam *yanked the carrot out of the ground. :: pulled | pushed/o | washed/t | ate/t`), lines(`
      The rocket made a *deafening roar. :: very loud | very quiet/o | very long/t | very funny/t
      Max was *embarrassed when he called the teacher Mum. :: red-faced | proud/o | tired/t | hungry/t
      The magpie *snatched my sandwich. :: grabbed | gave back/o | dropped/t | licked/t
      Emma gave a *sensible answer. :: wise | silly/o | loud/t | short/t
      The king’s cloak was *splendid. :: magnificent | awful/o | heavy/t | torn/t
      We *assembled the tent in the dark. :: put together | took apart/o | lost/t | painted/t
      The koala was *drowsy after lunch. :: sleepy | wide awake/o | thirsty/t | lonely/t
      Dad *grumbled about the noise. :: complained | sang/t | forgot/t | asked/t
      The *strange footprints led to our fridge. :: peculiar | ordinary/o | tiny/t | wet/t
      Ruby is *talented at drawing. :: gifted | hopeless/o | noisy/t | new/t
      It is *risky to skate on thin ice. :: dangerous | safe/o | fun/t | cold/t
      The penguin *slid down the icy hill. :: slipped | climbed/t | marched/t | waited/t
      Grandpa *recalled his first day at school. :: remembered | forgot/o | missed=“Missed” means that he was not there. “Recalled” means “remembered”. | drew/t
      The bucket was *leaking. :: dripping | drying/t | floating/t | shining/t
      The two boys *squabbled over the last chip. :: argued | agreed/o | played/t | slept/t
      The sea was *calm this morning. :: still | rough/o | salty/t | cold/t
      Tom *leapt over the hose. :: jumped | tripped/t | looked/t | walked/t
      Grace was *delighted with her new drum. :: very pleased | very sad/o | very noisy/t | very careful/t
      The *aged tortoise is slower than ever. :: elderly | young/o | hungry/t | spotty/t
      Jack *chuckled at the joke. :: laughed | cried/o | yawned/t | pointed/t
      The cook was *annoyed about the mess. :: cross | pleased/o | late/t | busy/t
      A *mighty wave tipped the canoe. :: strong | weak/o | cold/t | green/t
      We *searched for the missing tortoise. :: looked | waited/t | cried/t | paid/t
      Ben *constructed a bridge from sticks. :: built | destroyed/o | crossed/t | painted/t
      The *gigantic truck could not turn. :: massive | tiny/o | red/t | old/t
      The soup was *revolting. :: disgusting | delicious/o | salty/t | cold/t
      The noise *startled the horse. :: frightened | calmed/o | followed/t | helped/t
      The fox was *cautious near the road. :: careful | careless/o | hungry/t | noisy/t
      The *soil in the garden is wet. :: dirt | hill/t | playground/t | tree/t
      Emma *peered through the keyhole. :: looked | shouted/t | crept/t | breathed/t
      The shop has a *huge choice of hats. :: very big | very small/o | funny/t | new/t
      The frog has a *sticky tongue. :: gluey | smooth/o | long/t | pink/t
      Sam *tugged the rope. :: pulled | pushed/o | cut/t | tied/t
      Mum *scrubbed the pots after dinner. :: washed | dirtied/o | filled/t | counted/t
      The *soggy chips were left in the box. :: too wet | crunchy/o | salty/t | cold/t
      Our *curious kitten looked in the box. :: nosy | bored/o | angry/t | sleepy/t
      We *reached the camp before dark. :: got to | left/o | painted/t | saw=You can see a camp and still be far away. “Reached” means “got to”.
      The train *halted beside a cow. :: stopped | started/o | rattled/t | passed/t
      Ruby *swapped her apple for a mango. :: traded | washed/t | peeled/t | cut/t
      The scarecrow has a *ragged coat. :: torn | brand-new/o | warm/t | blue/t
      The bell gave us a *fright. :: scare | rest/t | song/t | prize/t`), lines(`
      The explorer was *courageous in the cave. :: brave | cowardly/o | lost/t | thirsty/t
      Grandma *inspected my muddy boots. :: checked | ignored/o | cleaned/t | hid/t
      Max will *demonstrate his trick. :: show | hide/o | forget/t | enjoy/t
      The queen had an *extraordinary pet. :: amazing | ordinary/o | hungry/t | noisy/t
      There was a *sudden bang in the kitchen. :: unexpected | expected/o | quiet/t | second/t
      The judge gave a *stern look. :: strict | gentle/o | quick/t | tired/t
      We were *grateful for the lift home. :: thankful | ungrateful/o | late/t | early/t
      The lizard was *concealed by the leaves. :: hidden | in plain view/o | tickled/t | fed/t
      Ruby *created a robot from boxes. :: made | destroyed/o | borrowed/t | carried/t
      The farmer has *sufficient hay for winter. :: enough | too little/o | dry/t | golden/t
      The *vacant seat was next to a goat. :: empty | taken/o | wooden/t | broken/t
      Jack *attempted the high jump. :: tried | gave up on/o | won/t | watched/t
      The fog made the road *invisible. :: impossible to see | easy to see/o | colder/t | longer/t
      Emma *requested a second pancake. :: asked for | refused/o | cooked/t | dropped/t
      The *humorous poem was about a sock. :: funny | serious/o | short/t | old/t
      The old lift is *unreliable. :: not to be trusted | trusty/o | noisy/t | slow/t
      The *swift swallow raced past my ear. :: fast | slow/o | small/t | blue/t
      We *observed the ants for an hour. :: watched | ignored/o | fed/t | drew/t
      Sam *combined the two teams. :: joined | separated/o | coached=“Coached” means helping them to play better. “Combined” means “joined”. | beat=“Beat” means winning against them. “Combined” means “joined”.
      The puppy *trembled during the storm. :: shook | kept still/o | barked/t | slept/t
      That was an *awkward place to sit. :: uncomfortable | comfortable/o | sunny/t | high/t
      The guard *demanded our tickets. :: asked firmly for | gave back=“Gave back” means returned. The guard did not have the tickets yet. He was asking for them. | tore/t | found/t
      Our *annual fair is in March. :: yearly | weekly/t | noisy/t | free/t
      The kettle *emitted a loud whistle. :: let out | held in/o | heard/t | copied/t
      The team was *victorious on Friday. :: winning | beaten/o | muddy/t | late/t
      When the phone sang, Grandpa was *bewildered. :: confused | sure/o | pleased/t | asleep/t
      We ate a *substantial breakfast. :: large | very small/o | late/t | cold/t
      The *elderly man danced all night. :: old | young/o | tall/t | cheerful/t
      The horse was *weary after the race. :: tired | full of energy/o | proud/t | thirsty/t
      The snow made the garden *silent. :: soundless | noisy/o | white/t | wet/t
      The girls *located the lost key. :: found | hid/o | cleaned/t | bent/t
      The *enormous pumpkin won first prize. :: gigantic | tiny/o | orange/t | sweet/t
      The captain *selected Tom for the team. :: chose | left out/o | thanked/t | trained/t
      My brother is *anxious about the dentist. :: worried | relaxed/o | angry/t | silly/t
      The old ship *struck a rock. :: hit | missed/o | painted/t | climbed/t
      The *entrance is behind the big tree. :: way in | way out/o | garden/t | playground/t
      Emma was *thrilled with the news. :: excited | bored/o | busy/t | confused/t
      The magician *deceived us with a second coin. :: tricked | told the truth to/o | paid/t | thanked/t
      The market sells *genuine leather boots. :: real | fake/o | brown/t | cheap/t
      Dad’s beard is *untidy today. :: messy | neat/o | grey/t | long/t`)],
  opposite: [lines(`
      The *day was full of rain. :: night | morning=“Morning” is one part of the day. The opposite of “day” is “night”. | week/t | year/t
      Please put the muddy boots *here. :: there | near/s | now/t | again/t
      The *big truck took our old fridge. :: small | large/s | red/t | slow/t
      My brother is very *noisy in the morning. :: quiet | loud/s | hungry/t | slow/t
      Emma is *home today. :: away | inside=“Inside” means not out in the open. The opposite of “home” is “away”. | early/t | again/t
      We sat *near the stage. :: far from | close to/s | under/t | behind/t
      The soup is too *thick. :: thin | lumpy=“Lumpy” means with lumps in it. The opposite of “thick” is “thin”. | hot/t | salty/t
      Ben is the *tallest boy in the band. :: shortest | biggest/s | loudest/t | oldest/t
      The hall was *empty at noon. :: full | bare/s | dark/t | cold/t
      I got up *early today. :: late | at dawn/s | hungry/t | alone/t
      The *top step is broken. :: bottom | highest/s | next/t | wooden/t
      Max wants to *buy a drum. :: sell | pay for/s | play/t | hit=“Hit” is what you do to a drum. The opposite of “buy” is “sell”.
      The boat began to *sink. :: float | go under/s | move/t | leak/t
      Grandpa *laughed at the film. :: cried | giggled/s | shouted/t | looked/t
      Our dog is *thin. :: fat | skinny/s | tall/t | brown/t
      *Stop at the gate. :: go | wait/s | look/t | sing/t
      Ruby *found her left shoe. :: lost | saw=“Saw” means looked at with your eyes. The opposite of “found” is “lost”. | tied/t | cleaned/t
      This is the *best pie in town. :: worst | nicest/s | biggest/t | hottest/t
      The *young lion had a big roar. :: old | baby/s | brave/t | hungry/t
      Put the cup *on the table. :: under | on top of/s | beside/t | near/t
      Mum likes *sweet tea. :: bitter | sugary/s | hot/t | weak=“Weak” tea has only a little taste. The opposite of “sweet” is “bitter”.
      The *poor man had holes in his boots. :: rich | penniless/s | tall/t | kind/t
      Tom *caught the egg. :: dropped | grabbed/s | cooked/t | painted/t
      Grace will *start the race. :: finish | begin/s | win/t | watch/t
      The *ugly duck swam past. :: beautiful | plain/s | hungry/t | noisy/t
      Jack is *right about the time. :: wrong | correct/s | happy/t | late/t
      The street is *busy today. :: quiet | crowded/s | long/t | wet/t
      Please *remember your hat. :: forget | think of/s | wear/t | wash/t
      It was a *cool night. :: warm | chilly/s | long/t | dark/t
      The door was *shut. :: open | closed/s | heavy/t | blue/t
      Sam *lost the game of chess. :: won | was beaten in/s | started/t | watched/t
      The desert is very *dry. :: wet | dusty/s | sandy/t | big/t
      Grandma *whispers when the baby sleeps. :: shouts | speaks softly/s | sings/t | knits/t
      There is *more milk in my cup. :: less | extra/s | cold/t | fresh/t
      A frog sat on my *left foot. :: right | other/t | old/t | brown/t
      We walked *down the hill. :: up | under/t | past/t | around=“Around” the hill means along its sides. The opposite of “down” is “up”.
      The *little gate has a big lock. :: large | small/s | green/t | old/t
      The bus came *before lunch. :: after | ahead of/s | with/t | at=“At lunch” means while we eat. The opposite of “before” is “after”.
      The road is very *straight. :: bendy | direct/s | long/t | dusty/t
      The *strong man picked up the piano. :: weak | mighty/s | tall/t | kind/t`), lines(`
      Emma *trusted the fox. :: doubted | believed/s | fed/t | drew/t
      The tunnel was *narrow. :: wide | thin/s | dark/t | cold/t
      Our kitchen is always *tidy. :: messy | neat/s | warm/t | busy/t
      The lake is *deep in the middle. :: shallow | bottomless/s | cold/t | blue/t
      Sam *mended the toy crane. :: broke | fixed/s | bought/t | painted/t
      Mum *hates the smell of glue. :: loves | dislikes/s | knows/t | remembers/t
      The baby was *asleep in the car. :: awake | dozing/s | hungry/t | happy/t
      We found the *entrance to the cave. :: exit | way in/s | key/t | map/t
      Grace *lowered the sail. :: raised | dropped/s | mended/t | washed/t
      It is *possible to walk there. :: impossible | likely=“Likely” means that it will probably happen. The opposite of “possible” is “impossible”. | tiring/t | fun/t
      The monkey was *cheeky to the king. :: polite | rude/s | funny/t | loyal/t
      The road to the farm is *rough. :: smooth | bumpy/s | long/t | empty/t
      The *guilty dog hid under the bed. :: innocent | sorry=“Sorry” is how you may feel when you did it. The opposite of “guilty” is “innocent”. | hungry/t | tired/t
      Ben *sold his old bike. :: bought | traded/s | rode/t | cleaned/t
      The *cheap umbrella broke on Monday. :: expensive | low-priced/s | pink/t | wet/t
      It was a *foolish thing to do. :: wise | silly/s | quick/t | easy/t
      Tom *packed his bag. :: emptied | filled/s | found/t | washed/t
      The puppy grew *bigger every week. :: smaller | larger/s | louder/t | cleverer/t
      This path is *dangerous at night. :: safe | risky/s | dark/t | quiet/t
      We *followed the ducks. :: led | went after/s | fed/t | counted/t
      The *cowardly lion ran from a mouse. :: brave | scared=“Scared” is only how you feel. A brave lion can be scared, too. | hungry/t | noisy/t
      Ruby gave me a *friendly wave. :: unfriendly | kind/s | quick/t | tired/t
      The captain *shouted the order. :: whispered | yelled/s | forgot/t | wrote/t
      Our team was *lucky today. :: unlucky | fortunate/s | muddy/t | tired/t
      Max *hid the birthday cake. :: showed | covered up/s | ate/t | cut/t
      Jack speaks *politely to the birds. :: rudely | nicely/s | often/t | loudly/t
      The jar was *full of buttons. :: empty | packed/s | old/t | heavy/t
      The balloon went *higher. :: lower | further up/s | slower/t | faster/t
      The wizard’s room was *dirty. :: clean | filthy/s | round/t | dark/t
      This knot is too *tight. :: loose | firm/s | big/t | old/t
      Dad *always sings in the shower. :: never | every time/s | sometimes/t | loudly/t
      The nurse was *gentle with my sore foot. :: rough | careful/s | busy/t | quick/t
      The plane *landed at noon. :: took off | touched down/s | turned/t | shook/t
      The *healthy plant is by the window. :: sick | strong/s | tall/t | thirsty/t
      We were *bored on the long trip. :: interested | fed up/s | thirsty/t | squashed/t
      Emma *shared her chips. :: kept | gave out/s | cooked/t | salted/t
      The *difficult puzzle took all day. :: easy | hard/s | new/t | wooden/t
      We can swim in the *summer. :: winter | hot season/s | morning/t | river/t
      The scooter went *slowly up the hill. :: quickly | at a crawl/s | noisily/t | bravely/t
      My *upstairs neighbour plays the tuba. :: downstairs | above us/s | friendly/t | new/t`), lines(`
      The old bridge is *sturdy. :: flimsy | strong/s | narrow/t | famous/t
      The king *permitted music at dinner. :: banned | allowed/s | played/t | enjoyed=“Enjoyed” means liked it a lot. The opposite of “permitted” is “banned”.
      Grandma’s story had a *cheerful ending. :: miserable | happy/s | sudden/t | clever/t
      The river water is *clear today. :: cloudy | see-through/s | freezing/t | deep/t
      The *ancient vase fell off the shelf. :: modern | very old/s | blue/t | precious/t
      Ben *defended the castle. :: attacked | guarded/s | painted/t | visited/t
      The *humble winner thanked the other team. :: boastful | modest/s | tired/t | young/t
      The magician made the rabbit *vanish. :: appear | disappear/s | sneeze/t | hop/t
      The class *increased the size of its garden. :: reduced | made bigger/s | measured/t | drew/t
      Ruby was *relaxed before the show. :: tense | calm/s | early/t | thirsty/t
      The market is *noisy at dawn. :: peaceful | loud/s | cold/t | colourful/t
      Jack *admitted that he ate the cake. :: denied | owned up/s | forgot/t | heard/t
      It was a *temporary fence. :: permanent | short-term/s | wooden/t | crooked/t
      The judge was *fair to both teams. :: unfair | just/s | new/t | friendly/t
      Sam gave a *foolish answer. :: sensible | silly/s | short/t | loud/t
      The *front wheel came off the billycart. :: rear | first=“First” means before all the others. The opposite of “front” is “rear”, and that means at the back. | wooden/t | left/t
      The rope is *slack. :: tight | loose/s | long/t | thick/t
      The ship *departed at noon. :: arrived | set off/s | sank/t | turned/t
      There was *plenty to drink. :: too little | lots/s | clean/t | cold/t
      The old man was *wealthy. :: poor | rich/s | tall/t | friendly/t
      It was a *major storm. :: minor | big/s | sudden/t | noisy/t
      Emma *succeeded at the third try. :: failed | managed/s | laughed/t | stopped=“Stopped” means not trying any more. She did try a third time.
      The farmer sells *frozen peas. :: fresh | icy/s | green/t | tiny/t
      Max is *patient with his little sister. :: impatient | calm/s | playful/t | honest/t
      The spy *revealed the secret. :: hid | told/s | wrote/t | forgot/t
      The *entrance to the hall is locked. :: exit | way in/s | window/t | stage/t
      The climbers had a *difficult day. :: simple | hard/s | cold/t | long/t
      Tom *lengthened the washing line. :: shortened | made longer/s | tied/t | cleaned/t
      The bottom shelf was *bare. :: full | empty/s | wooden/t | clean/t
      The *graceful skater bowed. :: clumsy | elegant/s | young/t | cold/t
      The queen’s robe was *plain. :: fancy | simple/s | long/t | warm/t
      We heard a *joyful song. :: sorrowful | cheerful/s | short/t | loud/t
      Grandpa *tightened the lid. :: loosened | closed firmly/s | washed/t | lost/t
      This medicine tastes *bitter. :: sweet | sour=“Sour” is another taste, like lemon. The opposite of “bitter” is “sweet”. | strong=“Strong” means that there is a lot of taste. The opposite of “bitter” is “sweet”. | cold/t
      The twins are very *different. :: alike | not the same/s | tall/t | funny/t
      Only the cat *remained. :: left | stayed/s | slept/t | laughed/t
      The branch was *flexible. :: stiff | bendy/s | long/t | dead/t
      The *maximum number of riders is ten. :: minimum | largest/s | exact/t | usual/t
      Mum was *certain about the time. :: unsure | positive/s | cross/t | worried/t
      The troll was *hostile to visitors. :: welcoming | unfriendly/s | hairy/t | sleepy/t
      The *exterior of the house is blue. :: interior | outside/s | roof/t | door/t`)],
  shades: [lines(`
      The kettle was off all night. Now the water is ___. :: cool | boiling/s | steaming/s | burning/s :: off all night
      The trucks on my shelf fit in a matchbox. They are ___. :: tiny | huge/o | enormous/o | long/o :: fit in a matchbox
      Emma’s kite broke, but Dad can fix it. She is a bit ___. :: upset | heartbroken/s | thrilled=“Thrilled” means very, very happy. Her kite broke, so she is not. | joyful=“Joyful” means full of happy feelings. Her kite broke, so she is not. :: Dad can fix it
      The music was so loud that the cups shook. It was ___. :: deafening | quiet/o | soft/o | silent/o :: the cups shook
      A snail went past us because we walked so ___. :: slowly | quickly/o | fast/o | swiftly/o :: A snail went past us
      Jack ate three pies, two eggs and a cake. He is ___. :: stuffed | hungry/o | starving/o | peckish/o :: three pies, two eggs and a cake
      Ruby jumped and screamed when the bat flew at her. She was ___. :: terrified | calm/o | relaxed/o | fearless/o :: jumped and screamed
      The jumper has one small mark on it. It is a bit ___. :: dirty | filthy/s | spotless/o | perfect/o :: one small mark
      The pigs rolled in mud all day. They are ___. :: filthy | clean/o | spotless/o | tidy/o :: rolled in mud all day
      I sneezed one time. It was a very ___ cold. :: mild | terrible/s | dreadful/s | deadly/s :: one time
      The lolly was so sour that my eyes watered. It was ___. :: very sour | a bit sour/w | sweet/o | sugary/o :: my eyes watered
      The ladder only had two steps. It was ___. :: short | tall/o | towering/o | high/o :: only had two steps
      The tower goes up past the clouds. It is ___. :: towering | low/o | short/o | flat/o :: past the clouds
      Ben waited one minute for the bus. It was a ___ wait. :: short | long/o | endless/s | weekly/t :: one minute
      The baby is sleeping, so close the door ___. :: gently | hard/o | noisily/o | roughly/o :: The baby is sleeping
      Tom kicked the ball so ___ that it flew over the school. :: hard | gently/o | softly/o | lightly/o :: it flew over the school
      The wind just moved the leaves. It was a ___. :: breeze | storm/s | cyclone/s | hurricane/s :: just moved the leaves
      The wind lifted a car. It was a ___. :: cyclone | breeze/w | puff/w | breath/w :: lifted a car
      I had one drink and now I feel fine. I was a bit ___. :: thirsty | parched/s | full=“Full” means that you cannot eat or drink any more. This child needed a drink, so the word is “thirsty”. | soaked/t :: one drink
      The dog had no water all day. It was ___. :: parched | wet/o | soaked/o | flooded=“Flooded” means with water all over it. This dog had no water, so the word is “parched”. :: no water all day
      Sam got one sum wrong out of fifty. His work was ___. :: very good | awful/o | bad/o | poor/o :: one sum wrong out of fifty
      The film was so sad that everybody ___ out loud. :: sobbed | sniffed/w | smiled/o | grinned/o :: so sad
      It was a funny joke. Grandpa ___ until his hat fell off. :: roared | smiled/w | grinned/w | frowned/o :: until his hat fell off
      The joke was a little bit funny. Emma ___ for a second. :: smiled | roared/s | howled/s | wept/o :: a little bit funny
      The giant put his foot down and the ground shook. He ___. :: stomped | tiptoed/w | crept/w | sneaked/w :: the ground shook
      The room had one lamp in the corner. It was ___. :: dim | dazzling=“Dazzling” is very, very bright. There was only one lamp. | blinding=“Blinding” is so bright that it hurts your eyes. There was only one lamp. | pitch-black=“Pitch-black” means no light at all. But there was one lamp. :: one lamp in the corner
      The sun on the snow made us shut our eyes. It was ___. :: dazzling | dim/w | dark/o | gloomy/o :: made us shut our eyes
      I opened the door with one finger. It was ___. :: light | heavy/o | stuck/o | jammed/o :: with one finger
      Two men could not lift the box. It was ___. :: very heavy | light/o | weightless/o | easy=“Easy” means not hard to do. Two men could not lift the box, so it was not easy. :: Two men could not lift
      Max took a tiny ___ of the hot tea. :: sip | gulp/s | bucket=A “bucket” holds far too much tea for anybody. A “sip” is a tiny drink. | jug=A “jug” is what we pour from. A “sip” is a tiny drink. :: tiny
      The camel put its head in the bucket and took a huge ___. :: gulp | sip/w | drop/w | taste/w :: huge
      There were nine people on the whole beach. It was ___. :: quiet | packed/o | crowded/o | busy/o :: nine people on the whole beach
      Nobody could move on the train. It was ___. :: packed | empty/o | bare/o | roomy/o :: Nobody could move
      Mum tapped the egg and one thin line came. The egg was ___. :: cracked | smashed/s | crushed/s | flattened/s :: one thin line
      The bus ran over my egg. The egg was ___. :: smashed | cracked/w | chipped/w | fine/o :: ran over my egg
      I like peas, but I like chips more. Peas are ___. :: good | awful/o | horrible/o | nasty/o :: I like peas
      Our cat will not go near the bath. She ___ it. :: hates | likes/o | loves/o | enjoys/o :: will not go near
      The path went up a little. The hill was ___. :: gentle | steep/s | towering/s | deep=We say that a hole is deep, not a hill. The clue is “up a little”. :: up a little
      We needed ropes to get up the hill. It was ___. :: steep | flat/o | gentle/w | low/o :: needed ropes
      The knife could not cut butter. It was ___. :: blunt | sharp/o | pointed/o | prickly/t :: could not cut butter
      The puppy is just one day old. It is ___. :: very young | old/o | ancient/o | grown-up/o :: just one day old
      The bus came two minutes after nine, not at nine. It was ___ late. :: a little | very/s | hours=“Hours” late is much too long. It was only two minutes. | days=“Days” late is much too long. It was only two minutes. :: two minutes after nine
      Everybody on the ship could see the whale. It was ___. :: gigantic | small/o | tiny/o | hidden=“Hidden” means that nobody can see it. But everybody could see this whale. :: Everybody on the ship could see
      The cake was so ___ that we licked the plate. :: delicious | bad/o | horrible/o | disgusting/o :: we licked the plate
      Ruby had to hold her nose near the bin. The smell was ___. :: disgusting | nice/o | lovely/o | sweet/o :: had to hold her nose`), lines(`
      silent, ___, deafening :: loud | soundless=“Soundless” means the same as “silent”. We need a word between “silent” and “deafening”. | red/t | tall/t :: how much noise there is :: quietest to loudest
      like, ___, adore :: love | hate/b | forget/t | carry/t :: how much we like something :: least to most
      short, ___, towering :: tall | tiny/b | old/t | round/t :: how tall something is :: shortest to tallest
      smile, ___, roar :: chuckle | frown=A “frown” is not a laugh at all. It goes with a bad mood. | sleep/t | walk/t :: how much we laugh :: least to most
      walk, ___, race :: jog | crawl/b | sit/b | talk/t :: how fast we go :: slowest to fastest
      worried, ___, terrified :: scared | calm/b | hungry/t | proud/t :: how afraid someone is :: least afraid to most
      tired, ___, worn out :: very tired | wide awake/b | very tall/t | very late/t :: how much we need a rest :: least tired to most
      puddle, ___, ocean :: lake | drop/b | hill/t | tree/t :: how much water there is :: smallest to biggest
      pebble, ___, mountain :: hill | grain of sand/b | river/t | cloud/t :: how big these are :: smallest to biggest
      village, ___, city :: town | house/b | river/t | country/a :: how big a place is :: smallest to biggest
      never, ___, always :: often | not ever=“Not ever” means the same as “never”. We need a word between “never” and “always”. | loudly/t | quickly/t :: how many times it happens :: least to most
      none, ___, all :: some | zero=“Zero” means the same as “none”. We need a word between “none” and “all”. | red/t | big/t :: how much there is :: least to most
      minute, ___, day :: hour | second/b | week/a | year/a :: how long the time is :: shortest to longest
      baby, ___, adult :: teenager | egg/t | nurse/t | grandparent/a :: how old a person is :: youngest to oldest
      bad, ___, disgusting :: horrible | fine/b | good/b | tall/t :: how bad something is :: least bad to worst
      drop, ___, big gulp :: sip | bucket/a | spoon/t | plate/t :: how much we drink at once :: least to most
      tap, ___, smash :: hit | touch/b | sing/t | wave/t :: how hard we hit something :: softest to hardest
      flat, ___, steep :: sloping | wet/t | green/t | busy/t :: how much a road goes up :: flattest to steepest
      glow, ___, blaze :: shine | fade/b | ring/t | melt/t :: how bright a light is :: dimmest to brightest
      slow, ___, very fast :: quick | still/b | loud/t | dry/t :: how fast something is :: slowest to fastest
      thin, ___, enormous :: plump | bony/b | clever/t | early/t :: how fat an animal is :: thinnest to fattest
      okay, ___, perfect :: very good | awful/b | very wet/t | very loud/t :: how good something is :: least good to best
      interested, ___, thrilled :: excited | bored/b | tall/t | dirty/t :: how excited someone is :: least to most
      mild, ___, burning :: hot | icy/b | chilly/b | sticky/t :: how hot something is :: coolest to hottest
      Tom broke his arm in two places. It was ___. :: very painful | itchy/w | sore/w | fine/o :: broke his arm in two places
      The mosquito bite was only ___. :: itchy | agony/s | deadly/s | numb/t :: mosquito bite
      Every seat had four people on it. The bus was ___. :: overcrowded | full/w | quiet=“Quiet” is about noise. Four people on every seat is about how many there were. | empty/o :: Every seat had four people
      Max was so ___ that he could not speak or move. :: terrified | worried/w | uneasy/w | relaxed/o :: could not speak or move
      Grace checked the lock once, just in case. She was ___. :: careful | panicking=“Panicking” means being so afraid that you cannot think. She was calm. | careless/o | reckless/o :: just in case
      The rain had stopped, but the grass was still a little ___. :: damp | flooded/s | dry=“Dry” is the opposite of “wet”. It had just rained, so the grass was still a little wet. | dusty=“Dusty” means with dry dirt on it. The rain had washed the grass. :: a little
      Dad only wanted a small bite, so he ___ the pie. :: tasted | devoured/s | finished/s | gobbled/s :: a small bite
      The queen owned forty castles and a gold bath. She was ___. :: very rich | comfortable/w | poor/o | penniless/o :: forty castles and a gold bath
      The old rope snapped with a tiny pull. It was very ___. :: weak | strong/o | tough/o | sturdy/o :: with a tiny pull
      Ben missed one line of the song. He made a ___ mistake. :: small | terrible/s | huge/s | dreadful/s :: one line
      The elephant sat on our car. The damage was ___. :: terrible | tiny/w | slight/w | small/w :: elephant sat on our car
      Jack had heard the story ninety times. He was ___ of it. :: sick and tired | fond=“Fond of” means liking it a lot. Ninety times is far too many, so Jack does not like it any more. | a bit bored/w | proud/t :: ninety times
      We could hear one bird, far away. The bush was ___. :: quiet | deafening/s | noisy/o | loud/o :: one bird, far away
      Emma ran to the window and back forty times. She was ___ to go. :: very keen | willing/w | unwilling/o | sorry=“Sorry to go” means sad that you have to leave. Emma ran back and forth because she wanted to go so much. :: forty times
      My ice cream was only a little soft. It had begun to ___. :: melt | boil=“Boil” means getting so hot that it bubbles. The ice cream was only a little soft. | burn=“Burn” is what a fire makes things do. Soft ice cream has begun to melt. | freeze/o :: a little soft
      The car went past so fast that my hat flew off. It ___ by. :: zoomed | rolled/w | crept/w | crawled/w :: so fast
      A feather fell on the drum. It made a ___ sound. :: faint | thundering/s | loud/o | booming/s :: A feather
      The goat ate the whole hedge in one go. It was ___. :: very greedy | peckish/w | weak/t | fussy/o :: the whole hedge
      Sam put on one more jumper. It was a bit ___. :: chilly | freezing/s | boiling/o | hot/o :: one more jumper`), lines(`
      The lost dog was all bones and had not eaten for weeks. It was ___. :: starving | peckish/w | plump/o | stuffed/o :: had not eaten for weeks
      Ruby won by one point. It was a ___ win. :: narrow | huge/s | massive/s | easy=“Easy” means with no trouble. One point more is very close. :: by one point
      The team won by ninety points. It was a ___ win. :: crushing | narrow/w | close/w | tiny/w :: by ninety points
      The mouse was so scared that it could not move. It was ___. :: petrified | uneasy/w | nervous/w | calm/o :: so scared that it could not move
      Emma felt a little shaky before her speech. She was ___. :: nervous | petrified/s | terrified/s | fearless/o :: a little shaky
      The old book fell to bits when I touched it. It was very ___. :: fragile | sturdy/o | tough/o | solid/o :: fell to bits when I touched it
      Max looked at the painting for an hour. He ___ it. :: studied | glimpsed/w | skimmed/w | missed/o :: for an hour
      Tom read only the headings of the book. He ___ it. :: skimmed | studied/s | memorised/s | wrote/t :: only the headings
      Grandma held the baby bird in her open hand. She held it ___. :: lightly | tightly/s | roughly/o | firmly/s :: in her open hand
      The climber held the rope with all his strength. He ___ it. :: gripped | touched/w | brushed/w | tapped/w :: with all his strength
      The thief ran past and took the bag in one second. He ___ it. :: snatched | accepted=“Accepted” means taking what somebody gives you. Nobody gave him the bag. | borrowed=“Borrowed” means that you will give it back. A thief does not. | returned=“Returned” means gave it back. The thief took the bag. :: in one second
      The bee sting hurt a little. The pain was ___. :: slight | unbearable/s | terrible/s | dreadful/s :: hurt a little
      The river covered all the houses. It was a ___. :: flood | puddle/w | trickle/w | splash/w :: covered all the houses
      The crowd was so loud that the windows shook. They ___. :: roared | murmured/w | hummed/w | whispered/w :: the windows shook
      Two friends spoke softly at the back of the hall. They ___. :: murmured | bellowed/s | roared/s | screeched/s :: spoke softly
      Dad said the room was not tidy, but it was not awful. It was a bit ___. :: messy | disgusting/s | spotless/o | filthy/s :: not tidy, but it was not awful
      The doctors scrubbed the room three times. It was ___. :: spotless | dusty/o | grubby/o | fairly clean/w :: scrubbed the room three times
      The king had never seen anything so lovely. He said it was ___. :: magnificent | pleasant/w | fine/w | ugly/o :: never seen anything so lovely
      Our weather was not hot, not cold, not wet. It was ___. :: mild | scorching/s | freezing/s | stormy/s :: not hot, not cold, not wet
      You could fry an egg on the road. It was a ___ day. :: scorching | warm/w | mild/w | chilly/o :: fry an egg on the road
      The snail and the tortoise both moved at a ___. :: crawl | gallop/s | sprint/s | dash/s :: snail
      The horse crossed the paddock at top speed. It ___. :: galloped | trotted/w | ambled/w | plodded/w :: at top speed
      My legs were heavy with mud, so I ___ home. :: plodded | skipped=“Skipped” means taking light, happy hops. Heavy legs do not skip. | raced/s | danced=“Danced” means moving to music. Heavy legs do not dance. :: legs were heavy with mud
      We had all day, so we ___ along the beach. :: ambled | raced/s | rushed/s | sprinted/s :: had all day
      The twins had a small fight about a pencil. It was a ___. :: squabble | war/s | battle/s | party/t :: a small fight
      Ten thousand soldiers fought for a week. It was a ___. :: battle | squabble/w | game=A “game” is for fun. Ten thousand soldiers do not fight for fun. | quarrel/w :: Ten thousand soldiers
      Grandpa was so ___ that he fell asleep in his soup. :: exhausted | wide awake/o | rested/o | lively/o :: fell asleep in his soup
      Ben asked again and again, on his knees. He ___ for a dog. :: begged | asked/w | hinted/w | refused/o :: again and again, on his knees
      The coat was a tiny bit too long. Mum made a ___ change. :: slight | enormous/s | major/s | complete/s :: a tiny bit
      The old house was pulled down and built again. It was a ___ change. :: complete | slight/w | small/w | minor/w :: pulled down and built again
      I was so ___ that I read the whole book in one night. :: fascinated | bored/o | mildly interested/w | sleepy/t :: read the whole book in one night
      The film was ___. Even the ushers fell asleep. :: extremely dull | a bit slow/w | exciting/o | thrilling/o :: Even the ushers fell asleep
      One cloud passed over the sun. The light ___ for a moment. :: faded | vanished/s | died/s | blazed/o :: One cloud
      The candle gave a small, weak light. It ___. :: flickered | blazed/s | exploded/s | dazzled/s :: small, weak light
      The bonfire could be seen from the next town. It ___. :: blazed | flickered/w | glimmered/w | faded/o :: seen from the next town
      The puppy cried softly at the door. It ___. :: whimpered | howled/s | roared/s | bellowed/s :: cried softly
      Jack was told a secret that nobody else can know. It is ___. :: top secret | well known/o | fairly private/w | famous/o :: nobody else can know
      My sister won every piano prize in the country. She plays the piano ___. :: brilliantly | badly/o | quite well/w | poorly/o :: every piano prize
      The frog was a little surprised and blinked. It was ___. :: startled | horrified/s | bored/o | thunderstruck/s :: a little surprised
      The queen jumped back and screamed at the snake. She was ___. :: horrified | surprised/w | pleased/o | amused/o :: jumped back and screamed
      The gate made a long, high sound. It ___. :: squeaked | boomed/t | thundered/t | rumbled/t :: long, high sound
      The far-off thunder was low and soft. It ___. :: rumbled | crashed/s | exploded/s | squeaked/t :: low and soft
      The desert town had one shower in five years. Rain is ___ there. :: very rare | common/o | a little unusual/w | daily/o :: one shower in five years`)],
  parts: [lines(`
      It was *unkind to hide her shoes. :: not kind | very kind/b | kind again/re- | a little kind/b :: un-
      The road is *uneven here. :: not even | very even/b | even again/re- | a little even/b :: un-
      Tom felt *unwell after the ride. :: not well | very well/b | well again/re- | a little well/b :: un-
      That number is *unlucky for me. :: not lucky | very lucky/b | lucky again/re- | a little lucky/b :: un-
      My bed is *untidy. :: not tidy | very tidy/b | tidy again/re- | a little tidy/b :: un-
      The baby is *unhurt. :: not hurt | very hurt/b | hurt again/re- | hurt a little/b :: un-
      This story is *untrue. :: not true | very true/b | true again/re- | a little true/b :: un-
      The end of the film was *unclear. :: not clear | very clear/b | clear again/re- | a little clear/b :: un-
      I have lost my key, so I cannot get in. I cannot ___ the door. :: unlock | lock=“Lock” means to shut it with a key. We want to get in.  | relock/re- :: un- :: open the lock
      Please ___ your coat before you take it off. :: unbutton | button/b | rebutton/re- :: un- :: undo the buttons
      Jack never tells a lie. A lie is ___. :: untrue | true/b | truer=“Truer” means “more true”. But a lie is not true at all. :: un- :: not true
      The brown snake moved, and we felt ___. :: unsafe | safe/b | safely/-ly :: un- :: not safe
      To fill a cup again is to ___ it. :: refill | fill/b | filler/-er :: re- :: fill again
      To draw a picture again is to ___ it. :: redraw | draw/b | undrawn/un- :: re- :: draw again
      To write a story again is to ___ it. :: rewrite | write/b | writer/-er :: re- :: write again
      To tape a box again is to ___ it. :: retape | untape/un- | taped/b :: re- :: tape again
      We will *replay the song after lunch. :: play it again | not play it/un- | play it badly/mis- | play it for the first time/b :: re-
      Max must *retie his boots. :: tie them again | not tie them/un- | tie them badly/mis- | tie them for the first time/b :: re-
      Mum will *repaint the fence. :: paint it again | not paint it/un- | paint it badly/mis- | paint it for the first time/b :: re-
      I want to *retell the joke. :: tell it again | not tell it/un- | tell it badly/mis- | tell it for the first time/b :: re-
      The class will *replant the beans. :: plant them again | not plant them/un- | plant them badly/mis- | plant them for the first time/b :: re-
      Dad has to *repack the car. :: pack it again | not pack it/un- | pack it badly/mis- | pack it for the first time/b :: re-
      Please *recount the eggs. :: count them again | not count them/un- | count them badly/mis- | count them for the first time/b :: re-
      We will *revisit the zoo in May. :: visit it again | not visit it/un- | visit it badly/mis- | visit it for the first time/b :: re-
      The *baker gets up at four. :: a person who bakes | to bake again/re- | a person who never bakes/-less | a loaf of bread/x :: -er
      Our *teacher can juggle. :: a person who teaches | to teach again/re- | a person who never teaches/-less | a school desk/x :: -er
      The *dancer spun like a top. :: a person who dances | to dance again/re- | a person who never dances/-less | a wooden floor/x :: -er
      A *swimmer waved from the boat. :: a person who swims | to swim again/re- | a person who never swims/-less | a deep pool/x :: -er
      The *builder sang on the roof. :: a person who builds | to build again/re- | a person who never builds/-less | a new house/x :: -er
      One *runner lost a shoe. :: a person who runs | to run again/re- | a person who never runs/-less | a long race/x :: -er
      The *reader turned the page. :: a person who reads | to read again/re- | a person who never reads/-less | a thick book/x :: -er
      The *camper heard a possum. :: a person who camps | to camp again/re- | a person who never camps/-less | a small tent/x :: -er
      A person who teaches is a ___. :: teacher | teaching/b | reteach/re- :: -er :: a person who teaches
      Grandpa grows roses. He is a ___. :: gardener | garden/b | gardening/b :: -er :: a person who gardens
      The ___ wore white shoes and a gold dress. :: dancer | dance/b | dancing/b :: -er :: a person who dances
      Emma kicks for our team. She is our best ___. :: kicker | kick/b | kicking/b :: -er :: a person who kicks
      The ___ wore a helmet on the steep road. :: rider | ride/b | riding/b :: -er :: a person who rides
      One ___ hit the ball over the shed. :: player | play/b | replay/re- :: -er :: a person who plays
      The snake *uncurled on the warm rock. :: stopped being in a curl | made a tight curl/b | curled up again/re- | curled up badly/mis- :: un-
      Ruby *unrolled the map. :: opened it out | rolled it up/b | rolled it up again/re- | rolled it up badly/mis- :: un-
      I *unplugged the noisy toaster. :: took the plug out | put the plug in/b | put the plug in again/re- | put the plug in badly/mis- :: un-
      Sam *untangled the kite string. :: took the knots out | made more knots/b | made knots again/re- | made knots badly/mis- :: un-`), lines(`
      The nurse was *cheerful all night. :: full of cheer | without any cheer/-less | with just a little cheer/b | a person with cheer/-er :: -ful
      It was a *joyful party. :: full of joy | without any joy/-less | with just a little joy/b | a person with joy/-er :: -ful
      The wizard was *powerful. :: full of power | without any power/-less | with just a little power/b | a person with power/-er :: -ful
      The garden was *colourful in spring. :: full of colour | without any colour/-less | with just a little colour/b | a person with colour/-er :: -ful
      The new clown is *skilful. :: full of skill | without any skill/-less | with just a little skill/b | a person with skill/-er :: -ful
      Tell me a *truthful story. :: full of truth | without any truth/-less | with just a little truth/b | a person with truth/-er :: -ful
      The bush was *peaceful at dawn. :: full of peace | without any peace/-less | with just a little peace/b | a person with peace/-er :: -ful
      The *graceful swan swam by. :: full of grace | without any grace/-less | with just a little grace/b | a person with grace/-er :: -ful
      The night was *moonless. :: without a moon | with a big moon/-ful | with two moons/b | with a small moon/b :: -less
      The *toothless shark ate jelly. :: without teeth | with lots of teeth/-ful | with only a few teeth/b | with new teeth/b :: -less
      The *sleeveless shirt was too cold for snow. :: without sleeves | with lots of sleeves/-ful | with only a few sleeves/b | with new sleeves/b :: -less
      The bird sat on a *leafless tree. :: without leaves | with lots of leaves/-ful | with only a few leaves/b | with new leaves/b :: -less
      A snake is *legless. :: without legs | with lots of legs/-ful | with only a few legs/b | with new legs/b :: -less
      The day was *windless, so no kites flew. :: without wind | with lots of wind/-ful | with just a little wind/b | with too much wind/b :: -less
      This soup is *tasteless. :: without taste | with lots of taste/-ful | with just a little taste/b | with too much taste/b :: -less
      The desert was *treeless. :: without trees | with lots of trees/-ful | with only a few trees/b | with new trees/b :: -less
      The rose had no thorns. It was ___. :: thornless | thorny/b | thorns/b :: -less :: without thorns
      The night was so noisy that we had no sleep. It was ___. :: sleepless | sleepy/b | sleeper/-er :: -less :: without sleep
      The old boat has no motor and no sails. It is ___. :: useless | useful/-ful | reused/re- :: -less :: without any use
      A box with wheels moves, but a ___ box just sits there. :: wheelless | wheeled/b | wheeler/-er :: -less :: without wheels
      The bush after the fire had no birds and no sound. It was ___. :: lifeless | lifelike/b | relive/re- :: -less :: without life
      Thank you for all your help. You are very ___. :: helpful | helpless/-less | helper/-er :: -ful :: helping a lot
      Jack’s torch works well and we need it. It is ___. :: useful | useless/-less | misused/mis- :: -ful :: helping us with something
      The baby fell, so now it is ___ on the stairs. :: fearful | fearless/-less | feared/b :: -ful :: afraid
      Never play with matches. Fire can be ___. :: harmful | harmless/-less | harmed/b :: -ful :: full of harm
      Ruby hopes that we will win. She is ___. :: hopeful | hopeless/-less | hoped/b :: -ful :: full of hope
      I do not think the same as you. I ___. :: disagree | agree/b | agreeing/b :: dis- :: do not think the same
      Mum does not like loud drums. She ___ them. :: dislikes | likes/b | liking/b :: dis- :: does not like
      The puppy will not do what I say. It ___ me. :: disobeys | obeys/b | obeyed/b :: dis- :: does not do what it is told
      The fox *disappeared into the fog. :: could not be seen any more | came into sight/b | came into sight again/re- | was seen before/pre- :: dis-
      The two maps *disagree about the river. :: do not say the same | say the same/b | say the same again/re- | said it first/pre- :: dis-
      The *dishonest fox sold a painted egg. :: not honest | very honest/b | honest again/re- | full of honey=“Honest” only looks like “honey”. It means telling the truth. :: dis-
      Grandma was *displeased with the muddy floor. :: not pleased | very pleased/b | pleased again/re- | a little pleased/b :: dis-
      The door was *disconnected from the bell. :: not joined to it | joined to it/b | joined to it again/re- | joined to it badly/mis- :: dis-
      We *discontinued the game when it got dark. :: did not go on with it | went on with it/b | began it again/re- | began it early/pre- :: dis-
      The class *rewrote the ending. :: wrote it again | did not write it/un- | wrote it badly/mis- | wrote it for the first time/b :: re-
      Emma *reloaded the wheelbarrow. :: loaded it again | did not load it/un- | loaded it badly/mis- | loaded it for the first time/b :: re-
      Dad *reheated the pies. :: heated them again | did not heat them/un- | heated them badly/mis- | heated them for the first time/b :: re-
      Tom *remade his bed. :: made it again | did not make it/un- | made it badly/mis- | made it for the first time/b :: re-
      The guard *rechecked our tickets. :: checked them again | did not check them/un- | checked them badly/mis- | checked them for the first time/b :: re-
      Max *rejoined the team in May. :: joined it again | did not join it/un- | joined it badly/mis- | joined it for the first time/b :: re-
      The lion tamer was *unafraid. :: not afraid | very afraid/b | afraid again/re- | a little afraid/b :: un-
      Sam was *unaware of the bee on his hat. :: not aware of it | very aware of it/b | aware of it again/re- | a little aware of it/b :: un-
      The gift was *unexpected. :: not expected | very expected/b | expected again/re- | a little expected/b :: un-
      The *unfriendly goose chased us. :: not friendly | very friendly/b | friendly again/re- | a little friendly/b :: un-
      The *unripe mango was green. :: not ripe | very ripe/b | ripe again/re- | a little ripe/b :: un-
      It is *unusual to see snow here. :: not usual | very usual/b | usual again/re- | a little usual/b :: un-`), lines(`
      Ben *misspelt his own name. :: spelt it wrongly | spelt it perfectly/b | spelt it again/re- | spelt it before that/pre- :: mis-
      I *misjudged the jump and landed in the mud. :: judged it wrongly | judged it perfectly/b | judged it again/re- | judged it before that/pre- :: mis-
      Do not *misuse the hammer. :: use it in the wrong way | use it in the right way/b | use it again/re- | use it before others/pre- :: mis-
      The puppy *misbehaved at the wedding. :: behaved badly | behaved well/b | behaved well again/re- | behaved well before that/pre- :: mis-
      The scorer *miscounted the goals. :: counted them wrongly | counted them correctly/b | counted them again/re- | counted them before that/pre- :: mis-
      Grandpa *misheard the question. :: heard it wrongly | heard it clearly/b | heard it again/re- | heard it first/pre- :: mis-
      We *misunderstood the map. :: got the wrong meaning | got the right meaning/b | worked it out again/re- | worked it out before that/pre- :: mis-
      Ruby *mistook a stick for a snake. :: got it wrong | got it right/b | got it back/re- | got it early/pre- :: mis-
      The spy was *misinformed about the time. :: told the wrong thing | told the right thing/b | told again/re- | told before others/pre- :: mis-
      I put my glasses in the wrong place. I ___ them. :: misplaced | replaced=“Replaced” means put a new one there. Nobody did that. | placed/b :: mis- :: put in the wrong place
      The bus driver read the sign wrongly. He ___ it. :: misread | reread/re- | reader/-er :: mis- :: read wrongly
      The tall boy jumped on the piano. He ___ at the party. :: misbehaved | behaved/b | behaves/b :: mis- :: behaved badly
      You heard “cat”, but I said “hat”. You ___ me. :: misheard | heard/b | reheard/re- :: mis- :: heard wrongly
      The *precooked rice only needs one minute. :: cooked before we buy it | cooked again/re- | cooked badly/mis- | never cooked/b :: pre-
      My sister goes to *preschool. :: a place to learn before school | school for the second time/re- | a very bad school/mis- | school for adults/b :: pre-
      The timber was *precut for us. :: cut before we got it | cut again/re- | cut wrongly/mis- | never cut/b :: pre-
      The puppets had a *prearranged signal. :: planned before the show | planned again/re- | planned badly/mis- | never planned/b :: pre-
      The *preseason game is in March. :: before the real season starts | the season once again/re- | in the wrong season/mis- | in the middle of the season/b :: pre-
      The bones are from a *prehistoric animal. :: before history was written | from history once again/re- | from a bad history book/mis- | from the news today/b :: pre-
      The film opens on Friday, but we saw a ___ on Monday. :: preview | review=A “review” tells what somebody thinks of a film. | viewer/-er :: pre- :: a look before it opens
      Before you put the cake in, you must ___ the oven. :: preheat | reheat/re- | heater/-er :: pre- :: heat before you start
      We paid for the hall last month. It was ___. :: prepaid | repaid=“Repaid” means paid back. Nobody gave money back. | unpaid/un- :: pre- :: paid for before
      The knight spoke *bravely to the dragon. :: in a brave way | very brave/b | not in a brave way/un- | a person who is brave/-er :: -ly
      Emma sang *loudly in the bath. :: in a loud way | very loud/b | not in a loud way/un- | a person who is loud/-er :: -ly
      The cat stepped *softly over the drum. :: in a soft way | very soft/b | not in a soft way/un- | a thing that is soft/-er :: -ly
      The waiter *politely picked up the frog. :: in a polite way | very polite/b | not in a polite way/un- | a person who is polite/-er :: -ly
      Tom *proudly held up a very small fish. :: in a proud way | very proud/b | not in a proud way/un- | a person who is proud/-er :: -ly
      The snake slid *silently under the log. :: in a silent way | very silent/b | not in a silent way/un- | a thing that is silent/-er :: -ly
      Dad *foolishly washed the red sock with the shirts. :: in a foolish way | very foolish/b | not in a foolish way/un- | a person who is foolish/-er :: -ly
      The judge spoke *calmly. :: in a calm way | very calm/b | not in a calm way/un- | a person who is calm/-er :: -ly
      The snail won because the hare ran so ___. :: lazily | lazy/b | lazier=“Lazier” means “more lazy”. We need the word that tells how the hare ran. :: -ly :: in a lazy way
      Carry the eggs ___, because they break. :: carefully | careful/b | careless/-less :: -ly :: in a careful way
      The bird sang ___ in the empty street. :: sweetly | sweet/b | sweeter=“Sweeter” means “more sweet”. We need the word that tells how the bird sang. :: -ly :: in a sweet way
      The queen *disapproved of the pink horse. :: did not think it was right | thought it was right/b | thought it was right again/re- | thought of it first/pre- :: dis-
      The magician’s lamp was *disused. :: not used any more | used every day/b | used again/re- | used before others/pre- :: dis-
      The *disorderly queue went twice around the block. :: not in order | in good order/b | in order again/re- | a little in order/b :: dis-
      The *disloyal parrot told the pirate’s secret. :: not loyal | very loyal/b | loyal again/re- | a little loyal/b :: dis-
      The seats are a *disadvantage of this bus. :: something that does not help | something that helps/b | something that helps again/re- | something that helped before/pre- :: dis-
      The *motionless lizard fooled the bird. :: without movement | with lots of movement/-ful | with just a little movement/b | with too much movement/b :: -less
      The *speechless king pointed at the pig. :: without words | with lots of words/-ful | with only a few words/b | with new words/b :: -less
      The bus was *driverless and very polite. :: without a driver | with a good driver/-ful | with two drivers/b | with a new driver/b :: -less
      The *weightless astronaut floated to breakfast. :: without weight | with lots of weight/-ful | with just a little weight/b | with too much weight/b :: -less
      The two teams were *unequal. :: not equal | very equal/b | equal again/re- | a little equal/b :: un-
      The hotel was *uncomfortable. :: not comfortable | very comfortable/b | comfortable again/re- | a little comfortable/b :: un-
      The judge was *unconvinced by the goat’s excuse. :: not convinced | very convinced/b | convinced again/re- | a little convinced/b :: un-
      The gallery *rehung the painting. :: hung it again | did not hang it/un- | hung it badly/mis- | hung it for the first time/b :: re-
      The pilot *restarted the engine. :: started it again | did not start it/un- | started it badly/mis- | started it for the first time/b :: re-`)],
  compound: [lines(`
      The room where you have a bath is the ___. :: bath+room | bedroom | bathtub
      A ball made of snow is a ___. :: snow+ball | snowman | football
      The place with swings at school is the ___. :: play+ground | playtime | campground
      A drop of rain is a ___. :: rain+drop | raincoat | snowflake
      A lace that ties your shoe is a ___. :: shoe+lace | shoebox | necklace
      A pot for making tea is a ___. :: tea+pot | teacup | flowerpot
      The light from the sun is ___. :: sun+light | sunset | moonlight
      A burn from too much sun is ___. :: sun+burn | sunrise | sunflower
      Glasses that keep the sun out are ___. :: sun+glasses | sunflowers | eyeglasses
      A yard at the back of a house is a ___. :: back+yard | backpack | farmyard
      A pack that you carry on your back is a ___. :: back+pack | backyard | backwards
      A man who brings the post is a ___. :: post+man | postcard | fireman
      A card that you post from a holiday is a ___. :: post+card | postman | cardboard
      The day when you were born is your ___. :: birth+day | birthmark | weekday
      A house that keeps plants warm is a ___. :: green+house | lighthouse | farmhouse
      A fish the colour of gold is a ___. :: gold+fish | starfish | goldmine
      A castle made of sand is a ___. :: sand+castle | sandpit | sandpaper
      A pit full of sand for playing is a ___. :: sand+pit | sandcastle | sandstorm
      A ball that we throw into a high basket is a ___. :: basket+ball | football | snowball
      A cloth that covers a table is a ___. :: table+cloth | tabletop | dishcloth
      The top of a hill is the ___. :: hill+top | hillside | rooftop
      The top of a roof is the ___. :: roof+top | hilltop | tabletop
      An insect that looks like a tiny dragon is a ___. :: dragon+fly | butterfly | firefly
      A bin for all the dust and rubbish is a ___. :: dust+bin | dustpan | sawdust
      The bell by the front door is the ___. :: door+bell | doorstep | doormat
      The step in front of a door is a ___. :: door+step | doorbell | footstep
      A mark that shows your page in a book is a ___. :: book+mark | bookshelf | bookworm
      A shelf for books is a ___. :: book+shelf | bookmark | bookshop
      The time for lunch is ___. :: lunch+time | lunchbox | bedtime
      A boat with sails is a ___. :: sail+boat | sailcloth | rowboat
      A boat that you row is a ___. :: row+boat | sailboat | speedboat
      An ache in your tooth is a ___. :: tooth+ache | toothbrush | headache
      An ache in your head is a ___. :: head+ache | toothache | headband
      The nail at the end of your finger is a ___. :: finger+nail | fingerprint | toenail
      The nail at the end of your toe is a ___. :: toe+nail | fingernail | tiptoe
      A flake of snow is a ___. :: snow+flake | snowball | cornflake
      A board for playing chess is a ___. :: chess+board | cardboard | keyboard
      A fish that wobbles like jelly is a ___. :: jelly+fish | starfish | jellybean
      A cut that makes your hair short is a ___. :: hair+cut | hairbrush | shortcut
      A brush for your hair is a ___. :: hair+brush | toothbrush | haircut
      A melon full of water is a ___. :: water+melon | waterfall | waterproof
      A person who keeps the goal safe is a ___. :: goal+keeper | goalpost | beekeeper`), lines(`
      We heard one foot___ behind us in the dark. :: step | ball | path | wear
      My wet shoe left a foot___ on the carpet. :: print | ball | path | bridge
      Put some paste on your tooth___. :: brush | ache | pick
      Jack has a tooth___, so he will see the dentist. :: ache | brush | paste
      Squeeze some tooth___ onto your brush. :: paste | ache | pick
      Our sun___ are taller than Dad this summer. :: flowers | sets | rises
      We watched the red sun___ and then went to bed. :: set | rise | flower | glasses
      The hen wakes us at sun___. :: rise | set | glasses | flower
      Put on your rain___ before you jump in the puddles. :: coat | bow | drop | fall
      A bright rain___ came out after the storm. :: bow | coat | drop | fall
      The snow___ has a scarf and no legs. :: man | flake | ball | fall
      One tiny snow___ landed on my tongue. :: flake | man | storm | ball
      My grand___ is my dad’s dad. :: father | mother | child | stand
      Grandma keeps butter___ in a jug. :: milk | fly | cup | scotch
      A tiny fire___ flew past and glowed in the dark. :: fly | wood | place | fighter
      Bring some dry fire___ for the stove. :: wood | fly | works | man
      We all said “ooh” when the fire___ went bang. :: works | wood | place | proof
      The doctor tickled me under the arm, in my arm___. :: pit | chair | band
      Grandpa sleeps in his old arm___. :: chair | pit | band
      Every class___ got a slice of my cake. :: mate | room | work
      I wrote a post___ to Nan from the beach. :: card | man | code | box
      The news___ smiled at us from the TV. :: reader | paper | stand
      Tom hit his funny bone on the book___. :: shelf | mark | worm | shop
      Ruby reads all day. She is a book___. :: worm | shelf | mark | case
      Ten hens ran about in the farm___ behind the barn. :: yard | hand | land | house
      A water___ is sweet and full of seeds. :: melon | fall | proof | way
      My boots are water___, so my socks stay dry. :: proof | melon | fall | colour
      Paint your picture with water___. :: colours | falls | melons
      Wear a head___ to keep the hair off your face. :: band | ache | light | line
      The loud drum gave me a head___. :: ache | band | light | phones
      I listen to songs with my head___. :: phones | aches | lights | bands
      The car’s head___ lit up the kangaroo. :: lights | phones | aches | bands
      Put the black hand___ on the thief. :: cuffs | bags | shakes | stands
      Mum carries her purse in a hand___. :: bag | stand | shake | made
      Do not walk back___ near the pool. :: wards | pack | yard | bone
      The light___ helps ships on dark nights. :: house | bulb | weight
      We rang the door___ and hid behind a bush. :: bell | mat | step | knob
      The key___ on this piano is dusty. :: board | hole | ring
      I peeped through the key___ and saw a cake. :: hole | board | ring
      The play___ is over, so go back to class. :: time | mate | pen | ground
      Sam is my best play___. :: mate | time | ground | pen
      The wind___ turns when it is breezy. :: mill | screen | pipe
      Bugs hit the wind___ of our car. :: screen | mill | pipe`), lines(`
      Our plane landed at the air___. :: port | craft | line | bag
      An earth___ shook the cups off the shelf. :: quake | worm | bound
      A fat earth___ wriggled out of the soil. :: worm | quake | bound
      Dad fixed the pipe with a screw___. :: driver | ball | top
      Pull on your gum___ before we cross the creek. :: boots | tree | nut | drop
      A gum___ fell on the koala’s nose. :: nut | boot | drop
      The pirate followed the sea___ around the island. :: shore | sick | food | weed
      The boat rocked, and soon I felt sea___. :: sick | food | shore | weed
      Our over___ train passed towns in the dark. :: night | coat | board | time
      The sailor fell over___ with a splash. :: board | night | coat | time
      Grandpa hung his long over___ behind the door. :: coat | night | board | time
      Nobody can under___ my little brother. :: stand | ground | line | wear
      Moles live under___. :: ground | stand | line | wear
      Please under___ the word that is wrong. :: line | stand | ground | wear
      The time___ says that the bus comes at ten. :: table | line | piece
      The *farm+yard was full of angry geese.
      Purple smoke came out of the *tea+pot.
      The spider slept in a *flower+pot in the corner.
      My *finger+nail broke in the heavy door.
      The painter left *foot+prints on the clean carpet.
      The robot ate a *pan+cake with green sauce.
      Max found a *star+fish on the sand.
      Our bus passed a *wind+mill on the hill.
      The *scare+crow lost its left arm.
      My uncle keeps a *sword+fish on the kitchen wall.
      Ruby put a wet *jelly+fish in the blue bucket.
      The noisy *motor+bike woke the baby.
      A *thunder+storm frightened the brown horses.
      The dentist gave me a new *tooth+brush.
      The old *light+house shines over the dark sea.
      Put the dirty plates in the *dish+washer.
      The cheeky goat chewed my *shoe+laces.
      Tom hid the *tooth+paste under his pillow.
      Emma painted the *book+shelf bright yellow.
      A *dragon+fly danced over the still pond.
      My brother snores in his *arm+chair.
      The *goal+keeper wore orange gloves.
      We ate *pop+corn during the long film.
      The *rail+way line goes under our street.
      A blue *jelly+bean fell in my shoe.
      The *news+paper blew over the fence.`)],
  meanings: [lines(`
      ball :: a round toy | a big fancy dance :: a loud sound/bang | a tall tree/gum tree >> The puppy chased the *ball under the bed. :: puppy chased >> The prince danced all night at the *ball. :: danced all night
      bow :: a ribbon tied in loops | to bend your body forward :: a small sack/bag | to hit with a foot/kick >> She wore a yellow *bow in her hair. :: in her hair >> The actors *bow when we clap. :: when we clap
      can :: a metal tin | to be able to :: a small lamp/torch | to want something/wish >> Dad opened a *can of beans. :: of beans >> A penguin *can swim very fast. :: swim very fast
      top :: the highest part | a toy that spins :: the lowest part/bottom | a warm hat/beanie >> We climbed to the *top of the hill. :: climbed >> My wooden *top spins for a whole minute. :: spins
      back :: the part behind you, below your neck | where you were before :: the part in front/chest | up in the air/high >> I carry my bag on my *back. :: I carry my bag >> The cat went out and then came *back. :: went out
      glasses :: things you drink from | things that help you see :: things you eat from/plates | things that keep hands warm/gloves >> Fill the *glasses with cold milk. :: cold milk >> Grandpa needs his *glasses to read. :: to read
      hard :: not soft | not easy :: not dry/wet | not full/empty >> The old bread was as *hard as a rock. :: as a rock >> The last sum was too *hard for me. :: sum
      tie :: a thing men wear at the neck | to make a knot :: a thing for your feet/shoe | to use scissors/cut >> Dad wore a spotty *tie to work. :: wore >> Can you *tie your own shoelaces? :: shoelaces
      run :: to go fast on your feet | to be in charge of :: to go to sleep/nap | to wash something/scrub >> We had to *run to catch the bus. :: to catch the bus >> My aunt and uncle *run a pet shop. :: a pet shop
      right :: not left | not wrong :: not old/new | not wet/dry >> Hold the pencil in your *right hand. :: hand >> All my answers were *right today. :: answers
      stick :: a thin bit of wood | to join with glue :: a big stone/rock | to rub out/erase >> The dog brought back a long *stick. :: dog brought back >> Please *stick the star on your card. :: on your card
      pet :: an animal that lives with you | to pat gently :: a person next door/neighbour | to make a hole/dig >> My *pet is a very lazy lizard. :: lizard >> You may *pet the lamb, but be gentle. :: be gentle
      play :: a show with actors | to have fun :: a book of maps/atlas | to do sums/add >> Ruby is a talking tree in the school *play. :: a talking tree >> Come and *play in the sandpit with us. :: in the sandpit
      cross :: a little angry | to go to the other side :: very sleepy/tired | to go under water/dive >> Mum was *cross about the mud on the bed. :: mud on the bed >> Look both ways before you *cross. :: Look both ways
      box :: a thing to put toys in | to fight with big gloves :: a thing to sit on/chair | to talk softly/whisper >> The kitten hid in an empty *box. :: hid in >> The two kangaroos began to *box. :: two kangaroos
      second :: after the first | a very short time :: before all the others/first | a very long time/year >> Tom came *second in the sack race. :: race >> Wait a *second while I find my shoe. :: Wait
      line :: a long thin mark | people waiting one behind the other :: a round shape/circle | people who sing together/choir >> Draw a *line under the title. :: under the title >> We stood in a *line to buy ice cream. :: to buy ice cream
      last :: after all the others | to keep going for a time :: before all the others/first | to stop for a short time/pause >> I was *last in the race, just behind a duck. :: just behind a duck >> The film will *last for two hours. :: for two hours
      block :: a cube to build with | to be in the way of :: a bendy tube/hose | to open wide/yawn >> The baby put one more *block on the tower. :: on the tower >> A fallen tree can *block the road. :: fallen tree
      kid :: a child | a baby goat :: a teacher at school/teacher | a baby dog/puppy >> The new *kid in our class is from Japan. :: in our class >> The *kid drank milk from its mother. :: from its mother`), lines(`
      bill :: a bird’s beak | a paper that says what you must pay :: a bird’s arm for flying/wing | a paper that lets you on the bus/ticket >> The duck held a worm in its *bill. :: held a worm >> The waiter brought the *bill after lunch. :: The waiter
      seal :: an animal that swims and claps | to close tightly :: an animal with a long neck/giraffe | to cut in half/slice >> The *seal caught a fish and barked. :: caught a fish >> Lick the envelope to *seal it. :: envelope
      palm :: the inside of your hand | a tree with leaves only at the top :: the joint in your leg/knee | a tree with red apples/apple tree >> The ladybird sat in my *palm. :: in my >> Coconuts fell from the tall *palm. :: Coconuts
      pupil :: a child at school | the black spot in your eye :: a baby frog/tadpole | the hair above your eye/eyebrow >> One *pupil forgot to do her homework. :: homework >> Your *pupil gets bigger in the dark. :: gets bigger in the dark
      scale :: a small hard piece of fish skin | a machine that tells how heavy you are :: a fish’s arm for swimming/fin | a machine that tells the time/clock >> A shiny *scale fell off the fish. :: off the fish >> The vet put our fat cat on the *scale. :: our fat cat
      tap :: a thing water comes out of | to hit lightly :: a thing smoke goes up/chimney | to hit very hard/bash >> Turn off the *tap or the sink will fill up. :: sink >> I felt someone *tap me on the arm. :: on the arm
      left :: the other side from right | went away :: the space in the middle/centre | came to a place/arrived >> Turn *left at the big tree. :: Turn >> The bus *left without us. :: without us
      plant :: a thing that grows in soil | to put a seed in the soil :: a thing that digs soil/spade | to take out of the soil/dig up >> This *plant needs water and sun. :: water and sun >> We will *plant beans on Friday. :: beans
      rest :: to sit or lie down for a while | the part that is left :: to run about/play | the first part/start >> Grandpa likes to *rest in the shade. :: in the shade >> I ate two chips and Max ate the *rest. :: ate two chips
      present :: a gift | here, not away :: a party with music/disco | far from here/absent >> She tied a ribbon around the *present. :: ribbon >> Everyone in the class is *present today. :: in the class
      trip :: a journey | to catch your foot and nearly fall :: a place to sleep/hotel | to stand on one leg/hop >> We took our tent on the *trip. :: took our tent >> Do not *trip over the hose. :: over the hose
      fair :: a place with rides and games | the same for everyone :: a place with desks and a teacher/school | better for one side/unfair >> We rode a wooden horse at the *fair. :: rode a wooden horse >> Two each is *fair. :: Two each
      fan :: a thing that blows cool air | someone who loves a team :: a thing that heats bread/toaster | someone who plays in a team/player >> It is hot, so turn on the *fan. :: hot >> Ben is a *fan of the blue team. :: of the blue team
      band :: people who play music together | a thin strip that stretches :: people who fix teeth/dentists | a sharp thing for paper/scissors >> The *band played so loudly that the dog hid. :: played so loudly >> Hold the cards together with a rubber *band. :: rubber
      jam :: sweet stuff to spread on bread | lots of cars that cannot move :: brown stuff to pour on chips/gravy | a machine that flies/plane >> Emma ate toast and plum *jam. :: toast >> The bus was stuck in a traffic *jam. :: stuck
      mine :: a deep hole where people dig | belonging to me :: a high place with snow/mountain | belonging to you/yours >> They dug gold out of the old *mine. :: dug gold >> That hat is *mine, so please give it back. :: give it back
      pen :: a thing to write with | a small place with a fence for animals :: a thing to cut with/knife | a wide place for boats/harbour >> My *pen has run out of ink. :: ink >> Six pigs broke out of the *pen. :: Six pigs
      stamp :: a small picture to stick on a letter | to put your foot down hard :: a paper cover for a letter/envelope | to walk without a sound/tiptoe >> Put a *stamp on the postcard. :: on the postcard >> The angry king began to *stamp. :: angry
      roll :: a small round loaf | to turn over and over :: a thin round biscuit/cracker | to go straight up/rise >> I had a cheese *roll for lunch. :: cheese >> Watch the ball *roll down the hill. :: down the hill
      row :: a line of things side by side | to move a boat with oars :: a pile of things/heap | to move a kite/fly >> We sat in the front *row at the circus. :: front >> You must *row hard to reach the island. :: to reach the island`), lines(`
      cast :: a hard cover for a broken arm | the actors in a play | to throw a fishing line :: a soft toy/teddy >> The doctor put a *cast on his arm. :: on his arm >> The whole *cast bowed at the end. :: bowed at the end >> Sam *cast his line into the river. :: into the river
      note :: a short letter | one sound in music :: a long book/novel | a picture on a wall/poster >> Mum left a *note on the fridge. :: on the fridge >> She sang the last *note for ages. :: sang
      charge :: to run straight at someone | to ask people to pay | to put power into a battery :: to walk away/leave >> We ran when the bull began to *charge. :: the bull >> They *charge two dollars for a ride. :: two dollars >> I need to *charge my phone tonight. :: my phone
      crane :: a tall machine that lifts things | a bird with long legs :: a machine that cuts grass/mower | a bird that talks/parrot >> The *crane lifted a bath onto the roof. :: lifted a bath >> A *crane stood in the pond on one leg. :: in the pond
      current :: moving water | happening now :: a hill of sand/dune | long ago/ancient >> The strong *current carried our boat away. :: carried our boat away >> Our *current teacher is new this year. :: this year
      date :: a day of the month | a sweet brown fruit :: a time of the day/hour | a sour yellow fruit/lemon >> Write the *date at the top of the page. :: Write >> She ate a sticky *date with her tea. :: ate
      draw :: to make a picture | when both teams have the same score :: to rub out a picture/erase | when one team has more points/win >> Can you *draw a horse with two heads? :: a horse >> The game was a *draw, three goals each. :: three goals each
      figure :: a number | the shape of a person :: a kind of pencil/crayon | the sound of a person/voice >> Write the *figure 8 on the board. :: 8 >> A dark *figure stood at the window. :: stood at the window
      interest :: wanting to know more | extra money the bank pays :: wanting to sleep/tiredness | a card to pay with/bank card >> Emma has an *interest in spiders. :: in spiders >> My savings earned one dollar of *interest. :: savings
      key :: a thing that opens a lock | a list that tells what map signs mean :: a thing that shuts a bottle/lid | a line around a country/border >> The *key is under the pot by the door. :: by the door >> The *key says that a blue line is a river. :: a blue line is a river
      lie :: to say something that is not true | to be flat on a bed :: to say something kind/praise | to be up on your feet/stand >> It is wrong to *lie about the broken cup. :: about the broken cup >> You should *lie down when you are ill. :: down
      mean :: not kind | to have a meaning :: not clean/dirty | to shout out loud/yell >> It was *mean to hide his other shoe. :: to hide his other shoe >> What does this long word *mean? :: this long word
      notice :: a sign with news on it | to see something :: a book of stamps/album | to tell a secret/whisper >> The *notice on the gate said, “Wet paint.” :: on the gate >> Did you *notice my new haircut? :: my new haircut
      order :: to ask for food in a cafe | the way things follow each other :: to cook in an oven/bake | a mess on the floor/clutter >> We are ready to *order two pies. :: two pies >> Put the numbers in *order, smallest first. :: smallest first
      patient :: a sick person who sees a doctor | able to wait calmly :: a person who helps the doctor/nurse | not able to sit still/restless >> The *patient had a bean up his nose. :: up his nose >> Be *patient, because the cake needs an hour. :: needs an hour
      season :: a part of the year, like winter | to add salt and pepper :: a day of the week/Monday | to add ice/chill >> Autumn is my favourite *season. :: Autumn >> The cook will *season the soup. :: soup
      sound :: something you hear | safe and strong :: something you smell/scent | old and falling down/rickety >> A loud *sound came from the lunch box. :: loud >> The old boat is still *sound, so we can sail. :: so we can sail
      space :: where the stars and planets are | an empty place :: where the fish live/sea | a crowded place/market >> The rocket flew into *space. :: rocket >> Is there *space for my bag on the seat? :: for my bag
      square :: a shape with four equal sides | an open place in a town :: a shape with no corners/circle | a road under the ground/tunnel >> Cut the paper into a *square. :: Cut the paper >> The band played in the town *square. :: town
      strike :: when workers stop work | to hit :: when workers have lunch/break | to throw something up/toss >> There were no trains because of the *strike. :: no trains >> Lightning can *strike a tall tree. :: Lightning`)],
  context: [lines(`
      The bread was *soggy. It had been in the puddle all morning. :: wet and soft | dry and hard/o | hot/t | expensive/t :: in the puddle all morning
      Tom *yelled across the river. His friend heard every word. :: shouted | whispered/o | jumped/t | drove/t :: heard every word
      The crab *scuttled away. Its little legs moved very fast. :: ran with quick steps | moved very slowly/o | sang/t | slept/t :: moved very fast
      The clown was *hilarious. We laughed until our tummies hurt. :: very funny | very sad/o | very short/t | very rich/t :: laughed until our tummies hurt
      The box was *weighty. Two men had to carry it. :: heavy | light/o | square/t | open/t :: Two men had to carry it
      The *spectators clapped and cheered. They had watched the whole match. :: people who watch | people who play=The players are on the field. The clue is “watched the whole match”. | people who sell pies/t | people who drive/t :: watched the whole match
      The puppy *slumbered in the sun. It did not wake up until dinner. :: slept | stayed awake/o | played/t | barked/t :: did not wake up until dinner
      The hills are *hazy in the morning. The mist hides half of the trees. :: hard to see clearly | bright and clear/o | full of ants/t | covered in shells/t :: The mist hides half of the trees
      The *merry sailors sang, danced and joked all night. :: happy | miserable/o | lost/t | hungry/t :: sang, danced and joked
      Ruby *snipped the ribbon with her scissors. Now there are two bits. :: cut | joined/o | tied/t | painted/t :: with her scissors`), lines(`
      The two paths *intersect at the big rock. They make the shape of a cross. :: cross each other | stay far apart/o | go uphill/t | get muddy/t :: make the shape of a cross
      Sam felt *isolated in the hut. The nearest person was fifty kilometres away. :: all alone | in a crowd/o | very sleepy/t | very clever/t :: nearest person was fifty kilometres away
      The old engine *spluttered. It coughed, stopped, and coughed again. :: made short, rough sounds | ran smoothly/o | was painted/t | was sold/t :: coughed, stopped, and coughed again
      The monkey was *defiant. We said no, but it looked at us and did it again. :: not willing to obey | happy to obey/o | not very tall/t | hard to feed/t :: looked at us and did it again
      The *tranquil lake made us all feel calm. Nothing moved and nobody spoke. :: quiet and still | noisy and wild/o | salty/t | full of boats/t :: Nothing moved and nobody spoke
      Ben *devoted every weekend to his boat. He did nothing else for a year. :: gave all of | kept back/o | sold/t | lost=Ben still had his weekends. He used them all for his boat. :: did nothing else for a year
      Rain is *frequent here. It falls nearly every day. :: happening often | hardly ever happening/o | dangerous/t | expensive/t :: falls nearly every day
      The *courteous boy said please, thank you and after you. :: polite | rude/o | sleepy/t | wealthy/t :: said please, thank you and after you
      The bridge was *rickety. It shook and creaked with every step. :: shaky and old | strong and new/o | long and wide/t | painted red/t :: shook and creaked
      Mum *declared that there would be no more frogs in the bath. She said it loudly to everyone. :: said for all to hear | kept secret/o | dreamed/t | wrote on a card/t :: said it loudly to everyone`), lines(`
      The twins are *inseparable. You never see one without the other. :: always together | always apart/o | very noisy/t | very tidy/t :: never see one without the other
      Grandpa *relinquished his seat to a lady with a baby. He stood all the way home. :: gave up | held on to/o | cleaned/t | repaired/t :: stood all the way home
      The *deluge filled every bucket, boat and boot in the yard. :: very heavy rain | a dry spell/o | a loud song/t | a strong smell/t :: filled every bucket, boat and boot
      The clues were *misleading. They sent us the wrong way three times. :: giving the wrong idea | pointing the right way/o | written in red/t | hidden in trees=“Hidden in trees” means put where nobody can see them. These clues were found, but they sent us the wrong way. :: sent us the wrong way three times
      Emma *scrutinised the coin. She turned it over and over under a bright lamp. :: looked at very closely | did not look at/o | spent/t | buried/t :: over and over under a bright lamp
      The shop is *flourishing. There is a queue out the door every day. :: doing very well | doing very badly/o | painted green/t | near the sea/t :: queue out the door every day
      The knight’s armour was *impenetrable. No sword or arrow could get through it. :: not able to be pierced | easy to pierce/o | too big for him/t | made in Darwin/t :: No sword or arrow could get through it
      The *parched ground had wide cracks in it. It drank up the first rain at once. :: very dry | soaking wet/o | very flat/t | very cold/t :: drank up the first rain at once
      The baby’s cry was *incessant. We did not have one quiet minute all night. :: never stopping | soon over/o | in a low voice/t | very funny/t :: did not have one quiet minute all night
      Jack *surmised that the dog had eaten the pie. There were crumbs on its nose. :: made a good guess | knew nothing/o | forgot/t | told a joke=“Told a joke” means said something funny. The crumbs helped Jack to make a good guess. :: crumbs on its nose`), lines(`
      The cave was *illuminated by a thousand glow-worms. We could read our map in there. :: lit up | left in the dark/o | dug out/t | kept warm/t :: could read our map in there
      People come from all over the world to eat at her cafe. She is a *renowned cook. :: famous | unknown/o | messy/t | grumpy/t :: from all over the world
      The two sisters look alike, but their hobbies are quite *distinct. One boxes and one knits. :: different | the same/o | expensive/t | difficult/t :: One boxes and one knits
      The guide was *hoarse by evening. She had shouted over the wind all day. :: with a rough, sore voice | with a clear voice/o | with sore feet=“With sore feet” means that her feet hurt. Shouting makes your voice sore, not your feet. | with no money/t :: shouted over the wind all day
      We tried to *console Ruby when her team lost, and soon she smiled. :: make her feel better | make her feel worse/o | teach her the rules/t | take her photo/t :: soon she smiled
      The road is *impassable after rain. Even the tractor turned back. :: not able to be used | easy to drive on/o | very straight/t | nice to look at/t :: Even the tractor turned back
      Sam’s excuse was *elaborate. It had a pirate, two maps and a talking fish in it. :: with many parts | short and simple/o | quite true/t | hard to hear/t :: a pirate, two maps and a talking fish
      Dad is *oblivious to noise when he reads. A band marched past and he turned the page. :: not noticing | noticing everything/o | cross about/t | good at making/t :: band marched past and he turned the page
      The old dog moved *gingerly on the ice, one careful paw at a time. :: with great care | without any care/o | with great speed/t | with a loud bark/t :: one careful paw at a time
      The farmer *detected a leak. He could hear one drip an hour. :: found by noticing | missed/o | mended/t | made/t :: could hear one drip an hour
      The first bus was cancelled. The *subsequent bus was on time. :: next | earlier=“Earlier” goes the other way. No bus comes before the first bus. | red/t | free/t :: first bus was cancelled
      The town was *evacuated before the flood. When the water came, nobody was there. :: emptied of people | filled with people/o | painted again/t | moved uphill/t :: nobody was there
      Our plan was *thwarted by a goat. It ate the map, and we had to go home. :: stopped | helped along/o | written down/t | copied/t :: we had to go home
      The actor’s sword was *authentic. A real knight had carried it. :: real | fake/o | bent/t | shiny/t :: A real knight had carried it
      The soup was *tepid. It would not burn you, but it would not warm you either. :: just a bit warm | boiling hot/o | full of salt/t | very thick/t :: would not burn you
      Max was *perplexed by the note. He read it six times and still shook his head. :: confused | sure of everything/o | hurt=“Hurt” means that it made him sad. He read it six times because he did not understand it. | paid=“Paid” means that somebody gave him money. A note does not do that. He shook his head because he was confused. :: still shook his head
      The *sparse grass could feed only one sheep. The rest had to go to another field. :: thin and spread out | thick and plentiful/o | tall and yellow/t | wet and muddy/t :: could feed only one sheep
      The guide’s warning was *explicit. She told us exactly where not to step, and why. :: clear and exact | not clear at all/o | too late/t | very polite/t :: told us exactly where not to step
      Tom’s cough was not real. He *feigned it to miss the spelling test. :: pretended to have | really had/o | caught from a friend/t | was cured of/t :: was not real
      The *industrious ants worked from sunrise until dark. :: hard-working | lazy/o | tiny/t | poisonous/t :: worked from sunrise until dark
      My uncle is *eccentric. He walks his goldfish and wears a kettle as a hat. :: rather odd | quite ordinary/o | rather old/t | quite poor/t :: walks his goldfish
      The wind *hampered the climbers. They took a whole day to go one kilometre. :: made it harder for | helped/o | sang to/t | forgot about/t :: took a whole day to go one kilometre
      The old theatre was *restored. Now it looks just as it did a hundred years ago. :: made like new again | left to fall down/o | made much bigger/t | moved to the sea/t :: looks just as it did a hundred years ago
      Water is *vital. Nobody can live more than a few days without it. :: needed to live | not needed at all/o | free to everyone/t | nice to swim in/t :: Nobody can live more than a few days without it
      Jack *speculated about the noise in the roof. Was it a possum, a ghost or Uncle Tom? :: made guesses | knew all/o | sang songs/t | told lies/t :: Was it a possum, a ghost
      The gate had *corroded in the sea air. Red flakes came off, and a hole had appeared. :: been eaten by rust | stayed as good as new/o | been left open/t | been painted white/t :: Red flakes came off
      Emma’s *dexterity amazed us. She could tie a knot in a hair with one hand. :: skill with her hands | clumsy fingers/o | loud voice/t | good memory/t :: could tie a knot in a hair
      The judge was *lenient with the goat. It ate his hat, and he only shook his finger. :: not strict | very strict/o | not awake/t | very hungry/t :: he only shook his finger
      The path was *obscured by leaves. We had walked past it twice before we saw it. :: hidden | in full view/o | made longer/t | made of brick/t :: walked past it twice before we saw it
      The clown *persisted with the joke, though nobody had laughed the first nine times. :: kept on | stopped at once/o | was pleased/t | was paid/t :: nobody had laughed the first nine times
      The *dilapidated shed had no door, half a roof and a tree in it. :: old and falling down | new and strong/o | wide and empty/t | dark and secret/t :: no door, half a roof`)],
};
for (const [kind, levels] of Object.entries(LANGUAGE_WORDS)) levels.forEach((l, i) => LANGUAGE_DATA_3[kind][i].push(...kind === 'meanings' ? l.map(x => x.split(' >> ')) : l));
