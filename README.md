# Glass Harbor

[![make.fun competition](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/muhammadaldy198/glass-harbor-1518/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/muhammadaldy198/glass-harbor-1518/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

**Wake 9 Lighthouses in 60 days.**

Nine lighthouse worlds keep the Glass Reach navigable, and five of them have
gone dark. You are the keeper of the little ship *Kestrel*, already on day 37
of the expedition with four lights burning. Plot routes between named
planets, weigh fuel against detours, scan for answers, land the rover on
glass ice, refit at Silent Dock — and relight every lighthouse before day 60.

## Play

Serve the `game/` folder with any static file server and open `index.html`
in a desktop browser. No network, no build step.

- **1 Explore** — WASD / arrows thrust, mouse aims, SPACE sends a scan ring
  that answers with what it crosses, E lands or wakes a lighthouse, click a
  planet to plot its route (distance, fuel, days and a SAFE / TIGHT verdict).
- **2 Atlas** — the whole sector chart: all nine worlds, six sites, the lit
  chain, contracts, and a route decision (direct burn vs. via Glass Reef).
- **3 Surface** — drive the rover across Vesperine's ice past choir crystals
  and the ruin of the keepers, to the dark beacon.
- **4 Harbor** — Silent Dock: services, repairs and six refit cards to buy
  with the Alloy and Data your discoveries earn.

Fuel, oxygen, hull, Data, Alloy, the calendar and the light count are always
on screen, and every find lands in the discovery log with its day.

## Layout

- `main.ts` — entry program: copies `game/` and `screenshots/` to the output
  directory and writes `dossier.json` via `vendor/makefun-game.ts`.
- `game/index.html`, `game/style.css` — page shell.
- `game/src/world.js` — planets, sites, contracts, refits, the starting log.
- `game/src/state.js` — expedition rules: route maths, scanning, waking
  lighthouses, collecting sites, buying refits, physics.
- `game/src/render.js` — canvas drawing for the four views.
- `game/src/input.js` — keyboard and mouse.
- `game/src/main.js` — bootstrap and frame loop.
- `screenshots/` — real renders of the game.

## License

MIT — see [LICENSE](LICENSE).
