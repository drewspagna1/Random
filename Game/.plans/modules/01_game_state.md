# Module 01: game_state

**Status:** [ ] todo

## Purpose
Define the single serializable game state type and a factory that produces a fresh initial state.
This is the source of truth for all other modules.

## Dependencies
None — this is the foundation.

## Files
- `src/state/types.ts` — all state types
- `src/state/initialState.ts` — `createInitialState(): GameState`

## Exports / Interface

```ts
// types.ts

export type Vec2 = { x: number; y: number };

export type TileKind = 'floor' | 'wall' | 'desk' | 'elevator';

export type ItemKind = 'stapler' | 'hot_coffee';

export type Item = {
  id: string;
  kind: ItemKind;
  name: string;       // funny display name
  description: string;
};

export type InventorySlot = Item | null;

export type Player = {
  pos: Vec2;          // tile coords
  hp: number;
  maxHp: number;
  inventory: [InventorySlot, InventorySlot]; // exactly 2 slots
  facing: 'up' | 'down' | 'left' | 'right';
};

export type EnemyKind = 'hr_rep';

export type Enemy = {
  id: string;
  kind: EnemyKind;
  name: string;
  pos: Vec2;
  hp: number;
  patrolPath: Vec2[];   // ordered list of tile positions to patrol
  patrolIndex: number;  // current target index
  ticksUntilMove: number;
};

export type CollectibleItem = {
  id: string;
  kind: ItemKind;
  pos: Vec2;
};

export type GamePhase = 'playing' | 'win' | 'lose';

export type GameState = {
  phase: GamePhase;
  tick: number;           // increments each logic update
  map: TileKind[][];      // [row][col], 15 rows × 20 cols
  player: Player;
  enemies: Enemy[];
  collectibles: CollectibleItem[];
  log: string[];          // last N combat/event messages (max 5)
};
```

```ts
// initialState.ts
export function createInitialState(): GameState;
```

## Implementation steps
- [ ] Write all types in `src/state/types.ts`
- [ ] Write `createInitialState()` in `src/state/initialState.ts`
  - Hand-author the 20×15 tile map (walls on border, desks in clusters, elevator top-right)
  - Place player at tile (2, 12) — bottom-left desk area
  - Place stapler at (5, 10), hot coffee at (10, 7)
  - Place one HR Rep with patrol path along the middle corridor
  - Set phase to `'playing'`, tick to 0, log to []

## Tests
- `createInitialState()` returns an object with the correct shape
- Map dimensions are exactly 20 wide × 15 tall
- Player starts within map bounds
- All collectible positions are on floor tiles
- All enemy patrol path positions are on floor tiles

## Verification
- Run `npm test` — all shape/bounds assertions pass
- No rendering needed to verify this module

## Assumptions
- **Assumption:** Map is row-major: `map[row][col]`, row 0 is top.
- **Assumption:** Player inventory has exactly 2 slots. No dynamic resizing.
- **Assumption:** `log` is display-only; capped at 5 messages by logic that writes to it.
