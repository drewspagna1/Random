# Module 09: render

**Status:** [ ] todo

## Purpose
Draw the full game frame to a Canvas 2D context.
Reads game state, draws everything, returns void. No logic here.

## Dependencies
- Module 01: `GameState`, `TileKind`
- All state shapes (read-only)

## Files
- `src/render/render.ts`
- `src/render/colors.ts` — color constants

## Exports / Interface

```ts
export function renderFrame(state: GameState, ctx: CanvasRenderingContext2D): void;
```

## Drawing order (painter's algorithm)
1. Clear canvas
2. Draw tile grid
3. Draw collectible items
4. Draw enemies
5. Draw player
6. Draw HUD (HP, inventory slots)
7. If phase = 'win' or 'lose': draw overlay

## Tile visual style
Blocky, flat colors — no sprites for first playable. Add sprites later.

| Tile | Color |
|---|---|
| wall | #2a2a2a |
| floor | #c8b89a (beige carpet) |
| desk | #8b6914 (wood brown) |
| elevator | #ffd700 (gold — it's the way out) |

## Player
- Filled circle, radius 12px, color `#3a8fd1` (blue shirt)
- Small direction indicator (line from center toward facing direction)

## Enemies
- Filled square (tile-sized minus 4px margin), color `#c0392b` (angry red)
- Label: "HR" in white, centered

## Collectibles
- Small circle, 8px radius
- Stapler: `#7f8c8d`
- Hot coffee: `#e67e22`

## HUD
- Top-left: "HP: X / Y" in white
- Below HP: two inventory boxes showing item name or "empty"
- Bottom-left: last 3 log messages in small italic text

## Win/Lose overlay
- Semi-transparent black rectangle over canvas
- Win: "EXTRACTED. You're free. For now." in gold, "Try Again" button
- Lose: "PERFORMANCE REVIEW FAILED." in red, "Try Again" button

## Implementation steps
- [ ] Write `colors.ts` constants
- [ ] `renderFrame`: clear → tiles → collectibles → enemies → player → HUD → overlay
- [ ] Each section is a private helper function
- [ ] "Try Again" button is drawn on canvas — click detection in game_loop module

## Tests
None automated. Verified manually.

## Verification
- Manual: all elements appear, colors match spec
- Win overlay appears when phase = 'win'
- Lose overlay appears when phase = 'lose'
