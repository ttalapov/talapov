// Canvas renderer. Pure drawing: reads the game state, never changes it.
import { WORLD_W as W, PIC_H, COLORS, HERO, LEAF_TYPES, MUSH_TYPES, STAR_ORDER } from './config.js';
import { SPRITES, STAR_POINTS, HEM_Y } from './sprites.js';
import { images } from './assets.js';

const TAU = Math.PI * 2;
const SKY_PAD = 18; // the sky is drawn a little wider than the world so it can slide (parallax)
const HUD = { x: 16, y: 14, h: 92, pad: 18, leafPitch: 46, mushPitch: 50, gap: 22 };

// [x, y, size] of the small stars drawn in the extra sky strip on tall screens (x, y as fractions)
const FAR_STARS = [
  [0.07, 0.62, 7], [0.16, 0.9, 5], [0.27, 0.55, 8], [0.36, 0.84, 5], [0.45, 0.3, 6], [0.52, 0.72, 8],
  [0.6, 0.12, 5], [0.66, 0.5, 6], [0.74, 0.86, 8], [0.83, 0.6, 5], [0.9, 0.92, 7], [0.96, 0.66, 6],
];

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const easeOut = (u) => 1 - (1 - u) ** 3;
const easeOutBack = (u) => 1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2;

/** Where a point of the sky picture lands on screen for the given hero position. */
export const skyX = (x, heroX) => -SKY_PAD - (heroX - W / 2) * 0.035 + x * (W + SKY_PAD * 2) / W;

/** Centre of a collection slot in the top panel. */
export function slotPos(kind, i, goal) {
  const x0 = HUD.x + HUD.pad;
  const y = HUD.y + HUD.h / 2;
  if (kind === 'leaf') return { x: x0 + HUD.leafPitch * (i + 0.5), y };
  return { x: x0 + HUD.leafPitch * goal.leaves + HUD.gap + HUD.mushPitch * (i + 0.5), y };
}

/** Draw a sprite with its (ax, ay) point at x,y. k scales relative to its size in the drawing. */
function sprite(ctx, key, x, y, k = 1, rot = 0, alpha = 1, ax = 0.5, ay = 0.5) {
  const s = SPRITES[key];
  const w = (s.w / s.s) * k;
  const h = (s.h / s.s) * k;
  ctx.save();
  ctx.translate(x, y);
  if (rot) ctx.rotate(rot);
  ctx.globalAlpha *= alpha;
  ctx.drawImage(images[key], -w * ax, -h * ay, w, h);
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Hint strokes: blue marker with a dark edge so it reads on both paper and night sky. */
function hintStroke(ctx, width = 8) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = COLORS.ink; ctx.lineWidth = width + 6; ctx.stroke();
  ctx.strokeStyle = COLORS.blue; ctx.lineWidth = width; ctx.stroke();
}

// ---------------------------------------------------------------- sky

