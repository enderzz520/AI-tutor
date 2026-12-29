// Where the friend is. Stars that light up take the two of them to new places, and they never go back. No points, nothing to win or lose.
// state.trip: the number of the furthest place so far. The drawings are art/trip-<id>.svg, made by tools/make-trip-art.js.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./core.js'), require('./map-rules.js'));

const TRIP = (() => {
  // id, its name, and where the two are then
  const PLACES = [['beach', 'the beach', 'at the beach'], ['lighthouse', 'the lighthouse', 'at the lighthouse'], ['treehouse', 'the treehouse', 'at the treehouse'], ['windmill', 'the windmill', 'at the windmill'], ['waterfall', 'the waterfall', 'at the waterfall'],
    ['balloons', 'the balloons', 'at the balloons'], ['train', 'the little train', 'at the little train'], ['snow', 'the snow', 'in the snow'], ['fair', 'the fair', 'at the fair'], ['castle', 'the castle', 'at the castle'], ['reef', 'the reef', 'under the sea'], ['moon', 'the moon', 'on the moon']];
  // Only stars that were really earned: right, and right again on a later day. A guess from "where to start" does not count
  const stars = state => { const all = progressOf(state); return Object.keys(all).filter(id => INDEX.byId[id] && proven(all[id])).length; };
  // Place 1 with 2 stars, then 6, 12, 20, 30, 42 ... The first ones come soon, and there are still some left after some months
  const needs = n => n * (n + 1);
  const placeOf = count => { let n = 0; while (n < PLACES.length - 1 && count >= needs(n + 1)) n++; return n; };
  const at = state => Math.min(state.trip ?? placeOf(stars(state)), PLACES.length - 1); // records from before there was a trip begin where their stars are
  // One place further when the stars are there. True when they are somewhere new. One at a time: every place is seen
  function go(state) { const now = at(state), on = placeOf(stars(state)) > now; state.trip = now + on; return on; }
  const spot = (n, hero) => `<span class="spot" aria-hidden="true"><img src="art/trip-${PLACES[n][0]}.svg" alt="" draggable="false"><img class="who" src="art/hero-${hero}.webp" alt="" draggable="false"></span>`;
  // On the child's map: the places so far, and one that is still hidden
  function road(state, hero) {
    const now = at(state), last = now === PLACES.length - 1;
    return `<section class="trip"><h2>Where you two have been</h2><ol>${PLACES.slice(0, now + 1).map(([, name], n) => `<li>${n === now ? spot(n, hero) : `<span class="spot"><img src="art/trip-${PLACES[n][0]}.svg" alt="" draggable="false"></span>`}<b>${name[0].toUpperCase() + name.slice(1)}</b></li>`).reverse().join('')}${last ? '' : '<li class="hidden"><span class="spot">?</span><b>Still a secret</b></li>'}</ol>${last ? '' : '<p>Get more stars to see new places.</p>'}</section>`;
  }
  const view = (state, hero, name) => { const n = at(state); return `<div class="plain trip-page"><div class="wide">${spot(n, hero)}</div><div class="card"><h1>A new place!</h1><p>You and ${name} are ${PLACES[n][2]}. Your stars took you here.</p><button class="go" data-do="tripOn">Go on</button></div></div>`; };
  return { PLACES, stars, needs, placeOf, at, go, spot, road, view };
})();

if (typeof module !== 'undefined') module.exports = { TRIP };
