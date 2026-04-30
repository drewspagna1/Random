import { describe, it, expect } from 'vitest';
import { checkWinLose } from '../src/logic/winLose.js';
import { createInitialState } from '../src/state/initialState.js';
function withPlayer(s, p) {
    return { ...s, player: { ...s.player, ...p } };
}
const base = createInitialState();
describe('checkWinLose', () => {
    it('sets phase to lose when HP is 0', () => {
        const s = withPlayer(base, { hp: 0 });
        expect(checkWinLose(s).phase).toBe('lose');
    });
    it('sets phase to win when player is on elevator tile', () => {
        const s = withPlayer(base, { hp: 1, pos: { x: 19, y: 0 } });
        expect(checkWinLose(s).phase).toBe('win');
    });
    it('lose takes priority over win when HP is 0 and on elevator', () => {
        const s = withPlayer(base, { hp: 0, pos: { x: 19, y: 0 } });
        expect(checkWinLose(s).phase).toBe('lose');
    });
    it('returns playing when alive and not on elevator', () => {
        const s = withPlayer(base, { hp: 3, pos: { x: 2, y: 12 } });
        expect(checkWinLose(s).phase).toBe('playing');
    });
    it('no-ops when phase is already win', () => {
        const s = { ...withPlayer(base, { hp: 0 }), phase: 'win' };
        expect(checkWinLose(s).phase).toBe('win');
    });
    it('no-ops when phase is already lose', () => {
        const s = { ...withPlayer(base, { hp: 1, pos: { x: 19, y: 0 } }), phase: 'lose' };
        expect(checkWinLose(s).phase).toBe('lose');
    });
});
