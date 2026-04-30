import { describe, it, expect } from 'vitest';
import { tickEnemies, ENEMY_MOVE_INTERVAL } from '../src/logic/enemy.js';
import { createInitialState } from '../src/state/initialState.js';
function withEnemy(state, e) {
    return { ...state, enemies: [e] };
}
const base = createInitialState();
const patrolEnemy = {
    id: 'test',
    kind: 'hr_rep',
    name: 'Test HR',
    pos: { x: 2, y: 1 },
    hp: 2,
    patrolPath: [
        { x: 2, y: 1 },
        { x: 5, y: 1 },
        { x: 5, y: 4 },
    ],
    patrolIndex: 0,
    ticksUntilMove: 2,
};
describe('tickEnemies', () => {
    it('does not move enemy when ticksUntilMove > 0', () => {
        const s = withEnemy(base, { ...patrolEnemy, ticksUntilMove: 5 });
        const next = tickEnemies(s);
        expect(next.enemies[0].pos).toEqual({ x: 2, y: 1 });
        expect(next.enemies[0].ticksUntilMove).toBe(4);
    });
    it('decrements ticksUntilMove each tick', () => {
        const s = withEnemy(base, { ...patrolEnemy, ticksUntilMove: 3 });
        const after1 = tickEnemies(s);
        const after2 = tickEnemies(after1);
        expect(after2.enemies[0].ticksUntilMove).toBe(1);
    });
    it('moves to next patrol position when timer hits 0', () => {
        const s = withEnemy(base, { ...patrolEnemy, ticksUntilMove: 0 });
        const next = tickEnemies(s);
        expect(next.enemies[0].pos).toEqual({ x: 5, y: 1 });
        expect(next.enemies[0].patrolIndex).toBe(1);
        expect(next.enemies[0].ticksUntilMove).toBe(ENEMY_MOVE_INTERVAL);
    });
    it('wraps patrol index around at end of path', () => {
        const atLast = withEnemy(base, {
            ...patrolEnemy,
            pos: { x: 5, y: 4 },
            patrolIndex: 2,
            ticksUntilMove: 0,
        });
        const next = tickEnemies(atLast);
        expect(next.enemies[0].patrolIndex).toBe(0);
        expect(next.enemies[0].pos).toEqual({ x: 2, y: 1 }); // back to path[0]
    });
    it('enemy with single-tile path stays in place', () => {
        const single = withEnemy(base, {
            ...patrolEnemy,
            patrolPath: [{ x: 3, y: 1 }],
            pos: { x: 3, y: 1 },
            patrolIndex: 0,
            ticksUntilMove: 0,
        });
        const next = tickEnemies(single);
        expect(next.enemies[0].pos).toEqual({ x: 3, y: 1 });
    });
    it('no-ops when phase is not playing', () => {
        const s = { ...withEnemy(base, { ...patrolEnemy, ticksUntilMove: 0 }), phase: 'win' };
        const next = tickEnemies(s);
        expect(next.enemies[0].pos).toEqual(patrolEnemy.pos);
    });
});
