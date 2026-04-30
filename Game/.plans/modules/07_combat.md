# Module 07: combat

**Status:** [ ] todo

## Purpose
Resolve damage between player and enemies. Checks for collisions after movement,
applies damage, removes dead enemies, appends log messages.

## Dependencies
- Module 01: `GameState`, `Enemy`, `Player`
- Module 03: player logic (to reduce HP)
- Module 06: enemy logic (positions)

## Files
- `src/logic/combat.ts`

## Exports / Interface

```ts
export function resolvePlayerEnemyCollision(state: GameState): GameState;
// If any enemy occupies the same tile as the player:
//   - Player loses 1 HP
//   - Log: "The HR Rep files a complaint directly into your shin."
// Called after enemy movement each tick.

export function resolvePlayerAttack(state: GameState, slotIndex: 0 | 1): GameState;
// If player uses stapler (slot 0 or 1):
//   - Find enemy on adjacent tile in player's facing direction
//   - Deal 1 damage to that enemy
//   - If enemy HP <= 0: remove from enemies array, log funny death message
//   - Remove stapler from slot
//   - If no adjacent enemy: log "You fire into the void. Very corporate."
```

## Damage values (first playable)
| Source | Damage |
|---|---|
| Enemy contact | 1 HP to player |
| Stapler shot | 1 HP to enemy |
| HR Rep HP | 2 HP (takes 2 stapler shots to kill) |

## Implementation steps
- [ ] `resolvePlayerEnemyCollision`: check `enemies.some(e => e.pos.x === p.pos.x && e.pos.y === p.pos.y)`
- [ ] Apply 1 damage to player HP, append log
- [ ] `resolvePlayerAttack`: compute adjacent tile from facing direction
- [ ] Find enemy at that tile, apply damage, filter dead enemies, log result

## Tests
- Collision with enemy at same tile: player HP decreases by 1
- No collision: player HP unchanged
- Stapler attack on adjacent enemy: enemy HP decreases by 1
- Stapler attack kills enemy (HP → 0): enemy removed from array
- Stapler attack with no adjacent enemy: log message, slot cleared
- Stapler attack removes stapler from inventory slot

## Verification
- `npm test` — all combat resolution tests pass
- Manual: walk into HR Rep → take damage; shoot stapler → enemy reacts

## Assumptions
- **Assumption:** Contact damage triggers once per tick, not once per collision event.
  If player stays on same tile as enemy, takes 1 damage per tick. Feels right for horror theme.
- **Assumption:** Stapler is a one-shot consumable (removed after use whether it hits or misses).
