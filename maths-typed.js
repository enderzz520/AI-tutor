// Times, place value and graphs: a choice between four can be found by crossing out. Here the same question wants the hands moved, a number typed, or cards put into their places.
// wrap() goes around all other makers in topics.js. They stay as they are, because exam.js needs the same papers every time. What does not fit any line of TURN stays a choice.
if (typeof module !== 'undefined') Object.assign(globalThis, { PICTURES: require('./pictures.js'), MATHS_FORMS: require('./maths-forms.js') });
const MATHS_TYPED = (() => {
  const { clock, digital, oneOf, range, shuffle, svg } = PICTURES.TOOLS, SHARE = .85;
  const norm = t => (t % 720 + 720) % 720, two = n => String(n).padStart(2, '0'), uniq = list => [...new Set(list)], right = q => q.choices[q.answer].text;
  const face = (t, tell) => svg(clock(t, tell, true), 'A clock face');
  // "quarter to 7", "5 minutes past 4", "7 o’clock", "4:35" → minutes after 12
  function minutes(text) {
    const [, h, m] = text.match(/^(\d+):(\d\d)$/) ?? [], [, way, side, of] = text.match(/^(half|quarter|\d+ minutes?) (past|to) (\d+)$/i) ?? [], [, sharp] = text.match(/^(\d+) o’clock$/) ?? [];
    if (h) return norm(h * 60 + Number(m));
    if (sharp) return norm(sharp * 60);
    if (!way) return null;
    const n = /half/i.test(way) ? 30 : /quarter/i.test(way) ? 15 : parseInt(way, 10);
    return norm(of * 60 + (side === 'to' ? -n : n));
  }
  const bare = q => { const { choices, answer, strip, ...rest } = q; return { ...rest, steps: q.steps.filter(s => !/^The answer is picture/.test(s)) }; };
  const LONG = ['On the 12, the long blue hand shows a full hour. On the 6 it shows half an hour.'];
  // from: where the hands stand at the start
  const dial = (q, text, t, from = 0, first = []) => t === null || from === null || t === from ? null : { ...bare(q), text, picture: face(from), dial: from, times: from ? [from, t] : [t], unit: '', answer: t, steps: [...first, ...bare(q).steps], explain: face(t, true) };
  const typed = (q, text = q.text, unit = '', answer = right(q)) => !/^\d{1,3}$/.test(answer) ? null
    : { ...bare(q), text, unit, answer: Number(answer), ...(q.choices.some(c => c.why) && { traps: q.choices.filter((c, i) => c.why && i !== q.answer && Number(c.text) >= 0).map(c => [Number(c.text), c.why]) }) };
  const keep = q => { const { picture, explain, topic, times } = q; return { topic, picture, explain, ...(times && { times }), steps: bare(q).steps }; };
  // parts: [name of the place, right card, why, wrong cards]. Six cards at most, which is one row; up to three places each have a wrong card of their own
  function table(rng, q, text, parts) {
    const rights = parts.map(p => String(p[1])), extra = parts.map(p => uniq(p[3].map(String)).filter(t => !rights.includes(t)));
    if (uniq(rights).length < rights.length || extra.some(l => !l.length)) return null;
    return MATHS_FORMS.put(rng, { ...keep(q), form: 'table', text, head: parts.map(p => p[0]), rows: [parts.map((_, i) => i)], slots: parts.map(p => ({ name: p[0], right: p[1], why: p[2] })), extra: uniq([...extra.map(l => l[0]), ...extra.flatMap(l => l.slice(1, 2))]).slice(0, 6 - parts.length) });
  }
  const order = (rng, q, text, list, ends) => list.length < 3 || uniq(list).length < list.length ? null : MATHS_FORMS.order(rng, { ...keep(q), text, list, ends });
  const PLACE = ['ones', 'tens', 'hundreds', 'thousands'], placeOf = n => PLACE[String(n).length - 1];
  const inOrder = q => q.steps.map(s => s.match(/^(?:From smallest to biggest|In order): (.*)\.$/)?.[1]).find(Boolean)?.split(', ');

  // The time on a clock in cards. In words where the choices were words
  function readClock(rng, q) {
    const say = right(q), t = minutes(say), h = Math.floor(t / 60) || 12, m = t % 60, near = [h % 12 + 1, (h + 10) % 12 + 1];
    const HOUR = `The short red hand shows the hour. It is ${m ? `between ${h} and ${h % 12 + 1}` : `on the ${h}`}.`;
    if (/:/.test(say)) return table(rng, q, 'What time does the clock show? Put a card in each box.', [['hour', h, HOUR, near], ['minutes', two(m), 'The long blue hand shows the minutes. Count in 5s from 12.', [two((60 - m) % 60), two(Math.floor(m / 5)), two((m + 15) % 60)].filter(x => Number(x) !== m)]]);
    const [, way, of] = say.match(/^(half past|quarter past|quarter to) (\d+)$/) ?? [];
    return way ? table(rng, q, 'What time does the clock show? Put a card in each box.', [['words', way, 'Look at the long blue hand. On the 3 it is quarter past, on the 6 half past, on the 9 quarter to.', ['half past', 'quarter past', 'quarter to']], ['hour', of, HOUR, [of % 12 + 1, (Number(of) + 10) % 12 + 1]]]) : null;
  }
  function sums(rng, q, text) {
    const parts = right(q).split(' + ').map(Number);
    return table(rng, q, text, parts.map(n => { const d = Number(String(n)[0]), ten = n / d; return [placeOf(n), n, `Here goes how much the ${placeOf(n)} are worth.`, shuffle(rng, [ten > 1 ? n / 10 : n * 10, d < 9 ? n + ten : n - ten])]; }));
  }
  const MONTHS = /^(\d+) (\w+)$/;
  function date(rng, q) {
    const [, day, month] = right(q).match(MONTHS) ?? [], all = q.choices.map(c => c.text.match(MONTHS)), now = q.text.match(/^Today is \d+ (\w+)/)?.[1];
    if (!day || all.some(x => !x)) return null;
    if (all.every(x => x[2] === month) && (!now || now === month)) return typed(q, `${q.text} Type the day.`, month, day);
    const names = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], next = names[(names.indexOf(month) + 1) % 12];
    return table(rng, q, `${q.text} Put a card in each box.`, [['day', day, 'Count the days one by one. Do not count today.', all.map(x => x[1])], ['month', month, 'Look how many days the month has. After its last day a new month begins.', uniq([now ?? next, next])]]);
  }
  const lasts = s => { const [, h, m] = s.match(/^(\d+) hours? (\d+) minutes$/) ?? []; return h ? [`${h} ${h === '1' ? 'hour' : 'hours'}`, `${m} minutes`] : null; };

  // [the words of the question, (rng, question, what the words matched) → the new question, or null]
  const TURN = [
    [/^Which clock shows (.+)\?$/, (rng, q, [, say]) => dial(q, `Move the hands. Make the clock show ${say}.`, minutes(say))],
    [/^The clock shows (half past \d+)\. Where is the short hand\?$/, (rng, q, [, say]) => rng() < .3 ? null : dial(q, `Move the hands. Make the clock show ${say}.`, minutes(say), 0, LONG)],
    [/^It is (.+)\. What time was it (.+) ago\?$/, (rng, q, [, now, long]) => dial(q, `It is ${now}. Move the hands to show what time it was ${long} ago.`, minutes(right(q)), minutes(now))],
    [/^The clock shows the time now\. What time will it be in (.+)\?$/, (rng, q, [, long]) => dial(q, `The clock shows the time now. Move the hands to show what time it will be in ${long}.`, minutes(right(q)), minutes(q.steps[0].match(/^Now it is (.+)\.$/)?.[1] ?? ''))],
    [/^(.+) at the time on the clock\. (.+) When does it end\?$/, (rng, q, [, a, b]) => dial(q, `${a} at the time on the clock. ${b} Move the hands to show when it ends.`, q.times[1], q.times[0])],
    [/^What time does the clock show\?$/, readClock],
    [/^How many minutes is it until \d+ o’clock\?$/, (rng, q) => typed(q, q.text, 'minutes')],
    [/^Which time is the (latest|earliest)\?$/, (rng, q) => order(rng, q, 'Put these times in order. Start with the earliest.', inOrder(q) ?? [], ['earliest', 'latest'])],
    [/^(The .+ starts at .+ and ends at .+)\. How long does it go for\?$/, (rng, q) => {
      const own = lasts(right(q)), all = q.choices.map(c => lasts(c.text)).filter(Boolean), m = own && parseInt(own[1], 10);
      return own && table(rng, q, `${q.text} Put a card in each box.`, [['hours', own[0], 'Count the full hours first, from the start time.', all.map(x => x[0])], ['minutes', own[1], 'Count the minutes that are left after the full hours.', [...all.map(x => x[1]), `${(m + 30) % 60 || 5} minutes`]]]);
    }],
    [/^(The .+ starts at .+ am and goes for .+)\. When does it end\?$/, (rng, q) => { const [time, half] = right(q).split(' '); return table(rng, q, `${q.text} Put a card in each box.`, [['time', time, 'Count on hour by hour. After 12 comes 1.', q.choices.map(c => c.text.split(' ')[0])], ['am or pm', half, 'After 12 noon the times are pm.', ['am', 'pm']]]); }],
    [/(What date is the show|What is the date of .+)\?$/, date],
    [/^Put the (\w+) in order from most to fewest\. Which one comes second\?$/, (rng, q, [, what]) => order(rng, q, `Put the ${what} in order. Start with the most.`, inOrder(q)?.map(x => x.replace(/ \d+$/, '')) ?? [], ['most', 'fewest'])],
    [/^Which sum matches the blocks\?$/, (rng, q) => sums(rng, q, 'Which sum matches the blocks? Put a card in each box.')],
    [/^Which sum makes (\d+)\?$/, (rng, q, [, n]) => sums(rng, q, `Which sum makes ${n}? Put a card in each box.`)],
    [/^Look at the \d in \d+\. How much is it worth\?$/, (rng, q) => typed(q)],
    [/^There are \d+ (tens|hundreds)\. What number do all the counters show\?$/, (rng, q) => {
      const own = right(q).split(''), names = PLACE.slice(0, own.length).reverse();
      return own.length > 4 || uniq(own).length < own.length ? null : table(rng, q, `${q.text} Put a digit in each box.`, own.map((d, i) => [names[i], d, 'Ten counters in one place make one in the next place.', i < 2 ? [(Number(d) + 1) % 10, (Number(d) + 9) % 10] : [(Number(d) + 1) % 10]]));
    }],
    [/^The numbers go (up|down) by one each time\. What number goes on the last carriage\?$/, (rng, q) => typed(q)],
    [/^(What number does the arrow point to|The arrow is exactly halfway\. What number does it point to)\?$/, (rng, q) => typed(q)],
    [/Which (ten|hundred) is \d+ closest to\?$/, (rng, q) => typed(q)],
    [/^(\w+’s book has) more than (\d+) pages, but fewer than (\d+)\. How many pages could it have\?$/, (rng, q, [, who, a, b]) => {
      const lo = Number(a), hi = Number(b), good = range(hi - lo - 1, i => lo + 1 + i);
      return good.length < 3 ? null : MATHS_FORMS.pick(rng, { ...keep(q), text: `${who} more than ${lo} pages, but fewer than ${hi}. Which of these could it be?`, need: 3, right: good.map(String),
        wrong: [[lo, `It has to be more than ${lo}. It cannot be ${lo}.`], [hi, `It has to be fewer than ${hi}. It cannot be ${hi}.`], [lo - 1, `That is fewer than ${lo}.`], [lo - 3, `That is fewer than ${lo}.`], [hi + 2, `That is more than ${hi}.`]].filter(([n]) => n > 0).map(([n, why]) => [String(n), why]),
        steps: [`It has to be more than ${lo}. It cannot be ${lo}.`, `It has to be fewer than ${hi} as well. It cannot be ${hi}.`, `Every number from ${lo + 1} to ${hi - 1} fits.`] });
    }],
    [/^(The tags say .+\.) Which .+\?$/, (rng, q, [, tags]) => order(rng, q, `${tags} Put the numbers in order. Start with the smallest.`, inOrder(q) ?? [], ['smallest', 'biggest'])],
    [/^Which number is the (biggest|smallest)\?$/, (rng, q) => order(rng, q, 'Put the numbers in order. Start with the smallest.', inOrder(q) ?? [], ['smallest', 'biggest'])],
    [/^Which list goes from (smallest to biggest|biggest to smallest)\?$/, (rng, q, [, way]) => order(rng, q, `Put the numbers in order. Start with the ${way.split(' ')[0]}.`, right(q).split(', '), way.split(' to '))],
  ];
  function turn(rng, q) {
    if (!q.choices) return q;
    for (const [re, make] of TURN) { const m = q.text.match(re); if (m) return make(rng, q, m) ?? q; }
    return q;
  }
  const wrap = makers => makers.map(k => ({ ...k, make: (rng, level, topic) => { const q = k.make(rng, level, topic); return q.choices && rng() < SHARE ? turn(rng, q) : q; } }));
  return { TURN, turn, wrap, minutes };
})();

if (typeof module !== 'undefined') module.exports = MATHS_TYPED;
