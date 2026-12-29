// What the page asks after a word was read, so that it can tell: three real words that can only be heard, and one of them has the sound of what is on the screen. They are real words, so the voice of the iPad says them right. It never says a silly word.
// Two times for every silly word, with other words the second time. Only both right is right: one child in nine gets that by guessing, not one in three.
// The three words are nearly the same. A wrong one has one sound more, one less or another one than the right one: a short vowel for a long one, sh for ch, an ending that is dropped. No DOM here, so Node can test it.
// SILLY_ASKS: 'silly word of read-aloud-data.js: right wrong wrong, right wrong wrong'. "Which one rhymes with it?", or with ^ in front "Which one starts like it?" (^^: "with the same two sounds").
// A wrong word never has a sound that the same letters also make somewhere else (own and down, eat and threat): a child who reads it that way is not wrong.
const SILLY_ASKS = Object.fromEntries(`
shog: ^ship chip sip, dog dig dock|thap: ^thick tick sick, cap cup cat|chim: ^chop shop top, him ham hip|shup: ^shell sell bell, cup cap cub|vish: fish fit fizz, wish which wash
vack: back bag bat, black block blank|zock: sock sack song, clock click clog|vusk: dusk desk disk, tusk task tuck|zick: kick king kit, stick still stuck|gleck: neck net knock, deck dead duck
ving: wing win wig, thing thin think|zong: long log lung, song sock sung|zunk: bunk buck bank, sunk sung sank|vink: pink pick ping, sink sing sick
vill: hill hall heel, pill pull pin|zess: mess met miss, less let loss|vuzz: buzz bus bud, fuzz fuss fizz|zell: bell bill bed, well will wet|smiff: cliff click clip, stiff stuff still
frim: ^^free fee flea, swim swam swing|plog: ^^play pay pray, log leg lot|crin: ^^crash cash clash, grin green grid|swug: ^^sweet seat wheat, rug rag rub|flum: ^^flight fight light, gum gun game
velt: belt bet built, melt met malt|kest: nest net next, best bet bust|zift: lift left list, shift shaft shifty|zump: dump dumb damp, lump lamp limp|zent: tent ten test, sent set send
quib: ^quill kill will, rib rub rip|quen: ^quite kite white, men met man|wheem: ^wet vet yet, seem seed same|quade: ^quick kick wick, made mad mate|queel: ^quite kite white, wheel will whale
glain: rain ran rail, pain pan pen|blail: tail tall tell, mail mall meal|zay: say see so, may me my|thray: tray tree try, way we why|chaint: paint pant point, faint font fate
vake: shake shack shape, lake lick like|zame: game gum gate, same sum sail|blace: face fuss fate, race rice rate|prake: wake woke walk, rake rack rock|smade: shade shed shape, made mad mate
zeet: feet fit feed, meet met mean|dreep: sleep slip sleeve, deep dip deal|zeek: week wick weed, cheek chick cheese|freet: sheet shut sheep, beat bit bean|smee: tree tray try, bee bay buy
zeam: team time teeth, cream crime creep|zeap: leap lip leaf, cheap chip cheese|smeam: steam stem steal, team time teeth|smeach: peach patch peace, beach batch beat
zight: fight fit fine, night net nice|zigh: high he hay, sigh see say|glight: bright brought bride, light late line
vime: time team type, lime limb line|blize: prize praise price, size seas side|smide: slide sled slice, ride red right|fline: shine shin shy, nine noon knife|zie: pie paw pay, tie toe toy
gry: dry draw drew, fly flow flew|zunny: bunny bony buddy, runny rainy runner|vuddy: muddy moody mummy, buddy body bunny
zoat: goat gate got, boat bat bone|zoast: toast taste test, coast cost cast|froap: soap soup soak, hope hoop home
zoke: poke pack pole, choke chalk check|vope: rope ripe road, hope hop home|glope: slope slip slow, hope hoop hole|froke: broke brick brake, woke walk wake|frobe: robe rob rope, ^^free fee flea
voom: broom brim bruise, room rim roof|smoon: moon mine mood, soon sun soup|smoof: ^^smile mile style, roof rough room|ploo: moo me more, blue blow blur
snew: new now near, drew dry draw|frue: true try tray, clue claw clay|plew: flew fly flea, chew chair cheer
zube: cube cub cute, tube tub tune|vute: cute cut cube, mute mutt mule|vule: mule mole mill, ^van fan ban
zound: ground grand grind, found fond find|vout: shout shot sheet, trout treat trot|floud: cloud clawed clown, proud pride prowl
vowd: crowd cried crown, cloud clawed clown|zowd: crowd cried crown, proud pride prowl|trowd: crowd cried crown, loud lied lad
voin: ^van fan ban, coin corn cone|zoint: point paint pint, joint join jaunt|floy: toy tie two, boy bee buy|smoil: boil ball bowl, foil fall file
zark: park pork pack, bark bike back|varp: sharp ship shark, harp hip hard|zart: cart cut card, start state star|glar: star stir stay, car cow key
zorn: corn coin cone, born barn bone|smort: short shot sheet, sport spot spit|plore: more my me, store star stair|glore: score scar scare, shore share shoe
zaw: saw say so, paw pay pie|blawn: lawn line loan, dawn done down|fraw: claw clay clue, draw dry drew
zair: chair cheer chore, fair fear far|smair: hair her here, stair star store|zare: share shy shore, care cow core
zister: sister sitter sifter, twister twisty twist|vetter: better butter batter, letter litter later|zutter: butter better bitter, mutter matter meter|pladder: ^^play pay pray, ladder leader louder
zirt: shirt short shut, dirt dart dot|glurt: hurt heart hat, dirt dart dot|zird: bird bored bed, heard hard head|zurn: burn born bone, turn torn ten
gleer: cheer chair chore, near now new|zeer: deer door day, fear fair four|smeer: steer stair store, near now new
zall: ball bowl bell, call coil curl|vall: wall well wool, fall fell fool|snall: small smell smile, tall tell tool
zitten: kitten cotton kitchen, bitten beaten button|vinner: dinner diner dimmer, winner whiner winter|zopping: shopping shipping shocking, dropping drooping dripping|zubble: bubble bible buckle, stubble stable stumble
zettle: kettle cattle kennel, petal petrol pebble|vottle: ^van fan ban, bottle battle beetle|zuddle: puddle paddle poodle, muddle middle meddle|blungle: ^^block lock clock, jungle jingle juggle
knump: ^not cot lot, dump damp dumb|wrill: ^rake wake lake, hill heel hip|wrog: ^rest west nest, dog dig dock
phesk: ^fig pig wig, desk disk dusk|phim: ^fan pan can, swim swam swing|phamp: ^fit pit hit, lamp lump lap
zage: page paid pays, cage cake cave|fludge: budge bug badge, sludge slug slush|bledge: hedge head huge, edge egg age|vidge: bridge bring brick, ridge rich rage
vace: face fake fuss, lace lake less|smice: rice right race, spice spike space|smace: race raise rake, place plays plate|frice: mice mess might, nice niece knife
zatch: catch cat couch, match mat mash|flatch: hatch hat hutch, patch pat pitch|zutch: hutch hatch hut, crutch crush crunch
zurse: nurse niece nice, purse pass pace|plird: bird bad bored, word weed wide|glurn: turn torn tin, learn line lawn
zake: snake snack sneak, bake back bike|smain: brain brown brave, pain pan pine|glay: clay claw clue, hay he high
smeen: green grin groan, bean bin bone|gleach: beach batch beat, teach touch teeth|frean: mean moon meal, bean bin bone
vike: bike back bite, hike hook hide|zile: smile smell small, tile tail time|snight: night net nine, right rat ride
zole: hole hall home, pole pull poke|zoach: coach catch coat, poach pouch porch|smoat: boat boot bone, coat cut comb`.trim().split(/[|\n]/).map(x => x.split(': ')).map(([silly, two]) => [silly, two.split(', ').map(r => ({ how: r.startsWith('^^') ? 'two' : r[0] === '^' ? 'starts' : 'ends', words: r.replace(/^\^+/, '').split(' ') }))]));

