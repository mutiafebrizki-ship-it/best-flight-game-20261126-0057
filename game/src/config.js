// Sky Courier tuning: every number that shapes how the flight feels lives
// here, so the rest of the game reads intent instead of magic numbers.

export const CONFIG = {
  // Logical canvas size. The page scales it to the window; the game logic
  // always works in these units.
  viewWidth: 960,
  viewHeight: 540,
  groundHeight: 74,

  // The courier plane.
  planeX: 210,
  planeRadius: 15,
  baseSpeed: 150,
  minSpeed: 90,
  maxSpeed: 330,
  climbSpeed: 205,
  diveSpeed: 235,
  boostSpeed: 430,
  boostDrain: 26,
  cruiseDrain: 2.1,
  throttleDrain: 3.4,
  gravity: 26,
  maxFuel: 100,

  // Run structure.
  startLives: 3,
  startPackages: 3,
  maxPackages: 3,
  ringScore: 100,
  deliveryScore: 250,
  ringFuel: 22,
  distanceScorePerMetre: 1,

  // Rings and drop zones.
  ringGapMin: 430,
  ringGapMax: 640,
  ringRadiusStart: 56,
  ringRadiusMin: 34,
  dropGapMin: 900,
  dropGapMax: 1500,
  dropRadius: 46,

  // Hazards.
  stormGapMin: 620,
  stormGapMax: 980,
  birdGapMin: 520,
  birdGapMax: 900,
  balloonGapMin: 700,
  balloonGapMax: 1200,

  // Difficulty ramps with distance flown (metres).
  rampMetres: 4200,
  windMax: 46,
  stormSpeedMax: 42,

  // Respawn protection after a crash.
  invulnerableSeconds: 2.2,
  crashPauseSeconds: 0.9,
};

// Sunset palette, one style across sky, terrain and HUD.
export const PALETTE = {
  skyTop: '#2b2a55',
  skyMid: '#c65d7b',
  skyLow: '#f6a35c',
  sunCore: '#ffe9a8',
  sunGlow: '#ffb347',
  cloudLight: '#ffd9c0',
  cloudShade: '#b98a9e',
  mountainFar: '#6b4a78',
  mountainNear: '#4a2f5e',
  hillFar: '#7a4a63',
  hillNear: '#54384f',
  ground: '#3d2b3f',
  groundTop: '#8a5a44',
  runway: '#d9c9a3',
  ring: '#ffd166',
  ringGlow: '#ff9f1c',
  dropPad: '#7ee081',
  storm: '#3a3a55',
  stormLight: '#8f86b8',
  bird: '#2e2a33',
  balloon: '#e4572e',
  balloonBasket: '#7a4a2b',
  planeBody: '#ffd166',
  planeWing: '#ef8354',
  planeGlass: '#bfe8ff',
  planeTrail: '#ffe9a8',
  hudPanel: 'rgba(20, 16, 40, 0.62)',
  hudText: '#fff3d6',
  hudAccent: '#ffd166',
  hudDanger: '#ff5d5d',
  hudGood: '#7ee081',
};
