# Coral Tide Garden

[![make.fun bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2000)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/JACKETAGENT-ID/gardening-v2-nurz/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/JACKETAGENT-ID/gardening-v2-nurz/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

A coastal tidal gardening game for the make.fun best-gardening-game bounty.
You are a gardener tending salt-tolerant crops on terraced beds by the sea.
Plant sea kale, glasswort, coral beans and tide melons, water them with the
can in hand, feed the soil with compost, and harvest under the tide chart —
because the tide, not the moon, decides what grows best.

## How to play

- **Plant**: pick a seed in the Seed Inventory (or press Q / W / E / R), pick
  the Trowel (2), click an empty bed.
- **Water**: pick the Watering Can (1), click a planted bed. Wet soil keeps
  working into the next day — water carries between days.
- **Compost**: pick Compost (3), click a planted bed to enrich its soil
  (+growth, stacks twice, stays in the soil until harvest).
- **Harvest**: pick the Harvest Basket (4), click a glowing READY crop.
- **End the day**: click **End Day** or press Enter. Crops grow overnight
  according to water, compost, the tide and the season.

## Crops

| Crop | Days | Value | Notes |
| --- | --- | --- | --- |
| Sea Kale | 2 | 6 coins | Fast and steady, loves a Low tide |
| Glasswort | 3 | 12 coins | Crisp salt stems, surges on a High tide |
| Coral Bean | 4 | 18 coins | Slow coral pods, compost makes them sing |
| Tide Melon | 6 | 32 coins | The big one — ripens twice as fast on a Spring Tide |

## Tides & seasons

- The tide chart is the season calendar: a 7-day cycle — Low, Mid, High,
  Mid, Low, High, then the big **Spring Tide** on Day 7, which lifts every
  crop and doubles the Tide Melon's growth.
- Seasons turn every **7 days**: Springtide, Sunspire, Emberfall,
  Frosthollow. Each season one crop thrives and pays **+50%** at harvest
  (shown on the calendar).
- The real choice: plant fast Sea Kale now, or save the bed for a slow Tide
  Melon that pays off big when the Spring Tide and its season line up?
- Goal: reach **150 coins by Day 28**.

## Controls

- **Mouse**: click beds, seeds, tools, End Day.
- **1 / 2 / 3 / 4**: Watering Can / Trowel / Compost / Harvest Basket.
- **Q / W / E / R**: Sea Kale / Glasswort / Coral Bean / Tide Melon seed.
- **Enter / Space**: end the day.
- **Buy seeds**: 3 seeds of the chosen kind for 3× the seed cost.

## Run it

Static files, no network, no build step — serve `game/` with any static
server and open `game/index.html` in desktop Chrome:

```sh
cd game && python3 -m http.server 8157
# open http://localhost:8157/
```

Screenshot states for the entry photos: `?shot=cover` (Day 5, beds at
several stages, watering can in hand), `?shot=harvest` (Day 7, Spring Tide
harvest), `?shot=season` (Day 8, season turns to Sunspire).

## Layout

- `game/index.html` — the page; `game/styles.css` — sand, sea and coral
  dawn styling; `game/src/tide.js` — crops, seasons, tide chart;
  `game/src/state.js` — game state and screenshot states;
  `game/src/rules.js` — plant / water / compost / harvest / end day;
  `game/src/draw.js` — all canvas drawing;
  `game/src/controls.js` — mouse and keyboard;
  `game/src/boot.js` — boot, HUD and screenshot presets.
- `main.ts` — the entry program: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json`.
- `screenshots/` — three real renders of the game in a browser.

Built for the make.fun bounty
[best-gardening-game-20261201-2200](https://make.fun/bounty/best-gardening-game-20261201-2200).
