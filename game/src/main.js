// Sky Courier: the game loop, flight physics, collisions and the state
// machine (title → playing → paused → game over). It wires input, world,
// rendering and sound together and nothing else.

import { CONFIG } from './config.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createWorld, updateWorld, groundHeightAt, showMessage } from './world.js';
import { render } from './render.js';
import { applyShot } from './shots.js';

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function createPlane(world) {
  return {
    y: groundHeightAt(0, world.seed) - 130,
    vy: 0,
    speed: CONFIG.baseSpeed,
    fuel: CONFIG.maxFuel,
    lives: CONFIG.startLives,
    pitch: 0,
    invulnerable: 0,
    boosting: false,
    crashTimer: 0,
  };
}

export function createGame(canvas, seed) {
  const ctx = canvas.getContext('2d');
  const input = createInput(canvas);
  const audio = createAudio();
  const world = createWorld(seed);
  const game = {
    canvas,
    ctx,
    input,
    audio,
    world,
    plane: createPlane(world),
    phase: 'title',
    score: 0,
    delivered: 0,
    ringsPassed: 0,
    packages: CONFIG.startPackages,
    best: 0,
    time: 0,
    shot: null,
  };
  return game;
}

function resetRun(game, seed) {
  game.world = createWorld(seed);
  game.plane = createPlane(game.world);
  game.score = 0;
  game.delivered = 0;
  game.ringsPassed = 0;
  game.packages = CONFIG.startPackages;
  game.phase = 'playing';
  showMessage(game.world, 'Take off! Fly the rings, drop the parcels.', 3);
}

function crashPlane(game) {
  const plane = game.plane;
  plane.lives -= 1;
  plane.crashTimer = CONFIG.crashPauseSeconds;
  game.audio.crash();
  if (plane.lives <= 0) {
    game.phase = 'gameover';
    game.best = Math.max(game.best, game.score);
    game.audio.stopEngine();
    showMessage(game.world, '', 0);
    return;
  }
  plane.y = groundHeightAt(game.world.distance, game.world.seed) - 190;
  plane.vy = 0;
  plane.speed = CONFIG.baseSpeed;
  plane.fuel = Math.max(plane.fuel, 40);
  plane.invulnerable = CONFIG.invulnerableSeconds;
  showMessage(game.world, `Crash! ${plane.lives} ${plane.lives === 1 ? 'life' : 'lives'} left`, 2.5);
}

