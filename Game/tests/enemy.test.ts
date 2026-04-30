import { describe, it, expect } from 'vitest';
import { tickEnemies, ENEMY_MOVE_INTERVAL, ENEMY_ENRAGED_INTERVAL } from '../src/logic/enemy.js';
import { createInitialState } from '../src/state/initialState.js';
import type { Enemy, GameState } from '../src/state/types.js';

function withEnemy(state: GameState, e: Enemy): GameState {
  return { ...state, enemies: [e] };
}

const base = createInitialState();

// Enemy starts at (2,1), patrolPath[0]=(2,1), patrolPath[1]=(10,1), patrolPath[2]=(10,3)
// patrolIndex=1 means currently moving TOWARD (10,1)
// All waypoints are floor tiles in the 30×20 map.
const patrolEnemy: Enemy = {
  id: 'test',
  kind: 'hr_rep',
  name: 'Test HR',
  pos: { x: 2, y: 1 },
  hp: 2,
  maxHp: 2,
  displeased: false,
  chaseTicks: 0,
  randomPatrol: false,
  patrolPath: [
    { x: 2,  y: 1 },
    { x: 10, y: 1 },
    { x: 10, y: 3 },
  ],
  patrolIndex: 1, // moving toward (10,1)
  ticksUntilMove: 2,
};

describe('tickEnemies', () => {
  it('does not move enemy when ticksUntilMove > 0', () => {
    const s = withEnemy(base, { ...patrolEnemy, ticksUntilMove: 5 });
    const next = tickEnemies(s, () => 0);
    expect(next.enemies[0]!.pos).toEqual({ x: 2, y: 1 });
    expect(next.enemies[0]!.ticksUntilMove).toBe(4);
  });

  it('decrements ticksUntilMove each tick', () => {
    const s = withEnemy(base, { ...patrolEnemy, ticksUntilMove: 3 });
    const after1 = tickEnemies(s, () => 0);
    const after2 = tickEnemies(after1, () => 0);
    expect(after2.enemies[0]!.ticksUntilMove).toBe(1);
  });

  it('moves one tile toward waypoint when timer hits 0 (horizontal first)', () => {
    // patrolIndex=1 → target is (10,1); enemy at (2,1) → moves right to (3,1)
    const s = withEnemy(base, { ...patrolEnemy, ticksUntilMove: 0 });
    const next = tickEnemies(s, () => 0);
    expect(next.enemies[0]!.pos).toEqual({ x: 3, y: 1 });
    expect(next.enemies[0]!.patrolIndex).toBe(1); // still heading to same waypoint
    expect(next.enemies[0]!.ticksUntilMove).toBe(ENEMY_MOVE_INTERVAL);
  });

  it('advances patrol index when enemy reaches the waypoint', () => {
    // Enemy is at (10,1) which is patrolPath[1]. patrolIndex=1. Timer fires → advance.
    const atWaypoint = withEnemy(base, {
      ...patrolEnemy,
      pos: { x: 10, y: 1 },
      patrolIndex: 1,
      ticksUntilMove: 0,
    });
    const next = tickEnemies(atWaypoint, () => 0);
    expect(next.enemies[0]!.patrolIndex).toBe(2); // now heading to patrolPath[2]
    expect(next.enemies[0]!.pos).toEqual({ x: 10, y: 1 }); // no movement on this tick
  });

  it('wraps patrol index around at end of path', () => {
    // Enemy at patrolPath[2] = (10,3), patrolIndex=2, timer=0 → advance to 0
    const atLast = withEnemy(base, {
      ...patrolEnemy,
      pos: { x: 10, y: 3 },
      patrolIndex: 2,
      ticksUntilMove: 0,
    });
    const next = tickEnemies(atLast, () => 0);
    expect(next.enemies[0]!.patrolIndex).toBe(0); // wrapped to 0
  });

  it('moves vertically when already aligned on x-axis', () => {
    // patrolIndex=2, target=(10,3), enemy at (10,1) → should move down to (10,2)
    const aligned = withEnemy(base, {
      ...patrolEnemy,
      pos: { x: 10, y: 1 },
      patrolIndex: 2,
      ticksUntilMove: 0,
    });
    const next = tickEnemies(aligned, () => 0);
    expect(next.enemies[0]!.pos).toEqual({ x: 10, y: 2 });
  });

  it('enemy with single-tile path stays in place (advances index, wraps back)', () => {
    const single = withEnemy(base, {
      ...patrolEnemy,
      patrolPath: [{ x: 3, y: 1 }],
      pos: { x: 3, y: 1 },
      patrolIndex: 0,
      ticksUntilMove: 0,
    });
    // At the only waypoint → advance index → wraps to 0 → no movement
    const next = tickEnemies(single, () => 0);
    expect(next.enemies[0]!.pos).toEqual({ x: 3, y: 1 });
    expect(next.enemies[0]!.patrolIndex).toBe(0);
  });

  it('uses enraged interval when HP is below max', () => {
    const enraged = withEnemy(base, { ...patrolEnemy, hp: 1, ticksUntilMove: 0 });
    const next = tickEnemies(enraged, () => 0);
    expect(next.enemies[0]!.ticksUntilMove).toBe(ENEMY_ENRAGED_INTERVAL);
  });

  it('uses normal interval when HP is full', () => {
    const full = withEnemy(base, { ...patrolEnemy, hp: 2, maxHp: 2, ticksUntilMove: 0 });
    const next = tickEnemies(full, () => 0);
    expect(next.enemies[0]!.ticksUntilMove).toBe(ENEMY_MOVE_INTERVAL);
  });

  it('no-ops when phase is not playing', () => {
    const s: GameState = { ...withEnemy(base, { ...patrolEnemy, ticksUntilMove: 0 }), phase: 'win' };
    const next = tickEnemies(s, () => 0);
    expect(next.enemies[0]!.pos).toEqual(patrolEnemy.pos);
  });
});
