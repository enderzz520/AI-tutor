// Names and shuffling for the lessons that make up stories. What all lessons share on the screen is in lessons.js.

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

if (typeof module !== 'undefined') module.exports = { LESSON_NAMES, pickNamePair, shuffleWith };
