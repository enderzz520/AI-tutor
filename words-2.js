// More spelling words, after the 100 of words.js: [year, name, title, looks, tip, asks, words].
// title, looks and tip are for the page that teaches the sound: three lines of [when, example], and one sentence that is shown again after a mistake.
// [ ] marks the letters that the group is about. asks: "which spelling?": the word, then two wrong ways to fill the marked place.
// words: one on a line, "word|sentence". The sentence must fit no other word, and it has the word once. A word may only be here once, and not in words.js.
// The words are stored by their own letters, so a word may never change once a child has practised it. Add new ones anywhere: the order only says what comes first.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./words.js'));
const MORE_WORDS = [
  // ---------- Year 1, to look back ----------
  [1, 'sh, ch, th', 'Two letters, one sound', [['sh, as in', '[sh]ip'], ['ch, as in', '[ch]in'], ['th, as in', '[th]in']], 'Two letters work as a team here: sh, ch or th.', ['fi[sh] ch th', 'lun[ch] sh th'], `
[sh]ip|The pirates sailed away on their big ship.
[sh]op|A baker sells bread in a bread shop.
fi[sh]|A fish swims with its fins and tail.
[ch]in|Milk ran down from his lips to his chin.
lun[ch]|At noon I eat my sandwich for lunch.
ba[th]|The muddy dog had a bath with bubbles.
[th]in|The fat book is heavy, and the thin book is light.`],
  [1, 'ck, k', 'The k sound at the end', [['ck after one short vowel', 'du[ck]'], ['k after another letter like l, n, r or s', 'mil[k]'], ['ck again: hear the short o', 'so[ck]']], 'After one short vowel, the k sound is ck. After another letter, it is k.', ['du[ck] k c', 'mil[k] ck c'], `
du[ck]|The duck said quack and swam on the pond.
so[ck]|There is a hole in my woolly sock, so my toe sticks out of my shoe.
ki[ck]|In soccer you kick the ball with your foot.
bla[ck]|A zebra has black and white stripes.
mil[k]|The kitten drinks milk from a bowl.
des[k]|The teacher sits at her desk to mark our work.
tru[ck]|The big truck carried ten tonnes of sand.`],
  [1, 'ng, nk', 'Sounds made in your nose', [['ng, as in', 'ki[ng]'], ['nk: you hear a k at the end', 'pi[nk]'], ['ng again', 'lo[ng]']], 'Listen for a k at the end. If you hear it, write nk. If not, write ng.', ['ki[ng] nk n', 'dri[nk] ng nck'], `
ki[ng]|The king wore a gold crown on his head.
si[ng]|The choir will sing us a song.
lo[ng]|A giraffe has a very long neck.
pi[nk]|Mix red and white paint to make pink.
dri[nk]|I was thirsty, so I had a drink of water.
ba[nk]|Dad keeps his money in the bank.
swi[ng]|Two chains hold up the seat of a swing. I go higher and higher!`],
  [1, 'ff, ll, ss, zz', 'Double letters at the end', [['ff after a short vowel', 'sni[ff]'], ['ll after a short vowel', 'be[ll]'], ['ss and zz too', 'dre[ss]']], 'After one short vowel, f, l, s and z are often doubled at the end.', ['be[ll] l le', 'dre[ss] s sse'], `
o[ff]|Please turn the TV off and go to bed.
hi[ll]|Jack rolled all the way down the grassy hill.
be[ll]|Ding dong! The school bell rang.
dre[ss]|Ruby wore a red dress to the party.
gra[ss]|Cows and sheep eat green grass.
bu[zz]|A cat says meow, and a bee says buzz.
sni[ff]|I have a runny nose, so I sniff all day. Get me a tissue!`],
  [1, 'two sounds at the start', 'Two sounds at the start', [['Say both sounds: f, r', '[fr]og'], ['c, r', '[cr]ab'], ['d, r', '[dr]um']], 'Say the start slowly. Write a letter for each of the two sounds.', ['[fr]og f fw', '[dr]um jr d'], `
[fr]og|The green frog went ribbit and jumped into the pond.
[cr]ab|A crab walks sideways and can pinch your toe.
[pl]ug|Pull the plug and the bath water runs out.
[fl]ag|The Australian flag has stars on it.
[sw]im|Ducks can swim, but chickens cannot.
[dr]um|Hit the drum with two sticks. Bang, bang!
[gr]in|A big grin was on his happy face.`],
  [1, 'two sounds at the end', 'Two sounds at the end', [['Say both sounds: n, d', 'ha[nd]'], ['s, t', 'ne[st]'], ['m, p', 'ju[mp]']], 'Say the end slowly. Write a letter for each of the two sounds.', ['ne[st] s sd', 'ju[mp] p nmp'], `
ha[nd]|You have five fingers on each hand.
ju[mp]|A kangaroo can jump over a fence.
te[nt]|We slept in a tent when we went camping.
ne[st]|The bird laid three eggs in her nest.
lo[st]|I looked everywhere for my hat, but it was lost.
gi[ft]|A present is also called a gift.
he[lp]|The box was too heavy, so I asked Dad for help.`],
  [1, 'wh, qu', 'wh and qu', [['wh in many question words', '[wh]en'], ['wh in some other words', '[wh]ale'], ['q is nearly always followed by u', '[qu]een']], 'The w sound can be wh. The kw sound is qu.', ['[qu]een q kw', '[wh]ale w hw'], `
[wh]en|Tell me when it is time to go.
[wh]ich|Here are two hats. Tell me which one you like best.
[wh]eel|A unicycle has only one wheel.
[wh]ale|The blue whale is the biggest animal in the sea.
[qu]ick|Be quick or we will be late for the bus!
[qu]een|The king and the queen sat on two thrones.
[wh]isper|In the library we whisper so nobody can hear.`],
  [1, 'words we see every day', 'Words we see every day', [['s says z', 'w[as]'], ['ey says ay', 'th[ey]'], ['a silent e that does nothing', 'hav[e]']], 'These words do not follow the sounds. Look at the odd part and say it aloud.', ['th[ey] ay ei', 's[aid] ed ead'], `
w[as]|Yesterday it was raining, but today it is sunny.
th[ey]|My cousins said they will visit us on Sunday.
hav[e]|Spiders have eight legs.
c[ome]|I called my dog to come back to me.
s[ome]|I ate some of the grapes, but not all of them.
s[aid]|“I am hungry,” said the bear.
[one]|A unicorn has only one horn.`],
  // ---------- Year 2 ----------
  [2, 'ai, ay', 'The long a sound: ai or ay', [['ai in the middle of a word', 'p[ai]nt'], ['ay at the end of a word', 'st[ay]'], ['ai again, in the middle', 'sn[ai]l']], 'Long a in the middle is often ai. At the end it is ay.', ['sn[ai]l ay a', 'st[ay] ai a'], `
p[ai]nt|Dip your brush in the blue paint.
sn[ai]l|A snail carries its shell on its back.
ch[ai]n|The bike chain was oily and black.
w[ai]t|You must wait for your turn on the slide.
st[ay]|Please do not go. I want you to stay with me.
spr[ay]|A skunk will spray you with something very smelly.
birthd[ay]|I blew out seven candles on my birthday.`],
  [2, 'a_e', 'The long a sound: a and silent e', [['The e at the end makes a say its name', 'g[a]m[e]'], ['Only one letter goes between a and e', 'sh[a]d[e]'], ['The e itself is silent', 'br[a]v[e]']], 'A silent e at the end makes the a say its name.', ['sh[ade] aid ayd', 'g[ame] aim aym'], `
g[ame]|Chess is a board game for two players.
sh[ade]|Your shadow is dark, and under a tree it is cool in the shade.
br[ave]|The brave firefighter ran into the smoke.
sp[ace]|The rocket flew into space, past the moon.
sh[ake]|Wet dogs shake to get the water off.
mist[ake]|I spelt a word wrong, but I fixed my mistake.
aw[ake]|I could not sleep. I was awake all night.`],
  [2, 'ee', 'The long e sound: ee', [['ee in the middle of a word', 'sw[ee]t'], ['ee at the end of a word', 'tr[ee]'], ['ee in a longer word', 'betw[ee]n']], 'In these words, long e is spelt with a double e.', ['str[ee]t ea e', 'ch[ee]se ea ie'], `
tr[ee]|The possum climbed up the tall gum tree.
w[ee]k|There are seven days in a week.
sw[ee]t|Honey tastes sweet and sticky.
str[ee]t|There are ten houses on our side of the street.
ch[ee]se|Mice love a yellow piece of cheese.
asl[ee]p|Shh! The baby is asleep in her cot.
betw[ee]n|The ham goes between two slices of bread.`],
  [2, 'ea', 'The long e sound: ea', [['ea in the middle of a word', 'dr[ea]m'], ['ea at the start', '[ea]st'], ['ea near the end', 'l[ea]f']], 'In these words, long e is spelt ea. You have to remember which words take it.', ['dr[ea]m ee e', 't[ea]cher ee ie'], `
dr[ea]m|Last night I had a dream that I could fly.
t[ea]m|Our soccer team has eleven players.
p[ea]ch|A peach is a soft fruit with fuzzy skin and a stone.
s[ea]t|Please sit in your seat and put on the belt.
l[ea]f|One brown leaf fell off the tree.
sp[ea]k|Your lips and your tongue help you to speak words.
t[ea]cher|Our teacher reads to the class every day.`],
  [2, 'igh', 'The long i sound: igh', [['Three letters, one sound', 'h[igh]'], ['There is often a t after it', 'f[igh]t'], ['The g and h are silent', 'br[igh]t']], 'The letters igh work as a team and say long i. The g and h are silent.', ['f[igh]t ih ig', 'br[igh]t ihg ig'], `
h[igh]|The kite flew so high that it looked tiny.
f[igh]t|The two dogs had a fight over a bone.
br[igh]t|The sun is so bright that I need sunglasses.
m[igh]t|Perhaps it will rain, and perhaps not. It might.
ton[igh]t|The sun has gone down, so tonight we will look at the stars.
midn[igh]t|The clock strikes twelve in the middle of the night. It is midnight.
fl[igh]t|Our plane was late, so the flight left at noon.`],
  [2, 'i_e, ie', 'The long i sound: i_e or ie', [['i, one letter, then a silent e', 't[i]m[e]'], ['ie at the end of a very short word', 'p[ie]'], ['i_e in a longer word', 'bes[i]d[e]']], 'A silent e at the end makes the i say its name.', ['sl[ide] ied yde', 'pr[ize] ise ighz'], `
t[ime]|The clock tells us the time.
pr[ize]|Emma won the race and got a gold cup as her prize.
sl[ide]|Climb the ladder and whoosh down the slide.
sh[ine]|The lamp is on, so its light will shine on my book.
bes[ide]|By my side means the same as beside me.
outs[ide]|The opposite of inside is outside.
p[ie]|Grandma baked an apple pie with a crust on top.`],
  [2, 'y at the end', 'When y is a vowel', [['Long i in very short words', 'sk[y]'], ['Long e at the end of longer words', 'funn[y]'], ['Long e again', 'part[y]']], 'At the end of a word, y can say long i, as in sky, or long e, as in funny.', ['sk[y] i igh', 'part[y] ee ie'], `
sk[y]|There was not one cloud in the blue sky.
wh[y]|I asked my sister why she was crying.
sp[y]|The spy wore dark glasses and followed him in secret.
funn[y]|The clown was so funny that we laughed.
mudd[y]|Take off your muddy boots before you come in.
part[y]|We played games and ate cake at the birthday party.
luck[y]|He found ten dollars! He was so lucky.`],
  [2, 'oa, ow', 'The long o sound: oa or ow', [['oa in the middle of a word', 'g[oa]t'], ['ow at the end of a word', 'thr[ow]'], ['ow at the end of a longer word', 'wind[ow]']], 'Long o in the middle is often oa. At the end it is often ow.', ['s[oa]p ow oo', 'wind[ow] oa oe'], `
g[oa]t|The goat has horns, and it ate my hat.
s[oa]p|Wash your hands with soap and water.
t[oa]st|I like butter and jam on my toast.
fl[oa]t|A stone will sink, but a cork will float.
thr[ow]|Catch and throw the ball with your friend.
wind[ow]|Open the window and let some fresh air in.
elb[ow]|Your arm bends at the elbow.`],
  [2, 'o_e', 'The long o sound: o and silent e', [['The e at the end makes o say its name', 'j[o]k[e]'], ['Only one letter goes between', 'r[o]p[e]'], ['ph, then o_e', 'ph[o]n[e]']], 'A silent e at the end makes the o say its name.', ['r[ope] oap owp', 'j[oke] oak owk'], `
j[oke]|Sam told a joke and everybody laughed.
r[ope]|The cowboy tied his horse up with a rope.
b[one]|The dog buried his bone in the garden.
br[oke]|I dropped the cup and it broke into bits.
gl[obe]|A globe is a round map of the world.
ph[one]|Mum’s phone is ringing. Please answer it.
al[one]|Everyone had gone, and he was all alone.`],
  [2, 'oo as in zoo', 'oo as in zoo', [['oo in the middle', 't[oo]th'], ['oo at the end', 'z[oo]'], ['oo in a longer word', 'ball[oo]n']], 'In these words the long oo sound is spelt with a double o.', ['br[oo]m ew ue', 'sch[oo]l ew u'], `
z[oo]|We saw lions and monkeys at the zoo.
t[oo]th|One tooth fell out, so there is a gap in my smile.
br[oom]|A witch rides through the sky on her broom.
sch[ool]|We learn to read and write at school.
r[oof]|Santa landed his sleigh on the roof of the house.
ball[oon]|The balloon went pop when I sat on it.
kangar[oo]|A kangaroo hops on two big back legs.`],
  [2, 'oo, oul', 'The short oo sound', [['oo in many words', 'g[oo]d'], ['oul in just three words', 'c[oul]d'], ['the same oul', 'sh[oul]d']], 'The short oo sound is oo in good. It is oul in could, would and should.', ['c[oul]d oo ul', 'f[oo]t ou ul'], `
g[oo]d|A hero is good, and a baddie is bad.
f[oo]t|He hopped on one foot.
w[oo]d|The table is made of wood from an old tree.
c[oo]k|Dad will cook the sausages on the barbecue.
c[oul]d|I wish I could fly like a bird.
w[oul]d|Mum asked, “What would you like to eat?”
sh[oul]d|You should always wear a helmet on your bike.`],
  [2, 'ew, ue', 'The long oo sound: ew or ue', [['ew, often at the end', 'ch[ew]'], ['ue, also at the end', 'bl[ue]'], ['ew when it already happened', 'thr[ew]']], 'At the end of a word, long oo can be ew or ue. You have to remember which one.', ['ch[ew] ue oo', 'gl[ue] ew oo'], `
ch[ew]|You chew gum for a long time, but you do not swallow it.
bl[ue]|Mix blue and yellow paint to make green.
gl[ue]|Stick the paper down with glue.
tr[ue]|Is that story true or did you make it up?
thr[ew]|Today I throw the ball. Yesterday I threw it.
cl[ue]|The detective found a clue: a muddy footprint.`],
  [2, 'u_e, ew, ue: yoo', 'When it says yoo', [['u, one letter, then a silent e', 'c[u]b[e]'], ['ew at the end', 'n[ew]'], ['ue at the end', 'resc[ue]']], 'You hear yoo, like the name of the letter u. It is often u with a silent e. At the end it can be ew or ue.', ['h[uge] ewj uje', 'c[ute] ewt oot'], `
[use]|You can use a towel to dry your hair.
c[ute]|The baby penguin is so cute that everyone says aww.
h[uge]|The elephant was so huge that it filled the garage.
exc[use]|Say excuse me when you want to get past.
f[ew]|There were not many cakes, only a few.
n[ew]|My old shoes were too small, so I got new ones.
resc[ue]|The lifeguard swam out to rescue the boy.`],
  [2, 'ou', 'The ow sound: ou', [['ou in the middle of a word', 'm[ou]th'], ['ou at the start', '[ou]t'], ['ou before n and d', 'gr[ou]nd']], 'In the middle of a word, the ow sound is often ou.', ['m[ou]th ow aw', 'gr[ou]nd ow oo'], `
l[ou]d|The music was so loud that I covered my ears.
m[ou]th|Open your mouth wide so the dentist can see.
sh[ou]t|If you whisper I cannot hear you, but if you shout you hurt my ears.
gr[ou]nd|The rocket took off from the ground and went up into the air.
r[ou]nd|A ball is round, and a box is square.
f[ou]nd|I lost my key, but Dad found it in the car.
m[ou]ntain|Mount Everest is the tallest mountain in the world.`],
  [2, 'ow as in cow', 'The ow sound: ow', [['ow at the end of a word', 'c[ow]'], ['ow before n or el', 't[ow]n'], ['ow before er', 'fl[ow]er']], 'At the end, or before n, el or er, this sound is often ow.', ['t[ow]n ou aw', 'fl[ow]er ou aw'], `
c[ow]|A cow says moo and gives us milk.
d[ow]n|What goes up must come down.
t[ow]n|Our town has one school and three shops.
cr[ow]n|The king has a gold crown with jewels.
fl[ow]er|A bee landed on the yellow flower.
sh[ow]er|I sing in the shower while I wash my hair.
t[ow]el|Dry yourself with a towel after your swim.`],
  [2, 'oi, oy', 'The oy sound: oi or oy', [['oi in the middle of a word', 'p[oi]nt'], ['oy at the end of a word', 't[oy]'], ['oi again, in the middle', 'n[oi]se']], 'In the middle this sound is oi. At the end it is oy.', ['n[oi]se oy oe', 'ann[oy] oi oye'], `
b[oi]l|Is the water hot enough for tea? Wait for it to boil.
p[oi]nt|I put up one finger to point at the moon.
n[oi]se|The drums make a lot of noise.
j[oi]n|Would you like to join our club?
sp[oi]l|Food will go bad and spoil if it is not in the fridge.
t[oy]|My little brother broke his toy car.
ann[oy]|Flies annoy the horse, so it flicks its tail.`],
  [2, 'ar', 'ar as in star', [['ar at the end', 'st[ar]'], ['ar in the middle', 'p[ar]k'], ['ar in a longer word', 'c[ar]pet']], 'The letters ar work together. In Australia we do not hear the r.', ['p[ar]k ah a', 'st[ar] ah a'], `
st[ar]|I saw a star twinkle in the night sky.
p[ar]k|A playground is often in a big, green park.
st[ar]t|Ready, set, go! That is how we start a race.
sh[ar]p|Be careful, because the knife is very sharp.
d[ar]k|Turn on a torch when it is dark.
m[ar]ket|We buy fruit and fish at the market.
c[ar]pet|The carpet on the floor is soft and thick.`],
  [2, 'or, ore', 'The or sound: or or ore', [['or in the middle', 'f[or]k'], ['or before se', 'h[or]se'], ['ore at the end', 'm[ore]']], 'In the middle this sound is often or. At the end it can be ore.', ['f[or]k aw au', 'bef[ore] or aw'], `
f[or]k|Eat your peas with a knife and fork.
h[or]se|The cowboy rode a brown horse.
n[or]th|The opposite of south is north.
c[or]ner|A square has a point at each corner.
m[ore]|One biscuit is not enough. May I have one more?
bef[ore]|Wash your hands before you eat, not after.
sc[ore]|The final score was three goals to two.`],
  [2, 'aw, au', 'The or sound: aw or au', [['aw at the end of a word', 's[aw]'], ['aw before n', 'y[aw]n'], ['au in the middle', 'astron[au]t']], 'This sound is often aw at the end of a word or before n. In the middle it can be au.', ['y[aw]n or au', 'cl[aw] or au'], `
s[aw]|I see a snake now, and last week I saw one too.
dr[aw]|Get your pencils and draw a picture of a cat.
str[aw]|Sip your juice through a straw.
cl[aw]|A crab has a big claw on each front leg.
y[aw]n|I opened my mouth in a big yawn, because I was sleepy.
l[aw]n|Dad mows the lawn when the grass gets long.
astron[au]t|The astronaut went to the moon in a rocket.`],
  [2, 'air, are, ear', 'The air sound', [['air', 'ch[air]'], ['are', 'squ[are]'], ['ear in a few words', 'b[ear]']], 'The air sound has three spellings: air, are and ear.', ['squ[are] air ear', 'ch[air] are ear'], `
ch[air]|A chair has four legs and a back, and one person can sit on it.
h[air]|I brush my hair in the morning.
st[air]s|Go up the stairs, one step at a time, to the top floor.
squ[are]|A square has four equal sides.
sh[are]|Break the cookie in two and share it with me.
b[ear]|The brown bear slept all winter in its cave.
w[ear]|You must wear a hat in the sun.`],
  [2, 'er at the end', 'er at the end', [['A soft sound at the end', 'sist[er]'], ['er after a double letter', 'butt[er]'], ['er again', 'wint[er]']], 'The soft uh sound at the end of a word is often er.', ['sist[er] a ar', 'spid[er] ar or'], `
sist[er]|My sister is a girl in Year 5.
wint[er]|It is cold in winter, so we light the fire.
spid[er]|The spider made a web in the corner.
fing[er]|She wears a ring on her finger.
riv[er]|Water runs down from the hills in a long river to the sea.
butt[er]|Spread some butter on your bread.
ladd[er]|Dad climbed the ladder to fix the roof.`],
  [2, 'ir, ur', 'The er sound: ir or ur', [['ir', 'g[ir]l'], ['ur', 'h[ur]t'], ['ir and ur are both in the middle', 'sh[ir]t']], 'ir and ur sound the same. You have to remember which one each word takes.', ['g[ir]l ur er', 'p[ur]ple ir er'], `
g[ir]l|Ruby is the only girl in a family of boys.
sh[ir]t|He did up the buttons on his shirt.
th[ir]d|She came after first and second, so she was third.
d[ir]ty|My hands are dirty from the mud.
b[ur]n|Do not touch the hot stove or you will burn your hand.
h[ur]t|Ouch! That really hurt.
p[ur]ple|Mix red and blue paint to make purple.`],
  [2, 'ear, eer', 'The ear sound: ear or eer', [['ear in many words', 'y[ear]'], ['eer in a few words', 'ch[eer]'], ['ear again', 'b[ear]d']], 'This sound is ear in most words and eer in a few.', ['y[ear] eer ere', 'ch[eer] ear ere'], `
n[ear]|Far is the opposite of near.
f[ear]|He is afraid of nothing. He knows no fear at all.
y[ear]|There are twelve months in a year.
cl[ear]|You cannot see through mud, but you can see through clear glass.
b[ear]d|Santa has a long white beard.
ch[eer]|The crowd gave a loud cheer when we won.
d[eer]|A deer has long legs, and some have antlers.`],
  [2, 'all, al', 'all and al', [['all at the end', 'b[all]'], ['al at the start has only one l', '[al]so'], ['all again', 'sm[all]']], 'At the end write all. At the start of a longer word write al, with one l.', ['sm[all] orl al', '[al]so all or'], `
b[all]|Kick the round ball into the net.
sm[all]|An ant is small, and an elephant is big.
w[all]|Humpty Dumpty sat on a wall.
f[all]|Hold on tight so you do not fall.
[al]ways|I brush my teeth every single night. I always do it.
[al]so|I play soccer, and I also play cricket.
[al]most|I nearly won. I was almost first.`],
  [2, 'wa', 'a after w', [['After w, the a often says o', 'w[a]nt'], ['It says o after sw too', 'sw[a]n'], ['And in a longer word', 'w[a]llet']], 'After w, the short o sound is spelt with an a.', ['w[a]nt o u', 'sw[a]n o u'], `
w[a]nt|I am full, so I do not want any more food.
w[a]sh|Use soap when you wash your hands.
sw[a]n|A swan is a big white bird with a long neck.
w[a]sp|A wasp looks like a bee, and it stings.
sw[a]p|I will swap my apple for your banana.
w[a]llet|Dad keeps his cards and money in his wallet.
sw[a]llow|Chew your food well, then swallow it.`],
  [2, 'o that says u', 'o that says u', [['o before th', 'm[o]ther'], ['o before n', 'm[o]nkey'], ['o before v', 'l[o]ve']], 'In these words the short u sound is spelt with an o.', ['m[o]nkey u a', 'l[o]ve u a'], `
l[o]ve|I love my dog so much that I hug him every day.
m[o]ther|My mum is my mother, and my dad is my father.
br[o]ther|My brother is a boy who is older than me.
an[o]ther|That biscuit was yummy. May I have another one?
m[o]ney|We need money to pay for the tickets.
m[o]nkey|The monkey ate a banana and swung by its tail.
n[o]thing|The box was empty. There was nothing in it.`],
  [2, 'es', 'More than one: add es', [['es after x', 'fox[es]'], ['es after sh and ch', 'dish[es]'], ['es after s', 'bus[es]']], 'After s, x, sh and ch we add es. You can hear one more beat.', ['fox[es] s is', 'lunch[es] s is'], `
box[es]|The toys are packed in cardboard boxes.
fox[es]|Two red foxes ran after the chickens.
bus[es]|Three school buses were parked at the stop.
dish[es]|After dinner I wash the dirty dishes.
wish[es]|The genie gave him three wishes.
lunch[es]|Mum packs one lunch for me and one for my sister. She packs two lunches.
glass[es]|Grandpa cannot read without his glasses.`],
  [2, 'double, then ing or ed', 'Double the last letter', [['One short vowel, one last letter: double it', 'si[tt]ing'], ['The same before ed', 'sto[pp]ed'], ['The word was swim, now it is', 'swi[mm]ing']], 'One short vowel and one last letter: double it. Two last letters, as in jump: just add ing or ed.', ['si[tt]ing t te', 'sto[pp]ed p ppp'], `
si[tt]ing|I stand up when I am tired of sitting.
swi[mm]ing|We went swimming in the pool.
cla[pp]ing|Everyone was clapping their hands after the show.
di[gg]ing|The dog is digging a hole in the sand.
sto[pp]ed|Yesterday the bus stopped at the red light.
hu[gg]ed|Mum gave me a hug. She hugged me with both arms.
dro[pp]ed|Oh no! I dropped my ice cream on the ground.`],
  [2, 'drop the e', 'Drop the e', [['ride: the e goes before ing', 'rid[ing]'], ['bake: only one e before d', 'bak[ed]'], ['hope: one p, because o says its name', 'hop[ing]']], 'If a word ends in a silent e, take the e off before ing or ed.', ['rid[ing] eing deing', 'bak[ed] eed ked'], `
rid[ing]|Emma is riding her horse.
smil[ing]|She is happy, and her mouth is smiling.
hop[ing]|I hope to win. I am hoping for first prize.
writ[ing]|I am writing a letter with my new pen.
danc[ed]|The band played and we danced to the music.
bak[ed]|Yesterday Dad baked bread in the oven.
chas[ed]|Yesterday the dog chased the cat up a tree.`],
  [2, 'y to i', 'Change y to i', [['A letter like r, then y: change y to i', 'carr[ied]'], ['The same for more than one', 'pupp[ies]'], ['And when he, she or it does it', 'fl[ies]']], 'If a letter that is not a vowel comes before y, change y to i, then add es or ed.', ['pupp[ies] ys yes', 'carr[ied] yed yd'], `
carr[ied]|The bag was heavy, so Dad carried it for me yesterday.
tr[ied]|I tried on five hats before I found one that fits.
cop[ied]|Yesterday he copied my drawing. He did one just the same.
hurr[ied]|We were late, so we hurried to school.
fl[ies]|A fish swims, a horse runs, and a bird flies in the air.
pupp[ies]|One puppy is cute, but six puppies are a lot of work.
part[ies]|I went to two birthday parties on Saturday.`],
  [2, 'double in the middle', 'Double letters in the middle', [['A double letter after a short vowel', 'di[nn]er'], ['Clap it: kit, ten', 'ki[tt]en'], ['The same in', 'pi[ll]ow']], 'After a short vowel, the letter in the middle is often doubled.', ['ki[tt]en t dd', 'pi[ll]ow l w'], `
di[nn]er|We eat dinner at six in the evening.
ki[tt]en|A baby cat is called a kitten.
pi[ll]ow|I rest my head on a pillow in bed.
je[ll]y|The red jelly wobbled on the plate.
ca[rr]ot|A carrot is orange, and rabbits like it.
hi[pp]o|The word hippopotamus is so long that we just say hippo.
bu[bb]le|I blew one big soapy bubble.`],
  [2, 'le', 'le at the end', [['le after two letters', 'app[le]'], ['le after a double letter', 'pudd[le]'], ['le after another letter', 'jung[le]']], 'The ul sound at the end of a word is often le.', ['tab[le] el ul', 'jung[le] el al'], `
app[le]|A red apple fell on his head.
tab[le]|Put the plates on the table for dinner.
cand[le]|I put a match to the candle, and the wax melted.
bott[le]|The baby drinks milk from a bottle.
pudd[le]|After the rain I splashed in a puddle on the path.
jung[le]|Tigers and monkeys live in the jungle.
turt[le]|A turtle has a hard shell and swims in the sea.`],
  [2, 'kn, wr, mb', 'Letters you cannot hear', [['silent k before n', '[kn]ife'], ['silent w before r', '[wr]ong'], ['silent b after m', 'thu[mb]']], 'Some letters are silent: the k in kn, the w in wr and the b in mb.', ['[kn]ock n nk', 'thu[mb] m me'], `
[kn]ife|Cut the bread with a sharp knife.
[kn]ock|Please knock on the door before you come in.
[kn]ot|There is a knot in my shoelace and I cannot undo it.
[wr]ong|Two plus two is five? No, that is wrong.
[wr]ist|I wear my watch on my wrist.
thu[mb]|You have four fingers and a thumb on each hand.
cli[mb]|Monkeys can climb to the top of a tree.`],
  [2, 'two words in one', 'Two words in one', [['foot and ball', '[foot]ball'], ['sun and set', '[sun]set'], ['cup and cake', '[cup]cake']], 'Find the two small words and spell one at a time.', ['cup[cake] caik kake', 'rain[bow] boe bo'], `
foot[ball]|Which ball do you kick with your foot? A football!
sun[set]|In the morning there is a sunrise, and in the evening there is a sunset.
rain[bow]|After the rain we saw a rainbow with seven colours.
cup[cake]|A cupcake is a little cake in a paper cup.
bed[room]|My bed and my toys are in my bedroom.
sand[castle]|We built a sandcastle on the beach.
sea[weed]|A slimy green plant that grows in the sea is called seaweed.`],
  [2, 'short words with ’', 'Two words made short', [['not becomes n’t', "ca[n't]"], ['is becomes ’s', "it['s]"], ['are becomes ’re', "we['re]"]], 'The ’ goes where letters were taken out.', ["do[n't] nt 'nt", "we['re] r're re"], `
ca[n't]|A fish can swim, but it can't walk.
do[n't]|Please don't touch that! It is hot.
did[n't]|Did you eat my cake? No, I didn't eat it!
is[n't]|This sock isn't mine. It is yours.
it['s]|Take an umbrella, because it's raining.
we['re]|Hurry up! We are late, and we're going to miss the bus.
could[n't]|The box was so heavy that he couldn't lift it.`],
  [2, 'odd words 1', 'Words that break the rules', [['ie says short e', 'fr[ie]nd'], ['ai says short e', 'ag[ai]n'], ['ev-er-y: we hardly say the middle e', 'ev[e]ry']], 'Look for the odd part, say it the way it is written, then cover it and write.', ['fr[ie]nd e ei', 'ag[ai]n e ea'], `
fr[ie]nd|My best friend Max sits next to me.
ag[ai]n|That was fun! Let us do it again.
wa[ter]|Fish live in water.
ev[e]ry|I clean my teeth every single day.
on[ly]|I have only one cookie left.
d[oe]s|My cat purrs, but what noise does yours make?
v[er]y|An elephant is not just big. It is very big.`],
  [2, 'number words', 'Number words', [['silent u', 'fo[u]r'], ['four has a u, forty has none', 'f[or]ty'], ['v, not f', 'twel[ve]']], 'Say each part of the number word as you write it.', ['f[or]ty our aw', 'twel[ve] f v'], `
fo[u]r|A dog has four legs.
elev[en]|The number after ten is eleven.
twel[ve]|There are twelve eggs in a dozen.
fift[een]|Ten plus five is fifteen.
twen[ty]|You have ten fingers and ten toes, and that makes twenty.
f[or]ty|Four tens are forty.
hund[red]|Ten tens are one hundred.`],
  [2, 'time words', 'Words about time', [['ay in day words', 'tod[ay]'], ['one m, two r’s', 'tomo[rr]ow'], ['ute says it', 'min[ute]']], 'Break a long word into beats and spell one beat at a time.', ['tomo[rr]ow r rw', 'min[ute] it et'], `
to[day]|Yesterday was Monday, so today is Tuesday.
tomo[rr]ow|Go to sleep now, because tomorrow is a school day.
yest[er]day|My birthday was yesterday, so today I have no cake left.
mor[n]ing|The sun comes up in the morning.
min[ute]|There are sixty seconds in one minute.
mon[th]|January is the first month of the year.
[h]our|There are sixty minutes in one hour.`],
  [2, 'same sound 1', 'Same sound, different word: there, their', [['a place: here and there', 'th[ere]'], ['it belongs to them', 'th[eir]'], ['they are', "th[ey're]"]], 'These words sound the same. there is a place, their means it belongs to them, they’re means they are.', ["th[ere] eir ey're", 't[oo] wo o'], `
th[ere]|Put the box over there, next to the door.
th[eir]|We love our puppy, and they love their kitten.
th[ey're]|My friends can't come, because they're both sick.
t[wo]|A bicycle has two wheels.
t[oo]|This hat is too big. It falls over my eyes.
[h]ere|Come over here and sit next to me.
h[ear]|Dogs can hear sounds with their ears that we cannot.`],
  [2, 'same sound 2', 'Same sound, different word: sea, see', [['the water', 's[ea]'], ['with your eyes', 's[ee]'], ['one side of you', 'r[igh]t']], 'These words sound the same. The sentence tells you which one to write.', ['s[ea] ee e', 'm[ea]t ee ete'], `
s[ea]|Ships sail across the deep blue sea.
s[ee]|I shut my eyes so I could not see a thing.
s[u]n|The sun is hot and shines all day.
s[o]n|The king and queen had a daughter and a son.
m[ea]t|Lions eat meat, not grass.
m[ee]t|I will meet you at the gate after school.
t[ai]l|The dog is happy and wags its tail.`],
  // ---------- Year 3 ----------
  [3, 'same sound 3', 'Same sound, different word: blew, blue', [['a colour', 'bl[ue]'], ['what the wind did', 'bl[ew]'], ['all of it', '[wh]ole']], 'Think about the meaning first, then choose the spelling.', ['bl[ew] ue oo', '[wh]ole h w'], `
bl[ew]|Yesterday the wind blew so hard that my hat flew off.
[kn]ew|He was sure of the answer. He knew it was ten.
h[o]l[e]|The rabbit ran down a hole in the ground.
[wh]ole|He ate the whole pizza, every bit of it.
fl[our]|We need flour, eggs and milk to bake a cake.
p[ear]|A pear is a green fruit with a round bottom.
p[air]|I bought a pair of shoes.`],
  [3, 'ph, gh', 'The f sound: ph or gh', [['ph at the start', '[ph]oto'], ['ph in the middle', 'dol[ph]in'], ['gh at the end', 'lau[gh]']], 'The f sound can be ph, and in a few words it is gh at the end.', ['dol[ph]in f gh', 'lau[gh] f ph'], `
ele[ph]ant|An elephant has a long trunk and big ears.
dol[ph]in|The dolphin jumped out of the sea and clicked at us.
[ph]oto|A photograph is called a photo for short.
al[ph]abet|There are 26 letters in the alphabet.
lau[gh]|The funny joke made us laugh.
rou[gh]|The bark felt rough, not smooth.
cou[gh]|Cover your mouth when you cough or sneeze.`],
  [3, 'ge, dge', 'The j sound at the end: ge or dge', [['dge after one short vowel', 'ju[dge]'], ['ge after a long vowel', 'pa[ge]'], ['ge after another letter', 'oran[ge]']], 'After one short vowel write dge. In most other words write ge.', ['ju[dge] ge j', 'pa[ge] dge j'], `
pa[ge]|Turn to the next page of your book.
ca[ge]|The bird got out of its cage and flew away.
lar[ge]|The shirts come in small, medium and large.
or[ange]|An orange is a round fruit, and you can make juice from it.
he[dge]|Dad cut the green hedge along our fence.
fri[dge]|Put the milk back in the fridge to keep it cold.
ju[dge]|In court, the judge wears a black robe and says who is right.`],
  [3, 'ce, ci, cy', 'When c says s', [['c before e', 'fa[ce]'], ['c before i', 'pen[ci]l'], ['c before y', 'bi[cy]cle']], 'The letter c says s when e, i or y comes after it.', ['fen[ce] se s', 'i[ce] se s'], `
fa[ce]|Wash your face, because you have jam on your nose.
i[ce]|Water turns into ice when it freezes.
mi[ce]|The cat ran after three little mice.
fen[ce]|The sheep got out through a gap in the fence.
prin[ce]|The king’s son is a prince.
[ce]real|Cornflakes are a kind of breakfast cereal.
bi[cy]cle|A tricycle has three wheels, and a bicycle has two.`],
  [3, 'ch as in school', 'When ch says k or sh', [['ch says k', 'e[ch]o'], ['ch says k again', 'stoma[ch]'], ['ch says sh', 'ma[ch]ine']], 'In some words ch says k, as in school. In a few it says sh, as in chef.', ['e[ch]o k ck', '[ch]ef sh s'], `
e[ch]o|I shouted in the cave and heard my echo.
stoma[ch]|I ate too much and now my stomach hurts.
[ch]emist|We buy medicine at the chemist.
an[ch]or|The sailors dropped the anchor to stop the ship.
[ch]ef|A cook in a restaurant is called a chef.
ma[ch]ine|The washing machine is full of dirty clothes.
para[ch]ute|She jumped out of the plane with a parachute.`],
  [3, 'ei, eigh', 'Long a the odd way: ei or eigh', [['eigh', 'w[eigh]'], ['eigh with a t', 'w[eigh]t'], ['ei', 'r[ei]ndeer']], 'In a few words long a is spelt ei or eigh.', ['w[eigh] aigh ey', 'r[ei]ndeer ay ey'], `
w[eigh]|Stand on the scales to weigh yourself.
w[eigh]t|An elephant has a weight of about five tonnes.
sl[eigh]|Jingle bells! Santa sits in his sleigh behind the reindeer.
[eigh]ty|Eight tens are eighty.
n[eigh]|The horse gave a loud neigh.
r[ei]ndeer|Rudolph is a reindeer with a red nose.
v[ei]l|The bride wore a white veil over her face.`],
  [3, 'ie, ei', 'Long e: ie or ei', [['ie in most words', 'f[ie]ld'], ['ei after c', 'c[ei]ling'], ['ei after c again', 'rec[ei]ve']], 'For long e, write i before e, but ei after c.', ['f[ie]ld ei e', 'c[ei]ling ie ee'], `
f[ie]ld|The cows stood in a grassy field.
p[ie]ce|May I have a piece of cake?
th[ie]f|The police caught the thief who stole the ring.
ch[ie]f|The boss of the fire station is called the fire chief.
sh[ie]ld|The knight had a sword and a shield.
c[ei]ling|A fly is walking upside down on the ceiling.
rec[ei]ve|I hope to receive a letter from Grandma in the mail.`],
  [3, 'ought, aught', 'ought and aught', [['ought', 'b[ought]'], ['aught', 'c[aught]'], ['The gh is silent in both', 'br[ought]']], 'ought and aught sound the same. Think of a team: bought and brought, caught and taught.', ['b[ought] aught ort', 'c[aught] ought ort'], `
b[ought]|Mum paid for the shoes that she bought.
br[ought]|He brought his pet lizard to school today.
f[ought]|Long ago, the knight fought a dragon with his sword.
c[aught]|He threw the ball and I caught it.
t[aught]|A teacher is a person who teaches. Last year mine taught me to read.`],
  [3, 'tion, sion', 'The shun sound: tion or sion', [['tion in most words', 'frac[tion]'], ['sion in some words', 'televi[sion]'], ['tion again', 'direc[tion]']], 'At the end, shun is nearly always tion. In television it is a softer sound, and it is sion.', ['frac[tion] shun sion', 'addi[tion] shon sion'], `
frac[tion]|One half is a fraction.
direc[tion]|We are lost. We went in the wrong direction.
addi[tion]|Three plus four is an addition problem.
inven[tion]|An inventor makes something new, and we call it an invention.
competi[tion]|A contest that you can win is also called a competition.
celebra[tion]|We had cake and balloons at the birthday celebration.
televi[sion]|TV is short for television.`],
  [3, 'ture, sure', 'ture and sure at the end', [['ture says chuh', 'crea[ture]'], ['sure says zhuh', 'trea[sure]'], ['ture again', 'adven[ture]']], 'The chuh sound at the end is often ture. The zhuh sound is sure.', ['crea[ture] cher chur', 'trea[sure] zher ture'], `
furni[ture]|Tables, chairs and beds are furniture.
adven[ture]|The pirates sailed off on an exciting adventure.
crea[ture]|A strange creature with six eyes came out of the spaceship.
mix[ture]|Mix the eggs with flour. Now pour the cake mixture into a pan.
fu[ture]|The time machine took us a hundred years into the future.
trea[sure]|The pirates dug up a chest of treasure.
mea[sure]|Use a ruler to measure how long the line is.`],
  [3, 'ous', 'ous at the end', [['ous at the end', 'fam[ous]'], ['after a whole word: danger', 'danger[ous]'], ['with an i before it', 'cur[ious]']], 'The us sound at the end of a describing word is spelt ous.', ['fam[ous] us uss', 'nerv[ous] us as'], `
fam[ous]|A star that everybody in the world knows is famous.
nerv[ous]|I felt nervous before my first swimming race.
danger[ous]|Do not play on the road. It is dangerous.
enorm[ous]|The dinosaur was enormous, as big as a house.
cur[ious]|The curious cat looked inside every box.
delic[ious]|Yum! This pizza is delicious.
jeal[ous]|He was jealous, because his sister got a puppy and he did not.`],
  [3, 'un, dis, mis', 'Beginnings that mean not or wrongly', [['un means not', '[un]fair'], ['dis can mean not', '[dis]like'], ['mis means wrongly', '[mis]behave']], 'Write un, dis or mis, then the whole word. Do not leave a letter out.', ['[dis]like dys des', '[mis]behave miss mes'], `
[un]lock|Use this key to unlock the door.
[un]fair|He got two lollies and I got none. That is unfair!
[un]kind|It is unkind to laugh at someone who is sad.
[dis]like|I like carrots. The opposite of like is dislike.
[dis]appear|The magician made the rabbit disappear.
[dis]honest|Telling lies is dishonest.
[mis]behave|Behave means to be good, and misbehave means to be naughty.`],
  [3, 're, pre', 'Beginnings: re and pre', [['re means again', '[re]fill'], ['re again', '[re]write'], ['pre means before', '[pre]school']], 're means again or back. pre means before.', ['[re]fill ree ri', '[pre]school pri pree'], `
[re]fill|My cup is empty. Please refill it.
[re]use|Use the jar once, wash it, and then reuse it.
[re]write|You write a story once. If it is messy, you rewrite it.
[re]move|Please remove your muddy shoes at the door.
[re]member|I will never forget. I will always remember.
[pre]school|My little sister is four, so she is still too young for school and goes to preschool.
[pre]tend|Let us pretend that we are pirates.`],
  [3, 'ful, less, ness', 'Endings: ful, less, ness', [['ful has only one l', 'colour[ful]'], ['less means without', 'fear[less]'], ['ness makes a naming word', 'dark[ness]']], 'ful means full of, but it has only one l. less and ness end in a double s.', ['beauti[ful] full fel', 'dark[ness] nes niss'], `
colour[ful]|A parrot has red, blue and green feathers. It is colourful.
beauti[ful]|The princess was the most beautiful girl in the land.
pain[ful]|I stood on a nail, and it was very painful.
care[less]|Someone who takes no care at all is careless.
fear[less]|The fearless girl held the snake. She was not scared at all.
dark[ness]|Light is the opposite of darkness.
kind[ness]|Thank you for your help and your kindness.`],
  [3, 'ly', 'Ending: ly', [['Add ly to the whole word', 'loud[ly]'], ['final and ly gives a double l', 'final[ly]'], ['angry: y turns to i first', 'angri[ly]']], 'Add ly to the whole word. If the word ends in y, change the y to i first.', ['final[ly] y ley', 'angri[ly] le ley'], `
sudden[ly]|It was quiet. Then suddenly there was a loud bang!
loud[ly]|He snored so loudly that he woke up the dog.
final[ly]|We waited for two hours, and finally the bus came.
real[ly]|Is that a real spider? Is it really alive?
gent[ly]|Pat the baby chick very gently.
happi[ly]|They lived happily ever after.
angri[ly]|A happy man sings happily, and an angry man shouts angrily.`],
  [3, 'able, ible', 'Endings: able and ible', [['able after a whole word', 'break[able]'], ['ible when it is not a whole word', 'terr[ible]'], ['ible again', 'poss[ible]']], 'Take the ending off. If a whole word is left, it is often able. If not, it is often ible.', ['break[able] ible abel', 'terr[ible] able ibel'], `
enjoy[able]|I enjoy the zoo. A day there is enjoyable.
break[able]|You can break an egg easily. It is very breakable.
comfort[able]|This chair hurts my back, but my bed is comfortable.
terr[ible]|The food was so terrible that we could not eat it.
horr[ible]|The rotten eggs had a horrible smell.
poss[ible]|Come as soon as possible!
invis[ible]|Nobody could see the invisible man.`],
  [3, 'odd plurals', 'More than one, the odd way', [['f turns to ves', 'kni[ves]'], ['oo turns to ee', 't[ee]th'], ['a new ending', 'child[ren]']], 'Some words do not just add s. The word itself changes.', ['kni[ves] fes vs', 't[ee]th ea oo'], `
kni[ves]|Put the knives and forks on the table.
shel[ves]|The library has shelves full of books.
loa[ves]|The baker baked ten loaves of bread.
t[ee]th|Brush your teeth before you go to bed.
f[ee]t|I have shoes on my feet.
g[ee]se|Ducks and geese swam on the lake.
child[ren]|Twenty children are in my class at school.`],
  [3, 'letters we hardly say', 'Letters we hardly say', [['choc-o-late', 'choc[o]late'], ['veg-e-ta-ble', 'veg[e]table'], ['fam-i-ly', 'fam[i]ly']], 'We say these words quickly and lose a vowel. Say every beat slowly when you spell.', ['fam[i]ly e u', 'choc[o]late a e'], `
choc[o]late|My ice cream is brown, because it is chocolate.
veg[e]table|A carrot is not a fruit. It is a vegetable.
fam[i]ly|There are five people in my family.
cam[e]ra|Take a photo with your camera.
int[e]resting|The book about bugs was so interesting that I read it twice.
sev[e]ral|More than two, but not very many, is called several.
temp[e]rature|The temperature today is 30 degrees.`],
  [3, 'or that says er', 'wor and ear: the er sound', [['After w, the er sound is or', 'w[or]k'], ['ear in some words', 'l[ear]n'], ['ear at the start', '[ear]th']], 'After w the er sound is or. In some words it is ear.', ['w[or]d er ur', 'l[ear]n er ur'], `
w[or]d|Look up each new word in the dictionary.
w[or]k|Mum drives to work at the hospital.
w[or]m|The bird pulled a long pink worm out of the ground.
w[or]ld|She sailed all the way around the world.
[ear]th|The moon goes around the earth.
l[ear]n|At school we learn to read and write.
[ear]ly|I woke up early, before the sun came up.`],
  [3, 'silent t, u, n, h', 'More silent letters', [['silent t after s', 'cas[t]le'], ['silent u after g', 'g[u]ess'], ['silent n after m', 'autum[n]']], 'Say the silent letter in your head when you write: cas-tle, is-land.', ['cas[t]le s c', 'g[u]ess h o'], `
cas[t]le|The king lives in a stone castle.
lis[t]en|Be quiet and listen to the music.
whis[t]le|The referee blew his whistle to stop the game.
i[s]land|An island has water all around it.
g[u]ess|I will not tell you the answer. You have to guess.
g[u]itar|He plays the guitar, and it has six strings.
autum[n]|After summer comes autumn.`],
  [3, 'Aussie spelling 2', 'How we spell in Australia', [['our, not or', 'flav[our]'], ['re, not er', 'cent[re]'], ['y in this word', 't[y]re']], 'In Australia we write our in flavour, re in centre, and a y in tyre and pyjamas.', ['flav[our] or er', 'cent[re] er ar'], `
flav[our]|Which ice cream flavour do you like, mint or vanilla?
harb[our]|The boats are safe in the harbour.
cent[re]|The bullseye is in the centre of the target.
theat[re]|We watched a play at the theatre.
lit[re]|I bought a one litre carton of milk.
t[y]re|My bike has a flat tyre.
p[y]jamas|I put on my pyjamas and got into bed.`],
  [3, 'odd words 2', 'More words that break the rules', [['bu says b', 'b[ui]ld'], ['the w is silent', 'ans[w]er'], ['u says i', 'b[u]sy']], 'Look for the odd part, say it the way it is written, then cover it and write.', ['b[ui]ld i iu', 'ans[w]er s c'], `
b[ui]ld|Birds build a nest out of sticks.
ans[w]er|I know the question, but not the answer.
b[u]sy|Mum has no time to play, because she is very busy.
s[u]gar|Lollies are sweet, because they have sugar in them.
s[ur]prise|Jump out and yell when she opens the door. It is a surprise party!
heart|Your heart pumps blood around your body.
m[in]us|Ten minus four is six.
thr[ough]|The train went through the tunnel.`],
  [3, 'two parts in time', 'Joining words and time words', [['some and times', 'some[times]'], ['al has one l', '[al]ready'], ['to, get, her', 'to[get]her']], 'Look for small words inside the long one.', ['[al]ready all or', 'to[get]her geth gete'], `
[al]ready|I am too late. The bus has already left.
some[times]|I often walk to school, but sometimes I ride my bike.
to[get]her|One plus one makes two. Add them together.
un[til]|Wait here until I come back.
dur[ing]|Please do not talk during the film.
how[ever]|I like dogs. However, I do not like their smell.
in[stead]|There was no milk, so I drank water instead.
alth[ough]|She played well, although she was tired.`],
  [3, 'er, or, ar: people', 'People who do things: er, or, ar', [['er in most words', 'farm[er]'], ['or in some words', 'doct[or]'], ['ar in a few words', 'begg[ar]']], 'A person who does something often ends in er. After t it is often or: doctor, actor.', ['doct[or] er ar', 'farm[er] or ar'], `
farm[er]|The farmer drives a tractor and keeps cows.
bak[er]|A person who makes bread is a baker.
danc[er]|The dancer spun around on her toes.
doct[or]|I had a sore ear, so Mum took me to the doctor.
act[or]|The actor plays a pirate in the film.
sail[or]|The sailor lives on a ship.
visit[or]|We have a visitor from Japan at our house.`],
  [3, 'x, ex', 'Words with ex', [['x says ks', 'e[x]tra'], ['c after x: you hear only one s', 'ex[c]ited'], ['x says gz', 'e[x]am']], 'Listen for ks or gz. It is often spelt x.', ['e[x]tra cks ks', 'e[x]plain ks cks'], `
e[x]tra|I was hungry, so I asked for an extra slice.
e[x]it|The way out is through the door marked exit.
e[x]pect|The sky is black, so I expect that it will rain.
e[x]plain|I do not understand. Can you explain it to me?
e[x]plore|An explorer is a person who likes to explore new places.
e[xc]ited|The dog was so excited that he ran in circles.
e[xc]ellent|Ten out of ten! That is excellent work.`],
  // ---------- a little of Year 4 ----------
  [4, 'ary, ory, ery', 'Endings: ary, ory, ery', [['ary', 'libr[ary]'], ['ory', 'hist[ory]'], ['ery', 'bak[ery]']], 'We hardly hear the vowel before ry. Say it slowly: li-bra-ry.', ['libr[ary] ery ory', 'fact[ory] ery ary'], `
libr[ary]|I borrowed three books from the library.
diction[ary]|Look up what the word means in a dictionary.
hist[ory]|In history we learn about people who lived long ago.
fact[ory]|Dad works in a factory where cars are made.
mem[ory]|An elephant never forgets, because it has a good memory.
bak[ery]|A baker works in a bakery.
batt[ery]|My torch does not work, because the battery is flat.`],
  [4, 'sc', 'sc that says s', [['sc at the start', '[sc]ience'], ['sc in the middle', 'mu[sc]le'], ['sc before i', '[sc]issors']], 'When e or i comes after sc, you often hear just s. Muscle does it too, before an l.', ['[sc]issors s c', 'mu[sc]le ss s'], `
[sc]ience|We did an experiment with a magnet in science.
[sc]issors|Cut the paper with scissors.
[sc]ent|A nice smell, like the smell of a rose, is called a scent.
mu[sc]le|When you bend your arm, a muscle goes hard and round.
a[sc]end|To ascend a mountain is to climb up it.`],
  [4, 'long words with double letters', 'Tricky double letters', [['two d’s, two s’s', 'a[dd]re[ss]'], ['two f’s', 'di[ff]icult'], ['two n’s', 'begi[nn]ing']], 'Remember which letter is doubled. Say it in a funny way: dif-fic-ult.', ['di[ff]icult f ph', 'begi[nn]ing n ne'], `
a[dd]ress|Write the name, street and town. That is the address.
di[ff]icult|This puzzle is not easy. It is very difficult.
begi[nn]ing|Start reading at the beginning, not at the end.
o[pp]osite|Up is the opposite of down.
su[cc]ess|We sold every cake. The stall was a big success.
a[cc]ident|I did not mean to break it. It was an accident.
disa[pp]oint|I promised to come, and I do not want to disappoint you.`],
  [4, 'words people get wrong', 'Words many people get wrong', [['There is a rat in it', 'sep[arat]e'], ['one c, two s’s', 'ne[cess]ary'], ['know is inside', '[know]ledge']], 'Find a trick for the hard part, like a rat in separate.', ['sep[a]rate e i', 'ne[cess]ary ces ccess'], `
sep[a]rate|Keep the red socks separate from the white ones.
ne[cess]ary|Something that you really need is necessary.
[know]ledge|She has read many books and has a lot of knowledge.
def[in]itely|I am a hundred per cent sure. It is definitely him.
exp[er]iment|In our science experiment, the volcano fizzed over.
gov[ern]ment|The government makes the laws of the country.
envir[on]ment|Land, air, water, plants and animals are all part of the environment.`],
  [4, 'cial, tial, cian', 'The sh sound in long words', [['cial', 'so[ci]al'], ['cian: a person', 'musi[ci]an'], ['ti', 'pa[ti]ent']], 'In long words, the sh sound can be ci, ce or ti.', ['musi[ci]an ti sh', 'pa[ti]ent ci sh'], `
musi[ci]an|A person who plays the violin is a musician.
magi[ci]an|A person who does magic tricks is a magician.
an[ci]ent|The ancient pyramids are thousands of years old.
o[ce]an|Whales swim in the deep ocean.
pa[ti]ent|A person who is sick in hospital is a patient.`],
];

