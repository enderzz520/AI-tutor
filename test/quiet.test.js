// A check once read aloud from the loudspeaker while somebody worked at the computer. Not again.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');

test('only tools/quiet.js opens Playwright itself, so every page of every check is silent', () => {
  const own = /(require\(|from |import\(?)\s*['"`]@?playwright/;
  const files = ['tools', 'test'].flatMap(dir => fs.readdirSync(path.join(root, dir)).filter(f => /\.[cm]?js$/.test(f)).map(f => `${dir}/${f}`));
  assert.deepEqual(files.filter(f => !['tools/quiet.js', 'test/quiet.test.js'].includes(f) && own.test(read(f))), []);
  assert.ok(own.test("const { webkit } = require('playwright');") && own.test("import { webkit } from 'playwright-core'"));
  const checks = files.filter(f => /-check\.js$/.test(f)); assert.ok(checks.length >= 8);
  for (const f of checks) assert.match(read(f), /require\('\.\/quiet\.js'\)/, f);
});

test('the page speaks and plays in one place only, and not in a browser that a test drives', () => {
  const pages = fs.readdirSync(root).filter(f => /\.(js|html)$/.test(f)), sound = /speechSynthesis\.speak|\.play\(|new Audio|AudioContext|<audio/;
  assert.deepEqual(pages.filter(f => sound.test(read(f))), ['app.js', 'map-mine.js', 'read-aloud-page.js']); // the map has no app.js, the last one plays the child's own recordings
  const app = read('app.js');
  for (const [start, noise] of [['function say(', 'speechSynthesis.speak('], ['function playClips(', 'player.play()']]) {
    const body = app.slice(app.indexOf(start), app.indexOf('\n}\n', app.indexOf(start))), at = body.indexOf('if (navigator.webdriver) return;');
    assert.ok(at > 0 && at < body.indexOf(noise), start); assert.equal(app.split(noise).length, 2, noise);
  }
  const map = read('map-mine.js'); assert.ok(map.indexOf('if (navigator.webdriver) return;') > 0 && map.indexOf('if (navigator.webdriver) return;') < map.indexOf('speechSynthesis.speak'));
  const own = read('read-aloud-page.js'), play = own.slice(own.indexOf('function play('), own.indexOf('\n  }\n', own.indexOf('function play('))), guard = play.indexOf('if (navigator.webdriver) return;');
  for (const noise of ['.play()', '.start(0,']) { assert.ok(guard > 0 && guard < play.indexOf(noise), noise); assert.equal(own.split(noise).length, 2, noise); }
  // And no check ever listens to the room: the microphone is replaced as well
  assert.match(read('tools/quiet.js'), /getUserMedia/);
  assert.deepEqual(pages.filter(f => /getUserMedia\(/.test(read(f))), ['read-aloud-page.js']);
});