// Reading a word sound by sound, then fast, then with an ending: the group of words-2.js: 'its sounds, the longer word in its parts, two words that the longer one is not'. The three long words are only heard at the end
const LADDERS = Object.fromEntries(Object.entries({
  'sh, ch, th': 'sh-o-p shopp-ing chopping hopping', 'ck, k': 'k-i-ck kick-ing cooking picking', 'ng, nk': 's-i-ng sing-ing sinking ringing', 'ff, ll, ss, zz': 's-m-e-ll smell-y smiley jelly',
  'two sounds at the start': 's-t-o-p stopp-ing stepping hopping', 'two sounds at the end': 'j-u-m-p jump-ing dumping jumper', 'wh, qu': 'qu-a-ck quack-ing cracking packing', 'ai, ay': 'p-l-ay play-ing paying flying',
  a_e: 'b-ake bak-er biker maker', ee: 's-l-ee-p sleep-y sloppy creepy', ea: 'c-l-ea-n clean-er clearer greener', igh: 'b-r-igh-t bright-er brother writer', 'i_e, ie': 's-m-ile smil-ing smelling sailing',
  'y at the end': 's-u-n sunn-y sandy snowy', 'oa, ow': 'f-l-oa-t float-ing flooding boating', o_e: 'j-oke jok-ing jogging poking', 'oo as in zoo': 'c-oo-l cool-er collar ruler', 'ew, ue': 'ch-ew chew-ing showing cheering',
  'u_e, ew, ue: yoo': 'c-ute cut-er cutter scooter', ou: 'sh-ou-t shout-ing shutting spotting', 'ow as in cow': 'f-r-ow-n frown-ing phoning raining', 'oi, oy': 'b-oi-l boil-ing bowling falling', ar: 's-t-ar-t start-ing sorting staring',
  'or, ore': 's-t-or-m storm-y stony steamy', 'aw, au': 'd-r-aw draw-ing drying growing', 'air, are, ear': 'h-air hair-y hurry happy', 'er at the end': 'h-e-l-p help-er helpful hopper', 'ir, ur': 'd-ir-t dirt-y thirty forty',
  'ear, eer': 'ch-eer cheer-ing sharing chewing', 'all, al': 'c-all call-ing filling curling', 'double in the middle': 'h-o-p hopp-ing hoping hobby', le: 'w-i-gg-le wiggl-ing giggling walking',
  'kn, wr, mb': 'kn-o-ck knock-ing naming knitting', 'ph, gh': 'g-r-a-ph graph-s grabs groups', 'ge, dge': 'j-u-dge judg-ing jogging jumping', 'ce, ci, cy': 'r-ace rac-ing raking rising', 'tch, dge': 'c-a-tch catch-er cutter kitchen',
  'er, ir, ur': 't-ur-n turn-ing training tuning', 'a_e, ai, ay': 'r-ai-n rain-y runny shiny', 'ee, ea': 't-ea-ch teach-er toaster tissue', 'i_e, igh': 'r-ide rid-er reader rubber', 'o_e, oa, ow': 't-oa-s-t toast-er tester twister',
}).map(([group, line]) => { const [parts, long, ...wrong] = line.split(' '); return [group, { parts: parts.split('-'), word: parts.replaceAll('-', ''), long: long.split('-'), words: [long.replace('-', ''), ...wrong] }]; }));

