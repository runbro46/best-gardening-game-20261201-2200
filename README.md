[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/runbro46/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/runbro46/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

# Sprout Seasons

A complete, original gardening game for make.fun's [best gardening game bounty](https://make.fun/bounty/best-gardening-game-20261201-2200). One year in the garden: plant seeds, water them with the can, harvest when they are ready — and mind the seasons.

## How it plays

- **4 beds × 6 plots.** Move the gardener with arrow keys / WASD or the mouse. Click (or Space) uses the held tool on a plot; a mature crop is harvested first.
- **4 crops, 4 seasons.** Radish loves Spring, Carrot loves Summer, Pumpkin loves Autumn, Frostberry loves Winter. A crop sells for **double** in its loved season, so what you plant now is a real choice against what the season rewards.
- **Water carries between days.** A watered plot grows one step per day; a wet plot stays wet one extra day, then dries out. An unwatered plot does not grow.
- **Energy.** Planting, watering and harvesting each cost 1 energy; you get 20 a day. End the day (N) to rest, grow the crops and move to the next day.
- **28 days, 4 seasons.** The year ends after day 28; the game-over screen shows your final score (coins) and your best.

## Screens

- Score (coins) at the top, energy and the day in a corner, the season calendar (four chips with the year's day dots) at the top, and the seed + harvest inventory with the watering can in hand at the bottom.

## Layout

- `game/` — the playable game as static files: `index.html` plus `src/` (config, random, world, input, render, shots, main). No build step, no network requests.
- `screenshots/` — 3 real renders of the game's own code (garden, harvest, season).
- `main.ts` — copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.
- `vendor/makefun-game.ts` — the kit's library, unchanged.
- `serve.ts` — serves `game/` on http://localhost:8080 to play-test it.

## Run it

```
node serve.ts   # then open http://localhost:8080
```

Or hand it in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.