// ---------- What teaches the first 100 words ----------
// The 20 groups of words.js say in which order those words come, and the records count by them, so they stay. But some of them put different sounds together
// (book is not like moon, cube is not like either). So the sounds are taught here: a word whose own group mixes sounds is taught with a group from above.
const FIRST_ELSEWHERE = {
  'oo as in zoo': 'm[oo]n sp[oo]n', 'oo, oul': 'b[oo]k', 'ew, ue': 'gr[ew]', 'u_e, ew, ue: yoo': 'c[ube]',
  ar: 'f[ar]m sh[ar]k g[ar]den', 'or, ore': 'st[or]m sh[or]t', ou: 'cl[ou]d h[ou]se', 'ow as in cow': 'br[ow]n', 'oi, oy': 'c[oi]n enj[oy]',
  'double, then ing or ed': 'jump[ed] ho[pp]ed ru[nn]ing', 'drop the e': 'mak[ing]', 'y to i': 'cr[ied]', 'ge, dge': 'bri[dge] ba[dge]', 'ce, ci, cy': '[c]ity [c]ir[c]le pen[c]il',
  'tion, sion': 'sta[tion] ques[tion] ac[tion]', 'ture, sure': 'pic[ture] na[ture]', 'ei, eigh': '[eigh]t n[eigh]bour', 'ought, aught': 'd[augh]ter th[ough]t', 'ph, gh': 'enou[gh]',
};
// The other ones have one sound, or one rule, and are taught as they are: the same parts as above, and the words with their marked letters
const FIRST_LOOKS = {
  'a_e, ai, ay': ['The long a sound', [['a_e: a silent e at the end', 'c[a]k[e]'], ['ai in the middle', 'r[ai]n'], ['ay at the end', 'pl[ay]']], 'Long a is ai in the middle, ay at the end, or a with a silent e.', ['tr[ai]n ay a', 'pl[ay] ai a'], 'c[ake] sn[ake] r[ai]n tr[ai]n pl[ay]'],
  'ee, ea': ['The long e sound', [['ee', 'gr[ee]n'], ['ea', 'b[ea]ch'], ['ee at the end', 'thr[ee]']], 'Long e is often ee or ea. You have to remember which one.', ['gr[ee]n ea e', 'cl[ea]n ee e'], 'gr[ee]n sl[ee]p thr[ee] b[ea]ch cl[ea]n'],
  'i_e, igh': ['The long i sound', [['i_e: a silent e at the end', 'b[i]k[e]'], ['igh, often before t', 'n[igh]t'], ['i_e again', 'sm[i]l[e]']], 'Long i is igh before t in many words, or i with a silent e.', ['l[igh]t ih ig', 'sm[ile] ial yle'], 'b[ike] sm[ile] n[igh]t l[igh]t r[igh]t'],
  'o_e, oa, ow': ['The long o sound', [['o_e: a silent e at the end', 'h[o]m[e]'], ['oa in the middle', 'b[oa]t'], ['ow at the end', 'sn[ow]']], 'Long o is oa in the middle, ow at the end, or o with a silent e.', ['b[oa]t ow oe', 'sn[ow] oa oe'], 'h[ome] st[one] b[oa]t r[oa]d sn[ow]'],
  'er, ir, ur': ['One sound: er, ir, ur', [['er', 'h[er]'], ['ir', 'b[ir]d'], ['ur', 't[ur]n']], 'er, ir and ur sound the same. You have to remember which one each word takes.', ['b[ir]d er ur', 'n[ur]se er ir'], 'h[er] b[ir]d f[ir]st t[ur]n n[ur]se'],
  'double letters': ['Double letters', [['after a short vowel', 'ra[bb]it'], ['before y', 'ha[pp]y'], ['before le', 'li[tt]le']], 'After a short vowel, the letter in the middle is often doubled.', ['ra[bb]it b be', 'ha[pp]y p pe'], 'li[tt]le ha[pp]y ra[bb]it su[mm]er ye[ll]ow'],
  'silent letters': ['Letters you cannot hear', [['silent k', '[kn]ee'], ['silent w', '[wr]ite'], ['silent b, silent l', 'la[mb]']], 'Some letters are silent: k in kn, w in wr, b in mb and l in walk.', ['la[mb] m mn', '[kn]ee n nk'], '[kn]ee [kn]ow [wr]ite la[mb] wa[l]k'],
  'Australian spelling': ['How we spell in Australia', [['our', 'col[our]'], ['re', 'met[re]'], ['ey', 'gr[ey]']], 'In Australia we write our in colour, re in metre, mum with a u and grey with an e.', ['col[our] or er', 'met[re] er ar'], 'm[u]m col[our] fav[our]ite gr[ey] met[re]'],
  'tch, dge': ['The ch sound: tch', [['tch after a short vowel', 'ca[tch]'], ['tch in the middle', 'ki[tch]en'], ['a says o after w', 'wa[tch]']], 'After a short vowel, the ch sound is often tch.', ['ca[tch] ch tsh', 'ki[tch]en ch tsh'], 'ca[tch] ki[tch]en wa[tch]'],
  'soft c and g': ['When g says j', [['g before i', '[g]iant'], ['g in the middle', 'ma[g]ic'], ['g before e', '[g]entle']], 'The letter g can say j when e, i or y comes after it.', ['ma[g]ic j dg', '[g]iant j dg'], '[g]iant ma[g]ic'],
  'ies, ves': ['y to ies, f to ves', [['baby: change y to i, add es', 'bab[ies]'], ['leaf: change f to v, add es', 'lea[ves]'], ['wolf does the same', 'wol[ves]']], 'For more than one, y after a letter like b becomes ies, and f often becomes ves.', ['bab[ies] ys yes', 'lea[ves] fs fes'], 'bab[ies] stor[ies] berr[ies] lea[ves] wol[ves]'],
  'un, re, dis': ['Beginnings: un, re, dis', [['un means not', '[un]happy'], ['re means again or back', '[re]build'], ['dis can mean not', '[dis]agree']], 'Write un, re or dis, then the whole word.', ['[dis]agree des dys', '[re]turn ri ree'], '[un]happy [un]tie [re]turn [re]build [dis]agree'],
  'ful, less, ly': ['Endings: ful, less, ly', [['ful has only one l', 'care[ful]'], ['less has a double s', 'use[less]'], ['ly', 'slow[ly]']], 'ful has one l, less has a double s, and ly goes on the whole word.', ['care[ful] full fel', 'use[less] les liss'], 'care[ful] help[ful] use[less] quick[ly] slow[ly]'],
  'tricky words': ['Words that break the rules', [['au says o', 'bec[au]se'], ['eo says long e', 'p[eo]ple'], ['i before e', 'bel[ie]ve']], 'Look for the odd part, say it the way it is written, then cover it and write.', ['bec[au]se o or', 'p[eo]ple ee ea'], 'bec[au]se p[eo]ple diff[e]rent bel[ie]ve spe[ci]al'],
};

