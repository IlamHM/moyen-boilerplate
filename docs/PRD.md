# PRD.md — Product Requirements (Master Boilerplate)

## 1. Overview

**Product:** A reusable Next.js starter template ("Master Boilerplate") that future app
projects copy as their starting point, guaranteeing identical tooling, conventions,
design system, and documentation structure across projects.

**Problem it solves:** every new project reinvents setup (framework, lint, UI kit, docs,
AI-agent rules), producing inconsistency and drift. This boilerplate is the single,
curated starting point.

**Success criteria:**
1. A new project can be started by copying this repo and be productive within minutes.
2. `npm install && npm run dev` works out of the box with zero manual config.
3. AI assistants (Cline/Cursor/Claude) behave consistently because rules + state live in the repo.
4. Design system is deterministic — same preset, same tokens, every project.

## 2. Target Users

| User | Need |
|---|---|
| Solo dev (owner) | Fast project starts; no setup decisions to re-make |
| AI coding assistants | Explicit rules, state files, and changelog to stay consistent across sessions |
| Future collaborators | Documentation that explains structure, conventions, and how to extend |

## 3. In Scope (installed today)

- Next.js 16 (App Router) + React 19 + TypeScript strict
- Tailwind CSS v4 with shadcn (radix-rhea) design system, pinned preset `b27Gdmim`
- Dark/light theming (next-themes) with system default + `d` hotkey
- Fonts: Instrument Sans + Geist Mono (next/font)
- ESLint (next config) + Prettier (+ tailwind plugin)
- **DB setup layer (CHG-0020 / ADR-0014):** PostgreSQL `pg` pool singleton (`lib/db.ts`, ADR-0012 Phase 1) AND Firebase client/admin init (`lib/firebase.client.ts` / `lib/firebase.admin.ts`) — a project picks exactly one backend at first use
- Testing: Vitest + React Testing Library (unit/component) + Playwright (E2E, local-only per ADR-0010) — installed since CHG-0014
- Documentation system: `docs/` (RULES, ARCHITECTURE, DESIGN, PRD, SCHEMA_DATABASE, PROJECT_STATE, CHANGELOG_AI, guides/)
- Git workflow: `main` + `dev` branches, branch naming convention

## 4. Out of Scope (deliberately not installed — add per project)

- DB schema/migrations/seeds (PostgreSQL Phase 2+ per ADR-0012; Firestore collections/rules/functions per ADR-0014 — the setup layer is installed, the data layer is per-project; document in `docs/SCHEMA_DATABASE.md`)
- Authentication (direction decided: Better Auth default / Clerk opt-in per ADR-0013 on the PostgreSQL path; Firebase Auth on the Firebase path per ADR-0014 — install when a project needs auth)
- CI/CD pipelines beyond the included lint+typecheck+build workflow (`.github/workflows/ci.yml`), remote hosting config
- i18n, analytics, error tracking (Sentry etc.)

**Rationale:** a boilerplate must stay minimal. Every optional layer adds maintenance
and upgrade burden for projects that don't use it. Opt-in, not opt-out.

## 5. Functional Requirements (current)

| ID | Requirement | Status |
|----|-------------|--------|
| FR-1 | Dev server starts with `npm run dev` | ✅ met |
| FR-2 | Production build via `npm run build` | ✅ met |
| FR-3 | Dark/light/system theme with hotkey toggle | ✅ met |
| FR-4 | Starter page demonstrates a preset Button | ✅ met |
| FR-5 | Full shadcn preset component set | ⬜ backlog (add per feature need) |
| FR-6 | Lint + format + typecheck pass clean | ✅ met (`npx tsc --noEmit` verified; lint/format run on demand) |
| FR-7 | Docs cover every workflow (feature/modify/test/deploy/debug) | ✅ met (this docs/ set) |
| FR-8 | State tracking (PROJECT_STATE + CHANGELOG_AI) | ✅ met |

## 6. Non-Functional Requirements

| ID | Requirement | Target |
|----|-------------|--------|
| NFR-1 | Typecheck clean | `npx tsc --noEmit` exits 0 |
| NFR-2 | Deterministic installs | lockfile committed; `npm ci` reproducible |
| NFR-3 | Accessibility | Radix primitives; semantic HTML; keyboard navigable |
| NFR-4 | No secrets in repo | `.env*` ignored; `.env.example` names only |
| NFR-5 | Fast cold start | minimal dependency surface; only what's in Scope |

## 7. Backlog (prioritized, not scheduled)

1. Test runner setup (Vitest + Playwright) — unblocks regression discipline
2. Remaining shadcn preset components (add on demand per feature)
3. ~~PostgreSQL (local) + `pg` driver layer~~ (SETUP DONE 2026-10-05, CHG-0020: `pg` + `lib/db.ts` pool singleton + Firebase alternative init installed, ADR-0014; schema/migrations remain per-project)
4. ~~Auth layer evaluation~~ (DONE 2026-10-05: ADR-0013 Better Auth default / Clerk opt-in / Auth.js excluded; ADR-0014 maps Firebase Auth to the Firebase path — implementation still per-project)
5. CI pipeline (GitHub Actions: lint + typecheck + test) — DONE (verified green 2026-10-05, TASK-0008)
6. ~~Remote repository~~ (DONE 2026-10-03: `origin` → https://github.com/IlamHM/moyen-boilerplate.git) + branch protection on `main` (CLOSED as SKIPPED by user decision, CHG-0019)

## 8. Acceptance Criteria for Changes

Every change merged to `dev` must satisfy:
- `npx tsc --noEmit` passes
- No new lint errors introduced
- `docs/CHANGELOG_AI.md` entry appended
- `docs/PROJECT_STATE.md` updated per the State Update Protocol (RULES.md §6.3)
- Feature work branched as `feat/<name>` from `dev` (see `docs/guides/HOW_TO_ADD_FEATURES.md`)
