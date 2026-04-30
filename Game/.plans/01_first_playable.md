# Plan: First Playable

## Goal
A complete, winnable run of Office Dungeon Extraction in a single browser tab.
No meta-progression, no persistence, no audio, no procedural generation.

## First playable loop
1. Game loads with a fixed map of the 4th floor, Vaultex Mutual Tower.
2. Player spawns at a desk cluster near the center.
3. Player moves tile-by-tile using arrow keys or WASD.
4. A Stapler and a Hot Coffee are placed on the map as collectibles.
5. One enemy (a Hostile HR Rep) patrols a fixed path.
6. Player can pick up items by walking over them.
7. Player can use an item (space bar) to deal damage or apply an effect.
8. If the HR Rep reaches the player, the player loses 1 HP (starts with 3).
9. The Extraction Elevator is in the top-right corner.
10. Walking into the elevator tile wins the run.
11. HP reaching 0 = lose screen. Reaching elevator = win screen.
12. Either screen has a "Try Again" button that resets all state.

## Modules (in dependency order)

| # | Module | Status |
|---|---|---|
| 01 | game_state (types + initial state) | [ ] todo |
| 02 | map (fixed tile grid + collision) | [ ] todo |
| 03 | player (position, HP, inventory) | [ ] todo |
| 04 | input (key → action mapping) | [ ] todo |
| 05 | items (pickup, use, effects) | [ ] todo |
| 06 | enemy (patrol AI, collision) | [ ] todo |
| 07 | combat (damage resolution) | [ ] todo |
| 08 | win_lose (condition checks) | [ ] todo |
| 09 | render (canvas draw pass) | [ ] todo |
| 10 | game_loop (RAF loop, wiring) | [ ] todo |

## Explicit non-goals for this build
- No procedural map generation
- No meta-progression
- No save/load
- No audio
- No multiple floors
- No minibosses
- No multiple enemy factions
- No inventory beyond 1–2 item slots
