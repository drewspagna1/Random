# AGENTS.md

## Project: Office Dungeon Extraction

### Setting
You are trapped in the **Vaultex Mutual** insurance tower after hours — a cursed corporate monolith
owned by a fictional company whose motto is *"Coverage You Can Feel™"* (the dread kind).
Do not reference or resemble any real company.

---

### Stack
- TypeScript (strict mode)
- Vite for dev server and bundling
- Vitest for unit tests
- HTML5 Canvas 2D for rendering (no WebGL, no game engine)

---

### Directory layout

```
src/
  logic/        # Pure game logic — no DOM, no canvas, no side effects
  render/       # Canvas rendering only — reads state, draws, returns void
  state/        # State shape (types.ts) and initial state factories
  input/        # Input mapping: raw key events → named actions
  main.ts       # Entry point — wires game loop, input, render
.plans/
  modules/      # One spec file per module
tests/          # Vitest unit tests mirroring src/logic/
```

---

### Core rules

1. **Game state is a plain serializable object.** No class instances, no functions, no Dates in state.
2. **Logic functions are pure and deterministic.**
   Prefer signatures like:
   - `(state, action) => state`
   - `(state, dt) => state`
   No side effects inside logic. No `Math.random()` calls unless passed in as a parameter.
3. **Renderers** take `(state, ctx: CanvasRenderingContext2D)`, draw, return `void`.
4. **Never import from `render/` inside `logic/` or `state/`.**
5. **Tests cover all logic functions.** Rendering is tested manually.
6. **Before adding a new system**, add a module spec to `.plans/modules/` first.
7. **Tone:** absurd corporate humor. Items and enemies must have funny names and descriptions.

---

### Defaults (do not deviate without reason)

| Parameter | Value |
|---|---|
| Movement style | Grid (tile-to-tile snapping) |
| Tile size | 32px |
| Map size | 20 × 15 tiles (640 × 480 canvas) |
| Target run length | ~5 minutes |

---

### First playable: explicit out-of-scope list

Do **not** include these in the first playable build:

- Procedural generation (use a fixed hand-authored map)
- Meta-progression or unlocks
- Save / load
- Audio
- Multiple floors
- Minibosses
- Multiple enemy factions
- Inventory complexity beyond 1–2 item types

Add these only after the first playable loop is verified working.

---

### Dev commands

| Command | Purpose |
|---|---|
| `npm run dev` | Vite dev server — open `localhost:5173` |
| `npm run test` | Vitest watch mode |
| `npm run build` | Minified production bundle |

---

### Workflow

1. Write or update a `.plans/modules/NN_name.md` spec.
2. Implement logic first, tests second, rendering last.
3. Mark assumptions explicitly in plan files with **Assumption:** prefix.
4. When a new convention is established, update this file.
