import { describe, it, expect } from 'vitest';
import { checkWinLose } from '../src/logic/winLose.js';
import { createInitialState } from '../src/state/initialState.js';
import type { GameState } from '../src/state/types.js';

function withPlayer(s: GameState, p: Partial<GameState['player']>): GameState {
  return { ...s, player: { ...s.player, ...p } };
}

// Base state with objective already met (displeasedCount = killsRequired)
const base = { ...createInitialState(), displeasedCount: 2 };

describe('checkWinLose', () => {
  it('sets phase to lose when HP is 0', () => {
    const s = withPlayer(base, { hp: 0 });
    expect(checkWinLose(s).phase).toBe('lose');
  });

  it('sets phase to win when player is on elevator tile and objective met', () => {
    const s = withPlayer(base, { hp: 1, pos: { x: 27, y: 1 } });
    expect(checkWinLose(s).phase).toBe('win');
  });

  it('lose takes priority over win when HP is 0 and on elevator', () => {
    const s = withPlayer(base, { hp: 0, pos: { x: 27, y: 1 } });
    expect(checkWinLose(s).phase).toBe('lose');
  });

  it('stays playing when alive and not on elevator', () => {
    const s = withPlayer(base, { hp: 3, pos: { x: 2, y: 17 } });
    expect(checkWinLose(s).phase).toBe('playing');
  });

  it('stays playing when on elevator but objective not met', () => {
    const notMet = { ...createInitialState(), displeasedCount: 0 };
    const s = withPlayer(notMet, { hp: 1, pos: { x: 27, y: 1 } });
    expect(checkWinLose(s).phase).toBe('playing');
  });

  it('appends a log message when elevator is locked', () => {
    const notMet = { ...createInitialState(), displeasedCount: 0 };
    const s = withPlayer(notMet, { hp: 1, pos: { x: 27, y: 1 } });
    const next = checkWinLose(s);
    expect(next.log.at(-1)).toContain('locked');
  });

  it('no-ops when phase is already win', () => {
    const s: GameState = { ...withPlayer(base, { hp: 0 }), phase: 'win' };
    expect(checkWinLose(s).phase).toBe('win');
  });

  it('no-ops when phase is already lose', () => {
    const s: GameState = { ...withPlayer(base, { hp: 1, pos: { x: 27, y: 1 } }), phase: 'lose' };
    expect(checkWinLose(s).phase).toBe('lose');
  });
});
