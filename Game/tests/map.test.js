import { describe, it, expect } from 'vitest';
import { getTile, isInBounds, isWalkable } from '../src/logic/map.js';
import { createInitialState } from '../src/state/initialState.js';
const { map } = createInitialState();
describe('isInBounds', () => {
    it('returns true for (0, 0)', () => expect(isInBounds(map, { x: 0, y: 0 })).toBe(true));
    it('returns true for (19, 14)', () => expect(isInBounds(map, { x: 19, y: 14 })).toBe(true));
    it('returns false for (-1, 0)', () => expect(isInBounds(map, { x: -1, y: 0 })).toBe(false));
    it('returns false for (20, 0)', () => expect(isInBounds(map, { x: 20, y: 0 })).toBe(false));
    it('returns false for (0, 15)', () => expect(isInBounds(map, { x: 0, y: 15 })).toBe(false));
    it('returns false for (0, -1)', () => expect(isInBounds(map, { x: 0, y: -1 })).toBe(false));
});
describe('getTile', () => {
    it('returns elevator for (19, 0)', () => expect(getTile(map, { x: 19, y: 0 })).toBe('elevator'));
    it('returns wall for (0, 0)', () => expect(getTile(map, { x: 0, y: 0 })).toBe('wall'));
    it('returns floor for (1, 1)', () => expect(getTile(map, { x: 1, y: 1 })).toBe('floor'));
    it('returns wall for (0, 14)', () => expect(getTile(map, { x: 0, y: 14 })).toBe('wall'));
    it('returns null for out-of-bounds (20, 0)', () => expect(getTile(map, { x: 20, y: 0 })).toBeNull());
    it('returns null for out-of-bounds (-1, 0)', () => expect(getTile(map, { x: -1, y: 0 })).toBeNull());
});
describe('isWalkable', () => {
    it('floor tile is walkable', () => expect(isWalkable(map, { x: 1, y: 1 })).toBe(true));
    it('elevator tile is walkable', () => expect(isWalkable(map, { x: 19, y: 0 })).toBe(true));
    it('wall tile is not walkable', () => expect(isWalkable(map, { x: 0, y: 0 })).toBe(false));
    it('out-of-bounds is not walkable', () => expect(isWalkable(map, { x: 99, y: 99 })).toBe(false));
    it('desk tile is walkable', () => {
        // desk is at (2, 2) per the map
        expect(isWalkable(map, { x: 2, y: 2 })).toBe(true);
    });
});
