// Which sentences of a story answer each of its questions. After the first wrong answer the child hears only these once more, and then answers again.
// 'story: question question question'. The sentences are counted from 0: 2, or 3-5, or 1,4-5. No DOM here, so Node can test it.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./listening.js'));
const LISTEN_PARTS = Object.fromEntries(`
lunchbox: 2 3-5 4-5|puddle: 3 4-5 1-3|parrot: 7-9 1-5 6-9|hat: 7 1-3 6-7|pool: 2 1-2,4 3|pancake: 7 4-5 1,4-7|snails: 5 4 3-5|plant: 1 4 5|sandwich: 2 1 5|oneshoe: 5-6 0-1 2,5-7
closing: 0 1 3-4|greenlunch: 2 5-6 2-6|dryduck: 1 2 0,3-4|wakeup: 4 1 2-4|lemonade: 1 4-7 2-5|kiteday: 2 4 2-5|cupboard: 1 4 3-5|seastar: 1 4 2-3|tummytooth: 0 5 5-6|blanket: 0 3 2-5
tooth: 4-5 5 1-5|busstop: 1-2 5 1|octopus: 0-1 3-4 1|sandcastle: 3-6 6 2-4|message: 2 3-4 5|magpie: 0-3 1-2,5 1|robot: 0 4 4-7|wombat: 2 4 3|lambs: 1 3 4-5|umbrella: 0,4 5 3-6
captain: 1 2 3-4|seahorse: 0 2 1|goalie: 2 4 2-4|treasure: 0 2-4 6-7|blackpot: 5 6-8 3-5|cowtrain: 5 0 1-3|web: 1 4 1-3|statue: 1 4 3-8|zoom: 2 5-6 2,7|petsitter: 2 3 3-6
cafe: 2-3 1,3 4|lostdog: 2 4 4-5|camel: 0-2 3 4|treehouse: 0-1 5-7 7|rainmaker: 4-6 2-3 2,4-6|nightnoise: 4-7 6-8 1|sportsday: 1 3 4|moon: 0-2 3 3-5|mirror: 2 4 2,5-6|jellytruck: 1 3 2,4-5
bower: 0 3-5 1|floategg: 1 4 3-5|nocake: 5-6 0 6-9|marshmallow: 0 3-4 2-5|gerald: 5 6-9 3-4|dragontail: 1 1-2 3-5|glowworm: 0-1 3 2-5|chain: 2 4 5-6|twins: 1 4-5 1-2,6-7|goatvet: 2 4 3,5
campnotice: 2-3 16 6-8 14-15 11-12,27-28|guineapigs: 1-3 8-10 13-14 22-25 27-30|oldbook: 5 5-8 13-15,21 22-25 32-35|treethree: 3 10 2,16-17 20-27 29-33|bats: 6-8 11-13 19 20-22 26
echo: 2 20-21 7-14 11-18|iceblocks: 5 8 3-4 11-12|fishbook: 0-1 18 11-12,14-18 11-13,16,18|poolnews: 4 8 2-3 9-10|antpath: 4 5 4-6 5,7-9|threearms: 1 11 1-2 14
schoolcat: 3-4 6 1-2,6,8,10 13,15 0,17-19|washdog: 1 7 8,10 8,10-13 14-15|tentnight: 6-8 19 14-18 12,19,22-25 25-31|schoolradio: 5 9 5-7 12-13 14-15,17-19|sloth: 5 10 7-8 7,9 1,10,12|jambiscuits: 5-6 8 13,17-20 13,17-19 22-25
greenbottle: 4 12 5,8,15-17 2 23-26 24-29|museumtrip: 2 14 4-5 6-7 14,16 9-13|eggonfeet: 4 10 8-11 14-18 20-21 7,12-13,22|grandpacall: 5 25,27 13-19 25-29,33-34 28-34 28-29,36-37|treasurehunt: 4 18 14 16 20-23 23-24|yellowshirt: 12 17 5-7 5-6,8 11 10,21-22`
  .trim().split(/[|\n]/).map(x => x.split(': ')).map(([id, list]) => [id, list.split(' ').map(q => q.split(',').flatMap(r => { const [a, b = a] = r.split('-').map(Number); return Array.from({ length: b - a + 1 }, (_, i) => a + i); }))]));
const storySentences = id => LISTENING.find(t => t.id === id).text.match(/[^.?!]+[.?!]+[”’]?/g).map(s => s.trim());
const listenPart = (id, n) => { const all = storySentences(id); return LISTEN_PARTS[id][n].map(i => all[i]).join(' '); };

if (typeof module !== 'undefined') module.exports = { LISTEN_PARTS, storySentences, listenPart };
