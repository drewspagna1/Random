# Plans

Each file in `modules/` is a spec for one game module.

## Naming
`NN_module_name.md` — two-digit prefix for ordering.

## Required sections per spec
- **Purpose** — one sentence
- **Dependencies** — other modules this needs
- **Files** — files to create or modify
- **Exports / Interface** — function signatures and type shapes
- **Implementation steps** — ordered checklist
- **Tests** — what Vitest covers
- **Verification** — how to confirm it works (manual or automated)
- **Assumptions** — anything not confirmed by the user

## Status tags
Use one of: `[ ] todo` · `[x] done` · `[~] in-progress` · `[!] blocked`
