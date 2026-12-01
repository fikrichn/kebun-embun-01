# KEBUN EMBUN — Panen Sebelum Badai

[![make.fun competition](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/fikrichn/kebun-embun-01/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/fikrichn/kebun-embun-01/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

An original gardening game for the [make.fun best gardening game bounty](https://make.fun/c/best-gardening-game-20261201-2200).

Nara, a young gardener in Desa Embun, has 7 days before the season storm
arrives. Plant, water and harvest as much as you can before day 7 — whatever
is still in the ground when the storm comes is lost.

Six beds, five crops on different schedules: Cabai (2 days, 12 coins),
Wortel (2 days, 10 coins), Tomat (3 days, 18 coins), Bunga Matahari
(3 days, 15 coins) and Jagung (4 days, 25 coins). Every crop shows five
visible growth stages, from seed to ready. A watering can holds 10 pours —
refill it at the well — and a plant that goes a day without water wilts.
Seeded caterpillars crawl in overnight: click to shoo them, or the plant
loses a growth stage. Three daily orders on the board pay bonus coins and
stars. Coins buy seeds and two upgrades: a big can (15 pours) and fertilizer
(one day faster). Sleep (Space) to end the day — plants grow overnight —
and on day 7 the storm arrives. Final score: coins + stars.

## How to play

- Click a bed to plant / water / harvest, depending on the active tool
- Click the well to refill the can, click a caterpillar to shoo it
- Click a seed row to pick it, its Beli button to buy more; click a harvest
  row to sell one; click an order card to deliver it
- 1–5 pick a seed — Q watering can — E fertilizer — H hand tool
- Space sleep (next day) — P pause — M mute — R restart
- Open `game/index.html` from any static server (or `node serve.ts`,
  then http://localhost:8080) and play offline in desktop Chrome.

## Files

- `game/` — the game itself, plain static files, no build step
  - `src/config.js` — every tuning number and the layout
  - `src/random.js` — seeded RNG (mulberry32), deterministic runs
  - `src/state.js` — game state, orders, growth, wilting, days
  - `src/input.js` — keyboard and mouse
  - `src/render.js` — all canvas drawing
  - `src/audio.js` — WebAudio synth effects, no audio files
  - `src/shots.js` — the four screenshot moments (`?shot=`)
  - `src/main.js` — boot and game loop
- `screenshots/` — four real renders of the game
- `main.ts` — the hand-in program (Node 22, writes `/output`)
