// The knowledge map: a night sky on a canvas, and the road through one star. The rules are in map-rules.js.
const SUBJECTS = { maths: { name: '数学', side: -1, colour: [158, 211, 255], tints: [[158, 211, 255], [136, 226, 234], [184, 194, 255]] }, english: { name: '英文', side: 1, colour: [255, 197, 136], tints: [[255, 197, 136], [255, 172, 152], [244, 218, 146]] } };
// The child opens the map from the home page and sees it in English, with few words. Grown-ups come from the parent page, see app.js.
const child = (() => { try { return !sessionStorage.getItem('ai-tutor-grownup'); } catch { return true; } })(), say = (zh, en) => child ? en : zh;
const YEARS = ['Foundation', 'Year 1', 'Year 2', 'Year 3', 'Year 4'], TOP = { maths: 5, english: 4 }; // how many years each subject has
const DOMAINS = {
  'Counting & Cardinality': '数数', 'Number Representation & Place Value': '认数和数位', 'Addition & Subtraction': '加法和减法', 'Multiplication & Division': '乘法和除法',
  Fractions: '分数', Algebra: '规律', Measurement: '测量、时间和钱', Geometry: '图形和位置', 'Data & Statistics': '数据和图表', Probability: '可能性', 'Mathematical Thinking': '用数学想问题',
  'Phonics & Word Reading': '拼读', 'Spelling & Word Study': '拼写', 'Handwriting & Transcription': '写字', Vocabulary: '词汇', 'Grammar & Punctuation': '语法和标点',
  'Reading Comprehension': '阅读理解', 'Writing Composition': '写作', 'Speaking & Listening': '听和说',
};
const STATES = {
  mastered: ['已掌握', '学会以后，隔几天复习还是答对。'],
  learning: ['正在学', '已经开始，还没过隔几天的复习。'],
  assumed: ['应该会了', '后面要用到它的已经掌握，所以多半会了，不过没有真的做过。'],
  next: ['下一步可以学', '必须先会的里，网页有题的都会了，可以开始。'],
  locked: ['还没开', '前面还有必须先会的没掌握。'],
  none: ['网页还没有这类题', '看不出会不会，也不会挡住后面的。'],
};
if (child) {
  const plain = {
    'Counting & Cardinality': 'Counting', 'Number Representation & Place Value': 'Numbers', 'Addition & Subtraction': 'Adding',
    'Multiplication & Division': 'Times', Fractions: 'Fractions', Algebra: 'Patterns', Measurement: 'Measuring', Geometry: 'Shapes',
    'Data & Statistics': 'Charts', Probability: 'Chance', 'Mathematical Thinking': 'Thinking', 'Phonics & Word Reading': 'Reading words',
    'Spelling & Word Study': 'Spelling', 'Handwriting & Transcription': 'Handwriting', Vocabulary: 'Word meanings', 'Grammar & Punctuation': 'Sentences',
    'Reading Comprehension': 'Understanding', 'Writing Composition': 'Writing', 'Speaking & Listening': 'Talking',
  };
  for (const d in DOMAINS) DOMAINS[d] = plain[d] || d;
  SUBJECTS.maths.name = 'Maths'; SUBJECTS.english.name = 'English';
  Object.assign(STATES, { mastered: ['Got it', 'You got it right again some days later.'], learning: ['Learning', 'You have started this one.'], assumed: ['I think you know it', 'You can do harder ones.'], next: ['Ready', 'Go home and tap Today or Picture maths.'], locked: ['Not yet', 'Some other stars come first.'], none: ['Not here yet', 'There are no questions for this one yet.'] });
}
const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...children) => { const e = Object.assign(document.createElement(tag), props); e.append(...children); return e; };
const english = (tag, text) => el(tag, { lang: 'en', textContent: text });
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const mix = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
const still = matchMedia('(prefers-reduced-motion: reduce)');
const seeded = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// ---------- Where the stars are ----------
// Each subject grows like a tree: narrow at Foundation, wider and turned a little more with every year.
// Inside a year a star is always above the ones it needs. Topics of one kind stay together.
const LOBE = 1.5, YEAR_HEIGHT = .84, GIRTH = [.66, .86, 1.08, 1.3, 1.3], MIDDLE = 2.5;
function placeStars(index) {
  // Year 4 came later. It is placed after the others, with numbers of its own, so that no older star moves.
  const later = seeded(12), slots = {}, bundle = index.topics.filter(t => t.level === 4);
  const rng = seeded(11), stars = [], steps = {};
  const depth = t => steps[t.id] ??= Math.max(0, ...index.before[t.id].filter(l => l.strength === 'hard' && index.byId[l.from].level === t.level).map(l => depth(index.byId[l.from]) + 1));
  for (const [subject, { side, tints }] of Object.entries(SUBJECTS)) {
    const own = index.topics.filter(t => t.subject === subject && t.level < 4);
    const names = Object.keys(DOMAINS).filter(d => own.some(t => t.domain === d));
    const share = names.map(d => Math.sqrt(own.filter(t => t.domain === d).length)), all = share.reduce((a, b) => a + b);
    const high = {}; // 0 to 1 inside the year
    for (let y = 0; y < 4; y++) own.filter(t => t.level === y).map(t => [depth(t) + rng() * .9, t.id]).sort((a, b) => a[0] - b[0]).forEach(([, id], n, list) => high[id] = (n + .5) / list.length);
    let from = side < 0 ? .4 : 2.2;
    names.forEach((domain, n) => {
      const width = share[n] / all * Math.PI * 2;
      slots[domain] = { from, width, tint: tints[n % 3] };
      for (const t of own.filter(t => t.domain === domain)) {
        const angle = from + width * (.12 + .76 * rng()) + side * (t.level + high[t.id]) * .3, r = (GIRTH[t.level] + high[t.id] * .2) * (.5 + .5 * Math.sqrt(rng()));
        const x = Math.cos(angle) * r, z = Math.sin(angle) * r;
        stars.push({ ...t, x, z, hx: x, hz: z, y: (t.level - MIDDLE + .04 + .92 * high[t.id]) * YEAR_HEIGHT, phase: rng() * 7, tint: tints[n % 3] });
      }
      from += width;
    });
  }
  spread(stars, stars);
  const added = bundle.map(t => [depth(t) + later() * .9, t]).sort((a, b) => a[0] - b[0]).map(([, t], n) => {
    const { from, width, tint } = slots[t.domain], { side } = SUBJECTS[t.subject], high = (n + .5) / bundle.length;
    const angle = from + width * (.12 + .76 * later()) + side * (t.level + high) * .3, r = (GIRTH[4] + high * .2) * (.5 + .5 * Math.sqrt(later())), x = Math.cos(angle) * r, z = Math.sin(angle) * r;
    return { ...t, x, z, hx: x, hz: z, y: (t.level - MIDDLE + .04 + .92 * high) * YEAR_HEIGHT, phase: later() * 7, tint };
  });
  spread(added, [...stars, ...added]);
  return [...stars, ...added];
}
// Pushes the first ones away from all others that are too close
function spread(moving, all) {
  for (let round = 0; round < 60; round++) for (const a of moving) {
    for (const b of all) {
      if (a === b || a.subject !== b.subject) continue;
      const dx = a.x - b.x, dy = a.y - b.y, dz = a.z - b.z, d = Math.hypot(dx, dy, dz) || .01;
      if (d < .24) { const push = (.24 - d) * .2 / d; a.x += dx * push; a.z += dz * push; }
    }
    a.x += (a.hx - a.x) * .04; a.z += (a.hz - a.z) * .04;
  }
}

