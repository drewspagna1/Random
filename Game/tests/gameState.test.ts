import { describe, it, expect } from 'vitest';
import { createInitialState } from '../src/state/initialState.js';

describe('createInitialState', () => {
  it('returns an object with the correct top-level shape', () => {
    const s = createInitialState();
    expect(s.phase).toBe('playing');
    expect(s.tick).toBe(0);
    expect(s.displeasedCount).toBe(0);
    expect(s.killsRequired).toBe(2);
    expect(Array.isArray(s.map)).toBe(true);
    expect(Array.isArray(s.enemies)).toBe(true);
    expect(Array.isArray(s.collectibles)).toBe(true);
    expect(Array.isArray(s.log)).toBe(true);
  });

  it('map has exactly 20 rows', () => {
    const { map } = createInitialState();
    expect(map.length).toBe(20);
  });

  it('every map row has exactly 30 columns', () => {
    const { map } = createInitialState();
    for (const row of map) {
      expect(row.length).toBe(30);
    }
  });

  it('elevator tile is at (27, 1)', () => {
    const { map } = createInitialState();
    expect(map[1]?.[27]).toBe('elevator');
  });

  it('map borders are all walls', () => {
    const { map } = createInitialState();
    for (let x = 0; x < 30; x++) expect(map[0]?.[x]).toBe('wall');   // top
    for (let x = 0; x < 30; x++) expect(map[19]?.[x]).toBe('wall');  // bottom
    for (let y = 0; y < 20; y++) expect(map[y]?.[0]).toBe('wall');   // left
    for (let y = 0; y < 20; y++) expect(map[y]?.[29]).toBe('wall');  // right
  });

  it('player starts within map bounds', () => {
    const { player, map } = createInitialState();
    expect(player.pos.x).toBeGreaterThanOrEqual(0);
    expect(player.pos.x).toBeLessThan(30);
    expect(player.pos.y).toBeGreaterThanOrEqual(0);
    expect(player.pos.y).toBeLessThan(20);
    const tile = map[player.pos.y]?.[player.pos.x];
    expect(['floor', 'desk', 'elevator']).toContain(tile);
  });

  it('player starts with 3/3 HP, empty inventory, and no speed boost', () => {
    const { player } = createInitialState();
    expect(player.hp).toBe(3);
    expect(player.maxHp).toBe(3);
    expect(player.inventory[0]).toBeNull();
    expect(player.inventory[1]).toBeNull();
    expect(player.speedBoostTicks).toBe(0);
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

  it('has 3 enemies', () => {
    const { enemies } = createInitialState();
    expect(enemies).toHaveLength(3);
  });
});
