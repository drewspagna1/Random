// All game state types. Plain serializable objects only — no classes, no functions.

export type Vec2 = { x: number; y: number };

export type TileKind = 'floor' | 'wall' | 'desk' | 'elevator';

export type ItemKind = 'stapler' | 'hot_coffee';

export type Item = {
  id: string;
  kind: ItemKind;
  name: string;
  description: string;
};

export type InventorySlot = Item | null;

export type Player = {
  pos: Vec2;
  hp: number;
  maxHp: number;
  inventory: [InventorySlot, InventorySlot];
  facing: 'up' | 'down' | 'left' | 'right';
  speedBoostTicks: number;   // >0 while coffee boost is active; grants double movement
  invincibleTicks: number;   // >0 after taking damage; collision ignored while active
};

export type EnemyKind = 'hr_rep';

export type Enemy = {
  id: string;
  kind: EnemyKind;
  name: string;
  pos: Vec2;
  hp: number;
  maxHp: number;
  patrolPath: Vec2[];  // pool of waypoints; visited sequentially or randomly
  patrolIndex: number;
  ticksUntilMove: number;
  randomPatrol: boolean; // if true, picks next waypoint randomly from patrolPath pool
  displeased: boolean;  // true after being stapled; triggers enrage speed + counts toward objective
  chaseTicks: number;   // >0 while actively chasing player; counts down each game tick
};

export type CollectibleItem = {
  id: string;
  kind: ItemKind;
  pos: Vec2;
};

export type GamePhase = 'playing' | 'win' | 'lose';

export type GameState = {
  phase: GamePhase;
  tick: number;
  map: TileKind[][];   // map[row][col], row 0 = top
  player: Player;
  enemies: Enemy[];
  collectibles: CollectibleItem[];
  log: string[];           // max 3 entries, newest last
  displeasedCount: number;  // Brendas displeased this run
  killsRequired: number;    // displeasedCount must reach this before elevator unlocks
};