// ---------- What a star looks like ----------
// Every state has its own shape as well as its own brightness.
const SPRITE = 96;
function drawState(c, state, [r, g, b]) {
  const colour = a => `rgba(${r},${g},${b},${a})`, glow = (radius, a) => {
    const f = c.createRadialGradient(0, 0, 0, 0, 0, radius);
    f.addColorStop(0, colour(a)); f.addColorStop(.25, colour(a * .35)); f.addColorStop(1, colour(0));
    c.fillStyle = f; c.fillRect(-48, -48, 96, 96);
  };
  const dot = (radius, fill) => { c.fillStyle = fill; c.beginPath(); c.arc(0, 0, radius, 0, 7); c.fill(); };
  c.lineCap = 'round';
  if (state === 'mastered') {
    glow(44, .8);
    c.fillStyle = 'rgba(255,255,255,.85)';
    for (const turn of [0, Math.PI / 2]) { // four fine rays
      c.save(); c.rotate(turn); c.beginPath(); c.moveTo(-34, 0); c.quadraticCurveTo(-5, -1.4, 0, -4); c.quadraticCurveTo(5, -1.4, 34, 0); c.quadraticCurveTo(5, 1.4, 0, 4); c.quadraticCurveTo(-5, 1.4, -34, 0); c.fill(); c.restore();
    }
    dot(8, '#fff');
  } else if (state === 'learning') {
    glow(34, .5);
    c.lineWidth = 4.5; c.strokeStyle = colour(.28); c.beginPath(); c.arc(0, 0, 18, 0, 7); c.stroke();
    c.strokeStyle = colour(1); c.beginPath(); c.arc(0, 0, 18, -Math.PI / 2, Math.PI * .75); c.stroke();
    dot(8, '#fff');
  } else if (state === 'next') {
    glow(30, .28);
    c.lineWidth = 3.6; c.strokeStyle = colour(1); c.beginPath(); c.arc(0, 0, 13, 0, 7); c.stroke();
    c.lineWidth = 3; for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.beginPath(); c.moveTo(0, -19); c.lineTo(0, -26); c.stroke(); }
  } else if (state === 'locked') {
    dot(6.5, colour(.5));
  } else if (state === 'assumed') { // the shape of a mastered star, but hollow
    glow(24, .22);
    c.lineWidth = 3; c.lineJoin = 'round'; c.strokeStyle = colour(.95); c.beginPath(); c.moveTo(0, -23);
    for (const [x, y] of [[23, 0], [0, 23], [-23, 0], [0, -23]]) c.quadraticCurveTo(0, 0, x, y);
    c.stroke();
  } else {
    c.lineWidth = 2.6; c.strokeStyle = colour(.55); c.setLineDash([4, 5]);
    c.beginPath(); c.moveTo(0, -11); c.lineTo(11, 0); c.lineTo(0, 11); c.lineTo(-11, 0); c.closePath(); c.stroke();
  }
}
function stateCanvas(state, colour, size = SPRITE) {
  const canvas = el('canvas', { width: size, height: size }), c = canvas.getContext('2d');
  c.scale(size / SPRITE, size / SPRITE); c.translate(SPRITE / 2, SPRITE / 2);
  drawState(c, state, colour);
  return canvas;
}
const icon = (state, colour) => { const c = stateCanvas(state, colour, 78); c.ariaHidden = 'true'; c.style.cssText = 'transform: scale(1.25)'; return c; };

// Which questions of ours are about this point
const questionsFor = id => [
  ...SKILLS.filter(s => SKILL_TOPIC[s.id] === id || SKILL_ALSO[s.id]?.includes(id)).map(s => `算术「${s.name}」`), ...THINK.filter(t => THINK_TOPIC[t.id] === id).map(t => `思考题「${t.name}」`),
  ...makersOf(id).map(k => `带图题「${k.name}」`), ...LANGUAGE_KINDS.filter(k => k.topics.includes(id)).map(k => `语言题「${k.name}」`), ...(READING_TOPICS.includes(id) ? ['阅读短文'] : []), ...Object.keys(GROUP_TOPIC).filter(g => GROUP_TOPIC[g] === id).map(g => `拼写「${g}」`),
  ...(Object.values(SENTENCE_TOPIC).includes(id) ? ['听写整句'] : []), ...(id === PLANNING ? ['写作的前两步'] : []),
];

