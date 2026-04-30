export type Action =
  | 'move_up'
  | 'move_down'
  | 'move_left'
  | 'move_right'
  | 'use_item';

// Map from key code → action
const KEY_MAP: Record<string, Action> = {
  ArrowUp:    'move_up',
  KeyW:       'move_up',
  ArrowDown:  'move_down',
  KeyS:       'move_down',
  ArrowLeft:  'move_left',
  KeyA:       'move_left',
  ArrowRight: 'move_right',
  KeyD:       'move_right',
  Space:      'use_item',
  KeyZ:       'use_item',
};

export type InputHandler = {
  /** Returns actions triggered this frame (cleared after each call). */
  consumeActions: () => Set<Action>;
  destroy: () => void;
};

export function createInputHandler(): InputHandler {
  const pending = new Set<Action>();

  function onKeyDown(e: KeyboardEvent) {
    const action = KEY_MAP[e.code];
    if (action) {
      e.preventDefault();
      pending.add(action);
    }
  }

  window.addEventListener('keydown', onKeyDown);

  return {
    consumeActions() {
      const snapshot = new Set(pending);
      pending.clear();
      return snapshot;
    },
    destroy() {
      window.removeEventListener('keydown', onKeyDown);
    },
  };
}