function drawSky(ctx, st, L, t) {
  const heroX = st.hero.x;
  ctx.fillStyle = COLORS.night;
  ctx.fillRect(0, 0, W, L.top + 4);
  ctx.drawImage(images.bg, skyX(0, heroX), L.top, W + SKY_PAD * 2, PIC_H);
  if (L.top > 0) {
    const g = ctx.createLinearGradient(0, L.top, 0, L.top + 46);
    g.addColorStop(0, COLORS.night);
    g.addColorStop(1, 'rgba(13,13,14,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, L.top - 1, W, 48);
  }
  ctx.fillStyle = COLORS.paper;
  ctx.fillRect(0, L.top + PIC_H - 2, W, L.vh - L.top - PIC_H + 4);

  // tall screens: the extra strip of night sky above the drawing gets a few small far stars
  if (L.top > 90) {
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let i = 0; i < FAR_STARS.length; i++) {
      const [fx, fy, size] = FAR_STARS[i];
      const x = fx * W;
      const y = 24 + fy * (L.top - 60);
      ctx.globalAlpha = 0.22 + 0.3 * (0.5 + 0.5 * Math.sin(t * (0.9 + i * 0.23) + i * 2.4));
      ctx.beginPath();
      for (let a = 0; a < 3; a++) {
        const c = Math.cos(a * Math.PI / 3 + i) * size;
        const sn = Math.sin(a * Math.PI / 3 + i) * size;
        ctx.moveTo(x - c, y - sn); ctx.lineTo(x + c, y + sn);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  for (let i = 0; i < STAR_POINTS.length; i++) {
    const rank = STAR_ORDER.indexOf(i);      // level that lights this star
    const x = skyX(STAR_POINTS[i][0], heroX);
    const y = L.top + STAR_POINTS[i][1];
    const tw = 0.5 + 0.5 * Math.sin(t * (1.3 + i * 0.37) + i * 1.9); // twinkle 0..1
    let alpha = 0.13 + 0.05 * tw;
    let scale = 1;
    let glow = 0;
    if (rank < st.lit) {
      const age = t - (st.starPopAt[rank] ?? -9);
      const pop = age < 0.7 ? Math.sin(Math.PI * age / 0.7) * (1 - age / 0.7) : 0;
      alpha = 0.8 + 0.2 * tw;
      scale = 0.96 + 0.08 * tw + pop * 1.1;
      glow = 0.26 + 0.2 * tw + pop * 0.5;
    } else if (rank === st.lit && st.mode === 'play') {
      alpha = 0.18 + 0.5 * st.progress + 0.06 * tw;   // the next star warms up as the child collects
      glow = 0.16 * st.progress;
    }
    if (glow > 0) {
      const r = 95 * scale;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(205,232,255,${glow})`);
      g.addColorStop(1, 'rgba(205,232,255,0)');
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    }
    const s = SPRITES[`star${i + 1}`];
    sprite(ctx, `star${i + 1}`, skyX(s.ox + s.w / 2, heroX), L.top + s.oy + s.h / 2, scale, 0, alpha);
  }
}

// ---------------------------------------------------------------- world objects

function drawLeaf(ctx, l, hem) {
  const type = LEAF_TYPES[l.type];
  let alpha = 1;
  if (l.state === 'ground') alpha = clamp01((3.2 - l.g) / 0.8);
  sprite(ctx, type.key, l.x, hem + l.y, type.k, l.rot, alpha);
}

function drawMushroom(ctx, m, hem, t) {
  const type = MUSH_TYPES[m.type];
  const grow = easeOutBack(clamp01(m.g));
  const x = m.x;
  const y = hem + m.y;
  ctx.fillStyle = 'rgba(20,20,20,.15)';
  ctx.beginPath(); ctx.ellipse(x + 4, y - 2, 34 * grow, 8 * grow, 0, 0, TAU); ctx.fill();
  sprite(ctx, type.key, x, y, type.k * grow, Math.sin(t * 3 + x) * 0.045, 1, 0.5, 0.97);
  // a few blades of grass hide where the stem was cut from the drawing
  ctx.strokeStyle = COLORS.ink; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath();
  for (const [dx, lean] of [[-22, -9], [-8, -3], [9, 4], [23, 10]]) {
    ctx.moveTo(x + dx, y + 3);
    ctx.lineTo(x + dx + lean * grow, y - 20 * grow);
  }
  ctx.stroke();
}

function drawBushes(ctx, hem, t) {
  sprite(ctx, 'bushL', -14, hem + 24, 0.62, Math.sin(t * 0.9) * 0.012, 1, 0, 1);
  sprite(ctx, 'bushR', W + 12, hem + 28, 0.62, Math.sin(t * 0.9 + 2) * 0.012, 1, 1, 1);
}

function heroPart(ctx, key, pivot, angle) {
  const s = SPRITES[key];
  ctx.save();
  if (pivot) {
    ctx.translate(pivot[0], pivot[1]);
    ctx.rotate(angle);
    ctx.translate(-pivot[0], -pivot[1]);
  }
  ctx.drawImage(images[key], s.ox, s.oy, s.w / s.s, s.h / s.s);
  ctx.restore();
}

function drawHero(ctx, st, L, t) {
  const h = st.hero;
  const hem = L.hem;
  const moving = Math.min(1, Math.abs(h.vx) / HERO.speed);
  const happy = h.happy > 0;
  const step = Math.sin(h.phase);
  const squash = h.squash > 0 ? Math.sin(Math.PI * (1 - h.squash)) : 0;
  let jump = h.hop > 0 ? Math.sin(Math.PI * (1 - h.hop)) * 24 : 0;
  if (happy) jump = Math.abs(Math.sin(t * 7)) * 46;
  const bob = Math.abs(step) * 7 * moving + Math.sin(t * 1.7) * 1.5;
  const lean = (h.vx / HERO.speed) * 0.07 + step * 0.02 * moving + (happy ? Math.sin(t * 7) * 0.05 : 0);
  const shake = h.shiver > 0 ? Math.sin(t * 70) * 5 * Math.min(1, h.shiver / 0.3) : 0;

  // how far each arm is raised (radians)
  let armL = Math.sin(t * 1.7) * 0.02 + step * 0.09 * moving + h.kick;
  let armR = Math.sin(t * 1.7 + 1) * 0.02 - step * 0.09 * moving + h.kick;
  if (happy) { armL = 0.26 + Math.sin(t * 12) * 0.16; armR = 0.26 + Math.sin(t * 12 + 1.6) * 0.16; }
  if (h.shiver > 0) { armL -= 0.1; armR -= 0.1; }
  armL -= squash * 0.12; armR -= squash * 0.12;

  const air = 1 - jump / 170;
  ctx.fillStyle = 'rgba(20,20,20,.16)';
  ctx.beginPath(); ctx.ellipse(h.x + 8, hem - 3, 66 * air, 13 * air, 0, 0, TAU); ctx.fill();

  ctx.save();
  ctx.translate(h.x + shake, hem - bob - jump);
  ctx.rotate(lean);
  ctx.scale(HERO.scale * (1 + squash * 0.07), HERO.scale * (1 - squash * 0.13));
  ctx.translate(-HERO.anchorX, -HEM_Y);
  if (h.invuln > 0 && h.shiver <= 0 && Math.floor(t * 14) % 2) ctx.globalAlpha = 0.55;
  heroPart(ctx, 'armL', HERO.pivotL, armL);
  heroPart(ctx, 'armR', HERO.pivotR, -armR);
  heroPart(ctx, 'body');
  if (h.blink > 0) {
    for (const [ex, ey] of HERO.eyes) {
      ctx.fillStyle = COLORS.skin;
      ctx.beginPath(); ctx.ellipse(ex, ey, 24, 15, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = COLORS.ink; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(ex - 18, ey + 1); ctx.quadraticCurveTo(ex, ey + 10, ex + 18, ey + 1); ctx.stroke();
    }
  }
  ctx.restore();
}

function drawWorld(ctx, st, L, t) {
  const hem = L.hem;
  const items = [];
  for (const l of st.leaves) if (l.state === 'ground') items.push([hem + l.y, () => drawLeaf(ctx, l, hem)]);
  for (const m of st.mushrooms) items.push([hem + m.y, () => drawMushroom(ctx, m, hem, t)]);
  items.push([hem, () => drawHero(ctx, st, L, t)]);
  items.push([hem + 24, () => drawBushes(ctx, hem, t)]);
  items.sort((a, b) => a[0] - b[0]);
  for (const item of items) item[1]();
}

// ---------------------------------------------------------------- things in the air

function dropShape(ctx, x, y, k = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  ctx.beginPath();
  ctx.moveTo(0, -30);
  ctx.bezierCurveTo(4, -15, 16, -7, 16, 7);
  ctx.arc(0, 7, 16, 0, Math.PI);
  ctx.bezierCurveTo(-16, -7, -4, -15, 0, -30);
  ctx.closePath();
  ctx.fillStyle = COLORS.blue; ctx.fill();
  ctx.strokeStyle = COLORS.ink; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, 7, 9, Math.PI * 0.55, Math.PI * 0.95); ctx.stroke();
  ctx.restore();
}

function drawSpark(ctx, p, u) {
  const size = p.size * (1 - u * 0.5);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rot);
  ctx.globalAlpha = 1 - u * u;
  ctx.lineCap = 'round';
  for (const [color, width] of [[COLORS.ink, 7], [p.blue ? COLORS.blue : '#fff', 3.6]]) {
    ctx.strokeStyle = color; ctx.lineWidth = width;
    ctx.beginPath();
    for (let a = 0; a < 3; a++) {
      const c = Math.cos(a * Math.PI / 3) * size;
      const s = Math.sin(a * Math.PI / 3) * size;
      ctx.moveTo(-c, -s); ctx.lineTo(c, s);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawWarning(ctx, x, y, t) {
  // thought bubble: "watch out for the rain"
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 6) * 3);
  const puffs = [[-58, 70, 9], [-40, 50, 14], [0, 0, 54], [-38, 8, 36], [40, 10, 38], [4, -26, 40]];
  ctx.fillStyle = COLORS.ink;
  for (const [px, py, r] of puffs) { ctx.beginPath(); ctx.arc(px, py, r + 5, 0, TAU); ctx.fill(); }
  ctx.fillStyle = COLORS.paper;
  for (const [px, py, r] of puffs) { ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.fill(); }
  dropShape(ctx, 0, 2, 1.05);
  ctx.strokeStyle = COLORS.ink; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-30, -30); ctx.lineTo(30, 32); ctx.moveTo(30, -30); ctx.lineTo(-30, 32); ctx.stroke();
  ctx.restore();
}

function drawAir(ctx, st, L, t) {
  const hem = L.hem;
  for (const l of st.leaves) if (l.state === 'fall') drawLeaf(ctx, l, hem);

  for (const d of st.drops) {
    // landing mark on the ground, getting clearer as the drop comes down
    const near = clamp01(1 + d.y / (hem * 0.8));
    ctx.save();
    ctx.globalAlpha = 0.25 + 0.6 * near;
    ctx.setLineDash([10, 9]);
    ctx.beginPath(); ctx.ellipse(d.x, hem + 8, 20 + 22 * near, 5 + 5 * near, 0, 0, TAU);
    hintStroke(ctx, 4);
    ctx.restore();
    ctx.strokeStyle = 'rgba(44,170,242,.55)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(d.x, hem + d.y - 44); ctx.lineTo(d.x, hem + d.y - 92); ctx.stroke();
    dropShape(ctx, d.x, hem + d.y);
  }

  for (const p of st.particles) {
    const u = p.life / p.max;
    if (p.kind === 'spark') drawSpark(ctx, p, u);
    else if (p.kind === 'lost') sprite(ctx, LEAF_TYPES[p.type].key, p.x, p.y, 0.3, p.rot, 1 - u);
    else if (p.kind === 'splash') {
      ctx.globalAlpha = 1 - u;
      ctx.fillStyle = COLORS.blue; ctx.strokeStyle = COLORS.ink; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1 - u * 0.5), 0, TAU); ctx.fill(); ctx.stroke();
      ctx.globalAlpha = 1;
    } else if (p.kind === 'puff') {
      ctx.globalAlpha = (1 - u) * 0.7;
      ctx.strokeStyle = COLORS.ink; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (0.4 + u), 0, TAU); ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  if (st.comet) {
    const c = st.comet;
    for (let i = 6; i >= 0; i--) {
      const u = easeOut(clamp01(c.t - i * 0.035));
      const x = c.x0 + (c.x1 - c.x0) * u;
      const y = c.y0 + (c.y1 - c.y0) * u - Math.sin(Math.PI * u) * 150;
      const r = 46 - i * 5;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(255,255,255,${0.9 - i * 0.12})`);
      g.addColorStop(0.35, `rgba(150,210,255,${0.5 - i * 0.06})`);
      g.addColorStop(1, 'rgba(150,210,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    }
  }

  if (st.warn > 0) drawWarning(ctx, st.hero.x + 118, hem - 660, t);
}

// ---------------------------------------------------------------- hints on the playfield

function drawHints(ctx, st, L, now) {
  const hem = L.hem;
  const h = st.hero;
  const pulse = 0.5 + 0.5 * Math.sin(now * 6);

  // a mushroom within reach always gets a ring: "you can pick me now"
  for (const m of st.mushrooms) {
    if (m.state !== 'ready' || Math.abs(m.x - h.x) > HERO.pickRange) continue;
    ctx.beginPath(); ctx.ellipse(m.x, hem + m.y, 52 + pulse * 8, 13 + pulse * 2, 0, 0, TAU);
    hintStroke(ctx, 6);
  }

  const hint = st.hint;
  if (!hint) return;

  if (hint.kind === 'leaf') {
    const l = hint.ref;
    ctx.save();
    ctx.setLineDash([16, 14]); ctx.lineDashOffset = -now * 40;
    ctx.beginPath(); ctx.arc(l.x, hem + l.y, 84 + pulse * 6, 0, TAU);
    hintStroke(ctx, 6);
    ctx.restore();
    // where to stand
    ctx.beginPath(); ctx.ellipse(hint.x, hem + 6, 74 + pulse * 6, 16 + pulse * 2, 0, 0, TAU);
    hintStroke(ctx, 6);
  } else {
    const m = hint.ref;
    const y = hem + m.y - 205 - pulse * 16;
    ctx.beginPath();           // arrow pointing down at the mushroom
    ctx.moveTo(m.x, y + 40); ctx.lineTo(m.x - 26, y + 8); ctx.lineTo(m.x - 10, y + 8); ctx.lineTo(m.x - 10, y - 30);
    ctx.lineTo(m.x + 10, y - 30); ctx.lineTo(m.x + 10, y + 8); ctx.lineTo(m.x + 26, y + 8); ctx.closePath();
    ctx.fillStyle = COLORS.blue; ctx.fill();
    ctx.strokeStyle = COLORS.ink; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.stroke();
  }

  if (hint.dir) {
    // a trail of chevrons running from the hero to the target
    const from = h.x + hint.dir * 125;
    const to = hint.x - hint.dir * 30;
    const flow = (now * 110) % 62;
    for (let d = flow; d < Math.abs(to - from); d += 62) {
      const x = from + hint.dir * d;
      const fade = clamp01(d / 50) * clamp01((Math.abs(to - from) - d) / 40);
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.beginPath();
      ctx.moveTo(x - hint.dir * 13, hem - 62); ctx.lineTo(x + hint.dir * 13, hem - 38); ctx.lineTo(x - hint.dir * 13, hem - 14);
      hintStroke(ctx, 8);
      ctx.restore();
    }
  }
}

// ---------------------------------------------------------------- top panel (what to collect)

const LEAF_ICON = 62;
const MUSH_ICON = 70;

function drawHud(ctx, st, t) {
  if (st.hudIn <= 0) return;
  const goal = st.goal;
  const a = easeOut(st.hudIn);
  const w = HUD.pad * 2 + goal.leaves * HUD.leafPitch + HUD.gap + goal.mush * HUD.mushPitch;
  const flying = (kind, i) => st.flyers.some((f) => f.kind === kind && f.i === i);
  const popOf = (key) => {
    const age = t - (st.slotPop[key] ?? -9);
    return age < 0.3 ? 1 + 0.55 * (1 - age / 0.3) : 1;
  };

  ctx.save();
  ctx.globalAlpha = a;
  ctx.translate(0, (1 - a) * -40);
  roundRect(ctx, HUD.x + 5, HUD.y + 7, w, HUD.h, 26);
  ctx.fillStyle = COLORS.ink; ctx.fill();
  roundRect(ctx, HUD.x, HUD.y, w, HUD.h, 26);
  ctx.fillStyle = COLORS.paper; ctx.fill();
  ctx.strokeStyle = COLORS.ink; ctx.lineWidth = 5; ctx.stroke();

  const divX = HUD.x + HUD.pad + goal.leaves * HUD.leafPitch + HUD.gap / 2;
  ctx.setLineDash([7, 9]); ctx.lineCap = 'round'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(divX, HUD.y + 18); ctx.lineTo(divX, HUD.y + HUD.h - 16); ctx.stroke();
  ctx.setLineDash([]);

  for (let i = 0; i < goal.leaves; i++) {
    const p = slotPos('leaf', i, goal);
    const filled = i < st.got.leaves && !flying('leaf', i);
    const key = LEAF_TYPES[filled ? st.leafTypes[i] : 1].key;
    const s = SPRITES[key];
    sprite(ctx, key, p.x, p.y, LEAF_ICON / (s.h / s.s) * (filled ? popOf(`leaf${i}`) : 1), 0.38, filled ? 1 : 0.17);
  }
  for (let i = 0; i < goal.mush; i++) {
    const p = slotPos('mush', i, goal);
    const filled = i < st.got.mush && !flying('mush', i);
    const key = MUSH_TYPES[filled ? st.mushTypes[i] : 0].key;
    const s = SPRITES[key];
    sprite(ctx, key, p.x, p.y, MUSH_ICON / (s.h / s.s) * (filled ? popOf(`mush${i}`) : 1), 0, filled ? 1 : 0.17);
  }
  ctx.restore();
}

function drawFlyers(ctx, st) {
  for (const fl of st.flyers) {
    const u = easeOut(clamp01(fl.t));
    const to = slotPos(fl.kind, fl.i, st.goal);
    const cx = (fl.x + to.x) / 2;
    const cy = Math.min(fl.y, to.y) - 140;
    const x = (1 - u) ** 2 * fl.x + 2 * u * (1 - u) * cx + u * u * to.x;
    const y = (1 - u) ** 2 * fl.y + 2 * u * (1 - u) * cy + u * u * to.y;
    const type = (fl.kind === 'leaf' ? LEAF_TYPES : MUSH_TYPES)[fl.type];
    const s = SPRITES[type.key];
    const kEnd = (fl.kind === 'leaf' ? LEAF_ICON : MUSH_ICON) / (s.h / s.s);
    const rotEnd = fl.kind === 'leaf' ? 0.38 : 0;
    sprite(ctx, type.key, x, y, type.k + (kEnd - type.k) * u, fl.rot + (rotEnd - fl.rot) * u);
  }
}

// ---------------------------------------------------------------- frame

/**
 * @param ctx  2D context
 * @param st   game state (see game.js)
 * @param L    layout from computeLayout()
 * @param now  wall-clock seconds, used for hint animations that keep moving on pause
 */
export function render(ctx, st, L, now) {
  ctx.setTransform(L.k, 0, 0, L.k, 0, 0);
  ctx.globalAlpha = 1;
  ctx.imageSmoothingQuality = 'high';
  const t = st.time;
  drawSky(ctx, st, L, t);
  drawWorld(ctx, st, L, t);
  drawAir(ctx, st, L, t);
  if (st.mode === 'play' && !st.paused) drawHints(ctx, st, L, now);
  drawHud(ctx, st, t);
  drawFlyers(ctx, st);
  if (st.paused) {
    ctx.fillStyle = 'rgba(8,8,10,.6)';
    ctx.fillRect(0, 0, W, L.vh);
  }
}
