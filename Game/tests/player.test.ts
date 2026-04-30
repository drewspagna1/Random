import { describe, it, expect } from 'vitest';
import { movePlayer, checkCollectiblePickup, useItem, tickPlayer } from '../src/logic/player.js';
import { createInitialState } from '../src/state/initialState.js';
import type { GameState } from '../src/state/types.js';

function withPlayer(state: GameState, overrides: Partial<GameState['player']>): GameState {
  return { ...state, player: { ...state.player, ...overrides } };
}

describe('movePlayer', () => {
  it('moves onto a floor tile', () => {
    const s = createInitialState(); // player at (2, 17)
    const next = movePlayer(s, 'up'); // (2,16) is floor
    expect(next.player.pos).toEqual({ x: 2, y: 16 });
    expect(next.player.facing).toBe('up');
  });

  it('does not move into a wall', () => {
    const s = withPlayer(createInitialState(), { pos: { x: 1, y: 17 } });
    const blocked = movePlayer(s, 'left'); // col 0 = wall
    expect(blocked.player.pos).toEqual({ x: 1, y: 17 });
  });

  it('does not update facing on a blocked move', () => {
    const s = withPlayer(createInitialState(), { pos: { x: 1, y: 17 }, facing: 'right' });
    const result = movePlayer(s, 'left');
    expect(result.player.facing).toBe('right');
  });

  it('no-ops when phase is not playing', () => {
    const s = { ...createInitialState(), phase: 'win' as const };
    const next = movePlayer(s, 'up');
    expect(next.player.pos).toEqual(s.player.pos);
  });

  it('can move to elevator tile', () => {
    // Elevator at (27, 1). Approach from (26, 1).
    const s = withPlayer(createInitialState(), { pos: { x: 26, y: 1 } });
    const next = movePlayer(s, 'right');
    expect(next.player.pos).toEqual({ x: 27, y: 1 });
  });
});

describe('checkCollectiblePickup', () => {
  it('auto-picks up item when player is on the same tile', () => {
    const s = createInitialState();
    // c1 (stapler) is at (6, 3)
    const atItem = withPlayer(s, { pos: { x: 6, y: 3 } });
    const next = checkCollectiblePickup(atItem);
    expect(next.player.inventory[0]).not.toBeNull();
    expect(next.player.inventory[0]?.kind).toBe('stapler');
    expect(next.collectibles).toHaveLength(4); // 5 → 4
  });

  it('does not pick up if inventory is full', () => {
    const s = createInitialState();
    const fullInv: GameState['player']['inventory'] = [
      { id: 'x', kind: 'hot_coffee', name: '', description: '' },
      { id: 'y', kind: 'hot_coffee', name: '', description: '' },
    ];
    const atItem = withPlayer(s, { pos: { x: 6, y: 3 }, inventory: fullInv });
    const next = checkCollectiblePickup(atItem);
    expect(next.collectibles).toHaveLength(5); // unchanged
  });

  it('no-ops when no collectible on tile', () => {
    const s = createInitialState(); // player at (2,17) — no collectible
    const next = checkCollectiblePickup(s);
    expect(next.collectibles).toHaveLength(5); // unchanged
    expect(next.player.inventory[0]).toBeNull();
  });
});

describe('tickPlayer', () => {
  it('decrements speedBoostTicks', () => {
    const s = withPlayer(createInitialState(), { speedBoostTicks: 5 });
    expect(tickPlayer(s).player.speedBoostTicks).toBe(4);
  });

  it('decrements invincibleTicks', () => {
    const s = withPlayer(createInitialState(), { invincibleTicks: 10 });
    expect(tickPlayer(s).player.invincibleTicks).toBe(9);
  });

  it('clamps invincibleTicks to 0, not negative', () => {
    const s = withPlayer(createInitialState(), { invincibleTicks: 1 });
    expect(tickPlayer(s).player.invincibleTicks).toBe(0);
  });

  it('no-ops when both counters are 0', () => {
    const s = createInitialState();
    expect(tickPlayer(s)).toBe(s); // same reference — no new object
  });
});

describe('useItem', () => {
  it('hot_coffee heals 1 HP and grants speed boost', () => {
    const s = createInitialState();
    const coffee = { id: 'c', kind: 'hot_coffee' as const, name: '', description: '' };
    const withCoffee = withPlayer(s, { hp: 2, inventory: [coffee, null] });
    const next = useItem(withCoffee, 0);
    expect(next.player.hp).toBe(3);
    expect(next.player.inventory[0]).toBeNull();
    expect(next.player.speedBoostTicks).toBe(180);
  });

  it('hot_coffee does not exceed maxHp', () => {
    const s = createInitialState();
    const coffee = { id: 'c', kind: 'hot_coffee' as const, name: '', description: '' };
    const atFull = withPlayer(s, { hp: 3, maxHp: 3, inventory: [coffee, null] });
    const next = useItem(atFull, 0);
    expect(next.player.hp).toBe(3);
    expect(next.player.speedBoostTicks).toBe(180); // boost still granted
  });

  it('no-ops on empty slot', () => {
    const s = createInitialState();
    const next = useItem(s, 0);
    expect(next).toEqual(s);
  });

  it('no-ops when phase is not playing', () => {
    const s = { ...createInitialState(), phase: 'lose' as const };
    const coffee = { id: 'c', kind: 'hot_coffee' as const, name: '', description: '' };
    const withCoffee = withPlayer(s, { hp: 2, inventory: [coffee, null] });
    const next = useItem(withCoffee, 0);
    expect(next.player.hp).toBe(2);
  });

  it('adds a log message when coffee is used', () => {
    const s = createInitialState();
    const coffee = { id: 'c', kind: 'hot_coffee' as const, name: '', description: '' };
    const withCoffee = withPlayer(s, { hp: 2, inventory: [coffee, null] });
    const next = useItem(withCoffee, 0);
    expect(next.log.at(-1)).toContain('boost');
  });
});
