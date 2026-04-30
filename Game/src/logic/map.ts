import type { TileKind, Vec2 } from '../state/types.js';

export function isInBounds(map: TileKind[][], pos: Vec2): boolean {
  return pos.y >= 0 && pos.y < map.length && pos.x >= 0 && pos.x < (map[0]?.length ?? 0);
}

export function getTile(map: TileKind[][], pos: Vec2): TileKind | null {
  if (!isInBounds(map, pos)) return null;
  return map[pos.y]![pos.x]!;
}

export function isWalkable(map: TileKind[][], pos: Vec2): boolean {
  const tile = getTile(map, pos);
  return tile === 'floor' || tile === 'elevator';
}
