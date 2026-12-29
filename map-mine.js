// The child's map opens with only two things: the next star, and what the child can do already. "Show all" brings the whole map (map.js).
// Not for a grown-up, who comes from the parent page.
function showMine(saved, state, index) {
  const progress = progressOf(saved), near = GROWTH.next(saved), page = document.createElement('main');
  const count = index.topics.filter(t => state[t.id] === 'mastered').length;
  const got = [...new Set(index.topics.filter(t => state[t.id] === 'mastered').sort((a, b) => !!progress[a.id].guess - !!progress[b.id].guess || b.level - a.level).map(t => childName(t)))];
  const voice = () => { const all = window.speechSynthesis?.getVoices() ?? []; return all.find(v => v.lang.startsWith('en-AU')) || all.find(v => v.lang.startsWith('en')); };
  function hear() {
    if (navigator.webdriver) return;
    const v = voice(), u = new SpeechSynthesisUtterance([...page.querySelectorAll('h1, h2, b, p, li')].map(e => e.textContent.trim().replace(/[.]?$/, '.')).join(' '));
    speechSynthesis.cancel();
    u.voice = v; u.lang = v.lang; u.rate = .85;
    speechSynthesis.speak(u);
  }
  const set = yes => { document.body.classList.toggle('mine', yes); page.hidden = !yes; back.hidden = yes; };
  page.id = 'mine';
  page.innerHTML = `<header><a class="leave" href="index.html">← Home</a><button type="button" data-hear hidden>Hear it</button><button type="button" data-all>Show all</button></header>
    <section class="near"><h1>${near?.almost ? 'The next star to light up' : 'The next star'}</h1>${near ? `<div>${GROWTH.STAR(false)}<div><b>${GROWTH.NAME(near.id)}.</b><p>${near.how}</p></div></div>` : '<p>Keep going with Today. The next star will show here.</p>'}</section>
    <section class="got"><h2>${got.length ? `You have ${count} ${count === 1 ? 'star' : 'stars'}. You can do this:` : 'Your stars will be here'}</h2>${got.length ? `<ul tabindex="0">${got.map(name => `<li>${GROWTH.STAR(true)}${name}</li>`).join('')}</ul>` : '<p>Tap Home, then do Today to get your first star.</p>'}</section>`;
  let hero; try { hero = localStorage.getItem('ai-tutor-hero'); } catch {}
  page.querySelector('.near').insertAdjacentHTML('afterend', TRIP.road(saved, ['rosebud', 'lucy', 'marble'].includes(hero) ? hero : 'smarthog')); // trip.js
  const back = Object.assign(document.createElement('button'), { type: 'button', id: 'only-mine', textContent: 'Only my stars', onclick: () => set(true) });
  page.querySelector('[data-all]').onclick = () => { set(false); dispatchEvent(new Event('resize')); };
  document.querySelector('.filter').before(back);
  document.body.append(page);
  const ear = page.querySelector('[data-hear]'), show = () => { ear.hidden = !voice(); };
  ear.onclick = hear;
  window.speechSynthesis?.addEventListener?.('voiceschanged', show);
  show();
  set(true);
}