// After a piece was read aloud: three of its words. Each is shown and read first, then heard among three real words: 'piece: word wrong wrong, …'. The wrong ones are what a child says who only looks at the first letters or the shape of the word.
// No word that sounds like another one here, and none that the voice can say in two ways
const PIECE_ASKS = Object.fromEntries(`
frog: this these that, frog fog from, said sad side|wetdog: scrub shrub scrap, splash slash flash, clean clear lean|whohat: what that want, that what hat, lunch launch bunch|bigred: hill hall ill, bus bush but, stop step top
moonnight: there three here, teeth tooth teach, waves caves wakes|stuckjar: pulled pushed piled, stuck stick struck, lolly lorry jolly|raindrop: shed said sled, roof room proof, wet went wait|shopegg: shop chop ship, crack creek track, eggs legs edges
bugrug: rug rag hug, where were there, packed picked parked|babysleep: asleep sleepy asked, tiptoe teapot tadpole, past paste post|fishwish: wish wash which, legs logs eggs, trip tip chip|snailmail: snail nail sail, late let lake, very every ferry
pirate: aboard about abroad, anchor answer angry, island inland eyelid|dragoncold: tissue issue tattoo, burnt burst bent, quickly quietly prickly|trainbeat: track truck tack, river rider driver, asleep sleepy asked|homework: believe behave belong, clever clover never, wonderful wondering colourful
kookaburra: laughs laps leaves, insects inspects inside, breakfast breaking broadcast|shoelace: lace lake lack, through though tough, first fist fast|lostsock: brother bother mother, pyjamas bananas panthers, beach bench beat|tenmore: minutes mints minus, would world could, watched washed wanted
bouncy: creek crack cheek, thud third thumb, backwards backyard forwards|newkid: stood stand stool, lost last list, scary scarf carry|cloudshapes: cloud could clown, sheep ship sleep, crocodile chocolate cockatoo|robotcook: breakfast breaking broadcast, socks sacks soaks, mixed missed fixed
stormnight: thunder under thinner, lightning listening frightening, blanket basket bracket|fussyking: hated heated hunted, roared rolled roasted, golden garden goblin|echidna: echidna chicken kitchen, spikes speaks snakes, tongue tango tug|lasttwo: politely completely quietly, watched washed wanted, toothpaste toothbrush teaspoon
seachant: sailors tailors sailing, whale while wheel, shadow shallow shower|timecapsule: years ears yards, future feature picture, argue agree again|umpire: crowd cloud crawled, breath breathe bread, towels tails tunnels|invisible: invisible impossible incredible, cage cake cave, licked locked liked
volcanocake: science silence sense, mountain fountain mouthful, dripped dropped tripped|lighthouse: climbed claimed cleaned, hundred hungry hunted, chest chased cheese|argue: foot food feet, slow snow low, above about alive|snorkel: mask mark task, breathing breaking brushing, wings swings wigs`
  .trim().split(/[|\n]/).map(x => x.split(': ')).map(([id, list]) => [id, list.split(', ').map(x => x.split(' '))]));

if (typeof module !== 'undefined') module.exports = { SILLY_ASKS, LADDERS, PIECE_ASKS };
