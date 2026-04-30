import { createInitialState } from './state/initialState.js';
import { MusicEngine } from './audio/music.js';
import { movePlayer, checkCollectiblePickup, useItem, tickPlayer } from './logic/player.js';
import { tickEnemies } from './logic/enemy.js';
import { resolvePlayerEnemyCollision, resolvePlayerAttack } from './logic/combat.js';
import { checkWinLose } from './logic/winLose.js';
import { renderFrame } from './render/render.js';
import { createInputHandler } from './input/input.js';
import type { GameState } from './state/types.js';

// ── DOM setup ──────────────────────────────────────────────────────────────

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;
const overlay = document.getElementById('overlay') as HTMLDivElement;
const overlayMsg = document.getElementById('overlay-message') as HTMLDivElement;
const retryBtn = document.getElementById('retry-btn') as HTMLButtonElement;

// ── State ──────────────────────────────────────────────────────────────────

let state: GameState = createInitialState();
const input = createInputHandler();
const music = new MusicEngine();

// AudioContext requires a user gesture — start on first keypress
document.addEventListener('keydown', () => music.start(), { once: true });

function playSfx(src: string, volume = 0.6): void {
  const sfx = new Audio(src);
  sfx.volume = volume;
  sfx.play().catch(() => {});
}

function resetGame() {
  state = createInitialState();
  overlay.classList.remove('visible');
}

retryBtn.addEventListener('click', resetGame);

// ── Overlay management ─────────────────────────────────────────────────────

function updateOverlay() {
  if (state.phase === 'playing') {
    overlay.classList.remove('visible');
    return;
  }
  overlay.classList.add('visible');
  overlayMsg.className = state.phase;
  overlayMsg.textContent = state.phase === 'win'
    ? "EXTRACTED. You're free. For now."
    : 'PERFORMANCE REVIEW FAILED.\nYou have been permanently downsized.';
}

// ── Game loop ──────────────────────────────────────────────────────────────

function applyMovement(dir: Parameters<typeof movePlayer>[1]) {
  state = movePlayer(state, dir);
  // Speed boost: apply the same move a second time if boost is active
  if (state.player.speedBoostTicks > 0) {
    state = movePlayer(state, dir);
  }
}

function tick() {
  if (state.phase !== 'playing') return;

  const actions = input.consumeActions();

  if (actions.has('move_up'))    applyMovement('up');
  if (actions.has('move_down'))  applyMovement('down');
  if (actions.has('move_left'))  applyMovement('left');
  if (actions.has('move_right')) applyMovement('right');

  // Item use — try slot 0, fall back to slot 1
  if (actions.has('use_item')) {
    const slot = state.player.inventory[0] !== null ? 0 : 1;
    if (state.player.inventory[slot] !== null) {
      if (state.player.inventory[slot]!.kind === 'stapler') {
        state = resolvePlayerAttack(state, slot);
      } else {
        state = useItem(state, slot);
      }
    }
  }

  const staplersBefore = state.player.inventory.filter(i => i?.kind === 'stapler').length;
  state = checkCollectiblePickup(state);
  const staplersAfter = state.player.inventory.filter(i => i?.kind === 'stapler').length;
  if (staplersAfter > staplersBefore) playSfx('/stapler.mp3');
  state = tickEnemies(state, Math.random);
  state = resolvePlayerEnemyCollision(state);
  state = checkWinLose(state);
  state = tickPlayer(state);
  state = { ...state, tick: state.tick + 1 };
}

function loop() {
  tick();
  renderFrame(state, ctx);
  updateOverlay();
  requestAnimationFrame(loop);
}

loop();
window.addEventListener('unload', () => input.destroy());
