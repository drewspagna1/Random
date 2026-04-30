# Module 08: win_lose

**Status:** [ ] todo

## Purpose
Check win and lose conditions each tick. Returns updated `GamePhase`.
Pure function, no side effects.

## Dependencies
- Module 01: `GameState`, `GamePhase`

## Files
- `src/logic/winLose.ts`

## Exports / Interface

```ts
export function checkWinLose(state: GameState): GameState;
// - If player.hp <= 0: return state with phase = 'lose'
// - Else if player is on the elevator tile: return state with phase = 'win'
// - Else: return state unchanged
// Called after all other logic each tick.
```

## Win condition
Player tile is `elevator` type (top-right corner of map: (19, 0)).

## Lose condition
`player.hp <= 0`

## Implementation steps
- [ ] Check HP first (die before you can win on same tick)
- [ ] Check tile type of player position
- [ ] Return cloned state with updated phase

## Tests
- HP = 0: phase becomes 'lose'
- HP = 1, player on elevator tile: phase becomes 'win'
- HP = 0, player on elevator tile: phase becomes 'lose' (death takes priority)
- HP > 0, player not on elevator: phase unchanged

## Verification
- `npm test` — condition tests pass
- Manual: walk to elevator → win screen; take enough damage → lose screen
