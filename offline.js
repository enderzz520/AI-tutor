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
}
