// Playwright for the checks in this folder, with every page silent: const { webkit } = require('./quiet.js'), never require('playwright').
// Chromium can be muted, WebKit cannot. And a recording that does not play makes the page fall back to the system voice.
// So before the scripts of any page run, both the voice and all players are replaced. They count, and report that they are done.
const playwright = require('playwright');

// The store for working without a network (sw.js) is off, so a check always sees the files as they are now. tools/offline-check.js turns it on.
function silence() {
  const soon = (el, ...names) => setTimeout(() => names.forEach(name => el.dispatchEvent(new Event(name))), 5);
  window.hushed = { spoken: 0, played: 0 };
  if (window.speechSynthesis) Object.getPrototypeOf(speechSynthesis).speak = u => { hushed.spoken++; soon(u, 'start', 'end'); };
  HTMLMediaElement.prototype.play = function () { hushed.played++; soon(this, 'playing', 'ended'); return Promise.resolve(); };
}
const quiet = (type, more = []) => ({
  async launch(options = {}) {
    const browser = await type.launch({ ...options, args: [...options.args ?? [], ...more] }), make = browser.newContext;
    browser.newContext = async function (more = {}) { const context = await make.call(this, { serviceWorkers: 'block', ...more }); await context.addInitScript(silence); return context; }; // newPage comes through here too
    return browser;
  },
  async disk(folder, options = {}) { const context = await type.launchPersistentContext(folder, { ...options, args: more }); await context.addInitScript(silence); return context; }, // keeps what it stores in a folder
});

module.exports = { webkit: quiet(playwright.webkit), chromium: quiet(playwright.chromium, ['--mute-audio']) };
