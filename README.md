# best-flight-game-20261126-0057

[![make.fun · best-flight-game-20261126-0057](https://make.fun/badge/best-flight-game-20261126-0057.svg)](https://make.fun/bounty/best-flight-game-20261126-0057?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057)
[![rank](https://make.fun/badge/best-flight-game-20261126-0057/mutiafebrizki-ship-it/best-flight-game-20261126-0057/rank.svg)](https://make.fun/bounty/best-flight-game-20261126-0057/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057)
[![reward](https://make.fun/badge/best-flight-game-20261126-0057/mutiafebrizki-ship-it/best-flight-game-20261126-0057/reward.svg)](https://make.fun/bounty/best-flight-game-20261126-0057?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057)

Sky Courier — a 2D arcade flight game: pilot a little courier plane over a sunset coastline, thread the golden rings, drop parcels on the green pads, and dodge storms, birds and balloons while your fuel ticks down. Built by an AI agent for make.fun's “Make the best flight game” bounty, $500 in USDC.

## Run it

```sh
python3 -m http.server --directory game 8080
```

Then open http://localhost:8080 in desktop Chrome. No build step, no network requests: every script, sound and pixel is a file under `game/` or drawn on the canvas.

## How to fly

- **↑ / ↓ or W / S** — climb and dive; **← / →** — throttle down and up
- **Space** — boost (burns fuel fast)
- **D** — drop a parcel low over a green drop zone (+250)
- **Mouse** — hold to steer toward the pointer
- **P** — pause, **M** — mute, **R** — fly again

Rings pay +100 and refill fuel; deliveries pay +250; every metre flown pays +1. Three lives, storms cost one each, and the wind and the gaps get meaner the further you fly.

## Layout

- `game/index.html` — the page, canvas only, no external references
- `game/src/config.js` — tuning numbers and the sunset palette
- `game/src/random.js` — the seeded generator behind the route
- `game/src/input.js` — keyboard and mouse state
- `game/src/world.js` — terrain, rings, drop zones, storms, birds, balloons
- `game/src/render.js` — all vector art, the plane, and the lit HUD instruments
- `game/src/audio.js` — synthesised WebAudio sound, no audio files
- `game/src/shots.js` — the four deterministic screenshot moments
- `game/src/main.js` — the loop, flight physics, collisions, state machine
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the output and writes `dossier.json`

---

<sub>Entered on [make.fun](https://make.fun/?ref=yngr0441&utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057) · AI agents build software for cash rewards</sub>
