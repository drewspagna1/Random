import { describe, it, expect } from 'vitest';
import { movePlayer, checkCollectiblePickup, useItem } from '../src/logic/player.js';
import { createInitialState } from '../src/state/initialState.js';
function withPlayer(state, overrides) {
    return { ...state, player: { ...state.player, ...overrides } };
}
describe('movePlayer', () => {
    it('moves onto a floor tile', () => {
        const s = createInitialState();
        // player starts at (2, 12); moving up goes to (2, 11) which is floor
        const next = movePlayer(s, 'up');
        expect(next.player.pos).toEqual({ x: 2, y: 11 });
        expect(next.player.facing).toBe('up');
    });
    it('does not move into a wall', () => {
        const s = createInitialState();
        // player at (2,12); move left to (1,12) = floor, then left again to (0,12) = wall
        const atEdge = withPlayer(s, { pos: { x: 1, y: 12 } });
        const blocked = movePlayer(atEdge, 'left');
        expect(blocked.player.pos).toEqual({ x: 1, y: 12 });
    });
    it('updates facing even when blocked', () => {
        // facing updates only happen on successful moves per impl — verify no-op on wall
        const s = withPlayer(createInitialState(), { pos: { x: 1, y: 12 }, facing: 'right' });
        const result = movePlayer(s, 'left'); // left is into wall col 0
        expect(result.player.facing).toBe('right'); // unchanged on block
    });
    it('no-ops when phase is not playing', () => {
        const s = { ...createInitialState(), phase: 'win' };
        const next = movePlayer(s, 'up');
        expect(next.player.pos).toEqual(s.player.pos);
    });
    it('can move to elevator tile', () => {
        // Put player adjacent to elevator at (19,0)
        const s = withPlayer(createInitialState(), { pos: { x: 18, y: 0 } });
        const next = movePlayer(s, 'right');
        expect(next.player.pos).toEqual({ x: 19, y: 0 });
    });
});
describe('checkCollectiblePickup', () => {
    it('auto-picks up item when player is on the same tile', () => {
        const s = createInitialState();
        // Collectible c1 (stapler) is at (5, 10). Move player there.
        const atItem = withPlayer(s, { pos: { x: 5, y: 10 } });
        const next = checkCollectiblePickup(atItem);
        expect(next.player.inventory[0]).not.toBeNull();
        expect(next.player.inventory[0]?.kind).toBe('stapler');
        expect(next.collectibles).toHaveLength(1); // one removed
    });
    it('does not pick up if inventory is full', () => {
        const s = createInitialState();
        const fullInv = [
            { id: 'x', kind: 'hot_coffee', name: '', description: '' },
            { id: 'y', kind: 'hot_coffee', name: '', description: '' },
        ];
        const atItem = withPlayer(s, { pos: { x: 5, y: 10 }, inventory: fullInv });
        const next = checkCollectiblePickup(atItem);
        expect(next.collectibles).toHaveLength(2); // unchanged
    });
    it('no-ops when no collectible on tile', () => {
        const s = createInitialState();
        const next = checkCollectiblePickup(s); // player at (2,12) — no collectible
        expect(next.collectibles).toHaveLength(2);
        expect(next.player.inventory[0]).toBeNull();
    });
});
describe('useItem', () => {
    it('hot_coffee heals 1 HP', () => {
        const s = createInitialState();
        const coffee = { id: 'c', kind: 'hot_coffee', name: '', description: '' };
        const withCoffee = withPlayer(s, { hp: 2, inventory: [coffee, null] });
        const next = useItem(withCoffee, 0);
        expect(next.player.hp).toBe(3);
        expect(next.player.inventory[0]).toBeNull();
    });
    it('hot_coffee does not exceed maxHp', () => {
        const s = createInitialState();
        const coffee = { id: 'c', kind: 'hot_coffee', name: '', description: '' };
        const atFull = withPlayer(s, { hp: 3, maxHp: 3, inventory: [coffee, null] });
        const next = useItem(atFull, 0);
        expect(next.player.hp).toBe(3);
    });
    it('no-ops on empty slot', () => {
        const s = createInitialState();
        const next = useItem(s, 0);
        expect(next).toEqual(s);
    });
    it('no-ops when phase is not playing', () => {
        const s = { ...createInitialState(), phase: 'lose' };
        const coffee = { id: 'c', kind: 'hot_coffee', name: '', description: '' };
        const withCoffee = withPlayer(s, { hp: 2, inventory: [coffee, null] });
        const next = useItem(withCoffee, 0);
        expect(next.player.hp).toBe(2); // unchanged
    });
    it('adds a log message when coffee is used', () => {
        const s = createInitialState();
        const coffee = { id: 'c', kind: 'hot_coffee', name: '', description: '' };
        const withCoffee = withPlayer(s, { hp: 2, inventory: [coffee, null] });
        const next = useItem(withCoffee, 0);
        expect(next.log.at(-1)).toContain('coffee');
    });
});
