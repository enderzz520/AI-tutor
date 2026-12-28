// More words in a story for language-3.js, in the same form as in language-data-3.js, and a fourth level. See language-more.js.
if (typeof module !== 'undefined') Object.assign(globalThis, { LANGUAGE_DATA_3: require('./language-data-3.js') });
if (typeof lines === 'undefined') globalThis.lines = text => text.trim().split('\n').map(l => l.trim()); // in Node every file has its own names
const LANGUAGE_MORE_3 = {
  context: [lines(`
      The giant *bellowed at us. We heard him from the next valley. :: shouted loudly | whispered/o | waved/t | smiled/t :: heard him from the next valley
      The clown’s shoes were *colossal. A dog could sleep in each one. :: very big | very small/o | very shiny/t | very old/t :: A dog could sleep in each one
      Tom *sprinted to the bus stop. He got there in ten seconds. :: ran very fast | walked slowly/o | looked/t | skated/t :: got there in ten seconds
      The path was *slippery with ice. We fell over three times. :: easy to slide on | dry and rough/o | full of holes=You can fall into a hole, but the clue here is ice. Ice makes you slide. | very long/t :: fell over three times
      The baby *giggled at the puppet. She clapped her hands and wanted more. :: laughed | cried/o | slept/t | pointed/t :: clapped her hands and wanted more
      Our cat is *plump. She can hardly fit through her little door. :: a bit fat | very thin/o | very old/t | quite noisy/t :: can hardly fit through
      The old bike was *rusty. Brown bits came off on my hands. :: covered in brown flakes | new and shiny/o | painted blue/t | very fast/t :: Brown bits came off on my hands
      The mouse *nibbled the cheese. It took such tiny bites. :: ate a little at a time | ate all at once/o | looked for/t | carried away/t :: such tiny bites
      I was *puzzled by the note. I could not work out what it meant. :: confused | sure/o | angry/t | made happy/t :: could not work out what it meant
      The snow *glittered in the sun. It looked like tiny diamonds. :: sparkled | looked dull/o | melted/t | fell down/t :: looked like tiny diamonds
      Dad was *grumpy this morning. He did not smile once. :: in a bad mood | in a good mood/o | in a hurry/t | in the garden/t :: did not smile once
      The goat *vanished. One minute it was there, and then it was gone. :: went out of sight | came into sight/o | fell asleep=“Fell asleep” means started to sleep. You could still see the goat then. This one was gone. | got hurt/t :: then it was gone
      A *swarm flew out of the hive. There were thousands of bees. :: a big group | just one/o | a loud song/t | a small wing/t :: thousands of bees
      The lake was *calm. There was not one wave on it. :: still | rough/o | deep/t | salty/t :: not one wave
      The wizard wore a *cloak. It hung from his neck down to his boots. :: a long, loose coat | a pair of gloves/t | a tall hat/t | a gold ring/t :: from his neck down to his boots
      Ruby *tiptoed past the sleeping bear. Her feet made no sound. :: walked very quietly | stamped/o | drove/t | swam/t :: Her feet made no sound
      The balloon *soared over the town. Soon it was as high as the clouds. :: flew high | sank low/o | burst/t | got smaller/t :: as high as the clouds
      The kitten is *timid. It hides under the bed when visitors come. :: shy | brave/o | striped/t | greedy/t :: hides under the bed
      The robot is *sturdy. It fell down the stairs and did not break. :: strong | weak/o | clever/t | slow/t :: did not break
      My room is *untidy. There are clothes and books all over the floor. :: messy | neat/o | small/t | cold/t :: clothes and books all over the floor
      The queen’s cake was *magnificent. Everyone stared and said how lovely it was. :: wonderful | terrible/o | small/t | half eaten/t :: said how lovely it was
      Max *gulped his milk. The glass was empty in two seconds. :: drank fast | drank slowly/o | spilt/t | warmed/t :: empty in two seconds
      The dog was *filthy. The bath water turned black. :: very dirty | very clean/o | very wet/t | very sleepy/t :: The bath water turned black
      Grandma *fastened the gate with a rope. Now the goats cannot get out. :: tied shut | opened wide/o | painted/t | climbed/t :: cannot get out
      It was a *peculiar egg. It was square and it hummed. :: strange | ordinary/o | tasty/t | cracked=A “cracked” egg has a thin line where it is starting to break. This one was square, and it hummed. :: It was square and it hummed
      The rope was *taut. Two teams were pulling it hard from each end. :: stretched tight | hanging loose/o | cut in half/t | very dirty/t :: pulling it hard from each end
      Emma *mumbled her name. The teacher asked her to say it clearly. :: said not very clearly | said very clearly/o | wrote with chalk/t | forgot/t :: asked her to say it clearly
      The *mammoth pie fed the whole town. It came in on a truck. :: giant | tiny/o | cold/t | burnt/t :: fed the whole town
      The fish *thrashed in the net. It twisted and flapped its tail. :: moved about wildly | lay still/o | slept/t | changed colour/t :: twisted and flapped its tail
      We *paused at the top. After a short rest, we walked on. :: stopped for a moment | kept going/o | slid down/t | got lost/t :: After a short rest
      The jumper was *itchy. I had to scratch my arms all day. :: made my skin tickle | felt nice and soft/o | smelt bad/t | looked too long/t :: had to scratch my arms all day
      The street was *deserted. We did not see one person. :: empty | crowded/o | wide/t | muddy/t :: did not see one person
      The *drowsy bear yawned and rubbed its eyes. :: sleepy | wide awake/o | hungry/t | angry/t :: yawned and rubbed its eyes`), lines(`
      The cook is very *generous. She always gives us more than we ask for. :: happy to share | mean with food/o | bad at cooking/t | hard to find/t :: gives us more than we ask for
      The cave was *immense. Ten buses could park inside it. :: huge | tiny/o | wet/t | secret/t :: Ten buses could park inside it
      The puppy is *obedient. When I say sit, it sits. :: does as it is told | never listens/o | very fluffy/t | always hungry/t :: When I say sit, it sits
      Tom’s excuse was *ridiculous. He said a cloud ate his homework. :: very silly | very sensible/o | very short/t | very sad/t :: a cloud ate his homework
      The path was *steep. We had to climb with our hands and feet. :: going sharply up | nice and flat/o | going to the sea/t | made of brick/t :: had to climb with our hands and feet
      The juggler was *exhausted. She lay down on the stage and slept. :: very tired | full of energy/o | very proud/t | very tall/t :: lay down on the stage and slept
      The *remote hut is far from any road. It takes three days to walk there. :: a long way away | close by/o | falling down/t | full of tools/t :: far from any road
      Grandma *cautiously opened the box. She lifted the lid a little and peeped in. :: carefully | carelessly/o | angrily/t | noisily/t :: lifted the lid a little and peeped in
      The two teams *clashed over the rules. They shouted at each other for an hour. :: did not agree | agreed/o | wrote a list/t | played outside/t :: shouted at each other for an hour
      The *frail old man could not lift his own cup. :: weak | strong/o | thirsty/t | rich/t :: could not lift his own cup
      The spy wore a *disguise. Even his own mother did not know him. :: clothes that hide who you are | clothes with your name on/o | shoes for running/t | a coat for the rain/t :: Even his own mother did not know him
      The rain was *relentless. It did not stop for nine days. :: going on and on | soon over/o | nice and warm/t | good for ducks/t :: did not stop for nine days
      Emma’s parrot *imitates the phone. It makes the very same ring. :: copies | hates/t | answers/t | breaks/t :: makes the very same ring
      The queen was *furious about the frog. Her face went red and she stamped. :: very angry | very pleased/o | very curious/t | very sleepy/t :: Her face went red and she stamped
      The *barren island had no trees, no grass and no flowers. :: with nothing growing | full of plants/o | with noisy birds/t | shaped like a star/t :: no trees, no grass and no flowers
      Ben *reluctantly gave back the drum. He wanted to keep it. :: without wanting to | very gladly/o | very quietly/t | without a stick/t :: He wanted to keep it
      The class made a *replica of the ship. It looked the same, but it was tiny. :: a copy | the real one/o | a song/t | a map/t :: looked the same, but it was tiny
      The ice was *fragile. It cracked when a leaf landed on it. :: easy to break | hard to break/o | easy to see/t | hard to find/t :: cracked when a leaf landed on it
      The soup was *bland. We added salt, but it still tasted like water. :: without much taste | full of taste/o | too hot/t | bright green/t :: still tasted like water
      The monkeys *mocked the clown. They copied his walk and laughed at him. :: made fun of | were kind to/o | ran away from=“Ran away from” means that they ran to get away from him. These monkeys stayed and copied him. | shared food with/t :: copied his walk and laughed at him
      The coach was *jubilant. He danced around the oval and kissed the cup. :: full of joy | full of sorrow/o | full of lunch/t | full of questions/t :: danced around the oval and kissed the cup
      Our dog is *notorious on this street. Everyone knows that he steals socks. :: well known for being bad | not known by anyone/o | the smallest of all/t | good at guarding/t :: Everyone knows that he steals socks
      The boat *drifted down the river. Nobody was steering or rowing it. :: moved with the water | raced along fast=To race along, a boat needs somebody to row or steer. Nobody did, so the water took it along. | sank to the bottom/t | was tied up/t :: Nobody was steering or rowing it
      The explorers had *ample food. They even had some left at the end. :: more than enough | not enough/o | very salty/t | only frozen/t :: had some left at the end
      This plant is *toxic. If a goat eats it, the goat gets very sick. :: poisonous | safe to eat/o | very tall/t | hard to grow/t :: the goat gets very sick
      Jack was *mortified when his trousers fell down. He wished he could hide. :: very embarrassed | very proud/o | very cold/t | very hungry/t :: wished he could hide
      The wind *subsided in the evening. By bedtime the flags hung still. :: got weaker | got stronger/o | got colder/t | changed colour/t :: the flags hung still
      My brother *devised a way to feed the cat from bed. He drew the plan himself. :: thought up | gave up on/o | laughed at/t | forgot about/t :: drew the plan himself
      The *vast desert went on for days. We never saw the end of it. :: very large | very small/o | very cold/t | very pretty/t :: never saw the end of it
      The fox is *cunning. It tricked the dog and slipped past the farmer. :: good at tricks | easily fooled/o | bad at running/t | afraid of hens/t :: tricked the dog and slipped past the farmer
      The bell *summoned the children. They all came in from the yard. :: called | sent away/o | scared=“Scared” means made them afraid. The clue “came in from the yard” goes with “called”. | counted/t :: came in from the yard
      Water was *trickling from the tap. Only a few drops came out at a time. :: running slowly | gushing out fast/o | turning to ice=Ice does not run out of a tap. A few drops at a time is water “running slowly”. | getting hot/t :: Only a few drops came out at a time
      The judge was *impartial. She treated both teams just the same. :: fair | unfair/o | late/t | noisy/t :: treated both teams just the same`), lines(`
      The knight was *valiant. He faced the dragon while all the others ran away. :: very brave | very cowardly/o | very clumsy/t | very rich/t :: faced the dragon while all the others ran away
      Grandpa’s stories are *plausible. They sound as if they could be true. :: easy to believe | hard to believe/o | easy to forget/t | hard to hear/t :: sound as if they could be true
      The mountain was *shrouded in mist. We could not see any of it. :: covered | in full view/o | made taller/t | cooled down/t :: could not see any of it
      Ruby is *meticulous. She checks each tiny part of her model twice. :: very careful | very careless/o | very quick/t | very friendly/t :: checks each tiny part of her model twice
      The *gluttonous seagull ate nine pies and looked for more. :: very greedy | happy with little/o | very lonely/t | good at flying/t :: ate nine pies and looked for more
      The road was *hazardous after the storm. Trees and wires lay across it. :: full of danger | perfectly safe/o | full of traffic/t | newly built/t :: Trees and wires lay across it
      The lizard stayed *motionless. Not even its eyes moved. :: completely still | always moving/o | very cold/t | half hidden=“Half hidden” means that you can see only a part of it. The clue “Not even its eyes moved” goes with “completely still”. :: Not even its eyes moved
      The clown’s joke *baffled the king. He asked what it meant three times. :: confused | made sense to/o | woke up/t | hurt=“Hurt” means made him feel pain. He asked what the joke meant three times. That tells us that he was confused. :: asked what it meant three times
      The *elated team jumped, hugged and threw their caps in the air. :: very happy | very sad/o | very late/t | very muddy/t :: jumped, hugged and threw their caps
      Emma *retrieved the ball from the roof. She climbed up and brought it down. :: got back | left behind/o | kicked/t | bounced/t :: climbed up and brought it down
      The old map was *illegible. The ink had run and we could not read a word. :: not able to be read | easy to read/o | worth a lot/t | very large/t :: could not read a word
      The hermit lived a *solitary life. He had not spoken to anyone for years. :: alone | with many friends/o | near the sea/t | in a hurry/t :: had not spoken to anyone for years
      The bull was *docile. Even the baby could pat it. :: calm and gentle | wild and fierce/o | old and grey/t | big and heavy/t :: Even the baby could pat it
      The river *meandered across the plain. It turned left, then right, then left again. :: bent this way and that | ran dead straight/o | dried up/t | flooded the farms/t :: turned left, then right, then left again
      The king’s robe was *opulent. It was silk, with gold thread and rubies. :: rich and costly | plain and cheap/o | wet and heavy/t | old and torn=“Old and torn” means not new, and with holes in it. This robe had gold thread and rubies. :: silk, with gold thread and rubies
      Our supplies *dwindled. On Monday we had ten tins, and by Friday only one. :: got smaller | grew larger/o | tasted worse/t | got wet/t :: by Friday only one
      The *feeble light of my torch could not even reach the tent wall. :: weak | bright/o | blue/t | flashing/t :: could not even reach the tent wall
      The wizard gave a *garbled answer. The words were all mixed up. :: muddled | very clear/o | very rude/t | whispered/t :: The words were all mixed up
      Grace was *adamant that she saw a whale. Nothing we said could change her mind. :: completely sure | not at all sure/o | rather sad/t | a little jealous/t :: Nothing we said could change her mind
      The bag was *cumbersome. It was so big and heavy that I kept dropping it. :: awkward to carry | easy to carry/o | full of money/t | made of paper/t :: so big and heavy that I kept dropping it
      The storm was *imminent. Black clouds were already over our heads. :: about to happen | long over/o | far too loud/t | not real/t :: already over our heads
      The baker *concocted a new sauce. She mixed plums, mustard and honey. :: made by mixing things | threw out/o | sold in a shop/t | bought from a farm/t :: mixed plums, mustard and honey
      The *nimble goat hopped from rock to rock and never slipped. :: quick and light | slow and clumsy/o | hungry and thin=“Hungry and thin” is about needing food. The clue “hopped from rock to rock” goes with “quick and light”. | white and woolly/t :: hopped from rock to rock and never slipped
      The two sisters *reconciled after the fight. They hugged and shared a cake. :: became friends again | stopped being friends/o | cleaned up/t | grew taller/t :: hugged and shared a cake
      This hat is *unique. There is no other one like it in the world. :: the only one | one of many/o | the wrong size/t | very comfortable/t :: no other one like it in the world
      The queen *banished the noisy trumpeter. He had to leave and never come back. :: sent away | invited in/o | paid well/t | sang with/t :: had to leave and never come back
      The *arid land had seen no rain for two years. :: very dry | very wet/o | very hilly/t | very crowded/t :: no rain for two years
      Jack *pondered the question. He sat and thought for a long time. :: thought about | answered at once/o | wrote down/t | laughed at/t :: thought for a long time
      The robot *malfunctioned. It poured the tea into my boot. :: did not work properly | worked perfectly/o | ran out of tea/t | went to sleep=“Went to sleep” means started to sleep. This robot poured tea into a boot, so it was awake, but it did it wrong. :: poured the tea into my boot
      The *rowdy crowd shouted, whistled and banged on the seats. :: loud and wild | quiet and polite/o | small and sad/t | cold and wet/t :: shouted, whistled and banged on the seats
      The bridge can *withstand strong winds. It did not even shake in the storm. :: stay strong against | be broken by/o | make/t | measure/t :: did not even shake in the storm
      The vet’s advice was *invaluable. Without it, our horse would have died. :: very useful | of no use/o | very long/t | hard to hear/t :: Without it, our horse would have died
      Max felt *apprehensive about the high slide. His knees shook on the ladder. :: worried | relaxed/o | bored/t | proud/t :: His knees shook on the ladder`), lines(`
      At first Ruby *declined the last pancake. An hour later she was sorry that she had not eaten it. :: said no to | took at once/o | cut in half/t | dropped/t :: was sorry that she had not eaten it
      Most frogs lay hundreds of eggs, but this one is *exceptional. It lays only four. :: not like the others | just like the others/o | larger than a dog/t | very hard to see/t :: Most frogs lay hundreds of eggs, but this one
      Grandpa’s memory is *remarkable. He can still name every child in his first class. :: amazingly good | rather poor/o | getting worse/t | full of sad things/t :: can still name every child
      We thought that the noise would *cease at midnight. It was still going when the sun came up. :: stop | begin=It was still going, so it had begun long before. We thought that it would stop. | get louder/t | move away/t :: It was still going
      The captain kept his *composure. Everybody else screamed, but he calmly turned the wheel. :: calm feelings | wild panic/o | warm coat/t | favourite map/t :: he calmly turned the wheel
      Some birds *migrate. They spend summer here and fly to a warmer land each winter. :: move to another place | stay in one place/o | sing at night/t | build large nests/t :: fly to a warmer land each winter
      The twins’ stories *contradicted each other. One said it was day, and one said night. :: did not match | said the same/o | made us laugh=Maybe the stories were funny, but nobody laughs here. One said day and one said night, so they “did not match”. | were too long/t :: One said it was day, and one said night
      Everyone expected the old bridge to *collapse. Instead, it stood for another hundred years. :: fall down | stay up=The bridge did stay up. But “Instead” tells us that people expected something else: it would fall down. | be painted/t | get longer/t :: Instead, it stood
      Tom gave a *vague answer. We still did not know where he had been, or why. :: not clear | very exact/o | rather loud/t | quite rude/t :: still did not know where he had been
      Unlike her chatty brother, Emma is *reserved. She hardly speaks to people she does not know. :: quiet and shy | loud and friendly/o | tall and strong/t | neat and tidy/t :: hardly speaks to people
      Her first try failed, and so did the next fifty. She was *persistent and finally did it. :: not one to give up | quick to give up/o | lucky from the start/t | famous for her cooking/t :: so did the next fifty
      The path *diverged at the old tree. I went left and Sam went right. :: split in two | joined into one/o | became muddy/t | was closed/t :: I went left and Sam went right
      The shop has *abundant fruit in summer. In winter there are only two or three apples. :: plenty of | very little=In winter there is very little fruit. In summer it is different: there is plenty. | sour/t | frozen/t :: In winter there are only two or three
      Dad tried to *assemble the shelf. There were nine pieces and he used only seven. :: put together | take apart=“Take apart” goes the other way. He used seven pieces to make the shelf. | sell/t | lift/t :: There were nine pieces
      Our teacher is rarely *punctual. Today she surprised us by coming in before the bell. :: on time | late/o | cheerful/t | in a hat=Nothing here is about a hat. The clue “before the bell” is about the time. :: surprised us by coming in before the bell
      The guard was *vigilant all night. A mouse could not have crept past him. :: watching carefully | fast asleep/o | singing softly/t | cold and hungry/t :: A mouse could not have crept past him
      The two old friends had a *trivial fight. It was about whose spoon was shinier. :: not important | very serious/o | long ago/t | very noisy/t :: about whose spoon was shinier
      Jack had to *improvise when his guitar broke. He played the tune on a row of bottles. :: make do with what he had | follow his plan/o | go home early/t | buy a new one/t :: played the tune on a row of bottles
      The island is *inaccessible in winter. No boat or plane can get there until spring. :: not able to be reached | easy to visit/o | full of tourists/t | covered in flowers/t :: No boat or plane can get there
      The paint on the old door had *deteriorated. It was cracked, faded and falling off. :: got worse | got better/o | got darker/t | got wet/t :: cracked, faded and falling off
      Grace hid her disappointment, but her brother *sensed it. He hugged her without asking why. :: noticed by feeling | missed completely/o | laughed about/t | caused/t :: hugged her without asking why
      The mayor wanted to *preserve the old theatre, but others wanted to knock it down. :: keep safe | get rid of=The others wanted to knock it down. “But” tells us that the mayor wanted something else: to keep it. | sit inside/t | write about/t :: but others wanted to knock it down
      We were *sceptical about the magic beans. Would you believe a man with a cow in a hat? :: full of doubt | quite certain/o | very hungry/t | rather jealous/t :: Would you believe
      The desert looks lifeless, but at night it is *teeming with tiny animals. :: full of | without any=By day it looks as if there are no animals. “But” tells us that the night is different: then it is full of them. | unsafe for/t | hidden from=“Hidden from” means that the animals cannot see it. The clue “looks lifeless, but at night” goes with “full of”. :: looks lifeless, but at night
      Max’s plan was *feasible. We had the wood, the nails and enough time. :: able to be done | not possible/o | very secret/t | very old/t :: had the wood, the nails and enough time
      A chameleon *alters its colour. It can be green now and brown in a minute. :: changes | keeps the same/o | hides from/t | is proud of/t :: green now and brown in a minute
      The doctor said the sting was *harmless. It would itch, but I had nothing to fear. :: not dangerous | very dangerous/o | hard to spot/t | from a bee/t :: had nothing to fear
      The path to the top is *arduous. Strong climbers have turned back halfway. :: very hard work | very easy/o | very pretty/t | very short/t :: Strong climbers have turned back
      The queen spoke *candidly. She even told us that she cannot stand opera. :: in an honest way | in a secret way/o | in a high voice/t | in a rush/t :: even told us that she cannot stand opera
      The goat’s owner was *indignant. She said it was not fair to blame the goat for everything. :: cross about something unfair | pleased with what was said/o | ready to go home/t | afraid of the goat/t :: said it was not fair
      The fire had *smouldered all night. There was no flame, only smoke and a red glow. :: burnt slowly | blazed brightly/o | gone cold/t | kept us awake/t :: no flame, only smoke and a red glow`)],
};
LANGUAGE_MORE_3.context.forEach((sentences, i) => (LANGUAGE_DATA_3.context[i] ??= []).push(...sentences));