function updatePlaying(game, dt) {
  const { world, plane, input, audio } = game;

  if (plane.crashTimer > 0) {
    plane.crashTimer -= dt;
    input.endFrame();
    return;
  }

  // Speed: throttle keys, boost on Space, and a slow decay toward cruise.
  const boosting = input.boost() && plane.fuel > 0;
  plane.boosting = boosting;
  let targetSpeed = CONFIG.baseSpeed;
  if (input.faster()) targetSpeed = CONFIG.maxSpeed;
  if (input.slower()) targetSpeed = CONFIG.minSpeed;
  if (boosting) targetSpeed = CONFIG.boostSpeed;
  plane.speed += clamp(targetSpeed - plane.speed, -260 * dt, 200 * dt);

  // Vertical flight: keys, mouse steering, wind gusts and a little gravity.
  let lift = 0;
  if (input.climb()) lift -= CONFIG.climbSpeed;
  if (input.dive()) lift += CONFIG.diveSpeed;
  if (input.mouse.down && input.mouse.active) {
    lift += clamp((input.mouse.y - plane.y) * 2.4, -CONFIG.climbSpeed, CONFIG.diveSpeed);
  }
  plane.vy += (lift + world.wind * 0.6 + CONFIG.gravity) * dt;
  plane.vy = clamp(plane.vy, -CONFIG.climbSpeed - 40, CONFIG.diveSpeed + 60);
  plane.y += plane.vy * dt;
  plane.pitch = clamp(plane.vy / 420, -0.42, 0.48);

  // Fuel: cruise burn, more when pushing the throttle, most on boost.
  let drain = CONFIG.cruiseDrain;
  if (input.faster() || input.slower()) drain += CONFIG.throttleDrain;
  if (boosting) drain += CONFIG.boostDrain;
  plane.fuel = Math.max(0, plane.fuel - drain * dt);
  if (plane.fuel <= 0) {
    plane.speed = Math.max(CONFIG.minSpeed, plane.speed - 60 * dt);
    if (plane.fuel <= 0 && !game.lowFuelWarned) {
      game.lowFuelWarned = true;
      audio.warning();
    }
  } else {
    game.lowFuelWarned = false;
  }

  updateWorld(world, dt, plane.speed);
  if (plane.invulnerable > 0) plane.invulnerable -= dt;

  const groundY = groundHeightAt(world.distance, world.seed);
  const altitude = groundY - plane.y;

  // Rings: fly through the hoop for score and fuel.
  for (const ring of world.rings) {
    if (ring.passed || ring.x > world.distance) continue;
    ring.passed = true;
    if (Math.abs(plane.y - ring.y) < ring.radius) {
      game.ringsPassed += 1;
      plane.fuel = Math.min(CONFIG.maxFuel, plane.fuel + CONFIG.ringFuel);
      if (game.packages < CONFIG.maxPackages) game.packages += 1;
      audio.ring();
      showMessage(world, `Ring! +${CONFIG.ringScore}  ·  fuel +${CONFIG.ringFuel}`, 1.4);
    }
  }

  // Drop zones: press D low over a green pad to deliver a parcel.
  if (input.dropPressed()) {
    for (const drop of world.drops) {
      if (drop.done) continue;
      const near = Math.abs(drop.x - world.distance) < CONFIG.dropRadius;
      if (near && altitude < 210 && game.packages > 0) {
        drop.done = true;
        game.delivered += 1;
        game.packages -= 1;
        audio.delivery();
        showMessage(world, `Delivered! +${CONFIG.deliveryScore}`, 1.8);
      } else if (near && altitude >= 210) {
        showMessage(world, 'Too high to drop — come in low!', 1.4);
      } else if (near && game.packages <= 0) {
        showMessage(world, 'No parcels on board — fly a ring to load one', 1.8);
      }
    }
  }

  // Score grows with every metre flown.
  game.score =
    Math.floor(world.distance / 10) * CONFIG.distanceScorePerMetre +
    game.ringsPassed * CONFIG.ringScore +
    game.delivered * CONFIG.deliveryScore;

  // Hazards and terrain: a hit costs a life while the shield is down.
  if (plane.invulnerable <= 0) {
    const px = CONFIG.planeX;
    const py = plane.y;
    for (const storm of world.storms) {
      const sx = CONFIG.planeX + (storm.x - world.distance);
      const dx = sx - px;
      const dy = storm.y - py;
      if (dx * dx + dy * dy < (storm.radius + CONFIG.planeRadius - 8) ** 2) {
        crashPlane(game);
        input.endFrame();
        return;
      }
    }
    for (const bird of world.birds) {
      const sx = CONFIG.planeX + (bird.x - world.distance);
      const dx = sx - px;
      const dy = bird.y - py;
      if (dx * dx + dy * dy < 24 * 24) {
        crashPlane(game);
        input.endFrame();
        return;
      }
    }
    for (const balloon of world.balloons) {
      const sx = CONFIG.planeX + (balloon.x - world.distance);
      const dx = sx - px;
      const dy = balloon.y - py;
      const hit = balloon.radius + CONFIG.planeRadius - 4;
      if (dx * dx + dy * dy < hit * hit) {
        crashPlane(game);
        input.endFrame();
        return;
      }
    }
    if (plane.y + CONFIG.planeRadius > groundY) {
      crashPlane(game);
      input.endFrame();
      return;
    }
  }

  // Ceiling: the sky has a roof.
  if (plane.y < 26) {
    plane.y = 26;
    plane.vy = Math.max(0, plane.vy);
  }

  audio.setEngine(
    (plane.speed - CONFIG.minSpeed) / (CONFIG.boostSpeed - CONFIG.minSpeed),
    boosting,
  );
  input.endFrame();
}

function step(game, dt) {
  game.time += dt;
  const { input, audio } = game;

  if (input.mutePressed()) {
    const muted = audio.toggleMute();
    showMessage(game.world, muted ? 'Sound off' : 'Sound on', 1.2);
  }

  if (game.phase === 'title') {
    updateWorld(game.world, dt, 40);
    if (input.restartPressed() || input.mouse.down) {
      audio.unlock();
      resetRun(game, game.world.seed);
    }
  } else if (game.phase === 'playing') {
    if (input.pausePressed()) {
      game.phase = 'paused';
      audio.stopEngine();
    } else {
      updatePlaying(game, dt);
    }
  } else if (game.phase === 'paused') {
    if (input.pausePressed() || input.restartPressed()) {
      game.phase = 'playing';
      audio.unlock();
    }
  } else if (game.phase === 'gameover') {
    if (input.restartPressed()) {
      audio.unlock();
      resetRun(game, game.world.seed);
    }
  }
  input.endFrame();
}

export function startGame(canvas) {
  const params = new URLSearchParams(window.location.search);
  const seed = Number(params.get('seed') || '7');
  const shot = params.get('shot');
  const game = createGame(canvas, seed);
  game.shot = shot;

  if (shot) {
    applyShot(game, shot, seed);
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!game.shot) step(game, dt);
    render(game.ctx, game, game.time);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // Test hook: the playtest reads the live state from here.
  window.__skyCourier = game;
  return game;
}
