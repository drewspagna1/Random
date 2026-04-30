import { describe, it, expect } from 'vitest';
import { createInitialState } from '../src/state/initialState.js';
describe('createInitialState', () => {
    it('returns an object with the correct top-level shape', () => {
        const s = createInitialState();
        expect(s.phase).toBe('playing');
        expect(s.tick).toBe(0);
        expect(Array.isArray(s.map)).toBe(true);
        expect(Array.isArray(s.enemies)).toBe(true);
        expect(Array.isArray(s.collectibles)).toBe(true);
        expect(Array.isArray(s.log)).toBe(true);
    });
    it('map has exactly 15 rows', () => {
        const { map } = createInitialState();
        expect(map.length).toBe(15);
    });
    it('every map row has exactly 20 columns', () => {
        const { map } = createInitialState();
        for (const row of map) {
            expect(row.length).toBe(20);
        }
    });
    it('elevator tile is at (19, 0)', () => {
        const { map } = createInitialState();
        expect(map[0]?.[19]).toBe('elevator');
    });
    it('map borders are all walls (spot check corners and edges)', () => {
        const { map } = createInitialState();
        // top row (except elevator at col 19)
        for (let x = 0; x < 19; x++)
            expect(map[0]?.[x]).toBe('wall');
        // bottom row
        for (let x = 0; x < 20; x++)
            expect(map[14]?.[x]).toBe('wall');
        // left column
        for (let y = 0; y < 15; y++)
            expect(map[y]?.[0]).toBe('wall');
        // right column
        for (let y = 1; y < 15; y++)
            expect(map[y]?.[19]).toBe('wall');
    });
    it('player starts within map bounds', () => {
        const { player, map } = createInitialState();
        expect(player.pos.x).toBeGreaterThanOrEqual(0);
        expect(player.pos.x).toBeLessThan(20);
        expect(player.pos.y).toBeGreaterThanOrEqual(0);
        expect(player.pos.y).toBeLessThan(15);
        // must start on a walkable tile
        const tile = map[player.pos.y]?.[player.pos.x];
        expect(['floor', 'desk', 'elevator']).toContain(tile);
    });
    it('player starts with 3/3 HP and empty inventory', () => {
        const { player } = createInitialState();
        expect(player.hp).toBe(3);
        expect(player.maxHp).toBe(3);
        expect(player.inventory[0]).toBeNull();
        expect(player.inventory[1]).toBeNull();
    });
    it('all collectibles are on non-wall tiles', () => {
        const { map, collectibles } = createInitialState();
        for (const c of collectibles) {
            const tile = map[c.pos.y]?.[c.pos.x];
            expect(tile).not.toBe('wall');
            expect(tile).not.toBeUndefined();
        }
    });
    it('all enemy patrol path tiles are non-wall tiles', () => {
        const { map, enemies } = createInitialState();
        for (const e of enemies) {
            for (const pt of e.patrolPath) {
                const tile = map[pt.y]?.[pt.x];
                expect(tile).not.toBe('wall');
                expect(tile).not.toBeUndefined();
            }
        }
    });
    it('log has at least one initial message', () => {
        const { log } = createInitialState();
        expect(log.length).toBeGreaterThan(0);
    });
});
