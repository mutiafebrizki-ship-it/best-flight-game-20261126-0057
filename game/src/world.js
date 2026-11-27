// The world: terrain, rings, drop zones and hazards. Everything ahead of
// the plane is generated from a seeded stream as the flight advances, so
// the same seed always builds the same route.

import { CONFIG } from './config.js';
import { mulberry32, pickRange } from './random.js';

export function groundHeightAt(x, seed) {
  // Rolling hills from layered sines, deterministic in world x.
  const base = CONFIG.viewHeight - CONFIG.groundHeight;
  const hills =
    Math.sin(x * 0.004 + seed * 0.7) * 26 +
    Math.sin(x * 0.011 + seed * 1.3) * 14 +
    Math.sin(x * 0.023 + seed * 2.1) * 6;
  return base + hills;
}

export function createWorld(seed) {
  const rand = mulberry32(seed * 7919 + 13);
  const state = {
    seed,
    rand,
    distance: 0,
    difficulty: 0,
    wind: 0,
    windTimer: 0,
    nextRingX: 620,
    nextDropX: 1500,
    nextStormX: 1100,
    nextBirdX: 900,
    nextBalloonX: 1300,
    rings: [],
    drops: [],
    storms: [],
    birds: [],
    balloons: [],
    clouds: [],
    mountains: [],
    message: '',
    messageTimer: 0,
  };

  for (let i = 0; i < 9; i++) {
    state.clouds.push({
      x: rand() * 1200,
      y: 30 + rand() * 150,
      scale: 0.6 + rand() * 1.1,
      speed: 6 + rand() * 14,
    });
  }
  for (let i = 0; i < 7; i++) {
    state.mountains.push({
      x: i * 190 + rand() * 80,
      height: 90 + rand() * 110,
      width: 150 + rand() * 120,
    });
  }
  return state;
}

function ringRadiusFor(distance) {
  const t = Math.min(1, distance / CONFIG.rampMetres);
  return CONFIG.ringRadiusStart - (CONFIG.ringRadiusStart - CONFIG.ringRadiusMin) * t;
}

export function spawnAhead(world, viewWidth) {
  const ahead = world.distance + viewWidth + 300;
  const rand = world.rand;

  while (world.nextRingX < ahead) {
    const x = world.nextRingX;
    const ground = groundHeightAt(x, world.seed);
    const y = pickRange(rand, 110, Math.max(150, ground - 130));
    world.rings.push({ x, y, radius: ringRadiusFor(world.distance), passed: false });
    world.nextRingX += pickRange(rand, CONFIG.ringGapMin, CONFIG.ringGapMax);
  }
  while (world.nextDropX < ahead) {
    const x = world.nextDropX;
    world.drops.push({ x, y: groundHeightAt(x, world.seed), done: false });
    world.nextDropX += pickRange(rand, CONFIG.dropGapMin, CONFIG.dropGapMax);
  }
  while (world.nextStormX < ahead) {
    const x = world.nextStormX;
    const ground = groundHeightAt(x, world.seed);
    const y = pickRange(rand, 120, Math.max(170, ground - 190));
    world.storms.push({
      x,
      y,
      radius: pickRange(rand, 42, 58),
      speed: pickRange(rand, 8, CONFIG.stormSpeedMax),
      flash: rand(),
    });
    world.nextStormX += pickRange(rand, CONFIG.stormGapMin, CONFIG.stormGapMax);
  }
  while (world.nextBirdX < ahead) {
    const x = world.nextBirdX;
    const ground = groundHeightAt(x, world.seed);
    world.birds.push({
      x,
      y: pickRange(rand, 90, Math.max(140, ground - 160)),
      phase: rand() * Math.PI * 2,
      speed: pickRange(rand, 30, 60),
    });
    world.nextBirdX += pickRange(rand, CONFIG.birdGapMin, CONFIG.birdGapMax);
  }
  while (world.nextBalloonX < ahead) {
    const x = world.nextBalloonX;
    const ground = groundHeightAt(x, world.seed);
    world.balloons.push({
      x,
      y: pickRange(rand, 130, Math.max(180, ground - 200)),
      radius: pickRange(rand, 20, 27),
      drift: pickRange(rand, 4, 12),
      phase: rand() * Math.PI * 2,
    });
    world.nextBalloonX += pickRange(rand, CONFIG.balloonGapMin, CONFIG.balloonGapMax);
  }
}

export function pruneBehind(world, viewLeft) {
  const keep = (list) => list.filter((item) => item.x > viewLeft - 160);
  world.rings = keep(world.rings);
  world.drops = keep(world.drops);
  world.storms = keep(world.storms);
  world.birds = keep(world.birds);
  world.balloons = keep(world.balloons);
}

export function updateWorld(world, dt, speed) {
  // distance is world x in pixels; one metre of flight is 10 pixels.
  world.distance += speed * dt;
  world.difficulty = Math.min(1, world.distance / 10 / CONFIG.rampMetres);

  world.windTimer -= dt;
  if (world.windTimer <= 0) {
    world.windTimer = pickRange(world.rand, 2.5, 5);
    world.wind = pickRange(world.rand, -CONFIG.windMax, CONFIG.windMax) * world.difficulty;
  }

  for (const cloud of world.clouds) {
    cloud.x -= (cloud.speed + speed * 0.08) * dt;
    if (cloud.x < -140) {
      cloud.x = CONFIG.viewWidth + 120;
      cloud.y = 30 + world.rand() * 150;
    }
  }
  for (const storm of world.storms) {
    storm.x -= storm.speed * dt;
    storm.flash -= dt * 0.4;
    if (storm.flash < -1.4) storm.flash = 1;
  }
  for (const bird of world.birds) {
    bird.x -= bird.speed * dt;
    bird.phase += dt * 6;
  }
  for (const balloon of world.balloons) {
    balloon.y -= balloon.drift * dt * 0.4;
    balloon.phase += dt * 1.2;
    if (balloon.y < 60) balloon.y = 60;
  }
  for (const mountain of world.mountains) {
    mountain.x -= speed * 0.06 * dt;
    if (mountain.x < -220) mountain.x = CONFIG.viewWidth + 200;
  }

  if (world.messageTimer > 0) world.messageTimer -= dt;

  spawnAhead(world, CONFIG.viewWidth);
  pruneBehind(world, world.distance - 200);
}

export function showMessage(world, text, seconds) {
  world.message = text;
  world.messageTimer = seconds;
}
