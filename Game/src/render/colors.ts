import type { TileKind } from '../state/types.js';

export const TILE_COLORS: Record<TileKind, string> = {
  wall:     '#2a2a2a',
  floor:    '#c8b89a',
  desk:     '#8b6914',
  elevator: '#ffd700',
};

export const TILE_SIZE = 32;

export const PLAYER_COLOR   = '#3a8fd1';
export const ENEMY_COLOR     = '#c0392b';
export const STAPLER_COLOR   = '#7f8c8d';
export const COFFEE_COLOR    = '#e67e22';

export const HUD_BG          = 'rgba(0,0,0,0.55)';
export const HUD_TEXT        = '#ffffff';
export const LOG_TEXT        = '#e0e0c0';
