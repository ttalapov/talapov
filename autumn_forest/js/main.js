// Entry point: loads the sprites, wires buttons to the game and runs the frame loop.
import { WORLD_W, computeLayout } from './config.js';
import { loadAssets } from './assets.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { createUI } from './ui.js';
import { createGame } from './game.js';
import { render } from './render.js';

const app = document.getElementById('app');
const stage = document.getElementById('stage');
const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d', { alpha: false });

const audio = createAudio();
const ui = createUI(stage);
const input = createInput({
  primary: () => game.primary(),
  pause: () => game.togglePause(),
  mute: () => toggleSound(),
});
const game = createGame({ audio, ui, input });

let layout = null;

function resize() {
  const box = app.getBoundingClientRect();
  if (!box.width || !box.height) return;
  layout = computeLayout(box.width, box.height);
  stage.style.width = `${layout.cssW}px`;
  stage.style.height = `${layout.cssH}px`;
  stage.style.setProperty('--u', `${layout.scale}px`);
  // taller screens leave more ground under the hero: make the buttons bigger and lift them
  const room = Math.min(1, (layout.vh - layout.top - 1500) / 300);
  stage.style.setProperty('--btn', (170 + 24 * room).toFixed(0));
  stage.style.setProperty('--line', (125 + 35 * room).toFixed(0));
  stage.style.setProperty('--hand', (104 + 26 * room).toFixed(0));
  const dpr = Math.min(window.devicePixelRatio || 1, 2); // 2× is plenty and keeps phones fast
  canvas.width = Math.round(layout.cssW * dpr);
  canvas.height = Math.round(layout.cssH * dpr);
  layout.k = canvas.width / WORLD_W;
  game.setLayout(layout);
  ui.relayout();
}

function toggleSound() {
  audio.unlock();
  audio.setMuted(!audio.muted);
  ui.setMuted(audio.muted);
  audio.tap();
}

// ---- buttons
input.bindHold(ui.el.left, 'left');
input.bindHold(ui.el.right, 'right');
input.bindPress(ui.el.pick, () => input.queuePick());
// These three act on "click": browsers only allow sound to start from a click / tap.
ui.el.primary.addEventListener('click', (e) => { game.primary(); e.currentTarget.blur(); });
ui.el.sound.addEventListener('click', (e) => { toggleSound(); e.currentTarget.blur(); });
ui.el.pause.addEventListener('click', (e) => { audio.tap(); game.togglePause(); e.currentTarget.blur(); });
stage.addEventListener('contextmenu', (e) => e.preventDefault());

// ---- pause when the game is not visible
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    game.setPaused(true);
    audio.hold(true);
  } else if (!game.state.paused) {
    audio.hold(false);
  }
});
const sideways = window.matchMedia('(orientation: landscape) and (max-height: 440px) and (pointer: coarse)');
sideways.addEventListener('change', (e) => { if (e.matches) game.setPaused(true); });

// ---- frame loop
const debug = location.hash === '#debug';
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const steps = debug ? (window.__speed || 1) : 1;
  for (let i = 0; i < steps; i++) game.update(dt);
  if (layout) render(ctx, game.state, layout, now / 1000);
  requestAnimationFrame(frame);
}

// ---- boot
ui.setMuted(audio.muted);
ui.setMode('loading');
new ResizeObserver(resize).observe(app);
resize();
if (debug) window.__game = { game, input, ui, audio, get layout() { return layout; } };

// ---- offline: cache the game after the first visit (silently skipped where service workers are not allowed)
if ('serviceWorker' in navigator && !debug) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); });
}

loadAssets()
  .then(() => {
    ui.loaded();
    game.toTitle();
    requestAnimationFrame(frame);
  })
  .catch((err) => {
    console.error(err);
    ui.loaded();
    // no text on screen: offer the "try again" button, which reloads the page
    ui.setPrimary('replay');
    ui.el.primary.addEventListener('click', () => location.reload(), { once: true });
  });
