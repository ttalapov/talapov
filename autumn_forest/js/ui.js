// DOM layer: icon-only buttons with a hand-drawn look, and the tutorial hand.
// Buttons are real <button> elements (focusable, labelled for screen readers);
// their SVG faces are generated here so every button gets its own slightly wobbly outline.

const TAU = Math.PI * 2;
const f = (n) => n.toFixed(1);

/** Small seeded random generator, so the wobble is the same on every load. */
function seeded(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Closed smooth curve through points (Catmull-Rom → cubic Bézier). */
function smoothClosed(p) {
  const n = p.length;
  let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = p[(i - 1 + n) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n];
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} `
       + `${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return `${d}Z`;
}

/** A circle drawn by an unsteady hand. */
function blob(cx, cy, r, rand, n = 11, wobble = 0.04) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + rand() * 0.14;
    const rr = r * (1 + (rand() - 0.5) * 2 * wobble);
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  return smoothClosed(pts);
}

/** Polygon with slightly shaky corners. */
function poly(points, rand, jitter = 1.4) {
  return `M${points.map(([x, y]) => `${f(x + (rand() - 0.5) * 2 * jitter)} ${f(y + (rand() - 0.5) * 2 * jitter)}`).join('L')}Z`;
}

const SPEAKER = [[26, 47], [42, 47], [58, 32], [58, 82], [42, 67], [26, 67]];

// Icons live in a 120×120 box; the button face is centred at (58, 57).
const ICONS = {
  left: (r) => `<path d="${poly([[22, 57], [55, 26], [55, 44], [93, 44], [93, 70], [55, 70], [55, 88]], r)}"/>`,
  right: (r) => `<path d="${poly([[94, 57], [61, 26], [61, 44], [23, 44], [23, 70], [61, 70], [61, 88]], r)}"/>`,
  play: (r) => `<path d="${poly([[43, 29], [43, 85], [90, 57]], r)}"/>`,
  pause: (r) => `<path d="${poly([[37, 31], [52, 31], [52, 83], [37, 83]], r)}"/><path d="${poly([[64, 31], [79, 31], [79, 83], [64, 83]], r)}"/>`,
  replay: () => '<path class="line" d="M78.7 39.6A27 27 0 1 0 83.4 66.2"/><path d="M87 49.6L84.7 28.1L66.3 43.5Z"/>',
  soundOn: (r) => `<path d="${poly(SPEAKER, r)}"/><path class="line" d="M70 45Q79 57 70 69"/><path class="line" d="M80 35Q96 57 80 79"/>`,
  soundOff: (r) => `<path d="${poly(SPEAKER, r)}"/><path class="line" d="M71 46L93 68M93 46L71 68"/>`,
  pick: () => '', // the mushroom picture itself is the icon
};

function buildButton(el, index) {
  const rand = seeded(17 + index * 101);
  const face = blob(58, 57, 50, rand);
  const shadow = blob(63, 64, 50, rand);
  let hatch = '';
  for (let i = 0; i < 6; i++) hatch += `M${64 + i * 10} 114L114 ${64 + i * 10}`;
  const clip = `clip-${el.id}`;
  el.innerHTML = `
    <svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <defs><clipPath id="${clip}"><path d="${face}"/></clipPath></defs>
      <path class="btn__shadow" d="${shadow}"/>
      <path class="btn__face" d="${face}"/>
      <path class="btn__hatch" clip-path="url(#${clip})" d="${hatch}"/>
      <path class="btn__edge" d="${face}"/>
      <g class="btn__icon"></g>
    </svg>${el.dataset.icon === 'pick' ? '<img class="btn__img" src="assets/mush1.webp" alt="" draggable="false">' : ''}`;
  setIcon(el, el.dataset.icon);
}

function setIcon(el, name) {
  el.dataset.icon = name;
  el.querySelector('.btn__icon').innerHTML = ICONS[name](seeded(name.length * 37 + 5));
}

// Which buttons are visible in which game mode (the primary button is toggled separately).
const VISIBLE = {
  loading: [],
  title: ['sound'],
  play: ['sound', 'pause', 'left', 'right', 'pick'],
  win: ['sound'],
  finale: ['sound'],
  paused: ['sound'],
};

export function createUI(stage) {
  const $ = (id) => stage.querySelector(`#${id}`);
  const el = {
    left: $('btn-left'), right: $('btn-right'), pick: $('btn-pick'),
    sound: $('btn-sound'), pause: $('btn-pause'), primary: $('btn-primary'),
  };
  const hand = $('hand');
  Object.values(el).forEach(buildButton);

  let hintName = null;
  let hintHidden = false;

  function show(button, on) {
    button.classList.toggle('is-on', on);
    button.disabled = !on;
    if (!on) button.classList.remove('is-down', 'is-hinted');
  }

  function placeHand() {
    const target = hintName && el[hintName];
    const on = Boolean(target) && !hintHidden && target.classList.contains('is-on');
    hand.classList.toggle('is-on', on);
    if (!on) return;
    const s = stage.getBoundingClientRect();
    const b = target.getBoundingClientRect();
    const w = hand.offsetWidth;
    // the fingertip sits at 38% / 4% of the hand box; aim it just below the button centre
    const x = b.left - s.left + b.width * 0.54 - w * 0.38;
    const y = b.top - s.top + b.height * 0.55 - w * 1.12 * 0.04;
    hand.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
  }

  return {
    el,
    setMode(mode) {
      stage.dataset.mode = mode;
      for (const name of ['sound', 'pause', 'left', 'right', 'pick']) show(el[name], VISIBLE[mode].includes(name));
    },
    /** Show the big button with the given icon ('play' | 'replay'), or hide it with null. */
    setPrimary(icon) {
      if (icon) setIcon(el.primary, icon);
      el.primary.setAttribute('aria-label', icon === 'replay' ? 'Играть снова' : 'Играть');
      show(el.primary, Boolean(icon));
    },
    get primaryOn() { return el.primary.classList.contains('is-on'); },
    /** Point the tutorial hand at a button ('left' | 'right' | 'pick' | 'primary') or hide it (null). */
    setHint(name, hidden = false) {
      if (name === hintName && hidden === hintHidden) return;
      if (hintName && el[hintName]) el[hintName].classList.remove('is-hinted');
      hintName = name; hintHidden = hidden;
      if (name && el[name]) el[name].classList.add('is-hinted');
      placeHand();
    },
    setPickReady(on) { el.pick.classList.toggle('is-ready', on); },
    nope() {
      el.pick.classList.remove('is-nope');
      void el.pick.offsetWidth; // restart the animation
      el.pick.classList.add('is-nope');
    },
    setMuted(muted) {
      setIcon(el.sound, muted ? 'soundOff' : 'soundOn');
      el.sound.setAttribute('aria-pressed', String(!muted));
    },
    loaded() { $('loader').classList.add('is-done'); },
    relayout: placeHand,
  };
}
