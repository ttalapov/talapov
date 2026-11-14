// Game constants. All sizes are in "world units": one unit = one pixel of the original drawing.

export const WORLD_W = 1046;     // world width = drawing width
export const PIC_H = 1500;       // drawing height
export const VIEW_H_MAX = 2300;  // tallest supported view (very tall phones)

// Palette taken from the drawing itself.
export const COLORS = {
  ink: '#141414',
  paper: '#efeff0',
  skin: '#f0f0f2',
  silver: '#bdbdbd',
  blue: '#2caaf2',
  beige: '#b9a48d',
  night: '#0d0d0e',
};

// The hero is a paper puppet: body + two arms rotating around shoulder pivots.
// Coordinates below are in drawing space (the same space the sprites were cut from).
export const HERO = {
  scale: 0.5,
  anchorX: 545,                 // x of the point that stands on the ground
  speed: 540,                   // world units per second
  minX: 150,
  maxX: 896,
  pivotL: [492, 619],
  pivotR: [590, 605],
  eyes: [[489, 274], [545, 271]],
  head: { x: 497, y: 292, r: 128 },                              // catch zone: head...
  arms: [[468, 600, 305, 1090], [602, 600, 772, 1112]],          // ...and both arms
  armR: 46,
  pickRange: 118,               // how close (world units) a mushroom must be to pick it
};

// Falling leaves and growing mushrooms reuse cut-outs from the drawing; k = draw scale.
export const LEAF_TYPES = [
  { key: 'leaf1', k: 1.0 },
  { key: 'leaf2', k: 0.72 },
  { key: 'leaf3', k: 0.58 },
  { key: 'leaf4', k: 0.62 },
];
export const MUSH_TYPES = [
  { key: 'mush1', k: 0.78 },
  { key: 'mush2', k: 0.95 },
  { key: 'mush3', k: 0.9 },
];

// One level = one star in the sky. Index into STAR_POINTS, in the order the stars light up.
export const STAR_ORDER = [7, 5, 0, 1, 2, 3, 6, 4];

// leaves / mush — how many to collect; fall — seconds a leaf needs to reach the hero's arms;
// leafEvery — seconds between leaves; rainEvery — seconds between raindrops (0 = no rain);
// rainFall — seconds a raindrop needs to reach the hero.
export const LEVELS = [
  { leaves: 4,  mush: 1, fall: 5.6, leafEvery: 2.4,  rainEvery: 0,   rainFall: 0 },
  { leaves: 5,  mush: 1, fall: 5.2, leafEvery: 2.2,  rainEvery: 5.0, rainFall: 3.4 },
  { leaves: 6,  mush: 2, fall: 4.8, leafEvery: 2.0,  rainEvery: 4.2, rainFall: 3.2 },
  { leaves: 7,  mush: 2, fall: 4.4, leafEvery: 1.8,  rainEvery: 3.6, rainFall: 3.0 },
  { leaves: 8,  mush: 2, fall: 4.1, leafEvery: 1.6,  rainEvery: 3.1, rainFall: 2.8 },
  { leaves: 9,  mush: 3, fall: 3.8, leafEvery: 1.5,  rainEvery: 2.7, rainFall: 2.6 },
  { leaves: 10, mush: 3, fall: 3.5, leafEvery: 1.4,  rainEvery: 2.4, rainFall: 2.5 },
  { leaves: 12, mush: 3, fall: 3.2, leafEvery: 1.25, rainEvery: 2.1, rainFall: 2.4 },
];

// Seconds without any input before the game starts showing "what to do" hints again.
export const IDLE_HINT_AFTER = 3.5;

/**
 * Fit the portrait world into the screen.
 * Wide screens: the drawing fills the height, black bars left and right.
 * Tall screens: the world grows vertically — more sky above, more ground (for the buttons) below.
 */
export function computeLayout(cssW, cssH) {
  let vh = WORLD_W * cssH / cssW;
  let scale = cssW / WORLD_W;
  if (vh < PIC_H) { vh = PIC_H; scale = cssH / PIC_H; }
  else if (vh > VIEW_H_MAX) { vh = VIEW_H_MAX; }
  const extra = vh - PIC_H;
  const top = Math.round(extra * 0.42);          // where the drawing starts
  const hem = top + 1285 + (extra - top) * 0.55; // ground line the hero walks on
  return { vh, scale, top, hem, cssW: WORLD_W * scale, cssH: vh * scale, k: scale };
}
