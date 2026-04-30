import type { GameState } from '../state/types.js';
import {
  PLAYER_COLOR, ENEMY_COLOR, STAPLER_COLOR, COFFEE_COLOR,
  HUD_BG, HUD_TEXT, LOG_TEXT,
} from './colors.js';

// ── Isometric constants ────────────────────────────────────────────────────

const TILE_W   = 64;   // diamond width in pixels
const TILE_H   = 32;   // diamond height in pixels (2:1 ratio)
const WALL_H   = 40;   // wall cube pixel height
const DESK_H   = 22;   // desk cube pixel height
const CANVAS_W = 960;
const CANVAS_H = 640;

const ISO = {
  bg:          '#1a1a2e',
  floor:       '#b0a890',
  floor_grid:  'rgba(0,0,0,0.15)',
  wall_top:    '#ccc0a8',
  wall_left:   '#8a7860',
  wall_right:  '#5e5040',
  desk_top:    '#a07840',
  desk_left:   '#7a5a28',
  desk_right:  '#523c18',
  elev_top:    '#ffd700',
  elev_left:   '#c8a000',
  elev_right:  '#906800',
} as const;

// ── Geometry ───────────────────────────────────────────────────────────────

function toIso(col: number, row: number): [number, number] {
  return [
    (col - row) * (TILE_W / 2),
    (col + row) * (TILE_H / 2),
  ];
}

function getCamera(state: GameState): [number, number] {
  const [px, py] = toIso(state.player.pos.x, state.player.pos.y);
  return [CANVAS_W / 2 - px, CANVAS_H / 2 - py + WALL_H];
}

// Filled diamond centered at (cx, cy)
function diamond(
  ctx: CanvasRenderingContext2D,
  cx: number, cy: number,
  color: string,
  stroke?: string,
) {
  const tw = TILE_W / 2, th = TILE_H / 2;
  ctx.beginPath();
  ctx.moveTo(cx,      cy - th);
  ctx.lineTo(cx + tw, cy);
  ctx.lineTo(cx,      cy + th);
  ctx.lineTo(cx - tw, cy);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 0.5;
    ctx.stroke();
  }
}

