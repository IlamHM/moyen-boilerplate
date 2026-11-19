# PROJECT_STATE.md

**Last Updated:** 2026-11-19 21:03 (UTC+7) by AI (Copilot) — CHG-0035: process rule addition (three-strike stop rule R1.9 + orchestrator router/delivery mandate)
**Active Context:** A (Next.js) — evidence: `next@16.4.6` in `package.json`, `app/` dir present, `components.json` present
**Current Branch:** `chore/dep-sweep` (off `dev` 50f2ef8; remote `origin` → https://github.com/IlamHM/moyen-boilerplate.git)

## 1. Project Summary

Master Boilerplate: a reusable Next.js (App Router) starter template with a pinned,
versioned shadcn design system. Intended as the base for future app projects so every
project starts with identical tooling, conventions, and documentation structure.

## 2. Tech Stack (Verified)

| Layer      | Technology             | Version  | Source of truth                     |
|------------|------------------------|----------|-------------------------------------|
| Framework  | Next.js (App Router)   | 16.4.6   | `package.json`                      |
| UI         | React                  | 19.3.1   | `package.json`                      |
| Language   | TypeScript (strict)    | ^5       | `package.json` + `tsconfig.json`    |
| Styling    | Tailwind CSS           | ^4.3.5   | `package.json` + `app/globals.css`  |
| UI kit     | shadcn (radix-rhea)    | ^4.23.0  | `package.json` + `components.json`  |
| Icons      | Lucide (lucide-react)  | ^1.76.0  | `package.json`                      |
| Theming    | next-themes            | ^0.4.6   | `package.json`                      |
| Class util | cn                     | ^0.5.2   | `package.json` + `lib/utils.ts`     |
| Charts     | Recharts (via shadcn `chart`) | ^3.11.0 | `package.json` + `components/ui/chart.tsx` |
| Tables     | @tanstack/react-table (headless) | ^9.3.1   | `package.json` |
| Toast      | sonner (via shadcn `sonner`)  | ^2.0.8 | `package.json` + `components/ui/sonner.tsx` |
| Maps       | Leaflet + react-leaflet (client-only, dynamic import) | 1.9.4 / 5.0.0 | `package.json` + `app/map/page.tsx` |
| Lint       | ESLint (eslint-config-next) | ^9 / 16.4.6 | `package.json` + `eslint.config.mjs`|
| Format     | Prettier (+tailwind plugin) | ^3.10.1 | `package.json`                  |
| Validation | zod (env validation at boot, `lib/env.ts`) | ^4.6.7 | `package.json` + `lib/env.ts` |
| DB (primary) | **Firebase only** (client SDK + Admin SDK, ADR-0015; PostgreSQL archived to `postgres-db` branch) | firebase ^13.4.0, firebase-admin ^14.5.1 | `package.json` + `lib/firebase.client.ts` + `lib/firebase.admin.ts` |
| Auth | — NOT INSTALLED (direction decided: **Firebase Auth** per ADR-0015; Better Auth/Clerk are archived alternatives on `postgres-db`) | — | `docs/PROJECT_STATE.md` §6 |
| Testing    | Vitest + RTL (unit) + Playwright (E2E) | vitest@4.1.12, @playwright/test@1.65.1 | `package.json` + `vitest.config.ts` + `playwright.config.ts` |

## 3. Architecture Snapshot

- **Folder conventions** (repo root = app root; alias `@/*` → repo root):
  - `app/` — routes, layouts (App Router), `globals.css`
  - `components/` — app components; `components/ui/` — shadcn preset components (52 components, see §6 ADR-0005)
  - `hooks/`, `lib/` — shared utilities (`lib/utils.ts` re-exports `cn`); `hooks/use-mobile.ts` (from sidebar preset)
  - `public/` — static assets
  - `docs/` — all documentation (see `docs/guides/HOW_TO_WRITE_DOCS.md`)
- **Data flow:** none yet (no DB / API layer). UI-only.
- **Auth model:** none installed.
- **Key external services:** none.
- **Root layout providers:** `ThemeProvider` (next-themes) → `TooltipProvider` (delay 200ms) → children; `Toaster` (sonner) mounted inside `ThemeProvider`.
- **Fonts:** Instrument Sans (`--font-sans`), Geist Mono (`--font-mono`) via `next/font/google`.
- **Theming:** `next-themes` class strategy, `defaultTheme="system"`, dark-mode hotkey `d`
  (implemented in `components/theme-provider.tsx`).

## 4. Data Model Summary

No database yet. When one is added, document tables/relations here and in
`docs/SCHEMA_DATABASE.md`.

## 5. Environment Variables (names only)

| Name | Scope | Required | Purpose |
|------|-------|----------|---------|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | public client config (`lib/firebase.client.ts`) | yes (Firebase is the only backend, ADR-0015) | Firebase Web app config (public by design; restrict usage in Google Cloud Console) |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | public client config | yes for the Firebase path | Firebase Auth domain |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | public client config | yes for the Firebase path | Firebase project ID |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | public client config | yes for the Firebase path | Firebase Storage bucket |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | public client config | yes for the Firebase path | Firebase Cloud Messaging sender ID |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | public client config | yes for the Firebase path | Firebase Web app ID |
| `FIREBASE_PROJECT_ID` | server-only (`lib/firebase.admin.ts`) | yes for the Firebase path | Service account project ID (server secret) |
| `FIREBASE_CLIENT_EMAIL` | server-only | yes for the Firebase path | Service account email (server secret) |
| `FIREBASE_PRIVATE_KEY` | server-only | yes for the Firebase path | Service account private key, `\n`-escaped in `.env` (server secret) |

## 6. Architectural Decisions (ADR Index)

| ID       | Decision                                                     | Date       | Rationale                                                      | Status  |
|----------|--------------------------------------------------------------|------------|----------------------------------------------------------------|---------|
| ADR-0001 | Pin shadcn preset `b27Gdmim` (radix base, pointer enabled)   | 2026-03-09 | All contributors get an identical design system; no ad-hoc `shadcn add` from random registries | Accepted |
| ADR-0002 | App lives at repo root (not `next-app/` subfolder)           | 2026-03-10 | Single source of truth for tooling; one `.gitignore`; simpler CI | Accepted |
| ADR-0003 | All docs centralized in `docs/`; `AGENT_MASTER_SKILL.md` is a thin entry point pointing there | 2026-03-10 | One documentation home; entry point stays small and stable | Accepted |
| ADR-0004 | Branch model: `main` (stable) + `dev` (integration); feature/fix/release/docs branches off `dev` | 2026-03-10 | Standard git-flow-lite, local-only until a remote is added | Accepted |
| ADR-0005 | UI foundation: full shadcn radix-rhea component set (52 files); charts = Recharts via `chart`; interactive tables = `@tanstack/react-table` (headless, `data-table` not in this registry); toast = sonner | 2026-03-10 | Recharts is composable, themeable via CSS vars, the shadcn-blessed path; TanStack Table is headless so presentational cost stays zero; sonner replaces legacy `toast`/`use-toast` | Accepted |
| ADR-0006 | npm is the single package manager; `pnpm-lock.yaml` deleted | 2026-03-10 | Two coexisting lockfiles cause phantom "missing dependency" bugs; npm was the last used and lockfile is committed | Accepted |
| ADR-0007 | `main` is protected: changes merge into `main` only via PR (locally: PR-equivalent with recorded user approval) | 2026-03-10 | User mandate; keeps `main` always reviewable/stable; operational rules in RULES.md §8 (R7.1, R7.5) | Accepted |
| ADR-0009 | During development, the PR/merge `dev` → `main` is performed exclusively by the user, never by the AI | 2026-10-03 | User mandate: AI keeps working on `dev` (feature branches → `dev`); release timing and the PR action itself are the user's call. Refines ADR-0007 (the PR-only rule stands; who executes it changes) | Accepted |
| ADR-0010 | Testing stack: Vitest + React Testing Library (unit/component, jsdom, globals on, colocated `*.test.tsx`); Playwright (E2E, `e2e/` dir, webServer auto-start). E2E local-only (not in CI) | 2026-10-03 | Vitest is ESM/TS-native (no jest friction with Next 16); colocated tests match shadcn convention; E2E in CI would need browser install + dev server (slow, flaky) with no deploy-preview env yet | Accepted |
| ADR-0008 | Icon library switched to `lucide-react` (replaces `@phosphor-icons/react`) | 2026-03-10 | Phosphor main entry calls `createContext` (client-only), breaking Server Components; Lucide is RSC-safe and the shadcn CLI default | Accepted |
| ADR-0011 | DB prep: Prisma + PostgreSQL adopted as the documented direction, implemented in phases; no packages/code installed yet (docs-only Phase 0) | 2026-10-03 | User mandate: record the roadmap now so projects inherit a decided path, but keep the boilerplate free of unused DB code; phases trigger only on real project need (plan in SCHEMA_DATABASE.md §1a) | Superseded by ADR-0012 |
| ADR-0012 | DB direction revised: **PostgreSQL (local instance) + `pg` driver, no ORM by default**; Prisma/Drizzle remain documented alternatives. Still docs-only — no packages/code installed; phases trigger on real project need | 2026-10-03 | User mandate: local Postgres keeps the dev loop self-contained; a direct `pg` query layer is dependency-light and SQL-explicit; ORMs stay opt-in per project. Revises ADR-0011 (plan location unchanged: SCHEMA_DATABASE.md §1a) | Superseded by ADR-0015 (preserved on `postgres-db` branch) |
| ADR-0013 | Auth direction (docs-only): **Better Auth as the documented default** for the future auth layer (self-hosted library, "auth lives inside your app", works directly with own PostgreSQL — aligns with ADR-0012; first-class credentials + email verification + session management built in; plugin ecosystem for passkey/2FA/organizations; joining Vercel). **Clerk as opt-in SaaS alternative** (prebuilt UI + dashboard, free up to 50K MRU/app, Pro from $20/mo, users hosted in Clerk's cloud — vendor lock-in, not self-contained). **Auth.js/NextAuth v5 not recommended**: still `next-auth@5.0.0-beta` and the project itself now redirects to Better Auth | 2026-10-05 | Research-driven: ADR-0012's local-first, no-vendor-dependency stance rules out Clerk as default; Better Auth is the same philosophy applied to auth (own DB via `pg`-compatible adapters, no SaaS dependency, MIT-style OSS); Auth.js is in maintenance/migration mode. No packages installed — triggers only when a real project needs auth | Superseded by ADR-0015 (Firebase Auth; Better Auth/Clerk archived on `postgres-db` branch) |
| ADR-0014 | Backend-as-choice: **PostgreSQL (`pg`, ADR-0012) = primary; Firebase = documented alternative** — a project picks exactly ONE. DB setup layer installed for both (Phase 1-equivalent: `lib/db.ts` pool singleton; `lib/firebase.client.ts` + `lib/firebase.admin.ts`). Auth follows the chosen backend: PostgreSQL → Better Auth (ADR-0013), Firebase → Firebase Auth. Context B reference in `docs/guides/CONTEXTS_B_C_D.md` slimmed to a pointer to `docs/SCHEMA_DATABASE.md` §1b to avoid duplicated guidance | 2026-10-05 | User mandate: future projects may legitimately need Firebase (managed auth, realtime, serverless-first), so both setup paths ship in the boilerplate instead of one hypothetical winning; the one-backend rule prevents accidental dual-backend complexity. Setup-only: no schema, rules files, or Cloud Functions installed — those remain per-project (SCHEMA_DATABASE.md §1a Phase 2+ / §1b) | **Superseded by ADR-0015** |
| ADR-0015 | **Firebase-only backend on `dev`/`main`; PostgreSQL archived to `postgres-db` branch** — `pg`/`@types/pg` deps removed, `lib/db.ts` deleted, docs updated to Firebase-primary. Auth direction: Firebase Auth (not Better Auth). Branch `postgres-db` (commit 7800906) is the standing snapshot for any project that needs PostgreSQL instead — restore `lib/db.ts` + deps from there | 2026-10-19 | User mandate: simplify the boilerplate to one backend (Firebase) since most new projects need managed auth/realtime; keeping PostgreSQL as a dormant alternative adds unused code and docs complexity. The `postgres-db` branch preserves the full dual-setup state for projects that explicitly need SQL | Accepted |

## 7. Known Issues / Tech Debt

| ID  | Description                                                          | Severity | Workaround | Owner |
|-----|----------------------------------------------------------------------|----------|------------|-------|
| KI-1| shadcn preset component set incomplete vs. my-erp reference: `form`, `data-table` NOT in radix-rhea registry (form handling via `field`/`item` instead); my-erp customs (`attachment`, `bubble`, `message`, `questionnaire`, `use-toast`) absent — build manually per feature when needed | Medium | Add per `docs/guides/HOW_TO_ADD_FEATURES.md` | — |
| KI-2| ~~No test runner installed~~ RESOLVED 2026-10-03: Vitest + RTL + Playwright installed (CHG-0014); unit tests run in CI, E2E local-only (`npm run test:e2e`) | — | — | — |
| KI-3| ~~No remote repository configured~~ RESOLVED 2026-10-03: `origin` → https://github.com/IlamHM/moyen-boilerplate.git; `main` + `dev` pushed with upstream tracking | — | — | — |
| KI-4| ~~No `.env.example` file yet~~ RESOLVED 2026-10-05: `.env.example` created with reserved `DATABASE_URL` (comment-only, Phase 1 per ADR-0012); firefox + webkit browsers installed and E2E full matrix verified 12/12 (CHG-0017) | — | — | — |
| KI-5| `next build` type-check worker crashes on this Windows host with exit code 3221225786 (0xC0000142 STATUS_DLL_INIT_FAILED); reported as "Failed to type check" with no detail. NOT a code error: `tsc --noEmit` passes and a full build passes with `typescript.ignoreBuildErrors` (compile + 8/8 static pages). CI (Linux) unaffected | Low | Verify types with `npx tsc --noEmit`; rely on CI for full build. If a local full build is ever required, investigate DLL/AV exclusions for `node.exe` worker processes | — |
| KI-6| ~~Branch protection on `main` not enabled~~ CLOSED 2026-10-05 by user decision (CHG-0019): GitHub branch protection requires GitHub Pro on private repos (API 403); user opted to **skip protection** — the manual release gate (ADR-0009/R7.5: user is the sole executor of `dev` → `main` PRs) is the standing mitigation. Revisit only if the repo goes public, the plan upgrades to GitHub Pro, or team size changes | — | — | — |
| KI-7| npm/node processes stall or die when run in foreground shells on this Windows host (terminal integration kills or swallows output; `tsc`/`next` sometimes exit with no diagnostics). Affects the AI's tooling loop, not the repo | Low | Run long commands detached (`start "<title>" cmd /c <cmd> && echo done > <flagfile>`) and poll for the flag file; keep commands short; rely on CI (Linux) for lint/build verification | — |

## 8. Task Board

- [x] DONE: TASK-0015 — Kill stale Prisma/PostgreSQL defaults so forks don't inherit them: `ARCHITECTURE.md` §3/§4 de-Prisma'd, `RULES.md` §1 priority 6 Firebase-first, ADR-0012/0013 status → Superseded by ADR-0015, Drift Log entry (CHG-0025)

### Roadmap TASK-0016..TASK-0026 (PM plan, recorded CHG-0026)

**Phase 1 — Hardening (boilerplate quality gates)**
- [x] DONE: TASK-0016 — Zod env validation at boot (`lib/env.ts`, wired into `lib/firebase.client.ts` + `lib/firebase.admin.ts`, replaces hand-rolled guards) — CHG-0026
- [x] DONE: TASK-0018 — `.env.example` audit/sync against the env schema (names only, grouping comments, Firebase Console pointers, comment-only Emulator Suite vars) — CHG-0026
- [x] DONE: TASK-0019 — Unit tests for `lib/env.ts` (`lib/env.test.ts`, colocated per ADR-0010; 10 tests: happy path, missing/malformed vars, server-leak guards) — CHG-0026
- [x] DONE: TASK-0017 — Error boundaries per route group (`app/error.tsx`, `app/dashboard/error.tsx`, shared `components/error-fallback.tsx` on the Next 16 `{ error, retry, reset }` props) + root `not-found.tsx`/`loading.tsx` + "DEMO ONLY" banner on `/login` (mitigates risk R-6 deceptive demo login) — CHG-0027. NOTE: the original board row read "Security/env audit pass" — scope was redefined by the user to error boundaries + demo banner; the security audit is now tracked as TASK-0027 below.
- [ ] TODO: TASK-0027 — Security/env audit pass (secret handling, `.gitignore` coverage, `NEXT_PUBLIC_` leak check, npm audit triage) — carried over from the original TASK-0017 row
- [x] DONE: TASK-0020 — Firestore starter files: default-deny `firestore.rules` + empty `firestore.indexes.json` + `storage.rules` + `firebase.json` (Emulator Suite wired, default ports) + `.gitignore` Firebase entries — CHG-0028. NOTE: this board row originally read "Server Action + Route Handler skeletons" — scope was redefined by the user to the Firestore starter; the server-action scope is carried over as TASK-0028 below.
- [ ] TODO: TASK-0028 — Server Action + Route Handler skeletons per RULES mutation pipeline (auth check → Zod → authorization → transaction → revalidation; typed `{ ok, data | error }` results) — carried over from the original TASK-0020 row

**Phase 2 — Firebase starter (usable backend foundation per ADR-0015)**
- [x] DONE: TASK-0021 — Emulator Suite dev loop: `npm run emulators` script (global firebase-tools convention — never a dependency), env-guarded `connectFirestoreEmulator` in `lib/firebase.client.ts` via new `lib/emulator.ts` helpers (HMR-safe `runOnce`), Admin SDK auto-honors emulator env vars (verified in node_modules), `docs/guides/HOW_TO_FIREBASE.md`, 12 new unit tests — CHG-0029. NOTE: this board row originally read "Firestore per-project files" — CHG-0028 already shipped those files as the default-deny skeleton; the user redefined TASK-0021 to its remaining substance (the dev loop CHG-0028 explicitly deferred here). Per-project collection rules remain SCHEMA_DATABASE §2 items 4+.
- [x] DONE: TASK-0022 — Firebase Auth recipe doc `docs/guides/HOW_TO_ADD_AUTH.md` (client wiring, AuthProvider, route guards, login swap, rules tie-in; docs-only — no auth code installed) (CHG-0030)
- [x] DONE: TASK-0023 — Fork-focused README quickstart, included-vs-per-project boundaries, first-fork checklist, and verified Documentation Map links (docs-only; CHG-0031). NOTE: the board originally described a Firestore repository pattern; the user redefined TASK-0023 to this README scope, and that implementation was not delivered.

**Phase 3 — Onboarding & release**
- [x] DONE: TASK-0024 — Deployment guide review against the actual repo: Vercel install/build commands, Node 20.9+, all nine Firebase env vars, emulator exclusions, Firebase rules/index deployment, and Firebase-only rollback guidance (docs-only; CHG-0032). DEGRADED verification: static/local checks only; no live Vercel/Firebase deploy because no sandbox account was confirmed (risk R-3), and no local `next build` (KI-5). NOTE: the original onboarding/fresh-clone scope was superseded by the user's deployment-review request; live checklist items remain open.
- [x] DONE: TASK-0025 — Dependency upgrade + audit sweep on `chore/dep-sweep` (user-redefined scope replacing the stale auth/env E2E board row): 19 patch/minor direct updates, semver-safe audit fixes, quarterly cadence, and full static/unit verification — CHG-0033. Five direct majors remain deferred to a future ADR-backed task (risk R-4); E2E NOT RUN because the upgraded Playwright browser executables are absent.

### Dependency maintenance

Run a dependency and `npm audit` sweep quarterly and before each template release. Patch/minor updates may ship without an ADR after the full verification gate; group them on a `chore/*` branch, use `npm install` (never `npm ci` per CHG-0024), and record exact from→to versions in CHANGELOG_AI. Major upgrades require a separate task and ADR (risk R-4). Never use `npm audit fix --force`; document unresolved advisories and their upstream/breaking-fix constraints instead.
- [ ] TODO: TASK-0026 — Release v0.2.0 template prep (RULES §8.4: fresh `release/v0.2.0-template` branch, R7.17 cleanup checklist + fresh-clone smoke test)

### General TODOs

- [ ] TODO: Firebase per-project files when a project adds Firestore (`firestore.rules`, `firestore.indexes.json`, `storage.rules`, `firebase.json`, Cloud Functions — `docs/SCHEMA_DATABASE.md` §2 checklist) — tracked as TASK-0021 above
- [ ] TODO: Add auth layer when a project requires it (**Firebase Auth** per ADR-0015; Better Auth/Clerk archived on `postgres-db` branch) — tracked as TASK-0022 above
- [x] DONE: TASK-0014 — Firebase-only backend: PostgreSQL archived to `postgres-db` branch (ADR-0015, CHG-0024); `pg` deps removed, `lib/db.ts` deleted, docs updated
- [ ] DONE: TASK-0013 — Repeatable release flow codified: RULES §8.4 (R7.15–R7.19 post-merge release prompt, release-branch-per-release, template cleanup checklist, one-way export), R7.5 amended (AI prompts but never executes the release PR), HOW_TO_DEPLOY §5 rewritten to the template model (CHG-0022, KI-7)
- [x] DONE: TASK-0012 — DB setup layer: PostgreSQL Phase 1 (`pg` + `lib/db.ts` pool singleton) + Firebase alternative (`firebase` / `firebase-admin` + `lib/firebase.client.ts` / `lib/firebase.admin.ts`) + ADR-0014 backend-as-choice + Context B docs consolidation (CHG-0020)
- [x] DONE: TASK-0010 — Branch protection on `main`: **closed as SKIPPED by user decision** (CHG-0019) — GitHub Pro / public repo not pursued; manual release gate (ADR-0009/R7.5) is the standing mitigation; KI-6 closed. Revisit triggers: repo goes public, GitHub Pro upgrade, or added collaborators.
- [x] DONE: TASK-0008 — CI pipeline verification (existing workflow `ci.yml` lint+typecheck+unit+build verified green on `dev` run 37312965385, 2026-10-05)
- [x] DONE: TASK-0009 — `.env.example` (KI-4 resolved, reserved `DATABASE_URL`) + Playwright firefox/webkit installed + E2E full matrix 12/12 passed (CHG-0017)
- [x] DONE: TASK-0011 — ADR-0013 auth direction (Better Auth default, Clerk opt-in, Auth.js not recommended) drafted (CHG-0018) and **Accepted by user** (CHG-0019)
- [x] DONE: Set up test runner (KI-2 resolved 2026-10-03: Vitest + RTL unit, Playwright E2E — CHG-0014, ADR-0010)
- [x] DONE: Configure remote repository (KI-3 resolved 2026-10-03: `origin` → https://github.com/IlamHM/moyen-boilerplate.git, `main` + `dev` pushed)
- [x] DONE: TASK-0001 — Reorganize repo root (was `next-app/`) and consolidate `.gitignore`
- [x] DONE: TASK-0002 — Split `AGENT_MASTER_SKILL.md` into `docs/` structure
- [x] DONE: TASK-0003 — UI Foundation: 52 shadcn components + Recharts + TanStack Table + sonner + scrollbar styles (ADR-0005/0006)
- [x] DONE: TASK-0004 — Kitchen-sink pages + Phosphor→Lucide icon migration (ADR-0008)
- [x] DONE: TASK-0005 — Composite form components (DatePicker/DateRangePicker, ImageField) + global search command palette (CHG-0010)
- [x] DONE: TASK-0006 — Test runner: Vitest + RTL + Playwright (CHG-0014, ADR-0010)
- [x] DONE: TASK-0007 — Flow polish: docs merge, avatar fix, notifications, landing→login→dashboard flow, chart variety, Leaflet map page (CHG-0015)

## 9. Active Task Journal

### TASK-0025 — Dependency upgrade + audit sweep — DONE
- **Status:** DONE on `chore/dep-sweep`, not merged; user-redefined scope supersedes the stale auth/env E2E board description.
- **Goal:** update every direct dependency within patch/minor boundaries, apply non-breaking security fixes, and leave all major upgrades for a future ADR.
- **Plan (ordered, idempotent steps):**
  1. [x] Read required context, confirm a clean worktree, and branch from `dev` 50f2ef8
  2. [x] Run `npm outdated` and the initial `npm audit` (35 findings: 1 critical, 12 high, 21 moderate, 1 low)
  3. [x] Upgrade 19 direct dependencies using `npm install`; preserve existing exact-pin styles; defer five direct majors
  4. [x] Apply `npm audit fix` without force; residual 13 findings (4 high, 9 moderate) require breaking/downgrade or upstream fixes
  5. [x] Verify sequentially: TypeScript PASS; lint PASS (0 errors, 15 pre-existing warnings); unit tests PASS (31/31 across 5 files)
  6. [x] Attempt local Playwright matrix: NOT RUN (all 15 tests failed before launch because the Playwright 1.65.1 Chromium/Firefox/WebKit executables are absent)
  7. [x] Docs: CHG-0033, §2 actual version changes, §8 DONE + maintenance cadence, this journal, Last Updated
  8. [x] Review final diff, commit, push; do not merge
- **Files touched:** `package.json`, `package-lock.json`, `AGENTS.md` (Next.js-generated managed heading), `docs/CHANGELOG_AI.md`, `docs/PROJECT_STATE.md`
- **Files NOT touched:** application logic, tests, `.github/agents/`, env files, Firebase config/rules, CI
- **Partial-state warnings:** residual audit advisories and deferred majors require separate follow-up; Playwright browser installation was not performed.
- **Resume instruction:** task complete; review/push branch only, no merge.
- **Last checkpoint:** 2026-11-19 20:20 (UTC+7)

### TASK-0024 — Deployment guide repo verification — DONE (degraded verification)
- **Status:** DONE on branch `docs/deploy-guide-review`, not merged. Docs/static verification only; live Vercel and Firebase deploys NOT RUN because no sandbox account was confirmed (risk R-3).
- **Goal:** walk the deployment guide as a fork deployment to Vercel + Firebase and correct every repo mismatch without changing application or infrastructure configuration.
- **Plan (ordered, idempotent steps):**
  1. [x] Read RULES, the full deployment guide, PROJECT_STATE §5/§7/§8, CHANGELOG_AI top entries, package scripts, next.config.ts, .env.example, firebase.json, lib/env.ts, and CI
  2. [x] Branch `docs/deploy-guide-review` off `dev` e475152
  3. [x] Verify all nine required env vars against `lib/env.ts` + `.env.example`; verify emulator vars are optional/local-only; verify Firebase config and absence of Prisma/DATABASE_URL
  4. [x] Verify Node >=20.9.0, Turbopack build default, Node/Docker deployment commands, and `output: "standalone"` against installed Next.js 16.3.6 docs/types
  5. [x] Update HOW_TO_DEPLOY with exact commands, nine names-only env vars, emulator exclusions, separate Firebase backend deployment, conditional Vercel auto-deploy wording, and explicit degraded-verification checklist
  6. [x] Verify: `npx tsc --noEmit --incremental false` PASS; `npm test` PASS (31/31 across 5 files); `npm run lint` PASS (0 errors, 15 pre-existing warnings); CI YAML read and cited as the Linux build verification path; `next build` NOT RUN (KI-5); live deploy NOT RUN (R-3)
  7. [x] Docs: CHG-0032, §8 DONE with degraded verification, this journal, Last Updated
  8. [x] Final diff verified; commit + push branch; do not merge
- **Files touched:** `docs/guides/HOW_TO_DEPLOY.md`, `docs/CHANGELOG_AI.md`, `docs/PROJECT_STATE.md`
- **Files NOT touched:** application code, package files, env files, Firebase config/rules, CI config
- **Remaining gaps requiring live infrastructure:** real Vercel install/build and production rendering/hydration/fonts; real Firebase client/Admin connectivity; rules/index deployment and authorization behavior; rollback/promotion behavior.
- **Resume instruction:** complete step 8 after reviewing the final diff; no merge or release prep.
- **Last checkpoint:** 2026-11-19 20:03 (UTC+7)

### TASK-0022 — Firebase Auth recipe (docs-only) — DONE
- **Goal:** ship a copy-pasteable Firebase Auth recipe guide; no code, no packages.
- **Steps:**
  1. [x] Read context (RULES, PRD §4, PROJECT_STATE §8/ADR-0015, HOW_TO_FIREBASE §4, SCHEMA_DATABASE §1a, HOW_TO_ADD_FEATURES, lib/firebase.client.ts, lib/emulator.ts, app/login/page.tsx, CHANGELOG_AI top 2)
  2. [x] Verify API names vs node_modules (firebase 13.0.0 / @firebase/auth 1.13.7 / firebase-admin 14.5.0): getAuth, onAuthStateChanged, signInWithEmailAndPassword, connectAuthEmulator, signOut, User, admin getAuth + verifyIdToken, error codes auth/invalid-credential | auth/invalid-email | auth/user-not-found | auth/too-many-requests
  3. [x] Branch `docs/auth-recipe` off `dev` 0bd191d
  4. [x] Create `docs/guides/HOW_TO_ADD_AUTH.md` (sections 1–9)
  5. [x] README Documentation Map link; HOW_TO_ADD_FEATURES pointer
  6. [x] CHG-0030 entry; §8 board; Last Updated
  7. [x] Verify: `npx tsc --noEmit --incremental false` PASS; `npm test` PASS (31/31) — see CHG-0030
  8. [x] Commit + push `docs/auth-recipe`; NOT merged (user-owned)
- **Resume instruction:** task complete; review PR on GitHub.

### ACTIVE TASK: TASK-0021 — Emulator Suite dev loop wiring + docs
- **Status:** DONE (on branch `feat/emulator-devloop`, pending user merge to `dev`)
- **Goal:** Close the CHG-0028 follow-up: make the Emulator Suite actually usable for local dev — start script, client-SDK emulator connect, documented firebase-tools install convention (global only, never a dependency), and a developer guide.
- **Plan (ordered, idempotent steps):**
  1. [x] Read context (RULES, SCHEMA_DATABASE §1a/§2, PROJECT_STATE §5/§7/§8, CHANGELOG_AI CHG-0028/CHG-0027, firebase.json, .env.example, lib/firebase.client.ts, lib/firebase.admin.ts, lib/env.ts) + note board-row mismatch (row said per-project files; CHG-0028 already shipped those → user redefined scope to the dev loop, precedent CHG-0027/CHG-0028)
  2. [x] Branch `feat/emulator-devloop` off `dev` (64be2d6)
  3. [x] Verify Admin SDK auto-emulator claim in node_modules (R1.1): `FIRESTORE_EMULATOR_HOST` read by `@google-cloud/firestore/build/src/index.js:614`, `FIREBASE_AUTH_EMULATOR_HOST` by `firebase-admin/lib/auth/auth-api-request.js:2051` → admin wiring = comment only, no code
  4. [x] `lib/emulator.ts` (parseHostPort / env getters / globalThis `runOnce`) + wire `connectFirestoreEmulator` into `lib/firebase.client.ts` (env-guarded, once-guarded) + `emulators` script in package.json
  5. [x] `lib/emulator.test.ts` — 12 tests on guard/parsing logic (real SDK connect not unit-tested — jsdom import disproportionate; noted in-file)
  6. [x] Verify: `tsc --noEmit --incremental false` PASS · `lint` PASS (0 errors, 15 pre-existing warnings) · `npm test` PASS (31/31) · `firebase emulators:exec --only firestore` PASS (global 15.23.0, clean boot + exit 0) · no `next build` (KI-5)
  7. [x] Docs: `docs/guides/HOW_TO_FIREBASE.md` (new), README Documentation Map link, SCHEMA_DATABASE §1a + §2 item 3 done, CHG-0029, §8 board, this journal, Last Updated
  8. [x] Commit + push branch; merge to `dev` left to the user (R7.12, `--no-ff`)
- **Files touched so far:** `package.json`, `lib/emulator.ts` (new), `lib/emulator.test.ts` (new), `lib/firebase.client.ts`, `lib/firebase.admin.ts`, `docs/guides/HOW_TO_FIREBASE.md` (new), `README.md`, `docs/SCHEMA_DATABASE.md`, `docs/CHANGELOG_AI.md`, `docs/PROJECT_STATE.md`
- **Files NOT yet touched but required:** none
- **Partial-state warnings:** none
- **Resume instruction:** none — task complete
- **Last checkpoint:** 2026-11-19 19:35 (UTC+7)

### ACTIVE TASK: TASK-0020 — Firestore starter files (rules + indexes + storage.rules + firebase.json)
- **Status:** DONE (on branch `feat/firestore-starter`, pending user merge to `dev`)
- **Goal:** Ship the Firebase security/config baseline (risk R-2 mitigation): default-deny Firestore + Storage rules with commented extension examples, empty valid indexes skeleton, and `firebase.json` wiring the Emulator Suite — so forks never deploy with console-default permissive rules.
- **Plan (ordered, idempotent steps):**
  1. [x] Read context (RULES, SCHEMA_DATABASE §1a/§2, PROJECT_STATE §5/§7/§8, ARCHITECTURE §4, CHANGELOG_AI top 2) + note board row mismatch (TASK-0020 row said server actions; user redefined scope → carried to TASK-0028, precedent CHG-0027)
  2. [x] Branch `feat/firestore-starter` off `dev` (dc2c320)
  3. [x] `firestore.rules` (default deny + commented auth/owner examples, TEMPLATE header) + `firestore.indexes.json` (empty skeleton) + `storage.rules` (default deny + commented auth example)
  4. [x] `firebase.json` (firestore rules/indexes + storage rules + emulators: 8080/9099/9199/4000, singleProjectMode)
  5. [x] `.gitignore`: add `.firebaserc`, `.firebase/`, `firebase-debug.log*`, `firestore-debug.log*`, `ui-debug.log*`, `database-debug.log*`
  6. [x] Verify: JSON parse PASS · `firebase emulators:exec --only firestore,storage` PASS (rules compile in real runtime, firebase-tools 15.23.0 via `npx --no-install`) · `tsc --noEmit` PASS · `lint` PASS (15 pre-existing warnings) · `npm test` PASS (19/19) · no new unit tests (static declarative config; rules behavior testing is per-project via Emulator Suite)
  7. [x] Docs: CHG-0028, §8 board (TASK-0020 DONE + TASK-0028 carried), this journal, SCHEMA_DATABASE §1a/§2, Last Updated
  8. [x] Commit + push branch; merge to `dev` left to the user (R7.12, `--no-ff`)
- **Files touched so far:** `firestore.rules` (new), `firestore.indexes.json` (new), `storage.rules` (new), `firebase.json` (new), `.gitignore`, `docs/CHANGELOG_AI.md`, `docs/PROJECT_STATE.md`, `docs/SCHEMA_DATABASE.md`
- **Files NOT yet touched but required:** none
- **Partial-state warnings:** none
- **Resume instruction:** none — task complete
- **Last checkpoint:** 2026-11-19 19:45 (UTC+7)

### ACTIVE TASK: TASK-0017 — Error boundaries per route group + "DEMO ONLY" banner on /login
- **Status:** DONE (on branch `feat/error-boundaries`, pending user merge to `dev`)
- **Goal:** Add App Router error-handling conventions (per ARCHITECTURE.md §4 "Error handling"): root `error.tsx` + `not-found.tsx` + `loading.tsx`, a dashboard-scoped `error.tsx`, and a prominent "DEMO ONLY — no real authentication" banner on the fake login page (mitigates risk R-6: forks shipping a deceptive login).
- **Plan (ordered, idempotent steps):**
  1. [x] Read context (RULES, ARCHITECTURE §2/§4, PROJECT_STATE §7/§8, DESIGN, CHANGELOG_AI CHG-0026) + verify Next 16.3.6 error-boundary prop signatures from `node_modules/next/dist/docs` (props are `{ error, retry, reset }` — `retry()` preferred, `reset()` kept as secondary)
  2. [x] Branch `feat/error-boundaries` off `dev` (db727ef)
  3. [x] `components/error-fallback.tsx` (shared client fallback UI) + `app/error.tsx` + `app/dashboard/error.tsx` (only segment where a scoped variant adds value — R1.5, no route groups exist to group)
  4. [x] `app/not-found.tsx` (server component, Empty + link home) + `app/loading.tsx` (Skeleton)
  5. [x] `/login` demo banner (Alert destructive variant, theme tokens only)
  6. [x] Tests: `app/error.test.tsx` (4), `app/not-found.test.tsx` (2), `e2e/not-found.spec.ts` (bogus URL → 404 → back home)
  7. [x] Verify: `npx tsc --noEmit --incremental false` PASS (0 errors) · `npm run lint` PASS (0 errors, 15 pre-existing warnings) · `npm test` PASS (19/19). `next build` NOT RUN (KI-5)
  8. [x] Docs: CHG-0027, §8 board (TASK-0017 DONE + TASK-0027 carries the original security-audit scope), this journal, Last Updated
  9. [x] Commit + push branch; merge to `dev` left to the user (R7.12, `--no-ff`)
- **Files touched so far:** `components/error-fallback.tsx` (new), `app/error.tsx` (new), `app/dashboard/error.tsx` (new), `app/not-found.tsx` (new), `app/loading.tsx` (new), `app/error.test.tsx` (new), `app/not-found.test.tsx` (new), `e2e/not-found.spec.ts` (new), `app/login/page.tsx`, `docs/CHANGELOG_AI.md`, `docs/PROJECT_STATE.md`
- **Files NOT yet touched but required:** none
- **Partial-state warnings:** `npm run format` (Prettier, config `printWidth: 80`) reformats ~36 committed files repo-wide — pre-existing formatting drift on `dev`, deliberately NOT included in this change (R1.5); flagged for a future chore task. Note: committed files are not currently prettier-clean, so running `npm run format` before commit will stage unrelated churn.
- **Resume instruction:** none — task complete
- **Last checkpoint:** 2026-11-19 19:15 (UTC+7)

### ACTIVE TASK: TASK-0016/0018/0019 — Zod env validation + .env.example audit + env unit tests
- **Status:** DONE (on branch `feat/env-validation`, pending user merge to `dev`)
- **Goal:** Replace the hand-rolled env guards in the Firebase initializers with a Zod-based fail-fast validation module (TASK-0016), sync `.env.example` against the schema with grouping comments + emulator placeholders (TASK-0018), and cover the module with colocated Vitest tests (TASK-0019).
- **Plan (ordered, idempotent steps):**
  1. [x] Read context (RULES, PROJECT_STATE §5/§7/§8, CHANGELOG_AI top entries, firebase modules, vitest config)
  2. [x] Commit pre-existing uncommitted changes (`.github/agents/*` + CHG-0025 docs edits) as WIP on `feat/env-validation`; branch implementation work off clean `dev`
  3. [x] Install `zod` (user-approved) — `npm install` (not `npm ci`, KI-7)
  4. [x] Create `lib/env.ts` (schemas, aggregated parse errors, lazy singletons, server-only separation)
  5. [x] Wire into `lib/firebase.client.ts` + `lib/firebase.admin.ts`
  6. [x] Create `lib/env.test.ts` (10 tests)
  7. [x] Update `.env.example` (schema sync + emulator comment group)
  8. [x] Verify: `npx tsc --noEmit --incremental false` PASS · `npm run lint` PASS (0 errors) · `npm test` PASS (13/13). `next build` NOT RUN (KI-5)
  9. [x] Docs: CHG-0026, §2 Tech Stack zod row, §8 roadmap TASK-0016..0026, this journal, Last Updated
  10. [x] Commit + push branch; merge to `dev` left to the user (R7.12, `--no-ff`)
- **Files touched so far:** `package.json`, `package-lock.json`, `lib/env.ts` (new), `lib/env.test.ts` (new), `lib/firebase.client.ts`, `lib/firebase.admin.ts`, `.env.example`, `docs/CHANGELOG_AI.md`, `docs/PROJECT_STATE.md`
- **Files NOT yet touched but required:** none
- **Partial-state warnings:** the branch carries a WIP commit (bf57ec1) of pre-existing uncommitted work (agent files + CHG-0025 docs edits) that should be cherry-picked/merged into `dev` separately — CHANGELOG_AI numbering assumes CHG-0025 lands before CHG-0026
- **Resume instruction:** none — task complete
- **Last checkpoint:** 2026-11-19 18:55 (UTC+7)

### ACTIVE TASK: TASK-0014 — Firebase-only backend: PostgreSQL archived to `postgres-db` branch
- **Status:** DONE
- **Goal:** Simplify the boilerplate to a single backend (Firebase) by removing PostgreSQL code/deps from `dev`/`main` and archiving the dual-setup state to a `postgres-db` branch.
- **Plan (ordered, idempotent steps):**
  1. [x] Commit pending AGENTS.md change (Core Rule 8) to `dev`
  2. [x] Create `postgres-db` branch from `dev` (7800906) + push to origin
  3. [x] Switch back to `dev`
  4. [x] Remove PostgreSQL: `npm uninstall pg @types/pg`, `git rm lib/db.ts`
  5. [x] Update `.env.example` — Firebase-only
  6. [x] Update `docs/SCHEMA_DATABASE.md` — Firebase primary, PostgreSQL archive section
  7. [x] Update `docs/PROJECT_STATE.md` — Tech Stack, env vars, ADR-0015, Task Board
  8. [x] Update `README.md` — Firebase primary
  9. [x] Update `docs/PRD.md` — In Scope / Out of Scope / Backlog
  10. [x] Update `docs/ARCHITECTURE.md` — Context A note
  11. [x] Update `docs/guides/CONTEXTS_B_C_D.md` — Context B pointer
  12. [x] Append CHG-0024 to `docs/CHANGELOG_AI.md`
  13. [x] Verify: `npx tsc --noEmit` PASS
  14. [x] Commit on `dev`
- **Files touched so far:** `package.json`, `package-lock.json`, `lib/db.ts` (deleted), `.env.example`, `docs/SCHEMA_DATABASE.md`, `docs/PROJECT_STATE.md`, `README.md`, `docs/PRD.md`, `docs/ARCHITECTURE.md`, `docs/guides/CONTEXTS_B_C_D.md`, `docs/CHANGELOG_AI.md`
- **Files NOT yet touched but required:** none
- **Partial-state warnings:** none
- **Resume instruction:** none — task complete
- **Last checkpoint:** 2026-10-19 02:37 (UTC+7)

### ACTIVE TASK: TASK-0013 — Repeatable release flow (post-merge release prompt + release-branch template protocol)
- **Status:** DONE
- **Goal:** Codify the v0.1.0 release pattern into standing rules so every future `dev` → `main` template release follows the same repeatable protocol: AI prompts the user to start release prep right after a `dev` merge; each release gets a fresh `release/vX.Y.Z-template` branch with the full template cleanup; `main` stays a one-way clean-template export.
- **Plan (ordered, idempotent steps):**
  1. [x] Read context (RULES §8.1–8.3, HOW_TO_DEPLOY §5, PROJECT_STATE, CHANGELOG_AI header) — files: read-only
  2. [x] User decision: release model = A (release branch per release, like v0.1.0; cleanup never happens on `dev`)
  3. [x] RULES.md — ADD §8.4 "Release Flow Rules" (R7.15–R7.19)
  4. [x] RULES.md — EDIT R7.5: AI never *executes* the release PR, but MUST issue the post-merge release prompt (R7.15 exception)
  5. [x] HOW_TO_DEPLOY.md §5 — REWRITE to the template release model (was: local `git checkout main && git merge dev`, which violated R7.1)
  6. [x] PROJECT_STATE.md — KI-7 added (host npm-detached-execution quirk, from CHG-0021 follow-up), TASK-0013 board entry, this journal
  7. [x] Docs: CHG-0022
  8. [x] Gap fix (CHG-0023, user-caught): R7.17 fresh-clone install smoke test (`npm ci` + `tsc --noEmit` in a temp clone of the release branch) + HOW_TO_DEPLOY §5 step 4
- **Files touched so far:** `docs/RULES.md`, `docs/guides/HOW_TO_DEPLOY.md`, `docs/PROJECT_STATE.md`, `docs/CHANGELOG_AI.md`
- **Files NOT yet touched but required:** none
- **Partial-state warnings:** none
- **Resume instruction:** none — task complete
- **Last checkpoint:** 2026-10-06 00:40 (UTC+7)

### ACTIVE TASK: TASK-0012 — DB setup layer (PostgreSQL Phase 1) + Firebase alternative + Context B consolidation
- **Status:** DONE
- **Goal:** Ship the setup-only DB layer for both backend choices (ADR-0014): PostgreSQL `pg` pool singleton (ADR-0012 Phase 1) and Firebase client/admin init modules; consolidate the Context B guide into `SCHEMA_DATABASE.md` §1b to remove duplicated guidance.
- **Plan (ordered, idempotent steps):**
  1. [x] Read context (RULES, SCHEMA_DATABASE, CONTEXTS_B_C_D, PRD, PROJECT_STATE, .env.example, package.json) — files: read-only
  2. [x] Branch `feat/db-firebase-setup` off `dev`
  3. [x] Install deps: `pg` ^8.23.1, `firebase` ^13.0.0, `firebase-admin` ^14.5.0, `@types/pg` ^8.23.1 (dev) — R3.10 justification in ADR-0014/CHG-0020
  4. [x] Create `lib/db.ts` — `pg.Pool` singleton on globalThis (hot-reload safe), lazy connect, loud DATABASE_URL guard
  5. [x] Create `lib/firebase.client.ts` — browser-safe init from `NEXT_PUBLIC_FIREBASE_*`, getApps() guard, loud missing-env guard
  6. [x] Create `lib/firebase.admin.ts` — server-only service-account init, `\n` unescape, default-app reuse, loud missing-env guard
  7. [x] Update `.env.example` — DATABASE_URL now used; Firebase client (6) + admin (3) env groups added (names only)
  8. [x] Verify: `npx tsc --noEmit` PASS (RUN, detached process — host terminal kills foreground npm/node)
  9. [x] Docs: SCHEMA_DATABASE §1/§1a/§1b, PROJECT_STATE §2/§5/§6/§8/§9, PRD §3/§4/§7, CONTEXTS_B_C_D Context B → pointer, CHG-0020
  10. [x] Version bump 0.0.1 → 0.1.0 (CHG-0020) + release prep done via `release/v0.1.0-template` (CHG-0021, commit 19d2119, pushed) — PR `release/v0.1.0-template` → `main` handed to the user for execution per ADR-0009/R7.5/R7.19
- **Files touched so far:** `package.json`, `package-lock.json`, `lib/db.ts`, `lib/firebase.client.ts`, `lib/firebase.admin.ts`, `.env.example`, `docs/SCHEMA_DATABASE.md`, `docs/PROJECT_STATE.md`, `docs/PRD.md`, `docs/guides/CONTEXTS_B_C_D.md`, `docs/CHANGELOG_AI.md`
- **Files NOT yet touched but required:** none (release prep = version bump only)
- **Partial-state warnings:** npm on this host stalls in foreground shells — long commands must run detached (`start "title" cmd /c ...`) with flag-file completion markers (matches the CHG-0017 downloader-stall note; candidate for a new KI)
- **Resume instruction:** if interrupted before step 10, commit the working tree (steps 3–9 verified) and continue with the version bump
- **Last checkpoint:** 2026-10-05 23:10 (UTC+7)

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

### ACTIVE TASK: TASK-0003 — UI Foundation (reusable component set)
- **Status:** DONE
- **Goal:** Full set of reusable UI components (cards, charts, tables, modals, icons, extra styles) from the pinned preset.
- **Plan (ordered, idempotent steps):**
  1. [x] Verify preset with one component (`shadcn add card`) — inspect output matches radix-rhea style
  2. [x] Batch add 50 components (full set incl. forms: calendar, combobox, field, input-group, ...) — 51 files created + `hooks/use-mobile.ts`
  3. [x] `npm install @tanstack/react-table` (`data-table` not in registry — installed headless lib instead)
  4. [x] Delete `pnpm-lock.yaml` (ADR-0006: npm single package manager)
  5. [x] `globals.css`: add `scrollbar-gutter: stable` + `scrollbar-thin` utility (webkit + firefox, dark-aware)
  6. [x] `app/layout.tsx`: add `TooltipProvider` (delay 200ms) + sonner `Toaster`
  7. [x] Verify: `npm run typecheck` PASS + `npm run build` PASS (Next 16.3.6 Turbopack, 14.9s compile)
  8. [x] Update docs (this file, CHANGELOG CHG-0003, DESIGN, ARCHITECTURE)
- **Files touched so far:** `components/ui/*` (52 files), `hooks/use-mobile.ts`, `package.json`, `package-lock.json`, `pnpm-lock.yaml` (deleted), `app/globals.css`, `app/layout.tsx`, `docs/*`
- **Files NOT yet touched but required:** none
- **Partial-state warnings:** none
- **Resume instruction:** n/a (DONE)
- **Last checkpoint:** 2026-03-10 07:10 (UTC+7)

### ACTIVE TASK: TASK-0004 — Kitchen-sink pages + Phosphor→Lucide icon migration
- **Status:** DONE
- **Goal:** Demo pages showcasing the UI foundation; replace Phosphor (client-only entry, RSC-breaking) with lucide-react.
- **Plan (ordered, idempotent steps):**
  1. [x] Create app-shell + demo pages (`/dashboard`, `/users`, `/settings`, `/login`)
  2. [x] Migrate 27 files from `@phosphor-icons/react` to `lucide-react` (codemod + manual fixes)
  3. [x] Fix fallout: `Calendar` name clash in settings page; missing icon mappings (Minus, ChartPie, Users)
  4. [x] Reinstall lucide-react cleanly; verify `npx tsc --noEmit` PASS
  5. [x] Update `components.json` iconLibrary + docs (DESIGN, PROJECT_STATE, README, CHANGELOG CHG-0005)
- **Files touched so far:** `app/**` (5 pages), `components/app-shell.tsx`, `components/ui/*` (21 files), `package.json`, `package-lock.json`, `components.json`, `docs/*`, `README.md`
- **Files NOT yet touched but required:** none
- **Partial-state warnings:** none
- **Resume instruction:** n/a (DONE)
- **Last checkpoint:** 2026-03-10 08:30 (UTC+7)

### ACTIVE TASK: TASK-0005 — Composite form components + global search
- **Status:** DONE
- **Goal:** Reusable date input (standard/popover size), image upload field, and a global search bar (command palette) wired across pages.
- **Plan (ordered, idempotent steps):**
  1. [x] Survey existing: `ui/calendar.tsx` (react-day-picker), `ui/command.tsx` + dialog/popover, users/settings pages
  2. [x] `lib/mock-data.ts` — shared users data (table + search index single source)
  3. [x] `components/date-picker.tsx` — DatePicker (single, closes on pick) + DateRangePicker (range, for filters)
  4. [x] `components/image-field.tsx` — click/drag-drop, preview, remove, MIME/size validation
  5. [x] `components/global-search.tsx` — ⌘K command palette, grouped results, param-carrying navigation
  6. [x] Integrate: app-shell header button, `/users?query=`, `/settings?tab=`, profile tab avatar + renewal date, preferences date-range demo
  7. [x] Verify: lint PASS, `tsc --noEmit` PASS (fresh), build compile+static 8/8 (type-check worker crash = KI-5, environment)
  8. [x] Docs: CHG-0010, Task Board, Task Journal, KI-5, Drift Log
- **Files touched so far:** `components/date-picker.tsx`, `components/image-field.tsx`, `components/global-search.tsx`, `lib/mock-data.ts` (new); `components/app-shell.tsx`, `app/users/page.tsx`, `app/settings/page.tsx`, `docs/CHANGELOG_AI.md`, `docs/PROJECT_STATE.md` (edited)
- **Files NOT yet touched but required:** none
- **Partial-state warnings:** none
- **Resume instruction:** n/a (DONE)
- **Last checkpoint:** 2026-10-03 11:20 (UTC+7)

### ACTIVE TASK: TASK-0006 — Test runner setup (Vitest + RTL + Playwright)
- **Status:** DONE
- **Goal:** Install and verify a full testing stack (unit + E2E), close KI-2, wire unit tests into CI.
- **Plan (ordered, idempotent steps):**
  1. [x] Read `docs/guides/HOW_TO_ADD_TESTS.md`; baseline `tsc --noEmit --incremental false` clean
  2. [x] Branch `feat/test-runner` off `dev`
  3. [x] Install dev deps (exact): vitest, @vitejs/plugin-react@^5, RTL (react/dom/jest-dom), jsdom, @playwright/test — v6 of plugin-react hit ERESOLVE vs shadcn's babel@7 pin, so pinned v5
  4. [x] `vitest.config.ts` + `vitest.setup.ts` (jsdom, globals, `@` alias, jest-dom matchers, vitest/globals types)
  5. [x] Smoke unit test `components/ui/button.test.tsx` → 3 passed
  6. [x] `playwright.config.ts` + `e2e/home.spec.ts` + `npx playwright install chromium` → 2 passed (chromium)
  7. [x] Scripts (`test`, `test:watch`, `test:e2e`, `test:e2e:ui`), `.gitignore` Playwright artifacts
  8. [x] CI: add Vitest step (lint → typecheck → unit → build); E2E stays local
  9. [x] Verify all green: vitest 3/3, playwright 2/2, tsc clean, lint 0 errors
  10. [x] Docs: CHG-0014, ADR-0010, KI-2 closed, Task Board, this journal, guide rewrite
- **Files touched so far:** `package.json`, `package-lock.json`, `vitest.config.ts`, `vitest.setup.ts`, `playwright.config.ts`, `components/ui/button.test.tsx`, `e2e/home.spec.ts`, `.gitignore`, `.github/workflows/ci.yml`, `docs/CHANGELOG_AI.md`, `docs/PROJECT_STATE.md`, `docs/guides/HOW_TO_ADD_TESTS.md`
- **Files NOT yet touched but required:** none
- **Partial-state warnings:** none
- **Resume instruction:** n/a (DONE)
- **Last checkpoint:** 2026-10-03 15:10 (UTC+7)

### ACTIVE TASK: TASK-0007 — Flow polish: docs merge, avatar fix, notifications, charts, Leaflet map
- **Status:** DONE
- **Goal:** Polish the demo app end-to-end: consolidate agent docs, fix the sidebar avatar collapse bug, add a notification popover, enforce the landing→login→dashboard flow separation, expand dashboard charts, add a `/map` page (Leaflet), and document the phased Prisma/Postgres plan (docs only).
- **Plan (ordered, idempotent steps):**
  1. [x] Branch `feat/flow-polish` off `dev`
  2. [x] Merge `AGENT_MASTER_SKILL.md` into `AGENTS.md` (Master Skill section); `git rm` the old file; update references in README, RULES, ARCHITECTURE
  3. [x] Fix avatar bug in `app-shell.tsx` footer: `SidebarMenuButton size="lg"` (shadcn-standard) — survives icon-collapse
  4. [x] Notification popover on the Bell button: ScrollArea list, unread dots/badge, "Mark all read"
  5. [x] Flow separation: landing CTAs → `/login` only; remove "Landing" from app nav + GlobalSearch (add `/map` entry); login footer link fixed
  6. [x] Dashboard charts: keep BarChart (add YAxis), add LineChart, stacked AreaChart, PieChart (traffic) with legends
  7. [x] Install `leaflet@^1.9.4` + `react-leaflet@^5.0.0` + `@types/leaflet` (dev); create `components/map-view.tsx` (theme-aware CARTO tiles, divIcon markers) + `app/map/page.tsx` (dynamic import, `ssr: false`)
  8. [x] Fix fallout: missing `LogIn` import; `Map` icon import shadowed the global `Map` constructor → alias `MapIcon` (app-shell, global-search)
  9. [x] E2E: rewrite `e2e/home.spec.ts` (landing→login CTA, login→dashboard, map page) — 4/4 pass on chromium
  10. [x] Docs: SCHEMA_DATABASE §1a phased plan, ADR-0011, CHG-0015, ARCHITECTURE `/map` route, Task Board + this journal
- **Files touched so far:** `AGENTS.md`, `README.md`, `docs/RULES.md`, `docs/ARCHITECTURE.md`, `docs/SCHEMA_DATABASE.md`, `docs/PROJECT_STATE.md`, `docs/CHANGELOG_AI.md`, `components/app-shell.tsx`, `components/global-search.tsx`, `components/map-view.tsx` (new), `app/page.tsx`, `app/login/page.tsx`, `app/dashboard/page.tsx`, `app/map/page.tsx` (new), `e2e/home.spec.ts`, `package.json`, `package-lock.json`
- **Files NOT yet touched but required:** none
- **Partial-state warnings:** none
- **Resume instruction:** n/a (DONE)
- **Last checkpoint:** 2026-10-03 17:40 (UTC+7)

## 10. Drift Log

| Date       | Drift | Resolution |
|------------|-------|------------|
| 2026-11-19 | `docs/ARCHITECTURE.md` §3 target structure (`/prisma (or /drizzle)`) and §4 rules (`prisma migrate`, ORM runtime) plus ADR-0012/ADR-0013 still carrying "Accepted" status contradicted ADR-0015 (Firebase-only) — forked projects could inherit a Prisma/Postgres-first read | Fixed in CHG-0025: ARCHITECTURE rewritten Firebase-first, ADR-0012/0013 marked Superseded by ADR-0015, RULES.md §1 priority 6 made Firebase-first |
| 2026-03-10 | Root `.gitignore` previously contained a dead `drizzle` rule; repo never had drizzle | Removed in CHG-0001 |
| 2026-03-10 | `PROJECT_STATE.md` / `CHANGELOG_AI.md` did not exist at repo root during initial commits despite protocol requiring them (protocol itself lived only in AGENT_MASTER_SKILL.md) | Resolved by CHG-0002: files created in `docs/` (ADR-0003); retroactive CHG-0001 logged |
| 2026-03-10 | `next-env.d.ts` is git-ignored while Next 16 regenerates it — expected, keep ignoring | Accepted as intended |
| 2026-03-10 | `data-table` and `form` items do NOT exist in the radix-rhea pinned registry (CLI error "not found") | Recorded in ADR-0005 + KI-1; TanStack Table installed manually; form handling via `field`/`item` |
| 2026-03-10 | RULES.md had layout drift from CHG-0002: §6.5 Task Journal Rules and R1.6–R1.8 were appended at file end instead of their proper sections | Fixed in CHG-0004 (moved to correct locations during §8 insertion) |
| 2026-10-03 | Merge commit 2b6d072 used git's default message ("Merge branch 'feat/pages-kitchen-sink' into dev") without the required TASK-ID reference (R7.12) — unlike previous merges 1f34a98/8cd9cca | Cannot rewrite history on `dev` (R7.11); recorded here as corrective entry CHG-0006. Future merges must use `git merge --no-ff -m "merge: <branch> into dev (TASK-XXXX ...)"` |
| 2026-10-03 | Merged branches not deleted after merge (R7.4): `feat/pages-kitchen-sink` (after 2b6d072) and `feat/ui-foundation` (after 1f34a98) both survived; also flagged as CHG-0005 follow-up but not executed | Fixed in CHG-0006: both branches deleted with `git branch -d` (fully merged, no commits lost) |
| 2026-10-03 | All docs entries dated 2026-03-09/10 but actual git commit dates are 2026-10-03 (date confusion during earlier sessions). Changelog is append-only, so old entries stay as-is | Noted in CHG-0006; new entries use verified real dates (cross-checked with `git log`) |
| 2026-10-03 | Docs claimed "local-only / no remote" (KI-3) but `origin` → github.com/IlamHM/moyen-boilerplate.git was configured by the user; branches had never been pushed | Resolved in CHG-0008: `main` + `dev` pushed with `-u`; KI-3 closed; all docs references updated |
| 2026-10-03 | `npx tsc --noEmit` returned a false PASS during TASK-0005 because stale `tsconfig.tsbuildinfo` (incremental cache) hid 3 real type errors; deleting the cache exposed them | Fixed pre-commit; lesson recorded: when typecheck results are surprising, re-run with `--incremental false` (or delete `tsconfig.tsbuildinfo`) before trusting the result. See also KI-5 |
| 2026-10-03 | `next build` on this Windows host crashes the type-check worker (exit 3221225786 / 0xC0000142) and reports "Failed to type check" with no diagnostic; misleading vs. actual `tsc` results | Recorded as KI-5; verified NOT a code error (build passes with `ignoreBuildErrors`, `tsc --noEmit` passes); CI on Linux unaffected |
| 2026-10-03 | CHG-0010's verification claimed "lint PASS" but 3 lint errors existed (react-hooks v6 rules: `set-state-in-effect`, `use-memo` inline) — the verification run was not trustworthy; two errors were in preset files (`ui/carousel.tsx`, `hooks/use-mobile.ts`) that predate react-hooks v6 | Fixed in CHG-0011; lesson: lint output must be re-checked after any dependency-adjacent change, and CI is the source of truth (this is exactly what CI would have caught) |
| 2026-10-03 | Commit `7a6b269` (CHG-0012) landed with the CHG-ID in its message BEFORE the changelog entry and docs updates existed — inverted order vs. protocol (docs should be updated in the same change) | Corrective record: CHG-0012 changelog entry + PROJECT_STATE update committed immediately after; lesson: update CHANGELOG_AI.md/PROJECT_STATE.md BEFORE committing, not after |

