// Rendering: every pixel of Sky Courier is drawn here with canvas vector
// art — sunset sky, parallax clouds and mountains, rolling terrain, the
// courier plane, rings, hazards and the lit instruments of the HUD.

import { CONFIG, PALETTE } from './config.js';
import { groundHeightAt } from './world.js';

function screenXOf(world, objX) {
  return CONFIG.planeX + (objX - world.distance);
}

function drawSky(ctx, time) {
  const gradient = ctx.createLinearGradient(0, 0, 0, CONFIG.viewHeight);
  gradient.addColorStop(0, PALETTE.skyTop);
  gradient.addColorStop(0.45, PALETTE.skyMid);
  gradient.addColorStop(0.8, PALETTE.skyLow);
  gradient.addColorStop(1, '#f7c873');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, CONFIG.viewWidth, CONFIG.viewHeight);

  const sunX = CONFIG.viewWidth - 170;
  const sunY = 118 + Math.sin(time * 0.1) * 4;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 150);
  glow.addColorStop(0, PALETTE.sunCore);
  glow.addColorStop(0.35, PALETTE.sunGlow);
  glow.addColorStop(1, 'rgba(255, 179, 71, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 150, sunY - 150, 300, 300);
  ctx.fillStyle = PALETTE.sunCore;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
  ctx.fill();
}

function drawCloud(ctx, x, y, scale, light) {
  ctx.fillStyle = light ? PALETTE.cloudLight : PALETTE.cloudShade;
  ctx.beginPath();
  ctx.arc(x, y, 26 * scale, 0, Math.PI * 2);
  ctx.arc(x + 28 * scale, y + 4 * scale, 20 * scale, 0, Math.PI * 2);
  ctx.arc(x - 28 * scale, y + 6 * scale, 18 * scale, 0, Math.PI * 2);
  ctx.arc(x + 8 * scale, y - 12 * scale, 18 * scale, 0, Math.PI * 2);
  ctx.fill();
}

function drawMountains(ctx, world) {
  ctx.fillStyle = PALETTE.mountainFar;
  for (const mountain of world.mountains) {
    ctx.beginPath();
    ctx.moveTo(mountain.x - mountain.width / 2, CONFIG.viewHeight);
    ctx.lineTo(mountain.x, CONFIG.viewHeight - mountain.height);
    ctx.lineTo(mountain.x + mountain.width / 2, CONFIG.viewHeight);
    ctx.closePath();
    ctx.fill();
  }
}

function drawTerrain(ctx, world) {
  const top = CONFIG.viewHeight - CONFIG.groundHeight;
  ctx.fillStyle = PALETTE.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, CONFIG.viewHeight);
  for (let sx = 0; sx <= CONFIG.viewWidth; sx += 8) {
    const worldX = world.distance + (sx - CONFIG.planeX);
    ctx.lineTo(sx, groundHeightAt(worldX, world.seed) - 26);
  }
  ctx.lineTo(CONFIG.viewWidth, CONFIG.viewHeight);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = PALETTE.ground;
  ctx.beginPath();
  ctx.moveTo(0, CONFIG.viewHeight);
  for (let sx = 0; sx <= CONFIG.viewWidth; sx += 8) {
    const worldX = world.distance + (sx - CONFIG.planeX);
    ctx.lineTo(sx, groundHeightAt(worldX, world.seed));
  }
  ctx.lineTo(CONFIG.viewWidth, CONFIG.viewHeight);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = PALETTE.groundTop;
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let sx = 0; sx <= CONFIG.viewWidth; sx += 8) {
    const worldX = world.distance + (sx - CONFIG.planeX);
    const y = groundHeightAt(worldX, world.seed);
    if (sx === 0) ctx.moveTo(sx, y);
    else ctx.lineTo(sx, y);
  }
  ctx.stroke();
}

