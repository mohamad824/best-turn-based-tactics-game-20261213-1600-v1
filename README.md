# Emberline Tactics

[![make.fun competition](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/mohamad824/best-turn-based-tactics-game-20261213-1600-v1/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/mohamad824/best-turn-based-tactics-game-20261213-1600-v1/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)

**Four lantern-wardens. One flooded causeway at dusk. Three tides of wraiths.**

Emberline Tactics is a complete turn-based tactics game on an 11×8 hex causeway.
Sella the Lantern Keeper, Bram the Harpooner, Pippa the Ember Alchemist and Nox the
Tide Runner hold the emberline against Husk Brutes, Mist Archers and exploding Vent
Crawlers across three hand-built waves. Every shot is previewed honestly before you
commit, every miss explains itself, and between waves you draft a relic that bends
the rules of the next battle.

## How to play

Serve the `game/` folder with any static file server and open it in a browser, or
open `game/index.html` directly:

```sh
python3 -m http.server --directory game 8000
# then visit localhost:8000 in your browser
```

Add `?seed=anything` for a different deterministic battle; the same seed always
replays the same rolls.

## Controls

- **Click** a hero to select — amber hexes are movement (with path + terrain-cost
  preview), coral hexes are the armed ability's range.
- **Aim** at a wraith to open the damage forecast; **click again / Enter** to strike,
  **Esc** to cancel.
- **1–4** arm abilities, **Tab** cycles heroes, **Space** ends the turn.
- **WASD / arrows** move the cursor, **Enter** confirms. Undo-move and Wait buttons
  sit under the board; sound is synthesized live (mutable).

## Systems

- **Hex grid + terrain that matters** — causeway stone, shallow water (slow, exposed),
  reed cover (+20% evasion, +1 defense, softens shots through it), lantern perches
  (+1 range, +10% hit), ember vents (burning ground you can ignite or drag foes
  onto), broken arches (impassable, block line of sight).
- **Honest damage forecast** — hit %, damage range, crit %, counterattack warning and
  every terrain/aura/flank modifier listed before you commit; misses report their
  reason ("MISS — reed cover").
- **Abilities that combine** — mark a brute so everyone hits it harder, harpoon-drag
  an archer into a vent or the shallows, ignite a vent under a cluster, splash-burn
  neighbours, flank for backstab damage, and fight inside Sella's lantern aura.
- **Enemy brains with telegraphs** — brutes advance, archers kite into cover and
  telegraph their shots with red dashes during the enemy phase, crawlers rush your
  line because dying next to you is the plan (they explode).
- **Turn-order strip** with initiative, acted dimming and HP; objective panel with
  wraiths remaining and turn count; battle log narrating every event.
- **Three waves that end** — victory screen with S/A/B/C grade, turns, wardens
  standing and damage dealt; defeat screen with retry; between waves, draft 1 of 3
  relics (Swift Boots, Wide Lantern, Piercing Harpoon, Ember Heart, Tide Charm,
  Warden's Oath).
- **Feel** — painterly canvas dusk: indigo water, amber lantern halos, coral wraiths,
  drifting embers, floating damage numbers, crit screen-shake, and a WebAudio synth
  for blips, thuds, whooshes and the victory chime. No audio or image files, no
  network references — pure ES modules, split into single-job files
  (`hex-grid.js`, `damage-forecast.js`, `enemy-ai.js`, `abilities-combo.js`, …).
