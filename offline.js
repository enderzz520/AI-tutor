// Works without a network once it was opened with one (sw.js), and takes a new version when nothing is going on.
// An iPad can keep a page for days without loading it again. So it also looks for a new version whenever the page comes back on the screen.
if (navigator.serviceWorker && location.protocol !== 'file:') {
  const store = navigator.serviceWorker, WAIT = 10 * 60 * 1000;
  let newer = false;
  // Only on the home page, never in the middle of something, and not again and again
  const change = () => {
    if (!newer || document.hidden || screen !== 'start' || cheer || starting || saveFailed || unsaved.size || Date.now() - renderedAt < 3000) return;
    try { if (Date.now() - Number(sessionStorage.getItem(KEY + '-changed')) < WAIT) return; sessionStorage.setItem(KEY + '-changed', Date.now()); } catch { return; }
    location.reload();
  };
  store.register('sw.js', { updateViaCache: 'none' }).catch(() => {});
  store.addEventListener('message', e => { if (e.data === 'new') { newer = true; change(); } });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { store.ready.then(r => r.active?.postMessage('look')); change(); } });
  setInterval(change, 5000);

  // The recordings come by themselves too: one small file at a time, while the page is open and there is a network. Nothing on the screen waits for them and the child hears nothing of it.
  // It stops when the network goes, and goes on a little later. ROOM is left free, because the handwriting is stored in the same place. What was kept is said on the parent page only (parent-more.js).
  const SOUNDS_AFTER = 30000, SOUNDS_EVERY = 1500, ROOM = 100e6;
  let at = false, all = false;
  const roomLeft = async () => { const { quota, usage } = await navigator.storage?.estimate?.() ?? {}; return !quota || quota - usage > ROOM; };
  async function sounds(only) {
    if (at || all || soundsBusy || !store.controller) return; // no controller: this page is not kept at all (OFF in sw.js)
    at = true;
    try {
      const { box, all: list, left } = await missingSounds();
      let done = list.length - left.length;
      const tell = () => saySounds(all ? `${list.length} 个录音都存好了，没有网也能放。` : `正在后台自动存：已有 ${done} 个，共 ${list.length} 个。开着网页就会接着存，不影响练习。`);
      all = !left.length; tell();
      if (!only) for (const url of left) {
        await new Promise(go => setTimeout(go, SOUNDS_EVERY));
        if (soundsBusy || document.hidden) break; // the button on the parent page does it faster
        if (!await roomLeft()) { saySounds(`这台 iPad 的空间不多了，自动存先停下，留给孩子的练习。已有 ${done} 个，共 ${list.length} 个。`); break; }
        const r = await fetch(url);
        if (!r.ok) throw new Error(r.status);
        await box.put(url, r);
        all = ++done === list.length; tell();
      }
    } catch {} // no network, or no room: the next turn tries again
    at = false;
  }
  setTimeout(sounds, SOUNDS_AFTER / 10, true); // only to say how many are there
  setInterval(sounds, SOUNDS_AFTER);
}
