// Lets the page open and work without a network, and changes to a new version as a whole. How it works and how to switch it off: docs/offline.md.
// There is no version number to keep up to date. Every look reads the pages, finds the scripts they load, fetches everything and compares the bytes.
// A new set is only used once all of it has arrived, and only from the next time a page is opened. So old and new files never meet.
const OFF = false; // true: every iPad throws this away at its next visit and loads everything from the network, as before

const BOOK = 'ai-tutor-book', SET = 'ai-tutor-set-', USED = 'ai-tutor-used', AGAIN = 10 * 60 * 1000; // USED: recordings, kept when they are first heard
const PAGES = ['index.html', 'map.html', 'exam.html', 'clock.html'];
// Pictures are named in the scripts, where they cannot be found. test/offline.test.js says when one is missing here. A missing one is kept when it is first seen.
const PICTURES = ['fonts/EduSABeginner.ttf', 'art/icon-180.png', 'art/icon-192.png', 'art/icon-512.png',
  ...'bg-archipelago bg-circuit bg-crystal bg-grove bg-market bg-meadow bg-reef bg-ruins bg-volcano buddy-pebble hero-lucy hero-marble hero-rosebud hero-smarthog monster-t1 monster-t3'.split(' ').map(n => `art/${n}.webp`),
  ...'beach lighthouse treehouse windmill waterfall balloons train snow fair castle reef moon'.split(' ').map(n => `art/trip-${n}.svg`),
  ...'airschool auction balloon banknotes barcode bathtime bean beedance bestline bigme billycart binbird bins blackout bluethief boff booknote boot bored bottlelamb bower bus busfour cafe cake cakestall camptwo captain cassowary cateyes cheesebox cicada compost cookday cornerlot crocs crossing dish dogcat dogday dropbear ducks dugout eel eiffel elephant fence ferry fifthleg figtree fixit flydoc fourbread fridge fridgenote gecko glove goat haircut hearts hiccups honey humming iceblock jetty jumper label lake lastclock lasttram late latebook leftarm lettuce lift light lights lightweek longgrass lostbox lunchmix lyrebird midwinter monkeyhat moon mothlamp mozzie myroom newcarpet noises octopus onion otter pages papertown parcel parkmap penguinface petshow phone pigeon pink pjs planetest planets platypus plumjam pool poolletter popcorn raincycle raingauge realgame relay rip robot sandcastle scarecrow scareddog scones seedroom shadow shedkey sleepy sloth snailparts snowdad socks spider stormcount sunflower swap swoop tadpole tenmore tent thermo threebins threelocks thunder tinyboot toothfairy tree treetwo tuba tunnel turtles twiglet twogardens umbrella upstairs uv voice voiceoff waitrain walldog wallet wanderer waterbear waterclock waterday wetmonday whichlight windowseat windscale wonder wrongdog'.split(' ').map(n => `art/read-${n}.svg`)];
const base = new URL('./', self.location).href;

// ---------- The book: which set is in use ----------
// { now, next, print, stamp, checked, seen }. next waits for the next time a page is opened. print: of the newest set. seen: a set that did not look like one version, and when
let book = null;
const readBook = async () => book ??= await (await (await caches.open(BOOK)).match(base + 'book'))?.json() ?? {};
const writeBook = async change => { book = { ...await readBook(), ...change }; await (await caches.open(BOOK)).put(base + 'book', new Response(JSON.stringify(book))); };
async function wipe() {
  for (const name of await caches.keys()) if (name.startsWith('ai-tutor-')) await caches.delete(name); // the records are not in here
  book = null;
}

