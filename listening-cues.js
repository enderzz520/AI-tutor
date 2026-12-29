// After a piece the child tells it in its own words. Three things from the piece help: first | then | last. They are easy to read, and they do not tell the story by themselves.
const LISTEN_CUES = Object.fromEntries(`
lunchbox: lunch box | tools | Dad at the gate
puddle: a puddle | one boot | a muddy sock
parrot: knock, knock | nobody there | a green parrot
hat: no hat | the fridge | his head
pool: the big pool | a duck | the water slide
pancake: Mum’s turn | Ben’s turn | the light
snails: Rocket and Turtle | a leaf | an ant
plant: a cup of soil | a bean | near the window
sandwich: two slices of bread | a banana | cut in half
oneshoe: only one shoe | under the table | something blue
closing: ten minutes | your books | a bad smell
greenlunch: a leaf | plop! | Grace’s lunch
dryduck: ducks swim | oil | little drops
wakeup: stand up | hop | sit down
lemonade: two dollars | a big sip | no sugar
kiteday: sunny | windy | rain
cupboard: a place to hide | a long wait | a snore
seastar: five arms | a crab | a new arm
tummytooth: a lost tooth | a carrot | Grandma laughed
blanket: a cubby | it got dark | one grown-up
tooth: a wobbly tooth | a joke | the dog’s bowl
busstop: the zoo | a flat tyre | the train
octopus: no bones | a tiny crack | black ink
sandcastle: four towers | an ice cream | a wet lump
message: the pet shop | goldfish food | a blue bucket
magpie: missing things | a shiny coin | a house of sticks
robot: boxes | no battery | the bed
wombat: asleep all day | grass at night | a dingo
lambs: a milk bottle | hold it up high | step back
umbrella: sunny | no umbrella | wet shoes
captain: a little boy | a dinosaur hat | biscuits
seahorse: a bad swimmer | a pouch | hundreds of babies
goalie: the last minute | a sneeze | it bounces away
treasure: the lemon tree | a blue stone | old boots
blackpot: a surprise | smoke | the phone
cowtrain: a late train | a cow | platform two
web: a sticky thread | a dry thread | a fly
statue: a grey face | a pigeon | an ice cream
zoom: a box | no snail | Miss Hill’s neck
petsitter: the fish | the cat | the lid
cafe: soup and chips | a noisy cafe | a toy ship
lostdog: a lost dog | loud noises | a bag of chips
camel: a hump | nothing to eat | a big drink
treehouse: the ladder | the password | biscuits
rainmaker: a paper tube | toothpicks | rice
nightnoise: crunch, crunch | a torch | Dad
sportsday: Ben’s egg | Emma’s egg | Sam’s spoon
moon: footprints | wind and rain | millions of years
mirror: a boy | a biscuit | behind the mirror
jellytruck: a bridge | a truck | seagulls
bower: sticks | blue things | a dance
floategg: two glasses | salt | an egg
nocake: a secret | Dad’s question | Saturday
marshmallow: an empty bag | footprints | a possum
gerald: a bath | a trunk | a raincoat
dragontail: the singers | the dancers | the tail
glowworm: a dark cave | little lights | a brighter light
chain: upside down | the small wheel | black fingers
twins: two jumpers | Lily read | the rabbit cage
goatvet: a sick goat | her tummy | the wardrobe
campnotice: the bus | in the cabin | an old towel
guineapigs: hay and water | the vet | five guinea pigs
oldbook: the shed | the sum | two more weeks
treethree: the list | on the stage | the big clap
bats: upside down | flying foxes | on the ground
echo: a bell | two claps | a song
iceblocks: cups of juice | the sticks | warm hands
fishbook: under the bed | rain at the pool | the swimming bag
poolnews: the small pool | a blue dolphin | a set of teeth
antpath: a drop of jam | a line of smell | wipe the path
threearms: the football | try it on | an apple
schoolcat: the school gate | a photo | Saturday morning
washdog: a long walk | the tub | two big steps
tentnight: a noisy garden | a wet nose | the torch
schoolradio: the magpie | one shoe | Mr Brown’s ball
sloth: upside down | green fur | the river
jambiscuits: under the cloth | a clever question | three more
greenbottle: the big rock | an angry crab | twelve o’clock
museumtrip: hat, water, lunch | the big dinosaur | a plastic bone
eggonfeet: one big egg | tiny steps | a call
grandpacall: a green button | a tooth | the apple tree
treasurehunt: six notes | work backwards | a gumboot
yellowshirt: lots of mud | a clean shirt | the photo`.trim().split('\n').map(line => { const at = line.indexOf(': '); return [line.slice(0, at), line.slice(at + 2).split(' | ')]; }));

if (typeof module !== 'undefined') module.exports = { LISTEN_CUES };
