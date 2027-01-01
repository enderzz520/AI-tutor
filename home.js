// The home page: Today, eight doors with a picture each, a small row of friends, and Clock. Opened again after everything that is finished.
const DOOR_ART = (() => {
  const line = (d, colour = '#4b3a2a', fill = 'none', width = 3) => `<path d="${d}" fill="${fill}" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const pencil = (x, y, size = 1) => `<g transform="translate(${x} ${y}) rotate(40) scale(${size})">${line('M-6-40H6V22L0 36L-6 22Z', '#8a6410', '#ffd65c')}${line('M-6 22H6L0 36Z', '#8a6410', '#f6e3bd')}${line('M-6-40H6V-30H-6Z', '#a33e2c', '#ef8a78')}</g>`;
  const svg = (back, body) => `<svg viewBox="0 0 160 110" aria-hidden="true"><path d="M8 10Q80 2 152 9Q157 55 151 101Q80 108 9 102Q3 55 8 10Z" fill="${back}"/>${body}</svg>`;
  const star = (x, y, r, colour) => `<path d="M${x} ${y - r}L${x + r * .3} ${y - r * .3}L${x + r} ${y}L${x + r * .3} ${y + r * .3}L${x} ${y + r}L${x - r * .3} ${y + r * .3}L${x - r} ${y}L${x - r * .3} ${y - r * .3}Z" fill="${colour}"/>`;
  return {
    maths: svg('#fdeeb5', `<circle cx="50" cy="54" r="32" fill="#ffd257" stroke="#b27312" stroke-width="4"/>${line('M50 22V86M18 54H82', '#b27312', 'none', 3)}<path d="M50 54V22A32 32 0 0 1 82 54Z" fill="#fff6dc" stroke="#b27312" stroke-width="3" stroke-dasharray="5 5"/>
      <circle cx="38" cy="40" r="4.5" fill="#d9533a"/><circle cx="36" cy="68" r="4.5" fill="#d9533a"/><circle cx="64" cy="68" r="4.5" fill="#d9533a"/>${[0, 1, 2].map(i => line(`M${100 + i * 15} 28h12v60h-12ZM${100 + i * 15} 43h12M${100 + i * 15} 58h12M${100 + i * 15} 73h12`, '#3f7d2b', '#a9d98a', 2)).join('')}`),
    challenge: svg('#f8d7e3', `${line('M22 24H46Q38 8 54 8Q70 8 62 24H86V46Q102 38 102 54Q102 70 86 62V90H22Z', '#5a3c86', '#c3a6ea', 4)}<text x="54" y="74" text-anchor="middle" font-family="Edu SA Beginner" font-size="46" font-weight="700" fill="#3c2563">?</text>
      ${line('M108 90V66Q124 72 124 58Q124 44 108 50V32H142V90Z', '#8a6410', '#ffd65c', 4)}`),
    reading: svg('#d6ebf5', `${line('M80 34Q52 16 20 28V86Q52 74 80 92Q108 74 140 86V28Q108 16 80 34Z', '#4b3a2a', '#fffdf6')}${line('M80 34V92', '#4b3a2a')}${line('M92 44Q112 36 130 40M92 57Q112 49 130 53M92 70Q112 62 130 66', '#9fb0b8')}
      <circle cx="50" cy="48" r="8" fill="#ffc83d"/>${line('M30 74Q42 56 52 70Q60 58 70 78', '#3f7d2b', '#a9d98a')}`),
    language: svg('#fbdccf', `${line('M18 40Q80 34 142 40V80Q80 86 18 80Z', '#b98d6a', '#fffdf6')}<text x="68" y="67" text-anchor="middle" font-family="Edu SA Beginner" font-size="22" fill="#1d2f3f">bot → boat</text>${line('M27 75q3-3 6 0t6 0t6 0t6 0', '#c24b2a')}${pencil(136, 58, .75)}`),
    listen: svg('#d9efd0', `${line('M22 46H36L56 28V82L36 64H22Z', '#17624f', '#7fc3a8')}${line('M66 42Q76 55 66 68M77 33Q93 55 77 77', '#17624f', 'none', 4)}${line('M94 84H146', '#4f8fb0')}${line('M96 72q6-16 11 0q5 8 10-3q5-14 10 2', '#1d2f3f')}${pencil(142, 42)}`),
    write: svg('#e6dff3', `<path d="M30 16H112V96H30Z" fill="#fffdf6" stroke="#4b3a2a" stroke-width="3" stroke-linejoin="round"/>${line('M30 36H112M30 56H112M30 76H112', '#9cc3d8', 'none', 2)}${line('M40 32q4-14 8-2q4 8 8-2q4-10 8 2q5 6 9-2M40 52q5-12 9-1q5 8 9-2q5-10 9 1M40 72q4-12 8-1q5 7 9-2', '#1d2f3f', 'none', 2.5)}${pencil(116, 60, 1.05)}`),
    lessons: svg('#d9ecd9', `${line('M52 88L44 102M122 88L130 102', '#8a5a2b', 'none', 5)}${line('M44 14H142V88H44Z', '#8a5a2b', '#2f6b56', 6)}<text x="108" y="60" text-anchor="middle" font-family="Edu SA Beginner" font-size="28" font-weight="700" fill="#fffdf6">1 + 2</text>${line('M84 74H130', '#a9d4bf', 'none', 3)}
      ${line('M12 102V74Q14 58 28 58Q42 58 44 74V102Z', '#4b3a2a', '#ef8a78')}${line('M38 68L62 50', '#4b3a2a', 'none', 8)}${line('M38 68L60 51.5', '#ef8a78', 'none', 4)}${line('M60 52L80 32', '#8a6410', 'none', 3)}<circle cx="28" cy="42" r="14" fill="#f6d2b0" stroke="#4b3a2a" stroke-width="3"/>${line('M14 42Q12 24 28 25Q44 24 42 42Q36 32 28 34Q18 34 14 42Z', '#4b3a2a', '#7a4a24')}<circle cx="25" cy="42" r="1.8" fill="#1d2f3f"/><circle cx="34" cy="42" r="1.8" fill="#1d2f3f"/>${line('M26 48q4 3 7 0', '#1d2f3f', 'none', 2)}`),
    clock: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20" fill="#fffdf6" stroke="#b27312" stroke-width="5"/><path d="M24 24L16 17" stroke="#bd4326" stroke-width="5" stroke-linecap="round"/><path d="M24 24L33 11" stroke="#1f6f9c" stroke-width="3.5" stroke-linecap="round"/><circle cx="24" cy="24" r="3" fill="#1d2f3f"/></svg>',
    map: svg('#17233f', `${line('M34 82L58 54L92 66L126 30M58 54L66 26', '#8fa8d8', 'none', 2)}${star(34, 82, 13, '#ffd65c')}${star(58, 54, 11, '#9ed3ff')}${star(92, 66, 14, '#ffd65c')}${star(126, 30, 12, '#ffc588')}${star(66, 26, 8, '#fff')}<g fill="#cfdcf5"><circle cx="24" cy="34" r="2"/><circle cx="104" cy="24" r="2"/><circle cx="136" cy="72" r="2"/><circle cx="70" cy="90" r="2"/></g>`),
  };
})();
const DOOR_NAMES = { maths: 'Picture maths', challenge: 'Challenge', reading: 'Reading', language: 'Language', listen: 'Listen and write', write: 'Writing', lessons: 'Lessons', map: 'My map' };

let cheer = null; // what was just finished: today, check or door
const doneToday = door => door === 'lessons' ? state.lessons.some(l => l.date === today()) : state.log.some(e => e.done && e.date === today() && (door === 'today' ? e.day : e.door === door));
const halfDone = door => [state.session, state.parked[door]].some(s => s?.door === door && s.date === today() && (s.pos || s.items[0].ok !== undefined));

// Today is done but for the writing, the story or the reading at its end
const calmLeft = () => [state.session, state.parked.today].some(s => s?.door === 'today' && s.date === today() && s.items[s.pos].calm);
// First Today, then one more thing: the short test when it is there, else the door that nextDoor picks (core.js). The other doors stay open.
function homePlan() {
  const going = halfDone('today'), tested = EXAM.PARTS.some(p => state.exam.tests.at(-1)?.parts[p].date === today()), exam = tested || EXAM_BOOK.isOn(state, today()); // as long as its card is there, the sentence at the top names it
  const first = going || calmLeft() || !state.log.some(e => e.done && e.date === today() && (e.day || e.kind === 'check')), door = exam ? null : nextDoor(state, today()), over = exam ? tested : !door || doneToday(door);
  return { first, door: over || first ? null : door, says: first ? going ? 'You can keep going with Today.' : over || exam ? 'Do Today first.' : 'Do Today. Then you are done for the day.' : over || !exam ? `That is all for today.${over || door !== 'write' ? '' : ` Want more? Try Writing, about ${WRITE_BETTER.nextWriting(state, today()).minutes} minutes.`}` : 'Next: one short test.' };
}
// The last thing in Today, on some days. The next step of the text opens behind the button. Left alone, it waits here today, and comes again on the next day
const writingOver = q => q.kind === 'writing' && WRITE_BETTER.nextWriting(state, today()).doneToday;
const writingFirst = q => work(`<div class="lesson-first">${DOOR_ART.write}<b>${q.text}</b></div>`, `<p class="big">The last thing today is writing. It takes about ${q.minutes} minutes.</p><button class="go" data-do="write" data-steps="1">Start</button>`, 'before-lesson');
// Called when a step of a text is finished
function writingDone() {
  const items = wroteForToday(state, today());
  if (!items) return;
  if (cheer !== 'written') cheer = 'today';
  won = wonLine(items);
}
const toGo = () => { const s = [state.session, state.parked.today].find(s => s?.door === 'today'); return s.kind === 'check' ? '' : leftIn(s); };
// Days in a row with Today done, today first. One day is counted once, however many practices it had
const dayDone = day => state.log.some(e => e.done && e.date === day && (e.day || e.kind === 'check'));
const daysInARow = () => { let n = 0, day = today(); while (dayDone(day) && n < 400) { n++; day = addDays(day, -1); } return n; };
// Right after Today is done: one clear cheer, for a child who is seven. Not for a door, and not on the parent page
const STAR = 'M50 7Q54 8 62 35Q65 37 92 38Q95 42 72 59Q71 63 80 89Q78 93 52 76Q48 76 23 92Q19 90 29 61Q28 57 6 41Q7 37 36 36Q39 34 47 8Z';
const spark = () => `<svg class="spark" viewBox="0 0 100 100" aria-hidden="true"><path d="${STAR}"/></svg>`;
function doneCheer() {
  if (cheer !== 'today') return '';
  const n = daysInARow();
  return `<p class="cheer" role="status"><span class="sparks">${spark()}${spark()}${spark()}</span><span>Today done!</span>${n ? `<span class="days">${n} ${n === 1 ? 'day' : 'days'} in a row!</span>` : ''}</p>`;
}
// Under two names that say too little. Only as large as fits under them
const DOOR_SAYS = { language: 'spelling, full stops', listen: 'listen, read aloud' };
// The first time of all: a friend is picked before anything else (app.js)
const friendView = () => `<div class="plain island home pick" ${scene()}><header class="card"><div><h1>Hello! Pick a friend.</h1><p>You can change your friend later.</p></div></header>
  <div class="friends" role="group" aria-label="Pick a friend">${Object.entries(HEROES).map(([id, name]) => `<button data-hero="${id}">${art('hero-' + id)}<b>${name}</b></button>`).join('')}</div>
  <div class="foot"><span></span>${grownups}</div></div>`;

function startView() {
  if (needHero) return friendView();
  const check = toCheck(state, today(), 'today'), then = homePlan();
  const title = { today: 'You made it! Today is done.', check: 'Good work!', door: 'Well done!', written: 'Your writing is finished!' }[cheer] ?? (cheer?.startsWith('step') ? `Well done! S${cheer.slice(1)} is done.` : 'Hello!');
  const more = cheer === 'written' ? 'Show it to a grown-up.' : then.says;
  // One label at most, and only after Today. Before that, nothing calls louder than Today
  const door = id => `<button class="door ${id === then.door ? 'then' : ''}" ${id === 'map' ? 'data-do="stars"' : ['write', 'lessons'].includes(id) ? `data-do="${id}" data-door="${id}"` : `data-do="start" data-door="${id}"`}>${DOOR_ART[id]}<b>${DOOR_NAMES[id]}</b>${DOOR_SAYS[id] ? `<span class="what">${DOOR_SAYS[id]}</span>` : ''}${id === 'write' && id === then.door && writingDoor() ? writingDoor().replace('<small>', '<small class="help">') : id === then.door ? `<small class="help">${halfDone(id) ? 'Keep going' : 'Try this?'}</small>` : id === 'write' ? writingDoor().replace(/^<small.*/, '') : id !== 'map' && doneToday(id) ? '<i role="img" aria-label="done today">✓</i>' : ''}</button>`;
  return `<div class="plain island home" ${scene()}>
    <header class="card"><div><h1>${title}</h1><p>${more}</p>${doneCheer()}${showLine()}</div>
      <div class="heroes" role="group" aria-label="Pick a friend">${Object.entries(HEROES).map(([id, name]) => `<button data-hero="${id}" aria-pressed="${id === hero}" aria-label="${name}">${art('hero-' + id)}</button>`).join('')}</div></header>
    ${broken || saveFailed || inkFailed ? '<p class="warn">Please get a grown-up before you start. This iPad has a problem with saved work.</p>' : ''}
    <button class="go today" data-do="start" data-door="today">${TRIP.spot(TRIP.at(state), hero)}<span><b>${starting ? 'One moment …' : 'Today'}</b><small>${halfDone('today') ? `Keep going${toGo() ? `. ${toGo()} to go.` : ''}` : check ? 'Some questions will be hard. That is OK.' : doneToday('today') ? 'Done' : 'A mix of everything'}</small></span></button>
    ${examCard()}
    <div class="doors">${Object.keys(DOOR_NAMES).map(door).join('')}</div>
    <div class="foot"><button class="clock" data-do="clock">${DOOR_ART.clock}Clock</button><span class="for-adults">${typeof grownupsBackup === 'function' ? grownupsBackup() : grownups}</span></div></div>`;
}