// ---------- Looking for a new version ----------
const hex = bytes => [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, '0')).join('');
async function bring(path, files, may) {
  const r = await fetch(base + path, { cache: 'no-cache' }); // asks the server every time; what did not change is not sent again
  if (r.status === 404 && may) return;
  if (!r.ok || r.redirected) throw new Error(`${path}: ${r.status}`);
  const body = await r.arrayBuffer();
  files.set(path, { body, type: r.headers.get('content-type') ?? '', at: r.headers.get('last-modified'), print: hex(await crypto.subtle.digest('SHA-256', body)) });
}
let looking = null;
const look = force => looking ??= find(force).catch(() => {}).finally(() => { looking = null; }); // no network, or half of it: everything stays as it is
async function find(force) {
  const { now, next, print: old, checked = 0, seen } = await readBook();
  if (now && !force && Math.abs(Date.now() - checked) < AGAIN) return;
  const files = new Map(), all = async (paths, may) => { const left = [...paths]; await Promise.all(Array.from({ length: 6 }, async () => { while (left.length) await bring(left.shift(), files, may); })); };
  await all(['index.html']);
  await all(PAGES.slice(1), true);
  const text = path => new TextDecoder().decode(files.get(path).body);
  const parts = new Set([...files.keys()].flatMap(p => [...text(p).matchAll(/(?:src|href)="([\w./-]+\.(?:js|css|png|webmanifest))"/g)].map(m => m[1])));
  if (!parts.has('app.js')) throw new Error('not our page');
  await all(parts);
  await all(PICTURES.filter(p => !files.has(p)), true);
  const print = hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode([...files].map(([path, f]) => path + f.print).sort().join())));
  if (print === old && now) { await writeBook({ checked: Date.now(), seen: null }); return; }
  // GitHub Pages gives all files of one version the same date. Different dates: the new version is still on its way. Then the same set has to turn up again later.
  const mixed = new Set([...files.values()].map(f => f.at)).size > 1;
  if (mixed && now && !(seen?.print === print && Date.now() - seen.at >= AGAIN)) { await writeBook({ checked: Date.now(), seen: seen?.print === print ? seen : { print, at: Date.now() } }); return; }
  const name = SET + Date.now(), box = await caches.open(name);
  try { for (const [path, { body, type }] of files) await box.put(base + path, new Response(body, { headers: { 'content-type': type } })); }
  catch (e) { await caches.delete(name); throw e; } // no room: the old set stays
  await writeBook({ ...(now ? { next: name } : { now: name }), print, checked: mixed && !now ? 0 : Date.now(), seen: null });
  const keep = await readBook();
  for (const other of await caches.keys()) if (other.startsWith(SET) && ![keep.now, keep.next].includes(other)) await caches.delete(other);
  if (now) for (const page of await self.clients.matchAll()) page.postMessage('new');
}
// A page is being opened: the set that was waiting takes over.
async function turn() {
  const { now, next } = await readBook();
  if (!next) return;
  await writeBook({ now: next, next: null });
  await caches.delete(now);
}

// ---------- Answers ----------
async function kept(path) {
  const { now } = await readBook();
  return now ? (await caches.open(now)).match(base + path) : undefined;
}
async function page(e, url) {
  if (url.searchParams.has('fresh')) { await wipe(); e.waitUntil(look(true)); return fetch(url.href, { cache: 'reload' }); } // the way out for a grown-up
  await turn();
  const mine = await kept(url.href.slice(base.length).split(/[?#]/)[0] || 'index.html');
  e.waitUntil(look());
  if (mine) return mine;
  try { return await fetch(e.request); }
  catch { return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="font:28px system-ui;padding:2em"><p>This page needs the internet.</p><p><a href="./">Home</a></p>', { headers: { 'content-type': 'text/html; charset=utf-8' } }); }
}
// Recordings, and pictures that are not in the set: kept when they are first used, and looked at again every time, because one can be made anew under the same name.
async function used(e, url) {
  const box = await caches.open(USED), key = url.origin + url.pathname, mine = await box.match(key), range = e.request.headers.get('range');
  const again = async () => { const r = await fetch(key, { cache: 'no-cache' }); if (r.status === 200) await box.put(key, r.clone()).catch(() => {}); return r; };
  if (!mine && !range) return again();
  e.waitUntil(again().catch(() => {}));
  if (!mine) return fetch(e.request);
  if (!range) return mine;
  // Safari plays a recording only when it gets the piece that it asked for
  const body = await mine.arrayBuffer(), [, from, to] = range.match(/bytes=(\d*)-(\d*)/) ?? [], start = from ? Number(from) : Math.max(0, body.byteLength - Number(to)), end = from && to ? Math.min(Number(to), body.byteLength - 1) : body.byteLength - 1;
  return new Response(body.slice(start, end + 1), { status: 206, headers: { 'content-type': mine.headers.get('content-type') ?? 'audio/mpeg', 'content-range': `bytes ${start}-${end}/${body.byteLength}`, 'accept-ranges': 'bytes' } });
}
async function file(e, url) {
  const path = url.href.slice(base.length).split(/[?#]/)[0];
  return await kept(path) ?? (/^(audio|art)\//.test(path) ? used(e, url) : fetch(e.request, { cache: 'no-cache' })); // no set yet: ask the server, the browser may still have an old file
}

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  if (OFF) { await wipe(); await self.registration.unregister(); return; }
  await self.clients.claim();
  await look(true);
})()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (OFF || e.request.method !== 'GET' || !url.href.startsWith(base) || url.pathname.endsWith('/sw.js')) return;
  e.respondWith((e.request.mode === 'navigate' ? page : file)(e, url));
});
self.addEventListener('message', e => { if (e.data === 'look' && !OFF) e.waitUntil(look()); });
