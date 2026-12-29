// What the page asks after a word was read, so that it can tell: three real words that can only be heard, and one of them has the sound of what is on the screen. They are real words, so the voice of the iPad says them right.
// The wrong ones are what a child reads by mistake: a short vowel said long, sh for ch, a sound that is dropped. No DOM here, so Node can test it.
// SILLY_ASKS: silly word of read-aloud-data.js: the two wrong ones of "Which one rhymes with it?" (the right one is its rhyme there), or with ^ in front the right one and two wrong ones of "Which one starts like it?" (^^: "with the same two sounds").
// A wrong word never has a sound that the same letters also make somewhere else (own and down, eat and threat): a child who reads it that way is not wrong.
const SILLY_ASKS = Object.fromEntries(`
shog ^ship chip sip|thap ^thick tick sick|chim ^chop shop top|shup ^shell sell bell|vish rich miss
vack break block|zock soak sack|mesk disk dust|zick bike neck|vilk hill sick
ving pink pin|zong gone lung|zank bang back|vink king pick
vill hall mile|zess face miss|vuzz shoes jazz|zell feel ball|smiff life stuff
frim ^^frog fog log|plog ^^play pay lay|crin ^^crash cash rash|swug ^^sweet seat wheat|flum ^^flight fight light
vand had man|kest net mess|zoft off sock|zump gum cup|zent ten pet
quib ^queen wheel green|quen ^quite white night|wheem ^wet vet pet|quade ^quick wick sick|queel ^quack wag bat
glain pan green|blail smile bell|zay sky see|thray sky tree|chaint ant tent
vake back like|zame jam time|blace gas nice|prave five leaf|smade sad side
zeet sit wet|dreep slip step|zeek sick neck|freet sit late|smee tray try
zeam gem time|zeat sit sat|smeak neck stick|smeam drum gem
zight fit late|zigh he hay|glight bit wet
vime him team|blize his please|smide did feed|fline win seen|zie pay toe
gry tree day|zunny penny pony|vuddy lady body|zucky rocky sneaky
zoat got gate|zoast lost taste|froap stop soup|zellow pillow jelly
zoke sock cake|vope top tape|frone moon bean|glope stop soup|froke clock cake
voom drum home|zool hole shell|smoof stuff loaf|ploo go saw
snew now snow|frue toe tree|plew throw three
zuge hug page|vute cut coat|zuse fuss froze
zound pond kind|vout shoot shot|blouth moth north|floud load good
zown sun moon|smown dawn dune|zower floor flyer
voin cone corn|zoint paint pint|floy tie toe|smoil bowl ball
zark pack pork|varp map shape|zart hat short|glar stair store
zork lock lake|vorth moth both|plore go far|glore scare star
zaw so say|blawn down loan|fraw now clay
zair cheer star|smair her hay|zare shoe shore
zister sitter toaster|vinter dinner hunter|zutter scooter letter|pladder louder leader
zirt sit short|glurt hut heart|zird hid hard|zurn bun born
gleer hair her|zeer door dare|plear clay star
zall pill bell|vall pill well|snall smell smile
zitten frighten cotton|vinner diner runner|fillow silo yellow|zubble pebble wobble
zandle cradle noodle|vottle battle beetle|zuddle poodle paddle|blungle jingle angle
knump ^nap cap map|wrill ^red wet bed|wrog ^rest west nest
phesk ^fig pig wig|phim ^fan pan can|phamp ^fit pit hit
zage bag badge|fludge jug huge|bledge egg page|vidge pig page
vace cake gas|blice like miss|zence ten desk|frice bike kiss
zatch cat cash|flatch hat crash|gritchen kitten cushion
zurse bus horse|plird lid board|glurn sun torn
zake back bike|smain man mine|glay fly flea
smeen grin ten|gleach rich fetch|frean skin hen
vike sick week|zile hill feel|snight sit neat
vone moon bean|froad rod rude|smoat not boot`.trim().split(/[|\n]/).map(x => { const [silly, ...words] = x.split(' '); return [silly, words[0][0] === '^' ? { how: words[0][1] === '^' ? 'two' : 'starts', words: [words[0].replace(/\^/g, ''), ...words.slice(1)] } : { how: 'ends', words }]; }));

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

if (typeof module !== 'undefined') module.exports = { SILLY_ASKS, LADDERS };
