# PROJECT_STATE.md

**Last Updated:** 2026-03-10 05:30 (UTC+7) by AI (Claude)
**Active Context:** A (Next.js) — evidence: `next@16.3.6` in `package.json`, `app/` dir present, `components.json` present
**Current Branch:** dev

## 1. Project Summary

Master Boilerplate: a reusable Next.js (App Router) starter template with a pinned,
versioned shadcn design system. Intended as the base for future app projects so every
project starts with identical tooling, conventions, and documentation structure.

## 2. Tech Stack (Verified)

| Layer      | Technology             | Version  | Source of truth                     |
|------------|------------------------|----------|-------------------------------------|
| Framework  | Next.js (App Router)   | 16.3.6   | `package.json`                      |
| UI         | React                  | 19.2.8   | `package.json`                      |
| Language   | TypeScript (strict)    | ^5       | `package.json` + `tsconfig.json`    |
| Styling    | Tailwind CSS           | ^4       | `package.json` + `app/globals.css`  |
| UI kit     | shadcn (radix-rhea)    | ^4.21.1  | `package.json` + `components.json`  |
| Icons      | Phosphor Icons         | ^2.1.10  | `package.json`                      |
| Theming    | next-themes            | ^0.4.6   | `package.json`                      |
| Class util | cn                     | ^0.4.0   | `package.json` + `lib/utils.ts`     |
| Lint       | ESLint (eslint-config-next) | ^9 | `package.json` + `eslint.config.mjs`|
| Format     | Prettier (+tailwind plugin) | ^3.9.9 | `package.json`                  |
| DB         | — NOT INSTALLED        | —        | see `docs/SCHEMA_DATABASE.md`       |
| Auth       | — NOT INSTALLED        | —        | —                                   |
| Testing    | — NOT INSTALLED        | —        | see `docs/guides/HOW_TO_ADD_TESTS.md` |

## 3. Architecture Snapshot

- **Folder conventions** (repo root = app root; alias `@/*` → repo root):
  - `app/` — routes, layouts (App Router), `globals.css`
  - `components/` — app components; `components/ui/` — shadcn preset components
  - `hooks/`, `lib/` — shared utilities (`lib/utils.ts` re-exports `cn`)
  - `public/` — static assets
  - `docs/` — all documentation (see `docs/guides/HOW_TO_WRITE_DOCS.md`)
- **Data flow:** none yet (no DB / API layer). UI-only.
- **Auth model:** none installed.
- **Key external services:** none.
- **Fonts:** Instrument Sans (`--font-sans`), Geist Mono (`--font-mono`) via `next/font/google`.
- **Theming:** `next-themes` class strategy, `defaultTheme="system"`, dark-mode hotkey `d`
  (implemented in `components/theme-provider.tsx`).

## 4. Data Model Summary

No database yet. When one is added, document tables/relations here and in
`docs/SCHEMA_DATABASE.md`.

## 5. Environment Variables (names only)

| Name | Scope | Required | Purpose |

## 6. Architectural Decisions (ADR Index)

| ID       | Decision                                                     | Date       | Rationale                                                      | Status  |
|----------|--------------------------------------------------------------|------------|----------------------------------------------------------------|---------|
| ADR-0001 | Pin shadcn preset `b27Gdmim` (radix base, pointer enabled)   | 2026-03-09 | All contributors get an identical design system; no ad-hoc `shadcn add` from random registries | Accepted |
| ADR-0002 | App lives at repo root (not `next-app/` subfolder)           | 2026-03-10 | Single source of truth for tooling; one `.gitignore`; simpler CI | Accepted |
| ADR-0003 | All docs centralized in `docs/`; `AGENT_MASTER_SKILL.md` is a thin entry point pointing there | 2026-03-10 | One documentation home; entry point stays small and stable | Accepted |
| ADR-0004 | Branch model: `main` (stable) + `dev` (integration); feature/fix/release/docs branches off `dev` | 2026-03-10 | Standard git-flow-lite, local-only until a remote is added | Accepted |

## 7. Known Issues / Tech Debt

| ID  | Description                                                          | Severity | Workaround | Owner |
|-----|----------------------------------------------------------------------|----------|------------|-------|
| KI-1| Many shadcn preset components not yet added (only `button` exists)   | Medium   | Add per `docs/guides/HOW_TO_ADD_FEATURES.md` | — |
| KI-2| No test runner installed                                             | Medium   | See `docs/guides/HOW_TO_ADD_TESTS.md` | — |
| KI-3| No remote repository configured (all commits local-only)             | Low      | Add remote when ready | — |
| KI-4| No `.env.example` file yet (no env vars defined)                     | Low      | Create when first env var is needed | — |

## 8. Task Board

- [ ] TODO: Add remaining preset components (see `docs/PRD.md` backlog)
- [ ] TODO: Set up test runner (Vitest + Playwright) — see guides
- [ ] TODO: Add DB layer when a project requires it (Prisma default)
- [ ] TODO: Configure remote repository
- [x] DONE: TASK-0001 — Reorganize repo root (was `next-app/`) and consolidate `.gitignore`
- [x] DONE: TASK-0002 — Split `AGENT_MASTER_SKILL.md` into `docs/` structure

## 9. Active Task Journal

### ACTIVE TASK: TASK-0002 — Split AGENT_MASTER_SKILL into docs/ structure
- **Status:** DONE
- **Goal:** Restructure single-file AI skill into a maintainable docs/ tree.
- **Plan (ordered, idempotent steps):**
  1. [x] Verify project facts (package.json, components.json, tsconfig, layout, theme) — files: read-only
  2. [x] Create core docs (RULES, ARCHITECTURE, DESIGN, PRD, SCHEMA_DATABASE) — files: docs/*
  3. [x] Create state files (PROJECT_STATE.md, CHANGELOG_AI.md) — files: docs/*
  4. [x] Create guides (features, modify, tests, deploy, debug, write-docs, contexts B/C/D) — files: docs/guides/*
  5. [x] Rewrite AGENT_MASTER_SKILL.md as thin entry point — files: AGENT_MASTER_SKILL.md
  6. [x] Rewrite README.md (project readme + context explanation) — files: README.md
  7. [x] Commit to `dev`
- **Files touched so far:** all docs/* + AGENT_MASTER_SKILL.md + README.md
- **Files NOT yet touched but required:** none
- **Partial-state warnings:** none
- **Resume instruction:** n/a (DONE)
- **Last checkpoint:** 2026-03-10 05:30 (UTC+7)

## 10. Drift Log

| Date       | Drift | Resolution |
|------------|-------|------------|
| 2026-03-10 | Root `.gitignore` previously contained a dead `drizzle` rule; repo never had drizzle | Removed in CHG-0001 |
| 2026-03-10 | `PROJECT_STATE.md` / `CHANGELOG_AI.md` did not exist at repo root during initial commits despite protocol requiring them (protocol itself lived only in AGENT_MASTER_SKILL.md) | Resolved by CHG-0002: files created in `docs/` (ADR-0003); retroactive CHG-0001 logged |
| 2026-03-10 | `next-env.d.ts` is git-ignored while Next 16 regenerates it — expected, keep ignoring | Accepted as intended |

|------|-------|----------|---------|
| —    | —     | —        | None defined yet. Keep `.env.example` updated when adding. |
