// Word problems from many places, so that it is not always somebody who buys cards. Two uses: makers for the points about word problems (maths-wide.js puts them in its table),
// and other stories for some of the thinking questions (think, below). dress() gives a question other common names. exam.js uses none of this: it needs the same papers every time.
// A story: 'the words | what is counted'. {a} {b} {c} {x} are numbers, {N} and {M} are names. {x} is a number that nobody needs; it says what bus it is, or how old somebody is.
if (typeof module !== 'undefined') Object.assign(globalThis, { PICTURES: require('./pictures.js') }, require('./questions.js'));
const MATHS_STORIES = (() => {
  const T = PICTURES.TOOLS, { int, oneOf, range, some, svg, bars, SKY, SUN, CORAL } = T;
  const PEOPLE = [...T.NAMES, 'Lucy', 'Noah', 'Liam', 'Olivia', 'Ethan', 'Harry', 'Henry', 'Oliver', 'Sarah', 'Hannah', 'Chloe', 'Sophie', 'Emily', 'Daniel', 'Luke', 'Ryan', 'Josh', 'Alex', 'Kate', 'Molly', 'Charlie'];
  const list = text => text.trim().split('\n').map(l => l.split('|').map(x => x.trim()));

  const STORIES = {
    more: list(`{a} books are in the return box at the library. {b} more come back after lunch. How many books are in the box now?|books
      There are {a} people on the train. {b} more get on at the next station. How many people are on the train now?|people
      {N} picks {a} tomatoes in the garden before school and {b} after school. How many tomatoes is that altogether?|tomatoes
      At the beach clean-up {N} finds {a} bottles and {M} finds {b}. How many bottles do they find altogether?|bottles
      {a} penguins are in the water and {b} are on the rocks. How many penguins are there altogether?|penguins
      {a} children are in the pool. Then {b} more jump in. How many children are in the pool now?|children
      {N} sees {a} parrots in one tree and {b} in another tree. How many parrots does {N} see?|parrots
      The choir has {a} singers. {b} new ones join. How many singers are there now?|singers
      {a} runners are over the finish line. {b} are still running. How many runners are in the race?|runners`),
    less: list(`The bakery has {a} bread rolls in the morning and sells {b}. How many rolls are left?|rolls
      The cinema has {a} seats. {b} of them are taken. How many seats are still free?|seats
      {a} cars are on the ferry. {b} drive off at the island. How many cars are still on the ferry?|cars
      {a} tents go up at the school camp today. {b} are up already. How many tents are still to do?|tents
      The farmer has {a} sheep to wash. {b} are clean. How many sheep are still dirty?|sheep
      {N} hangs up {a} paper lanterns. The wind blows {b} down. How many lanterns are still up?|lanterns
      {a} kangaroos are in the field. {b} hop away. How many kangaroos are still there?|kangaroos
      A jigsaw has {a} pieces. {N} has put in {b}. How many pieces are still to do?|pieces
      {a} children are at the bus stop. {b} get on the first bus. How many children are still waiting?|children`),
    gap: list(`The Reds score {a} goals at netball and the Blues score {b}. How many more goals do the Reds score?|goals
      The museum has {a} visitors on Sunday and {b} on Monday. How many more visitors come on Sunday?|visitors
      The gum tree is {a} metres high and the house is {b} metres high. How many metres higher is the tree?|metres
      {N} rides {a} laps on a bike and {M} rides {b}. How many more laps does {N} ride?|laps
      It is {a} degrees in the sun and {b} degrees in the shade. How many degrees warmer is it in the sun?|degrees`),
    before: list(`Some people are on a boat. {b} get off, and {a} are still there. How many people were on the boat at the start?|people
      {N} has some seeds and plants {b} of them. Now {a} seeds are left. How many seeds were there at the start?|seeds
      Some birds sit on a fence. {b} fly away and {a} stay. How many birds were on the fence at the start?|birds
      A shop has some kites. It sells {b} and has {a} left. How many kites did the shop have at the start?|kites`),
    spareLess: list(`{a} people are on the number {x} bus. {b} get off at the zoo. How many people are still on the bus?|people
      {N} is {x} years old and has {a} pages to read. {b} are done. How many pages are still to read?|pages
      The pool opens at {x} o’clock. {a} children come, and {b} of them go home before lunch. How many children are still there?|children
      In Room {x} there are {a} chairs. {b} of them go to the hall. How many chairs are still in the room?|chairs
      The film starts at {x} o’clock. There are {a} seats, and {b} are taken. How many seats are free?|seats`),
    spareMore: list(`{a} people are on the number {x} tram. {b} more get on at the market. How many people are on the tram now?|people
      {N} is {x} years old. {N} has {a} photos of animals and takes {b} more at the zoo. How many photos of animals are there now?|photos
      The school fair starts at {x} o’clock. {N} blows up {a} balloons and {M} blows up {b}. How many balloons are ready?|balloons
      A farmer gets up at {x} o’clock and finds {a} eggs in one shed and {b} in the other. How many eggs is that altogether?|eggs`),
    times: list(`{a} boats are on the lake with {b} children in each. How many children are on the lake?|children
      The art room has {a} jars with {b} brushes in each. How many brushes are there altogether?|brushes
      {N} plants {a} rows of carrots with {b} carrots in each row. How many carrots is that?|carrots
      {a} birds sit in the reeds, each on a nest with {b} eggs. How many eggs are there altogether?|eggs
      There are {a} tents at the camp. {b} children sleep in each tent. How many children sleep in tents?|children
      {a} trucks bring {b} trees each to the park. How many trees do they bring?|trees
      {N} swims {b} laps every day for {a} days. How many laps is that?|laps
      A bookcase has {a} shelves with {b} books on each. How many books are there?|books`),
    share: list(`{n} players make {a} teams of the same size. How many players are in each team?|players
      {N} puts {n} muffins onto {a} trays, the same number on each. How many muffins are on each tray?|muffins
      {n} fish go into {a} tanks at the aquarium, the same number in each. How many fish are in each tank?|fish
      The gardener plants {n} roses in {a} rows. Every row gets the same number. How many roses are in each row?|roses
      {n} children go down the river in {a} boats, the same number in each. How many children are in each boat?|children
      {N} sticks {n} photos onto {a} pages, the same number on each. How many photos are on each page?|photos`),
    timesMore: list(`{a} vans bring {b} children each to the zoo. {c} more children walk. How many children come to the zoo?|children
      The baker fills {a} trays with {b} buns each. {c} buns do not fit on a tray. How many buns are there altogether?|buns
      {N} reads {b} pages every day for {a} days, and {c} more pages on Sunday. How many pages is that?|pages
      The hall has {a} rows of {b} chairs, and {c} more chairs at the back. How many chairs are in the hall?|chairs
      A team wins {a} games and gets {b} points for each. It gets {c} extra points for fair play. How many points does the team have?|points
      {N} has {a} trays with {b} little plants in each, and {c} plants in pots. How many plants are there altogether?|plants`),
    timesLess: list(`{a} boats have {b} seats each. {c} seats are wet and nobody can sit there. How many dry seats are there?|seats
      {N} makes {a} trays of {b} ice blocks. {c} of them melt. How many ice blocks are left?|ice blocks
      {a} trees have {b} pears each. The possums eat {c} of the pears. How many pears are left?|pears
      The camp has {a} packs of {b} torches. {c} torches do not work. How many torches work?|torches
      {N} builds {a} towers with {b} blocks each. Then {c} blocks fall down. How many blocks are still in the towers?|blocks`),
    twoGroups: list(`{a} small cars carry {b} people each and {c} big vans carry {d} each. How many people is that altogether?|people|the small cars|the big vans
      The zoo has {a} ponds with {b} ducks each and {c} ponds with {d} geese each. How many birds are there altogether?|birds|the ducks|the geese
      {N} picks {a} bags of {b} red apples and {c} bags of {d} green ones. How many apples is that altogether?|apples|the red apples|the green apples
      A game has {a} packs of {b} number cards and {c} packs of {d} picture cards. How many cards are there altogether?|cards|the number cards|the picture cards
      The market has {a} trays of {b} brown eggs and {c} trays of {d} white eggs. How many eggs are there altogether?|eggs|the brown eggs|the white eggs`),
    asMany: list(`{N} finds {a} shells on the beach. {M} finds {b} times as many as {N}. How many shells do they find together?|shells
      The small bus has {a} seats. The big bus has {b} times as many. How many seats do the two buses have together?|seats
      {N} plants {a} bulbs. {M} plants {b} times as many as {N}. How many bulbs do they plant together?|bulbs
      The cat sleeps {a} minutes on the chair, and {b} times as long on the bed. How many minutes does it sleep altogether?|minutes
      A blue whale sings {a} songs before lunch and {b} times as many after lunch. How many songs is that altogether?|songs`),
    outIn: list(`{a} people are on the ferry. {b} get off at the island and {c} get on. How many people are on the ferry now?|people
      The library has {a} comics. {b} go home with children, and {c} come back. How many comics are in the library now?|comics
      {a} sheep are in the field. {b} walk to the shed, and {c} come out of it. How many sheep are in the field now?|sheep
      {a} bikes stand at the station. {b} are taken away, and later {c} more come. How many bikes stand there now?|bikes
      A bakery has {a} pies. It sells {b} and bakes {c} more. How many pies does it have now?|pies
      {a} bats hang in a cave. {b} fly out, and {c} fly in. How many bats are in the cave now?|bats`),
    inOut: list(`{a} children are at the skate park. {b} more come, and then {c} go home. How many children are there now?|children
      A tank at the aquarium has {a} fish. {b} new ones go in, and {c} move to another tank. How many fish are in the tank now?|fish
      {N} has {a} points in a game, wins {b} and then loses {c}. How many points does {N} have now?|points
      The nursery has {a} little trees. It grows {b} more and sells {c}. How many trees does it have now?|trees
      {a} boats are in the harbour. {b} come in, and then {c} sail away. How many boats are in the harbour now?|boats
      The toy library has {a} toys. It gets {b} new ones and gives {c} old ones away. How many toys does it have now?|toys`),
    both: list(`Class A plants {a} trees. Class B plants {b} {more} than Class A. How many trees do the two classes plant?|trees|Class B plants
      The museum has {a} visitors on Saturday and {b} {more} on Sunday. How many visitors come on the two days?|visitors|On Sunday there are
      The first train has {a} seats. The second one has {b} {more}. How many seats do the two trains have?|seats|The second train has
      {N} takes {a} steps to the shop. The way back is {b} steps {long}. How many steps is that altogether?|steps|The way back is
      The bakery sells {a} buns on Friday and {b} {more} on Saturday. How many buns does it sell on the two days?|buns|On Saturday it sells`),
    target: list(`A school wants to plant {a} trees. It plants {b} in winter and {c} in spring. How many trees are still to do?|trees
      The puzzle club has a puzzle with {a} pieces. The club puts in {b} pieces in May and {c} in June. How many pieces are still to do?|pieces
      {a} tickets are for sale at the show. {b} go on Monday and {c} on Tuesday. How many tickets are left?|tickets
      A town wants {a} books for the new library. It has {b}, and {c} come as a gift. How many more books does it need?|books
      The walk around the lake is {a} metres. {N} walks {b} metres, has a rest, and walks {c} metres. How many metres are left?|metres`),
    takeShare: list(`{t} children come to camp. {c} are ill and stay in bed. The others make {a} teams of the same size. How many children are in each team?|children
      {N} picks {t} oranges. {c} are bad. {N} puts the good ones into {a} bags, the same number in each. How many oranges are in one bag?|oranges
      The florist has {t} roses. {c} go into the window. The others make {a} bunches of the same size. How many roses are in one bunch?|roses
      {t} eggs come to the bakery. {c} are broken. The others go into {a} cakes, the same number in each. How many eggs are in one cake?|eggs
      {N} finds {t} shells and keeps {c}. The others go to {a} friends, the same number for each. How many shells does each friend get?|shells`),
    refill: list(`{p} boxes have {n} candles each. {N} puts {d} candles on every cake.|How many cakes can have all their candles?|cakes|How many candles are left over?|candles
      {p} bunches have {n} flowers each. {N} puts {d} flowers into every vase.|How many vases can be filled?|vases|How many flowers are left over?|flowers
      {p} vans bring {n} children each to the river. {d} children fit into one boat.|How many boats can be full?|boats|How many children do not get into a full boat?|children
      {p} bags have {n} wheels each. {N} needs {d} wheels for every toy truck.|How many trucks can {N} make?|trucks|How many wheels are left over?|wheels`),
    pay: list(`{N} buys {a} plants for {b} dollars each and a pot for {c} dollars.
      {N} buys {a} tickets for the train at {b} dollars each and a map for {c} dollars.
      {N} buys {a} tins of paint for {b} dollars each and a brush for {c} dollars.
      {N} buys {a} bags of dog food for {b} dollars each and a ball for {c} dollars.`),
  };

  // Every number and name goes in. The names are the ones that dress() may change
  const tell = (rng, words, v) => { const [N, M] = some(rng, PEOPLE, 2); return words.replace(/\{(\w+)\}/g, (_, k) => k === 'N' ? N : k === 'M' ? M : v[k]); };
  const q = (text, unit, answer, traps, steps, rows) => ({ text, unit, answer, steps, traps: traps.filter(([n], i) => n !== answer && Number.isInteger(n) && n >= 0 && traps.findIndex(t => t[0] === n) === i), picture: '', explain: svg(bars(rows), 'Bars that show the numbers') });
  const MAKE = {
    more(rng, key, a, b, x) { const [w, u] = oneOf(rng, STORIES[key]); return q(tell(rng, w, { a, b, x }), u, a + b, [[Math.abs(a - b), 'You took away. The two parts belong together, so add.'], [a, 'That is only the first part.'], [b, 'That is only the second part.'], ...(x ? [[a + b + x, `The ${x} does not count any ${u}. Leave it out.`]] : []), [a + b - 10, 'That is one ten too few. Did you forget the new ten?']], [...(x ? [`The ${x} does not count any ${u}, so leave it out.`] : []), `Put the two parts together: ${a} + ${b} = ${a + b}.`], [{ parts: [[a, SKY], [b, SUN]] }]); },
    less(rng, key, a, b, x) { const [w, u] = oneOf(rng, STORIES[key].filter(s => key !== 'gap' || a <= 30 || !/^(metres|degrees)$/.test(s[1]))), n = a - b; return q(tell(rng, w, { a, b, x }), u, n, [[a + b, 'You added. Look for the part that is left.'], [b, key === 'gap' ? 'That is the smaller number. How far is it to the bigger one?' : 'That is the part you know. The question asks for the other part.'], [n + 10, 'That is one ten too many. Did you swap a ten for ones?'], ...(x ? [[Math.abs(n - x), `The ${x} does not count any ${u}. Leave it out.`]] : [])], [...(x ? [`The ${x} does not count any ${u}, so leave it out.`] : []), `${key === 'gap' ? 'Find the difference' : 'Take away the part you know'}: ${a} − ${b} = ${n}.`], [{ parts: [[b, SUN], [n, SKY]] }]); },
    before(rng, a, b) { const [w, u] = oneOf(rng, STORIES.before); return q(tell(rng, w, { a, b }), u, a + b, [[Math.abs(a - b), 'You took away again. Go back to the start: put them back.'], [a, 'That is what is there at the end.'], [b, 'That is only the part that went.'], [a + b - 10, 'That is one ten too few. Did you forget the new ten?']], ['Go backwards. At the start the ones that went were still there.', `Put them back: ${a} + ${b} = ${a + b}.`], [{ parts: [[a, SKY], [b, CORAL, b, true]] }]); },
    times(rng, a, b) { const [w, u] = oneOf(rng, STORIES.times); return q(tell(rng, w, { a, b }), u, a * b, [[a + b, `You added. There are ${a} groups of ${b}.`], [(a - 1) * b, 'That is one group too few.'], [(a + 1) * b, 'That is one group too many.'], [b, 'That is only one group.']], [`There are ${a} equal groups of ${b}.`, `${a} × ${b} = ${a * b}.`], [{ parts: range(a, () => [b, SKY]) }]); },
    share(rng, a, b) { const [w, u] = oneOf(rng, STORIES.share); return q(tell(rng, w, { a, n: a * b }), u, b, [[a * b - a, 'You took away. Share into equal groups.'], [a, 'That is how many groups there are.'], [b + 1, `Check: ${a} × ${b + 1} = ${a * (b + 1)}. That is too many.`], [b - 1, `Check: ${a} × ${b - 1} = ${a * (b - 1)}. Some are left.`]], [`Share ${a * b} into ${a} equal groups.`, `${a * b} ÷ ${a} = ${b}, because ${a} × ${b} = ${a * b}.`], [{ parts: range(a, () => [b, SKY]) }]); },
    timesMore(rng, a, b, c) { const [w, u] = oneOf(rng, STORIES.timesMore); return q(tell(rng, w, { a, b, c }), u, a * b + c, [[a * b, `Do not forget the other ${c}.`], [a + b + c, `You added all the numbers. There are ${a} groups of ${b}.`], [a * b - c, `These ${c} come on top, so add them.`], [c, 'That is only the last part.']], [`First the equal groups: ${a} × ${b} = ${a * b}.`, `Then the others come on top: ${a * b} + ${c} = ${a * b + c}.`], [{ parts: [...range(a, () => [b, SKY]), [c, SUN]] }]); },
    timesLess(rng, a, b, c) { const [w, u] = oneOf(rng, STORIES.timesLess), n = a * b - c; return q(tell(rng, w, { a, b, c }), u, n, [[a * b, `That is before you take the ${c} away.`], [a * b + c, `These ${c} do not count any more. Take them away.`], [Math.abs(a + b - c), `You added ${a} and ${b}. There are ${a} groups of ${b}.`], [c, 'Those are the ones that do not count.']], [`First the equal groups: ${a} × ${b} = ${a * b}.`, `Then take away ${c}: ${a * b} − ${c} = ${n}.`], [{ parts: [[n, SKY], [c, CORAL, c, true]] }]); },
    twoGroups(rng, a, b, c, d) { const [w, u, one, two] = oneOf(rng, STORIES.twoGroups), n = a * b + c * d; return q(tell(rng, w, { a, b, c, d }), u, n, [[a * b, `Those are only ${one}.`], [c * d, `Those are only ${two}.`], [a + b + c + d, 'You added all the numbers. Multiply first: every group has its own number.'], [(a + c) * (b + d), 'Do one kind after the other.']], [`First ${one}: ${a} × ${b} = ${a * b}.`, `Then ${two}: ${c} × ${d} = ${c * d}.`, `Put them together: ${a * b} + ${c * d} = ${n}.`], [{ parts: [...range(a, () => [b, SKY]), ...range(c, () => [d, SUN])] }]); },
    asMany(rng, a, b) { const [w, u] = oneOf(rng, STORIES.asMany), n = a * (b + 1); return q(tell(rng, w, { a, b }), u, n, [[a * b, 'That is only the bigger part. Add the smaller one.'], [a + b, `“${b} times as many” means × ${b}, not + ${b}.`], [2 * a + b, `“${b} times as many” means × ${b}, not + ${b}.`], [a, 'That is only the smaller part.']], [`${b} times as many: ${b} × ${a} = ${a * b}.`, `Then both together: ${a * b} + ${a} = ${n}.`], [{ parts: [[a, SUN]] }, { parts: range(b, () => [a, SKY]) }]); },
    outIn(rng, a, b, c) { const [w, u] = oneOf(rng, STORIES.outIn), n = a - b + c; return q(tell(rng, w, { a, b, c }), u, n, [[a - b, `Do not stop yet. Then ${c} more come.`], [a + c, `Nobody takes the ${b} away in your sum.`], [a + b + c, 'You added everything. Some of them go.'], [a - b - c, 'You took both away. The last ones come.'], [a + b - c, 'You swapped the two parts. Read which ones go.']], [`First take away the ${b} that go: ${a} − ${b} = ${a - b}.`, `Then add the ${c} that come: ${a - b} + ${c} = ${n}.`], [{ parts: [[a - b, SKY], [b, CORAL, `−${b}`, true]] }, { parts: [[a - b, SKY], [c, SUN, `+${c}`]] }]); },
    inOut(rng, a, b, c) { const [w, u] = oneOf(rng, STORIES.inOut), n = a + b - c; return q(tell(rng, w, { a, b, c }), u, n, [[a + b, `Do not stop yet. Then ${c} go.`], [a - c, `The ${b} are missing in your sum.`], [a + b + c, 'You added everything. The last ones go.'], [a - b - c, 'You took both away. The first ones come.'], [a - b + c, 'You swapped the two parts. Read which ones go.']], [`First add the ${b} that come: ${a} + ${b} = ${a + b}.`, `Then take away the ${c} that go: ${a + b} − ${c} = ${n}.`], [{ parts: [[a, SKY], [b, SUN, `+${b}`]] }, { parts: [[n, SKY], [c, CORAL, `−${c}`, true]] }]); },
    both(rng, a, b, up) { const [w, u, two] = oneOf(rng, STORIES.both), other = up ? a + b : a - b, n = a + other; return q(tell(rng, w, { a, b, more: up ? 'more' : 'fewer', long: up ? 'longer' : 'shorter' }), u, n, [[other, 'That is only the second part. The question asks for both.'], [a + b, up ? 'That is only the second part. The question asks for both.' : `You added ${b}. It says how many fewer.`], [up ? 2 * a - b : 2 * a + b, up ? 'It says more, so add.' : 'It says fewer, so take away.'], [2 * a, 'The two parts are not the same.']], [`${two} ${a} ${up ? '+' : '−'} ${b} = ${other}.`, `Put the two parts together: ${a} + ${other} = ${n}.`], [{ parts: [[a, SKY]] }, { parts: up ? [[a, SKY], [b, SUN, `+${b}`]] : [[other, SKY], [b, CORAL, `−${b}`, true]] }]); },
    target(rng, a, b, c) { const [w, u] = oneOf(rng, STORIES.target), n = a - b - c; return q(tell(rng, w, { a, b, c }), u, n, [[b + c, 'That is what there is already. How much is missing?'], [a - b, `Do not forget the other ${c}.`], [a - c, `Do not forget the first ${b}.`]], [`Put together what there is: ${b} + ${c} = ${b + c}.`, `Take it away from ${a}: ${a} − ${b + c} = ${n}.`], [{ parts: [[b, SUN], [c, SUN], [n, SKY]] }]); },
    takeShare(rng, a, b, c) { const [w, u] = oneOf(rng, STORIES.takeShare), t = a * b + c; return q(tell(rng, w, { t, c, a }), u, b, [[a * b, `That is after you take away ${c}. Now share.`], [t - c - a, `Share into ${a} groups. Do not take the ${a} away.`], [a, 'That is how many groups there are.'], [c, 'Those are not in a group.'], ...(t % a ? [] : [[t / a, `Take the ${c} away before you share.`]])], [`First take away ${c}: ${t} − ${c} = ${a * b}.`, `Then share: ${a * b} ÷ ${a} = ${b}.`], [{ parts: [...range(a, () => [b, SKY]), [c, CORAL, `−${c}`, true]] }]); },
    refill(rng, p, n, d) { const [w, ask, u, ask2, u2] = oneOf(rng, STORIES.refill), all = p * n, k = Math.floor(all / d), r = all % d, rest = r > 0 && rng() < .5; return q(tell(rng, `${w} ${rest ? ask2 : ask}`, { p, n, d }), rest ? u2 : u, rest ? r : k, [[all, `That is how many there are. Now make groups of ${d}.`], [rest ? k : r, rest ? 'That is how many full groups there are. The question asks what is left over.' : 'That is what is left over. The question asks how many full ones there are.'], [k + 1, 'The last one would not be full.']], [`All together: ${p} × ${n} = ${all}.`, `Groups of ${d}: ${k} × ${d} = ${k * d}, and ${all} − ${k * d} = ${r}.`, rest ? `So ${r} ${r === 1 ? 'is' : 'are'} left over.` : `So there are ${k} full ones.`], [{ parts: range(p, () => [n, SKY]) }, { parts: [...range(k, () => [d, SUN]), ...(r ? [[r, CORAL, r, true]] : [])] }]); },
    pay(rng, a, b, c, note) { const [w] = oneOf(rng, STORIES.pay), cost = a * b + c, n = note - cost; return q(tell(rng, `${w} {N} pays with $${note}. How much money does {N} get back?`, { a, b: `$${b}`, c: `$${c}` }).replaceAll(' dollars', ''), '$', n, [[cost, 'That is what it costs. How much comes back?'], [note - a * b, `Do not forget the $${c}.`], [Math.abs(note - a - b - c), `There are ${a} of them, and each costs $${b}. So multiply first.`], [Math.abs(note - b - c), `That is for one only. There are ${a}.`]], [`First ${a} at $${b} each: ${a} × ${b} = ${a * b}. Then ${a * b} + ${c} = ${cost}.`, `Take the cost away: $${note} − $${cost} = $${n}.`], [{ parts: [[cost, CORAL, `$${cost}`], [n, SKY, `$${n}`]] }]); },
  };

  // ---------- Which story at which level ----------
  const M = MAKE, spare = (rng, a, b) => { for (;;) { const x = int(rng, 8, 11); if (x !== a && x !== b) return x; } };
  const near20 = rng => { const n = int(rng, 11, 20), b = int(rng, 3, 9), kind = rng(); return kind < .45 ? M.more(rng, 'more', n - b, b) : kind < .9 ? M.less(rng, 'less', n, b) : M.less(rng, 'gap', n, b); };
  const twoDigits = rng => { const a = int(rng, 14, 58), b = int(rng, 12, 39), kind = rng(); return kind < .4 ? M.more(rng, 'more', a, b) : kind < .8 ? M.less(rng, 'less', a + b, b) : M.less(rng, 'gap', a + b, a); };
  const readWell = rng => { const a = int(rng, 14, 48), b = int(rng, 12, 39), kind = int(rng, 0, 2); return kind === 0 ? M.before(rng, a, b) : kind === 1 ? M.more(rng, 'spareMore', a, b, spare(rng, a, b)) : M.less(rng, 'spareLess', a + b, b, spare(rng, a, b)); };
  const twoSmall = rng => { const b = int(rng, 2, 8), c = int(rng, 2, 6), a = int(rng, 8, 12); return b === c ? twoSmall(rng) : rng() < .5 ? M.outIn(rng, a, c, b) : M.inOut(rng, a, b, c); };
  const twoStep = (lo, hi, top) => rng => { const a = int(rng, lo, hi), b = int(rng, 5, top), c = int(rng, 4, top); return b === c || b >= a ? twoStep(lo, hi, top)(rng) : rng() < .5 ? M.outIn(rng, a, b, c) : M.inOut(rng, a, b, c); };
  const FEW = [2, 3, 5, 10], groups = rng => M.times(rng, int(rng, 2, 6), oneOf(rng, FEW)), shares = rng => M.share(rng, oneOf(rng, FEW.slice(0, 3)), int(rng, 2, 9)), groupsMore = rng => rng() < .5 ? M.timesMore(rng, int(rng, 2, 6), oneOf(rng, FEW), int(rng, 2, 9)) : M.timesLess(rng, int(rng, 3, 6), oneOf(rng, [3, 5, 10]), int(rng, 2, 8));
  const rest = rng => { const n = int(rng, 6, 9), p = int(rng, 3, 7), d = int(rng, 4, 8); return n === d ? rest(rng) : M.refill(rng, p, n, d); };
  const POINTS = { // point: { level: [how often, makers] }
    'mt_VAWV_l7J0D': { 1: [.5, [near20]], 2: [.5, [near20]], 3: [.8, [twoSmall]] }, 'mt_yTWxkzzoOZ': { 1: [.8, [near20]], 2: [.6, [twoDigits]], 3: [.8, [readWell]] },
    'mt_Zdv-b-iW5K': { 1: [.8, [groups]], 2: [.8, [groups, shares]], 3: [.8, [groupsMore]] },
    'mt_AR-K72OIIO': { 1: [.8, [rng => M.timesMore(rng, int(rng, 3, 9), oneOf(rng, [2, 3, 4, 5, 10]), int(rng, 3, 9))]], 2: [.8, [rng => M.twoGroups(rng, int(rng, 2, 5), int(rng, 3, 6), int(rng, 2, 5), int(rng, 7, 9))]], 3: [.8, [rng => M.asMany(rng, int(rng, 6, 18), int(rng, 3, 5))]] },
    'mt_CDa5AVakLE': { 1: [.6, [rng => { const a = int(rng, 20, 45) * 10, b = int(rng, 6, 15) * 10, c = int(rng, 5, 19) * 5; return b === c ? M.outIn(rng, a, b, c + 5) : rng() < .5 ? M.outIn(rng, a, b, c) : M.inOut(rng, a, b, c); }]], 2: [.6, [rng => M.both(rng, int(rng, 150, 290), int(rng, 25, 95), rng() < .5)]], 3: [.6, [rng => M.target(rng, int(rng, 12, 15) * 100, int(rng, 80, 110) * 5, int(rng, 30, 79) * 5)]] },
    'mt_p-nbe0w_lf': { 1: [.8, [rng => M.takeShare(rng, int(rng, 3, 6), int(rng, 4, 9), int(rng, 2, 9))]], 2: [.8, [rest]], 3: [.8, [rng => M.pay(rng, int(rng, 3, 5), int(rng, 4, 8), int(rng, 2, 6), 50)]] },
  };

  // ---------- Other stories for the thinking questions ----------
  const THINKS = { gainLose: twoStep(20, 48, 19), groupsPlus: rng => M.timesMore(rng, int(rng, 3, 6), oneOf(rng, [2, 3, 4, 5, 10]), int(rng, 2, 9)), shareRest: rng => M.takeShare(rng, int(rng, 3, 5), int(rng, 3, 8), int(rng, 2, 8)), moreThan: rng => M.both(rng, int(rng, 12, 30), int(rng, 3, 11), true), eggsUsed: rng => M.timesLess(rng, int(rng, 3, 6), int(rng, 3, 6), int(rng, 4, 8)) };
  function think(id, rng) {
    if (!THINKS[id] || rng() < .15) return dress(THINK.find(t => t.id === id).make(rng), rng);
    const { picture, explain, ...rest } = THINKS[id](rng);
    return rest;
  }

  // The eight names of the makers become other common names, the same one everywhere in the question
  const OLD = new RegExp(`\\b(${T.NAMES.join('|')})\\b`, 'g');
  function dress(q, rng) {
    const words = JSON.stringify(q), old = [...new Set(words.match(OLD))];
    if (!old.length) return q;
    const now = some(rng, PEOPLE.filter(n => !words.includes(n) || old.includes(n)), old.length);
    return JSON.parse(words.replace(OLD, n => now[old.indexOf(n)]));
  }
  return { STORIES, POINTS, THINKS, PEOPLE, think, dress };
})();

if (typeof module !== 'undefined') module.exports = MATHS_STORIES;