// Filled quadrilateral helper
function quad(
  ctx: CanvasRenderingContext2D,
  pts: [number, number][],
  color: string,
) {
  ctx.beginPath();
  ctx.moveTo(pts[0]![0], pts[0]![1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i]![0], pts[i]![1]);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

// Isometric cube: base center (cx, cy), rises h px upward
function isoBox(
  ctx: CanvasRenderingContext2D,
  cx: number, cy: number,
  h: number,
  topColor: string, leftColor: string, rightColor: string,
) {
  const tw = TILE_W / 2, th = TILE_H / 2;

  // Left (SW) face
  quad(ctx, [
    [cx - tw, cy - h],
    [cx,      cy - h + th],
    [cx,      cy + th],
    [cx - tw, cy],
  ], leftColor);

  // Right (SE) face
  quad(ctx, [
    [cx,      cy - h + th],
    [cx + tw, cy - h],
    [cx + tw, cy],
    [cx,      cy + th],
  ], rightColor);

  // Top face
  diamond(ctx, cx, cy - h, topColor);
}

// ── Tile rendering ─────────────────────────────────────────────────────────

function drawTile(
  ctx: CanvasRenderingContext2D,
  kind: string,
  sx: number, sy: number,
) {
  if (kind === 'wall') {
    isoBox(ctx, sx, sy, WALL_H, ISO.wall_top, ISO.wall_left, ISO.wall_right);
  } else if (kind === 'desk') {
    isoBox(ctx, sx, sy, DESK_H, ISO.desk_top, ISO.desk_left, ISO.desk_right);
  } else if (kind === 'floor') {
    diamond(ctx, sx, sy, ISO.floor, ISO.floor_grid);
  } else if (kind === 'elevator') {
    isoBox(ctx, sx, sy, DESK_H, ISO.elev_top, ISO.elev_left, ISO.elev_right);
    ctx.fillStyle = '#1a1a00';
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('★ EXIT', sx, sy - DESK_H);
  }
}

// ── 3D object primitives ───────────────────────────────────────────────────

function dropShadow(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  ctx.beginPath();
  ctx.ellipse(cx + 3, cy + 7, 20, 8, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.fill();
}

function cylinder(
  ctx: CanvasRenderingContext2D,
  cx: number, cy: number,
  rx: number, ry: number,
  topColor: string, sideColor: string,
  depth: number,
) {
  ctx.beginPath();
  ctx.ellipse(cx, cy + depth, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = sideColor;
  ctx.fill();
  ctx.fillStyle = sideColor;
  ctx.fillRect(cx - rx, cy, rx * 2, depth);
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = topColor;
  ctx.fill();
}

function specular(ctx: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number) {
  ctx.beginPath();
  ctx.ellipse(cx - rx * 0.28, cy - ry * 0.28, rx * 0.42, ry * 0.42, -0.4, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.fill();
}

// ── Collectibles ───────────────────────────────────────────────────────────

function drawStapler(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  dropShadow(ctx, cx, cy + 2);
  ctx.fillStyle = '#3d4a4a';
  ctx.fillRect(cx - 14, cy, 28, 7);
  ctx.fillStyle = STAPLER_COLOR;
  ctx.fillRect(cx - 14, cy - 7, 28, 8);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(cx - 14, cy - 7, 28, 2);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(cx - 10, cy - 1, 20, 2);
}

function drawCoffee(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  const topY = cy - 8;
  dropShadow(ctx, cx, cy + 2);
  cylinder(ctx, cx, topY, 11, 5, COFFEE_COLOR, '#a85a10', 8);
  ctx.beginPath();
  ctx.ellipse(cx, topY, 7, 3, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#3b1a00';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx + 13, topY + 3, 5, Math.PI * 0.3, Math.PI * 1.2);
  ctx.strokeStyle = '#a85a10';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  specular(ctx, cx, topY, 11, 5);
}

// ── Figures (player & enemies) ─────────────────────────────────────────────

function drawFigure(
  ctx: CanvasRenderingContext2D,
  cx: number, cy: number,
  bodyColor: string, sideColor: string,
  label: string,
) {
  const torsoY = cy - 10;
  const headY  = torsoY - 13;

  dropShadow(ctx, cx, cy);

  cylinder(ctx, cx, torsoY, 12, 5, bodyColor, sideColor, 7);
  specular(ctx, cx, torsoY, 12, 5);

  ctx.beginPath();
  ctx.arc(cx, headY, 7, 0, Math.PI * 2);
  ctx.fillStyle = '#f0c080';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, headY, 7, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(0,0,0,0.2)';
  ctx.lineWidth = 1;
  ctx.stroke();

  if (label) {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.font = 'bold 7px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, cx, torsoY);
  }
}

const FACING_DELTA: Record<string, [number, number]> = {
  up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0],
};

function drawPlayer(ctx: CanvasRenderingContext2D, state: GameState, sx: number, sy: number) {
  if (state.player.invincibleTicks > 0 && state.tick % 8 < 4) return;
  drawFigure(ctx, sx, sy, PLAYER_COLOR, '#2060a0', '');
  const [dx, dy] = FACING_DELTA[state.player.facing]!;
  ctx.beginPath();
  ctx.arc(sx + dx * 8, sy - 10 + dy * 4, 3, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fill();
}

function drawEnemy(
  ctx: CanvasRenderingContext2D,
  e: GameState['enemies'][0],
  sx: number, sy: number,
) {
  if (e.displeased) {
    drawFigure(ctx, sx, sy, '#e74c3c', '#922b21', '!!');
    ctx.beginPath();
    ctx.arc(sx, sy - 23, 11, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,100,50,0.6)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  } else {
    drawFigure(ctx, sx, sy, ENEMY_COLOR, '#7b241c', 'HR');
  }
}

// ── HUD ────────────────────────────────────────────────────────────────────

function itemUseHint(state: GameState): string {
  const item = state.player.inventory[0] ?? state.player.inventory[1];
  if (!item) return 'SPACE — (no item)';
  switch (item.kind) {
    case 'stapler':    return 'SPACE — fire stapler at nearby enemy';
    case 'hot_coffee': return 'SPACE — drink coffee (+1 HP)';
  }
}

function elevatorHint(state: GameState): string {
  const ex = 27, ey = 1;
  const { x: px, y: py } = state.player.pos;
  const dx = ex - px, dy = ey - py;
  const hDir = dx > 0 ? '→' : dx < 0 ? '←' : '';
  const vDir = dy > 0 ? '↓' : dy < 0 ? '↑' : '';
  if (dx === 0 && dy === 0) return '★ EXIT — step on this tile!';
  return `EXIT elevator: ${vDir}${hDir} (${Math.abs(dx)}r ${Math.abs(dy)}u away)`;
}

function fillRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: string) {
  ctx.fillStyle = c;
  ctx.fillRect(x, y, w, h);
}

function drawHUD(ctx: CanvasRenderingContext2D, state: GameState) {
  const { player } = state;
  const pad = 8, lineH = 17;
  const hudW = 280, hudH = pad * 2 + lineH * 3;

  fillRect(ctx, 0, 0, hudW, hudH, HUD_BG);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  ctx.fillStyle = '#e74c3c';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('HP ' + '♥'.repeat(player.hp) + '♡'.repeat(player.maxHp - player.hp), pad, pad);

  const slotLabel = (item: typeof player.inventory[0]) => {
    if (!item) return '—';
    if (item.kind === 'stapler')    return 'Stapler (SPACE→fire)';
    if (item.kind === 'hot_coffee') return 'Coffee  (SPACE→boost+heal)';
    return item.name;
  };
  ctx.fillStyle = HUD_TEXT;
  ctx.font = '11px monospace';
  ctx.fillText('[1] ' + slotLabel(player.inventory[0]), pad, pad + lineH);
  ctx.fillText('[2] ' + slotLabel(player.inventory[1]), pad, pad + lineH * 2);

  const hintH = lineH + pad;
  fillRect(ctx, 0, hudH, hudW, hintH, HUD_BG);
  ctx.fillStyle = '#f0c040';
  ctx.font = 'italic 10px monospace';
  ctx.fillText(itemUseHint(state), pad, hudH + pad / 2);

  const objY = hudH + hintH;
  const objH = lineH + pad;
  fillRect(ctx, 0, objY, hudW, objH, HUD_BG);
  const objMet = state.displeasedCount >= state.killsRequired;
  ctx.fillStyle = objMet ? '#2ecc71' : '#e74c3c';
  ctx.font = 'bold 10px monospace';
  ctx.fillText(
    objMet
      ? '✓ Objective met — elevator unlocked!'
      : `✗ Displease 2 Brendas (${state.displeasedCount}/${state.killsRequired})`,
    pad, objY + pad / 2,
  );

  const elevY = objY + objH;
  const elevH = lineH + pad;
  fillRect(ctx, 0, elevY, hudW, elevH, HUD_BG);
  ctx.fillStyle = '#ffd700';
  ctx.font = 'bold 10px monospace';
  ctx.fillText(elevatorHint(state), pad, elevY + pad / 2);

  if (player.speedBoostTicks > 0) {
    const boostY = elevY + elevH;
    fillRect(ctx, 0, boostY, hudW, lineH + pad, HUD_BG);
    ctx.fillStyle = '#00e5ff';
    ctx.font = 'bold 11px monospace';
    ctx.fillText(`⚡ SPEED BOOST ${(player.speedBoostTicks / 60).toFixed(1)}s`, pad, boostY + pad / 2);
  }
}

// ── Log ────────────────────────────────────────────────────────────────────

function drawLog(ctx: CanvasRenderingContext2D, state: GameState) {
  if (state.log.length === 0) return;
  const lineH = 15, pad = 6;
  const stripH = state.log.length * lineH + pad * 2;
  const y0 = CANVAS_H - stripH;
  fillRect(ctx, 0, y0, CANVAS_W, stripH, 'rgba(0,0,0,0.65)');
  ctx.fillStyle = LOG_TEXT;
  ctx.font = '11px monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  state.log.forEach((msg, i) => ctx.fillText(msg, pad, y0 + pad + i * lineH));
}

// ── Public API ─────────────────────────────────────────────────────────────

export function renderFrame(state: GameState, ctx: CanvasRenderingContext2D): void {
  const ROWS = state.map.length;
  const COLS = state.map[0]?.length ?? 0;
  const [camX, camY] = getCamera(state);

  // Void background
  ctx.fillStyle = ISO.bg;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Draw back-to-front: row-major order is correct iso z-order for this camera angle.
  // Entities are drawn immediately after their tile so they're never occluded by it.
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const tile = state.map[row]?.[col];
      if (!tile) continue;

      const [ix, iy] = toIso(col, row);
      const sx = ix + camX;
      const sy = iy + camY;

      // Cull tiles fully off-screen (generous margin for tall walls + figures)
      if (sx < -TILE_W || sx > CANVAS_W + TILE_W ||
          sy < -WALL_H * 2 || sy > CANVAS_H + TILE_H * 2) continue;

      drawTile(ctx, tile, sx, sy);

      // Collectibles
      for (const c of state.collectibles) {
        if (c.pos.x === col && c.pos.y === row) {
          if (c.kind === 'stapler') drawStapler(ctx, sx, sy - 6);
          else                      drawCoffee(ctx, sx, sy - 6);
        }
      }

      // Enemies
      for (const e of state.enemies) {
        if (e.pos.x === col && e.pos.y === row) drawEnemy(ctx, e, sx, sy);
      }

      // Player
      if (state.player.pos.x === col && state.player.pos.y === row) {
        drawPlayer(ctx, state, sx, sy);
      }
    }
  }

  drawHUD(ctx, state);
  drawLog(ctx, state);
}
