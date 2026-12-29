// Words at level 4, and the levels that a point about spelling or word parts did not have, for language.js and language-3.js. See language-more-6.js. exam.html does not load this file.
if (typeof module !== 'undefined') { Object.assign(globalThis, { LANGUAGE: require('./language.js'), LANGUAGE_3: require('./language-3.js'), LANGUAGE_DATA: require('./language-data.js'), LANGUAGE_DATA_2: require('./language-data-2.js'), LANGUAGE_DATA_3: require('./language-data-3.js'), LANGUAGE_DATA_4: require('./language-data-4.js'), LANGUAGE_DATA_5: require('./language-data-5.js'), LANGUAGE_GLOSS: require('./language-gloss.js') }); require('./language-words.js'); require('./language-more-6.js'); }
if (typeof lines === 'undefined') globalThis.lines = text => text.trim().split('\n').map(l => l.trim()); // in Node every file has its own names
(() => {
  const D = LANGUAGE_DATA, D2 = LANGUAGE_DATA_2, D3 = LANGUAGE_DATA_3, of = D.of;
  const add = (list, level, text) => (list[level - 1] ??= []).push(...lines(text));

  // ---------- The same, the opposite ----------
  add(D3.same, 4, `
    The guard was *reluctant to open the gate, and he did it very slowly. :: unwilling | keen/o | unable/t | paid/t
    The old bridge looked *hazardous, so only the goat walked across. :: unsafe | secure/o | beautiful/t | narrow/t
    My uncle is so *stubborn that he argued with a road sign. :: pig-headed | easy-going/o | short-sighted/t | forgetful/t
    The queen gave a *lengthy speech, and two guests fell asleep. :: long | short/o | cheerful/t | secret/t
    The detective had to *conceal the camera inside a loaf of bread. :: hide | show/o | mend/t | carry/t
    After the party the kitchen was in total *chaos. :: disorder | order/o | darkness/t | silence/t
    The hikers were *famished, so they even ate the burnt rice. :: starving | full/o | freezing/t | lost/t
    Nobody could *persuade the donkey to get into the lift. :: talk into it | talk out of it/o | carry/t | train/t
    There was an *abundance of plums, so everybody took two bags. :: plenty | shortage/o | price/t | smell/t
    The two knights were *rivals, and each wanted to win the horse. :: opponents | partners/o | cousins/t | giants/t
    Sailors know that this is a *treacherous part of the sea, full of hidden rocks. :: very risky | very safe/o | very famous/t | very salty/t
    It was a *peculiar egg: it was square, and it hummed. :: odd | normal/o | fresh/t | heavy/t
    The scientist *scrutinised every tooth of the shark. :: looked closely at | ignored/o | cleaned/t | pulled out/t
    We were *elated when our boat came first of all. :: overjoyed | miserable/o | seasick/t | thirsty/t
    The storm *demolished the old pier in one night. :: destroyed | rebuilt/o | flooded/t | crossed/t
    The clown was too *modest to say that the best trick was his own idea. :: humble | boastful/o | tired/t | young/t
    The magician’s tricks *baffled all the grown-ups. :: confused | enlightened/o | bored/t | hurt/t
    There was a *vast desert between us and the nearest ice cream. :: immense | tiny/o | sandy/t | windy/t
    My sister was *drenched after she fell into the fountain. :: soaked | bone-dry/o | bruised/t | late/t
    The thief moved with great *stealth, and even the dog did not wake. :: secrecy | openness/o | speed/t | strength/t
    It is *futile to ask a cat to share its bed. :: pointless | useful/o | polite/t | legal/t
    The *jovial baker told jokes all morning. :: cheerful | grumpy/o | sleepy/t | wealthy/t
    She answered with a *brisk nod and ran on. :: quick | slow/o | friendly/t | hidden/t
    The old ship had been *abandoned years ago, and only gulls lived there. :: deserted | looked after/o | painted/t | sold/t
    The *radiant bride lit up the whole street. :: glowing | gloomy/o | barefoot/t | tall/t
    The goat is a *menace: it eats every hat in town. :: danger | help/o | pet/t | farmer/t
    We made a *hasty dinner of toast, because the film was about to start. :: rushed | unhurried/o | spicy/t | cheap/t
    The team *triumphed in the last minute of the match. :: won | lost/o | rested/t | argued/t
    There was only a *faint light at the end of the tunnel. :: dim | glaring/o | green/t | round/t
    “That is *outrageous!” shouted the king when he saw the price of the pie. :: shocking | acceptable/o | delicious/t | foreign/t`);
  add(D3.opposite, 4, `
    The judge was *lenient, and he let the goat go home. :: strict | mild/s | clever/t | elderly/t
    The team had to *retreat when the snowballs flew. :: advance | pull back/s | duck/t | shout/t
    The water in the well was *scarce that summer. :: plentiful | in short supply/s | dirty/t | salty/t
    The new rule is *compulsory for all pirates. :: optional | required/s | written/t | silly/t
    The hero of the story was *bashful about his medal. :: bold | shy/s | thankful/t | curious/t
    The bridge was only *rigid in cold weather. :: bendy | stiff/s | slippery/t | crowded/t
    She gave a *vague answer about the missing cake. :: precise | unclear/s | rude/t | funny/t
    The jury found him *innocent. :: guilty | not to blame/s | asleep/t | wealthy/t
    The number of frogs will *expand after the rain. :: shrink | grow/s | jump/t | change colour/t
    The boat was *stationary when the wave hit it. :: moving | standing still/s | empty/t | overloaded/t
    The *savage dog guarded the shed. :: tame | fierce/s | spotted/t | clever/t
    This river is *polluted after the flood. :: clean | filthy/s | frozen/t | dangerous/t
    The inventor’s first plane was a complete *failure. :: success | flop/s | secret/t | copy/t
    The path through the swamp is *visible at noon. :: hidden | easy to see/s | muddy/t | shady/t
    My grandfather is *seldom late. :: often | rarely/s | early/t | today/t
    The two answers were *identical. :: different | exactly the same/s | wrong/t | short/t
    The library was *deserted on Sunday. :: crowded | empty/s | closed/t | dusty/t
    We were glad about the *mild winter. :: harsh | gentle/s | short/t | rainy/t
    The magic carpet began to *descend over the market. :: climb | come down/s | shake/t | burn/t
    The witness was *reluctant to speak. :: eager | unwilling/s | unable/t | loud/t
    The ending of the film was *predictable. :: surprising | easy to guess/s | sad/t | noisy/t
    The knight made a *hasty plan. :: careful | rushed/s | secret/t | written/t
    The old lift is *reliable. :: untrustworthy | dependable/s | narrow/t | noisy/t
    There was a *permanent stain on the ceiling. :: temporary | lasting/s | tiny/t | purple/t
    The baker *demolished his gingerbread castle. :: built | knocked down/s | ate/t | painted/t
    My cousin was *ignorant of the danger. :: aware | knowing nothing/s | afraid/t | proud/t
    The donkey was *obstinate all morning. :: obedient | stubborn/s | noisy/t | lonely/t
    The explorers had *ample food for the trip. :: too little | plenty of/s | dried/t | tasty/t
    The coach will *criticise our new song. :: praise | find fault with/s | copy/t | sing/t
    The two countries had been at *war for years. :: peace | battle/s | sea/t | work/t`);

  // ---------- Beginnings and endings ----------
  // un- and -er at level 2, 3 and 4
  add(D3.parts, 2, `
    The parcel arrived *undamaged. :: not damaged | badly damaged/b | damaged again/re- | a person who damages/-er :: un-
    This key is *unusual, because it is made of glass. :: not usual | very usual/b | usual again/re- | used before/pre- :: un-
    A person who climbs rocks is a rock ___. :: climber | climb/b | climbing/b :: -er :: a person who climbs
    It is *unsafe to swim near the rocks. :: not safe | very safe/b | safe again/re- | saved before/pre- :: un-
    The beach was ___. We were the only people there. :: uncrowded | crowded/b | overcrowded=“Overcrowded” means that there are too many people. :: un- :: not crowded
    Our *trainer showed us how to throw. :: a person who trains others | a person with no training/-less | to train again/re- | trained badly/mis- :: -er
    The dog looked *uncertain about the lift. :: not certain | very certain/b | certain again/re- | certain before/pre- :: un-
    Every ___ got a ticket to stick on the car. :: parker | parked/b | parking/b :: -er :: a person who parks
    That was an *unlucky throw. :: not lucky | very lucky/b | lucky again/re- | full of luck/-ful :: un-
    The *owner of the lost sock may pick it up. :: a person who owns it | a person with no socks/-less | to own it again/re- | owned before/pre- :: -er
    The bed was still *unmade at noon. :: not made | made well/b | made again/re- | made badly/mis- :: un-
    The library has a new ___, because the old one broke. :: printer | printed/b | printing/b :: -er :: a thing that prints
    The ending was *unexpected. :: not expected | expected by all/b | expected again/re- | expected before/pre- :: un-
    We need a ___ for these cans. :: opener | opened/b | reopen/re- :: -er :: a thing that opens`);
  add(D3.parts, 3, `
    Nobody opened the letter, so it lay *unread on the table for a week. :: not read | read by everybody/b | read again/re- | read wrongly/mis- :: un-
    The famous *explorer got lost in his own street. :: a person who explores | without exploring/-less | to explore again/re- | explored badly/mis- :: -er
    The answer on the back of the card was still *unclear to us. :: not clear | very clear/b | clear again/re- | cleared before/pre- :: un-
    The town has one *baker, and he hates bread. :: a person who bakes | without baking/-less | to bake again/re- | baked badly/mis- :: -er
    Because of the *uneven floor, the marbles rolled into a corner. :: not even | very even/b | even again/re- | evenly/-ly :: un-
    It was *unwise to wake the lion. :: not wise | very wise/b | wise again/re- | wisely/-ly :: un-
    The report was sent back, because it was ___. :: unfinished | finished/b | refinished/re- :: un- :: not finished
    The museum had to hire a new *cleaner after the mud festival. :: a person who cleans | without cleaning/-less | to clean again/re- | cleaned badly/mis- :: -er
    They kept the plan *unspoken, but everybody knew it. :: not said aloud | said by everybody/b | said again/re- | said wrongly/mis- :: un-
    The kettle has a *timer that plays a trumpet. :: a thing that times | without time/-less | to time again/re- | timed badly/mis- :: -er
    An ___ letter fell out of the old book. No postman had ever seen it. :: unposted | posted/b | reposted/re- :: un- :: not posted
    The *unwelcome guest was a skunk. :: not welcome | very welcome/b | welcome again/re- | welcomed before/pre- :: un-`);
  add(D3.parts, 4, `
    The statue had been *rearranged by the twins, and now it wore a bucket. :: put in another order again | put in the wrong place/mis- | put there early/pre- | not put in order at all/un- :: re-
    A *misunderstanding about the time left forty guests in the rain. :: a wrong idea of what was meant | the right idea of what was meant/b | an idea that comes again/re- | an idea that comes too early/pre- :: mis-
    The *effortless jump took the goat over the fence. :: as if it was no work | with a lot of work/-ful | with the work done again/re- | with the work done before/pre- :: -less
    The clown was *disqualified for riding a pig. :: not allowed to go on | allowed to go on/b | allowed to go on again/re- | allowed to start early/pre- :: dis-
    The *uninhabited island had one lonely tree. :: with nobody living there | with many people living there/b | lived on again/re- | lived on before/pre- :: un-
    The *shopkeeper sold the giant two left shoes. :: a person who looks after a shop | a street without shops/-less | to look after it again/re- | looked after badly/mis- :: -er
    The locks were *unbreakable, so the thief went home. :: not able to be broken | easily broken/b | broken again/re- | broken before/pre- :: un-
    An *unforgettable smell came from the cupboard. :: that you will always remember | that you soon forget/b | that you forget again/re- | full of forgetting/-ful :: un-
    The *unidentified object on the beach turned out to be a hat. :: nobody knew what it was | everybody knew what it was/b | named again/re- | given the wrong name/mis- :: un-
    A *troublemaker had tied all our shoelaces together. :: a person who makes trouble | a day without trouble/-less | to make trouble again/re- | full of trouble/-ful :: -er
    It was *unreasonable to ask a snail to hurry. :: not sensible | very sensible/b | sensible again/re- | sensibly/-ly :: un-
    The room was so *uninviting that even the mice moved out. :: not nice to go into | very nice to go into/b | asked in again/re- | asked in before/pre- :: un-
    Every ___ at the festival had to juggle and sing. :: performer | performance=A “performance” is the show. We need the person. | performed/b :: -er :: a person who performs
    The ghost spoke in an *unfamiliar language. :: not known to us | well known to us/b | known again/re- | known before/pre- :: un-
    The old ___ had made every chair in the house. :: woodworker | woodwork/b | wooden=“Wooden” means made of wood. We need the person. :: -er :: a person who works with wood
    Our plan was *unsuccessful, and the cow stayed on the roof. :: it did not work | it worked very well/b | it worked again/re- | it worked before/pre- :: un-
    The answer was *unmistakable: the footprints were a duck’s. :: impossible to get wrong | easy to get wrong/b | wrong again/re- | wrong before/pre- :: un-
    The *peacemaker sat between the two cousins. :: a person who ends a fight | a life without peace/-less | to make peace again/re- | full of peace/-ful :: -er
    The new law was *unpopular with the pirates. :: not liked by many | liked by many/b | liked again/re- | liked before/pre- :: un-
    After ten ___ minutes the lift moved again. :: uncomfortable | comfortable/b | comforter=A “comforter” is a person who comforts you. :: un- :: not comfortable
    We *misjudged the distance and landed in the pond. :: judged wrongly | judged again/re- | judged early/pre- | did not judge at all/un- :: mis-
    The map was so old that it was *worthless to sailors. :: without any use or price | full of value/-ful | worth more again/re- | paid ahead/pre- :: -less
    The two parts of the ship were *disconnected in the storm. :: no longer joined | joined tightly/b | joined again/re- | joined early/pre- :: dis-
    The teacher *reassured us that the snake was made of rubber. :: made us feel sure and calm again | made us more afraid/dis- | told us ahead of time/pre- | told us the wrong thing/mis- :: re-
    The *thoughtless giant sat down on the picnic. :: not thinking of others | thinking of others/-ful | thinking again/re- | thinking ahead/pre- :: -less
    Your ticket is *prearranged, so just give your name. :: set up ahead of time | set up again/re- | set up wrongly/mis- | not set up/un- :: pre-
    He looked *disrespectfully at the statue’s nose. :: in a rude way | in a polite way/b | in a rude way again/re- | politely, ahead of time/pre- :: dis-
    We must *reconsider the plan to bath the cat. :: think about it again | think about it badly/mis- | think about it ahead of time/pre- | not think about it/un- :: re-
    The *powerless king could only watch the ducks eat his cake. :: with no power | with great power/-ful | in power again/re- | in power before/pre- :: -less
    She was *mistrustful of the smiling crocodile. :: not ready to trust it | very ready to trust it/b | trusting it again/re- | trusting it before/pre- :: mis-
    The old film was *discoloured and full of scratches. :: with its colour gone | full of colour/b | coloured again/re- | coloured before/pre- :: dis-
    The *preschooler hid the principal’s keys. :: a child not yet old enough for school | a child who goes to school again/re- | a child who hates school/dis- | a child who is taught badly/mis- :: pre-
    The path was *seemingly endless. :: it looked that way | it did not look that way/un- | it looked that way again/re- | it looked that way before/pre- :: -ly
    The band *reappeared for one last song. :: came back | went away/dis- | came too early/pre- | came by mistake/mis- :: re-
    The *fearless mouse walked up to the owl. :: not afraid of anything | full of fear/-ful | afraid again/re- | afraid before/pre- :: -less
    The jam jars were *mislabelled, and Dad put chilli on his toast. :: given the wrong names | given new names again/re- | given names early/pre- | left without names/un- :: mis-`);

  // ---------- Two words in one ----------
  // What fits, as two words, and two others with what they mean
  add(D3.compound, 4, `
    The fog was so thick that the pilot had to wait on the ___ for three hours. :: run+way | runaway=A “runaway” is somebody who has run away. | hallway=A “hallway” is a long, narrow part of a house.
    The poster must be ready by noon on Friday, and not one minute later. Friday noon is the ___. :: dead+line | headline=A “headline” stands at the top of a newspaper story. | outline=An “outline” is the line round a shape.
    The last chapter stopped just as the rope was about to snap. What a ___! :: cliff+hanger | coathanger=A “coathanger” holds your clothes. | clifftop=A “clifftop” is the high edge of a cliff.
    From this ___ you can see the whole harbour and both islands. :: view+point | viewfinder=A “viewfinder” is a part of a camera. | pinpoint=“Pinpoint” means find the exact place.
    She has never told a lie or lost a key. She is ___. :: trust+worthy | seaworthy=“Seaworthy” is about a boat that is safe at sea. | newsworthy=“Newsworthy” is about a story that belongs in the news.
    Both teams played well, so nobody could guess the ___ of the match. :: out+come | income=Your “income” is the money that you earn. | outcast=An “outcast” is a person whom nobody wants.
    The ___ through the park saves us ten minutes. :: short+cut | haircut=You get a “haircut” when your hair is too long. | shortbread=“Shortbread” is a biscuit.
    Everybody finds the way by looking for the giant pineapple. It is a famous ___. :: land+mark | birthmark=A “birthmark” is a mark on your skin. | landslide=A “landslide” is earth that slides down a hill.
    A huge wave hit the ship, and the cook’s pots were washed ___. :: over+board | cardboard=“Cardboard” is what boxes are made of. | overcoat=An “overcoat” is a warm, long coat.
    The police spoke to an ___, who had seen the robbery from her window. :: eye+witness | eyelash=An “eyelash” is a hair on the edge of your eye. | eyesight=“Eyesight” is how well you see.
    Losing the map was a ___, but the hikers did not give up. :: set+back | outback=The “outback” is the dry land far from the cities. | paperback=A “paperback” is a book with a soft cover.
    After ten years of work the scientist had a ___: the new medicine worked. :: break+through | breakfast=“Breakfast” is the first meal of the day. | breakdown=A “breakdown” is when a car or a machine stops working.
    No machine was used for these toys. Every one of them is ___. :: hand+made | handshake=A “handshake” is how two people say hello. | readymade=“Readymade” things are finished before you buy them.
    People in every country sang along. The song was a ___ hit. :: world+wide | nationwide=“Nationwide” means in the whole of one country. | underworld=The “underworld” is a place under the earth in old stories.
    Not one drop of the sea got into our boat. It was ___. :: water+tight | waterlogged=“Waterlogged” means full of water. | skintight=“Skintight” clothes sit very close to the body.
    He looked out of the window and did not hear the teacher. He was lost in a ___. :: day+dream | daylight=“Daylight” is the light of the sun. | nightmare=A “nightmare” is a bad dream while you are asleep.
    Nobody moved while the old man told his story. The children were ___. :: spell+bound | outbound=An “outbound” train is on its way out of the city. | homebound=“Homebound” means on the way home.
    The flood was ___: it covered nine towns and all of the farms. :: wide+spread | bedspread=A “bedspread” is a cover for a bed. | widescreen=A “widescreen” television is much wider than it is high.
    Nothing can go wrong with this tin opener, whoever uses it. It is ___. :: fool+proof | fireproof=“Fireproof” things do not burn. | soundproof=A “soundproof” room lets no noise in or out.
    Only when it was all over did we see what we should have done. That is called ___. :: hind+sight | eyesight=“Eyesight” is how well you see. | foresight=“Foresight” means thinking of it before it happens.
    An old castle always needs new paint and new pipes. The ___ costs a lot. :: up+keep | uphill=“Uphill” means up a slope. | housekeeper=A “housekeeper” is a person who looks after a house.
    They live on the ___ of the town, where the last houses meet the farms. :: out+skirts | outfits=“Outfits” are sets of clothes. | miniskirts=“Miniskirts” are very short skirts.
    The traffic came to a ___. For an hour not one wheel turned. :: stand+still | handstand=You do a “handstand” with your feet in the air. | grandstand=A “grandstand” is where people sit to watch a match.
    The sign says “No dogs”, but it does not say “No wolves”. The man with the wolf had found a ___. :: loop+hole | keyhole=A “keyhole” is where the key goes in. | pothole=A “pothole” is a hole in the road.
    The climber felt for a ___ in the rock with her left boot. :: foot+hold | household=A “household” is all the people who live in one house. | footnote=A “footnote” is a small note at the bottom of a page.
    She found a hundred dollars in the pocket of an old coat. What a ___! :: wind+fall | windmill=A “windmill” is turned by the wind. | nightfall=“Nightfall” is when it gets dark.
    When his old dog died, Jack was ___ for weeks. :: heart+broken | heartbeat=Your “heartbeat” is the thump of your heart. | outspoken=An “outspoken” person says what they think.
    The oil was found ___, many kilometres from the beach. :: off+shore | offspring=“Offspring” are the young of an animal. | ashore=“Ashore” means on the land.
    Do not ___ the tortoise. It is much faster than you think. :: under+estimate | undertake=“Undertake” means agree to do it. | overestimate=“Overestimate” means think that something is more than it is.
    In the ___ of the photo there is a cow, and far behind it you can see our house. :: fore+ground | playground=A “playground” is a place to play. | background=The “background” is the part that is far behind.
    My cousin was only a ___. He was walking past when the pie flew by. :: by+stander | newcomer=A “newcomer” is a person who has just arrived. | outsider=An “outsider” is a person who does not belong to the group.`);

  // ---------- One word, more meanings ----------
  D3.meanings[3] = [
    ['bar :: a long piece of metal | a block of chocolate or soap | to stop somebody from going in :: a round lump of clay/ball | to ask somebody to come in/invite', 'The monkey bent the *bar of its cage. :: bent … of its cage', 'We shared a *bar of dark chocolate on the train. :: dark chocolate', 'After the pie fight they had to *bar the clowns from the hall. :: the clowns from the hall'],
    ['stern :: the back end of a ship | strict and serious :: the front end of a ship/bow | funny and kind/jolly', 'The captain stood at the *stern and looked back at the harbour. :: looked back at the harbour', 'The *stern judge did not smile once. :: did not smile once'],
    ['pound :: to hit again and again | a unit of money in Britain | a place for lost dogs :: to touch softly/pat | a place for ships/dock', 'We heard somebody *pound on the door with both fists. :: with both fists', 'In London the ticket cost one *pound more than the sandwich. :: the ticket cost', 'We found our runaway puppy at the *pound. :: runaway puppy'],
    ['drill :: a tool that makes holes | to practise the same thing many times :: a tool that cuts wood/saw | to forget what you have learnt/forget', 'The *drill made a neat hole in the wall. :: a neat hole', 'Every Monday we have a fire *drill, and all of us walk out to the oval. :: Every Monday … walk out'],
    ['shed :: a small building for tools | to lose hair, skin or leaves :: a large house for a king/palace | to grow more hair/grow', 'The rake is in the *shed behind the chickens. :: The rake is in', 'Snakes *shed their skin when it gets too small. :: their skin'],
    ['spell :: to say or write the letters of a word | magic words | a short time :: to count to ten/count | a very long time/age', 'How do you *spell the name of that lake? :: the name of that lake', 'The witch forgot the end of the *spell, so the prince kept his frog legs. :: The witch', 'After a cold *spell in May, the sun came back. :: in May'],
    ['bolt :: a flash of lightning | a metal bar that locks a door | to run away suddenly :: a loud noise in a storm/thunder | to come back slowly/return', 'A *bolt lit up the whole sky for a second. :: lit up the whole sky', 'Slide the *bolt across, so that the goat cannot get in. :: Slide … across', 'Horses may *bolt when they hear a loud bang. :: when they hear a loud bang'],
    ['batter :: a mix of flour, eggs and milk | the player who hits the ball | to hit again and again :: the player who throws the ball/bowler | a hard, dry biscuit/cracker', 'Pour the *batter into the hot pan. :: Pour … into the hot pan', 'The *batter missed the ball and hit the umpire’s hat. :: missed the ball', 'Huge waves *batter the pier all winter long. :: Huge waves'],
    ['litter :: rubbish that people drop | all the babies an animal has at one time :: a box for things to sell/crate | all the animals on a farm/herd', 'After the parade the street was full of *litter. :: After the parade', 'Our dog had a *litter of nine, and all of them have one white ear. :: Our dog had … of nine'],
    ['pack :: to put things in a bag | a group of wolves or dogs :: to take things out of a bag/unpack | a group of birds in the sky/flock', 'Please *pack a torch and dry socks for the camp. :: a torch and dry socks', 'The old wolf led the *pack across the ice. :: The old wolf'],
    ['reflect :: to send light back | to think about something carefully :: to drink up water/absorb | to forget all about something/forget', 'The windows *reflect the sun so strongly that we have to look away. :: the sun', 'Take a minute to *reflect on what you have learnt today. :: on what you have learnt'],
    ['mould :: a soft, green growth on old food | a shape that you pour something into :: a hard, dry edge on bread/crust | a big spoon for soup/ladle', 'There was green *mould on the cheese at the back of the fridge. :: green … on the cheese', 'Pour the jelly into the *mould and leave it until it is firm. :: Pour the jelly into'],
    ['store :: a place that sells things | to keep something for later :: a place that lends books/library | to use something up at once/finish', 'The *store at the corner sells kites and eggs. :: sells kites and eggs', 'Squirrels *store nuts for the winter. :: for the winter'],
  ];

  // ---------- Weak and strong words ----------
  add(D3.shades, 4, `
    The soup was not bad and not good. It was ___. :: ordinary | superb/s | disgusting/o | outstanding/s :: not bad and not good
    She did not just like the painting. She stood in front of it for three hours and forgot to eat. She was ___. :: spellbound | interested/w | bored/o | uninterested/o :: forgot to eat
    He had a small smile on his face when he saw the joke. He was ___. :: amused | hysterical/s | miserable/o | heartbroken/o :: a small smile
    The explorer had not drunk anything for two days. She was ___. :: desperately thirsty | a little thirsty/w | refreshed/o | drenched/o :: for two days
    The sound of the jet was so loud that the cups fell off the shelf. It was ___. :: thunderous | audible/w | faint/o | hushed/o :: the cups fell off the shelf
    There was one crumb on the floor, and the maid called the kitchen “a pigsty”. The kitchen was really quite ___. :: tidy | spotless/s | filthy/o | revolting/o :: one crumb
    I would like a new bike, but I can wait until my birthday. I ___ one. :: want | crave/s | loathe/o | detest/o :: I can wait
    The lost sailors had no food, no water and no hope. They were ___. :: desperate | uneasy/w | cheerful/o | content/o :: no hope
    Ruby did not shout about the broken cup, but she was not pleased. She was ___. :: displeased | outraged/s | overjoyed/o | grateful/o :: did not shout
    The new kitten had just a small scratch, so the vet said that the cut was ___. :: minor | severe/s | deadly/s | gigantic/s :: just a small scratch
    You could read a book by the light of that lamp from the other side of the lake. It was ___. :: blinding | bright/w | dim/o | gloomy/o :: from the other side of the lake
    A few drops fell, and nobody opened an umbrella. It was only ___. :: drizzling | pouring/s | bucketing/s | hailing/s :: nobody opened an umbrella
    The whole mountain slid into the valley. It was a ___. :: catastrophe | problem/w | blessing/o | triumph/o :: The whole mountain
    My sock had a tiny hole in it. It was a ___, but no more than that. :: nuisance | disaster/s | tragedy/s | delight/o :: no more than that
    Max had slept for eleven hours, and he jumped out of bed. He was ___. :: energetic | awake/w | weary/o | sluggish/o :: jumped out of bed
    The judge had seen a thousand cakes, but this one made her cry with joy. It was ___. :: exquisite | decent/w | dreadful/o | tasteless/o :: made her cry with joy
    The door was open by the width of a finger. It was ___ open. :: slightly | completely/s | totally/s | widely/s :: the width of a finger
    Nobody in the whole world has another stamp like this one. It is ___. :: unique | uncommon/w | widespread/o | everyday/o :: Nobody in the whole world
    The water was just warm enough for the baby’s bath. It was ___. :: lukewarm | scalding/s | icy/o | boiling/s :: for the baby’s bath
    The thief did not only take the coins. He took the carpets, the doors and the taps. He ___ the house. :: ransacked | entered/w | repaired/o | decorated/o :: the carpets, the doors and the taps
    I was a bit surprised to see a goat on the bus, but I sat down beside it. I was ___. :: puzzled | horrified/s | terrified/s | unconcerned/o :: a bit surprised
    The tower leans so far that it may fall today. The danger is ___. :: extreme | moderate/w | trivial/o | imaginary/o :: it may fall today
    The dog pulled gently at my sleeve. It gave it a ___. :: tug | wrench/s | shove/o | push/o :: gently
    The runner fell over the line and could not even lift her arms. She was ___. :: drained | tired/w | lively/o | rested/o :: could not even lift her arms
    Grandpa’s old car goes, but not very fast. Its speed is ___. :: moderate | supersonic/s | breakneck/s | furious/s :: not very fast
    The crowd did not clap politely. People stood on their seats and threw their hats. The applause was ___. :: wild | polite/w | lukewarm/w | silent/o :: threw their hats
    There were three people in the huge hall. It was ___. :: almost empty | packed/o | jammed/o | overflowing/o :: three people
    The ant had carried a leaf ten times its size, and it was still walking. It was ___. :: mighty | sturdy/w | feeble/o | frail/o :: ten times its size
    She tasted the medicine and pulled a face, but she could drink it. It was ___. :: unpleasant | poisonous/s | delicious/o | scrumptious/o :: she could drink it
    The hill was so steep that we had to climb it with ropes. It was ___. :: sheer | sloping/w | level/o | even/o :: climb it with ropes`);

  // ---------- ABC order ----------
  // They all start with the same two or three letters
  add(D3.abc, 4, `
    words: stable stew sting stone
    words: train tremble trick trouble
    words: clap clever climb cloud
    words: brave bread bridge brother
    words: place plenty plot plum
    words: shadow shelf shiver shovel
    words: chain cheese chimney chocolate
    words: flag fleece flicker flood
    words: crash creek crisp crowd
    words: grape green grin ground
    words: spade speed spider spoon
    words: mask match maths maze
    words: camel candle carrot castle
    words: parade parcel pardon parrot
    words: starch stare start starve
    words: straight stream string strong
    words: thread three throat thunder
    words: contain contest continue control
    words: mango manner manor mantle
    words: carpet carrot carton cartwheel
    words: beach bean bear beaver
    words: horn horror horse hose
    words: window wing winner winter
    words: penalty pencil penguin penny
    words: scale scarf scene scooter
    words: transfer translate transparent transport
    words: interest internet interrupt interview
    words: quarter queen quick quiz
    words: harbour hard harness harvest
    words: forest forget forgive fortune`);
  LANGUAGE_3.KINDS.filter(k => ['same', 'opposite', 'parts', 'compound', 'meanings', 'shades', 'abc'].includes(k.id)).forEach(k => { k.levels = [1, 2, 3, 4]; });

  // ---------- Words that sound the same ----------
  // Level 3 keeps its and it’s, than and then, whose and who’s. These are the ones that Year 4 and 5 mix up
  D2.homo[3].push(...lines(`
    The train was [stationary|stationery|station], so we had time to count the cows. :: It was not moving, so we use “stationary”.
    Grandma buys her paper, pens and envelopes in the [stationery|stationary|station] shop. :: Paper and pens are “stationery”, with an e as in “envelope”.
    The [principal|principle|prince] of our school came to the fair dressed as a carrot. :: The head of a school is the “principal”.
    It is a [principle|principal|prince] of mine never to eat anything that is still moving. :: A rule that you live by is a “principle”.
    You will have to [practise|practice|practical] the trumpet in the shed. :: Here it is an action word, so in Australia we write “practise”, with an s.
    Football [practice|practise|practical] was moved to the gym because of the hail. :: Here it is a naming word, so we write “practice”, with a c.
    We were so [bored|board|bird] during the long speech that we counted the lamps. :: They had nothing to do, so they were “bored”.
    My brother eats his [cereal|serial|several] with orange juice. :: What we eat for breakfast is “cereal”.
    The dog followed the [scent|sent|cent] of sausages right across the town. :: A smell is a “scent”.
    The ship changed its [course|coarse|cause] to miss the iceberg. :: The way that a ship goes is its “course”.
    The blanket was made of [coarse|course|cause] wool, and it scratched my chin. :: Rough wool is “coarse”.
    It is rude to [stare|stair|star] at somebody’s pink eyebrows. :: To look for a long time is to “stare”.
    A small cut will [heal|heel|hill] by itself if you keep it clean. :: To get well again is to “heal”.
    The bus takes a different [route|root|rut] on Sundays. :: The way that a bus goes is its “route”.
    A thick [root|route|rot] of the old fig tree had pushed up through the path. :: The part of a tree under the ground is a “root”.
    The farm lies on a wide, flat [plain|plane|plan] between two rivers. :: Flat land is a “plain”.
    Only the [male|mail|mall] seahorse carries the eggs, so the father has a round tummy. :: A father is “male”.
    At the [border|boarder|boulder] between the two countries, a guard looked at our goat. :: The line between two countries is the “border”.
    She used beetroot juice to [dye|die|day] her white shirt pink. :: To give something a new colour is to “dye” it.
    The bus [fare|fair|far] is two dollars for anybody under sixteen. :: The money that you pay for a ride is the “fare”.
    The old man let out a [groan|grown|green] when he saw how many stairs there were. :: A low, unhappy sound is a “groan”.
    Our [guest|guessed|guess] of honour was a very small horse. :: Somebody whom you invite is a “guest”.
    The queen’s [reign|rain|rein] lasted for sixty-three years. :: The time when a queen rules is her “reign”.
    In the school play I had the [role|roll|rule] of a tree. :: A part in a play is a “role”.
    The stitches came out, and now there is a hole in the [seam|seem|same] of my coat. :: The line where cloth is sewn together is a “seam”.
    The eagle began to [soar|sore|saw] high above the cliffs. :: To fly high is to “soar”.
    The truck had to [tow|toe|two] our car out of the mud. :: To pull a car is to “tow” it.
    We tried in [vain|vein|van] to teach the cat to fetch. The cat went to sleep. :: “In vain” means with no luck at all.
    The water from the old pipe began to [leak|leek|lick] into the cellar. :: To drip out is to “leak”.`));

  // ---------- Spelling ----------
  // Words with a silent letter at level 1 and 2, words with an ending at level 1, and longer ones of both kinds
  const [SILENT, ENDING, SOUND] = ['mt_Jq0MjURrRC', 'mt_FYK8m6eHQm', 'mt_p_jxNLdus4'];
  const spell = (level, topic, text) => { for (const l of lines(text)) { const [line, slip] = l.split(' :: '); D.spfind[level - 1].push(line); of.set(line, topic); if (slip) { const [, group, wrong, why] = slip.match(/^(\w) (\S+) (.+)$/), word = line.match(/\*([\w’]+)/)[1]; (D.tricky ??= {})[word] = [group, wrong, why]; } } };
  spell(1, SILENT, `
    I fell and hurt my *knee. :: F nee “$w” starts with a silent k.
    The *lamb ran to its mum.
    I *know how to swim. :: F kno “$w” ends with ow.
    We *walk to the bus.
    A *whale is very big.
    Tie a *knot in the rope.
    Tell me *when you are cold.
    My dad can *talk to birds.
    Do not *wrap the cat.
    I need a *comb for my hair.
    I like the *white hat.
    Can you *knit a sock?`);
  spell(1, ENDING, `
    I *wished for a frog.
    The duck *looked at me.
    We *asked for a red cup.
    The bell *rested on a box.
    She *kicked the ball to Ben.
    I am *making a big cake.
    The dog is *digging a hole.
    We have two *boxes of eggs.
    Mum *washed the wet dog.
    The *dishes are in the sink.
    He is *hiding in the shed.
    I *planted a red bean.
    The sun is *setting now.
    The *foxes ran up the hill.
    Tom is *riding a pig.
    I *picked a big plum.
    Two *brushes fell in the bath.
    They *fished in the creek.
    The frog is *sitting on my hat.
    We *lifted the lid.`);
  spell(2, SILENT, `
    The cook cut the bread with a sharp *knife.
    Please *knock before you open the door.
    We went the *wrong way and met a cow.
    The kitten licked my *thumb with its rough tongue.
    The back *wheel of my bike is flat.
    Dad blew his *whistle, and the ducks came back.
    You have to *kneel to see the tiny crab.
    My cousin can *climb a tree with one hand.
    Emma had to *whisper in the library.
    There was one *crumb left on the plate.
    The bee sat on the green *stalk of the flower.
    Ruby broke her *wrist when she fell off the swing.
    The brave *knight was afraid of mice.
    You must *wring out the wet towel.`);
  spell(3, SILENT, `
    The old man had a deep *wrinkle between his eyes.
    You must *listen to the whole song before you clap. :: F lisen “$w” has a silent t.
    The *castle on the hill has a hundred windows. :: F casle “$w” has a silent t.
    Nobody could *answer the last question in the quiz. :: F anser “$w” has a silent w.
    The *ghost was afraid of the vacuum cleaner. :: F gost “$w” has a silent h.
    We rowed to the *island before the tide came in. :: F iland “$w” has a silent s.
    Cut the paper with the small *scissors. :: F sissors “$w” has a silent c.
    The pirate dropped his *sword into the custard. :: F sord “$w” has a silent w.
    It took them *half an hour to catch the pig. :: F haff “$w” has a silent l.
    The *plumber found a frog in our pipes. :: F plummer “$w” has a silent b.
    I hit my *knuckle on the door when I turned round.
    The two bears began to *wrestle in the snow. :: F wresle “$w” has a silent t.
    The leaves turn red in *autumn. :: F autum “$w” has a silent n.
    An *honest person would give the ring back. :: F onest “$w” has a silent h.`);
  spell(4, SILENT, `
    We always have fish for dinner on *Wednesday, even when it snows. :: F Wensday “$w” has a silent d: Wed-nes-day.
    The shortest month of the year is *February. :: F Febuary “$w” has an r after the b.
    Keep the *receipt in case the shoes do not fit your brother. :: F receit “$w” has a silent p.
    Each *muscle in my legs hurt after we had climbed the tower. :: F mussle “$w” has a silent c.
    The drummer lost the *rhythm when a wasp landed on his nose. :: F rythm “$w” has an h after the r.
    Please *fasten your belt, because the pilot has only started today. :: F fasen “$w” has a silent t.
    The *government wants to build a bridge to the island. :: F goverment “$w” has an n after the r: govern + ment.
    Our teacher asked us to find a word that would *rhyme with “purple”. :: F ryme “$w” has an h after the r.
    The baker put a *biscuit in the shape of a boot in the window. :: F biskit “$w” ends with the letters cuit.
    The museum guard could not *guess how the elephant had got in. :: F gess “$w” has a silent u.
    We care about the *environment, so we cleaned up the creek. :: F enviroment “$w” has an n before the m.
    The names were carved into the stone *column in front of the hall. :: F colum “$w” has a silent n.`);
  spell(3, ENDING, `
    The twins *carried the sleeping dog up the stairs.
    We bought six *loaves of bread and one onion.
    The cook peeled forty *potatoes before breakfast.
    Emma *copied the map onto the back of her hand.
    The *cities along the coast were full of lights.
    The robot was *hopeless at folding towels. :: E hopeles “$w” ends with less, and that has a double s.
    My uncle *grabbed the rope just in time.
    The farmer’s *daisies grew right up to the roof.
    We *planned the party without telling Grandpa.
    A pack of *wolves crossed the frozen lake.
    She *slipped on the wet stones and laughed.
    The old engine was *powerful enough to pull a house.
    Two brave *heroes climbed down into the well.
    The *puppies chewed every shoe in the hall.`);
  spell(4, ENDING, `
    My aunt *travelled across the desert on a very bad-tempered camel. :: E traveled In Australia we double the l before we add ed: “$w”.
    At the *beginning of the film, nobody knew who the thief was. :: E begining Double the n before you add ing: “$w”.
    The two chefs were still *arguing about the salt when the soup boiled over. :: E argueing Drop the e before you add ing: “$w”.
    I am *truly sorry that my parrot said that to your grandmother. :: E truely Drop the e of “true” before you add ly: “$w”.
    The cat *lazily opened one eye and closed it again. :: E lazyly Change the y to i before you add ly: “$w”.
    That was the *happiest day of the old donkey’s life. :: E happyest Change the y to i before you add est: “$w”.
    The orchestra played *beautifully until the bat flew in. :: E beautifuly “Beautiful” ends with l, and we add ly: “$w” has a double l.
    The kitchen was *noisier than the zoo at feeding time. :: E noisyer Change the y to i before you add er: “$w”.
    The crowd *angrily asked for its money back. :: E angryly Change the y to i before you add ly: “$w”.
    We *finally reached the hut when the moon was high. :: E finaly “Final” ends with l, and we add ly: “$w” has a double l.
    My brother is good at *swimming, but not at stopping. :: E swiming The vowel is short, so double the m before you add ing: “$w”.
    There was no *argument about who had eaten the cake: it was the dog. :: E arguement Drop the e of “argue” before you add ment: “$w”.
    The *loneliness of the lighthouse keeper ended when he found the kitten. :: E lonelyness Change the y to i before you add ness: “$w”.
    The princess *replied that she would rather marry the frog. :: E replyed Change the y to i before you add ed: “$w”.`);
  spell(4, SOUND, `
    It is not *necessary to iron your socks before a football match. :: A neccessary “$w” has one c and a double s.
    I did not want to *embarrass my brother, so I hid his singing trophy. :: A embarass “$w” has a double r and a double s.
    There was a *separate table for the giants, with very large spoons. :: D seperate “$w” has an a in the middle: sep-a-rate.
    I will *definitely come to your party if there is no jelly fight. :: D definately “$w” has the word “finite” in it.
    The *calendar in the kitchen still shows the month of our holiday. :: D calender “$w” ends with ar.
    The police wrote down the *address of the haunted house. :: A adress “$w” has a double d and a double s.
    The *restaurant on the pier serves nothing but pancakes. :: C resterant “$w” has the letters au in the middle.
    She had a *strange dream about a librarian and a whale. :: C strainge In “$w”, the long a sound is just an a.
    The *temperature dropped so fast that the pond froze with a frog in it. :: D temprature “$w” has the letters per in the middle.
    The team used a secret *language that nobody else could understand. :: B langwidge In “$w”, the gw sound is written gu, and the end is written age.
    The clown was a *nuisance, but nobody could stop laughing. :: C newsance “$w” has the letters ui in the middle.
    A *mysterious light moved slowly along the bottom of the lake. :: C misterious “$w” has a y after the m, like “mystery”.`);
  spell(4, SOUND, `
    The committee could not *recommend the hotel, because the beds were made of bread. :: A reccommend “$w” has one c and a double m.
    The doctor looked at my *stomach and asked how many plums I had eaten. :: B stomack In “$w”, the k sound at the end is written ch.
    The *machine folds towels, peels eggs and sings when it rains. :: B mashine In “$w”, the sh sound is written ch.
    We need fresh *vegetable soup and dry socks after this walk. :: D vegetibel “$w” ends with the letters able.
    The *mountain was so high that its top was always in the clouds. :: D mounten “$w” ends with the letters tain.
    Our *journey through the swamp took two days longer than we had planned. :: C jurney In “$w”, the er sound is written our.
    My cousin wants to be a *scientist who studies the sleep of snails. :: C sientist “$w” starts with sc, like “science”.
    There was not *enough space in the tent for six people and a pony. :: C enuff In “$w”, the f sound is written gh.
    The *audience threw flowers, hats and one small sandwich. :: C ordience “$w” starts with the letters au.
    It is *possible to cross the river on foot when the tide is out. :: D possable “$w” ends with ible.
    The new *neighbours have nine cats and one very tired dog. :: C naybours In “$w”, the long a sound is written eigh.
    The captain gave a short *speech and then fell off the stage. :: C speach In “$w”, the long e sound is written ee.
    The *engineer built a bridge that opens when a duck wants to pass. :: C enginear “$w” ends with the letters eer.
    The storm did *terrible damage to the pier and to my sandcastle. :: D terrable “$w” ends with ible.
    Her *favourite trick is to vanish just before the dishes are washed. :: D favorite In Australia we write “$w” with our.
    The lost *orchestra was found in a lift, still playing. :: B orkestra In “$w”, the k sound is written ch.
    An *invisible hand seemed to close the heavy door behind us. :: D invisable “$w” ends with ible.
    The guide spoke five *languages, but not one of them to the camel. :: B langwages In “$w”, the gw sound is written gu.
    It was a *genuine gold coin, and the magpie knew it. :: C genuin “$w” has an e at the end that we do not hear.
    The baby gave the *photographer her best smile and then her dinner. :: B fotographer In “$w”, both f sounds are written ph.
    We waited for a *magical sign, but only a pigeon came. :: B majical In “$w”, the j sound is written g, like “magic”.
    His *handkerchief was as large as a sail. :: C hankerchief “$w” has a d in it: hand + kerchief.
    The *concert was cancelled because the piano had been stolen. :: B consert In “$w”, the s sound is written c.
    Their *opinion about the soup was not hard to guess. :: D opinian “$w” ends with the letters ion.
    The *guitar had only two strings left, but she played on. :: C gitar “$w” has a u after the g.
    The ship ran into *difficult weather on the third day. :: A dificult “$w” has a double f.
    The zoo will *celebrate the birthday of its oldest tortoise. :: B selebrate In “$w”, the first s sound is written c.
    It is a *tradition in our street to race the bins. :: D tradission “$w” ends with the letters tion.
    The *treasure was nothing but a box of very old cheese. :: C tresure In “$w”, the short e sound is written ea.
    The *pressure in the balloon was far too high. :: A presure “$w” has a double s.`);

  // ---------- The same word at two levels ----------
  // A child who goes up a level must not find a word there that the last level has practised. It stays at the easier level.
  // Not here: small words of which there are only a few (is, them, because, a, isn’t).
  const word = l => l.match(/\*([\w’-]+)/)?.[1].toLowerCase(), choice = l => l.match(/\[([^|\]]+)/)?.[1].toLowerCase(), first = l => l.split(' :: ')[1].split(' | ')[0].replace('+', ''), FEW = /^(is|are|am|was|were|has|have|had)$/;
  const whole = l => l.includes('___') && l.includes('+') ? first(l) : l.includes('___') ? l.match(/(\w+)___/)[1].toLowerCase() + first(l) : word(l.replace('+', ''));
  const inParts = l => l.includes('___') ? first(l) : word(l);
  for (const [levels, of] of [[D.spfind, word], [D.class, word], [D.verb, choice], [D2.homo, choice], [D2.comp, choice], [D2.plural, choice], [D3.same, word], [D3.opposite, word], [D3.parts, inParts], [D3.compound, whole], [D3.shades, first], [LANGUAGE_DATA_4.tense, choice], [LANGUAGE_DATA_4.owner, choice], [LANGUAGE_DATA_5.both, l => l.split(' | ')[0]], [LANGUAGE_DATA_5.exact, choice]]) {
    const met = new Map();
    levels.forEach((list, i) => {
      const kept = list.filter(l => { const w = of(l), at = met.get(w) ?? i; if (!FEW.test(w)) met.set(w, at); return at === i; });
      list.splice(0, list.length, ...kept); // the same array: other files hold on to it
    });
  }
})();
