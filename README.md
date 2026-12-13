# 🏮 Emberdeck — Descent of the Lantern Keeper

A complete **roguelike deckbuilder** in plain static files. No build step, no
network, no dependencies — open `game/index.html` through any static server
(`node serve.ts`) and descend.

## The run

The Hollow Deep swallowed the dawn. You are the last Lantern Keeper, climbing
**15 floors** of branching rooms to face **The Hollow Warden**:

- 🗺 **Branching map** — battles, elites, campfires, the Wax Merchant, unknown
  events, treasure, and the boss on floor 15. Every route is a decision.
- 🂠 **Deckbuilding** — 30+ original cards (Attacks, Skills, Powers, a curse),
  drafted 1-of-3 after every victory, upgraded at campfires, thinned at the
  merchant. Draft for combinations: **Kindled** burns, **Cracked** amplifies,
  Draw + Energy plays whole hands.
- ⚔️ **Intent-driven combat** — every foe telegraphs its next move (attack,
  defend, buff, debuff) with exact numbers. Plan the turn before the hit lands.
- 🗝 **12 relics, 6 potions, 5 events, 4 starting blessings**, seeded runs,
  run stats and score, victory and death screens.
- 🎨 Hand-drawn SVG portraits, fanned hand with hover lift, floating damage
  numbers, screen shake, ember particles, and fully synthesised Web Audio
  sound + ambience. Keyboard play: `1–9` cards, `Space` end turn, `D` deck,
  `M` map, `H` help.

## Layout

| File | Job |
|---|---|
| `game/index.html` + `game/style.css` | page shell and the lantern-lit look |
| `game/src/cards.js` | the card library (live-number rules text) |
| `game/src/foes.js` | foes, move patterns, relics, potions, events |
| `game/src/state.js` | run engine: map, combat, rewards, shop, events |
| `game/src/render.js` | every screen, drawn from state |
| `game/src/art.js` | SVG portraits for keeper and foes |
| `game/src/audio.js` | synthesised SFX and ambience |
| `game/src/main.js` | input, keyboard, screenshot staging, `__GAME_STATE__` |
| `main.ts` | hands `game/` + `screenshots/` to `/output` with the dossier |
| `serve.ts` | local static server |

Screenshots are real renders of the game itself (`?shot=combat|map|reward|boss&seed=7`).

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/mekii69/emberdeck-hollow-deep/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/mekii69/emberdeck-hollow-deep/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

Entered in the make.fun bounty: https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600
