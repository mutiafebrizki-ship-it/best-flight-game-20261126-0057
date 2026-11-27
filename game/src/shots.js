// Deterministic screenshots: each ?shot= name freezes the game in a
// composed moment — title, mid-flight, a near-miss boost, and the results
// screen — so the same seed always renders the same four frames.

import { CONFIG } from './config.js';
import { spawnAhead, groundHeightAt, showMessage } from './world.js';

function firstAhead(list, distance, minGap) {
  for (const item of list) {
    if (item.x > distance + minGap) return item;
  }
  return null;
}

function stageWorld(game, distance) {
  game.world.distance = distance;
  spawnAhead(game.world, CONFIG.viewWidth);
}

export function applyShot(game, shot, seed) {
  const { world, plane } = game;

  if (shot === 'start') {
    game.phase = 'title';
    game.time = 0.5;
    return;
  }

  if (shot === 'play') {
    game.phase = 'playing';
    game.time = 3.7;
    stageWorld(game, 2400);
    plane.y = 205;
    plane.vy = -18;
    plane.pitch = -0.04;
    plane.speed = 215;
    plane.fuel = 68;
    plane.lives = 3;
    game.score = 1240;
    game.delivered = 2;
    game.ringsPassed = 6;
    game.packages = 2;
    const ring = firstAhead(world.rings, world.distance, 200);
    if (ring) {
      ring.x = world.distance + 340;
      ring.y = plane.y - 6;
    }
    const drop = firstAhead(world.drops, world.distance, 200);
    if (drop) drop.x = world.distance + 560;
    const storm = firstAhead(world.storms, world.distance, 300);
    if (storm) {
      storm.x = world.distance + 700;
      storm.y = plane.y + 150;
    }
    showMessage(world, 'Ring ahead — line it up!', 5);
    return;
  }

  if (shot === 'moment') {
    game.phase = 'playing';
    game.time = 5.2;
    stageWorld(game, 5200);
    plane.y = 190;
    plane.vy = -30;
    plane.pitch = -0.07;
    plane.speed = 380;
    plane.boosting = true;
    plane.fuel = 41;
    plane.lives = 2;
    game.score = 2310;
    game.delivered = 3;
    game.ringsPassed = 9;
    game.packages = 1;
    const storm = firstAhead(world.storms, world.distance, 0);
    if (storm) {
      storm.x = world.distance + 95;
      storm.y = plane.y + 55;
      storm.radius = 52;
    }
    const bird = firstAhead(world.birds, world.distance, 0);
    if (bird) {
      bird.x = world.distance + 170;
      bird.y = plane.y - 46;
    }
    const ring = firstAhead(world.rings, world.distance, 200);
    if (ring) {
      ring.x = world.distance + 430;
      ring.y = plane.y - 34;
    }
    showMessage(world, 'STORM! Boost through the gap!', 5);
    return;
  }

  if (shot === 'end') {
    game.phase = 'gameover';
    game.time = 0.5;
    stageWorld(game, 12400);
    plane.lives = 0;
    plane.y = groundHeightAt(world.distance, world.seed) - 60;
    game.score = 3420;
    game.delivered = 5;
    game.ringsPassed = 12;
    game.packages = 0;
    game.best = 3420;
    return;
  }

  game.phase = 'title';
  game.time = 0.5;
}
