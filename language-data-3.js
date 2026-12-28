// Every sentence for language-3.js, written for this site. Only the right answer may fit: read a new sentence with each wrong choice before adding it.
//   *word     the word that the question asks about. ___ is a gap
//   ::        between the sentence, the choices and the note
//   a | b/x   the choices, the right one first. The letter after / says what is wrong with a choice (see SLIPS in language-3.js)
const LANGUAGE_DATA_3 = (() => {
  const lines = text => text.trim().split('\n').map(l => l.trim());
  return {
    // Words that mean nearly the same. o the opposite, t fits in the sentence but says something else
    same: [lines(`
      The *big dog slept on my bed. :: large | small/o | brown/t | old/t
      Ben was *glad to see his cat. :: happy | sad/o | late/t | first/t
      Please *shut the gate behind you. :: close | open/o | paint/t | climb/t
      Max is a *fast swimmer. :: quick | slow/o | brave/t | new/t
      Mum gave me a *little cup of milk. :: small | big/o | cold/t | red/t
      We *begin our swimming lessons today. :: start | finish/o | like/t | watch/t
      Emma can *leap over the puddle. :: jump | look/t | step/t | ride/t
      Tom was *sick and stayed in bed. :: ill | well/o | hungry/t | sleepy/t
      Grandpa likes to *talk on the phone. :: speak | sing/t | play/t | listen/t
      The kitten was *scared of the loud drum. :: afraid | proud/t | fond/t | tired/t
      I *yelled so that Dad could hear me. :: shouted | whispered/o | waved/t | smiled/t
      This is a *hard puzzle. :: tricky | easy/o | new/t | funny/t
      Look at the *pretty shells I found! :: beautiful | ugly/o | broken/t | tiny/t
      The frog is *under the leaf. :: below | above/o | beside/t | near/t
      Can you *fix my kite? :: mend | break/o | fly/t | hide/t
      Max will *pick a book from the shelf. :: choose | read/t | drop/t | hide/t
      The baby is *cross because she lost her toy. :: angry | happy/o | asleep/t | hungry/t
      We had a *nice day at the beach. :: lovely | horrible/o | windy/t | long/t
      The shop is *near my school. :: close to | far from/o | behind/t | bigger than/t
      That was a *great game! :: wonderful | terrible/o | short/t | quiet/t`), lines(`
      The giant’s *enormous boots shook the floor. :: huge | tiny/o | muddy/t | old/t
      Ruby felt *nervous before her first race. :: worried | calm/o | hungry/t | proud/t
      The classroom was *silent after the bell. :: quiet | noisy/o | tidy/t | dark/t
      We *completed our painting before lunch. :: finished | started/o | hid/t | shared/t
      The old shed is *filthy inside. :: dirty | clean/o | dark/t | cold/t
      Sam *discovered a lizard behind the bin. :: found | lost/o | fed/t | drew/t
      The *wealthy king owned ten castles. :: rich | poor/o | kind/t | lonely/t
      Grandma will *reply when she reads my letter. :: answer | smile/t | laugh/t | cry/t
      The farmer *gathered the eggs this morning. :: collected | dropped/t | cooked/t | counted/t
      It is *dangerous to swim near the boats. :: unsafe | safe/o | fun/t | tiring/t
      The wind was so *powerful that my hat flew off. :: strong | weak/o | cold/t | noisy/t
      Tom *hurried to catch the bus. :: rushed | waited/t | forgot/t | hoped/t
      This soup smells *delicious. :: tasty | awful/o | salty/t | smoky/t
      Max was *puzzled by the strange map. :: confused | helped/t | pleased/t | bored/t
      We heard an *odd noise in the roof. :: unusual | ordinary/o | awful/t | angry/t
      Emma *repaired the tent with tape. :: fixed | ripped/o | covered=“Covered” means put something over it. “Repaired” means “fixed”. | decorated/t
      The *brave girl held the spider. :: fearless | scared=“Scared” is nearly the opposite of “brave”. We need a word that means nearly the same. | tall/t | clever/t
      Dad will *stir the eggs and the milk. :: mix | buy/t | spill/t | drink/t
      The *entire class sang the song. :: whole | happy/t | noisy/t | new/t
      The bus will *leave in five minutes. :: go | arrive/o | stop/t | turn/t`), lines(`
      The *ancient tree was here before the town. :: very old | very young/o | very tall/t | very thin/t
      Ruby was *furious when the dog ate her hat. :: very angry | very pleased/o | very tired/t | very shy/t
      After the long hike I was *exhausted. :: worn out | wide awake/o | soaking wet/t | very late/t
      There is only one *error in my spelling test. :: mistake | page/t | letter/t | picture/t
      The *timid mouse stayed in its hole. :: shy | bold/o | hungry/t | clever/t
      The captain gave a *brief talk before the game. :: short | long/o | loud/t | funny/t
      Jack was *eager to try the new slide. :: keen | unwilling/o | slow/t | afraid/t
      The police officer *assisted the lost child. :: helped | ignored/o | spotted/t | followed/t
      Water is *essential for plants. :: necessary | useless/o | heavy/t | cheap/t
      The rabbit *vanished behind the curtain. :: disappeared | appeared/o | slept/t | wriggled/t
      Emma’s story was very *amusing. :: funny | boring/o | long/t | sad/t
      The *weary travellers sat under a tree. :: tired | lively/o | lost/t | noisy/t
      Max *purchased a ticket at the gate. :: bought | sold/o | found/t | dropped/t
      Sam’s answer about the broken cup was *honest. :: truthful | false/o | short/t | clever/t
      The sign *permits dogs on the beach. :: allows | bans/o | shows/t | counts/t
      Do not drop that *fragile cup. :: delicate | sturdy/o | empty/t | spotty/t
      Tom *grasped the rope with both hands. :: gripped | released/o | painted/t | tied/t
      The market was *packed on Sunday. :: crowded | empty/o | sunny/t | closed/t
      Emma *rarely eats mushrooms. :: hardly ever | very often/o | happily/t | secretly/t
      The teacher was *astonished by our tall tower. :: amazed | bored/o | helped/t | hidden/t`)],

    // The opposite. s means nearly the same, t says something else
    opposite: [lines(`
      This bath is too *hot. :: cold | warm/s | deep/t | full/t
      My bag is *full. :: empty | packed/s | heavy/t | new/t
      The lion is *awake now. :: asleep | hungry/t | loud/t | old/t
      Put the *clean socks in the basket. :: dirty | fresh/s | long/t | blue/t
      The giraffe has a *long neck. :: short | strong/t | spotty/t | clean/t
      I can hear a *loud noise upstairs. :: quiet | strange/t | scary/t | new/t
      Ben went *up the ladder. :: down | over/t | past/t | under/t
      Our tent was *wet this morning. :: dry | damp/s | cold/t | open/t
      Grace was the *first one in line. :: last | next/t | only/t | tallest/t
      It is *dark in the shed. :: light | dim/s | cold/t | dusty/t
      We will *open the window. :: shut | wash/t | break/t | paint/t
      The *old car made a funny sound. :: new | slow/t | red/t | long/t
      Emma *pushed the trolley up the hill. :: pulled | shoved/s | filled/t | followed/t
      Tom is a *fast runner. :: slow | quick/s | tall/t | young/t
      This pillow is *soft. :: hard | fluffy/s | flat=A “flat” pillow is a thin one. The opposite of “soft” is “hard”. | small/t
      A feather is very *light. :: heavy | thin/t | white/t | clean/t
      The *happy clown waved to us. :: sad | cheerful/s | tall/t | busy/t
      Sam is *inside the cubby. :: outside | beside/t | above/t | under/t
      Max will *win the sack race. :: lose | start/t | join/t | watch/t
      This apple tastes *good. :: bad | nice/s | sweet/t | cold/t`), lines(`
      The bridge is *wide enough for two bikes. :: narrow | broad/s | strong/t | high/t
      Ruby *remembered her library book. :: forgot | returned/t | finished/t | carried/t
      We *arrived just after lunch. :: left | came/s | rested/t | played/t
      The pond is *shallow here. :: deep | clear/t | cold/t | muddy/t
      The *brave mouse ran past the cat. :: cowardly | bold/s | hungry/t | tiny/t
      Jack *whispered the answer. :: shouted | muttered/s | guessed/t | wrote/t
      This knife is *sharp. :: blunt | pointed/s | shiny/t | long/t
      Dad *saved some of his money. :: spent | kept/s | counted/t | found/t
      My shoelaces are too *loose. :: tight | floppy/s | long/t | dirty/t
      The spelling test was *easy. :: difficult | simple/s | short/t | early/t
      Our team is *strong this year. :: weak | powerful/s | lucky/t | noisy/t
      There are *many ducks on the lake. :: few | lots of/s | noisy/t | baby=“Baby” ducks are very young ducks. The opposite of “many” is “few”.
      Emma *agreed with her brother. :: disagreed | joked=“Joked” means said something funny. The opposite of “agreed” is “disagreed”. | played/t | travelled/t
      The sun will *rise behind those hills. :: set | climb/s | shine/t | glow/t
      Please *lower the flag. :: raise | drop/s | fold/t | wash/t
      The king was *cruel to his horses. :: kind | mean/s | nasty/s
      The ice block began to *melt. :: freeze | drip=“Drip” is what the water does when the ice melts. We are looking for the other end: “freeze”. | crack/t | slide/t
      We sat at the *front of the bus. :: back | side/t | middle/t | top/t
      Grandpa told us a *true story. :: false | real/s | funny/t | short/t
      The magpie *appeared in the garden. :: vanished | landed/t | sang/t | slept/t`), lines(`
      The *polite boy held the door open. :: rude | well-mannered/s | quiet/t | clever/t
      It was an *ordinary day at school. :: unusual | everyday/s | early/t | icy/t
      The *generous girl shared her lunch. :: selfish | giving/s | hungry/t | sleepy/t
      The captain *accepted the prize. :: refused | took/s | polished/t | carried/t
      The *rough bark scratched my arm. :: smooth | bumpy/s | dry/t | brown/t
      The match ended in *victory for our team. :: defeat | success/s | rain/t | darkness/t
      The bread is *stale today. :: fresh | old/s | brown/t | sliced/t
      Mum *praised the puppy. :: scolded | admired/s | washed/t | fed/t
      The toy boat was *sinking in the bath. :: floating | going under/s | waiting/t | turning/t
      Your answer is *correct. :: wrong | right/s | long/t | funny/t
      Our seats are in the *upper part of the hall. :: lower | top/s | dark/t | noisy/t
      The *gloomy room made us whisper. :: bright | dark/s | large/t | empty/t
      The *cautious cat stepped over the wire. :: careless | careful/s | hungry/t | fluffy/t
      We could see a *distant village. :: nearby | faraway/s | tiny/t | quiet/t
      The *expensive watch was in the window. :: cheap | costly/s | tiny/t | golden/t
      The crowd was *calm after the show. :: excited | peaceful/s | thirsty/t | small/t
      Ruby was *absent on Monday. :: present | away/s | early/t | sick/t
      After the storm, the river *rose. :: went down | went up/s | turned brown/t | froze/t
      The juggler looked *confident on the stage. :: unsure | certain/s | tall/t | funny/t
      It is *forbidden to feed the ducks. :: allowed | banned/s | fun/t | silly/t`)],

    // Beginnings and endings that change the meaning. The code of a wrong choice is the part it belongs to, b has no such part, x is something else.
    // The last two: the part, and with a gap what the whole word means
    parts: [lines(`
      Ben did not lock the gate. The gate was ___. :: unlocked | locked/b | locker=A “locker” is a small cupboard that you can lock. | relocked/re- :: un- :: not locked
      I will *unpack my bag after the trip. :: take things out | put things in/b | put things in again/re- | pack it badly/mis- :: un-
      My tower fell down, so I will *rebuild it. :: build it again | build it badly/mis- | not build it/un- | be a person who builds/-er :: re-
      A person who paints is a ___. :: painter | painting/b | repaint/re- | unpainted/un- :: -er :: a person who paints
      Sam was *unhappy when the rain came. :: not happy | very happy/b | happy again/re- | a little happy/b :: un-
      My *helper put the paint pots away. :: a person who helps | a person who needs help/x | no help at all/-less | to help again/re- :: -er
      I liked that book, so I will *reread it. :: read it again | not read it/un- | read it badly/mis- | read it for the first time/b :: re-
      Max had two turns and I had none. That was ___. :: unfair | fair/b | fairly/-ly :: un- :: not fair
      My left shoelace is *untied. :: not tied | tied tightly/b | tied again/re- | tied badly/mis- :: un-
      The bus ___ waved to us. :: driver | drive/b | driving/b :: -er :: a person who drives
      Emma won a prize because she is a good ___. :: singer | song/b | singing/b :: -er :: a person who sings
      The soup is cold, so Dad will *reheat it. :: heat it again | not heat it/un- | heat it too much/x | heat it for the first time/b :: re-
      It is *unsafe to climb that fence. :: not safe | very safe/b | safe again/re- | full of safety/-ful :: un-
      The *climber reached the top of the rock. :: a person who climbs | a rock that is steep/x | not able to climb/un- | to climb again/re- :: -er
      Mum *unzipped the tent to let us out. :: opened the zip | shut the zip/b | shut the zip again/re- | shut the zip badly/mis- :: un-
      Dad will *refill my cup at the tap. :: fill it again | empty it out/un- | fill it badly/mis- | fill it for the first time/b :: re-
      The *farmer fed the sheep. :: a person who works on a farm | a small farm/x | a place with no farm/-less | to farm again/re- :: -er
      Grace is *unable to come today. :: not able | able again/re- | really able/b | a little able/b :: un-`), lines(`
      Ruby held the eggs gently. She was ___. :: careful | careless/-less | uncaring/un- :: -ful :: full of care
      Tom ran with the paint and spilt it. He was ___. :: careless | careful/-ful | carer/-er :: -less :: without care
      This broken torch is *useless. :: no use at all | very handy/-ful | used again/re- | used badly/mis- :: -less
      The coin was in my hand. Then the trick made it ___! :: disappear | appear/b | reappear/re- | appearing/b :: dis- :: stop being seen
      I *disagree with my brother about bedtime. :: think something different | think the same/b | think the same again/re- | think of it first/pre- :: dis-
      The sky was *cloudless all day. :: without clouds | full of clouds/-ful | cloudy again/re- | a bit cloudy/b :: -less
      Our new puppy is very *playful. :: full of fun | never any fun/-less | playing again/re- | a person who plays/-er :: -ful
      We *dislike cold porridge. :: do not like | like a lot/b | like again/re- | liked before/pre- :: dis-
      That spider is *harmless. :: it cannot hurt you | it can hurt you a lot/-ful | it will hurt you again/re- | it hurt you before/pre- :: -less
      Ben was *hopeful that it would snow. :: full of hope | without hope/-less | hoping again/re- | a person who hopes/-er :: -ful
      The film was so long that it felt *endless. :: without an end | nearly at the end/x | ended again/re- | ended too early/x :: -less
      Max *reopened the jar to get one more olive. :: opened it again | did not open it/un- | opened it badly/mis- | opened it for the first time/b :: re-
      Dad was *thankful for our help. :: full of thanks | without any thanks/-less | thanked again/re- | thanked before that/pre- :: -ful
      My *fearless sister climbed the tall tree. :: without fear | full of fear/-ful | afraid again/re- | a bit afraid/b :: -less
      A bee stung my toe. It hurt a lot and was very ___. :: painful | painless/-less | pain/b :: -ful :: full of pain
      The needle did not hurt at all. It was ___. :: painless | painful/-ful | painfully/-ly :: -less :: without pain
      Jack *unwrapped the box. :: took the paper off | put paper on/b | put paper on again/re- | put paper on badly/mis- :: un-
      The plumber *disconnected the pipe. :: took it off | joined it on/b | joined it on again/re- | joined it on badly/mis- :: dis-`), lines(`
      Grace *misread the sign and went the wrong way. :: read it wrongly | read it again/re- | read it before/pre- | did not read it/un- :: mis-
      We *preheat the oven before we bake scones. :: heat it first | heat it again/re- | let it cool down/un- | heat it wrongly/mis- :: pre-
      Emma *quietly shut the door. :: in a quiet way | not in a quiet way/un- | very quiet/b | a person who is quiet/-er :: -ly
      The snail moved *slowly along the wall. :: in a slow way | very slow/b | not in a slow way/un- | a thing that slows/-er :: -ly
      Tom *misplaced his hat. :: put it in the wrong place | put it back again/re- | put it in the right place/b | put it there early/pre- :: mis-
      We saw a *preview of the new film. :: a look at it before it opens | a second look at it/re- | a person who looks at it/-er | a very bad look at it/mis- :: pre-
      One letter was missing, so the word was ___. :: misspelt | respelt/re- | speller/-er :: mis- :: spelt wrongly
      The twins *disobeyed the pool rules. :: did not follow them | followed them well/b | followed them again/re- | read them before/pre- :: dis-
      Grandpa waited *patiently for the bus. :: in a patient way | not in a patient way/un- | very patient/b | with no time to wait/-less :: -ly
      Our zoo tickets were *prepaid, so we walked straight in. :: paid ahead of time | paid again/re- | paid the wrong amount/mis- | not paid yet/un- :: pre-
      Do not *mistreat the library books. :: treat them badly | treat them well/b | treat them again/re- | treat them early/pre- :: mis-
      The puppy looked at my toast *hopefully. :: in a way that shows hope | without any hope/-less | hoping once again/re- | a person who hopes/-er :: -ly
      Sam *misheard me and got a pear, not a chair. :: heard the wrong thing | heard it again/re- | heard it clearly/b | heard it before/pre- :: mis-
      Our team was *leaderless without Jack. :: with no leader | with many leaders/-ful | with a leader again/re- | with a bad leader/mis- :: -less
      The mouse *distrusted the smiling cat. :: did not trust | trusted a lot/b | trusted again/re- | trusted before/pre- :: dis-
      Grandpa *carelessly left the tap on all night. :: without taking care | with a lot of care/-ful | taking care again/re- | a person who cares/-er :: -less
      Grandma *prewashed the new sheets. :: washed them before using them | washed them again/re- | did not wash them/un- | washed them badly/mis- :: pre-
      Max *neatly folded his jumper. :: in a neat way | not in a neat way/un- | very neat/b | a person who is neat/-er :: -ly`)],

    // Two words that make one. half + half
    compound: [lines(`
      A coat for rainy days is a ___. :: rain+coat | rainbow | raindrop
      A sea animal with five arms like a star is a ___. :: star+fish | goldfish | starlight
      A ball that we kick is a ___. :: foot+ball | footpath | netball
      A pot for growing flowers is a ___. :: flower+pot | sunflower | teapot
      The mark your foot leaves in wet sand is a ___. :: foot+print | football | fingerprint
      The light that comes from the moon is ___. :: moon+light | sunlight | torchlight
      A man made of snow is a ___. :: snow+man | snowball | postman
      The room with your bed in it is your ___. :: bed+room | bathroom | bedtime
      The box that holds your lunch is your ___. :: lunch+box | lunchtime | letterbox
      The time when you go to bed is your ___. :: bed+time | bedroom | playtime
      A little cake in a paper cup is a ___. :: cup+cake | pancake | teacup
      A brush for your teeth is a ___. :: tooth+brush | hairbrush | toothache
      A shell from the sea is a ___. :: sea+shell | eggshell | seaweed
      A bow of colours after rain is a ___. :: rain+bow | raincoat | rainfall
      The box by the gate for letters is a ___. :: letter+box | lunchbox | matchbox
      A storm with thunder is a ___. :: thunder+storm | sandstorm | snowstorm
      Work from school that you do at home is ___. :: home+work | homesick | teamwork
      A chair with wheels that helps a person get around is a ___. :: wheel+chair | armchair | wheelbarrow`), lines(`
      We kicked the foot___ over the fence. :: ball | path | print | step
      A tall sun___ grew by the back fence. :: flower | light | set | rise
      A cold rain___ landed on my nose. :: drop | bow | coat
      Ruby hung her wet rain___ on the hook. :: coat | bow | drop | fall
      The post___ gave Mum a big parcel. :: man | card | code
      We made a fat snow___ with a carrot nose. :: man | ball | flake | storm
      Tom rolled a snow___ and threw it at the tree. :: ball | man | flake | storm
      My bed___ story was about a hungry bear. :: time | room | spread
      A cheeky sea___ stole my hot chip. :: gull | weed | shell | side
      Slimy green sea___ washed up on the sand. :: weed | gull | side | sick
      Please ride your scooter on the foot___. :: path | ball | print | note
      Wipe your muddy boots on the door___. :: mat | bell | knob
      Emma rang the door___ two times. :: bell | mat | step | way
      Our class___ has ten tables and a mat. :: room | mate | work
      My home___ is to read for ten minutes. :: work | sick | land
      The play___ has a slide and two swings. :: ground | time | mate
      A yellow butter___ sat on the daisy. :: fly | milk | cup
      The fire___ climbed the long ladder. :: fighter | place | wood`), lines(`
      Grace did a hand___ against the wall. :: stand | shake | bag | made
      A black___ sang in the tall tree. :: bird | berry | board
      We got wet under the tall water___. :: fall | melon | colour | proof
      It is mid___, so everybody is asleep. :: night | day | week | way
      My grand___ have a farm near the river. :: parents | child | stand | father
      Put a book___ on your page so you do not lose it. :: mark | shelf | worm | case
      Jack got sun___ because he forgot his hat. :: burn | rise | flower | set
      Grandpa reads the news___ at breakfast. :: paper | reader | flash
      The *grass+hopper landed on my green jumper.
      A hungry spider lives near the *bath+tub.
      My sister found a *lady+bird on the kitchen window.
      We followed the noisy river to the *camp+site.
      The monster in my story has purple *eye+brows.
      Dad dropped his *key+board on the wooden steps.
      The clever puppy opened the *cup+board.
      Every child gets a *paint+brush and thick paper.
      The little truck was stuck on the muddy *drive+way.
      Seven penguins slid over the icy *ship+wreck.
      Our teacher grows purple flowers in a *green+house.
      The silver rocket took off at *sun+rise.`)],

    // One word, two or three meanings. word :: its meanings :: things it does not mean, then a sentence for each meaning :: the clue in it
    meanings: [
      [['bat :: an animal that flies at night | a stick for hitting a ball :: a kind of bird/owl | a warm hat/beanie', 'The *bat slept upside down in the cave. :: slept upside down', 'Max swung the *bat and then ran. :: swung'],
        ['ring :: a thing to wear on a finger | to make a bell sound :: a thing to wear on your head/hat | to break in two/snap', 'Mum has a gold *ring with a red stone. :: gold', 'Did the phone *ring just now? :: phone'],
        ['bark :: the skin of a tree | the sound a dog makes :: the sharp part of a rose/thorn | a small boat/canoe', 'The *bark on this gum tree is peeling off. :: gum tree', 'The puppy gave a loud *bark at the gate. :: puppy'],
        ['watch :: a small clock on your arm | to look at something :: to clean with a cloth/wipe | a loud noise on a police car/siren', 'My *watch says it is nine o’clock. :: nine o’clock', 'We *watch the boats from the bridge. :: from the bridge'],
        ['duck :: a bird that swims | to bend down quickly :: to jump up high/leap | to fall asleep/doze', 'A brown *duck swam across the pond. :: swam across the pond', 'You must *duck under that low branch. :: under that low branch'],
        ['wave :: moving your hand to say hello | moving water in the sea :: a strong wind/gale | a loud shout/yell', 'Ruby gave Grandpa a *wave from the bus. :: gave Grandpa', 'A big *wave knocked over our sandcastle. :: knocked over our sandcastle'],
        ['fly :: a small insect with wings | to move through the air :: a small animal with a shell/snail | to make music with your voice/sing', 'There is a *fly on my sandwich! :: on my sandwich', 'Baby birds have to learn to *fly. :: Baby birds'],
        ['orange :: a fruit | a colour :: a vegetable/carrot | a shape/circle', 'I peeled an *orange for my snack. :: peeled', 'The sky turned pink and *orange. :: pink'],
        ['light :: not heavy | not dark | a lamp :: very old/ancient', 'The empty box was *light, so I carried it. :: empty', 'It was still *light outside at bedtime. :: outside at bedtime', 'Please turn off the *light in your room. :: turn off'],
        ['park :: a place with grass and trees | to stop a car and leave it :: a big shop/supermarket | to drive too fast/speed', 'We flew our kite at the *park. :: flew our kite', 'Dad could not *park near the shop. :: could not park near the shop']],
      [['trunk :: an elephant’s long nose | the thick part of a tree :: an elephant’s long tooth/tusk | a deep hole/pit', 'The elephant picked up a nut with its *trunk. :: elephant', 'Ants walked up the *trunk to the leaves. :: to the leaves'],
        ['letter :: a message that you post | a part of a word, like B :: a number, like 5/number | the mark at the end of a sentence/full stop', 'Emma wrote a *letter to her cousin. :: to her cousin', 'The first *letter in my name is G. :: in my name'],
        ['spring :: the time after winter | a curly piece of metal | to jump suddenly :: the time after summer/autumn', 'Many lambs are born in *spring. :: lambs are born', 'A tiny *spring popped out of my pen. :: out of my pen', 'The cat got ready to *spring at the toy mouse. :: at the toy mouse'],
        ['match :: a game between two teams | a small stick that makes fire | to look the same :: a long race/marathon', 'Our team won the *match on Sunday. :: Our team won', 'Dad lit the candle with a *match. :: lit the candle', 'These two socks do not *match. :: two socks'],
        ['bank :: a place that keeps money | the land beside a river :: a small boat/canoe | a kind of purse/wallet', 'Mum got some money from the *bank. :: money', 'We sat on the *bank and fished in the river. :: fished in the river'],
        ['train :: a line of carriages on rails | to practise for a sport :: a thing with wings that flies/plane | to eat a lot/feast', 'The *train stops at six stations. :: stations', 'The swimmers *train before breakfast. :: swimmers'],
        ['rock :: a big stone | to move from side to side :: a wooden seat/bench | to go round and round/spin', 'A lizard sat on the warm *rock. :: lizard sat on', 'The waves made our boat *rock. :: waves'],
        ['sink :: a bowl with taps | to go down under water :: a cold place for milk/fridge | to float on top/float', 'Put the dirty cups in the *sink. :: dirty cups', 'This heavy stone will *sink in the pond. :: heavy stone'],
        ['nail :: the hard end of a finger | a thin metal spike :: a ring for your arm/bracelet | a wooden board/plank', 'I painted the *nail on my thumb. :: on my thumb', 'Dad hit the *nail with a hammer. :: hammer']],
      [['table :: something with legs to eat at | rows of facts or numbers :: something soft on the floor/rug | a book of maps/atlas', 'There are six chairs around the *table. :: chairs around', 'The *table shows how many pets we have. :: shows how many'],
        ['kind :: friendly and helpful | a type of something :: mean and nasty/cruel | a thin piece/slice', 'It was *kind of Sam to share his hat. :: to share', 'What *kind of sandwich do you want? :: of sandwich'],
        ['point :: the sharp end | to show with a finger | part of a score :: a round shape/circle', 'The *point of this pencil is broken. :: pencil', 'Please *point to the cake you want. :: to the cake you want', 'We need one more *point to win. :: to win'],
        ['change :: money you get back | to become different :: a bag for money/purse | to stay the same/remain', 'The man at the shop gave me two dollars *change. :: two dollars', 'Tadpoles *change into frogs. :: into frogs'],
        ['cold :: an illness with a runny nose | not warm :: a woolly thing for your neck/scarf | very wet/soaked', 'Ben has a *cold and keeps sneezing. :: keeps sneezing', 'The sea was too *cold for a swim. :: for a swim'],
        ['head :: the part above your neck | the leader | to go towards :: the joint in your arm/elbow', 'This hat is too small for my *head. :: hat', 'My aunt is the *head of our school. :: of our school', 'It is late, so we should *head home. :: home'],
        ['volume :: how loud something is | how much space it takes up :: how bright something is/brightness | how old something is/age', 'Please turn down the *volume on the TV. :: turn down', 'We measured the *volume of water in the jug. :: water in the jug'],
        ['book :: pages to read | to ask for a place to be kept :: to make a hot meal/cook | a sheet of paper/page', 'This *book has a map on every page. :: on every page', 'Dad will *book a table for dinner. :: a table for dinner'],
        ['star :: a bright dot in the night sky | a famous person :: a street lamp/lamp post | a person who flies a plane/pilot', 'One *star shone above the dark hill. :: shone above', 'The *star of the film waved to her fans. :: of the film']],
    ],

    // A word that is new, and what is around it. o the opposite of the clue, t fits the sentence but not the clue. The last part is the clue, word for word
    context: [lines(`
      My socks were *drenched. I had to squeeze the water out of them. :: very wet | very dry/o | very clean/t | full of holes=I had to squeeze these socks, so they were full of water, not holes. :: squeeze the water out
      The soup was *scalding. It burnt my tongue. :: much too hot | much too cold/o | too salty/t | very tasty/t :: burnt my tongue
      The puppy *devoured its dinner. The bowl was empty in one minute. :: ate it all up fast | ate a tiny bit/o | sniffed it/t | hid from it=A puppy does not hide from its dinner. The bowl was empty, so it ate it all up. :: empty in one minute
      It was *gloomy in the shed. We needed a torch to see. :: dark | bright/o | smelly/t | cold/t :: needed a torch to see
      The two puppies are *identical. I cannot tell which one is Biscuit. :: just the same | very different/o | very naughty/t | far away/t :: cannot tell which one
      Grandpa *dozed in his chair. He snored a little. :: had a short sleep | read a book/t | ate his lunch/t | stayed wide awake/o :: snored a little
      The kitten was *trembling. Its legs shook when it heard the thunder. :: shaking | purring/t | eating/t | keeping still/o :: Its legs shook
      This rock is *massive. Six people could not lift it. :: very big | very small/o | very smooth/t | very old/t :: Six people could not lift it
      Ruby *concealed the gift. She did not want Mum to see it. :: hid | showed/o | opened/t | broke/t :: did not want Mum to see it
      The dog *fetched the ball. It ran over and brought it back. :: went and got | left behind/o | chewed/t | dug up/t :: ran over and brought it back
      A parrot was *perched on a thin branch. It held on with its feet. :: sitting | flying/o | eating/t | singing/t :: held on with its feet
      That *hound has a loud bark. It chases its tail and digs up bones. :: dog | tree/t | drum/t | snake/t :: digs up bones
      The cake was *stale. It was old, hard and dry. :: not fresh | just baked/o | too sweet/t | very big/t :: old, hard and dry
      Dad *mended my shirt. Now the hole is gone. :: fixed | tore/o | washed/t | lost/t :: the hole is gone
      The *infant cannot walk yet. She drinks milk from a bottle. :: baby | teacher/t | grown-up/o | runner/t :: cannot walk yet
      The mud was *oozing between my toes. It came out slowly, like honey. :: moving slowly | shooting out fast/o | drying up/t | smelling bad/t :: came out slowly
      We *trudged up the hill. Our legs were tired and our boots were heavy. :: walked slowly | ran quickly/o | looked/t | sang/t :: legs were tired`), lines(`
      The *nocturnal possum sleeps all day. It looks for food in the dark. :: awake at night | awake all day/o | always hungry/t | afraid of the dark/t :: sleeps all day
      Emma was *reluctant to get in the pool. She stood back and shook her head. :: not keen | very keen/o | too small/t | the first/t :: stood back and shook her head
      The *vacant house has no people in it. Grass grows on the doorstep. :: empty | full/o | noisy/t | brand-new/t :: no people in it
      The explorers were *famished. They had not eaten for two days. :: very hungry | very full/o | very lost/t | very cold/t :: had not eaten for two days
      Jack’s desk is *cluttered. There is no room for even one more pencil. :: covered in things | nice and tidy/o | made of wood/t | very old/t :: no room for even one more pencil
      The bridge looked *flimsy. It wobbled when a small bird sat on it. :: not strong | very strong/o | very long/t | very high/t :: wobbled when a small bird sat on it
      Grace *soothed the crying baby. Soon he was quiet and smiling. :: made him calm | made him cross/o | made him taller/t | woke him up/t :: quiet and smiling
      The *vessel sailed into the harbour. Its captain waved to us. :: ship | truck/t | whale/t | cloud/t :: sailed into the harbour
      The snake *shed its skin. The old skin was lying on the grass. :: took off | put on/o | washed/t | ate/t :: old skin was lying on the grass
      The two rivers *merge near the farm. After that, there is only one river. :: join together | split apart/o | dry up/t | turn to ice=Ice is not in this story. Two rivers became only one, so they “join together”. :: there is only one river
      My aunt is a *novice surfer. Today is her very first lesson. :: just starting to learn | very skilled/o | quite old/t | quite tall=“Quite tall” is about how big somebody is from head to toe. A first lesson is about learning. :: her very first lesson
      The *summit was windy. We could see down both sides of the mountain. :: the very top | the bottom/o | a cave/t | a tent/t :: down both sides of the mountain
      The children *bickered in the car. They all wanted the window seat. :: argued | agreed/o | fell asleep=“Fell asleep” means started to sleep. You cannot want the window seat when you are asleep. | ate lunch/t :: all wanted the window seat
      Ruby’s plan was *absurd. She wanted to post an elephant in an envelope. :: very silly | very clever/o | very kind/t | very old/t :: post an elephant in an envelope
      The teacher *distributed the pencils. Soon every child had one. :: gave out | collected/o | sharpened/t | counted/t :: every child had one
      The cat is *agile. It can leap, twist and land on a thin fence. :: quick and bendy | slow and clumsy/o | soft and fluffy/t | old and tired=“Old and tired” cats like to rest. This one can leap and twist. :: leap, twist and land
      Tom *hesitated at the door. He waited a moment and then went in. :: stopped for a bit | rushed in/o | knocked loudly/t | fell over/t :: waited a moment`), lines(`
      The seeds lay *dormant all winter. In spring they woke up and began to grow. :: resting | growing fast/o | broken/t | lost/t :: they woke up
      The queen’s speech was *tedious. People yawned and looked at their watches. :: long and boring | short and funny/o | hard to hear/t | very sad/t :: People yawned
      Water was *scarce in the dry town. Each family had just one bucket a day. :: hard to get | easy to get/o | hot and salty/t | good for swimming/t :: just one bucket a day
      Jack tried to be *inconspicuous. He wore green and stood very still in the bushes. :: hard to notice | easy to see/o | good at running/t | warm and dry/t :: stood very still in the bushes
      The *fledgling sat on the edge of the nest. It flapped, but it could not fly yet. :: a young bird | an old bird/o | a broken egg=“A broken egg” has a cracked shell. An egg cannot flap. | a pile of sticks/t :: could not fly yet
      Grandma is *frugal. She saves string and never buys things she does not need. :: careful with money | happy to waste things/o | good at sewing/t | full of stories/t :: never buys things she does not need
      The donkey was *obstinate. We pulled and pushed, but it would not take one step. :: stubborn | easy to lead/o | very thirsty/t | very small/t :: would not take one step
      The builders *demolished the old hall. By lunchtime only a heap of bricks was left. :: knocked down | built/o | painted/t | cleaned/t :: only a heap of bricks was left
      The spy wrote a *cryptic note. Nobody could work out what it meant. :: hard to understand | easy to read/o | very long/t | very rude/t :: Nobody could work out what it meant
      The sailors were *marooned. Their boat had sunk and nobody lived on the island. :: stuck far from help | safe at home/o | busy fishing/t | good at swimming/t :: nobody lived on the island
      The crowd *dispersed after the match. Ten minutes later the ground was empty. :: went away | came together/o | cheered loudly/t | sat down/t :: the ground was empty
      The *mischievous monkey tied our shoelaces together. Then it hid and giggled. :: full of tricks | always good/o | sick and sad/t | very hungry/t :: tied our shoelaces together
      The lizard’s *camouflage worked well. It was the colour of sand, so the hawk flew past. :: colours that hide it | colours that stand out/o | very sharp teeth/t | very fast legs/t :: the colour of sand
      The *torrent swept the bridge away. The river had never been so fast or so high. :: rushing water | a slow little stream/o | a strong wind/t | a large truck/t :: so fast or so high
      Emma *persevered with the knot. She tried again and again until it came undone. :: kept trying | gave up/o | played outside/t | asked for help/t :: tried again and again
      The cheese had a *pungent smell. We noticed it from the end of the street. :: strong and sharp | very weak/o | very sweet=A “very sweet” smell is like flowers or honey. People noticed this one from the end of the street, so it was strong and sharp. | very new/t :: from the end of the street
      The farmer *salvaged two chairs after the flood. He dried them in the sun and used them again. :: saved | threw away/o | sold/t | drew/t :: used them again`)],

    // Weak and strong words. With a sentence: w too weak, s too strong, o goes the other way. The last part is the clue.
    // With a row of words: b goes before them, a goes after them, t is about something else. The last part is what the row is about.
    shades: [lines(`
      The water bubbled and steamed. It was ___. :: boiling | warm/w | cool/o | frozen/o :: bubbled and steamed
      There was ice on every puddle. The morning was ___. :: freezing | cool/w | warm/o | hot/o :: ice on every puddle
      The bug was smaller than a crumb. It was ___. :: tiny | big/o | huge/o | giant/o :: smaller than a crumb
      The giant was taller than the school. He was ___. :: enormous | big/w | small/o | tiny/o :: taller than the school
      Ben has not eaten since yesterday. He is ___. :: starving | peckish/w | full/o | stuffed/o :: not eaten since yesterday
      The bath was not hot and not cold. It was ___. :: warm | boiling/s | freezing=“Freezing” is very cold. The story says “not cold”. | icy=“Icy” is very cold. The story says “not cold”. :: not hot and not cold
      One drop of rain fell on Grace. Her sleeve was a bit ___. :: damp | soaked/s | drenched/s | flooded/s :: One drop of rain
      Tom fell in the pool with his clothes on. He was ___. :: soaked | damp/w | dry/o :: fell in the pool
      The baby is asleep, so please ___. :: whisper | shout/s | yell/s | scream/s :: The baby is asleep
      Dad is far away across the paddock. You will have to ___. :: shout | whisper/w | mumble/w | murmur/w :: far away
      I lost one marble, but I have lots more. I was a bit ___. :: sad | heartbroken/s | delighted=“Delighted” means very happy. Nobody is delighted to lose a marble. | thrilled=“Thrilled” means very, very happy. Nobody is thrilled to lose a marble. :: I have lots more
      Ruby won first prize and jumped up and down. She was ___. :: thrilled | okay/w | upset/o | bored/o :: jumped up and down
      The bus was leaving, so Max had to ___. :: run | stroll/w | crawl/w | wander/w :: The bus was leaving
      We had lots of time, so we took a slow ___ by the river. :: stroll | sprint/s | dash/s | race/s :: lots of time
      The mouse made one small sound. It was a ___. :: squeak | roar/s | crash/s | boom/s :: one small sound`), lines(`
      warm, ___, boiling :: hot | cold/b | freezing/b | wet/t :: how hot something is :: coolest to hottest
      cool, ___, freezing :: cold | hot/b | warm/b | dry/t :: how cold something is :: warmest to coldest
      big, ___, gigantic :: huge | small/b | tiny/b | old/t :: how big something is :: smallest to biggest
      damp, ___, soaked :: wet | dry/b | hot/t | clean/t :: how wet something is :: driest to wettest
      whisper, ___, shout :: talk | scream/a | jump/t | smile/t :: how loud a voice is :: quietest to loudest
      stroll, ___, sprint :: jog | crawl/b | sing/t | sleep/t :: how fast someone goes :: slowest to fastest
      peckish, ___, starving :: hungry | full/b | thirsty/t | sleepy/t :: how hungry someone is :: least hungry to hungriest
      annoyed, ___, furious :: angry | calm/b | sleepy/t | hungry/t :: how angry someone is :: least angry to angriest
      pleased, ___, overjoyed :: very happy | sad/b | miserable/b | very tired/t :: how happy someone is :: least happy to happiest
      old, ___, ancient :: very old | new/b | young/b | very tall/t :: how old something is :: newest to oldest
      drizzle, ___, downpour :: steady rain | no rain/b | bright sun/t | thick fog/t :: how heavy the rain is :: lightest to heaviest
      breeze, ___, cyclone :: strong wind | no wind/b | light rain/t | thick fog/t :: how strong the wind is :: gentlest to strongest
      giggle, ___, roar with laughter :: laugh out loud | smile/b | sneeze/t | yawn/t :: how loud a laugh is :: quietest to loudest
      good, ___, amazing :: great | bad/b | awful/b | slow/t :: how good something is :: least good to best
      sad, ___, heartbroken :: very sad | cheerful/b | happy/b | hungry/t :: how sad someone is :: least sad to saddest
      dusty, ___, filthy :: dirty | spotless/b | tall/t | quiet/t :: how dirty something is :: cleanest to dirtiest
      dim, ___, dazzling :: bright | dark/b | loud/t | heavy/t :: how much light there is :: darkest to brightest`), lines(`
      Mum was a little cross, but she was still smiling. She was ___. :: annoyed | furious/s | enraged/s | delighted/o :: a little cross
      The king screamed and threw his crown at the wall. He was ___. :: furious | annoyed/w | grumpy/w | calm/o :: screamed and threw his crown
      The fox made no sound at all. It ___ towards the hen. :: crept | stomped/s | galloped/s | crashed/s :: no sound at all
      The soldiers all moved in step: left, right, left, right. They ___. :: marched | wandered=“Wandered” means walking about with no plan. Soldiers in step have a plan. | crept/t | sprinted/t :: all moved in step
      It rained so hard that we could not see the road. It was a ___. :: downpour | shower/w | drizzle/w | sprinkle/w :: so hard that we could not see the road
      A few soft drops fell. It was only a ___. :: drizzle | downpour/s | flood/s | thunderstorm/s :: A few soft drops
      The night was so black that I could not see my hand. It was ___. :: pitch-black | dim/w | shady/w | glowing/o :: could not see my hand
      Sam dug all day and could not take one more step. He was ___. :: exhausted | drowsy/w | lively/o | rested/o :: could not take one more step
      The wind pulled big trees out of the ground. It was ___. :: violent | breezy/w | gentle/w | calm/o :: pulled big trees out
      Jack took tiny bites to make his biscuit last. He ___ it. :: nibbled | gobbled/s | devoured/s | gulped/s :: tiny bites
      The hungry dog ate its dinner in three seconds. It ___ the food. :: gobbled | nibbled/w | tasted/w | licked/w :: in three seconds
      Emma only saw the fox for a second. She ___ it. :: glimpsed | studied/s | watched/s | inspected/s :: only saw the fox for a second
      Ben looked hard at the spider and did not blink. He ___ at it. :: stared | glanced/w | peeped/w | peeked/w :: did not blink
      The tap let out one drop, and then one more. It was ___. :: dripping | gushing/s | pouring/s | flooding/s :: one drop, and then one more
      It was the best tree house I had ever seen. It was ___! :: amazing | nice/w | okay/w | awful/o :: the best tree house
      I liked the soup, but it was nothing special. It was ___. :: nice | amazing/s | perfect/s | disgusting/o :: nothing special
      Max did not want anybody to hear him cry. He ___ softly. :: sniffled | howled/s | wailed/s | bawled/s :: did not want anybody to hear`)],

    // ABC order. what they are: the words. Level 1: four first letters. Level 2: two and two with the same first letter. Level 3: all the same first letter, every second letter different
    abc: [lines(`
      animals: cat dog hen pig
      Australian animals: emu koala possum wombat
      foods: apple bread jam soup
      colours: blue green red yellow
      clothes: hat jacket socks vest
      sky words: cloud kite moon star
      toys: ball doll kite robot
      body words: arm ear knee nose
      sea animals: crab fish octopus whale
      pencil-case words: eraser glue pencil ruler
      fruits: banana grape mango plum
      garden words: ant bee flower worm
      action words: hop jump run swim
      weather words: fog hail sun wind
      home words: cave house nest tent
      vehicles: bus car tractor van
      beach words: bucket sand towel umbrella`), lines(`
      animals: bear bird snail swan
      foods: beans bread pasta plum
      colours: black brown pink purple
      sea animals: clam crab seal shark
      clothes: cap coat shirt socks
      garden animals: beetle bird slug spider
      action words: climb crawl skip swim
      toys: ball blocks teddy train
      classroom words: chair clock paint pencil
      body words: hand head thumb toe
      farm words: goat grass hay horse
      camping words: fire fog tent torch
      party words: cake cup game gift
      fruits: banana berry peach plum
      kitchen words: pan pot spoon stove
      weather words: hail hot storm sunny
      beach words: sand shell wave wind`), lines(`
      foods: cake cheese corn cream cucumber
      animals: seal shark snail spider swan
      animals: panda penguin pig platypus possum
      animals: bat bee bilby brolga butterfly
      animals: galah gecko goat grasshopper gull
      animals: magpie meerkat millipede moth mule
      foods: pasta peas pizza plum potato
      foods: bacon beans biscuit bread butter
      clothes: sandals shirt skirt slippers socks
      action words: sing skip slide stop swim
      action words: carry chase climb cook cry
      beach words: sand seaweed shell surf swim
      classroom words: page pencil picture poster project
      toys: tambourine teddy top train tugboat
      words: family feather fish flower frog
      words: happy help hide home hungry
      words: water week window work wrong
      words: day desk dinner door dream`)],
  };
})();

if (typeof module !== 'undefined') module.exports = LANGUAGE_DATA_3;
