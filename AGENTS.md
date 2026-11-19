<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Project Context (read before any task)

This repo's **application context, rules, decisions, and living state** all live in the [`docs/`](./docs/) folder. At session start (and whenever you need context), read:

1. [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — active context declaration, repo structure, architecture rules.
2. [`docs/RULES.md`](./docs/RULES.md) — behavioral rules (verify-don't-guess, RCA, commit/merge/release rules).
3. [`docs/PROJECT_STATE.md`](./docs/PROJECT_STATE.md) — living state: tech stack, ADR index, task board, known issues.
4. [`docs/CHANGELOG_AI.md`](./docs/CHANGELOG_AI.md) — append-only log; read the last few entries to see what changed recently.

Supporting docs: [`docs/PRD.md`](./docs/PRD.md) (product scope), [`docs/SCHEMA_DATABASE.md`](./docs/SCHEMA_DATABASE.md) (backend/DB: **Firebase-only**, ADR-0015), [`docs/DESIGN.md`](./docs/DESIGN.md) (design system), and [`docs/guides/`](./docs/guides/) (how-to workflows).

**Backend:** this repo is Firebase-only (client SDK + Admin SDK). PostgreSQL was archived to the `postgres-db` branch per ADR-0015 — do not reintroduce `pg`/`lib/db.ts` on `dev`/`main`.

**Three-strike stop rule:** all agents must follow `docs/RULES.md` **R1.9** — after more than 3 repeated attempts without new information or progress, stop, return partial results, and escalate with findings, 2–3 options, and one recommendation.
