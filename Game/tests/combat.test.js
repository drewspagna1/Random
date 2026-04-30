import { describe, it, expect } from 'vitest';
import { resolvePlayerEnemyCollision, resolvePlayerAttack } from '../src/logic/combat.js';
import { createInitialState } from '../src/state/initialState.js';
function withPlayer(s, p) {
    return { ...s, player: { ...s.player, ...p } };
}
function withEnemies(s, enemies) {
    return { ...s, enemies };
}
const base = createInitialState();
const stapler = { id: 'w1', kind: 'stapler', name: 'Stapler', description: '' };
const hrRep = {
    id: 'e1', kind: 'hr_rep', name: 'Brenda', pos: { x: 5, y: 5 },
    hp: 2, patrolPath: [{ x: 5, y: 5 }], patrolIndex: 0, ticksUntilMove: 30,
};
describe('resolvePlayerEnemyCollision', () => {
    it('deals 1 damage when enemy is on same tile as player', () => {
        const s = withPlayer(withEnemies(base, [{ ...hrRep, pos: { x: 2, y: 12 } }]), { pos: { x: 2, y: 12 } });
        const next = resolvePlayerEnemyCollision(s);
        expect(next.player.hp).toBe(2);
    });
    it('does not damage player when enemy is elsewhere', () => {
        const s = withEnemies(base, [hrRep]); // player at (2,12), enemy at (5,5)
        const next = resolvePlayerEnemyCollision(s);
        expect(next.player.hp).toBe(3);
    });
    it('appends a log message on hit', () => {
        const s = withPlayer(withEnemies(base, [{ ...hrRep, pos: { x: 2, y: 12 } }]), { pos: { x: 2, y: 12 } });
        const next = resolvePlayerEnemyCollision(s);
        expect(next.log.at(-1)).toContain('HR Rep');
    });
    it('no-ops when phase is not playing', () => {
        const s = {
            ...withPlayer(withEnemies(base, [{ ...hrRep, pos: { x: 2, y: 12 } }]), { pos: { x: 2, y: 12 } }),
            phase: 'lose',
        };
        expect(resolvePlayerEnemyCollision(s).player.hp).toBe(3);
    });
});
describe('resolvePlayerAttack', () => {
    it('deals 1 damage to nearest enemy within range', () => {
        const s = withPlayer(withEnemies(base, [{ ...hrRep, pos: { x: 4, y: 12 } }]), { pos: { x: 2, y: 12 }, inventory: [stapler, null] });
        const next = resolvePlayerAttack(s, 0);
        expect(next.enemies[0].hp).toBe(1);
    });
    it('removes enemy when HP reaches 0', () => {
        const s = withPlayer(withEnemies(base, [{ ...hrRep, hp: 1, pos: { x: 3, y: 12 } }]), { pos: { x: 2, y: 12 }, inventory: [stapler, null] });
        const next = resolvePlayerAttack(s, 0);
        expect(next.enemies).toHaveLength(0);
    });
    it('removes stapler from inventory after use', () => {
        const s = withPlayer(withEnemies(base, [{ ...hrRep, pos: { x: 3, y: 12 } }]), { pos: { x: 2, y: 12 }, inventory: [stapler, null] });
        const next = resolvePlayerAttack(s, 0);
        expect(next.player.inventory[0]).toBeNull();
    });
    it('removes stapler even when no enemy in range', () => {
        const s = withPlayer(base, {
            pos: { x: 2, y: 12 },
            inventory: [stapler, null],
        });
        // no enemies near (2,12)
        const noEnemies = withEnemies(s, []);
        const next = resolvePlayerAttack(noEnemies, 0);
        expect(next.player.inventory[0]).toBeNull();
        expect(next.log.at(-1)).toContain('void');
    });
    it('does not attack enemy beyond range (> 2 tiles)', () => {
        const far = { ...hrRep, pos: { x: 10, y: 12 } }; // 8 tiles away
        const s = withPlayer(withEnemies(base, [far]), { pos: { x: 2, y: 12 }, inventory: [stapler, null] });
        const next = resolvePlayerAttack(s, 0);
        expect(next.enemies[0].hp).toBe(2); // untouched
    });
    it('no-ops when slot is empty', () => {
        const s = withPlayer(base, { inventory: [null, null] });
        const next = resolvePlayerAttack(s, 0);
        expect(next).toEqual(s);
    });
    it('no-ops when phase is not playing', () => {
        const s = {
            ...withPlayer(base, { inventory: [stapler, null] }),
            phase: 'win',
        };
        const next = resolvePlayerAttack(s, 0);
        expect(next.player.inventory[0]).toEqual(stapler);
    });
});