// Words to put together from their sounds: one box for each sound, then two letters more that do not fit.
const SOUND_WORDS = `sh-i-p ch e|f-i-sh ch v|ch-i-n sh e|d-u-ck o t|k-i-ng nk e|b-a-th sh e|p-i-nk ng a|f-r-o-g v u|r-ai-n ay e|p-l-ay ai b|g-r-ee-n ea m|s-l-ee-p ea d
b-ea-ch ee sh|n-igh-t i d|l-igh-t i d|b-oa-t ow d|s-n-ow oa m|m-oo-n ew d|b-oo-k ou g|f-ar-m or n|sh-ar-k ch or|sh-or-t ch ar|b-ir-d ur t|t-ur-n ir m|c-l-ou-d ow t|b-r-ow-n ou m|c-oi-n oy m
s-n-ai-l ay m|s-w-ee-t ea d|d-r-ea-m ee n|b-r-igh-t i d|g-oa-t ow c|t-oa-s-t ow d|t-oo-th ew f|l-ou-d ow t|p-oi-n-t oy d|s-t-ar or d|n-or-th aw f|y-aw-n or m|ch-air sh are|g-ir-l ur c|h-ur-t ir d
s-k-y igh g|b-l-ue oo p|ch-ew sh oo|t-r-ai-n ay m|f-l-oa-t ow d|s-t-r-ee-t ea d|g-r-ou-n-d ow t|c-r-ow-n ou m|th-ir-d ur f|w-i-n-t-er a d|m-ar-k-e-t or d|c-ar-p-e-t or b`
  .split(/[|\n]/).map(s => { const [parts, ...more] = s.split(' '); return { word: parts.replaceAll('-', ''), parts: parts.split('-'), more }; });

