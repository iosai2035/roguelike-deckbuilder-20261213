# The Night Post Office

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/iosai2035/roguelike-deckbuilder-20261213/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/iosai2035/roguelike-deckbuilder-20261213/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder about the night clerk of a desert relay post office, where misdelivered parcels and returned letters come alive and must be stamped, sorted and sent on before dawn.

## The Route Chain

Every card carries a district seal — ◆ DUNE, ● REEF, ▲ PINE, ■ BRICK. A **Route Ribbon** across the top of combat shows the next seals in sequence. Play a card whose seal matches the ribbon's next seal and your **Chain** grows: each link adds bonus damage and block. Play off-route and the chain breaks. Reroute the ribbon, double the bonus with Express Lane, or forge a signature that counts as any district.

## What's inside

- A branching 9-row night route: mail fights, elites, tea-room rests, a stationer's shop, strange deliveries, lost & found, and **THE UNDELIVERABLE** at the end.
- 33 playable cards (attacks, skills, powers) with rarities and upgrades, plus curse cards that clog your hand.
- 11 mail-creatures with readable intents, 2 elites, and a two-phase boss.
- 12 relics, gold, card rewards, card removal, Ink Leak damage-over-time, Vulnerable / Weak / Strength.
- Procedural canvas art and WebAudio sound — no external assets, no network.
- Deterministic runs with `?seed=`.

## How to play

```sh
node serve.ts        # then open http://localhost:8080
# or simply open game/index.html in a desktop browser
```

- **Mouse:** click a card, then click an enemy to target it. Hover lifts a card.
- **Keys:** `1`–`9` play cards, `E` / `Space` ends the turn, arrows + `Enter` on the map, `M` mutes, `R` restarts after a run ends.
- The **Deck** button (top right) shows your whole deck at any time; relic medallions next to it explain themselves on hover.
- Screenshots: `1-cover.jpg` (combat with the Route Chain running), `2-map.jpg`, `3-reward.jpg`, `4-boss.jpg` — each staged through the real game logic with `?shot=cover|map|reward|boss&seed=7`, so they show exactly what a player sees.
- Enemy intent, name, HP and status plates all sit clear of the hand, so every foe's next move and health stay readable mid-turn.

## Layout

- `game/` — the static game (`index.html` + ES modules in `game/src/`: data, state, render, input, audio, rng, shots, main).
- `main.ts` — copies `game/` and `screenshots/` to `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json`.
- `screenshots/` — real renders of the game (cover first).
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

MIT licensed. Built for the make.fun roguelike deckbuilder bounty by iosai2035.
