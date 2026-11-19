# My Boilerplate — Next.js Master Boilerplate

Repo: **https://github.com/IlamHM/moyen-boilerplate** (`origin`, branches `main` + `dev`)

A reusable **Next.js 16 (App Router) starter template** with a pinned shadcn design
system and a documentation structure designed for **AI-assisted development** (and
humans too).

## Why this exists

Every new project reinvents setup — framework config, lint, UI kit, docs, AI-agent
rules — producing inconsistency. This repo is the single curated starting point:
copy it, `npm install`, and start building features on day one.

## Stack

| Layer | Tech |
|---|---|
| Framework | Next.js 16 (App Router) + React 19 + TypeScript (strict) |
| Styling | Tailwind CSS v4 |
| UI kit | shadcn (radix-rhea style, **pinned preset `b27Gdmim`**) + Lucide icons |
| Theming | next-themes (light/dark/system, hotkey `d`) |
| Tooling | ESLint + Prettier |

Deliberately **not** included (add per project): auth, Firestore collections/rules, Cloud Functions.
CI (lint + typecheck + build via GitHub Actions) IS included — see
[`.github/workflows/ci.yml`](./.github/workflows/ci.yml). See `docs/PRD.md` for scope rationale.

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

All documentation lives in [`docs/`](./docs/) — **read these files first for application context** (architecture, rules, living state, and decisions):

| File | Purpose |
|---|---|
| [`docs/RULES.md`](./docs/RULES.md) | Behavioral rules for AI assistants + state/change tracking protocols |
| [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) | Architecture rules + verified repo structure |
| [`docs/DESIGN.md`](./docs/DESIGN.md) | Design system: pinned preset, theme tokens, fonts |
| [`docs/PRD.md`](./docs/PRD.md) | Product requirements for this boilerplate |
| [`docs/SCHEMA_DATABASE.md`](./docs/SCHEMA_DATABASE.md) | Database documentation (Firebase-only; Firestore template inside) |
| [`docs/PROJECT_STATE.md`](./docs/PROJECT_STATE.md) | **Living state**: stack, decisions (ADRs), tasks, drift log |
| [`docs/CHANGELOG_AI.md`](./docs/CHANGELOG_AI.md) | **Living log**: one entry per change (append-only) |
| [`docs/guides/`](./docs/guides/) | How-to workflows (see below) |

**Guides:**

- [Adding features](./docs/guides/HOW_TO_ADD_FEATURES.md) — branch → build → verify → log → merge
- [Firebase local dev](./docs/guides/HOW_TO_FIREBASE.md) — Emulator Suite setup, env vars, global firebase-tools convention
- [Adding auth](./docs/guides/HOW_TO_ADD_AUTH.md) — Firebase Auth recipe: client wiring, provider, route guards, login swap, rules tie-in
- [Modifying app details](./docs/guides/HOW_TO_MODIFY_APP.md) — theme, fonts, layout, metadata
- [Adding tests](./docs/guides/HOW_TO_ADD_TESTS.md) — no runner yet; setup guide inside
- [Deploying](./docs/guides/HOW_TO_DEPLOY.md) — Vercel default, alternatives, release flow
- [Debugging](./docs/guides/HOW_TO_DEBUG.md) — RCA loop + this repo's quirks
- [Writing/maintaining docs](./docs/guides/HOW_TO_WRITE_DOCS.md) — how to fill every file in `docs/`
- [Contexts B/C/D](./docs/guides/CONTEXTS_B_C_D.md) — reference for Firebase/SPA variants

## Working with AI assistants

This repo is designed for AI-assisted development:

- `AGENTS.md` (repo root) is the always-on baseline every AI session reads first — it also carries the Master Skill (session boot sequence, conflict rules, quick-start prompts; merged from the former `AGENT_MASTER_SKILL.md`).
- `docs/RULES.md` defines behavior: verify-don't-guess, root-cause analysis, task tiers, honest RUN/NOT RUN reporting.
- `docs/PROJECT_STATE.md` + `docs/CHANGELOG_AI.md` track reality so a fresh AI session picks up where the last one stopped.

Branch model: `main` (stable) ← `dev` (integration); feature branches `feat/*` off `dev`.

## Adding components (shadcn)

```bash
npx shadcn@latest add <component-name>
```

Only from the pinned preset (`b27Gdmim`, ADR-0001) — never random registries. Import:

```tsx
import { Button } from "@/components/ui/button";
```
