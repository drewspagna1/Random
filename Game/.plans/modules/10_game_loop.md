# Module 10: game_loop

**Status:** [ ] todo

## Purpose
Wire together input, logic, and rendering into a 60fps requestAnimationFrame loop.
This is the only module with side effects and DOM access.

## Dependencies
- Module 01: `createInitialState`
- Module 02–08: all logic functions
- Module 09: `renderFrame`
- Module 04: `createInputHandler`

## Files
- `src/main.ts`

## Logic tick rate
- Render: every frame (~60fps)
- Logic tick: every frame, but movement is gated by input (one move per keypress)
- Enemy tick: every frame, but enemies only move every N ticks (see module 06)

## Game loop structure

```
init:
  state = createInitialState()
  input = createInputHandler()

each frame:
  if state.phase === 'playing':
    actions = input.getJustPressed()   // consumed once per frame
    if 'move_up' in actions: state = movePlayer(state, 'up')
    ... (other directions)
    if 'use_slot_0' in actions: state = resolvePlayerAttack(state, 0)
    if 'use_slot_1' in actions: state = resolvePlayerAttack(state, 1)
    state = checkCollectiblePickup(state)  // auto-pickup on same tile
    state = tickEnemies(state)             // advance enemy timers/movement
    state = resolvePlayerEnemyCollision(state)
    state = checkWinLose(state)
    state = { ...state, tick: state.tick + 1 }
  renderFrame(state, ctx)
  requestAnimationFrame(loop)
```

## Click handling (Try Again)
- On canvas click: if phase = 'win' or 'lose' and click is within button bounds → reset state

## Implementation steps
- [ ] Get canvas element, get 2D context
- [ ] Create initial state
- [ ] Create input handler
- [ ] Implement `checkCollectiblePickup(state)` — auto-pickup (or keep as explicit action; decide here)
- [ ] Implement RAF loop as above
- [ ] Add canvas click listener for Try Again button
- [ ] Wire `destroy()` on input handler on page unload

## Tests
None — side-effect-heavy. Verified manually.

## Verification
- `npm run dev` — game runs, all systems work end to end
- Full run: spawn → collect item → use item → fight HR Rep → reach elevator → win screen
- Full run: spawn → take enough damage → lose screen → Try Again → fresh state

## Assumptions
- **Assumption:** Auto-pickup on same tile (no explicit pickup key). Keeps controls simple.
- **Assumption:** `checkCollectiblePickup` is a small pure function added to this module or player module. If it grows, extract to `src/logic/pickup.ts`.