function start(saved) {
  const map = MAP, index = INDEX, progress = progressOf(saved), known = assumed(index, progress), state = states(index, progress), tested = saved.placement.done || Object.keys(progress).length > 0;
  const stars = placeStars(index), star = Object.fromEntries(stars.map(s => [s.id, s]));
  const topic = id => index.byId[id];
  const lines = map.links.filter(l => l.strength === 'hard' && topic(l.to).domain === topic(l.from).domain);
  const sprites = {};
  for (const { tints } of Object.values(SUBJECTS)) for (const tint of tints) for (const s of Object.keys(STATES)) sprites[tint + s] = stateCanvas(s, tint);

  // ---------- Camera ----------
  const sky = $('sky'), c = sky.getContext('2d'), rgb = (s, a) => `rgba(${SUBJECTS[s].colour},${a})`, tint = (id, a) => `rgba(${star[id].tint},${a})`;
  let W, H, dpr, area;
  let subject = '', chosen = null, picks = [], hover = null, turning = !still.matches, last = 0, wake = true;
  const home = () => ({ yaw: W < H ? -.42 : -.18, pitch: .17, zoom: 1, x: W < H && !subject ? -W * .02 : 0, y: 0, apart: subject ? 0 : 1, wide: subject ? 2.7 : W < H ? 5.6 : 6.3 });
  let cam, flight = null; // flight: a camera move { from, to, t0, time }
  let road = null; // { id, chain, longest, t0, stops: { id: {x, y, size} }, links, back }

  const measure = () => {
    W = innerWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2);
    sky.width = W * dpr; sky.height = H * dpr;
    paintBack();
    setArea();
  };
  // The free part of the screen, between the words above and below
  const setArea = () => {
    if (chosen) { const r = $('route').getBoundingClientRect(); area = { x: r.left, y: 0, w: r.width, h: r.height }; }
    else {
      const top = $('now').getBoundingClientRect().bottom, next = $('next').getBoundingClientRect(), beside = next.left > 0; // on a phone on its side the cards are beside the sky
      const years = W > 640 ? 84 : 26; // room for the names of the years
      area = { x: years, y: top, w: (beside ? next.left : W) - years, h: (beside ? H : next.top) - top };
    }
    wake = true;
  };
  const DISTANCE = 7.5;
  let cosY, sinY, cosP, sinP, unit, broad, cx, cy;
  const aim = () => {
    cosY = Math.cos(cam.yaw); sinY = Math.sin(cam.yaw); cosP = Math.cos(cam.pitch); sinP = Math.sin(cam.pitch);
    const across = area.w * .97 / cam.wide, up = area.h * .97 / 4.4;
    unit = Math.min(across, up); broad = clamp(across / unit, 1, 1.55); unit *= cam.zoom; // wide screens get wider trees
    cx = area.x + area.w / 2 + cam.x; cy = area.y + area.h / 2 + cam.y;
  };
  // x and z count from the middle of the subject's own tree
  const project = (subject, x, y, z) => {
    x = (x + SUBJECTS[subject].side * LOBE * cam.apart) * broad; z *= broad;
    const x1 = x * cosY + z * sinY, z1 = z * cosY - x * sinY, y1 = y * cosP - z1 * sinP, z2 = z1 * cosP + y * sinP, k = DISTANCE / (DISTANCE - z2);
    return { x: cx + x1 * k * unit, y: cy - y1 * k * unit, k, near: clamp((z2 + 2.4) / 4.8, 0, 1) };
  };
  const fly = (to, time = 900) => {
    if (still.matches) time = 0;
    to = { ...cam, ...to };
    to.yaw = cam.yaw + Math.atan2(Math.sin(to.yaw - cam.yaw), Math.cos(to.yaw - cam.yaw)); // the short way round
    flight = { from: cam, to, t0: performance.now(), time };
    wake = true;
  };

  // ---------- The sky behind ----------
  function paintBack() {
    const back = $('back'), b = back.getContext('2d'), rng = seeded(3);
    back.width = W * dpr; back.height = H * dpr; b.scale(dpr, dpr);
    const g = b.createLinearGradient(0, 0, 0, H);
    [[0, '#050a18'], [.45, '#0a1730'], [.72, '#15294a'], [.88, '#2c3a57'], [1, '#6b4c4c']].forEach(([at, colour]) => g.addColorStop(at, colour));
    b.fillStyle = g; b.fillRect(0, 0, W, H);
    // The Milky Way rises from the hills on the left: soft light, then a crowd of tiny stars, then dark dust along its middle
    const long = Math.hypot(W, H), along = (t, off) => [t * W * 1.15 - W * .08 + off * .62, H * (.95 - t * 1.02) + off * .78];
    const patch = (x, y, r, colour, a) => { const f = b.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, `rgba(${colour},${a})`); f.addColorStop(1, `rgba(${colour},0)`); b.fillStyle = f; b.fillRect(x - r, y - r, 2 * r, 2 * r); };
    b.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 260; i++) {
      const [x, y] = along(rng(), (rng() + rng() + rng() - 1.5) * long * .13), warm = rng();
      patch(x, y, long * (.03 + rng() * .08), warm < .3 ? '214,160,130' : warm < .5 ? '150,130,190' : '110,160,220', .023);
    }
    for (let i = 0; i < W * H / 420; i++) {
      const band = rng() < .7, [x, y] = band ? along(rng(), (rng() + rng() + rng() - 1.5) * long * .15) : [rng() * W, rng() * H * .95], r = rng() ** 6 * 1.1 + .28;
      b.fillStyle = `rgba(${rng() < .25 ? '255,222,190' : '214,230,255'},${(.12 + rng() * .5) * clamp(1.1 - y / H * .7, 0, 1)})`;
      b.beginPath(); b.arc(x, y, r, 0, 7); b.fill();
    }
    b.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 60; i++) { const [x, y] = along(rng(), (rng() - .5) * long * .05); patch(x, y, long * (.015 + rng() * .04), '6,11,26', .1); }
    b.globalCompositeOperation = 'source-over';
    // Low hills at dusk
    for (const [high, colour, wave, from] of [[.085, '#1a2338', 210, 0], [.05, '#0b1222', 130, 40]]) {
      b.fillStyle = colour; b.beginPath(); b.moveTo(0, H);
      for (let x = 0; x <= W + 8; x += 8) b.lineTo(x, H * (1 - high) + (Math.sin((x + from) / wave) * .5 + Math.sin((x + from) / wave * 2.7 + 1) * .24) * H * .022);
      b.lineTo(W, H); b.fill();
    }
  }

  // ---------- Drawing ----------
  const inView = s => !subject || s.subject === subject;
  const SIZE = { mastered: 33, learning: 36, next: 25, locked: 21, assumed: 26, none: 18 };
  const drawStar = (s, x, y, size, alpha) => { c.globalAlpha = alpha; c.drawImage(sprites[s.tint + state[s.id]], x - size / 2, y - size / 2, size, size); };
  const edge = id => state[id] === 'locked' ? .14 : .3; // from the middle of a star to where its line starts
  const curve = (a, b) => { const m = (a.x + b.x) / 2; c.moveTo(a.x, a.y); c.bezierCurveTo(m, a.y, m, b.y, b.x, b.y); };

  // Words on the sky, only where there is room. They fade in and out while the sky turns.
  const seen = new Map();
  let boxes;
  const words = (key, text, x, y, font, colour, alpha, align = 'center', size = 14) => {
    c.font = font;
    const w = c.measureText(text).width, left = align === 'center' ? x - w / 2 : x, box = [left - 8, y - size, left + w + 8, y + 6];
    const free = box[0] > -8 && box[2] < area.x + area.w && box[1] > area.y && box[3] < area.y + area.h && !boxes.some(b => box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1]);
    if (free) boxes.push(box);
    const was = seen.get(key) ?? 0, now = still.matches ? +free : clamp(was + (free ? .09 : -.14), 0, 1);
    seen.set(key, now);
    if (!now) return;
    if (now !== +free) wake = true;
    c.globalAlpha = alpha * now; c.textAlign = 'left'; c.lineWidth = 3; c.lineJoin = 'round'; c.strokeStyle = 'rgba(9,18,38,.55)'; c.strokeText(text, left, y); c.fillStyle = colour; c.fillText(text, left, y);
  };

  function draw(now) {
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, W, H);
    aim();
    boxes = [];
    // How far we are on the way to the road: 0 is the sky, 1 is the road
    const since = road ? now - road.t0 : 0, quick = still.matches;
    let gone = 0, dim = 0, out = 0;
    if (road && road.back) { gone = quick ? 0 : 1 - ease(clamp(since / 800, 0, 1)); dim = gone; if (!gone) { road = null; } }
    else if (road) { dim = quick ? 1 : road.jump ? 1 : clamp(since / 500, 0, 1); out = quick ? 1 : clamp((since - road.wait) / 900, 0, 1); gone = ease(out); }
    const skyAlpha = 1 - dim * .5 - gone * .44;

    c.globalCompositeOperation = 'lighter';
    for (const s of Object.keys(SUBJECTS)) if (!subject || s === subject) {
      const p = project(s, 0, 0, 0), r = unit * broad * 1.9, f = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
      f.addColorStop(0, rgb(s, .13)); f.addColorStop(.5, rgb(s, .045)); f.addColorStop(1, rgb(s, 0));
      c.globalAlpha = skyAlpha; c.fillStyle = f; c.fillRect(p.x - r, p.y - r, r * 2, r * 2);
      // One thin ring under each year
      for (let y = 0; y < TOP[s]; y++) for (const half of [0, 1]) {
        const r1 = GIRTH[y] + .12;
        c.beginPath();
        for (let i = 0; i <= 24; i++) {
          const a = -cam.yaw + (half + i / 24) * Math.PI, q = project(s, Math.cos(a) * r1, (y - MIDDLE) * YEAR_HEIGHT, Math.sin(a) * r1);
          i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y);
        }
        c.globalAlpha = skyAlpha * (half ? .1 : .24); c.strokeStyle = rgb(s, 1); c.lineWidth = 1; c.stroke();
      }
    }

    const at = {};
    for (const s of stars) if (inView(s) || road?.stops[s.id] || road?.chain[s.id]) at[s.id] = project(s.subject, s.x, s.y, s.z);
    c.lineWidth = 1;
    for (const l of lines) {
      const a = at[l.from], b = at[l.to];
      if (!a || !b) continue;
      const lit = state[l.from] === 'mastered' && state[l.to] === 'mastered';
      c.globalAlpha = skyAlpha * (1 - dim * .75) * (lit ? .5 : .24 / (1 + topic(l.to).level - topic(l.from).level)) * (.3 + .7 * Math.min(a.near, b.near)); c.strokeStyle = tint(l.to, 1);
      c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
    }

    // The way here, lit from the first step to the chosen star
    const lightAt = id => road.jump || quick ? 0 : 350 + (road.longest - road.chain[id]) * road.beat;
    if (road && gone < 1) {
      c.lineWidth = 2;
      for (const l of road.sky) {
        const t = road.back ? 1 : clamp((since - lightAt(l.from)) / 420, 0, 1), a = at[l.from], b = at[l.to];
        if (!t) continue;
        const x = mix(a.x, b.x, t), y = mix(a.y, b.y, t);
        c.globalAlpha = .85 * (1 - gone); c.strokeStyle = tint(l.to, 1); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(x, y); c.stroke();
        if (t < 1) { c.globalAlpha = 1; c.drawImage(sprites[star[l.to].tint + 'mastered'], x - 14, y - 14, 28, 28); }
      }
    }

    const swell = Math.sqrt(cam.zoom) * clamp(unit / cam.zoom / 120, .72, 1.35), places = {};
    const order = stars.filter(s => at[s.id]).sort((a, b) => at[a.id].near - at[b.id].near);
    for (const s of order) {
      const p = at[s.id], stop = road?.stops[s.id], onWay = road && (s.id === road.id || s.id in road.chain);
      const twinkle = state[s.id] === 'mastered' && !quick ? .9 + .1 * Math.sin(now / 900 + s.phase) : 1;
      const breath = picks.includes(s.id) && !road && !quick ? 1.75 + .15 * Math.sin(now / 500) : picks.includes(s.id) ? 1.7 : 1;
      let { x, y } = p, size = SIZE[state[s.id]] * swell * p.k * breath, alpha = (.32 + .68 * p.near) * twinkle;
      if (onWay) alpha = road.back ? 1 : clamp(alpha + (since - (s.id === road.id ? 0 : lightAt(s.id))) / 300, .2, 1);
      else alpha *= 1 - dim * (stop ? .6 : .82);
      if (stop) {
        const from = road.from[s.id] ?? p, t = road.back ? gone : quick ? 1 : ease(clamp(out * 1.5 - stop.late, 0, 1));
        x = mix(road.back ? p.x : from.x, stop.x, t); y = mix(road.back ? p.y : from.y, stop.y, t) - Math.sin(t * Math.PI) * 26;
        size = mix(from.size ?? size, stop.size, t); alpha = mix(alpha, stop.alpha ?? 1, t);
      } else if (gone) alpha *= 1 - gone * .75;
      s.near = p.near;
      places[s.id] = { x, y, size };
      if (alpha > .01) drawStar(s, x, y, size, alpha);
    }
    draw.places = places;

    if (road && gone > 0) {
      for (const l of road.links) {
        const a = places[l.from], b = places[l.to], gapA = a.size * edge(l.from), gapB = b.size * edge(l.to), p = { x: a.x + gapA, y: a.y }, q = { x: b.x - gapB, y: b.y };
        const t = road.back ? gone : clamp(out * 1.6 - .6, 0, 1);
        const f = c.createLinearGradient(p.x, 0, q.x, 0); f.addColorStop(0, tint(l.from, .35)); f.addColorStop(1, tint(l.to, .95));
        c.globalAlpha = t * (l.strength === 'hard' ? .8 : .42); c.strokeStyle = f; c.lineWidth = l.strength === 'hard' ? 2 : 1.6; c.setLineDash(l.strength === 'hard' ? [] : [4, 7]);
        c.beginPath(); curve(p, q); c.stroke(); c.setLineDash([]);
        if (l.strength === 'hard' && !quick && t === 1) { // a spark that walks the road
          const w = ((now / 2600 + star[l.from].phase) % 1), m = 1 - w, mid = (p.x + q.x) / 2;
          const x = m ** 3 * p.x + 3 * m * m * w * mid + 3 * m * w * w * mid + w ** 3 * q.x, y = m ** 3 * p.y + 3 * m * m * w * p.y + 3 * m * w * w * q.y + w ** 3 * q.y;
          c.globalAlpha = Math.sin(w * Math.PI) * .9; c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 1.9, 0, 7); c.fill();
        }
      }
    }
    c.globalCompositeOperation = 'source-over';

    if (dim < 1) {
      const a = 1 - dim, serif = 'ui-serif, "Songti SC", "Noto Serif CJK SC", serif', sans = 'system-ui, "PingFang SC", sans-serif';
      if (!child) for (let y = 0; y < YEARS.length; y++) { // children never see a year
        const p = project('maths', -SUBJECTS.maths.side * LOBE * cam.apart, (y - MIDDLE + .5) * YEAR_HEIGHT, 0);
        words('year' + y, YEARS[y], W < 640 ? 12 : 28, p.y + 5, `500 ${W < 640 ? 14 : 17}px ${serif}`, '#f3efe6', .85 * a, 'left', 17);
      }
      const name = (s, colour, strong) => { const p = places[s.id]; words(s.id, child ? childName(s) : s.name, p.x, p.y - p.size * .34 - 5, `${strong ? 600 : 400} ${W < 640 ? 13 : 14}px ${sans}`, colour, a * (strong ? 1 : .4 + .6 * s.near)); };
      if (hover && places[hover]) name(star[hover], '#fff', true);
      for (const id of picks) if (places[id]) name(star[id], '#fff', true);
      for (const d of kinds) if (!subject || d.subject === subject) {
        const p = project(d.subject, d.x, d.y, d.z);
        if (p.near > .3 || seen.get(d.name)) words(d.name, d.name, p.x, p.y, `500 ${Math.round((W < 640 ? 15 : 19) * Math.min(1.25, Math.sqrt(cam.zoom)))}px ${serif}`, `rgb(${d.tint})`, a * (.4 + .6 * p.near), 'center', 19);
      }
      if (cam.zoom > 1.7) for (const s of [...order].reverse()) if (s.near > .5 && s.id !== hover) name(s, '#dfe7f3');
    }
    c.globalAlpha = 1;
    if (road && !road.back && out < 1 || road?.back) wake = true;
    if (road && !road.back && (quick || out > .72)) $('stops').classList.add('shown');
  }

  // The name of each group floats among its stars
  const kinds = Object.keys(DOMAINS).map(d => {
    const own = stars.filter(s => s.domain === d && s.level < 4), mean = k => own.reduce((a, s) => a + s[k], 0) / own.length;
    const x = mean('x'), z = mean('z'), y = mean('y'), r = 1.15 * GIRTH[clamp(Math.round(y / YEAR_HEIGHT + MIDDLE - .5), 0, 3)] / Math.hypot(x, z);
    return { name: DOMAINS[d], subject: own[0].subject, tint: own[0].tint, x: x * r, z: z * r, y };
  });

  let odd = false;
  function frame(now) {
    requestAnimationFrame(frame);
    const gap = Math.min(now - last, 50); last = now;
    if (flight) {
      const t = flight.time ? clamp((now - flight.t0) / flight.time, 0, 1) : 1, e = ease(t);
      cam = Object.fromEntries(Object.keys(flight.to).map(k => [k, mix(flight.from[k], flight.to[k], e)]));
      if (t === 1) flight = null;
      wake = true;
    } else if (turning && !chosen && !document.querySelector('dialog[open]')) { cam.yaw += gap * .00005; wake = true; }
    else if (!held.size && Math.abs(spin) > .00002) { cam.yaw += spin * gap; spin *= .94 ** (gap / 16); wake = true; }
    // Nothing moves but the twinkling: every other frame is enough
    odd = !odd;
    if (wake || !still.matches && odd) { wake = false; draw(now); }
  }

  // ---------- Fingers and mouse ----------
  const held = new Map();
  let spin = 0, moved = 0, downAt = 0;
  const nearest = (x, y, reach) => {
    let best = null, score = reach;
    for (const s of stars) if (inView(s) && draw.places?.[s.id]) { const p = draw.places[s.id], d = Math.hypot(p.x - x, p.y - y) + (1 - s.near) * 9; if (d < score) { score = d; best = s.id; } }
    return best;
  };
  const zoomAt = (k, x, y) => {
    const zoom = clamp(cam.zoom * k, .7, 6), real = zoom / cam.zoom, mx = area.x + area.w / 2, my = area.y + area.h / 2;
    cam.x = clamp((cam.x + mx - x) * real + x - mx, -W * zoom / 2, W * zoom / 2); cam.y = clamp((cam.y + my - y) * real + y - my, -H * zoom / 2, H * zoom / 2); cam.zoom = zoom; wake = true;
  };
  sky.addEventListener('pointerdown', e => {
    turning = false;
    if (chosen) return;
    flight = null; spin = 0; hover = null;
    sky.setPointerCapture(e.pointerId);
    if (!held.size) { moved = 0; downAt = e.timeStamp; }
    held.set(e.pointerId, { x: e.clientX, y: e.clientY, t: e.timeStamp });
  });
  sky.addEventListener('pointermove', e => {
    const was = held.get(e.pointerId);
    if (!was) {
      if (e.pointerType === 'mouse' && !chosen) { const found = nearest(e.clientX, e.clientY, 22); if (found !== hover) { hover = found; wake = true; sky.classList.toggle('star', !!found); } }
      return;
    }
    const dx = e.clientX - was.x, dy = e.clientY - was.y;
    moved += Math.hypot(dx, dy);
    if (held.size === 2) {
      const other = [...held].find(([id]) => id !== e.pointerId)[1];
      const before = Math.hypot(was.x - other.x, was.y - other.y), after = Math.hypot(e.clientX - other.x, e.clientY - other.y);
      cam.x += dx / 2; cam.y += dy / 2;
      zoomAt(after / Math.max(before, 1), (e.clientX + other.x) / 2, (e.clientY + other.y) / 2);
    } else if (held.size === 1 && moved > 6) {
      const turn = dx * .0055 / Math.max(1, cam.zoom ** .7);
      cam.yaw += turn; cam.pitch = clamp(cam.pitch + dy * .003, -.25, .85);
      spin = still.matches ? 0 : mix(spin, turn / Math.max(8, e.timeStamp - was.t), .4); wake = true;
    }
    held.set(e.pointerId, { x: e.clientX, y: e.clientY, t: e.timeStamp });
  });
  const lift = e => {
    const was = held.get(e.pointerId);
    if (!held.delete(e.pointerId) || held.size || e.type !== 'pointerup') return;
    if (e.timeStamp - was.t > 90) spin = 0;
    if (moved < 9 && e.timeStamp - downAt < 600) { const found = nearest(e.clientX, e.clientY, e.pointerType === 'mouse' ? 22 : 34); if (found) open(found); }
  };
  sky.addEventListener('pointerup', lift);
  sky.addEventListener('pointercancel', lift);
  sky.addEventListener('wheel', e => { e.preventDefault(); turning = false; if (!chosen) { flight = null; zoomAt(Math.exp(-clamp(e.deltaY, -80, 80) * (e.ctrlKey ? .012 : .003)), e.clientX, e.clientY); } }, { passive: false });

  // ---------- The road through one star ----------
  function layRoad(id) {
    const box = $('stops'), { w, h } = area, small = w < 640, self = topic(id);
    const chainBefore = chain(index, id, 'before'), rank = l => l.strength === 'hard' ? 0 : 1;
    const before = [...index.before[id]].sort((a, b) => rank(a) - rank(b)), after = [...index.after[id]].sort((a, b) => rank(a) - rank(b));
    const direct = new Set(before.map(l => l.from)), older = Object.keys(chainBefore).filter(i => !direct.has(i));
    const second = small ? [] : older.filter(i => chainBefore[i] === 2);
    const columns = small ? { before: .205, self: .52, after: .835 } : { older: .165, before: .4, self: .64, after: .875 };
    if (!second.length && !small) Object.assign(columns, { before: .2, self: .52, after: .84 });
    const width = small ? Math.floor(w * .295) : Math.min(190, Math.floor(w * .205)), top = $('home').offsetTop + $('home').offsetHeight + 8, bottom = $('route').querySelector('.lines').offsetTop - 10, stops = {};
    box.replaceChildren(); box.classList.remove('shown');
    const put = (e, x) => { e.style.left = `${x}px`; e.style.width = `${width}px`; box.append(e); return e; };
    const stop = (i, x, kind) => {
      const e = el('button', { type: 'button', className: `stop ${topic(i).subject} ${kind}` }, english('b', child ? childName(topic(i)) : topic(i).name), el('small', { textContent: STATES[state[i]][0] }));
      if (kind !== 'self') e.onclick = () => open(i);
      e.dataset.id = i;
      return put(e, x);
    };
    // Stack a column in the middle, leave out what does not fit
    const stack = (ids, x, title, empty, kind = '') => {
      const head = put(el('h2', { textContent: title }), x), gap = small ? 8 : 14, line = head.offsetHeight;
      head.style.width = 'auto'; head.style.top = `${top}px`;
      const from = top + line + 6, room = bottom - from, made = ids.map(i => stop(i, x, kind));
      let left = 0;
      const tall = () => made.reduce((a, e) => a + e.offsetHeight + gap, -gap) + (left ? 24 : 0);
      while (made.length > 1 && tall() > room) { made.pop().remove(); left++; }
      let y = from + Math.max(0, (room - tall()) / 2);
      made.forEach((e, n) => {
        e.style.top = `${y}px`;
        stops[e.dataset.id] = { x, y: y + (kind === 'self' ? 33 : 21), size: kind === 'self' ? 84 : small ? 42 : 48, late: kind === 'self' ? 0 : Math.min(.4, n * .06) };
        y += e.offsetHeight + gap;
      });
      const note = left ? say(`还有 ${left} 个，见说明`, `and ${left} more`) : made.length ? '' : empty;
      if (note) put(el('p', { className: 'note', textContent: note }), x).style.top = `${made.length ? y - gap + 4 : from + room / 2 - 20}px`;
    };
    if (second.length) stack(second, w * columns.older, say('更早学的', 'Even earlier'), '');
    stack(before.map(l => l.from), w * columns.before, say('之前学了什么', 'Comes first'), say('不用先学别的，可以直接开始', 'Nothing. You can start here.'));
    stack([id], w * columns.self, say(small ? '这一颗' : '你点的这一颗', 'This star'), '', 'self');
    stack(after.map(l => l.to), w * columns.after, say('学会后能开', 'Opens next'), say('这条路先到这里', 'The road ends here.'));
    // Everything earlier still comes along, as a trail of small stars on the left
    const trail = older.filter(i => !stops[i]).sort((a, b) => chainBefore[a] - chainBefore[b]);
    trail.forEach((i, n) => { const t = (n + .5) / trail.length; stops[i] = { x: (small ? 9 : 22) + Math.sin(t * 9) * (small ? 3 : 8), y: mix(top + 30, bottom, t), size: small ? 13 : 19, alpha: .8, late: .3 * t }; });
    const links = map.links.filter(l => stops[l.from] && stops[l.to] && stops[l.from].size > 20 && (l.to === id || l.from === id || second.includes(l.from) && direct.has(l.to)));
    return { stops, links, chain: chainBefore };
  }

  function open(id) {
    const first = !chosen, now = performance.now();
    chosen = id; hover = null; turning = false; spin = 0; held.clear();
    document.body.classList.add('open'); document.body.classList.remove('home');
    $('route').hidden = false;
    showPanel(id);
    const old = area; setArea();
    if (first) { cam.x += old.x + old.w / 2 - area.x - area.w / 2; cam.y += old.y + old.h / 2 - area.y - area.h / 2; }
    const from = first ? {} : draw.places ?? {}, laid = layRoad(id), longest = Math.max(1, ...Object.values(laid.chain));
    const beat = Math.min(170, 900 / longest);
    const lit = new Set([id, ...Object.keys(laid.chain)]);
    road = { id, ...laid, longest, beat, from, jump: !first, t0: now, wait: first ? 700 + longest * beat + 250 : 0,
      sky: map.links.filter(l => l.strength === 'hard' && lit.has(l.to) && lit.has(l.from)) };
    if (first) {
      // Turn the star to the front and bring it to the middle
      const s = star[id], yaw = Math.atan2(-(s.x + SUBJECTS[s.subject].side * LOBE * cam.apart), s.z), keep = cam;
      const near = Math.abs(yaw - cam.yaw) > 1.1 ? cam.yaw + Math.sign(Math.sin(yaw - cam.yaw)) * .8 : yaw;
      cam = { ...cam, yaw: near, pitch: .14, zoom: 1.75, x: 0, y: 0 }; aim();
      // Close, but with the whole way in the picture
      const all = [...lit].map(i => project(star[i].subject, star[i].x, star[i].y, star[i].z)), span = k => { const v = all.map(p => p[k]), a = Math.min(...v), b = Math.max(...v); return [b - a, (a + b) / 2]; };
      const [w, x] = span('x'), [h, y] = span('y'), k = Math.min(1, area.w * .8 / w, area.h * .62 / h);
      const to = { ...cam, zoom: 1.75 * k, x: (area.x + area.w / 2 - x) * k, y: (area.y + area.h / 2 - y) * k };
      cam = keep; fly(to, 1100);
    }
    wake = true;
  }

  function close() {
    if (!chosen) return;
    const id = chosen;
    chosen = null;
    $('panel').hidden = true; $('route').hidden = true;
    document.body.classList.remove('open'); document.body.classList.add('home');
    const old = area; setArea();
    cam.x += old.x + old.w / 2 - area.x - area.w / 2; cam.y += old.y + old.h / 2 - area.y - area.h / 2;
    road = { ...road, back: true, from: {}, t0: performance.now() };
    fly({ ...home(), yaw: cam.yaw }, 1000);
    ($('cards').querySelector(`[data-id="${id}"]`) ?? $('fold')).focus({ preventScroll: true });
  }

  // ---------- Words beside the road ----------
  function item(l, id, why) {
    const e = el('button', { type: 'button', className: 'item' }, english('b', child ? childName(topic(id)) : topic(id).name), el('small', { textContent: STATES[state[id]][0] }), el('span', { textContent: why }));
    e.onclick = () => open(id);
    return el('li', {}, e);
  }
  function showPanel(id) {
    const t = topic(id), { colour, name } = SUBJECTS[t.subject], panel = $('panel'), s = state[id];
    if (child) {
      const all = (title, links, other) => links.length ? [el('h3', { textContent: title }), el('ul', {}, ...links.map(l => item(l, l[other], '')))] : [];
      panel.className = t.subject; panel.hidden = false;
      panel.replaceChildren(english('h2', childName(t)), el('p', { className: 'state' }, icon(s, colour), STATES[s][0]), el('p', { textContent: STATES[s][1] }), ...all('Do these first', index.before[id], 'from'), ...all('Comes after this', index.after[id], 'to'));
      panel.scrollTop = 0; panel.focus({ preventScroll: true });
      return;
    }
    const soft = reminders(index, progress, id), before = index.before[id], after = index.after[id];
    const hard = before.filter(l => l.strength === 'hard'), helpful = before.filter(l => l.strength === 'soft');
    const missing = needs(index, id).filter(i => !isMastered(progress, i) && !known.has(i)).length, asked = questionsFor(id);
    const about = { locked: `还差 ${missing} 个必须先会的。`, learning: soft.length ? '' : STATES.learning[1] }[s] ?? STATES[s][1];
    const where = t.year !== null ? `澳洲课纲 ${YEARS[t.year]}` : t.codes.length ? '澳洲课纲到更后面的年级才写到，这里是为了接着往上学' : '澳洲课纲没有直接对应';
    const list = (title, links, other, why) => links.length ? [el('h3', { textContent: title }), el('ul', {}, ...links.map(l => item(l, l[other], why(l))))] : [];
    const late = l => topic(l.from).level > t.level ? '（课纲里排得比这个晚）' : '';
    panel.className = t.subject; panel.hidden = false;
    panel.replaceChildren(
      english('h2', t.name),
      el('p', { className: 'where', textContent: `${name} · ${DOMAINS[t.domain]} · ${where}` }),
      el('p', { className: 'state' }, icon(s, colour), STATES[s][0]),
      el('p', { textContent: about + (soft.length && ['next', 'learning'].includes(s) ? `有 ${soft.length} 个最好先会的还没掌握，不影响开始。` : '') }),
      el('p', { className: 'zh', textContent: t.zh }),
      el('h3', { textContent: '怎样算会了' }), el('p', { textContent: t.done }),
      el('h3', { textContent: '网页上哪些题练它' }), el('p', { textContent: asked.length ? `${asked.join('、')}。` : '还没有这类题。' }),
      ...list('之前学了什么：必须先会', hard, 'from', l => l.zh + late(l)),
      ...list('之前学了什么：最好先会', helpful, 'from', l => l.zh + late(l)),
      ...(before.length ? [] : [el('h3', { textContent: '之前学了什么' }), el('p', { textContent: '不用先学别的，可以直接开始。' })]),
      ...list('学会后能开', after.filter(l => l.strength === 'hard'), 'to', l => l.zh),
      ...list('也会帮到', after.filter(l => l.strength === 'soft'), 'to', l => l.zh),
      ...(after.length ? [] : [el('h3', { textContent: '学会后能开' }), el('p', { textContent: `${t.subject === 'maths' ? '数学到 Year 4' : '英文到 Year 3'} 为止，后面没有接着它的。` })]),
      el('p', { className: 'more', textContent: t.codes.length ? `课纲编号 ${t.codes.join('、')}。` : '' }),
    );
    panel.scrollTop = 0; panel.focus({ preventScroll: true });
  }

  // ---------- Where the child is now ----------
  function showHome() {
    const own = index.topics.filter(t => !subject || t.subject === subject), count = s => own.filter(t => state[t.id] === s).length;
    const learning = own.filter(t => state[t.id] === 'learning');
    const some = [...learning].sort((a, b) => progress[b.id].stage - progress[a.id].stage).slice(0, W < 800 ? 0 : W < 1200 ? 1 : 2);
    if (child) {
      const stars = count('mastered'), left = learning.length;
      const growing = left === 0 ? '' : left === 1 ? ' 1 more thing is still growing.' : ` ${left} more things are still growing.`;
      $('now').textContent = tested ? `You have ${stars ? 'got ' + stars : 'no'} ${stars === 1 ? 'star' : 'stars'}${stars ? '' : ' yet'}.${growing}` : 'Every star is something to learn. Do some questions and they light up.';
    }
    else if (!tested) $('now').textContent = '还没有记录。先让孩子做几题，这里才有进度。';
    else $('now').replaceChildren(`已掌握 ${count('mastered')} 个，`, ...(learning.length ? ['正在学 ', ...some.flatMap((t, n) => [n ? '、' : '', english('span', t.name)]), some.length === learning.length ? '。' : `${some.length ? ' 等 ' : ''}${learning.length} 个。`] : ['现在没有正在学的。']));
    const list = tested ? suggest(index, progress, 3, subject || null) : [];
    picks = list.map(x => x.id);
    $('cards').replaceChildren(...list.map(x => {
      const t = topic(x.id), why = child ? '' : el('span', {}, ...x.why.map(w => w.id ? el('i', { lang: 'en', textContent: topic(w.id).name }) : w.text));
      const card = el('button', { type: 'button', className: `card ${t.subject}` }, icon('next', SUBJECTS[t.subject].colour), english('b', child ? childName(t) : t.name), why, el('span', { textContent: x.leadsTo ? say(`后面有 ${x.leadsTo} 个要用到它`, `This helps you learn ${x.leadsTo} new ${x.leadsTo === 1 ? 'thing' : 'things'}`) : '' }));
      card.dataset.id = x.id; card.onclick = () => open(x.id);
      return card;
    }));
    if (!list.length) $('cards').append(el('p', { className: 'none', textContent: tested ? say('现在没有新的可以开。先把正在学的学会。', 'Nothing new right now. Keep going with the ones you are learning.') : say('回到孩子的首页，点 Today 或任何一个门。做过题再打开星图，就能看到会了什么、下一步学什么。', 'Go back and tap Today, or a picture like Picture maths.') }));
    $('legend').replaceChildren(...legendStates(child, Object.keys(STATES)).map(s => el('li', {}, icon(s, subject ? SUBJECTS[subject].colour : [225, 232, 245]), child && s === 'next' ? STATES[s][0] : `${STATES[s][0]} ${count(s)}`)));
    document.querySelectorAll('.filter button').forEach(b => b.ariaPressed = b.dataset.subject === subject);
  }

  document.querySelectorAll('.filter button').forEach(b => b.onclick = () => { subject = b.dataset.subject; seen.clear(); showHome(); setArea(); fly({ ...home(), yaw: cam.yaw }); });
  $('home').onclick = close;
  $('fold').onclick = () => { const quiet = document.body.classList.toggle('quiet'); $('fold').textContent = quiet ? say('下一步学什么', 'Show the list') : say('只看星空', 'Hide the list'); $('fold').ariaExpanded = !quiet; setArea(); };
  document.querySelector('[data-credits]').onclick = () => $('credits').showModal();
  addEventListener('keydown', e => { if (e.key === 'Escape' && !$('credits').open) close(); });
  addEventListener('resize', () => { measure(); showHome(); setArea(); if (chosen) { road = { ...road, ...layRoad(chosen), from: {}, jump: true, t0: -1e6, wait: 0 }; } else cam = { ...home(), yaw: cam.yaw }; });
  still.addEventListener('change', () => { turning = false; wake = true; });

  window.mapOpen = open; // for tools/map-check.js
  W = innerWidth; H = innerHeight;
  showHome(); measure(); cam = home();
  document.fonts?.ready.then(setArea);
  requestAnimationFrame(frame);
  if (child) showMine(saved, state, index); // map-mine.js
}

