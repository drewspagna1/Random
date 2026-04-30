import { describe, it, expect } from 'vitest';
import { ITEM_DEFS, makeItem } from '../src/logic/items.js';
import type { ItemKind } from '../src/state/types.js';

const ALL_KINDS: ItemKind[] = ['stapler', 'hot_coffee'];

describe('ITEM_DEFS', () => {
  it('has an entry for every ItemKind', () => {
    for (const kind of ALL_KINDS) {
      expect(ITEM_DEFS[kind]).toBeDefined();
    }
  });

  it('every def has a non-empty name and description', () => {
    for (const kind of ALL_KINDS) {
      expect(ITEM_DEFS[kind].name.length).toBeGreaterThan(0);
      expect(ITEM_DEFS[kind].description.length).toBeGreaterThan(0);
    }
  });
});

describe('makeItem', () => {
  it('returns an item with the given id', () => {
    const item = makeItem('stapler', 'i1');
    expect(item.id).toBe('i1');
  });

  it('returns correct name for stapler', () => {
    expect(makeItem('stapler', 'x').name).toBe('Executive Stapler 3000');
  });

  it('returns correct kind', () => {
    expect(makeItem('hot_coffee', 'x').kind).toBe('hot_coffee');
  });

  it('does not mutate ITEM_DEFS when id is added', () => {
    makeItem('stapler', 'test-id');
    expect((ITEM_DEFS.stapler as Record<string, unknown>)['id']).toBeUndefined();
  });
});
