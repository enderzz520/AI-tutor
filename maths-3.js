// Maths questions that fill gaps in what pictures.js covers. Made for the daily practice (see topics.js) and clock.html.
// A question looks the same as in pictures.js, and it also knows the thinking behind a mistake, as in challenge.js: every wrong choice has its own `why`.
// dial is a clock with hands to move: where it stands at the start. That and the answer are in minutes after 12. times: the times it is about.
if (typeof module !== 'undefined') Object.assign(globalThis, { PICTURES: require('./pictures.js'), MATHS_WHY: require('./maths-why.js') });
const MATHS_3 = (() => {
  const { clock, digital, hops, int, oneOf, shuffle, many, svg } = PICTURES.TOOLS;
  // One right answer and up to three wrong ones: [wrong, why]. Wrong ones that are the same as another choice are left out. draw: the choices are pictures
  function pick(rng, right, wrong, draw) {
    const list = [[right]];
    for (const w of wrong) if (list.length < 4 && !list.some(([v]) => v === w[0])) list.push(w);
    const all = shuffle(rng, list);
    return { choices: all.map(([v, why]) => ({ ...(draw ? { pic: draw(v) } : { text: String(v) }), ...(why && { why }) })), answer: all.findIndex(([v]) => v === right) };
  }
  const cap = s => s[0].toUpperCase() + s.slice(1);

  // ---------- Clocks, to the minute ----------
  const FACE = 'A clock face', face = (t, tell) => svg(clock(t, tell, true), FACE);
  const norm = t => (t % 720 + 720) % 720, hourOf = t => Math.floor(norm(t) / 60) || 12, minuteOf = t => norm(t) % 60;
  const past = t => `${many(minuteOf(t), 'minute')} past ${hourOf(t)}`, to = t => `${many(60 - minuteOf(t), 'minute')} to ${hourOf(t + 60)}`;
  const count = m => { const five = m - m % 5, k = m % 5; return five && k ? `count in 5s to ${five}, then ${many(k, 'small mark')} more: ${m}` : five ? `count in 5s to ${m}` : `count ${many(k, 'small mark')} after 12`; };
  const readSteps = t => [`Look at the long blue hand: ${count(minuteOf(t))}.`, `The short red hand is between ${hourOf(t)} and ${hourOf(t + 60)}, so it is after ${hourOf(t)} o’clock.`, `The time is ${digital(t)}.`];
  const setSteps = t => [`The long blue hand shows the minutes: ${count(minuteOf(t))}.`, `The short red hand goes between ${hourOf(t)} and ${hourOf(t + 60)}.`];
  const swapped = t => norm(Math.round(minuteOf(t) / 5) * 60 + hourOf(t) % 12 * 5); // the long hand taken for the hour
  const SWAP = 'You mixed up the two hands. The short red hand shows the hour.';
  // What went wrong when the hands were moved to g and the time was t
  function whyHands(t, g) {
    const m = minuteOf(t), M = minuteOf(g), h = hourOf(t), next = hourOf(t + 60), H = hourOf(g);
    if (H === hourOf(swapped(t)) && Math.abs(M - h % 12 * 5) < 5 && H !== h) return SWAP;
    if (M === m) return H === next ? `The minutes are right. But at ${digital(t)} the short hand has not reached ${next} yet.` : `The minutes are right. The short hand has to be between ${h} and ${next}.`;
    if (H !== h) return `Start with the hour. The short hand has to be between ${h} and ${next}.`;
    if (M === 60 - m) return 'You counted the minutes the wrong way round. From 12, go the way the hands turn.';
    return Math.abs(M - m) < 3 ? 'The hour is right and the long hand is very close. Count the small marks one by one.' : `The hour is right. For the long hand, ${count(m)}.`;
  }
  const set = (text, t, first = [], from = 0) => ({ topic: 'mt_UNzojLkNdm', times: from ? [from, t] : [t], text, picture: face(from), dial: from, unit: '', answer: t, steps: [...first, ...setSteps(t)], explain: face(t, true) });
  const TRIPS = [['bus trip', 'The bus leaves'], ['swimming lesson', 'The lesson starts'], ['soccer game', 'The game starts'], ['walk to the beach', 'The walk starts'], ['puppet show', 'The show starts']];
  function minutes(rng, level) {
    const roll = rng(), odd = (lo, hi) => { let m; do m = int(rng, lo, hi); while (m % 5 === 0); return m; };
    const t = int(rng, 0, 11) * 60 + (level === 1 ? odd(6, 29) : odd(31, 58)), m = minuteOf(t), h = hourOf(t), next = hourOf(t + 60), five = m - m % 5, o = t - m, base = { topic: 'mt_UNzojLkNdm', times: [t] };
    if (level < 3 && roll < .3) return set(`Move the hands. Make the clock show ${level === 1 ? digital(t) : to(t)}.`, t, level === 1 ? [] : [`${cap(to(t))} is the same as ${digital(t)}: 60 − ${60 - m} = ${m}.`]);
    if (level === 1 && roll < .7 || level === 2 && roll < .5) return { ...base, text: 'What time does the clock show?', picture: face(t),
      ...pick(rng, digital(t), [...(level === 2 ? [[digital(t + 60), `The short hand is close to ${next}, but it is not there yet. The hour is still ${h}.`]] : []), ...shuffle(rng, [
        [digital(o + five), `That is where the ${five / 5} is. The long hand has gone ${many(m - five, 'small mark')} past it.`], [digital(swapped(t)), SWAP],
        [digital(o + five / 5 + m % 5), `The long hand is past the ${five / 5}. Each number stands for 5 minutes, not 1.`], [digital(o + 60 - m), 'You counted back from 12. Count the way the hands turn.']])]), steps: readSteps(t), explain: face(t, true) };
    if (level === 1) return { ...base, text: `Which clock shows ${past(t)}?`, picture: '', ...pick(rng, t, [[t + 60, `The minutes are right, but this clock shows ${m} minutes past ${next}.`], [swapped(t), SWAP], [o + 60 - m, `The long hand is ${m} minutes before 12. Count the other way from 12.`]], x => face(x)), steps: setSteps(t), explain: face(t, true) };
    if (level === 2 && roll < .75) return { ...base, text: 'Which words say the time on this clock?', picture: face(t), ...pick(rng, to(t), [[`${many(60 - m, 'minute')} to ${h}`, `${h} o’clock has gone already. The next hour is ${next}.`], [`${m} minutes to ${next}`, `${m} minutes have gone since ${h} o’clock. Count how many are left until ${next}.`],
      [`${many(60 - m, 'minute')} past ${next}`, `It is not ${next} o’clock yet. “Past” is for after the hour.`]]), steps: [`The clock shows ${digital(t)}. That is ${past(t)}.`, `An hour has 60 minutes: 60 − ${m} = ${60 - m}.`, `So it is ${to(t)}.`], explain: face(t, true) };
    if (level === 2) return { ...base, text: `How many minutes is it until ${next} o’clock?`, picture: face(t), ...pick(rng, 60 - m, [[m, `${m} minutes have gone since ${h} o’clock. The question asks how many are left.`], [60 - five, `Start at ${m}, not at ${five}. The long hand has gone past the ${five / 5}.`], [55 - five, `From the ${five / 5 + 1} to 12 is ${55 - five} minutes. Add the small marks before the ${five / 5 + 1} too.`], [61 - m, 'You counted the mark where the hand is now. Start with the next one.'], [59 - m, 'That is one mark too few. Count the mark at 12 too.']].filter(([n]) => n)),
      steps: [`The clock shows ${digital(t)}.`, `From ${m} minutes to 60 minutes: 60 − ${m} = ${60 - m}.`], explain: svg(hops([digital(t), digital(o + 60)], [many(60 - m, 'minute')]), 'A time line') };
    // over the hour
    let add;
    do add = int(rng, 12, 38); while (m + add < 62 || add % 5 === 0 || m + add === 60 + add);
    const end = norm(t + add), first = 60 - m, rest = add - first, [what, starts] = oneOf(rng, TRIPS), steps = [`From ${digital(t)} to ${digital(o + 60)} is ${many(first, 'minute')}.`, `${add} − ${first} = ${rest}, so there ${rest === 1 ? 'is 1 minute' : `are ${rest} minutes`} still to go.`, `${many(rest, 'minute')} after ${digital(o + 60)} is ${digital(end)}.`];
    const line2 = svg(hops([digital(t), digital(o + 60), digital(end)], [many(first, 'minute'), many(rest, 'minute')]), 'A time line');
    if (roll < .35) return { ...set(`It is ${digital(t)} now. Move the hands to show the time ${add} minutes later.`, end, [], t), steps };
    return { ...base, times: [t, end], text: `${starts} at the time on the clock. The ${what} takes ${add} minutes. When does it end?`, picture: face(t), ...pick(rng, digital(end), [[digital(o + rest), `The minutes go past 60, so a new hour starts. It is after ${next} o’clock.`], ...shuffle(rng, [[`${h}:${m + add}`, `An hour has only 60 minutes. After ${h}:59 comes ${next}:00.`],
      [digital(o + 60 + add), `You added ${add} minutes to ${next} o’clock. But the start is ${digital(t)}.`], [digital(t - add), `That is ${add} minutes before the start. The end comes later.`]])]), steps, explain: line2 };
  }

  const KINDS = [
    { id: 'minutes', name: '看钟认到几分', codes: ['AC9M3M04'], topics: ['mt_UNzojLkNdm'], make: minutes },
  ];

  // The thinking behind a mistake, or nothing when no known one leads there. given: the number, or the place of the choice
  const why = (q, given) => given === null || given === undefined || given === q.answer ? '' : q.dial !== undefined ? whyHands(q.answer, given) : (q.choices ? q.choices[given]?.why : q.traps?.find(([n]) => n === given)?.[1]) || MATHS_WHY.slip(q, given);

  // ---------- Moving the hands ----------
  // As on a real clock: the short hand always goes along with the long one, so past 12 a new hour begins.
  const turnTo = (t, hand, deg) => hand === 'minute' ? norm(t + (Math.round(deg / 6) - minuteOf(t) + 90) % 60 - 30) : (Math.round((deg - minuteOf(t) / 2) / 30) + 12) % 12 * 60 + minuteOf(t);
  const timeOn = (q, typed) => typed === '' ? q.dial : Number(typed);
  const dial = t => face(t).replace('<svg ', '<svg data-dial ');
  const keys = check => `<div class="turn"><p>Drag the hands, or use the buttons.</p>${[['Short red hand', 60, 'hour'], ['Long blue hand', 1, 'minute']].map(([name, by, unit]) => `<div role="group" aria-label="${name}"><span>${name}</span><button data-hand="${-by}" aria-label="1 ${unit} back">−</button><button data-hand="${by}" aria-label="1 ${unit} on">+</button></div>`).join('')}${check}</div>`;
  // now(): the time on the clock. put(t): the time after a move. The page draws nothing while a hand is held, so the hand is turned here.
  function hands(root, now, put) {
    let held = null;
    const show = t => { const svg = root.querySelector('[data-dial]'); svg.querySelector('.hour').setAttribute('transform', `rotate(${t / 2})`); svg.querySelector('.minute').setAttribute('transform', `rotate(${minuteOf(t) * 6})`); };
    const move = t => { put(t); show(t); };
    // Where the finger is: the angle after 12, and how far from the middle
    const spot = e => { const svg = root.querySelector('[data-dial]'), r = svg.getScreenCTM(), v = svg.viewBox.baseVal, x = (e.clientX - r.e) / r.a - v.width / 2, y = (e.clientY - r.f) / r.d - v.height / 2; return [(Math.atan2(x, -y) * 180 / Math.PI + 360) % 360, Math.hypot(x, y)]; };
    const away = (a, b) => Math.abs((a - b + 540) % 360 - 180);
    root.addEventListener('pointerdown', e => { // a pen takes over from a palm
      if (held && e.pointerType !== 'pen' || e.button || !e.target.closest('[data-dial]')) return;
      const [a, far] = spot(e), t = now(), long = away(a, minuteOf(t) * 6), short = away(a, t / 2);
      held = { id: e.pointerId, hand: (long < 20 && short < 20 ? far > 45 : long < short) ? 'minute' : 'hour' }; // one hand over the other: near the middle it is the short one
    });
    document.addEventListener('pointermove', e => {
      if (e.pointerId !== held?.id || !root.querySelector('[data-dial]')) return;
      const all = e.getCoalescedEvents?.() ?? []; // every place on the way, so a quick turn cannot be taken for one the other way round
      for (const x of all.length ? all : [e]) move(turnTo(now(), held.hand, spot(x)[0]));
    });
    for (const type of ['pointerup', 'pointercancel']) document.addEventListener(type, e => { if (e.pointerId === held?.id) held = null; });
    document.addEventListener('touchmove', e => { if (held) e.preventDefault(); }, { passive: false }); // the page stays where it is
    root.addEventListener('click', e => { const b = e.target.closest('[data-hand]'); if (b) move(norm(now() + Number(b.dataset.hand))); });
  }
  return { KINDS, pick, why, timeOn, dial, keys, hands, turnTo };
})();

if (typeof module !== 'undefined') module.exports = MATHS_3;