// The words that are in map.html
if (child) {
  document.documentElement.lang = 'en-AU'; document.title = 'My map';
  const leave = document.querySelector('.leave'); leave.textContent = '← Home'; leave.href = 'index.html';
  document.querySelectorAll('.filter button').forEach((b, i) => { b.textContent = ['All', 'Maths', 'English'][i]; });
  $('next-title').textContent = 'Tap one to read it'; $('fold').textContent = 'Hide the list'; $('home').textContent = '← Back to the stars';
  document.querySelector('.lines .solid').textContent = 'must come first'; document.querySelector('.lines .dashed').textContent = 'helps';
  document.querySelector('.source').firstChild.textContent = ''; /* the names and licences are behind the button, under the whole map */ document.querySelector('[data-credits]').textContent = 'For grown-ups: about the map';
  $('sky').setAttribute('aria-label', 'My map: the first things at the bottom, the later ones at the top');
}
const shut = text => { document.body.className = 'shut'; $('now').textContent = text; };
try {
  const raw = localStorage.getItem('ai-tutor');
  let saved;
  try { saved = raw ? importBackup(raw, []) : newState(); } catch { shut(say('记录读不出来。请回家长页看看。', 'Please get a grown-up. The saved work cannot be read.')); }
  if (saved) start(saved);
} catch (error) { console.error(error); shut(say('星图没有打开。请刷新再试一次。', 'The map did not open. Please get a grown-up.')); }
