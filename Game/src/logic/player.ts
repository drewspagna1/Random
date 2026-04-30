import type { GameState, Vec2 } from '../state/types.js';
import { isWalkable } from './map.js';
import { makeItem } from './items.js';

export type Direction = 'up' | 'down' | 'left' | 'right';

const DIR_DELTA: Record<Direction, Vec2> = {
  up:    { x:  0, y: -1 },
  down:  { x:  0, y:  1 },
  left:  { x: -1, y:  0 },
  right: { x:  1, y:  0 },
};

function addLog(state: GameState, msg: string): GameState {
  const log = [...state.log, msg].slice(-3);
  return { ...state, log };
}

/** Decrement timed player counters each game tick. Call once per frame. */
export function tickPlayer(state: GameState): GameState {
  if (state.phase !== 'playing') return state;
  const { player } = state;
  if (player.speedBoostTicks <= 0 && player.invincibleTicks <= 0) return state;
  return {
    ...state,
    player: {
      ...player,
      speedBoostTicks: Math.max(0, player.speedBoostTicks - 1),
      invincibleTicks: Math.max(0, player.invincibleTicks - 1),
    },
  };
}

export function movePlayer(state: GameState, dir: Direction): GameState {
  if (state.phase !== 'playing') return state;

  const delta = DIR_DELTA[dir];
  const target: Vec2 = {
    x: state.player.pos.x + delta.x,
    y: state.player.pos.y + delta.y,
  };

  if (!isWalkable(state.map, target)) return state;

  return {
    ...state,
    player: { ...state.player, pos: target, facing: dir },
  };
}

export function checkCollectiblePickup(state: GameState): GameState {
  if (state.phase !== 'playing') return state;

  const { player, collectibles } = state;
  const onTile = collectibles.find(
    c => c.pos.x === player.pos.x && c.pos.y === player.pos.y
  );
  if (!onTile) return state;

  const emptySlot = player.inventory.findIndex(s => s === null) as 0 | 1 | -1;
  if (emptySlot === -1) return state; // inventory full

  const item = makeItem(onTile.kind, onTile.id);
  const inventory = [...player.inventory] as typeof player.inventory;
  inventory[emptySlot] = item;

  const nextState: GameState = {
    ...state,
    player: { ...player, inventory },
    collectibles: collectibles.filter(c => c.id !== onTile.id),
  };
  const pickupHint: Record<string, string> = {
    stapler:    `Got ${item.name}. Press SPACE near an enemy to fire.`,
    hot_coffee: `Got ${item.name}. Press SPACE to drink (+1 HP).`,
  };
  return addLog(nextState, pickupHint[item.kind] ?? `Picked up: ${item.name}`);
}

export function useItem(state: GameState, slotIndex: 0 | 1): GameState {
  if (state.phase !== 'playing') return state;

  const item = state.player.inventory[slotIndex];
  if (!item) return state;

  const inventory = [...state.player.inventory] as typeof state.player.inventory;

  switch (item.kind) {
    case 'hot_coffee': {
      const hp = Math.min(state.player.hp + 1, state.player.maxHp);
      inventory[slotIndex] = null;
      const next: GameState = {
        ...state,
        player: { ...state.player, hp, inventory, speedBoostTicks: 180 },
      };
      return addLog(next, 'Drank the coffee. Speed boost active for 3 seconds!');
    }
    case 'stapler': {
      // Damage dealt in combat module. useItem just signals readiness.
      // Return state unchanged — combat.resolvePlayerAttack handles the stapler.
      return state;
    }
  }
}
