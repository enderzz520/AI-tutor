// About words, for language-3.js and language-type.js. exam.html does not load this file, see language-more.js.
// NEAR: for “context”, wrong choices that fit the first sentence, so that only the clue rules them out. word :: choice=what to say to a child who chose it | the other one
// AGAIN: a second sentence for a word that was met on another day. *word, and after :: the clue. The choices are the same as the first time.
// ANSWERS: what a child may type for “same” and “opposite” without seeing any choices, beside the right choice. word>answers. Only what fits every sentence that asks for the word.
if (typeof module !== 'undefined') Object.assign(globalThis, { LANGUAGE: require('./language.js'), LANGUAGE_DATA_3: require('./language-data-3.js') });
if (typeof lines === 'undefined') globalThis.lines = text => text.trim().split('\n').map(l => l.trim()); // in Node every file has its own names
const LANGUAGE_AGAIN = (() => {
  const NEAR = lines(`
    hound :: rooster=A “rooster” is loud too. But it does not chase a tail or dig up bones. | cow=A “cow” has a tail too. But it does not bark or dig up bones.
    infant :: toddler who runs about=A “toddler who runs about” can walk. This one cannot walk yet. | sick grown-up=A “sick grown-up” may stay in bed, but does not drink from a baby’s bottle.
    trudged :: skipped=“Skipped” is a happy way to go. Their legs were tired and their boots were heavy. | climbed fast=“Climbed fast” does not go with tired legs and heavy boots.
    bellowed :: waved with both arms=“Waved with both arms” is something to see. But we heard him. | sang softly=“Sang softly” is too quiet. We heard him from the next valley.
    sprinted :: strolled=“Strolled” means walked slowly. He got there in ten seconds. | rode a bike=“Rode a bike” is fast too, but nothing here is about a bike.
    giggled :: wanted to hide=“Wanted to hide” is about fear. This one clapped and wanted more. | got tired=“Got tired” does not go with clapping and wanting more.
    vanished :: ran in circles=“Ran in circles” means that we could still see it. This goat was gone. | fell asleep=“Fell asleep” means started to sleep. You could still see the goat then. This one was gone.
    swarm :: a big nest=A “big nest” is where bees live. It does not fly. Here thousands of bees flew out. | a loud noise=Bees make “a loud noise”, but a noise cannot fly out. Thousands of bees did.
    cloak :: a gold belt=A “gold belt” goes round the middle. This hung from his neck to his boots. | a long beard=A “long beard” can hang down too, but he wore this one, down to his boots.
    tiptoed :: hurried noisily=“Hurried noisily” makes a sound. Her feet made none. | crawled=“Crawled” means on hands and knees. The clue is about her feet, which made no sound.
    fastened :: painted=“Painted” means put colour on it. Paint does not keep goats in. | leaned on=“Leaned on” means rested against it. That does not keep goats in. A rope tied round it does.
    mumbled :: shouted=“Shouted” would be easy to hear. The teacher had to ask her to say it clearly. | forgot=“Forgot” means that it was gone from her head. She said it, but not clearly.
    mammoth :: tasty=“Tasty” is about how it eats. The clue is that it fed the whole town. | square=“Square” is about its shape. The clue is how many people it fed.
    thrashed :: swam in a line=“Swam in a line” is calm. This fish twisted and flapped. | hid=“Hid” means that you could not see it. This fish twisted and flapped.
    paused :: turned back=“Turned back” means went the way they came. But they walked on. | started to run=“Started to run” does not go with a short rest.
    itchy :: kept me warm=A jumper does keep you warm. But the clue is that I had to scratch. | was too big=“Was too big” is about the size. The clue is that I had to scratch.
    soggy :: burnt=“Burnt” bread was too long in the oven. This bread was in a puddle. | frozen=“Frozen” bread is hard and cold. This bread was in a puddle.
    yelled :: pointed=“Pointed” is something to see. His friend heard every word. | waved=“Waved” makes no sound. His friend heard every word.
    scuttled :: hid in its shell=“Hid in its shell” means that it stayed there. This crab went away, with fast legs. | dug a hole=“Dug a hole” is something that crabs do. But this one went away, with fast legs.
    hilarious :: very clever=“Very clever” is about thinking. We laughed until our tummies hurt. | very loud=“Very loud” is about the noise. We laughed until our tummies hurt.
    spectators :: people who sell tickets=The “people who sell tickets” stay at the gate. The clue is “watched the whole match”. | people who make the rules=The “people who make the rules” do not clap and cheer. The clue is “watched the whole match”.
    hazy :: icy and white=“Icy and white” is about frost. Here the mist makes the trees hard to see. | dark as night=“Dark as night” is about no light. Here the mist makes the trees hard to see.
    slumbered :: rolled about=“Rolled about” means that it was awake. This one did not wake up until dinner. | sat up=“Sat up” means that it was awake. This one did not wake up until dinner.
    snipped :: measured=“Measured” tells how long it is. Scissors are not for that, and now there are two bits. | pulled=“Pulled” is done with the hands. She used scissors.
    fetched :: chewed=“Chewed” means bit it again and again. This dog brought the ball back. | hid=“Hid” means that nobody could find it. This dog brought the ball back.
    vessel :: whale=A “whale” swims, but it has no captain. | island=An “island” stays in its place. This one sailed.
    soothed :: woke up=A baby that somebody “woke up” would cry even more. This one was quiet and smiling. | tickled=“Tickled” makes a baby laugh out loud. This one was quiet.
    shed :: washed=“Washed” means made it clean. But the old skin was lying on the grass, so it had come off. | hurt=“Hurt” means that it felt pain. But the old skin was lying on the grass, so it had come off.
    summit :: a cave halfway up=From “a cave halfway up” you see down just one side. We could see down both. | the steep path=The “steep path” leads up. But only from the top can you see down both sides.
    novice :: teaching other people=For “teaching other people” you must be good at it. This is her very first lesson. | afraid of water=Some new surfers are “afraid of water”, but the clue is “her very first lesson”.
    absurd :: very cheap=“Very cheap” is about money. The clue is an elephant in an envelope. | very hard to spell=“Very hard to spell” is about letters. The clue is an elephant in an envelope.
    distributed :: counted=“Counted” means found out how many. But then the children would not have one each. | sharpened=“Sharpened” makes a pencil ready. The clue is that soon every child had one.
    clashed :: laughed=“Laughed” does not go with shouting for an hour. | wrote a list of=A “list of the rules” may help, but these teams shouted at each other.
    generous :: quick at work=“Quick at work” is good for a cook. But the clue is that she gives us more than we ask for. | careful with salt=“Careful with salt” is good for a cook. But the clue is that she gives us more than we ask for.
    ridiculous :: hard to hear=“Hard to hear” is about the sound. The clue is what he said: a cloud ate his homework. | very old=“Very old” means that we had heard it before. The clue is what he said: a cloud ate his homework.
    cautiously :: quickly=“Quickly” does not go with lifting the lid a little and peeping in. | proudly=“Proudly” means that she was pleased with herself. But she only peeped in.
    relentless :: very light=“Very light” rain is only a few drops. The clue is that it did not stop for nine days. | cold as ice=“Cold as ice” may be true, but the clue is that it did not stop for nine days.
    imitates :: is afraid of=A bird that “is afraid of” the phone flies away. This one makes the very same ring. | answers=“Answers” means picks it up and talks. This parrot makes the very same ring.
    barren :: far from land=Many islands are “far from land”. But the clue is that there were no trees, no grass and no flowers. | full of rocks=An island can be “full of rocks” and still have flowers. Here nothing grew.
    reluctantly :: very quickly=“Very quickly” does not fit. He wanted to keep the drum. | by mistake=“By mistake” means that he did not notice. But he knew, and he wanted to keep it.
    replica :: a painting=A “painting” is flat. The clue is that it looked the same, but tiny. | a story=You read “a story”. This one looked the same, but tiny.
    bland :: too hot=“Too hot” burns your tongue. This soup tasted like water. | full of lumps=“Full of lumps” is about how it feels. This soup tasted like water.
    mocked :: were afraid of=Animals that “were afraid of” him would run away. These copied him and laughed. | stole from=Monkeys do steal, but nothing was taken here. They copied him and laughed.
    jubilant :: tired out=“Tired out” people do not dance around the oval. | ready to fight=“Ready to fight” means angry. This coach danced and kissed the cup.
    notorious :: the friendliest dog=“The friendliest dog” would be known for something good. This one steals socks. | hard to catch=“Hard to catch” may be true, but the clue is that everyone knows what he does.
    drifted :: was tied to a tree=A boat that “was tied to a tree” stays there. This one went down the river, with nobody steering. | turned over=A boat that “turned over” is upside down. This one went down the river, with nobody steering.
    toxic :: sour to eat=“Sour to eat” makes you pull a face. This plant makes a goat very sick. | full of sharp thorns=“Full of sharp thorns” would hurt its mouth. This plant makes a goat sick.
    mortified :: badly hurt=“Badly hurt” people want help. He wanted to hide. | ready to laugh=“Ready to laugh” people do not want to hide.
    devised :: heard about=He “heard about” it only if somebody told him. But he drew the plan himself. | paid for=He “paid for” nothing here. He drew the plan himself.
    cunning :: fast and strong=“Fast and strong” animals do not need a trick. This fox tricked the dog. | lost and hungry=“Lost and hungry” tells how it feels. The clue is what it did: it tricked the dog.
    summoned :: sent home=“Sent home” means the other way. They came in from the yard. | woke up=“Woke up” is what a bell can do. But these children were in the yard, and they came in.
    impartial :: strict=A “strict” judge can still like one team more. This one treated both the same. | new to the job=“New to the job” tells how long she has been a judge. The clue is how she treated both teams.
    intersect :: end=Paths that “end” there would not make a cross. | run side by side=Paths that “run side by side” never meet. These make the shape of a cross.
    isolated :: warm and safe=“Warm and safe” is a nice feeling in a hut. But the clue is how far away other people were. | lost=“Lost” means that he did not know where he was. He was in the hut, but other people were far away.
    spluttered :: raced off=An engine that “raced off” does not stop. This one coughed, stopped and coughed again. | caught fire=“Caught fire” means that it burnt. This one only coughed and stopped.
    defiant :: too young to know better=“Too young to know better” means that it did not understand. But it looked at us and did it again. | deaf=“Deaf” means that it could not hear us. But it looked at us and did it again.
    devoted :: spent some of=“Spent some of” is not enough. He did nothing else for a year. | forgot about=He did not “forget about” his boat. He did nothing else for a year.
    frequent :: very light=“Very light” is about how hard it rains. The clue is how often: nearly every day. | cold and sudden=“Cold and sudden” is about what the rain is like. The clue is how often: nearly every day.
    courteous :: quiet=A “quiet” boy says very little. This one said please and thank you. | clever=A “clever” boy knows a lot. The clue is please and thank you.
    declared :: hoped=“Hoped” is only in your head. She said it loudly to everyone. | asked=“Asked” means that she wanted an answer. But she told everyone, loudly.
    dormant :: dead=“Dead” seeds never grow. These woke up in spring. | wet=“Wet” may be true in winter. The clue is that they woke up in spring.
    tedious :: hard to hear=If it was “hard to hear”, people would lean forward. These yawned and looked at their watches. | full of surprises=A speech “full of surprises” keeps people awake. These yawned.
    scarce :: dirty=“Dirty” is about what is in it. The clue is how little there was: one bucket a day. | too salty to drink=“Too salty to drink” is about the taste. The clue is how little there was.
    inconspicuous :: warm and dry=“Warm and dry” would be nice, but he wore green and stood very still so that nobody saw him. | brave=“Brave” people do not need to hide. He stood very still in the bushes.
    frugal :: good at making things=“Good at making things” is about work. The clue is that she never buys what she does not need. | very poor=“Very poor” people have no money. The clue only says that she wastes nothing.
    obstinate :: very noisy=A “very noisy” donkey makes a lot of sound. The clue is that it would not take one step. | good at tricks=“Good at tricks” is about what it can do. The clue is what it would not do.
    demolished :: repaired=“Repaired” means made whole again. Only a heap of bricks was left. | locked=“Locked” means shut with a key. Only a heap of bricks was left.
    cryptic :: very short=A “very short” note can still be clear. The clue is that nobody could work out what it meant. | full of lies=You can understand a note that is “full of lies”. Nobody could understand this one.
    marooned :: lost in a storm=The storm is not in this story. They were on an island, and their boat had sunk. | looking for gold=Sailors do go “looking for gold”. But these had no boat and could not leave.
    dispersed :: cheered loudly=“Cheered loudly” means that they were still there. Ten minutes later the ground was empty. | started to argue=“Started to argue” means that they were still there. Ten minutes later the ground was empty.
    mischievous :: very hungry=A “very hungry” monkey takes your lunch. This one tied our shoelaces together. | shy and gentle=A “shy and gentle” monkey does not play tricks. This one tied our shoelaces together.
    camouflage :: very fast legs=Its legs did not help, because it did not run. The hawk flew past because it was the colour of sand. | sharp teeth=Its teeth did not help here. The hawk flew past because it was the colour of sand.
    torrent :: a strong wind=“A strong wind” can break a bridge. But the clue is about the river. | a heavy boat=“A heavy boat” can hit a bridge. But the clue is how fast and high the river was.
    persevered :: needed help=She “needed help” only if she could not do it. She did it herself, after many tries. | was very quick=She “was very quick” only if it took one try. She tried again and again.
    salvaged :: sold=“Sold” means that he gave them away for money. He used them again. | lost=“Lost” means that they were gone. He dried them and used them again.
    valiant :: very strong=“Very strong” is about muscles. The clue is that he stayed when the others ran away. | too slow to run=He could have run, but he turned to face the dragon.
    plausible :: funny=“Funny” stories make you laugh. The clue is that they could be true. | very long=“Very long” is about the time. The clue is that they could be true.
    shrouded :: soaked=“Soaked” means very wet. The clue is that we could not see it. | cut off=“Cut off” means that you cannot get there. The clue is that we could not see it.`).concat(lines(`
    meticulous :: very proud=She may be “very proud” of her model. But the clue is that she checks each part twice. | very slow=“Very slow” is about the time. The clue is that she checks each part twice: she wants no mistakes.
    hazardous :: full of cars=A road that is “full of cars” is busy. Here trees and wires lay across it. | very bumpy=“Very bumpy” is about holes and stones. The clue is trees and wires, and they can hurt you.
    baffled :: made angry=“Made angry” people shout. The king asked what it meant three times. | made proud=“Made proud” does not fit. The king asked what it meant three times.
    elated :: very tired=A “very tired” team sits down. This one jumped and hugged. | very late=“Very late” is about time. This team jumped, hugged and threw their caps.
    retrieved :: kicked=“Kicked” may be how it got up there. But she climbed up and brought it down. | caught=“Caught” means took it out of the air. This ball lay on the roof.
    illegible :: torn in half=A map that is “torn in half” can still be read. This one could not, because the ink had run. | out of date=An “out of date” map can still be read. This one could not.
    solitary :: long and happy=“Long and happy” may be true, but the clue is that he had not spoken to anyone for years. | poor=“Poor” is about money. The clue is that he had not spoken to anyone for years.
    docile :: old and blind=The bull may be “old and blind”, but nothing tells us so. The clue is that even the baby could pat it. | big and heavy=Bulls are “big and heavy”. But the clue is that even the baby could pat it.
    meandered :: flooded the farms=“Flooded the farms” means that the water ran over the land. This river only turned left and right. | dried up=“Dried up” means that no water was left. This river turned left and right.
    dwindled :: got heavier=One tin is not heavier than ten. They used some of the food each day. | went bad=Food that “went bad” is still there. Here only one tin was left.
    garbled :: rude=A “rude” answer hurts people. This one was only mixed up. | very short=A “very short” answer can be clear. In this one the words were all mixed up.
    adamant :: a little afraid=“A little afraid” is about fear. The clue is that nobody could change her mind. | pleased=She may be “pleased” about the whale. The clue is that nobody could change her mind.
    imminent :: a long way off=“A long way off” would mean that there is time. But the clouds were already over our heads. | the worst of the year=It may be “the worst of the year”, but the clue is about when: the clouds were already there.
    concocted :: tasted=She may have “tasted” it later. But first she mixed plums, mustard and honey. | sold=She may have “sold” it later. But first she mixed plums, mustard and honey.
    nimble :: small and white=“Small and white” is what it looks like. The clue is how it moved: it never slipped. | afraid of falling=A goat that is “afraid of falling” would not hop from rock to rock.
    reconciled :: went to bed=“Went to bed” may come later. The clue is that they hugged and shared a cake. | hurt each other=“Hurt each other” is part of a fight. After it, they hugged.
    unique :: very expensive=A “very expensive” hat can have a twin. There is no other one like this. | very old=A “very old” hat can have a twin. There is no other one like this.
    banished :: thanked=A person who is “thanked” may stay. He had to leave and never come back. | sent to prison=In prison he would have to stay. But he had to leave and never come back.
    arid :: very flat=“Very flat” is about its shape. The clue is that there was no rain for two years. | very cold=“Very cold” is about heat. The clue is that there was no rain for two years.
    pondered :: wrote down=“Wrote down” is done with a pen. He sat and thought. | did not hear=If he “did not hear” it, he could not think about it. But he thought for a long time.
    malfunctioned :: needed a rest=A robot does not need a rest. It poured tea into a boot, so something was wrong with it. | made breakfast=“Made breakfast” would put the tea in a cup. This one poured it into a boot.
    rowdy :: tired and cold=A “tired and cold” crowd sits still. This one shouted and banged. | very large=“Very large” is about how many there are. The clue is how they behaved.
    withstand :: be moved by=If it could “be moved by” wind, it would shake. It did not even shake. | make=A bridge does not “make” wind. The wind blew, and it did not even shake.
    invaluable :: hard to believe=“Hard to believe” is about whether it is true. The clue is that it saved the horse. | very expensive=“Very expensive” is about the price. The clue is what it did: it saved the horse.
    apprehensive :: excited=“Excited” people cannot wait. The clue is that his knees shook. | too tired to climb=“Too tired to climb” does not fit. He was on the ladder already, and his knees shook.
    inseparable :: exactly alike=Twins can be “exactly alike”. But the clue is that you never see one without the other. | always fighting=Some twins are “always fighting”. But the clue is that you never see one without the other.
    relinquished :: pointed to=If he only “pointed to” it, he could sit down again. He stood all the way home. | looked for=If he “looked for” it, he had none. But he had one, and he let the lady have it.
    deluge :: a strong wind=“A strong wind” does not fill buckets. | a hot day=“A hot day” makes things dry. It does not fill a boot with water.
    misleading :: hard to read=“Hard to read” clues send you nowhere. These sent us the wrong way. | written in red=“Written in red” is about the colour. The clue is that they sent us the wrong way.
    scrutinised :: polished=“Polished” means rubbed until it shines. She only turned it and looked, under a bright lamp. | paid with=“Paid with” means gave it away. She turned it over and over under a lamp.
    flourishing :: closed today=A shop that is “closed today” has no queue. | hard to find=If it was “hard to find”, there would be no queue every day.
    impenetrable :: too heavy to wear=“Too heavy to wear” is about the weight. The clue is that nothing could get through it. | bright and shiny=“Bright and shiny” is what it looks like. The clue is that nothing could get through it.
    parched :: very hard=“Very hard” ground may be cold or dry. The clue is that it drank up the rain. | very cold=“Very cold” ground does not drink up the rain.
    incessant :: very high=“Very high” is about the sound. The clue is that there was not one quiet minute. | hard to hear=If it was “hard to hear”, the night would be quiet.
    surmised :: was told=He “was told” nothing. He saw the crumbs and worked it out. | was cross=He may have been “cross” about the pie. But the crumbs helped him to work out what had happened.
    declined :: paid for=If she “paid for” it, she would have eaten it. She had not. | hid=If she “hid” it, she could still eat it later. She was sorry that she had not eaten it.
    exceptional :: very small=“Very small” is about its size. The clue is that it lays four eggs, and most frogs lay hundreds. | hard to find=“Hard to find” may be true, but the clue is how it is different from most frogs.
    cease :: be loudest=“Be loudest” does not fit. We were surprised that it was still going. | start again=It could only “start again” if it had stopped first. It was still going.
    composure :: loud voice=A “loud voice” is what the others had: they screamed. He was calm. | good place=He may have kept his “good place”. But the clue is that he was calm when everybody else screamed.
    migrate :: sleep through winter=Animals that “sleep through winter” stay in one place. These fly to a warmer land. | grow new feathers=Birds do “grow new feathers”. But the clue is that they fly to a warmer land.
    vague :: very rude=A “very rude” answer can still be clear. We still did not know where he had been. | very quick=A “very quick” answer can still be clear. We still did not know where he had been.
    reserved :: proud and rude=“Proud and rude” is not said here. She just hardly speaks to people she does not know. | older=She may be “older”, but the clue is that she hardly speaks.
    diverged :: came to an end=If the path “came to an end”, they could not both walk on. | got very narrow=If it “got very narrow”, they would walk one behind the other. They went different ways.
    abundant :: expensive=“Expensive” is about the price. The clue is how much there is in winter: only two or three. | very ripe=“Very ripe” is how it tastes. The clue is how much there is in winter: only two or three.
    assemble :: paint=He may “paint” it later. The clue is nine pieces, and he used seven. | carry=To “carry” it you need no nine pieces. He used seven of them to make it.
    punctual :: in a good mood=“In a good mood” is about feelings. The clue “before the bell” is about time. | noisy=“Noisy” is about sound. The clue “before the bell” is about time.
    vigilant :: afraid of mice=He was not “afraid of mice”. A mouse could not get past, because he saw everything. | tired but awake=“Tired but awake” is not enough. Not even a mouse could get past him.
    improvise :: stop playing=He did not “stop playing”. He played the tune on bottles. | ask for help=He did not “ask for help”. He used the bottles that were there.
    inaccessible :: full of snow=It may be “full of snow”. But the clue is that no boat or plane can get there. | very quiet=It must be “very quiet”, but the clue is that nobody can get there.
    sensed :: was pleased about=He would not be “pleased about” that. He hugged her. | asked about=He hugged her “without asking”, so he did not “ask about” it.
    preserve :: make bigger=“Make bigger” is not what the others were against. They wanted to knock it down. | buy=He did not have to “buy” it. The others wanted to knock it down, and he did not.
    sceptical :: excited=“Excited” people believe it at once. We asked to see one grow first. | a little afraid=“A little afraid” is about fear. We asked to see one grow first, because we did not believe it.
    feasible :: very dangerous=“Very dangerous” is not said here. They had all that they needed. | a secret=It may be “a secret”. But the clue is that they had all that they needed.
    alters :: hides behind=A chameleon can hide, but not “behind” its colour. It is green now and brown in a minute. | loses=If it “loses” its colour, there is none left. But it turns from green to brown.
    harmless :: very painful=“Very painful” does not fit. It would only itch. | from a wasp=It may be “from a wasp”. But the clue is that I had nothing to fear.
    arduous :: very short=A “very short” path would not stop strong climbers. | closed to walkers=If it was “closed to walkers”, nobody could turn back halfway.
    candidly :: in a loud voice=“In a loud voice” is about the sound. The clue is that she told us a thing that others would hide. | with a smile=She may have spoken “with a smile”. But the clue is that she told us what others would hide.
    renowned :: very old=A “very old” cook may be good or bad. The clue is that people come from all over the world. | expensive=An “expensive” cook costs a lot. The clue is that people come from all over the world.
    distinct :: expensive=Hobbies can be “expensive”. The clue is that one boxes and one knits. | dangerous=Boxing is “dangerous”, but knitting is not. So the two are different.
    elaborate :: quite true=With a talking fish in it, it was not “quite true”. | very quiet=“Very quiet” is about his voice. The clue is how many things were in it.
    thwarted :: made better=A goat that eats your map does not make your plan better. | found out=If it was “found out”, somebody knew about it. But the goat ate the map, and we had to go home.
    subsequent :: longest=It may be the “longest” bus, but the clue is about the first one, and this one came after it. | broken=A “broken” bus is not on time.
    evacuated :: washed away=The water came later, and it came to an empty town. | warned=The people may have been “warned”. But the clue is that nobody was there any more.
    industrious :: very strong=Ants are “very strong”, but the clue is that they worked from sunrise until dark. | always hungry=Ants may be “always hungry”, but the clue is that they worked all day.
    eccentric :: very rich=He may be “very rich”, but the clue is a kettle for a hat. | fond of animals=He is “fond of animals” if he walks his goldfish. But a kettle for a hat has nothing to do with animals.
    vital :: easy to find=“Easy to find” is about where it is. The clue is what happens without it. | very clean=“Very clean” is about what is in it. The clue is what happens without it.
    hampered :: pushed along=If it “pushed them along”, they would be faster. They took a whole day for one kilometre. | cooled down=“Cooled down” is about heat. The clue is how slow they were.
    dexterity :: strong arms=You do not need “strong arms” for a knot in a hair. | good eyes=“Good eyes” help. But the clue is what she did with one hand.
    lenient :: angry=An “angry” judge does more than shake a finger. | pleased=He was not “pleased”. The goat ate his hat. But he was not hard on it.
    persisted :: went away=“Went away” means that he left. But he told the joke again and again. | got louder=“Got louder” is about the sound. The clue is that he told the joke ten times.
    dilapidated :: small and dark=With half a roof it was not dark. The clue tells how broken it was. | locked up=A shed without a door cannot be “locked up”.
    restored :: made much bigger=If it was “made much bigger”, it would not look just as it did a hundred years ago. | sold=“Sold” tells who has it now. The clue is what it looks like.
    corroded :: come loose=“Come loose” means that it hung badly. The clue is red flakes and a hole. | been left open=“Been left open” is not said here. The clue is red flakes and a hole.`));

  const AGAIN = lines(`
    drenched: We forgot our umbrellas, and it poured. My hair was *drenched. :: it poured
    scalding: Do not touch that tap. The water is *scalding, and it will hurt your hand. :: will hurt your hand
    devoured: The hungry lion *devoured the meat. After a few seconds there was only a bone. :: After a few seconds there was only a bone
    gloomy: It was a *gloomy day. At noon we still had all the lamps on. :: still had all the lamps on
    identical: Your hat and mine are *identical. That is why I took yours by mistake. :: took yours by mistake
    dozed: Mum *dozed on the train and missed our stop. She only woke up at the next one. :: only woke up at the next one
    trembling: My hands were *trembling so much that I spilt the tea. :: spilt the tea
    massive: A *massive whale swam under us. It was longer than three buses. :: longer than three buses
    concealed: The pirate *concealed the key under a stone, and nobody ever found it. :: nobody ever found it
    fetched: Max *fetched a towel from the house and brought it to the pool. :: brought it to the pool
    perched: An owl was *perched on our letterbox. It did not fly off when I came close. :: did not fly off
    hound: The *hound sniffed the ground, wagged its tail and followed the thief. :: wagged its tail
    stale: Nobody ate the *stale biscuits. They had been in the tin since last year. :: since last year
    mended: The chair wobbled until Grandpa *mended it. Now you can sit on it. :: Now you can sit on it
    infant: The *infant slept in a cot. She was only two weeks old. :: only two weeks old
    oozing: Jam was *oozing out of the bun. A thick, red drop crept down the side. :: crept down the side
    trudged: After ten hours of work, the farmers *trudged home through the mud. :: After ten hours of work
    bellowed: “Get off my roof!” *bellowed the baker. The windows shook. :: The windows shook
    colossal: They found the bones of a *colossal dinosaur. One tooth was as long as my arm. :: One tooth was as long as my arm
    sprinted: Grace *sprinted down the track and won the race by ten metres. :: won the race by ten metres
    slippery: Take care, the bathroom floor is *slippery. The soap has spilt all over it. :: soap has spilt all over it
    giggled: The boys *giggled when a frog jumped onto the teacher’s hat. :: a frog jumped onto the teacher’s hat
    plump: The *plump pigeon had eaten so much bread that it could not take off. :: eaten so much bread
    rusty: The old nail was *rusty. It had been in the rain for years, and it was all brown. :: it was all brown
    nibbled: A rabbit *nibbled the edge of the leaf. An hour later most of it was still there. :: most of it was still there
    puzzled: Dad was *puzzled. He looked at the map, scratched his head and looked at it again. :: scratched his head
    glittered: The lake *glittered in the moonlight, as if it was full of tiny lamps. :: as if it was full of tiny lamps
    grumpy: The troll was *grumpy. He said no to every question and slammed the door. :: slammed the door
    vanished: The coin *vanished from his hand. We looked everywhere, but nobody could find it. :: nobody could find it
    swarm: A *swarm of flies sat on the jam. We could not count them. :: could not count them
    calm: The sea was *calm, so our little boat did not rock at all. :: did not rock at all
    cloak: The knight took off his wet *cloak and hung it over the horse to keep it warm. :: to keep it warm
    tiptoed: We *tiptoed out of the room, because the baby was asleep at last. :: the baby was asleep at last
    soared: The kite *soared over the trees until it was only a dot in the sky. :: only a dot in the sky
    timid: The *timid boy stood behind his mum and did not say a word. :: stood behind his mum
    sturdy: This is a *sturdy table. Six people danced on it, and it is still in one piece. :: still in one piece
    untidy: His room is so *untidy that nobody can find the bed under all the socks. :: nobody can find the bed
    magnificent: The view from the tower was *magnificent. We stayed for an hour and took fifty photos. :: took fifty photos
    gulped: Emma *gulped her juice because the bus was at the door. :: the bus was at the door
    filthy: After the match our socks were *filthy. Mum washed them three times. :: washed them three times
    fastened: She *fastened the bag with a ribbon so that nothing could fall out. :: with a ribbon
    peculiar: There was a *peculiar smell in the lift, like fish and roses. Nobody knew what it was. :: Nobody knew what it was
    taut: The washing line was *taut. When I touched it, it hummed like a guitar. :: hummed like a guitar
    mumbled: The old man *mumbled something into his beard. “Pardon?” I asked. :: Pardon
    mammoth: It was a *mammoth job. A hundred people worked on it for ten years. :: A hundred people worked on it for ten years
    thrashed: The crocodile *thrashed in the shallow water, and we all got wet. :: we all got wet
    paused: The singer *paused to drink some water. Then the song went on. :: Then the song went on
    itchy: The mosquito bite was *itchy. Dad told me not to scratch it. :: told me not to scratch it
    deserted: By midnight the beach was *deserted. Only our footprints were left. :: Only our footprints were left
    drowsy: The warm milk made Sam *drowsy. His head sank onto the table. :: His head sank onto the table
    soggy: My shoes were *soggy after I fell in the creek. :: I fell in the creek
    yelled: “The tide is coming in!” *yelled Dad from the top of the cliff. :: from the top of the cliff
    scuttled: A beetle *scuttled under the fridge before I could catch it. :: before I could catch it
    hilarious: The puppet show was *hilarious. Grandma laughed so much that she cried. :: laughed so much that she cried
    weighty: The king opened a *weighty old book. He needed both arms to lift it. :: needed both arms to lift it
    spectators: When it began to rain, the *spectators put up umbrellas, but the players kept on running. :: the players kept on running
    slumbered: The dragon *slumbered in its cave. We could hear it snore. :: could hear it snore
    hazy: The hills were *hazy because of the smoke, so we could not see the tower. :: because of the smoke
    merry: They were a *merry group. You could hear them laugh and sing from the street. :: laugh and sing
    snipped: The hairdresser *snipped a bit off the back, and the hair fell on the floor. :: the hair fell on the floor
    nocturnal: Owls are *nocturnal. That is why you hardly ever see one in the daytime. :: hardly ever see one in the daytime
    reluctant: The cat was *reluctant to go into the basket. We needed four hands and a fish. :: We needed four hands and a fish
    vacant: Is this seat *vacant? Good, then I will sit here. :: then I will sit here
    famished: After the long swim I was *famished. I ate six sandwiches. :: I ate six sandwiches
    cluttered: The shed was so *cluttered that we could not see the floor. :: could not see the floor
    flimsy: The paper bag was too *flimsy. The bottom fell out, and so did the eggs. :: The bottom fell out
    soothed: The soft song *soothed my little brother after the storm. He stopped crying. :: stopped crying
    vessel: Forty people work on this *vessel. It carries bananas over the sea. :: carries bananas over the sea
    shed: The crab *shed its old shell and left it on the sand. :: left it on the sand
    merge: The two lines of cars *merge before the bridge, because there is room for only one. :: there is room for only one
    novice: Even a *novice cook can make this soup. You only need water and a pot. :: You only need water and a pot
    summit: The climbers put a flag on the *summit. They could not go any higher. :: could not go any higher
    bickered: The two old men *bickered about the best way to cook an egg. :: about the best way to cook an egg
    absurd: It is *absurd to buy a raincoat for a fish. :: a raincoat for a fish
    distributed: The farmer *distributed the apples. Soon every pony was chewing. :: every pony was chewing
    agile: You have to be *agile to catch a fly with your hand. :: catch a fly with your hand
    hesitated: Ruby *hesitated before she jumped. She looked down, counted to three and went. :: looked down, counted to three and went
    generous: Our *generous neighbour brings us half of her eggs every week. :: brings us half of her eggs
    immense: The whale has an *immense heart. It is as big as a small car. :: as big as a small car
    obedient: The *obedient horse stopped as soon as the rider said “whoa”. :: as soon as the rider said
    ridiculous: The clown wore a *ridiculous hat with a live chicken on it. :: with a live chicken on it
    steep: The stairs were so *steep that I held on with both hands. :: held on with both hands
    exhausted: The *exhausted nurse had worked all night. She fell asleep in her coat. :: had worked all night
    remote: They live on a *remote farm. The next shop is a day away. :: The next shop is a day away
    cautiously: Tom walked *cautiously over the ice and tested every step. :: tested every step
    clashed: The two captains *clashed. One wanted to sail north, and the other wanted to go home. :: One wanted to sail north
    frail: The *frail bird was too small to fly, so we fed it with a spoon. :: too small to fly
    disguise: With a beard and a big hat as his *disguise, the thief walked past the police. :: the thief walked past the police
    relentless: The heat was *relentless. Even at night it did not get cooler. :: Even at night it did not get cooler
    imitates: My little brother *imitates everything I do. If I cough, he coughs. :: If I cough, he coughs
    furious: The cook was *furious. He threw a pot at the wall. :: threw a pot at the wall
    barren: After the fire the hill was *barren. There was only black earth. :: only black earth
    reluctantly: Emma *reluctantly turned off her torch. She had one more page to read. :: had one more page to read
    replica: That is not the king’s real crown. It is a *replica made of plastic. :: not the king’s real crown
    fragile: Wrap the glasses in paper, because they are *fragile. :: Wrap the glasses in paper
    bland: Plain rice is a bit *bland, so I put some sauce on it. :: put some sauce on it
    mocked: The bigger boys *mocked his old bike, and that made him sad. :: made him sad
    jubilant: The *jubilant fans sang all the way home after their team won. :: after their team won
    notorious: That corner is *notorious. There is a crash there every week. :: There is a crash there every week
    drifted: The empty raft *drifted out to sea with nobody on it. :: with nobody on it
    ample: Take your time. We have *ample time before the train goes. :: Take your time
    toxic: Some frogs are *toxic. A bird that eats one becomes very ill. :: becomes very ill
    mortified: Dad was *mortified. He had waved at a stranger for five minutes. :: He had waved at a stranger
    subsided: After an hour the pain *subsided, and Jack could walk again. :: Jack could walk again
    devised: The prisoners *devised a plan. They would dig a tunnel with spoons. :: They would dig a tunnel with spoons
    vast: From the rocket, the ocean looked *vast. It went on and on in every direction. :: went on and on in every direction
    cunning: The *cunning cat pretended to be asleep until the bird came close. :: pretended to be asleep
    summoned: The queen *summoned her guards. They ran into the hall at once. :: They ran into the hall at once
    trickling: Honey was *trickling down the jar, one thin line at a time. :: one thin line at a time
    impartial: A referee must be *impartial. Both teams get the same treatment. :: Both teams get the same treatment
    intersect: Two roads *intersect in the middle of town, so there are traffic lights. :: so there are traffic lights
    isolated: The storm cut the phone line, and the lighthouse was *isolated for a week. :: cut the phone line
    spluttered: The candle *spluttered with small cracks and pops, and then it went out. :: small cracks and pops
    defiant: “No, I will not,” said the *defiant girl, and she folded her arms. :: No, I will not
    tranquil: It is *tranquil in the garden early in the day. You hear only one bird. :: hear only one bird
    devoted: Grandma *devoted her life to the horses. She had no time for anything else. :: had no time for anything else
    frequent: There are *frequent storms here in summer. We had three this week. :: had three this week
    courteous: The *courteous driver waited and held the door open for us. :: held the door open for us
    rickety: Do not climb that *rickety ladder. Two steps are missing and it rocks. :: Two steps are missing and it rocks
    declared: “I am the king of this sandpit!” *declared Max, so that the whole park could hear. :: so that the whole park could hear`).concat(lines(`
    dormant: The volcano has been *dormant for a thousand years. One day it may start to smoke again. :: may start to smoke again
    tedious: Counting ten thousand buttons is a *tedious job. We nearly fell asleep. :: We nearly fell asleep
    scarce: Paper was *scarce, so the children wrote on both sides and in the margins. :: wrote on both sides
    inconspicuous: The door was *inconspicuous. We had walked past it a hundred times and never seen it. :: never seen it
    fledgling: The *fledgling had only a few feathers, and its mother still fed it worms. :: its mother still fed it worms
    frugal: My *frugal uncle has a lot of money, but he uses each tea bag three times. :: uses each tea bag three times
    obstinate: The *obstinate boy said no nine times, and he still says no. :: he still says no
    demolished: The giant sat on the bridge and *demolished it. We had to swim. :: We had to swim
    cryptic: The map had a *cryptic message on it: “Where the cat has no tail.” We scratched our heads. :: We scratched our heads
    marooned: The tide came in, and the goat was *marooned on a rock in the sea. :: on a rock in the sea
    dispersed: The birds *dispersed when the dog ran into the middle of them. :: when the dog ran into the middle of them
    mischievous: The *mischievous twins put salt in the sugar bowl. :: put salt in the sugar bowl
    camouflage: A tiger’s stripes are good *camouflage. In long grass you can hardly see it. :: you can hardly see it
    torrent: After the storm our quiet creek was a *torrent. It carried away whole trees. :: carried away whole trees
    persevered: Jack fell off the skateboard every day for a month, but he *persevered. Now he is good at it. :: Now he is good at it
    pungent: The *pungent smell of onions made our eyes water. :: made our eyes water
    salvaged: Divers *salvaged a box of gold from the sunken ship. :: from the sunken ship
    valiant: The *valiant little dog stood between the baby and the bull. :: stood between the baby and the bull
    plausible: “The dog ate it” is a *plausible excuse. After all, there are teeth marks on the page. :: there are teeth marks on the page
    shrouded: The statue was *shrouded in a white sheet until the mayor pulled it off. :: until the mayor pulled it off
    meticulous: The *meticulous painter used a brush with only three hairs for the eyes. :: a brush with only three hairs
    gluttonous: The *gluttonous king had three breakfasts and then stole mine. :: three breakfasts and then stole mine
    hazardous: It is *hazardous to ride a bike at night without a light. :: at night without a light
    motionless: The cat sat *motionless in front of the mouse hole for an hour. :: in front of the mouse hole for an hour
    baffled: The magic trick *baffled us. How did the coin get into the lemon? :: How did the coin get into the lemon
    elated: Grace was *elated when she heard that she had won. She ran around the garden twice. :: she had won
    retrieved: The dog *retrieved my hat from the lake and dropped it at my feet. :: dropped it at my feet
    illegible: The doctor’s note was *illegible, so we had to ring and ask what it said. :: had to ring and ask what it said
    solitary: One *solitary tree stands on the hill. There is not another one for miles. :: There is not another one for miles
    docile: The *docile old horse let nine children climb on its back. :: let nine children climb on its back
    meandered: The path *meandered through the forest, so the short trip took hours. :: the short trip took hours
    opulent: The *opulent palace had gold taps and a carpet made of silk. :: gold taps
    dwindled: The crowd *dwindled as the rain got heavier. In the end just one man was left. :: In the end just one man was left
    feeble: The sick puppy gave a *feeble bark. We could hardly hear it. :: could hardly hear it
    garbled: The phone was broken, and all I got was a *garbled message about a duck and a bath. :: The phone was broken
    adamant: Tom is *adamant that he will not eat peas. We have tried for six years. :: We have tried for six years
    cumbersome: The old phone was *cumbersome. It was the size of a brick, and you needed both hands. :: the size of a brick
    imminent: The band stopped and everyone looked at the door. The queen’s arrival was *imminent. :: everyone looked at the door
    concocted: The wizard *concocted a drink from slime, sugar and three old socks. :: from slime, sugar and three old socks
    nimble: Her *nimble fingers flew over the piano keys. :: flew over the piano keys
    reconciled: Ben and Max did not speak for a week. Then they *reconciled and played chess together. :: played chess together
    unique: Grandma’s hat is *unique. She made it herself, and nobody else has one like it. :: nobody else has one like it
    banished: The wizard was *banished from the village. If he comes back, the gates stay shut. :: the gates stay shut
    arid: Cactus plants grow well in *arid places, because they need hardly any water. :: need hardly any water
    pondered: The chess player *pondered her next move for half an hour. :: for half an hour
    malfunctioned: The lift *malfunctioned and went up when we pressed down. :: went up when we pressed down
    rowdy: The *rowdy party next door kept the whole street awake. :: kept the whole street awake
    withstand: This tent can *withstand a storm. Last winter it was the only one left standing. :: the only one left standing
    invaluable: Her map was *invaluable. We would never have found the way out. :: would never have found the way out
    apprehensive: Emma was *apprehensive before the test. “What if I get it all wrong?” she asked. :: What if I get it all wrong
    inseparable: Ruby and her bear are *inseparable. He even comes to the dentist. :: even comes to the dentist
    relinquished: The old captain *relinquished the wheel, and Emma steered the ship. :: Emma steered the ship
    deluge: After the *deluge the streets were rivers and the cars were boats. :: the streets were rivers
    misleading: The sign “Beach, five minutes” was *misleading. It took us two hours. :: It took us two hours
    scrutinised: The guard *scrutinised my ticket, first the front, then the back, then the front again. :: first the front, then the back
    flourishing: The tomato plants are *flourishing. They are taller than Dad. :: taller than Dad
    impenetrable: The forest was *impenetrable. Not even the dog could find a way in. :: Not even the dog could find a way in
    parched: My throat was *parched after the long walk in the sun. I drank a whole jug. :: drank a whole jug
    incessant: The *incessant drip of the tap kept me awake until sunrise. :: until sunrise
    surmised: There was sand in her shoes, so we *surmised that she had been to the beach. :: sand in her shoes
    declined: We asked the ghost to join us for lunch, but he politely *declined. He does not eat. :: He does not eat
    exceptional: She is an *exceptional swimmer. Nobody else her age is even close. :: Nobody else her age is even close
    remarkable: Our dog has a *remarkable nose. It can smell a sausage from the next street. :: can smell a sausage from the next street
    cease: The rain did not *cease until the evening. Then at last we could go out without a coat. :: go out without a coat
    composure: When the lights went out, the singer kept her *composure and sang on in the dark. :: sang on in the dark
    migrate: Every year the whales *migrate. They leave the icy sea and swim north to have their babies. :: leave the icy sea and swim north
    contradicted: The two signs *contradicted each other. One pointed left and the other pointed right. :: One pointed left and the other pointed right
    collapse: The tower of plates began to wobble, and we waited for it to *collapse. :: began to wobble
    vague: I have only a *vague memory of the house. Was the door red, or was it green? :: Was the door red, or was it green
    reserved: The new boy was *reserved at first. After a month he told us his first joke. :: After a month he told us his first joke
    persistent: The *persistent man rang our bell five times before we opened the door. :: rang our bell five times
    diverged: The two friends walked together until their ways *diverged at the bridge. :: walked together until
    abundant: There are *abundant mushrooms here after rain. We filled three baskets in ten minutes. :: filled three baskets in ten minutes
    assemble: It took us all day to *assemble the bed, and there were four screws left over. :: four screws left over
    punctual: Trains in this country are *punctual. You can set your watch by them. :: can set your watch by them
    vigilant: Be *vigilant near the river. Crocodiles look just like logs. :: Crocodiles look just like logs
    trivial: Do not ring the police about something so *trivial. It is only a lost sock. :: only a lost sock
    improvise: Dad had no tent, so he had to *improvise with a sheet and two brooms. :: with a sheet and two brooms
    inaccessible: The top shelf is *inaccessible to me, even when I stand on a chair. :: even when I stand on a chair
    deteriorated: My old bike *deteriorated in the shed. First the bell broke, and then a wheel fell off. :: then a wheel fell off
    sensed: The horse *sensed the storm long before we saw a cloud. :: long before we saw a cloud
    preserve: We put the old letters in a glass box to *preserve them for our grandchildren. :: for our grandchildren
    sceptical: Dad was *sceptical when I said that I had cleaned my room. He went to look. :: He went to look
    teeming: The rock pool was *teeming with life. I counted nine crabs in one minute. :: counted nine crabs in one minute
    feasible: Is it *feasible to walk there in a day, or is it too far? :: or is it too far
    alters: One wrong letter *alters the meaning. “Bat” is not “cat”. :: is not
    harmless: The snake looks scary, but it is *harmless. It has no teeth at all. :: has no teeth at all
    arduous: Digging the tunnel was *arduous. We had blisters on both hands. :: blisters on both hands
    candidly: “Your cake tastes like soap,” Grandpa said *candidly. He always tells us what he really thinks. :: what he really thinks
    indignant: Max was *indignant. He got the blame, but the cat had done it. :: the cat had done it
    smouldered: The logs *smouldered long after the campers had poured water on them. :: poured water on them
    illuminated: Hundreds of candles *illuminated the hall, and we could see every face. :: could see every face
    renowned: This bakery is *renowned for its pies. There is even a song about them. :: There is even a song about them
    distinct: The two sounds are *distinct. One is high and one is low. :: One is high and one is low
    hoarse: Grandpa was *hoarse after he had cheered for two hours. :: cheered for two hours
    console: Nothing could *console Emma after her balloon flew away. She cried until bedtime. :: cried until bedtime
    impassable: Snow had made the road *impassable, so the village got its bread by helicopter. :: got its bread by helicopter
    elaborate: She wore an *elaborate hat, with feathers, bells, flowers and a small ship. :: with feathers, bells, flowers and a small ship
    oblivious: Emma was *oblivious to the goose behind her. We shouted, but she just waved. :: she just waved
    gingerly: Ben picked up the crab *gingerly, with two fingers. :: with two fingers
    detected: The dog *detected a sausage in my bag, although I had wrapped it up well. :: although I had wrapped it up well
    subsequent: I missed the first train, and the *subsequent one was late. :: missed the first train
    evacuated: When the alarm rang, the school was *evacuated in three minutes. We all stood on the oval. :: We all stood on the oval
    thwarted: A small dog *thwarted the robbers. They ran away with empty bags. :: ran away with empty bags
    authentic: Is this coin *authentic, or did somebody make it last week? :: did somebody make it last week
    tepid: The bath was *tepid by the time I got in, because Ruby had talked on the phone for an hour. :: talked on the phone for an hour
    perplexed: The *perplexed driver turned the map upside down and scratched his head. :: scratched his head
    sparse: Grandpa’s hair is *sparse now. You can count it. :: You can count it
    explicit: The rules are *explicit: no shoes, no food, no goats. :: no shoes, no food, no goats
    feigned: The fox *feigned sleep, but one eye was open. :: one eye was open
    industrious: The *industrious baker had made two hundred buns before breakfast. :: two hundred buns before breakfast
    eccentric: The *eccentric old lady talks to her teapot and paints her trees blue. :: talks to her teapot
    hampered: Heavy boots *hampered the runner, and he came last. :: he came last
    restored: They *restored the rusty old car, and now it shines again. :: now it shines again
    vital: Air is *vital for us. After a few minutes without it, we would die. :: without it, we would die
    speculated: We *speculated about the present. It could be a drum, or a cake, or a tortoise. :: It could be a drum, or a cake
    corroded: The anchor had *corroded in the salt water. There was only a red, crumbly bit left. :: a red, crumbly bit
    dexterity: The juggler’s *dexterity was amazing. She kept nine eggs in the air. :: kept nine eggs in the air
    lenient: Our coach was *lenient. We were late three times, and he never said a word. :: never said a word
    obscured: The moon was *obscured by clouds, so the night was very dark. :: the night was very dark
    persisted: The snow *persisted for a week, although the radio said each day that it would stop. :: for a week
    dilapidated: Nobody had lived in the *dilapidated house for years. A tree grew through the roof. :: A tree grew through the roof`));

  const ANSWERS = {
    same: `big>huge,giant,enormous,massive,gigantic | glad>pleased,delighted,thrilled | fast>speedy,swift,rapid | little>tiny,wee,mini | begin>commence | leap>hop,bound,spring | sick>unwell,poorly | talk>chat,chatter,natter | scared>frightened,terrified | yelled>screamed,cried,called,bellowed,hollered,roared | hard>difficult,tough
      pretty>lovely,cute,gorgeous,nice | under>beneath,underneath | fix>repair | pick>select,take | cross>mad,grumpy,annoyed,upset,furious | nice>good,great,wonderful,fantastic,pleasant,fun,beautiful | near>by,beside | great>fantastic,amazing,excellent,brilliant,good,awesome,fabulous,terrific,super,lovely | tiny>small,wee,minute,mini | start>commence | mended>repaired | entire>complete,full | clever>good,brilliant,bright,talented,skilled
      hopped>leapt,bounced,leaped,bounded | cried>sobbed,wailed,bawled | lift>hoist,pick up | lovely>pretty,gorgeous,nice,stunning | late>delayed | tossed>flung,chucked,hurled,passed,lobbed | silly>ridiculous,crazy,foolish | quiet>calm,peaceful,still,noiseless | grinned>beamed | chase>follow,pursue | rubbish>trash,garbage,junk,litter | warm>heated,lukewarm | sore>painful,hurt,aching,achy
      correct>true | looked>stared | dropped>let fall | built>constructed,created | strange>weird,unusual,funny,curious,bizarre,odd | fell>slipped,dropped,toppled | short>small,little | naughty>bad,cheeky | mum>mom,mummy,mama | trip>drive,ride,tour | stone>pebble,boulder | wobbly>jiggly,wiggly | washed>scrubbed | shook>jiggled,wobbled | certain>positive | fresh>new | hugged>embraced,squeezed | yanked>tugged,jerked,wrenched | enormous>giant,massive,big,large,immense,huge,gigantic
      nervous>anxious,scared,afraid,frightened | silent>noiseless,hushed,quiet | completed>ended,did | filthy>muddy,grubby,mucky,grimy | discovered>spotted,saw | wealthy>well off | reply>respond,write back | gathered>picked,got | dangerous>risky,hazardous | powerful>mighty,forceful,fierce | hurried>ran,raced,sprinted,dashed,sped | delicious>yummy,good,great,wonderful,lovely,scrumptious | puzzled>baffled,bewildered,perplexed,mystified
      odd>strange,weird,peculiar,funny,curious,bizarre | repaired>mended | brave>courageous,bold,daring | stir>whisk,beat,blend | leave>depart,set off | deafening>loud,noisy,thunderous | embarrassed>ashamed,mortified | snatched>stole,took,nabbed,swiped,pinched,nicked | sensible>smart,good,clever,reasonable | splendid>wonderful,beautiful,grand,gorgeous,marvellous,amazing,great,fantastic,lovely | assembled>built,put up,constructed | drowsy>tired,dozy | grumbled>moaned,whinged,whined | talented>good,skilled,brilliant,great,clever
      risky>unsafe,hazardous | slid>skidded,glided | leaking>dribbling,trickling,drippy | squabbled>fought,quarrelled,bickered | calm>peaceful,quiet,flat,smooth | leapt>hopped,leaped,sprang,bounded | delighted>thrilled,overjoyed,happy,pleased | aged>old,ancient | chuckled>giggled,sniggered | annoyed>angry,mad,irritated,upset | mighty>powerful,huge,big,massive,enormous,giant | searched>hunted | constructed>made,created | gigantic>huge,enormous,giant,big,large,colossal,immense
      revolting>horrible,awful,yucky,gross,terrible,foul,vile | startled>scared,surprised,spooked,alarmed,shocked | cautious>wary | soil>earth,mud,ground | huge>big,large,enormous,wide,massive,vast,great | sticky>tacky,gooey,gummy | tugged>yanked,jerked | scrubbed>cleaned | soggy>wet,mushy,soft,damp | curious>inquisitive | reached>arrived at | halted>pulled up,paused | swapped>exchanged | ragged>tattered,ripped,worn,tatty,shabby | fright>shock,surprise
      ancient>old | furious>angry,mad,cross,livid,enraged | exhausted>tired,weary,tired out,very tired | timid>nervous,scared,bashful,fearful,frightened | brief>quick,little | eager>excited,impatient | assisted>aided | essential>needed,vital,important | amusing>entertaining,humorous,hilarious | weary>exhausted,worn out,tired out,sleepy | honest>true | permits>lets,lets in | fragile>breakable,brittle | grasped>held,grabbed,clutched,seized | packed>full,busy,jam-packed
      rarely>seldom,hardly,almost never | astonished>surprised,stunned,shocked | courageous>bold,fearless,daring,valiant | inspected>examined,looked at | demonstrate>perform,do | extraordinary>unusual,incredible,remarkable,strange,special | stern>serious,harsh,severe | grateful>happy,glad,pleased | concealed>covered | created>built,constructed | vacant>free,unoccupied,spare,unused | attempted>had a go at | requested>ordered | humorous>amusing,hilarious
      swift>quick,speedy,rapid | observed>looked at,studied | combined>mixed,merged,united,put together | trembled>shivered,quivered,quaked | awkward>uncomfy,tricky,difficult,hard | demanded>asked for | emitted>made,gave,let off,gave out | victorious>successful | bewildered>puzzled,baffled,perplexed | substantial>big,huge,filling,hearty | elderly>aged | located>discovered | selected>picked | anxious>nervous,scared | struck>bumped,crashed into | entrance>door,entry,doorway | thrilled>delighted,happy,overjoyed,pleased | deceived>fooled,cheated | genuine>authentic | untidy>scruffy | peered>peeked,peeped,gazed | purchased>got,paid for | error>slip-up | sudden>surprising,abrupt | invisible>unseen,hidden | unreliable>untrustworthy,dodgy | annual>once-a-year`,
    opposite: `hot>cool,chilly,freezing | awake>sleeping | clean>filthy,muddy,grubby,mucky | loud>soft,faint,gentle,low | wet>bone dry | dark>bright | open>close | old>modern,brand-new,brand new | pushed>dragged,tugged | fast>sluggish | soft>firm,solid | happy>unhappy,miserable,gloomy,upset | good>awful,horrible,yucky,terrible,disgusting,revolting,gross,nasty | big>little,tiny,mini | noisy>silent,quiet,calm,peaceful | home>out | near>away from
      thick>runny,watery | top>lowest | sink>rise | laughed>wept,sobbed | thin>plump,chubby | young>elderly,aged | on>below,beneath,underneath | sweet>sour,unsweetened | poor>wealthy | caught>missed | start>end,stop | ugly>pretty,lovely,gorgeous,good-looking | right>mistaken,incorrect | busy>empty,calm,deserted | cool>hot | shut>ajar | dry>damp,soggy | whispers>yells,screams,shouts out | more>not as much | little>big,huge,enormous,giant,massive | straight>curvy,curved,winding,bent,twisty,windy
      strong>feeble | wide>thin | easy>hard,tricky,tough | arrived>departed,went | brave>timid,scared,frightened,afraid,fearful | whispered>yelled,screamed,called out | sharp>dull | saved>wasted,used | loose>firm | many>hardly any,not many | agreed>argued | rise>go down,sink | lower>lift,hoist,put up | cruel>gentle,nice,good | melt>harden | front>rear,back | true>made-up,made up,fake,untrue | appeared>disappeared | trusted>mistrusted,distrusted | narrow>broad | tidy>untidy | mended>smashed,ruined,wrecked,damaged | hates>likes,adores,enjoys
      entrance>way out | lowered>lifted,hoisted | cheeky>well-behaved,good,respectful | guilty>blameless | sold>purchased | cheap>dear,costly,pricey | foolish>sensible,clever,smart,good | packed>unpacked | bigger>littler,tinier | dangerous>harmless,secure | cowardly>courageous,bold,fearless | friendly>mean,rude,unkind,nasty,grumpy | shouted>said softly | lucky>unfortunate | politely>impolitely | dirty>spotless | gentle>harsh | healthy>ill,unhealthy,dying,dead,wilted | bored>excited | shared>kept to herself,hogged | difficult>simple,easy | slowly>fast,rapidly,swiftly,speedily | polite>impolite,bad-mannered,cheeky
      ordinary>extraordinary,odd,amazing | generous>mean,greedy,stingy | accepted>rejected,declined,turned down | victory>loss | praised>told off,punished,growled at | correct>incorrect,false | upper>bottom | gloomy>light,sunny,cheerful | cautious>reckless,daring | distant>near,close | expensive>inexpensive | calm>restless,wild,noisy,rowdy | absent>here,there,at school | confident>nervous,shy,worried | forbidden>permitted | sturdy>weak,rickety,wobbly,shaky | permitted>forbade,prohibited,stopped | cheerful>sad,unhappy,gloomy | clear>dirty,muddy,murky | ancient>new,brand-new,brand new | humble>proud,arrogant,vain,bragging
      increased>decreased,shrank,lessened | relaxed>nervous,worried,anxious,stressed | temporary>lasting | foolish>clever,wise,smart | slack>taut | departed>came | wealthy>penniless | major>small,little | frozen>thawed,defrosted,melted | revealed>kept,concealed | entrance>way out | bare>packed | graceful>awkward | plain>decorated,patterned,colourful,sparkly | joyful>sad,mournful,unhappy,gloomy | tightened>undid,opened,unscrewed | different>similar,same,identical | flexible>rigid,hard,inflexible | maximum>smallest,lowest | certain>uncertain,doubtful,not sure | hostile>friendly,kind,nice | exterior>inside | rose>fell,dropped,sank | hid>found,revealed,uncovered | empty>packed,crowded,busy | tallest>smallest,littlest | stop>start | landed>lifted off | vanish>reappear | remained>went,vanished | plenty>not much,not enough,hardly any`,
  };
  const table = text => Object.fromEntries(text.split(/ \| |\n/).map(x => x.trim().split('>')).map(([w, list]) => [w, list.split(',')]));
  const parts = l => l.split(' :: '), wordOf = l => l.match(/\*(\w+)/)[1].toLowerCase();
  const near = new Map(NEAR.map(l => l.split(' :: ')));
  // The first sentences get the nearer wrong choices, at the place of the two that were about something else. What is the opposite stays
  LANGUAGE_DATA_3.context.forEach(level => level.forEach((l, i) => {
    const [sentence, choices, clue] = parts(l), more = near.get(wordOf(sentence)), list = choices.split(' | '), others = list.filter(c => c.endsWith('/t') || c.includes('=')).sort((a, b) => b.includes('=') - a.includes('='));
    if (more) level[i] = [sentence, [list[0], list.find(c => c.endsWith('/o')) ?? others[0], ...more.split(' | ')].join(' | '), clue].join(' :: ');
  }));
  const again = AGAIN.map(l => { const [, word, rest] = l.match(/^(\w+): (.*)$/), [sentence, clue] = parts(rest); return { word, sentence, clue }; });
  const text = new Map(LANGUAGE_DATA_3.context.flatMap((level, i) => level.map(l => [wordOf(l), { line: l, level: i + 1 }])));
  // A word that the child has met on another day, in its second sentence. said: the sentences of the last weeks (state.said), today: those of today. Nothing when there is none
  function next(rng, said, today = []) {
    const met = again.filter(({ word, sentence }) => { const first = parts(text.get(word).line)[0].replace('*', ''); return said.includes(first) && !today.includes(first) && ![...said, ...today].includes(sentence.replace('*', '')); });
    if (!met.length) return null;
    const { word, sentence, clue } = LANGUAGE.tools.oneOf(rng, met), { line, level } = text.get(word), [right, ...wrong] = parts(line)[1].split(' | ').map(c => c.split(/=|\/[ot]$/)[0].trim());
    const { choose, cap } = LANGUAGE.tools;
    return { topic: 'mt_6-MYToNZ39', name: 'context', level, text: `You have met this word before. What does “${word}” mean?`, picture: '', sentence, ...choose(rng, [{ text: right }, ...wrong.map(w => ({ text: w, slip: `Read it with “${w}”. That does not go with the clue “${clue}”.` }))]),
      steps: [`The clue is “${clue}”.`, `So “${word}” means “${right}”.`], keys: [sentence.replace('*', '')] };
  }
  return { again, near, next, answers: { same: table(ANSWERS.same), opposite: table(ANSWERS.opposite) } };
})();
if (typeof module !== 'undefined') module.exports = LANGUAGE_AGAIN;