function drawRing(ctx, ring, time) {
  const pulse = 1 + Math.sin(time * 4 + ring.x * 0.01) * 0.05;
  const r = ring.radius * pulse;
  ctx.save();
  ctx.shadowColor = PALETTE.ringGlow;
  ctx.shadowBlur = 18;
  ctx.strokeStyle = PALETTE.ring;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(ring.screenX, ring.y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(ring.screenX, ring.y, r * 0.82, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawDropPad(ctx, drop) {
  const groundY = drop.groundY;
  ctx.fillStyle = PALETTE.runway;
  ctx.fillRect(drop.screenX - 52, groundY - 4, 104, 8);
  ctx.fillStyle = drop.done ? PALETTE.hudGood : PALETTE.dropPad;
  ctx.beginPath();
  ctx.arc(drop.screenX, groundY - 4, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d2b1d';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(drop.done ? '✓' : 'H', drop.screenX, groundY);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('DROP ZONE', drop.screenX, groundY - 22);
}

function drawStorm(ctx, storm, time) {
  const flicker = storm.flash > 0.55;
  ctx.save();
  ctx.fillStyle = flicker ? PALETTE.stormLight : PALETTE.storm;
  ctx.beginPath();
  ctx.arc(storm.screenX, storm.y, storm.radius, 0, Math.PI * 2);
  ctx.arc(storm.screenX - storm.radius * 0.7, storm.y + 10, storm.radius * 0.7, 0, Math.PI * 2);
  ctx.arc(storm.screenX + storm.radius * 0.7, storm.y + 8, storm.radius * 0.65, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('⚡', storm.screenX, storm.y + storm.radius * 0.75);
  ctx.restore();
}

function drawBird(ctx, bird) {
  const flap = Math.sin(bird.phase) * 7;
  ctx.strokeStyle = PALETTE.bird;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bird.screenX - 12, bird.y + flap);
  ctx.quadraticCurveTo(bird.screenX - 4, bird.y - 4, bird.screenX, bird.y);
  ctx.quadraticCurveTo(bird.screenX + 4, bird.y - 4, bird.screenX + 12, bird.y + flap);
  ctx.stroke();
}

function drawBalloon(ctx, balloon, time) {
  const sway = Math.sin(balloon.phase + time * 0.5) * 4;
  const x = balloon.screenX + sway;
  ctx.fillStyle = PALETTE.balloon;
  ctx.beginPath();
  ctx.ellipse(x, balloon.y, balloon.radius, balloon.radius * 1.15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(x, balloon.y - 4, balloon.radius * 0.55, balloon.radius * 0.7, 0, Math.PI, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#5a3a22';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x - 8, balloon.y + balloon.radius * 0.9);
  ctx.lineTo(x - 5, balloon.y + balloon.radius + 14);
  ctx.moveTo(x + 8, balloon.y + balloon.radius * 0.9);
  ctx.lineTo(x + 5, balloon.y + balloon.radius + 14);
  ctx.stroke();
  ctx.fillStyle = PALETTE.balloonBasket;
  ctx.fillRect(x - 6, balloon.y + balloon.radius + 13, 12, 9);
}

function drawPlane(ctx, plane, time, boosting) {
  ctx.save();
  ctx.translate(CONFIG.planeX, plane.y);
  ctx.rotate(plane.pitch);
  ctx.scale(1.3, 1.3);

  if (boosting) {
    const flame = 26 + Math.sin(time * 40) * 8;
    ctx.fillStyle = '#ff9f1c';
    ctx.beginPath();
    ctx.moveTo(-26, -5);
    ctx.lineTo(-26 - flame, 0);
    ctx.lineTo(-26, 5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(-26, -3);
    ctx.lineTo(-26 - flame * 0.55, 0);
    ctx.lineTo(-26, 3);
    ctx.closePath();
    ctx.fill();
  }

  // Tail wing, main wing, fuselage, glass, propeller.
  ctx.fillStyle = PALETTE.planeWing;
  ctx.beginPath();
  ctx.moveTo(-24, -4);
  ctx.lineTo(-34, -16);
  ctx.lineTo(-26, -16);
  ctx.lineTo(-16, -5);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = PALETTE.planeWing;
  ctx.beginPath();
  ctx.moveTo(-6, -2);
  ctx.lineTo(4, -20);
  ctx.lineTo(14, -20);
  ctx.lineTo(8, -2);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = PALETTE.planeBody;
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = PALETTE.planeGlass;
  ctx.beginPath();
  ctx.ellipse(10, -3, 8, 5, -0.15, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#7a4a2b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(24, -8);
  ctx.lineTo(24, 8);
  ctx.stroke();
  const propAngle = time * 30;
  ctx.strokeStyle = 'rgba(60, 40, 30, 0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(26 + Math.cos(propAngle) * 11, Math.sin(propAngle) * 11);
  ctx.lineTo(26 - Math.cos(propAngle) * 11, -Math.sin(propAngle) * 11);
  ctx.stroke();

  ctx.fillStyle = '#2e2a33';
  ctx.font = 'bold 9px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SKY', -2, 3);
  ctx.restore();
}

function drawPanel(ctx, x, y, width, height) {
  ctx.fillStyle = PALETTE.hudPanel;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 209, 102, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function drawDial(ctx, cx, cy, radius, fraction, label, value, danger) {
  ctx.save();
  ctx.fillStyle = PALETTE.hudPanel;
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = danger ? PALETTE.hudDanger : PALETTE.hudAccent;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, Math.PI * 0.75, Math.PI * 0.75 + Math.PI * 1.5 * fraction);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 243, 214, 0.25)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, Math.PI * 0.75 + Math.PI * 1.5 * fraction, Math.PI * 2.25);
  ctx.stroke();
  ctx.fillStyle = PALETTE.hudText;
  ctx.textAlign = 'center';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(value, cx, cy + 2);
  ctx.font = '11px sans-serif';
  ctx.fillStyle = PALETTE.hudAccent;
  ctx.fillText(label, cx, cy + 18);
  ctx.restore();
}

function drawHud(ctx, game, plane, time) {
  const speedKnots = Math.round(plane.speed * 1.9);
  const altitude = Math.max(0, Math.round((groundHeightAt(game.world.distance, game.world.seed) - plane.y) * 1.6));
  const heading = Math.round(90 + plane.pitch * 57);

  // Top-left: score, deliveries, distance.
  drawPanel(ctx, 14, 12, 218, 74);
  ctx.fillStyle = PALETTE.hudText;
  ctx.textAlign = 'left';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`SCORE ${game.score}`, 26, 38);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = PALETTE.hudAccent;
  ctx.fillText(`📦 delivered ${game.delivered}   •   ${Math.floor(game.world.distance / 10)} m`, 26, 60);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = '13px sans-serif';
  ctx.fillText(`parcels on board ${game.packages}`, 26, 76);

  // Top-centre: heading compass and wind.
  drawPanel(ctx, CONFIG.viewWidth / 2 - 110, 12, 220, 40);
  ctx.fillStyle = PALETTE.hudText;
  ctx.textAlign = 'center';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(`HDG ${heading}°`, CONFIG.viewWidth / 2, 30);
  ctx.font = '12px sans-serif';
  ctx.fillStyle = game.world.wind > 0 ? PALETTE.hudAccent : PALETTE.hudText;
  const windArrow = game.world.wind >= 0 ? '→' : '←';
  ctx.fillText(`wind ${windArrow} ${Math.abs(Math.round(game.world.wind))}`, CONFIG.viewWidth / 2, 46);

  // Top-right: fuel bar and lives.
  drawPanel(ctx, CONFIG.viewWidth - 232, 12, 218, 74);
  ctx.fillStyle = PALETTE.hudText;
  ctx.textAlign = 'left';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('FUEL', CONFIG.viewWidth - 220, 32);
  const fuelWidth = 150;
  const fuelFraction = Math.max(0, plane.fuel / CONFIG.maxFuel);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(CONFIG.viewWidth - 220, 40, fuelWidth, 12);
  ctx.fillStyle = fuelFraction < 0.25 ? PALETTE.hudDanger : PALETTE.hudGood;
  ctx.fillRect(CONFIG.viewWidth - 220, 40, fuelWidth * fuelFraction, 12);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = '12px sans-serif';
  ctx.fillText(`${Math.round(plane.fuel)}%`, CONFIG.viewWidth - 64, 51);
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('LIVES ', CONFIG.viewWidth - 220, 72);
  for (let i = 0; i < CONFIG.startLives; i++) {
    ctx.fillStyle = i < plane.lives ? PALETTE.hudAccent : 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    ctx.arc(CONFIG.viewWidth - 168 + i * 22, 68, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  // Bottom dials: speed and altitude.
  const speedFraction = (plane.speed - CONFIG.minSpeed) / (CONFIG.boostSpeed - CONFIG.minSpeed);
  drawDial(ctx, 62, CONFIG.viewHeight - 62, 34, Math.max(0, Math.min(1, speedFraction)), 'SPEED', `${speedKnots}`, plane.speed > CONFIG.maxSpeed);
  drawDial(ctx, CONFIG.viewWidth - 62, CONFIG.viewHeight - 62, 34, Math.min(1, altitude / 900), 'ALTITUDE', `${altitude}`, false);

  // Centre message, outlined so it reads over clouds and sky alike.
  if (game.world.messageTimer > 0) {
    ctx.textAlign = 'center';
    ctx.font = 'bold 22px sans-serif';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(20, 12, 40, 0.85)';
    ctx.strokeText(game.world.message, CONFIG.viewWidth / 2, 118);
    ctx.fillStyle = PALETTE.hudText;
    ctx.fillText(game.world.message, CONFIG.viewWidth / 2, 118);
  }

  // Low fuel warning.
  if (plane.fuel < 25 && Math.floor(time * 2.5) % 2 === 0) {
    ctx.fillStyle = PALETTE.hudDanger;
    ctx.textAlign = 'center';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('⚠ LOW FUEL — fly through a ring!', CONFIG.viewWidth / 2, 150);
  }
}

function drawTitle(ctx, game, time) {
  ctx.fillStyle = 'rgba(20, 12, 40, 0.45)';
  ctx.fillRect(0, 0, CONFIG.viewWidth, CONFIG.viewHeight);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('SKY COURIER', CONFIG.viewWidth / 2, 150);
  ctx.fillStyle = PALETTE.hudAccent;
  ctx.font = 'bold 21px sans-serif';
  ctx.fillText('Fly the rings. Drop the parcels. Mind the storms.', CONFIG.viewWidth / 2, 186);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = '16px sans-serif';
  ctx.fillText('↑ / ↓  or  W / S — climb and dive      ← / → — throttle', CONFIG.viewWidth / 2, 250);
  ctx.fillText('SPACE — boost      D — drop parcel over a green pad', CONFIG.viewWidth / 2, 276);
  ctx.fillText('Mouse — steer toward the pointer      P — pause      M — mute', CONFIG.viewWidth / 2, 302);
  ctx.fillStyle = PALETTE.hudAccent;
  ctx.font = 'bold 22px sans-serif';
  const blink = Math.floor(time * 1.6) % 2 === 0;
  if (blink) ctx.fillText('Press ENTER or click to take off', CONFIG.viewWidth / 2, 356);
  ctx.fillStyle = 'rgba(255, 243, 214, 0.8)';
  ctx.font = '13px sans-serif';
  ctx.fillText('Rings refill fuel · deliveries pay 250 · storms, birds and balloons cost a life', CONFIG.viewWidth / 2, 396);
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(20, 12, 40, 0.55)';
  ctx.fillRect(0, 0, CONFIG.viewWidth, CONFIG.viewHeight);
  ctx.fillStyle = PALETTE.hudText;
  ctx.textAlign = 'center';
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText('PAUSED', CONFIG.viewWidth / 2, CONFIG.viewHeight / 2 - 8);
  ctx.font = '17px sans-serif';
  ctx.fillText('Press P to keep flying', CONFIG.viewWidth / 2, CONFIG.viewHeight / 2 + 28);
}

function drawGameOver(ctx, game, time) {
  ctx.fillStyle = 'rgba(20, 12, 40, 0.6)';
  ctx.fillRect(0, 0, CONFIG.viewWidth, CONFIG.viewHeight);
  ctx.fillStyle = PALETTE.hudText;
  ctx.textAlign = 'center';
  ctx.font = 'bold 46px sans-serif';
  ctx.fillText('FLIGHT OVER', CONFIG.viewWidth / 2, 140);
  ctx.font = 'bold 30px sans-serif';
  ctx.fillStyle = PALETTE.hudAccent;
  ctx.fillText(`SCORE ${game.score}`, CONFIG.viewWidth / 2, 196);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = '19px sans-serif';
  ctx.fillText(`Parcels delivered: ${game.delivered}    •    Distance: ${Math.floor(game.world.distance / 10)} m`, CONFIG.viewWidth / 2, 236);
  ctx.fillText(`Rings flown: ${game.ringsPassed}    •    Best score: ${game.best}`, CONFIG.viewWidth / 2, 266);
  ctx.fillStyle = PALETTE.hudAccent;
  ctx.font = 'bold 21px sans-serif';
  const blink = Math.floor(time * 1.6) % 2 === 0;
  if (blink) ctx.fillText('Press R to fly again', CONFIG.viewWidth / 2, 322);
}

export function render(ctx, game, time) {
  const { world, plane } = game;
  drawSky(ctx, time);
  for (const cloud of world.clouds) drawCloud(ctx, cloud.x, cloud.y, cloud.scale, true);
  drawMountains(ctx, world);
  drawTerrain(ctx, world);

  for (const drop of world.drops) {
    drop.screenX = screenXOf(world, drop.x);
    drop.groundY = groundHeightAt(drop.x, world.seed);
    if (drop.screenX > -120 && drop.screenX < CONFIG.viewWidth + 120) drawDropPad(ctx, drop);
  }
  for (const ring of world.rings) {
    ring.screenX = screenXOf(world, ring.x);
    if (ring.screenX > -120 && ring.screenX < CONFIG.viewWidth + 120) drawRing(ctx, ring, time);
  }
  for (const storm of world.storms) {
    storm.screenX = screenXOf(world, storm.x);
    if (storm.screenX > -120 && storm.screenX < CONFIG.viewWidth + 120) drawStorm(ctx, storm, time);
  }
  for (const bird of world.birds) {
    bird.screenX = screenXOf(world, bird.x);
    if (bird.screenX > -60 && bird.screenX < CONFIG.viewWidth + 60) drawBird(ctx, bird);
  }
  for (const balloon of world.balloons) {
    balloon.screenX = screenXOf(world, balloon.x);
    if (balloon.screenX > -80 && balloon.screenX < CONFIG.viewWidth + 80) drawBalloon(ctx, balloon, time);
  }

  if (game.phase === 'playing' || game.phase === 'paused') {
    const blink = plane.invulnerable > 0 && Math.floor(time * 12) % 2 === 0;
    if (!blink) drawPlane(ctx, plane, time, plane.boosting);
  } else if (game.phase === 'title') {
    drawPlane(ctx, { y: groundHeightAt(world.distance, world.seed) - 12, pitch: 0 }, time, false);
  }

  if (game.phase === 'playing' || game.phase === 'paused') drawHud(ctx, game, plane, time);
  if (game.phase === 'title') drawTitle(ctx, game, time);
  if (game.phase === 'paused') drawPaused(ctx);
  if (game.phase === 'gameover') drawGameOver(ctx, game, time);
}
