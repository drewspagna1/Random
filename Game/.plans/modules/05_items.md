# Module 05: items

**Status:** [ ] todo

## Purpose
Item definitions and effect data. A simple lookup table — no logic, no state.

## Dependencies
- Module 01: `ItemKind`, `Item`

## Files
- `src/logic/items.ts`

## Exports / Interface

```ts
export const ITEM_DEFS: Record<ItemKind, Omit<Item, 'id'>> = {
  stapler: {
    kind: 'stapler',
    name: 'Executive Stapler 3000',
    description: 'Fires staples at 40 WPM. OSHA has concerns.',
  },
  hot_coffee: {
    kind: 'hot_coffee',
    name: 'Break Room Biohazard',
    description: 'Has been in the pot since Tuesday. Heals 1 HP.',
  },
};

export function makeItem(kind: ItemKind, id: string): Item;
// Returns a new Item from ITEM_DEFS plus the given id.
```

## Implementation steps
- [ ] Write `ITEM_DEFS` constant
- [ ] Write `makeItem(kind, id)` helper

## Tests
- `makeItem('stapler', 'i1')` returns correct name and description
- `ITEM_DEFS` has entries for all `ItemKind` values (exhaustiveness check)

## Verification
- `npm test` — item def tests pass
