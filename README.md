# The Keeper's Last Light

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/ClaraDash/keepers-last-light/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/ClaraDash/keepers-last-light/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

An original point-and-click mystery, built for the [make.fun best point-and-click game bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

Mira, keeper of a lighthouse on a rocky point, must relight the great lamp
before the supply boat comes in at dusk. The scene is painted entirely in
canvas: a dusk sea through the round window, stone walls, a wooden floor, the
brass lamp, a sea chart, a supply chest, Mira herself, and her cat Soot.

## How to play

Serve the game folder with any static server and open it in desktop Chrome:

```sh
cd game
python3 -m http.server 8080
# open http://localhost:8080/
```

Click a hotspot, or press Tab to move between them and Enter to use one.
Keys 1–3 pick an item from your pack, Esc puts it away, R starts over.

The story, in order: read the sea chart, use the brass key on the supply
chest, take the oil can, oil the lamp, and strike a match on it. Wrong-order
uses are refused with a line from Mira — she remembers what you have done.

## Files

- `game/index.html` — the page; `game/style.css` — its chrome.
- `game/src/config.js` — palette, hotspots, items, dialogue.
- `game/src/random.js` — the seeded generator that keeps every frame identical.
- `game/src/world.js` — story state and the puzzle rules.
- `game/src/render.js` — all canvas painting.
- `game/src/input.js` — mouse and keyboard.
- `game/src/shots.js` — the `?shot=start|play|end` staging for screenshots.
- `game/src/main.js` — boot and game loop.
- `main.ts` — the make.fun hand-in program (Node 22, standard library only).
- `screenshots/` — three real renders of the game, taken in headless Chrome.

## License

MIT — see `LICENSE`.
