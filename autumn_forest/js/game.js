// Game rules and state. Positions: x in world units; y is "lane-relative" —
// 0 is the ground line the hero stands on, negative is up in the air.
import { WORLD_W as W, HERO, LEVELS, LEAF_TYPES, STAR_ORDER, IDLE_HINT_AFTER } from './config.js';
import { HEM_Y, STAR_POINTS } from './sprites.js';
import { slotPos, skyX } from './render.js';

const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const u = clamp(((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy), 0, 1);
  return Math.hypot(px - x1 - dx * u, py - y1 - dy * u);
}

export function createGame({ audio, ui, input }) {
  let L = null; // layout, set from main.js on every resize

  const st = {
    mode: 'loading',          // loading | title | play | win | finale
    paused: false,
    time: 0,
    level: 0,
    lit: 0,                   // how many stars are already lit
    starPopAt: [],            // time each star was lit (for its pop animation)
    progress: 0,              // 0..1 of the current level
    hero: { x: W / 2, vx: 0, phase: 0, kick: 0, hop: 0, squash: 0, shiver: 0, invuln: 0, happy: 0, blink: 0, blinkIn: 2 },
    leaves: [], drops: [], mushrooms: [], particles: [], flyers: [],
    comet: null,
    goal: { leaves: 0, mush: 0 },
    got: { leaves: 0, mush: 0 },
    leafTypes: [], mushTypes: [], slotPop: {},
    timers: { leaf: 0, rain: 0, mush: 0, decor: 0 },
    tutorial: null,           // { step, wait, leaf } while the first level teaches the controls
    tutorialDone: false,
    idle: 0,                  // seconds since the last input
    hint: null,               // { kind, x, ref, dir, pick } — what the hints point at right now
    warn: 0, warnCount: 0,    // rain warning bubble
    lastLeafX: W / 2,
    bonus: 0,
    winT: 0, winShown: false, finaleT: 0,
    hudIn: 0,
  };
  const hero = st.hero;

  // ------------------------------------------------------------ helpers

  /** Is the point (world x, lane y) touching the hero's head or arms? r — object radius in drawing units. */
  function touchesHero(x, y, r) {
    const lx = (x - hero.x) / HERO.scale + HERO.anchorX;
    const ly = y / HERO.scale + HEM_Y;
    if (Math.hypot(lx - HERO.head.x, ly - HERO.head.y) < HERO.head.r + r) return true;
    return HERO.arms.some(([x1, y1, x2, y2]) => distToSegment(lx, ly, x1, y1, x2, y2) < HERO.armR + r);
  }

  function sparks(x, y, n, opts = {}) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2);
      const v = rand(120, 380) * (opts.power ?? 1);
      st.particles.push({
        kind: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, g: 500,
        size: rand(9, 17), rot: rand(0, 3), vr: rand(-4, 4), life: 0, max: rand(0.45, 0.9), blue: opts.blue,
      });
    }
  }

  function splash(x, y, n = 6) {
    for (let i = 0; i < n; i++) {
      st.particles.push({
        kind: 'splash', x, y, vx: rand(-190, 190), vy: rand(-380, -160), g: 1100,
        size: rand(5, 9), life: 0, max: rand(0.35, 0.6),
      });
    }
  }

  function spawnLeaf({ x, fall, tut = false, decor = false, amp }) {
    const leaf = {
      type: Math.floor(Math.random() * LEAF_TYPES.length),
      x0: x, x, y: -(L.hem + 130), vy: (L.hem - 180) / fall,
      amp: amp ?? rand(26, 60), w: rand(1.3, 2.1), ph: rand(0, 6.28),
      rot: 0, rot0: rand(-0.4, 0.4), t: 0, land: rand(-40, 55),
      state: 'fall', tut, decor,
    };
    st.leaves.push(leaf);
    return leaf;
  }

  function spawnMushroom() {
    let x = rand(215, W - 215);
    for (let i = 0; i < 24 && Math.abs(x - hero.x) < 270; i++) x = rand(215, W - 215);
    const r = Math.random();
    st.mushrooms.push({ type: r < 0.5 ? 0 : r < 0.75 ? 1 : 2, x, y: rand(-14, 20), g: 0, state: 'grow' });
    st.particles.push({ kind: 'puff', x, y: L.hem - 30, vx: 0, vy: -30, g: 0, size: 46, life: 0, max: 0.5 });
    audio.sprout();
  }

  // ------------------------------------------------------------ flow

  function toTitle() {
    st.mode = 'title';
    ui.setMode('title');
    ui.setPrimary('play');
  }

  function startLevel(i) {
    const lv = LEVELS[i];
    st.level = i;
    st.goal = { leaves: lv.leaves, mush: lv.mush };
    st.got = { leaves: 0, mush: 0 };
    st.leafTypes = []; st.mushTypes = []; st.slotPop = {};
    st.leaves = st.leaves.filter((l) => l.state === 'ground');
    st.drops = []; st.mushrooms = []; st.flyers = []; st.comet = null;
    st.timers = { leaf: 0.9, rain: lv.rainEvery ? lv.rainEvery + 1.5 : Infinity, mush: 3.2, decor: 0 };
    st.progress = 0; st.bonus = 0; st.winT = 0; st.winShown = false; st.idle = 0; st.hudIn = 0; st.warn = 0;
    hero.happy = 0;
    st.tutorial = i === 0 && !st.tutorialDone ? { step: 0, wait: 0.9, leaf: null } : null;
    st.mode = 'play';
    ui.setMode('play');
    ui.setPrimary(null);
  }

  function win() {
    st.mode = 'win';
    st.winT = 0; st.winShown = false;
    st.drops = [];
    for (const l of st.leaves) l.decor = true;
    hero.happy = 2.8;
    sparks(hero.x, L.hem - 420, 14);
    audio.win();
    input.releaseAll();
    ui.setMode('win');
  }

  /** The big button: start, continue to the next level, resume after pause, or play again. */
  function primary() {
    if (!ui.primaryOn) return false;
    audio.unlock();
    audio.tap();
    if (st.paused) { setPaused(false); return true; }
    if (st.mode === 'title') { audio.startMusic(); startLevel(0); }
    else if (st.mode === 'win') startLevel(st.level + 1);
    else if (st.mode === 'finale') { st.lit = 0; st.starPopAt = []; startLevel(0); }
    return true;
  }

  function setPaused(on) {
    if (on === st.paused || (on && st.mode !== 'play')) return;
    st.paused = on;
    input.releaseAll();
    audio.hold(on);
    ui.setMode(on ? 'paused' : st.mode);
    ui.setPrimary(on ? 'play' : null);
  }

  // ------------------------------------------------------------ per-frame updates

  function updateHero(dt) {
    const dir = st.mode === 'play' ? (input.right ? 1 : 0) - (input.left ? 1 : 0) : 0;
    hero.vx += (dir * HERO.speed - hero.vx) * Math.min(1, dt * 14);
    hero.x = clamp(hero.x + hero.vx * dt, HERO.minX, HERO.maxX);
    if ((hero.x <= HERO.minX && hero.vx < 0) || (hero.x >= HERO.maxX && hero.vx > 0)) hero.vx = 0;
    hero.phase += (Math.abs(hero.vx) / HERO.speed) * dt * 10;
    hero.kick = Math.max(0, hero.kick - dt * 1.5);
    hero.hop = Math.max(0, hero.hop - dt / 0.32);
    hero.squash = Math.max(0, hero.squash - dt / 0.3);
    hero.shiver = Math.max(0, hero.shiver - dt);
    hero.invuln = Math.max(0, hero.invuln - dt);
    hero.happy = Math.max(0, hero.happy - dt);
    hero.blink = Math.max(0, hero.blink - dt);
    hero.blinkIn -= dt;
    if (hero.blinkIn <= 0) { hero.blink = 0.14; hero.blinkIn = rand(2.2, 5); }
  }

  function catchLeaf(leaf) {
    leaf.dead = true;
    hero.kick = 0.32; hero.hop = 1;
    sparks(leaf.x, L.hem + leaf.y, 7);
    if (st.got.leaves < st.goal.leaves) {
      const i = st.got.leaves++;
      st.leafTypes[i] = leaf.type;
      st.flyers.push({ kind: 'leaf', type: leaf.type, i, x: leaf.x, y: L.hem + leaf.y, rot: leaf.rot, t: 0 });
      audio.catchLeaf(i);
    } else {
      audio.catchLeaf(st.goal.leaves + (st.bonus++ % 3)); // extra leaves still feel good to catch
    }
    if (leaf.tut && st.tutorial) { st.tutorial.step++; st.tutorial.leaf = null; st.tutorial.wait = 0.7; }
  }

  function updateLeaves(dt) {
    for (const l of st.leaves) {
      if (l.state === 'fall') {
        l.t += dt;
        l.y += l.vy * dt;
        l.x = clamp(l.x0 + Math.sin(l.t * l.w + l.ph) * l.amp, 50, W - 50);
        l.rot = l.rot0 + Math.sin(l.t * l.w + l.ph + 1.3) * 0.55;
        if (st.mode === 'play' && !l.decor && touchesHero(l.x, l.y, 70)) catchLeaf(l);
        else if (l.y >= l.land) {
          l.state = 'ground'; l.g = 0;
          if (l.tut && st.tutorial) { st.tutorial.leaf = null; st.tutorial.wait = 0.5; } // missed: try again
        }
      } else {
        l.g += dt;
        l.rot += (Math.sign(l.rot || 1) * 1.35 - l.rot) * Math.min(1, dt * 9); // lie down flat
        if (l.g > 3.2) l.dead = true;
      }
    }
    st.leaves = st.leaves.filter((l) => !l.dead);
  }

  function rainHit(drop) {
    splash(drop.x, L.hem + drop.y, 9);
    if (hero.invuln > 0) return;
    hero.shiver = 0.6; hero.invuln = 1.4;
    st.warn = 1.4;
    audio.splash();
    if (st.got.leaves > 0) {            // the rain washes one collected leaf away
      const i = --st.got.leaves;
      const p = slotPos('leaf', i, st.goal);
      st.flyers = st.flyers.filter((f) => !(f.kind === 'leaf' && f.i === i));
      st.particles.push({
        kind: 'lost', type: st.leafTypes[i], x: p.x, y: p.y, vx: rand(-70, 70), vy: -220, g: 900,
        rot: 0.38, vr: rand(-5, 5), life: 0, max: 1.1,
      });
    }
  }

  function updateDrops(dt) {
    for (const d of st.drops) {
      d.y += d.vy * dt;
      if (!d.warned && st.warnCount < 4 && Math.abs(d.x - hero.x) < 200 && d.y > -L.hem * 0.8) {
        d.warned = true; st.warnCount++; st.warn = 1.6;     // first few drops come with a warning bubble
      }
      if (touchesHero(d.x, d.y, 24)) { d.dead = true; rainHit(d); }
      else if (d.y >= 8) { d.dead = true; splash(d.x, L.hem + 8, 5); audio.drip(); }
    }
    st.drops = st.drops.filter((d) => !d.dead);
  }

  function tryPick() {
    const m = st.mushrooms.find((it) => it.state === 'ready' && Math.abs(it.x - hero.x) < HERO.pickRange);
    if (!m) { ui.nope(); audio.nope(); st.idle = 99; return; } // nothing in reach: show where to go
    st.mushrooms = st.mushrooms.filter((it) => it !== m);
    hero.squash = 1;
    const i = st.got.mush++;
    st.mushTypes[i] = m.type;
    st.flyers.push({ kind: 'mush', type: m.type, i, x: m.x, y: L.hem + m.y - 70, rot: 0, t: 0 });
    sparks(m.x, L.hem + m.y - 80, 8);
    audio.pick();
    st.timers.mush = rand(2.2, 3.8);
    if (st.tutorial) { st.tutorial = null; st.tutorialDone = true; st.timers.leaf = 0.6; }
  }

  /** First level, first time: one leaf to the right, one to the left, one mushroom. */
  function updateTutorial(dt) {
    const tu = st.tutorial;
    tu.wait -= dt;
    if (tu.wait > 0) return;
    if (tu.step < 2) {
      if (tu.leaf) return;
      const side = tu.step === 0 ? 1 : -1;
      let x = hero.x + side * 330;
      if (x < 140 || x > W - 140) x = hero.x - side * 330;
      tu.leaf = spawnLeaf({ x: clamp(x, 140, W - 140), fall: 7.5, tut: true, amp: 14 });
    } else if (!st.mushrooms.length) {
      spawnMushroom();
    }
  }

  function updatePlay(dt) {
    const lv = LEVELS[st.level];
    const T = st.timers;
    st.hudIn = Math.min(1, st.hudIn + dt * 3);
    const leavesDone = st.got.leaves >= st.goal.leaves;
    const mushDone = st.got.mush >= st.goal.mush;

    if (st.tutorial) updateTutorial(dt);
    else {
      T.leaf -= dt;
      if (T.leaf <= 0) {
        const reach = HERO.speed * lv.leafEvery * 0.7 + 160;   // keep every leaf catchable
        const x = clamp(st.lastLeafX + rand(-reach, reach), 110, W - 110);
        st.lastLeafX = x;
        spawnLeaf({ x, fall: lv.fall });
        T.leaf = lv.leafEvery * rand(0.8, 1.2) * (leavesDone ? 2 : 1);
      }
      T.rain -= dt;
      if (T.rain <= 0) {
        const x = Math.random() < 0.55 ? clamp(hero.x + rand(-140, 140), 70, W - 70) : rand(70, W - 70);
        st.drops.push({ x, y: -(L.hem + 90), vy: (L.hem - 180) / lv.rainFall });
        T.rain = lv.rainEvery * rand(0.7, 1.3);
      }
      if (!mushDone && !st.mushrooms.length) {
        T.mush -= dt;
        if (T.mush <= 0) spawnMushroom();
      }
    }

    updateDrops(dt);
    for (const m of st.mushrooms) {
      m.g = Math.min(1, m.g + dt / 0.6);
      if (m.g >= 1) m.state = 'ready';
    }
    if (input.consumePick()) tryPick();

    st.progress = (st.got.leaves + st.got.mush) / (st.goal.leaves + st.goal.mush);
    if (leavesDone && mushDone && !st.flyers.length) win();
  }

  function updateWin(dt) {
    st.winT += dt;
    if (!st.comet && st.winT > 0.35 && st.lit === st.level) {   // a spark flies up to the next star
      const [sx, sy] = STAR_POINTS[STAR_ORDER[st.level]];
      st.comet = { t: 0, x0: hero.x - 20, y0: L.hem - 640, x1: skyX(sx, hero.x), y1: L.top + sy };
    }
    if (st.comet) {
      st.comet.t += dt / 0.9;
      if (st.comet.t >= 1) {
        st.lit = st.level + 1;
        st.starPopAt[st.level] = st.time;
        sparks(st.comet.x1, st.comet.y1, 16, { power: 1.2 });
        audio.star();
        st.comet = null;
      }
    }
    if (st.winT > 2.3 && !st.winShown) {
      st.winShown = true;
      if (st.level < LEVELS.length - 1) ui.setPrimary('play');
      else { st.mode = 'finale'; st.finaleT = 0; ui.setMode('finale'); audio.win(); }
    }
  }

  function updateFinale(dt) {
    const before = st.finaleT;
    st.finaleT += dt;
    hero.happy = 1;
    st.timers.decor -= dt;
    if (st.timers.decor <= 0) {
      spawnLeaf({ x: rand(60, W - 60), fall: rand(2.6, 4.5), decor: true });
      st.timers.decor = st.finaleT < 6 ? 0.16 : 0.6;
    }
    if (Math.floor(st.finaleT / 0.45) !== Math.floor(before / 0.45)) {   // stars take turns flashing
      const rank = Math.floor(Math.random() * LEVELS.length);
      const [sx, sy] = STAR_POINTS[STAR_ORDER[rank]];
      st.starPopAt[rank] = st.time;
      sparks(skyX(sx, hero.x), L.top + sy, 6);
      if (st.finaleT < 5) audio.star();
    }
    if (st.finaleT > 2.6 && !ui.primaryOn) ui.setPrimary('replay');
  }

  function updateFx(dt) {
    for (const p of st.particles) {
      p.life += dt;
      p.vy += p.g * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.vr) p.rot += p.vr * dt;
    }
    st.particles = st.particles.filter((p) => p.life < p.max);
    for (const fl of st.flyers) {
      fl.t += dt / 0.55;
      if (fl.t >= 1) { st.slotPop[fl.kind + fl.i] = st.time; audio.slot(); }
    }
    st.flyers = st.flyers.filter((fl) => fl.t < 1);
    st.warn = Math.max(0, st.warn - dt);
  }

  /** Pick the leaf the child should go for: the lowest one that can still be reached. */
  function bestLeaf() {
    let best = null;
    for (const l of st.leaves) {
      if (l.state !== 'fall' || l.decor || l.y > -250) continue;
      const time = (-300 - l.y) / l.vy;
      const walk = Math.max(0, Math.abs(l.x0 - hero.x) - 150) / HERO.speed;
      if (walk > time - 0.15) continue;
      if (!best || l.y > best.y) best = l;
    }
    return best;
  }

  function updateHints(dt) {
    if (st.mode !== 'play' || st.paused) {
      st.hint = null;
      ui.setPickReady(false);
      ui.setHint(ui.primaryOn ? 'primary' : null);
      return;
    }
    const busy = input.left || input.right;
    st.idle = busy ? 0 : st.idle + dt;
    const inReach = st.mushrooms.some((m) => m.state === 'ready' && Math.abs(m.x - hero.x) < HERO.pickRange);
    ui.setPickReady(inReach);

    let hint = null;
    if (st.tutorial || st.idle > IDLE_HINT_AFTER) {
      const mush = st.mushrooms.find((m) => m.state === 'ready');
      const needLeaf = st.got.leaves < st.goal.leaves;
      const needMush = st.got.mush < st.goal.mush;
      let target = null;
      if (st.tutorial) {
        if (st.tutorial.leaf) target = { kind: 'leaf', x: st.tutorial.leaf.x0, ref: st.tutorial.leaf };
        else if (mush) target = { kind: 'mush', x: mush.x, ref: mush };
      } else {
        const leaf = needLeaf ? bestLeaf() : null;
        if (leaf) target = { kind: 'leaf', x: leaf.x0, ref: leaf };
        else if (mush && needMush) target = { kind: 'mush', x: mush.x, ref: mush };
      }
      if (target) {
        const dx = target.x - hero.x;
        const tolerance = target.kind === 'leaf' ? 55 : HERO.pickRange * 0.7;
        const dir = Math.abs(dx) > tolerance ? Math.sign(dx) : 0;
        hint = { ...target, dir, pick: target.kind === 'mush' && dir === 0 };
      }
    }
    st.hint = hint;
    const button = !hint ? null : hint.pick ? 'pick' : hint.dir < 0 ? 'left' : hint.dir > 0 ? 'right' : null;
    ui.setHint(button, busy);
  }

  function update(dt) {
    if (st.mode === 'loading' || !L) return;
    if (st.paused) { updateHints(0); return; }
    st.time += dt;
    updateHero(dt);
    updateLeaves(dt);
    updateFx(dt);
    if (st.mode === 'title') {
      st.timers.decor -= dt;
      if (st.timers.decor <= 0) { spawnLeaf({ x: rand(80, W - 80), fall: rand(5, 7), decor: true }); st.timers.decor = rand(0.9, 1.6); }
    } else if (st.mode === 'play') updatePlay(dt);
    else if (st.mode === 'win') updateWin(dt);
    else if (st.mode === 'finale') updateFinale(dt);
    updateHints(dt);
  }

  return {
    state: st,
    update,
    toTitle,
    primary,
    setPaused,
    togglePause() { setPaused(!st.paused); },
    setLayout(layout) { L = layout; },
  };
}
