# Module 02: map

**Status:** [ ] todo

## Purpose
Provide tile-based map data and pure query functions: collision detection, tile lookup,
and walkability checks. No rendering here.

## Dependencies
- Module 01: `TileKind`, `Vec2`, `GameState`

## Files
- `src/logic/map.ts`

## Exports / Interface

```ts
export function getTile(map: TileKind[][], pos: Vec2): TileKind | null;
// Returns null if pos is out of bounds.

export function isWalkable(map: TileKind[][], pos: Vec2): boolean;
// floor, desk (player walks over), elevator = walkable. wall = not.

export function isInBounds(map: TileKind[][], pos: Vec2): boolean;
```

## Implementation steps
- [ ] Implement `getTile` — bounds check then `map[pos.y][pos.x]`
- [ ] Implement `isInBounds`
- [ ] Implement `isWalkable` — `floor | desk | elevator` → true, `wall` → false

**Assumption:** Desks are walkable for now (player squeezes past). Revisit if it feels wrong.

## Tests
- `getTile` returns correct tile for known positions
- `getTile` returns null for out-of-bounds positions
- `isWalkable` returns false for walls, true for floor/elevator
- `isInBounds` boundary conditions (0,0), (19,14), (20,0), (-1,0)

## Verification
- `npm test` — all map query tests pass
