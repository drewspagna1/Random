import type { GameState } from '../state/types.js';
import { getTile } from './map.js';

export function checkWinLose(state: GameState): GameState {
  if (state.phase !== 'playing') return state;

  // Death takes priority
  if (state.player.hp <= 0) {
    return { ...state, phase: 'lose' };
  }

  const tile = getTile(state.map, state.player.pos);
  if (tile === 'elevator') {
    if (state.displeasedCount >= state.killsRequired) {
      return { ...state, phase: 'win' };
    }
    // Objective not met — nudge the player via log
    const needed = state.killsRequired - state.displeasedCount;
    const msg = `Elevator locked. Displease ${needed} more Brenda${needed > 1 ? 's' : ''} first.`;
    const log = [...state.log, msg].slice(-3);
    return { ...state, log };
  }

  return state;
}
