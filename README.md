# My Boilerplate — Next.js Starter Template

A reusable **Next.js 16 (App Router)** starter template with a pinned shadcn
design system, a setup layer for two backend paths (PostgreSQL / Firebase), and
a documentation structure designed for **AI-assisted development** (and humans
too).

## Starting a new project from this template

1. Clone this repo (or use it as a GitHub template) under your new project name.
2. `npm install`
3. Create `.env` from `.env.example` — fill **either** the PostgreSQL group
   **or** the Firebase group (a project picks exactly one backend; see
   [`docs/SCHEMA_DATABASE.md`](./docs/SCHEMA_DATABASE.md)).
4. Update this README, [`docs/PRD.md`](./docs/PRD.md), and
   [`docs/PROJECT_STATE.md`](./docs/PROJECT_STATE.md) to describe **your**
   project, not this template.
5. Build your features. `docs/guides/HOW_TO_ADD_FEATURES.md` documents the
   workflow.

## Stack

| Layer | Tech |
|---|---|
| Framework | Next.js 16 (App Router) + React 19 + TypeScript (strict) |
| Styling | Tailwind CSS v4 |
| UI kit | shadcn (radix-rhea style, **pinned preset `b27Gdmim`**) + Lucide icons |
| DB (pick ONE) | PostgreSQL via `pg` (primary) or Firebase (client + admin SDK) — setup layer only, no schema yet |
| Tooling | ESLint + Prettier, Vitest + RTL (unit), Playwright (E2E) |

CI (lint + typecheck + build via GitHub Actions) is included — see
[`.github/workflows/ci.yml`](./.github/workflows/ci.yml).

## Quickstart

```bash
npm install
npm run dev      # http://localhost:3000
```

```bash
npm run build    # production build
npm run lint     # eslint
npx tsc --noEmit # typecheck
```

## Documentation Map

All documentation lives in [`docs/`](./docs/):

| File | Purpose |
|---|---|
| [`docs/RULES.md`](./docs/RULES.md) | Behavioral rules for AI assistants + state/change tracking protocols |
| [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) | Architecture rules + verified repo structure |
| [`docs/DESIGN.md`](./docs/DESIGN.md) | Design system: pinned preset, theme tokens, fonts |
| [`docs/PRD.md`](./docs/PRD.md) | Product requirements for this boilerplate |
| [`docs/SCHEMA_DATABASE.md`](./docs/SCHEMA_DATABASE.md) | Database: PostgreSQL setup (§1a) + Firebase alternative (§1b), schema template |
| [`docs/PROJECT_STATE.md`](./docs/PROJECT_STATE.md) | **Living state**: stack, decisions (ADRs), tasks, drift log |
| [`docs/CHANGELOG_AI.md`](./docs/CHANGELOG_AI.md) | **Living log**: one entry per change (append-only) — *local-only (gitignored)*; create from the template in `docs/RULES.md` §6.2 when first needed |
| [`docs/guides/`](./docs/guides/) | How-to workflows (see below) |

**Guides:**

- [Adding features](./docs/guides/HOW_TO_ADD_FEATURES.md) — branch → build → verify → log → merge
- [Modifying app details](./docs/guides/HOW_TO_MODIFY_APP.md) — theme, fonts, layout, metadata
- [Adding tests](./docs/guides/HOW_TO_ADD_TESTS.md) — testing setup and priorities
- [Deploying](./docs/guides/HOW_TO_DEPLOY.md) — Vercel default, alternatives, release flow
- [Debugging](./docs/guides/HOW_TO_DEBUG.md) — RCA loop + this repo's quirks
- [Writing/maintaining docs](./docs/guides/HOW_TO_WRITE_DOCS.md) — how to fill every file in `docs/`

> `docs/guides/CONTEXTS_B_C_D.md` (reference for Firebase/SPA variants) is **local-only** (gitignored); the canonical Firebase guidance lives in [`docs/SCHEMA_DATABASE.md` §1b](./docs/SCHEMA_DATABASE.md).

## Working with AI assistants

This repo is designed for AI-assisted development:

- `AGENTS.md` (repo root) is the always-on baseline every AI session reads first — it also carries the Master Skill (session boot sequence, conflict rules, quick-start prompts; merged from the former `AGENT_MASTER_SKILL.md`).
- `docs/RULES.md` defines behavior: verify-don't-guess, root-cause analysis, task tiers, honest RUN/NOT RUN reporting.
- `docs/PROJECT_STATE.md` + `docs/CHANGELOG_AI.md` (local-only) track reality so a fresh AI session picks up where the last one stopped.

Branch model: `main` (stable) ← `dev` (integration); feature branches `feat/*` off `dev`.

## Adding components (shadcn)

```bash
npx shadcn@latest add <component-name>
```

Only from the pinned preset (`b27Gdmim`, ADR-0001) — never random registries. Import:

```tsx
import { Button } from "@/components/ui/button";
```
