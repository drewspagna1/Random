import { describe, it, expect } from 'vitest';
import { getTile, isInBounds, isWalkable } from '../src/logic/map.js';
import { createInitialState } from '../src/state/initialState.js';

const { map } = createInitialState();  // 30 cols × 20 rows

describe('isInBounds', () => {
  it('returns true for (0, 0)',   () => expect(isInBounds(map, { x:  0, y:  0 })).toBe(true));
  it('returns true for (29, 19)', () => expect(isInBounds(map, { x: 29, y: 19 })).toBe(true));
  it('returns false for (-1, 0)', () => expect(isInBounds(map, { x: -1, y:  0 })).toBe(false));
  it('returns false for (30, 0)', () => expect(isInBounds(map, { x: 30, y:  0 })).toBe(false));
  it('returns false for (0, 20)', () => expect(isInBounds(map, { x:  0, y: 20 })).toBe(false));
  it('returns false for (0, -1)', () => expect(isInBounds(map, { x:  0, y: -1 })).toBe(false));
});

describe('getTile', () => {
  it('returns elevator for (27, 1)', () => expect(getTile(map, { x: 27, y: 1 })).toBe('elevator'));
  it('returns wall for (0, 0)',      () => expect(getTile(map, { x:  0, y: 0 })).toBe('wall'));
  it('returns floor for (5, 1)',     () => expect(getTile(map, { x:  5, y: 1 })).toBe('floor'));
  it('returns wall for (0, 19)',     () => expect(getTile(map, { x:  0, y: 19})).toBe('wall'));
  it('returns null for (30, 0)',     () => expect(getTile(map, { x: 30, y:  0 })).toBeNull());
  it('returns null for (-1, 0)',     () => expect(getTile(map, { x: -1, y:  0 })).toBeNull());
});

describe('isWalkable', () => {
  it('floor tile is walkable',         () => expect(isWalkable(map, { x:  5, y:  1 })).toBe(true));
  it('elevator tile is walkable',      () => expect(isWalkable(map, { x: 27, y:  1 })).toBe(true));
  it('wall tile is not walkable',      () => expect(isWalkable(map, { x:  0, y:  0 })).toBe(false));
  it('out-of-bounds is not walkable',  () => expect(isWalkable(map, { x: 99, y: 99 })).toBe(false));
  it('desk tile is not walkable',      () => expect(isWalkable(map, { x:  2, y:  3 })).toBe(false));
});