const bareWord = marked => marked.replace(/[[\]]/g, '');
const SOUNDS = {}; // what is taught together, by name: { name, year, title, looks, tip, asks, words }. Year 0: words of words.js only
const MARKED = {}, GROUP_OF = {}; // word: with [ ] around the letters of its group, and the name of its group
for (const [year, name, title, looks, tip, asks, list] of [
  ...Object.entries(FIRST_LOOKS).map(([name, [title, looks, tip, asks, marks]]) => [0, name, title, looks, tip, asks, marks.split(' ').map(m => [m])]),
  ...MORE_WORDS.map(g => [...g.slice(0, 6), [...(FIRST_ELSEWHERE[g[1]]?.split(' ') ?? []).map(m => [m]), ...g[6].trim().split('\n').map(l => l.split('|'))]]),
]) {
  for (const [marked, sentence] of list) { const word = bareWord(marked); if (sentence) WORDS[word] = sentence; MARKED[word] = marked; GROUP_OF[word] = name; }
  SOUNDS[name] = { name, year, title, looks, tip, asks: asks.map(a => { const [marked, ...wrong] = a.split(' '); return { word: bareWord(marked), marked, wrong }; }), words: list.map(l => bareWord(l[0])) };
}

if (typeof module !== 'undefined') module.exports = { MORE_WORDS, FIRST_ELSEWHERE, SOUND_WORDS, SOUNDS, MARKED, GROUP_OF, bareWord };
