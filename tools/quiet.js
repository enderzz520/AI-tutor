// Playwright for the checks in this folder, with every page silent: const { webkit } = require('./quiet.js'), never require('playwright').
// Chromium can be muted, WebKit cannot. And a recording that does not play makes the page fall back to the system voice.
// So before the scripts of any page run, both the voice and all players are replaced. They count, and report that they are done.
// Web Audio runs, but what goes to the loudspeaker goes through a volume of 0. The microphone is replaced as well: a check never records the room. It gets short tones with pauses.
const playwright = require('playwright');

// The store for working without a network (sw.js) is off, so a check always sees the files as they are now. tools/offline-check.js turns it on.
function silence() {
  const soon = (el, ...names) => setTimeout(() => names.forEach(name => el.dispatchEvent(new Event(name))), 5);
  window.hushed = { spoken: 0, played: 0 };
  if (window.speechSynthesis) Object.getPrototypeOf(speechSynthesis).speak = u => { hushed.spoken++; soon(u, 'start', 'end'); };
  if (window.AudioNode) {
    const connect = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (to, ...more) { if (!(to instanceof AudioDestinationNode)) return connect.call(this, to, ...more); const mute = this.context.createGain(); mute.gain.value = 0; connect.call(this, mute, ...more); connect.call(mute, to); return to; };
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...a) { hushed.played++; hushed.last = a; return start.apply(this, a); };
  }
  // window.micMode: undefined, 'refused', or 'silent'. hushed.mics: the streams that were given out
  hushed.mics = [];
  const getUserMedia = async () => {
    if (window.micMode === 'refused') throw new DOMException('refused', 'NotAllowedError');
    const ear = new AudioContext(), tone = ear.createOscillator(), loud = ear.createGain(), out = ear.createMediaStreamDestination();
    loud.gain.value = 0;
    if (window.micMode !== 'silent') for (let t = .1; t < 60; t += .5) { loud.gain.setValueAtTime(.3, ear.currentTime + t); loud.gain.setValueAtTime(0, ear.currentTime + t + .3); }
    tone.connect(loud); loud.connect(out); tone.start(); ear.resume();
    hushed.mics.push(out.stream);
    return out.stream;
  };
  Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: { getUserMedia } });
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
