// The letters to tap, in the order of a real keyboard, for every page where a word is typed: spelling-page.js, language-type.js and exam-page.js. How they lie is in language.css.
// attr: what the page listens to, like data-letter. apostrophe: the sign, where one is needed. below: a fourth row
const KEYBOARD = (() => {
  const key = (attr, k, name = '') => `<button data-${attr}="${k}"${name && ` aria-label="${name}"`}>${k === "'" ? '’' : k}</button>`;
  const letters = (attr, { apostrophe, below = '' } = {}) => `<div class="letters qwerty">${[...'qwertyuiopasdfghjkl'].map(k => key(attr, k)).join('')}${apostrophe ? key(attr, apostrophe, 'apostrophe') : '<i></i>'}${[...'zxcvbnm'].map(k => key(attr, k)).join('')}<button class="wide" data-${attr}="back">Delete</button>${below}</div>`;
  return { letters, key };
})();

if (typeof module !== 'undefined') module.exports = KEYBOARD;
