// Twelve more kinds of challenge questions, like the hard ones at the end of a Year 3 test: several steps, money and time together, a table to work with, one line that is wrong, and more than one rule to keep.
// A question looks the same as in challenge.js. They join CHALLENGE.KINDS and have test: true. Half of the challenge questions in Today are of these (pickChallenges in core.js).
// All stories and tables were made up for this page.
if (typeof module !== 'undefined') Object.assign(globalThis, { PICTURES: require('./pictures.js'), CHALLENGE: require('./challenge.js') });
(() => {
  const { int, oneOf, range, sum, shuffle, some, NAMES, many, svg, below, hops } = PICTURES.TOOLS, { until, choose, typed, table } = CHALLENGE.TOOLS;
  const T = { two: 'mt_anAe11HAEH', more: 'mt_p-nbe0w_lf', money: 'mt_iQYPw8bMfN', long: 'mt_4emC463IyW' };
  const pic = (rows, about, on = []) => svg(table(rows, { on }), about);
  const at = m => `${Math.floor((m - 1) / 60) % 12 + (m % 60 ? 0 : 1) || 12}:${String(m % 60).padStart(2, '0')}`; // minutes after 12 as a time
  const long = m => [m >= 60 && many(Math.floor(m / 60), 'hour'), m % 60 && `${m % 60} minutes`].filter(Boolean).join(' and ');
  const cap = s => s[0].toUpperCase() + s.slice(1);

  // ==================== A table, and something to work out ====================
  const STALLS = [['the snack stall', [['muffin', 'muffins'], ['juice', 'juices'], ['sandwich', 'sandwiches'], ['apple', 'apples']]], ['the toy stall', [['ball', 'balls'], ['kite', 'kites'], ['puzzle', 'puzzles'], ['whistle', 'whistles']]],
    ['the plant stall', [['fern', 'ferns'], ['herb', 'herbs'], ['palm', 'palms'], ['rose', 'roses']]], ['the art stall', [['pencil', 'pencils'], ['brush', 'brushes'], ['notebook', 'notebooks'], ['stencil', 'stencils']]]];
  const shoptable = until(rng => {
    const [stall, all] = oneOf(rng, STALLS), goods = shuffle(rng, all), cost = shuffle(rng, range(8, i => i + 2)).slice(0, 4), [[x, xs], [y]] = goods, [p, r] = cost, n = int(rng, 2, 4), who = oneOf(rng, NAMES), kind = int(rng, 1, 3), note = oneOf(rng, [20, 50]), all2 = n * p + r;
    if (all2 >= note || n * p <= r || p === n) return;
    const order = shuffle(rng, range(4)), picture = pic([['What', 'Price'], ...order.map(i => [goods[i][0], `$${cost[i]}`])], 'The prices at a stall');
    const start = `Look at the prices at ${stall}. `, base = { topic: T.money, key: [kind, stall, n, p, r, note, x, y].join(), picture }, first = `One ${x} costs $${p}. What do ${n} ${xs} cost?`, look = 'Find the prices you need in the table. Leave the others out.';
    const rows = [['What', 'Price'], [`${n} ${xs}`, `${n} × $${p} = $${n * p}`], [`1 ${y}`, `$${r}`]];
    if (kind === 1) return { ...base, text: `${start}${who} buys ${n} ${xs} and 1 ${y}. How much does ${who} pay?`,
      ...typed(all2, '$', [[n * p, `Those are only the ${xs}. There is 1 ${y} too.`], [p + r, `You paid for only one ${x}. ${who} buys ${n}.`], [n * (p + r), `${who} buys ${n} ${xs}, but only 1 ${y}.`], [n + p + r, `You added the number of ${xs}. It is ${n} times the price.`]]),
      hints: [look, first], steps: [`The ${xs}: ${n} × ${p} = ${many(n * p, 'dollar')}.`, `Add the ${y}: ${n * p} + ${r} = ${many(all2, 'dollar')}.`], explain: pic([...rows, ['Altogether', `$${all2}`]], 'What was bought, with the prices', [3]) };
    if (kind === 2) return { ...base, text: `${start}${who} buys ${n} ${xs} and 1 ${y}, and pays with a $${note} note. How much change does ${who} get?`,
      ...typed(note - all2, '$', [[all2, `That is what ${who} pays. How much comes back?`], [n * p, `That is what the ${xs} cost. Add the ${y}. Then find the change.`], [note - n * p, `You forgot to pay for the ${y}.`], [note - p - r, `You paid for only one ${x}. ${who} buys ${n}.`], [note - r, `You forgot to pay for the ${xs}.`]]),
      hints: [look, first], steps: [`The ${xs}: ${n} × ${p} = ${many(n * p, 'dollar')}.`, `With the ${y}: ${n * p} + ${r} = ${many(all2, 'dollar')}.`, `The change: ${note} − ${all2} = ${many(note - all2, 'dollar')}.`], explain: pic([...rows, ['Altogether', `$${all2}`], ['Change', `$${note - all2}`]], 'What was bought, and the change', [4]) };
    return { ...base, text: `${start}How much more do ${n} ${xs} cost than 1 ${y}?`,
      ...typed(n * p - r, '$', [[n * p, `That is the price of the ${xs}. How much more is it than the ${y}?`], [Math.abs(p - r), `You looked at only one ${x}. There are ${n}.`], [all2, 'You added. “How much more” asks for the difference.'], [r, `That is the price of the ${y}.`]]),
      hints: [look, first], steps: [`The ${xs}: ${n} × ${p} = ${many(n * p, 'dollar')}.`, `The ${y} costs ${many(r, 'dollar')}. The difference: ${n * p} − ${r} = ${many(n * p - r, 'dollar')}.`], explain: pic([...rows, ['Difference', `$${n * p - r}`]], 'The two prices and the difference', [3]) };
  });

  // Numbers that are missing in a table with totals
  const COUNTS = [['how many books two classes read in two weeks', 'books', ['Class A', 'Class B'], ['Week 1', 'Week 2'], 'read'], ['how many points two teams scored in two games', 'points', ['Red team', 'Blue team'], ['Game 1', 'Game 2'], 'score'], ['how many seeds two groups planted on two days', 'seeds', ['Group 1', 'Group 2'], ['Monday', 'Tuesday'], 'plant']];
  const holes = until(rng => {
    const [what, unit, sides, heads, did] = oneOf(rng, COUNTS), [a, b, c, d] = range(4, () => int(rng, 4, 19)), kind = int(rng, 1, 3), one = a + b, two = c + d, all = one + two, half = one > two;
    if (new Set([a, b, c, d]).size < 4 || Math.abs(one - two) < 3) return;
    const full = [['', ...heads, 'Total'], [sides[0], a, b, one], [sides[1], c, d, two], ['Both', '', '', all]], hide = cells => full.map((row, y) => row.map((v, x) => cells[`${y}${x}`] ?? v));
    const base = { topic: T.two, key: [kind, a, b, c, d].join() }, table1 = `The table shows ${what}.`;
    if (kind === 1) return { ...base, text: `${table1} The totals are missing. What number belongs where the ? is?`, picture: pic(hide({ 13: '', 23: '', 33: '?' }), 'A table with missing totals'),
      ...typed(all, unit, [[one, `That is only the row ${sides[0]}.`], [two, `That is only the row ${sides[1]}.`], [a + c, `That is only ${heads[0]}.`], [b + d, `That is only ${heads[1]}.`]]),
      hints: [`The ? stands for all the ${unit} of both rows.`, `Find the total of the row ${sides[0]} first.`], steps: [`${sides[0]}: ${a} + ${b} = ${one}.`, `${sides[1]}: ${c} + ${d} = ${two}.`, `Both rows together: ${one} + ${two} = ${all}.`], explain: pic(full, 'The table with every number', [3]) };
    if (kind === 2) return { ...base, text: `${table1} Some numbers are missing. What number belongs where the ? is?`, picture: pic(hide({ 11: '?', 13: '' }), 'A table with missing numbers'),
      ...typed(a, unit, [[one, `That is the total of the row ${sides[0]}. Take ${heads[1]} away.`], [all - b, `The ${all} counts both rows. Find the total of the row ${sides[0]} first.`], [all - two + b, `The row ${sides[0]} has ${one} altogether. Take ${heads[1]} away.`], [Math.abs(two - b), 'You mixed the two rows. Stay in one row.']]),
      hints: ['Start with the last column. Which total is missing there?', `Both rows together are ${all}. The row ${sides[1]} is ${two}. What is left for the row ${sides[0]}?`], steps: [`The row ${sides[0]} has ${all} − ${two} = ${one} altogether.`, `Without ${heads[1]}: ${one} − ${b} = ${a}.`, `Check: ${a} + ${b} + ${c} + ${d} = ${all}.`], explain: pic(full, 'The table with every number', [1]) };
    return { ...base, text: `${table1} The totals are missing. How many more ${unit} did ${sides[half ? 0 : 1]} ${did} than ${sides[half ? 1 : 0]}?`, picture: pic(hide({ 13: '', 23: '', 33: '' }).slice(0, 3), 'A table without totals'),
      ...typed(Math.abs(one - two), unit, [[all, 'You added everything. The question asks for the difference.'], [Math.max(one, two), `That is all of ${sides[half ? 0 : 1]}. Compare it with ${sides[half ? 1 : 0]}.`], [Math.min(one, two), `That is all of ${sides[half ? 1 : 0]}. How many more does the other one have?`], [Math.abs(a - c), `You compared only ${heads[0]}.`], [Math.abs(b - d), `You compared only ${heads[1]}.`]]),
      hints: ['Find both totals first. Then compare them.', `Add the row ${sides[0]}: ${a} + ${b}.`], steps: [`${sides[0]}: ${a} + ${b} = ${one}.`, `${sides[1]}: ${c} + ${d} = ${two}.`, `The row ${sides[half ? 0 : 1]} has more: ${Math.max(one, two)} − ${Math.min(one, two)} = ${Math.abs(one - two)}.`], explain: pic(full.slice(0, 3), 'The table with both totals', [half ? 1 : 2]) };
  });

  // Price times number sold, more than once
  const SALES = [['Class 3 sells food at the fair.', ['Pie', 'Cake', 'Juice']], ['Class 3 sells things that they made.', ['Card', 'Candle', 'Bracelet']], ['Class 3 sells plants at the fair.', ['Fern', 'Rose', 'Cactus']]];
  const stall = until(rng => {
    const [story, goods] = oneOf(rng, SALES), cost = some(rng, [2, 3, 4, 5, 6], 3), sold = some(rng, range(8, i => i + 3), 3), made = cost.map((c, i) => c * sold[i]), all = sum(made), kind = int(rng, 1, 2), want = Math.ceil((all + 5) / 10) * 10, a = made.indexOf(Math.max(...made)), b = made.indexOf(Math.min(...made)), low = goods.map(g => g.toLowerCase());
    if (all > 95 || new Set(made).size < 3 || cost.some(c => sold.includes(c))) return;
    const picture = pic([['What', 'Price', 'How many sold'], ...goods.map((g, i) => [g, `$${cost[i]}`, sold[i]])], 'The prices and how many were sold'), rows = [['What', 'Money'], ...goods.map((g, i) => [g, `${sold[i]} × $${cost[i]} = $${made[i]}`])];
    const base = { topic: T.more, key: [kind, cost, sold].join(), picture }, each = goods.map((g, i) => `${g}: ${sold[i]} × ${cost[i]} = ${many(made[i], 'dollar')}.`);
    if (kind === 1) return { ...base, text: `${story} They want to make $${want}. How much more money do they need?`,
      ...typed(want - all, '$', [[all, 'That is the money they have. How much more do they need?'], ...made.map((m, i) => [want - m, `That is right only for the row ${goods[i]}. Add the other rows too.`]), [want - sum(cost), 'You used every price only once. Look at how many were sold.'], [want - sum(sold), 'You counted the things. How much money is each one?']]),
      hints: ['One row tells you about one kind of thing. Work out the money for each row.', `Start with the row ${goods[0]}. They sold ${sold[0]}, and each one costs $${cost[0]}.`], steps: [...each, `Altogether: ${made.join(' + ')} = ${many(all, 'dollar')}.`, `Still missing: ${want} − ${all} = ${many(want - all, 'dollar')}.`], explain: pic([...rows, ['Altogether', `$${all}`], ['Missing', `$${want - all}`]], 'The money for each row', [5]) };
    return { ...base, text: `${story} Look at the rows ${goods[a]} and ${goods[b]}. How much more money do they get from ${goods[a]} than from ${goods[b]}?`,
      ...typed(made[a] - made[b], '$', [[made[a], `That is all the money from the row ${goods[a]}. Compare it with the row ${goods[b]}.`], [made[b], `That is the money from the row ${goods[b]}. How much more is the other row?`], [made[a] + made[b], 'You added. “How much more” asks for the difference.'], [Math.abs(sold[a] - sold[b]), 'You compared how many were sold. Work out the money first.'], [Math.abs(cost[a] - cost[b]), 'You compared the prices. Work out the money for all of them first.']]),
      hints: ['Work out the money for the two rows. Then compare.', `The row ${goods[a]}: they sold ${sold[a]}, and each one costs $${cost[a]}.`], steps: [each[a], each[b], `The difference: ${made[a]} − ${made[b]} = ${many(made[a] - made[b], 'dollar')}.`], explain: pic([rows[0], rows[a + 1], rows[b + 1], ['Difference', `$${made[a] - made[b]}`]], 'The money for the two rows', [3]) };
  });

  // ==================== Three steps ====================
  // lines: what each step is for, the sum, and what it gives. A wrong answer that stops early gets the words of the step it stopped at.
  const work = (lines, about = 'The steps in a table') => pic([['Step', 'Sum'], ...lines.map(([what, sum1, n]) => [what, `${sum1} = ${n}`])], about, [lines.length]);
  const threesteps = until(rng => {
    const [who, pal] = some(rng, NAMES, 2), kind = int(rng, 1, 5);
    let story, unit, lines, traps, first;
    if (kind === 1) {
      const [n, k, a, b] = [int(rng, 3, 6), int(rng, 5, 9), int(rng, 3, 9), int(rng, 3, 9)], all = n * k; if (a === b || all - a - b < 3) return;
      story = `${who} buys ${n} packs of ${k} stickers. ${who} gives ${a} stickers to ${pal} and puts ${b} on a poster. How many stickers are left?`; unit = 'stickers'; first = `${n} packs of ${k} stickers: how many is that?`;
      lines = [['All the stickers', `${n} × ${k}`, all], [`After ${pal}`, `${all} − ${a}`, all - a], ['After the poster', `${all - a} − ${b}`, all - a - b]];
      traps = [[all, 'Those are all the stickers. Some of them are gone now.'], [all - a, 'Some stickers are on the poster. Take them away too.'], [all - b, `${pal} got some stickers. Take them away too.`], [all - a + b, 'The ones on the poster are used. Take them away.'], [Math.abs(n + k - a - b), `${n} packs of ${k} means ${n} × ${k}.`]]; }
    if (kind === 2) {
      const [g, n] = [int(rng, 4, 8), int(rng, 5, 9)], bad = int(rng, 2, 9), a = int(rng, 12, g * n + bad - 10), b = g * n + bad - a; if (b < 10 || a === b || bad === g) return;
      story = `A farmer picks ${a} lemons in the morning and ${b} in the afternoon. ${bad} of them are too small to sell. The others go into bags of ${g}. How many bags does the farmer fill?`; unit = 'bags'; first = 'How many lemons did the farmer pick in the whole day?';
      lines = [['All the lemons', `${a} + ${b}`, a + b], ['Without the small ones', `${a + b} − ${bad}`, a + b - bad], ['Bags', `${a + b - bad} ÷ ${g}`, n]];
      traps = [[a + b, 'Those are all the lemons. The question asks for the bags.'], [a + b - bad, `Those are the lemons to sell. Now put them into bags of ${g}.`], [a + b - bad - g, `You took away one bag. How many bags of ${g} can you fill?`], [Math.floor((a + b) / g), n === Math.floor((a + b) / g) ? '' : 'Take the small ones away before you fill the bags.'], [g, 'That is how many lemons go into one bag.']]; }
    if (kind === 3) {
      const a = int(rng, 6, 15), left = int(rng, 8, 30), all = 3 * a + left; if (left === a || left === 2 * a) return;
      story = `${who} reads a book with ${all} pages. On Monday ${who} reads ${a} pages. On Tuesday ${who} reads double that. How many pages are left to read?`; unit = 'pages'; first = `How many pages does ${who} read on Tuesday? It is double ${a}.`;
      lines = [['Tuesday', `2 × ${a}`, 2 * a], ['Both days', `${a} + ${2 * a}`, 3 * a], ['Still to read', `${all} − ${3 * a}`, left]];
      traps = [[3 * a, `That is how many pages ${who} has read. How many are left?`], [all - a, 'You took away only Monday.'], [all - 2 * a, `On Tuesday alone ${who} reads double. Take Monday away too.`], [all - 2 * a - 2, 'Double means two times as many, not 2 more.'], [2 * a, 'Those are the pages of Tuesday.']]; }
    if (kind === 4) {
      const [a, n, b, k] = [int(rng, 2, 5), int(rng, 5, 8), int(rng, 2, 4), int(rng, 3, 4)], go = int(rng, 3, 9), all = a * n + b * k; if (a === b) return;
      story = `There are ${a} long tables with ${n} children at each, and ${b} small tables with ${k} children at each. Then ${go} children go out to play. How many children are still at the tables?`; unit = 'children'; first = `How many children sit at the ${a} long tables?`;
      lines = [['Long tables', `${a} × ${n}`, a * n], ['Small tables', `${b} × ${k}`, b * k], ['At the tables', `${a * n} + ${b * k} − ${go}`, all - go]];
      traps = [[all, 'That is before some children go out to play.'], [a * n - go, 'You forgot the children at the small tables.'], [Math.abs(b * k - go), 'You forgot the children at the long tables.'], [all + go, 'The children who go out are not at the tables any more. Take them away.'], [a + n + b + k - go, `${a} tables with ${n} children at each means ${a} × ${n}.`]]; }
    if (kind === 5) {
      const [n, k, d, each] = [int(rng, 3, 6), int(rng, 5, 9), int(rng, 3, 5), int(rng, 3, 9)], all = n * k, keep = all - d * each; if (keep < 2 || keep > 9 || keep === d || each === keep) return;
      story = `${who} bakes ${n} trays with ${k} scones on each tray. ${who} keeps ${keep} scones and shares the others equally between ${d} neighbours. How many scones does each neighbour get?`; unit = 'scones'; first = `${n} trays with ${k} scones on each: how many is that?`;
      lines = [['All the scones', `${n} × ${k}`, all], ['To give away', `${all} − ${keep}`, all - keep], ['For each neighbour', `${all - keep} ÷ ${d}`, each]];
      traps = [[all, 'Those are all the scones. Some stay at home, and the others are shared.'], [all - keep, `That is for all ${d} neighbours together. How many does each one get?`], [Math.floor(all / d), Math.floor(all / d) === each ? '' : `First take away the ${keep} that ${who} keeps.`], [all - keep - d, `You took away ${d}. Share the scones between the ${d} neighbours.`], [keep, `Those are the ones that ${who} keeps.`]]; }
    const n = lines.at(-1)[2];
    if (lines.slice(0, -1).some(l => l[2] === n)) return; // who stops early must not be right
    return { topic: T.more, key: [kind, ...lines.map(l => l[1])].join(), text: story, picture: '', ...typed(n, unit, traps.filter(t => t[1])), hints: ['This story needs three steps. Do one step at a time, and write down what each number means.', first],
      steps: lines.map(([what, s, x]) => `${what}: ${s} = ${x}.`), explain: work(lines) };
  });

  // More people than fit, and every full or half-full one costs money
  const TRIPS = [['children and', 'teachers go to the zoo by minibus, all at the same time. One minibus holds', 'people', 'It costs', 'to hire one minibus', 'minibus', 'minibuses', 20, 40], ['children and', 'parents go camping. One tent has room for', 'people', 'It costs', 'to hire one tent', 'tent', 'tents', 5, 12], ['children and', 'parents want to row on the lake, all at the same time. One boat has room for', 'people', 'It costs', 'to hire one boat', 'boat', 'boats', 6, 15]];
  const packtrip = until(rng => {
    const [w1, w2, w3, w4, w5, one, more, lo, hi] = oneOf(rng, TRIPS), hold = one === 'minibus' ? int(rng, 8, 12) : int(rng, 3, 6), a = int(rng, 11, 30), b = int(rng, 2, 7), all = a + b, full = Math.floor(all / hold), need = full + 1, price = one === 'minibus' ? oneOf(rng, [20, 30, 40]) : int(rng, lo, hi), left = all % hold;
    if (!left || full < 2 || full > 6 || Math.ceil(a / hold) === need || need * price > 200 || price === hold) return;
    return { topic: T.more, key: [one, a, b, hold, price].join(), text: `${a} ${w1} ${b} ${w2} ${hold} ${w3}. ${w4} $${price} ${w5}. How much do they have to pay altogether?`, picture: '',
      ...typed(need * price, '$', [[full * price, `That pays for ${full} ${more}. Then ${left === 1 ? 'one person has' : `${left} people have`} no place.`], [need, `That is how many ${more} they need. Now find out what they cost.`], [Math.ceil(a / hold) * price, `That pays only for the children. The ${w2.split(' ')[0]} need a place too.`], [price, `That is the price of one ${one}. How many do they need?`], [all * price, `The price is for a whole ${one}, not for each person.`], [all, 'That is how many people there are.']]),
      hints: [`First find out how many ${more} they need. Everybody must have a place.`, `How many people are there altogether? Then count in ${hold}s until everybody has a place.`],
      steps: [`People: ${a} + ${b} = ${all}.`, `${full} ${more} hold ${full} × ${hold} = ${full * hold} people. That is not enough, so they need ${need}.`, `${need} × ${price} = ${many(need * price, 'dollar')}.`],
      explain: pic([[cap(more), 'People', 'Price'], ...[full - 1, full, need].map(k => [k, k * hold, `$${k * price}`])], `How many people fit into the ${more}, and the price`, [3]) };
  });

  // ==================== Money and time together ====================
  const between = (a, b) => b < 720 ? `${at(a)} to ${at(b)}` : `${at(a)} in the morning to ${at(b)}${b < 780 ? '' : ' in the afternoon'}`; // over the middle of the day it says so
  const HIRE = ['bike', 'kayak', 'scooter', 'paddle boat'];
  const moneytime = until(rng => {
    const who = oneOf(rng, NAMES), kind = int(rng, 1, 3), start = 60 * int(rng, 8, 10) + oneOf(rng, [0, 15, 30, 45]);
    if (kind === 1) { // for each half hour
      const k = int(rng, 3, 6), c = int(rng, 3, 9), end = start + 30 * k, what = oneOf(rng, HIRE), hours = Math.floor(k / 2), stops = range(k + 1, i => at(start + 30 * i)); if (k === c || k * c === k + c) return;
      return { topic: T.long, key: [1, start, k, c].join(), text: `It costs $${c} to hire a ${what} for half an hour. ${who} takes one at ${at(start)} and brings it back at ${at(end)}. How much does ${who} pay?`, picture: '',
        ...typed(k * c, '$', [[hours * c, 'You counted whole hours. The price is for half an hour.'], [k, 'That is how many half hours it is. Now find the price.'], [(k + 1) * c, 'That is one half hour too many. Count the jumps, not the times.'], [(k - 1) * c, 'One half hour is missing. Count the jumps from start to end.'], [c, 'That is the price for only one half hour.'], [k + c, 'You added. Each half hour costs the same, so multiply.']]),
        hints: ['First find out how many half hours it is. Then think about the money.', `Jump in half hours: ${at(start)}, ${at(start + 30)}, and so on. Stop at ${at(end)}.`],
        steps: [`From ${at(start)} to ${at(end)} it is ${long(end - start)}.`, `That is ${k} half hours.`, `${k} × ${c} = ${many(k * c, 'dollar')}.`], explain: svg(hops(stops, range(k, () => `$${c}`)), 'Jumps of half an hour, and each one costs money') }; }
    if (kind === 2) { // for each hour, and a wish
      const k = int(rng, 2, 4), c = int(rng, 4, 9), end = start + 60 * k, need = int(rng, 4, 20), price = k * c + need, thing = oneOf(rng, ['drum', 'kite', 'board game', 'torch']); if (need === k * c || need === c || k === c) return;
      return { topic: T.long, key: [2, start, k, c, need].join(), text: `${who} washes dogs from ${between(start, end)} and gets $${c} for each hour. ${who} wants to buy a ${thing} for $${price}. How much more money does ${who} need?`, picture: '',
        ...typed(need, '$', [[k * c, `That is what ${who} gets. How much more does ${who} need?`], [price - c, `That is for only one hour of work. ${who} works from ${at(start)} to ${at(end)}.`], [price - k, 'You took away the hours. How much money is each hour?'], [price - (k + 1) * c, 'That is one hour too many. Count the jumps, not the times.'], [price - (k - 1) * c, 'One hour is missing. Count the jumps from start to end.'], [price + k * c, 'You added. The money from the dogs helps to pay.']]),
        hints: [`First find out how many hours ${who} works.`, `From ${at(start)} to ${at(start + 60)} is one hour. Keep going until ${at(end)}.`],
        steps: [`From ${at(start)} to ${at(end)} it is ${k} hours.`, `${who} gets ${k} × ${c} = ${many(k * c, 'dollar')}.`, `Still missing: ${price} − ${k * c} = ${many(need, 'dollar')}.`], explain: svg(hops(range(k + 1, i => at(start + 60 * i)), range(k, () => `$${c}`)), 'Jumps of one hour, and each one brings money') }; }
    const k = int(rng, 3, 5), first = int(rng, 5, 9), c = int(rng, 2, 4), end = start + 60 * k, n = first + (k - 1) * c; // the first hour has its own price
    if (k * first === first + k * c) return;
    return { topic: T.long, key: [3, start, k, first, c].join(), text: `A car park costs $${first} for the first hour and $${c} for every hour after that. A car is there from ${between(start, end)}. How much does it cost?`, picture: '',
      ...typed(n, '$', [[first + k * c, 'You paid for the first hour two times.'], [k * first, 'Only the first hour has that price. The others are cheaper.'], [k * c, 'The first hour has another price.'], [first + c, `That pays for 2 hours. How long is the car there?`], [k * (first + c), 'Each hour has only one price. Look at the first hour alone.']]),
      hints: ['Find out how many hours it is. Then look at the first hour alone.', `The first hour goes from ${at(start)} to ${at(start + 60)}. How many hours come after that?`],
      steps: [`From ${at(start)} to ${at(end)} it is ${k} hours.`, `The first hour costs ${many(first, 'dollar')}. The other ${k - 1} hours cost ${k - 1} × ${c} = ${many((k - 1) * c, 'dollar')}.`, `${first} + ${(k - 1) * c} = ${many(n, 'dollar')}.`], explain: svg(hops(range(k + 1, i => at(start + 60 * i)), range(k, i => `$${i ? c : first}`)), 'Jumps of one hour, with the price of each') };
  });

  // From the end back to the start
  const EVENTS = [['The puppet show starts', 'the show starts', 'The walk to the hall'], ['The soccer game starts', 'the game starts', 'The walk to the park'], ['The swimming lesson starts', 'the lesson starts', 'The bus ride to the pool'], ['The film starts', 'the film starts', 'The walk to the cinema']], BEFORE = [['to have a snack', 'the snack'], ['to pack a bag', 'packing the bag'], ['to feed the dog', 'feeding the dog']];
  const clockback = until(rng => {
    const [starts, then, way] = oneOf(rng, EVENTS), who = oneOf(rng, NAMES), [job, doing] = oneOf(rng, BEFORE), early = oneOf(rng, [5, 10, 15]), [walk, ready] = some(rng, [15, 20, 25, 30, 35, 40], 2), t = 60 * int(rng, 2, 5) + oneOf(rng, [0, 15, 30, 45, 10, 50]), n = t - early - walk - ready;
    if (Math.floor(n / 60) === Math.floor(t / 60) || n < 60) return;
    const c = choose(rng, { text: at(n) }, shuffle(rng, [{ text: at(n + early), why: `Then ${who} gets there just when ${then}. ${who} wants to be early.` }, { text: at(n + ready), why: `That is when ${who} has to leave. ${who} needs ${ready} minutes ${job} first.` }, { text: at(n + walk), why: `${way} takes ${walk} minutes. Go back that far too.` }, { text: at(t + early + walk + ready), why: 'You went forwards. Start at the end and go back.' }, { text: at(n + 60), why: 'That is one hour too late. Go back past the hour in two jumps.' }].filter((c, i) => i < 4 || n + 60 !== t - early))); // that one is a right step on the way
    return { topic: T.long, key: [t, early, walk, ready].join(), text: `${starts} at ${at(t)}. ${who} wants to be there ${early} minutes early. ${way} takes ${walk} minutes. Before that, ${who} needs ${ready} minutes ${job}. What is the latest time when ${who} can start ${doing}?`, picture: '', ...c,
      hints: ['You know the end. Go back from there, one step at a time.', `${who} wants to be there ${early} minutes before ${at(t)}. What time is that?`],
      steps: [`${early} minutes before ${at(t)} is ${at(t - early)}. That is when ${who} wants to be there.`, `${walk} minutes before that is ${at(t - early - walk)}. That is when ${who} has to leave.`, `${ready} minutes before that is ${at(n)}. That is when ${who} has to start.`],
      explain: svg(hops([at(n), at(n + ready), at(t - early), at(t)], [`${ready} min`, `${walk} min`, `${early} min`]), 'The whole time, from the beginning to the start') };
  });

  // ==================== One line is wrong ====================
  const slipstep = until(rng => {
    const [who, pal] = some(rng, NAMES, 2), kind = int(rng, 1, 3), [n, p, b] = [int(rng, 3, 6), int(rng, 4, 9), int(rng, 5, 12)], end = kind === 1 ? 50 : 0;
    if (n === p) return;
    // Each line: what it is for, a, sign, b
    const plan = kind === 1 ? { story: `${who} buys ${n} caps for $${p} each and a bag for $${b}. ${who} pays with a $50 note. How much change does ${who} get?`, says: ['The caps', 'With the bag', 'The change'], signs: ['×', '+', '−'], use: [n, b, end], back: ['', 'The bag has to be paid too, so add it.', 'The change is what is left of the $50.'] }
      : kind === 2 ? { story: `${who} fills ${n} bags with ${p} marbles in each. ${who} finds ${b} more marbles. Then ${who} gives 10 marbles to a friend. How many marbles does ${who} have now?`, says: ['In the bags', 'With the new ones', 'After the gift'], signs: ['×', '+', '−'], use: [n, b, 10], back: ['', 'Finding more means add.', 'Giving away means take away.'] }
      : { story: `${who} plants ${n} rows of ${p} beans. ${b} of the beans do not grow. Then ${who} plants 10 more, and they all grow. How many beans grow?`, says: ['In the rows', 'Without the lost ones', 'With the new ones'], signs: ['×', '−', '+'], use: [n, b, 10], back: ['', 'These beans do not grow, so take them away.', 'The new ones grow too, so add them.'] };
    const f = (x, s, y) => s === '×' ? x * y : s === '+' ? x + y : x - y, bad = int(rng, 0, 2), how = bad ? oneOf(rng, ['sum', 'sign']) : 'sum', other = { '+': '−', '−': '+' };
    let now = null, slip;
    const line = (i, prev, wrong) => { const s = wrong && how === 'sign' ? other[plan.signs[i]] : plan.signs[i], x = i ? prev : n, y = i ? plan.use[i] : p, [l, r] = kind === 1 && i === 2 ? [50, prev] : [x, y], real = f(l, s, r); return { s, l, r, real, says: wrong && how === 'sum' ? real + (s === '×' ? oneOf(rng, [p, -p]) : oneOf(rng, [10, -10])) : real }; };
    const lines = range(3, i => { const l = line(i, now, i === bad); now = l.says; if (i === bad) slip = l; return l; }), good = []; let g = null; for (let i = 0; i < 3; i++) { const l = line(i, g, false); good.push(l); g = l.says; }
    if ([...lines, ...good].some(l => l.says < 1 || l.real < 1) || lines[bad].says === good[bad].says) return;
    const write = l => `${l.l} ${l.s} ${l.r} = ${l.says}`, fix = good[bad], right = { text: `Line ${bad + 1}` };
    const wrong = [0, 1, 2].filter(i => i !== bad).map(i => ({ text: `Line ${i + 1}`, why: i > bad ? 'This line uses a wrong number from a line above. Its own sum is right. Look further up.' : `${write(lines[i])} is right, and it fits the story. Look at the next line.` }));
    const list = [0, 1, 2].map(i => i === bad ? right : wrong.find(w => w.text === `Line ${i + 1}`));
    return { topic: T.more, key: [kind, n, p, b, bad, lines.map(l => l.says)].join(), text: `${plan.story} ${pal} works it out in three lines. In which line is the first mistake?`,
      picture: pic([['Line', '', 'Sum'], ...lines.map((l, i) => [i + 1, plan.says[i], write(l)])], 'Three lines of work, and one has a mistake'), choices: list, answer: bad,
      hints: ['Go line by line, from the top. Does the sign fit the story? Is the sum right?', 'A line below a mistake uses a wrong number too. So stop at the first line that does not fit.'],
      steps: [how === 'sign' ? `Look at line ${bad + 1}. ${plan.back[bad]}` : `Work out line ${bad + 1} again: ${fix.l} ${fix.s} ${fix.r} is not ${slip.says}.`, `The right line is ${write(fix)}.`, ...(bad < 2 ? [`Then the answer is ${good[2].says}, not ${lines[2].says}.`] : [])],
      explain: pic([['Line', '', 'Sum'], ...good.map((l, i) => [i + 1, plan.says[i], write(l)])], 'The three lines without a mistake', [bad + 1]) };
  });

  // ==================== More than one rule at the same time ====================
  const BUSES = ['Bus A', 'Bus B', 'Bus C', 'Bus D'], PLACES = [['swimming pool', 'pool'], ['library', 'library'], ['museum', 'museum'], ['beach', 'beach']];
  const timetable = until(rng => {
    const who = oneOf(rng, NAMES), [place] = oneOf(rng, PLACES), kind = int(rng, 1, 2), from = 60 * int(rng, 8, 10) + 5 * int(rng, 0, 3), leave = [0]; for (let i = 0; i < 3; i++) leave.push(leave[i] + 5 * int(rng, 2, 4));
    const time = some(rng, range(8, i => 15 + 5 * i), 4), go = leave.map(l => from + l), there = go.map((g, i) => g + time[i]), rows = BUSES.map((b, i) => [b, at(go[i]), at(there[i])]), picture = pic([['', 'Leaves', `At the ${place}`], ...rows], 'A timetable with four buses');
    if (new Set(there).size < 4) return;
    if (kind === 1) {
      const best = time.indexOf(Math.min(...time)), first = there.indexOf(Math.min(...there)), list = BUSES.map((text, i) => i === best ? { text } : { text, why: `${text} takes ${long(time[i])}. ${i === first ? 'It gets there first, but it also leaves early. ' : ''}Another bus is quicker.` });
      if (best === first && rng() < .8 || time.some((x, i) => i !== best && x === time[best])) return;
      return { topic: T.long, key: [1, go, time].join(), text: `These buses go to the ${place}. Which bus takes the least time to get there?`, picture, choices: list, answer: best, hints: ['The first bus to get there does not have to be the quickest one. Find out how long each ride takes.', `Bus A leaves at ${at(go[0])}. Count the minutes until ${at(there[0])}.`],
        steps: [`Find how long each ride takes: ${BUSES.map((b, i) => `${b} ${time[i]} minutes`).join(', ')}.`, `The shortest time is ${time[best]} minutes, so it is ${BUSES[best]}.`], explain: pic([['', 'Leaves', `At the ${place}`, 'Minutes'], ...rows.map((r, i) => [...r, time[i]])], 'The timetable with the time of each ride', [best + 1]) }; }
    const stop = go[0] + 5 * int(rng, 1, 6), late = Math.min(...there) + 5 * int(rng, 1, 9), ok = go.map((g, i) => g >= stop && there[i] <= late); // at the stop, and the latest time to be there
    if (ok.filter(Boolean).length !== 1 || !go.some(g => g < stop) || !go.some((g, i) => g >= stop && there[i] > late) || go.includes(stop) || there.includes(late)) return;
    const win = ok.indexOf(true), list = BUSES.map((text, i) => i === win ? { text } : { text, why: go[i] < stop ? `${text} leaves at ${at(go[i])}. ${who} is not at the bus stop yet.` : `${text} gets there at ${at(there[i])}. That is too late.` });
    return { topic: T.long, key: [2, go, time, stop, late].join(), text: `${who} gets to the bus stop at ${at(stop)} and has to be at the ${place} before ${at(late)}. Which bus can ${who} take?`, picture, choices: list, answer: win, hints: ['There are two rules. The bus must not leave too early, and it must not get there too late.', `Cross out every bus that leaves before ${at(stop)}. Then look at the other times.`],
      steps: [`Buses that leave after ${at(stop)}: ${BUSES.filter((b, i) => go[i] >= stop).join(', ')}.`, `Of these, only ${BUSES[win]} gets there before ${at(late)}.`], explain: pic([['', 'Leaves', `At the ${place}`, 'Fits'], ...rows.map((r, i) => [...r, ok[i] ? '+' : '-'])], 'The timetable, and which bus fits', [win + 1]) };
  });

  const THINGS_TO_DO = ['Painting', 'Pottery', 'Juggling', 'Dancing', 'Cooking', 'Drumming', 'Chess', 'Sewing'];
  const budget = until(rng => {
    const who = oneOf(rng, NAMES), names = some(rng, THINGS_TO_DO, 4), money = oneOf(rng, [10, 12, 15, 20]), from = 60 * int(rng, 9, 11), until1 = from + 60 * int(rng, 2, 3);
    const lasts = () => oneOf(rng, [30, 45, 60, 90]), fits = () => { const long1 = lasts(), start = from + 15 * int(rng, 0, (until1 - from - long1) / 15); return { long: long1, start, cost: int(rng, money - 6, money) }; };
    const rows = [fits(), { ...fits(), cost: money + int(rng, 1, 5), bad: 'money' }, (l => ({ long: l, start: from - 15 * int(rng, 1, 3), cost: int(rng, money - 6, money), bad: 'early' }))(lasts()), (l => ({ long: l, start: until1 - l + 15 * int(rng, 1, Math.min(3, l / 15 - 1)), cost: int(rng, money - 6, money), bad: 'late' }))(lasts())].map((r, i) => ({ ...r, name: names[i], end: r.start + r.long }));
    const list = shuffle(rng, rows), win = list.findIndex(r => !r.bad), fit = list[win];
    if (new Set(list.map(r => r.cost)).size < 3) return;
    const show = more => pic([['', 'Starts', 'Goes for', 'Costs', ...(more ? ['Ends', 'Fits'] : [])], ...list.map(r => [r.name, at(r.start), `${r.long} min`, `$${r.cost}`, ...(more ? [at(r.end), r.bad ? '-' : '+'] : [])])], 'Four things to do, with times and prices', more ? [win + 1] : []);
    return { topic: T.money, key: [money, from, until1, list.map(r => [r.start, r.long, r.cost])].join(), text: `${who} has $${money}, is free from ${at(from)} and has to leave at ${at(until1)}. ${who} wants to do one thing from start to end. Which one fits?`, picture: show(), choices: list.map(r => r.bad ? { text: r.name, why: { money: `It costs $${r.cost}. ${who} has only $${money}.`, early: `It starts at ${at(r.start)}. ${who} is not free yet.`, late: `It ends at ${at(r.end)}. ${who} has to leave before that.` }[r.bad] } : { text: r.name }), answer: win,
      hints: ['There are three rules: the money, the start and the end. Check one rule at a time.', `First cross out what costs more than $${money}. Then cross out what starts before ${at(from)}.`],
      steps: [`Too expensive: ${rows[1].name}. Too early: ${rows[2].name}.`, `${rows[3].name} starts at ${at(rows[3].start)} and goes for ${rows[3].long} minutes, so it ends at ${at(rows[3].end)}. That is too late.`, `${fit.name} fits: it costs $${fit.cost} and ends at ${at(fit.end)}.`], explain: show(true) };
  });

  // ---------- Which number am I? Every clue is needed ----------
  // A clue: [the words, does n fit?, why n does not fit, a few words for the table]
  const digits = n => [...String(n)].map(Number);
  function riddle(rng, all, clues) {
    const fit = all.filter(n => clues.every(c => c[1](n)));
    if (fit.length !== 1 || clues.some((c, i) => all.filter(n => clues.every((d, j) => j === i || d[1](n))).length < 2)) return null;
    const short = all.filter(n => clues[0][1](n) && clues[1][1](n));
    if (short.length < 2 || short.length > 7) return null;
    const [n] = fit, near = all.filter(x => x !== n).flatMap(x => { const no = clues.filter(c => !c[1](x)); return no.length === 1 ? [[x, no[0][2](x)]] : []; });
    const rest = clues.slice(2);
    return { n, traps: near, short, steps: [`Two clues make a short list: ${short.join(', ')}.`, ...(rest.length > 1 ? [`Only ${n} fits the other clues too.`] : [`${rest[0][3]}: only ${n} fits.`])], explain: pic([['Number', ...rest.map(c => c[3])], ...short.map(x => [x, ...rest.map(c => c[1](x) ? '+' : '-')])], 'The short list, tested with the other clues', [short.indexOf(n) + 1]) };
  }
  const secret = until(rng => {
    const lo = 10 * int(rng, 1, 7), hi = lo + oneOf(rng, [20, 30]), by = oneOf(rng, [3, 4, 5, 10]), s = int(rng, 4, 14), odd = rng() < .5, gap = int(rng, 1, 5);
    const between = [`I am more than ${lo} and less than ${hi}.`, n => n > lo && n < hi, n => n <= lo ? `${n} is not more than ${lo}.` : `${n} is not less than ${hi}.`, `${lo} to ${hi}`], count = [`You say me when you count in ${by}s from 0.`, n => n % by === 0, n => `Count in ${by}s from 0. You do not say ${n}.`, `Count in ${by}s`];
    const last = oneOf(rng, [[`My two digits add up to ${s}.`, n => sum(digits(n)) === s, n => `${digits(n).join(' + ')} is ${sum(digits(n))}, not ${s}.`, `Digits make ${s}`], [`My tens digit is ${gap} more than my ones digit.`, n => digits(n)[0] === digits(n)[1] + gap, n => `Look at the digits of ${n}. The tens digit is not ${gap} more than the ones digit.`, `Tens ${gap} more`],
      [`My ones digit is ${gap} more than my tens digit.`, n => digits(n)[1] === digits(n)[0] + gap, n => `Look at the digits of ${n}. The ones digit is not ${gap} more than the tens digit.`, `Ones ${gap} more`]]);
    const more = by % 2 && rng() < .4 ? [[`I am an ${odd ? 'odd' : 'even'} number.`, n => n % 2 === Number(odd), n => `${n} is ${n % 2 ? 'odd' : 'even'}.`, odd ? 'Odd' : 'Even']] : [], clues = [between, count, ...more, last], r = riddle(rng, range(89, i => i + 10), clues);
    if (!r) return;
    return { topic: T.two, key: clues.map(c => c[0]).join(), text: `${clues.map(c => c[0]).join(' ')} What number am I?`, picture: '', ...typed(r.n, '', r.traps),
      hints: ['Every clue has to be true. Use the first two clues to make a short list.', `Count in ${by}s from 0. Which of these numbers are more than ${lo} and less than ${hi}?`], steps: r.steps, explain: r.explain };
  });
  const threedigits = until(rng => {
    const h = int(rng, 1, 8) * 100, s = int(rng, 6, 20), k = int(rng, 2, 4), odd = rng() < .5, T1 = d => d[1], O = d => d[2];
    const between = [`I am a number between ${h} and ${h + 100}.`, n => n > h && n < h + 100, n => `${n} is not between ${h} and ${h + 100}.`, 'Hundreds'];
    const link = oneOf(rng, [[`My ones digit is double my tens digit.`, n => T1(digits(n)) > 0 && O(digits(n)) === 2 * T1(digits(n)), n => `The ones digit of ${n} is not double its tens digit.`, 'Ones double'], [`My tens digit is ${k} times my ones digit.`, n => O(digits(n)) > 0 && T1(digits(n)) === k * O(digits(n)), n => `The tens digit of ${n} is not ${k} times its ones digit.`, `Tens ${k} times`],
      [`My tens digit is ${k} more than my ones digit.`, n => T1(digits(n)) === O(digits(n)) + k, n => `The tens digit of ${n} is not ${k} more than its ones digit.`, `Tens ${k} more`]]);
    const adds = [`My three digits add up to ${s}.`, n => sum(digits(n)) === s, n => `${digits(n).join(' + ')} is ${sum(digits(n))}, not ${s}.`, `Digits make ${s}`], clues = [between, link, adds], r = riddle(rng, range(900, i => i + 100), clues);
    if (!r) return;
    return { topic: T.more, key: clues.map(c => c[0]).join(), text: `${clues.map(c => c[0]).join(' ')} What number am I?`, picture: '', ...typed(r.n, '', r.traps),
      hints: ['The first clue tells you the hundreds digit. Write it down.', `${link[0].replace(/^My/, 'The').replace(/ my /g, ' the ')} Try ${/more/.test(link[0]) ? '0 for the smaller digit, then 1' : '1 for the smaller digit, then 2'}, and so on.`], steps: [`The hundreds digit is ${h / 100}.`, ...r.steps], explain: r.explain };
  });

  const TEST = '像考试最后的难题', no = '有两步或多步应用题，没有';
  CHALLENGE.KINDS.push(...[
    { id: 'shoptable', name: '看价目表再算', hard: 1, topics: [T.money], missing: `${no}「从表里找数再算」`, make: shoptable },
    { id: 'holes', name: '表格里缺的数', hard: 1, topics: [T.two], missing: `${no}「用总数推缺的数」`, make: holes },
    { id: 'secret', name: '几个条件找一个数', hard: 1, topics: [T.two], missing: '有数位和倍数，没有「几个条件一起用」', make: secret },
    { id: 'threesteps', name: '三步应用题', hard: 2, topics: [T.more], missing: '', make: threesteps },
    { id: 'slipstep', name: '找错的一步', hard: 2, topics: [T.more], missing: `${no}「检查别人的算法」`, make: slipstep },
    { id: 'moneytime', name: '钱和时间一起算', hard: 2, topics: [T.long], missing: '钱和时间分开教，没有「合在一题里」', make: moneytime },
    { id: 'timetable', name: '看车次表挑一辆', hard: 2, topics: [T.long], missing: '有算过了多久，没有「看时刻表」', make: timetable },
    { id: 'budget', name: '三个条件挑一个', hard: 2, topics: [T.money], missing: '有钱和时间的问题，没有「同时满足几个条件」', make: budget },
    { id: 'stall', name: '一行一行算钱', hard: 3, topics: [T.more], missing: `${no}「表格里每行先乘再合起来」`, make: stall },
    { id: 'packtrip', name: '要几辆，一共多少钱', hard: 3, topics: [T.more], missing: '', make: packtrip },
    { id: 'clockback', name: '从结束倒着排时间', hard: 3, topics: [T.long], missing: '有算过了多久，没有「倒着排三段时间」', make: clockback },
    { id: 'threedigits', name: '几个条件找三位数', hard: 3, topics: [T.more], missing: '有三位数的数位，没有「几个条件一起用」', make: threedigits },
  ].map(k => ({ ...k, group: TEST, test: true })));
})();

if (typeof module !== 'undefined') module.exports = CHALLENGE;
