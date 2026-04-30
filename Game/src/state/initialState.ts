import type { Enemy, GameState, TileKind } from './types.js';

// ── Map builder ────────────────────────────────────────────────────────────
// 30 cols × 20 rows. Starts all-wall, then carves floor zones.
// Elevator at (27, 1). Player spawns at (2, 17).

function buildMap(): TileKind[][] {
  const COLS = 30, ROWS = 20;
  const map: TileKind[][] = Array.from({ length: ROWS }, () =>
    Array(COLS).fill('wall' as TileKind)
  );

  function floor(x1: number, y1: number, x2: number, y2: number) {
    for (let y = y1; y <= y2; y++)
      for (let x = x1; x <= x2; x++)
        if (y >= 0 && y < ROWS && x >= 0 && x < COLS)
          map[y]![x] = 'floor';
  }

  function wall(x: number, y: number) {
    if (y >= 0 && y < ROWS && x >= 0 && x < COLS) map[y]![x] = 'wall';
  }

  // ── Open zones ──────────────────────────────────────────────────────────
  floor(1, 1, 26, 1);       // top corridor
  floor(22, 1, 28, 4);      // elevator wing (top-right)
  floor(1, 2, 7, 5);        // top-left cluster
  floor(8, 3, 9, 3);        // bridge connecting top-left to top-center
  floor(10, 2, 19, 5);      // top-center area
  floor(20, 1, 21, 5);      // passage connecting top corridor to elevator wing

  floor(1, 6, 28, 6);       // horizontal connector row 6

  floor(1, 7, 8, 11);       // left maze
  floor(9, 6, 9, 13);       // left-center vertical connector
  floor(10, 7, 18, 11);     // center maze
  floor(19, 6, 19, 13);     // center-right vertical connector
  floor(20, 7, 28, 11);     // right maze

  floor(1, 12, 28, 13);     // lower corridor (rows 12–13)

  floor(1, 14, 28, 18);     // bottom area (player spawns here)

  // ── Internal maze walls (carve back into floor zones) ───────────────────

  // Top-left cluster: vertical wall at col 5 with gap at row 3
  for (let y = 2; y <= 5; y++) if (y !== 3) wall(5, y);

  // Left maze: horizontal wall at row 8 (cols 3–7), gap at col 5
  for (let x = 3; x <= 7; x++) if (x !== 5) wall(x, 8);
  // Left maze: vertical wall at col 4 (rows 9–11), gap at row 10
  for (let y = 9; y <= 11; y++) if (y !== 10) wall(4, y);

  // Center maze: horizontal wall at row 9 (cols 10–16), gap at col 13
  for (let x = 10; x <= 16; x++) if (x !== 13) wall(x, 9);
  // Center maze: vertical wall at col 15 (rows 7–11), gap at row 9
  for (let y = 7; y <= 11; y++) if (y !== 9) wall(15, y);

  // Bottom area: horizontal wall at row 15 (cols 2–8), gap at col 5
  for (let x = 2; x <= 8; x++) if (x !== 5) wall(x, 15);
  // Bottom area: horizontal wall at row 16 (cols 13–20), gap at col 17
  for (let x = 13; x <= 20; x++) if (x !== 17) wall(x, 16);
  // Bottom area: vertical wall at col 11 (rows 15–18), gap at row 16
  for (let y = 15; y <= 18; y++) if (y !== 16) wall(11, y);

  // ── Desks ───────────────────────────────────────────────────────────────
  // Guard: never overwrite a wall with a desk
  const desk = (x: number, y: number) => {
    if (map[y]![x]     !== 'wall') map[y]![x]     = 'desk';
    if (map[y]![x + 1] !== 'wall') map[y]![x + 1] = 'desk';
  };
  desk(2, 3);   // top-left cluster
  desk(2, 4);
  desk(12, 3);  // top-center
  desk(12, 4);
  desk(24, 2);  // elevator wing
  desk(2, 8);   // left maze (col 2 is clear; col 3 is a maze wall — guard prevents overwrite)
  desk(12, 7);  // center maze upper
  desk(22, 8);  // right maze

  // ── Elevator ────────────────────────────────────────────────────────────
  map[1]![27] = 'elevator';

  return map;
}

// ── Enemy helpers ──────────────────────────────────────────────────────────

function brenda(
  id: string,
  name: string,
  pos: { x: number; y: number },
  pool: { x: number; y: number }[],
): Enemy {
  return {
    id,
    kind: 'hr_rep',
    name,
    pos,
    hp: 2,
    maxHp: 2,
    displeased: false,
    chaseTicks: 0,
    patrolPath: pool,
    patrolIndex: 1,
    ticksUntilMove: 30,
    randomPatrol: true,
  };
}

// ── Factory ────────────────────────────────────────────────────────────────

export function createInitialState(): GameState {
  const map = buildMap();

  return {
    phase: 'playing',
    tick: 0,
    displeasedCount: 0,
    killsRequired: 2,
    map,

    player: {
      pos: { x: 2, y: 17 },
      hp: 3,
      maxHp: 3,
      inventory: [null, null],
      facing: 'up',
      speedBoostTicks: 0,
      invincibleTicks: 0,
    },

    enemies: [
      brenda('e1', 'Brenda from HR', { x: 5, y: 3 }, [
        { x: 2,  y: 1  }, { x: 14, y: 1  }, { x: 24, y: 1  },
        { x: 18, y: 4  }, { x: 6,  y: 4  }, { x: 1,  y: 3  },
      ]),
      brenda('e2', 'Brenda from Compliance', { x: 3, y: 9 }, [
        { x: 3,  y: 7  }, { x: 8,  y: 7  }, { x: 8,  y: 11 },
        { x: 3,  y: 11 }, { x: 13, y: 9  }, { x: 18, y: 7  },
        { x: 18, y: 11 }, { x: 25, y: 9  },
      ]),
      brenda('e3', 'Brenda from Facilities', { x: 3, y: 16 }, [
        { x: 2,  y: 14 }, { x: 8,  y: 14 }, { x: 5,  y: 17 },
        { x: 8,  y: 18 }, { x: 20, y: 14 }, { x: 25, y: 17 },
        { x: 25, y: 14 }, { x: 15, y: 18 },
      ]),
    ],

    collectibles: [
      { id: 'c1', kind: 'stapler',    pos: { x: 6,  y: 3  } },
      { id: 'c2', kind: 'hot_coffee', pos: { x: 16, y: 3  } },
      { id: 'c3', kind: 'stapler',    pos: { x: 3,  y: 13 } },
      { id: 'c4', kind: 'hot_coffee', pos: { x: 22, y: 10 } },
      { id: 'c5', kind: 'stapler',    pos: { x: 20, y: 17 } },
    ],

    log: [
      'Trapped in Vaultex Mutual. Find the EXIT elevator (top-right).',
      'Displease 2 Brendas with a stapler before the elevator will open.',
    ],
  };
}
