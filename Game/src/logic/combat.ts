import type { GameState } from '../state/types.js';
import { ENEMY_ENRAGED_INTERVAL, CHASE_DURATION } from './enemy.js';

function addLog(state: GameState, msg: string): GameState {
  const log = [...state.log, msg].slice(-3);
  return { ...state, log };
}

export function resolvePlayerEnemyCollision(state: GameState): GameState {
  if (state.phase !== 'playing') return state;

  const { player, enemies } = state;
  if (player.invincibleTicks > 0) return state;  // still protected from last hit

  const hit = enemies.some(e => e.pos.x === player.pos.x && e.pos.y === player.pos.y);
  if (!hit) return state;

  const next: GameState = {
    ...state,
    player: { ...player, hp: player.hp - 1, invincibleTicks: 90 },
  };
  return addLog(next, "The HR Rep files a complaint directly into your shin.");
}

export function resolvePlayerAttack(state: GameState, slotIndex: 0 | 1): GameState {
  if (state.phase !== 'playing') return state;

  const item = state.player.inventory[slotIndex];
  if (!item || item.kind !== 'stapler') return state;

  const { player, enemies } = state;

  // Find nearest enemy within 2 tiles (Chebyshev distance)
  const target = enemies
    .map(e => ({
      e,
      dist: Math.max(Math.abs(e.pos.x - player.pos.x), Math.abs(e.pos.y - player.pos.y)),
    }))
    .filter(({ dist }) => dist <= 2)
    .sort((a, b) => a.dist - b.dist)[0];

  // Remove stapler from slot regardless of hit
  const inventory = [...player.inventory] as typeof player.inventory;
  inventory[slotIndex] = null;
  let next: GameState = { ...state, player: { ...player, inventory } };

  if (!target) {
    return addLog(next, 'You fire into the void. Very corporate.');
  }

  if (target.e.displeased) {
    // Already displeased — staple bounces off the indignation
    return addLog(next, `${target.e.name} is already displeased. Very.`);
  }

  // First hit: displease the Brenda — she enrages and briefly chases the player
  const displeased = {
    ...target.e,
    displeased: true,
    chaseTicks: CHASE_DURATION,
    hp: Math.max(1, target.e.hp - 1),
    ticksUntilMove: Math.min(target.e.ticksUntilMove, ENEMY_ENRAGED_INTERVAL),
  };

  next = {
    ...next,
    enemies: enemies.map(e => (e.id === displeased.id ? displeased : e)),
    displeasedCount: next.displeasedCount + 1,
  };
  return addLog(next, `Staple connects. ${target.e.name} is DISPLEASED.`);
}
