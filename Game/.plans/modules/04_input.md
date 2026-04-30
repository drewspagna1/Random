# Module 04: input

**Status:** [ ] todo

## Purpose
Map raw keyboard events to named game actions. No game logic here — just translation.
The game loop reads held actions and dispatches them to logic functions.

## Dependencies
None (pure mapping, no game state).

## Files
- `src/input/input.ts`

## Exports / Interface

```ts
export type Action =
  | 'move_up'
  | 'move_down'
  | 'move_left'
  | 'move_right'
  | 'use_slot_0'
  | 'use_slot_1';

export type InputState = Set<Action>;

// Call once on startup to attach listeners:
export function createInputHandler(): {
  getActions: () => InputState;
  destroy: () => void;  // removes listeners
};
```

## Key bindings

| Key | Action |
|---|---|
| ArrowUp / W | move_up |
| ArrowDown / S | move_down |
| ArrowLeft / A | move_left |
| ArrowRight / D | move_right |
| Space / Z | use_slot_0 |
| X | use_slot_1 |

## Implementation steps
- [ ] Create a `Set<Action>` for currently held keys
- [ ] `keydown` listener: map key to action, add to set
- [ ] `keyup` listener: map key to action, remove from set
- [ ] `getActions()` returns a snapshot (new Set) of current held actions
- [ ] `destroy()` removes both listeners

**Assumption:** Grid movement is turn-based: one move per keypress, not per frame held.
The game loop should consume a move action once per key-down event, not continuously.
To implement: track `justPressed` separately from `held`. On each tick, `justPressed` is
cleared after being consumed by logic.

## Tests
Input handler attaches to DOM — test by simulating KeyboardEvents if jsdom is available,
or skip automated tests and verify manually.

**Manual verification:**
- Open browser, press WASD/arrows → player moves
- Press Space → log message appears for slot 0 item

## Verification
- Manual test in browser
