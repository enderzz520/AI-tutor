// Shared helpers and browser registration for extra small lessons.
// Pure helpers work in Node for unit testing; DOM/app wiring runs only in the browser.

const LESSON_NAMES = ['Ruby', 'Max', 'Ben', 'Emma', 'Sam', 'Grace', 'Jack', 'Tom'];

function pickNamePair(rng, avoid = []) {
  const avoidSet = new Set(avoid);
  const pairs = [];
  for (let i = 0; i < LESSON_NAMES.length; i++) {
    for (let j = 0; j < LESSON_NAMES.length; j++) {
      if (i === j) continue;
      const key = `${LESSON_NAMES[i]}-${LESSON_NAMES[j]}`;
      if (!avoidSet.has(key)) pairs.push([LESSON_NAMES[i], LESSON_NAMES[j]]);
    }
  }
  return pairs[Math.floor(rng() * pairs.length)];
}

function shuffleWith(list, rng) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

if (typeof document !== 'undefined') {
  const EXTRA_LESSONS = {};
  let activeLesson = null;
  const SUB_LINE_IDS = typeof LESSON_LINES !== 'undefined' ? Object.keys(LESSON_LINES) : [];

  window.registerLesson = (kind, def) => {
    EXTRA_LESSONS[kind] = def;
    if (typeof LESSON_LINES !== 'undefined') Object.assign(LESSON_LINES, def.lines);
  };

  window.extraLessonsParent = () => Object.values(EXTRA_LESSONS).map(def => def.parent()).join('');

  window.extraLessonRoad = moves =>
    `<div class="road" aria-hidden="true" ${scene()}>${art('buddy-pebble', 'class="pebble"')}${art('hero-' + hero, `class="hero" style="--at:${1 - .93 ** moves}"`)}</div>`;

  window.extraLessonPage = (moves, show, act, kind = '') =>
    `<div class="work lesson ${kind}">${extraLessonRoad(moves)}<section class="show">${show}</section><section class="do">${act}
      <div class="pair"><button data-do="again">Hear it again</button><button data-do="home">Stop</button></div></section></div>`;

  window.extraLessonEnd = (wrong, line) =>
    `<div class="plain island end ${island()}" ${scene()}><div class="card">
      <h1>${wrong ? 'That is enough for today.' : 'All done for today.'}</h1>
      <p class="big">${line}</p></div>
      <div class="meet">${art('hero-' + hero, `class="${hero}"`)}${art('buddy-pebble')}</div>
      ${grownups}</div>`;

  window.extraLessonNoVoice = text =>
    `<p class="warn">This iPad cannot read aloud. Ask a grown-up to read it to you.</p><p class="read-line">${text}</p>`;

  // Re-render manipulative state without resetting the 350ms debounce for Check/Next.
  window.renderLessonStage = () => {
    const prev = renderedAt;
    render();
    renderedAt = prev;
  };

  window.extraLessonSay = id => readAloud({ kind: 'lesson', id });

  // Hook into lesson.js cleanly without modifying lesson.js or app.js.
  const _subLessonView = lessonView;
  lessonView = () => activeLesson ? activeLesson.view() : _subLessonView();

  const _subActions = { ...lessonActions };
  lessonActions.lesson = data => {
    const kind = data?.kind;
    if (kind && EXTRA_LESSONS[kind]) {
      activeLesson = EXTRA_LESSONS[kind];
      typed = '';
      strokes = [];
      activeLesson.start();
      screen = 'lesson';
      extraLessonSay(activeLesson.sayId());
      for (const id in activeLesson.lines) fetchClip(id);
      return;
    }
    activeLesson = null;
    lesson = newLesson();
    jumpsShown = 0;
    screen = 'lesson';
    lessonSay();
    for (const id of SUB_LINE_IDS) fetchClip(id);
  };

  for (const name of ['check', 'next', 'again', 'home']) {
    lessonActions[name] = data => {
      if (!activeLesson) return _subActions[name](data);
      if (name === 'home') { activeLesson = null; return _subActions.home(); }
      if (name === 'again') { extraLessonSay(activeLesson.sayId()); return; }
      return activeLesson[name](data);
    };
  }

  // Forward pointer & click events for interactive lesson manipulatives.
  const host = document.getElementById('app');
  if (host) {
    const forward = e => {
      if (typeof screen === 'undefined' || screen !== 'lesson' || !activeLesson || (typeof stroke !== 'undefined' && stroke)) return;
      activeLesson.onEvent?.(e);
    };
    for (const type of ['click', 'pointerdown']) host.addEventListener(type, forward);
    for (const type of ['pointermove', 'pointerup', 'pointercancel']) document.addEventListener(type, forward);
  }
}

if (typeof module !== 'undefined') module.exports = { LESSON_NAMES, pickNamePair, shuffleWith };
