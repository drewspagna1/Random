# Module 03: player

**Status:** [ ] todo

## Purpose
Pure logic for player movement, item pickup, and item use.
Produces a new player (or game state slice) — never mutates.

## Dependencies
- Module 01: `Player`, `Vec2`, `GameState`, `Item`, `InventorySlot`
- Module 02: `isWalkable`

## Files
- `src/logic/player.ts`

## Exports / Interface

```ts
export type Direction = 'up' | 'down' | 'left' | 'right';

export function movePlayer(
  state: GameState,
  dir: Direction
): GameState;
// Returns new state with updated player.pos and facing.
// No-ops if target tile is not walkable.

export function pickupItem(
  state: GameState,
  itemId: string
): GameState;
// Moves matching collectible into first empty inventory slot.
// No-ops if inventory is full or item not found.

export function useItem(
  state: GameState,
  slotIndex: 0 | 1
): GameState;
// Applies item effect, removes item from slot, appends to log.
// Effects resolved here for simple consumables (coffee = +1 HP).
// Stapler effect: dealt in combat module, so useItem for stapler
// sets a flag or is handled via combat. For now: stapler adds
// a log message only (combat module handles damage).
```

## Implementation steps
- [ ] `movePlayer`: compute target pos from dir, check `isWalkable`, return updated state
- [ ] `pickupItem`: find collectible by id, find first null slot, update state
- [ ] `useItem`: branch on item kind
  - `hot_coffee`: clamp hp+1 to maxHp, remove from slot, log "Drank the coffee. Burned tongue. Worth it."
  - `stapler`: log "Stapler readied." — actual damage via combat module

## Tests
- `movePlayer` into a wall: player position unchanged
- `movePlayer` into a floor tile: position updates, facing updates
- `pickupItem` with empty slot: item moves to slot 0
- `pickupItem` with full inventory: collectible remains, state unchanged
- `useItem` hot_coffee at 2/3 HP: HP becomes 3
- `useItem` hot_coffee at full HP: HP stays at 3 (clamped)
- `useItem` on empty slot: no-op

## Verification
- `npm test` — all player logic tests pass
- Manual: move player around map in browser, pick up item
