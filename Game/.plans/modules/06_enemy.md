# Module 06: enemy

**Status:** [ ] todo

## Purpose
Pure logic for enemy patrol movement. One enemy type for first playable: the HR Rep.
Enemies move on a fixed tick interval along a looping patrol path.

## Dependencies
- Module 01: `Enemy`, `GameState`, `Vec2`
- Module 02: `isWalkable`

## Files
- `src/logic/enemy.ts`

## Exports / Interface

```ts
export const ENEMY_MOVE_INTERVAL = 8; // ticks between enemy moves

export function tickEnemies(state: GameState): GameState;
// Called each game tick. Moves each enemy that has ticksUntilMove === 0.
// Advances patrol index (loops). Resets ticksUntilMove to ENEMY_MOVE_INTERVAL.
// Does not handle combat — that's combat module's job.
```

## Patrol behavior
- Enemy follows `patrolPath` in order, wrapping around.
- If next patrol tile is not walkable (shouldn't happen with hand-authored paths, but guard anyway), skip move.
- Enemy moves one tile per interval.

## Implementation steps
- [ ] `tickEnemies`: iterate enemies, decrement `ticksUntilMove`
- [ ] When `ticksUntilMove` hits 0: move to `patrolPath[patrolIndex]`, advance index mod path length, reset timer
- [ ] Return new state with updated enemies array (no mutation)

## Tests
- Enemy does not move when `ticksUntilMove > 0`
- Enemy moves to next patrol position when `ticksUntilMove === 0`
- Patrol index wraps around at end of path
- Enemy with single-tile path stays in place

## Verification
- `npm test` — patrol logic tests pass
- Manual: enemy visibly patrols in browser

## Assumptions
- **Assumption:** Enemy does not path-find. Patrol path is hand-authored and guaranteed walkable.
- **Assumption:** Multiple enemies would each have their own timer — handled correctly since we map over the array.
