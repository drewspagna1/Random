# Hackathon Game Dev Challenge

> Build a playable game using agentic development patterns — the same workflow from the Claude Code presentation.

---

## The Challenge

You have one hackathon session to build a playable game from scratch using **agentic development patterns**: AGENTS.md-first, plan mode, TDD discipline, and skill use. The goal isn't just to ship a game — it's to demonstrate that you can wield an AI agent the way a senior engineer would: with intent, structure, and feedback loops.

---

## The Five Steps

These mirror the workflow from the presentation:

### 1. AGENTS.md First
Before writing a single line of game code, create your `AGENTS.md`. Define your tech stack, file structure conventions, naming patterns, testing approach, and any domain rules (e.g. "all game state lives in a single `GameState` object"). This is your agent's constitution.

### 2. Install Skills
Add any skills your agent will need. A PixiJS skill? A testing skill? A game loop pattern skill? Skills give your agent deep domain knowledge without you having to explain it every prompt.

### 3. Plan Mode
Before implementing each module (game loop, rendering, input, scoring, etc.), enter plan mode. Write the plan to `.plans/`. Review and approve before the agent writes code. No cowboy coding — plans first.

### 4. Execute + Playtest
Let the agent implement. Then **actually play the game**. Does it feel right? Is the input responsive? Is scoring correct? Playtesting is your test suite for game feel.

### 5. Encode Corrections
When playtesting reveals problems or you correct the agent's approach, encode those learnings back into `AGENTS.md`. Future prompts benefit from past corrections. Your AGENTS.md should end the session richer than it started.

---

## What to Build

Engine choice is open — pick what you know or want to learn:

| Option | Good for |
|--------|----------|
| **PixiJS** | High-performance 2D, sprite-based games |
| **Phaser** | Full-featured game framework, built-in physics |
| **Vanilla Canvas** | Minimal dependencies, full control |
| **Three.js** | 3D if you're feeling ambitious |

Game type is also open. Some ideas to spark thinking:
- Snake, Tetris, or Breakout (classic arcade)
- A platformer with one interesting mechanic
- A top-down shooter or dodge game
- A puzzle game with a twist

The simpler the concept, the more time you have to focus on the agentic process — which is what's being judged.

---

## Success Criteria

| What | Why it matters |
|------|----------------|
| `AGENTS.md` with real conventions | Shows you set intent before coding |
| `.plans/` with module plans before code | Shows plan → execute discipline |
| At least one playtest → re-plan → execute cycle | Shows feedback loops in action |
| Corrections encoded back into `AGENTS.md` | Shows the agent got smarter over the session |
| A game that runs without errors | The output has to actually work |

---

## How to Submit

### Standard flow

1. **Branch off game-time** in this repo:
   ```bash
   git checkout -b your-name/game-name
   ```
2. Build your game.
3. Open a PR to `main` when done.

### Started on a local branch already?

If you've been working in your own repo or on a different branch, here's how to move your work here:

```bash
# Add this repo as a remote
git remote add origin https://github.com/Roots-Automation/hackathon-agentic-game-dev.git
git fetch origin

# Create your submission branch from game-time
git checkout -b your-name/game-name origin/game-time

# Replay your commits on top of it
# Replace <first-commit-sha> with the SHA of your first game commit
git rebase --onto your-name/game-name <first-commit-sha>^ HEAD

# Push
git push -u origin your-name/game-name
```

Then open a PR from your branch to `game-time`.

---

## Judging Criteria

| Dimension | What we're looking for |
|-----------|----------------------|
| **Agentic Development Patterns** | Did you write `AGENTS.md` first? Are plans in `.plans/`? Did you use skills? Is there evidence of plan → playtest → re-plan cycles? |
| **Playability** | Is the game fun and actually playable? Does it run without errors? |
| **Code Quality** | Does the code follow the conventions in your `AGENTS.md`? Is it clean and consistent? |
| **Creativity** | Is the game concept interesting? Does it show original thinking? |
| **Documentation** | Is `AGENTS.md` meaningful? Are plan files substantive? Is there a game README explaining how to run it? |
| **Learning Evidence** | Does the commit history, `AGENTS.md`, and plan files show genuine iteration and learning through the agentic process? |

---

## Tips

- **Start with `AGENTS.md`** — even 10 minutes here pays off for the whole session
- **Keep game scope small** — a polished Snake beats a broken open-world RPG
- **Playtest early** — the first render that shows something on screen is a milestone worth stopping for
- **Let the agent surprise you** — when something works unexpectedly well, encode it; when it goes wrong, encode that too
- **Your AGENTS.md is evidence** — judges will read it; make it reflect real decisions you made, not a template

Good luck. Ship something fun.
