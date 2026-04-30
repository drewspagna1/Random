import type { Enemy, GameState, Vec2 } from '../state/types.js';
import { isWalkable } from './map.js';

export const ENEMY_MOVE_INTERVAL = 30;
export const ENEMY_ENRAGED_INTERVAL = 12;
export const CHASE_DURATION = 180; // game ticks (~3 seconds at 60fps)

function resetInterval(enemy: Enemy): number {
  return enemy.hp < enemy.maxHp ? ENEMY_ENRAGED_INTERVAL : ENEMY_MOVE_INTERVAL;
}

function stepEnemy(enemy: Enemy, map: GameState['map'], playerPos: Vec2, rng: () => number): Enemy {
  // Tick down the chase timer every game tick regardless of movement timer
  const chaseTicks = Math.max(0, enemy.chaseTicks - 1);

  if (enemy.ticksUntilMove > 0) {
    return { ...enemy, chaseTicks, ticksUntilMove: enemy.ticksUntilMove - 1 };
  }

  const interval = resetInterval(enemy);

  // Chase mode: move toward player instead of patrol waypoint
  if (chaseTicks > 0) {
    const target = playerPos;
    if (enemy.pos.x === target.x && enemy.pos.y === target.y) {
      return { ...enemy, chaseTicks, ticksUntilMove: interval };
    }
    const dx = Math.sign(target.x - enemy.pos.x);
    const dy = Math.sign(target.y - enemy.pos.y);
    const hNext: Vec2 = { x: enemy.pos.x + dx, y: enemy.pos.y };
    const vNext: Vec2 = { x: enemy.pos.x, y: enemy.pos.y + dy };
    let nextPos: Vec2;
    if (dx !== 0 && isWalkable(map, hNext))      nextPos = hNext;
    else if (dy !== 0 && isWalkable(map, vNext)) nextPos = vNext;
    else                                          nextPos = enemy.pos; // blocked — hold position
    return { ...enemy, chaseTicks, pos: nextPos, ticksUntilMove: interval };
  }

  // Patrol mode
  const target = enemy.patrolPath[enemy.patrolIndex] as Vec2;

  // At current waypoint — pick next
  if (enemy.pos.x === target.x && enemy.pos.y === target.y) {
    const nextIndex = enemy.randomPatrol
      ? Math.floor(rng() * enemy.patrolPath.length)
      : (enemy.patrolIndex + 1) % enemy.patrolPath.length;
    return { ...enemy, chaseTicks, patrolIndex: nextIndex, ticksUntilMove: interval };
  }

  // Move one tile toward waypoint, horizontal first
  const dx = Math.sign(target.x - enemy.pos.x);
  const dy = Math.sign(target.y - enemy.pos.y);
  const hNext: Vec2 = { x: enemy.pos.x + dx, y: enemy.pos.y };
  const vNext: Vec2 = { x: enemy.pos.x, y: enemy.pos.y + dy };

  let nextPos: Vec2;
  if (dx !== 0 && isWalkable(map, hNext)) {
    nextPos = hNext;
  } else if (dy !== 0 && isWalkable(map, vNext)) {
    nextPos = vNext;
  } else {
    // Blocked — skip to next waypoint
    const nextIndex = enemy.randomPatrol
      ? Math.floor(rng() * enemy.patrolPath.length)
      : (enemy.patrolIndex + 1) % enemy.patrolPath.length;
    return { ...enemy, chaseTicks, patrolIndex: nextIndex, ticksUntilMove: interval };
  }

  return { ...enemy, chaseTicks, pos: nextPos, ticksUntilMove: interval };
}

export function tickEnemies(state: GameState, rng: () => number): GameState {
  if (state.phase !== 'playing') return state;
  return {
    ...state,
    enemies: state.enemies.map(e => stepEnemy(e, state.map, state.player.pos, rng)),
  };
}
