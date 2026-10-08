# PROJECT_STATE.md

> **Template state** — this file ships clean in the boilerplate. A forked project fills it with its own reality as work happens (maintenance contract: `docs/guides/HOW_TO_WRITE_DOCS.md` §2). The boilerplate's own living copy (full ADR/task history) lives only in the maintainer's workspace, not in this repo.

**Last Updated:** 2026-10-05
**Active Context:** A (Next.js) — evidence: `next@16.3.6` in `package.json`, `app/` dir present, `components.json` present
**Current Branch:** `main` (template release v0.1.0)

## 1. Project Summary

Project starter based on the moyen-boilerplate (Next.js App Router + pinned shadcn design system + PostgreSQL/Firebase setup layer). Replace this summary with your project's one-paragraph reality.

## 2. Tech Stack (Verified)

| Layer      | Technology             | Version  | Source of truth                     |
|------------|------------------------|----------|-------------------------------------|
| Framework  | Next.js (App Router)   | 16.3.6   | `package.json`                      |
| UI         | React                  | 19.2.8   | `package.json`                      |
| Language   | TypeScript (strict)    | ^5       | `package.json` + `tsconfig.json`    |
| Styling    | Tailwind CSS           | ^4       | `package.json` + `app/globals.css`  |
| UI kit     | shadcn (radix-rhea)    | ^4.21.1  | `package.json` + `components.json`  |
| Icons      | Lucide (lucide-react)  | ^1.50.0  | `package.json`                      |
| Theming    | next-themes            | ^0.4.6   | `package.json`                      |
| Class util | cn                     | ^0.4.0   | `package.json` + `lib/utils.ts`     |
| Charts     | Recharts (via shadcn `chart`) | ^3.8.0 | `package.json` + `components/ui/chart.tsx` |
| Tables     | @tanstack/react-table (headless) | ^9.2.4   | `package.json` |
| Toast      | sonner (via shadcn `sonner`)  | ^2.0.8 | `package.json` + `components/ui/sonner.tsx` |
| Maps       | Leaflet + react-leaflet (client-only, dynamic import) | 1.9.4 / 5.0.0 | `package.json` + `app/map/page.tsx` |
| Lint       | ESLint (eslint-config-next) | ^9 | `package.json` + `eslint.config.mjs`|
| Format     | Prettier (+tailwind plugin) | ^3.9.9 | `package.json`                  |
| DB (primary) | PostgreSQL via `pg` driver, no ORM (ADR-0002) | pg ^8.23.1, @types/pg ^8.23.1 (dev) | `package.json` + `lib/db.ts` |
| DB (alternative) | Firebase (client SDK + Admin SDK, ADR-0003) | firebase ^13.0.0, firebase-admin ^14.5.0 | `package.json` + `lib/firebase.client.ts` + `lib/firebase.admin.ts` |
| Auth | — NOT INSTALLED (direction decided: Better Auth default / Clerk opt-in per ADR-0004; Firebase Auth if the Firebase path is chosen per ADR-0003) | — | this file, §6 |
| Testing    | Vitest + RTL (unit) + Playwright (E2E) | vitest@4.1.11, @playwright/test@1.63.0 | `package.json` + `vitest.config.ts` + `playwright.config.ts` |

## 3. Architecture Snapshot

- **Folder conventions** (repo root = app root; alias `@/*` → repo root):
  - `app/` — routes, layouts (App Router), `globals.css`
  - `components/` — app components; `components/ui/` — shadcn preset components (52 components, see §6 ADR-0006 → renumbered here as part of the preset decision, ADR-0001)
  - `hooks/`, `lib/` — shared utilities (`lib/utils.ts` re-exports `cn`); `hooks/use-mobile.ts` (from sidebar preset)
  - `public/` — static assets
  - `docs/` — all documentation (see `docs/guides/HOW_TO_WRITE_DOCS.md`)
- **Data flow:** none yet (setup layer installed, no feature queries). UI-only.
- **Auth model:** none installed.
- **Key external services:** none.
- **Root layout providers:** `ThemeProvider` (next-themes) → `TooltipProvider` (delay 200ms) → children; `Toaster` (sonner) mounted inside `ThemeProvider`.
- **Fonts:** Instrument Sans (`--font-sans`), Geist Mono (`--font-mono`) via `next/font/google`.
- **Theming:** `next-themes` class strategy, `defaultTheme: "system"`, enableSystem, `d` hotkey toggles.
- **Business domains:** none yet (template pages: landing, login demo, dashboard demo, map demo, users demo, settings demo).

## 4. Data Model Summary

| Domain | Storage | Notes |
|--------|---------|-------|
| (none) | (none) | Setup layer only: `lib/db.ts` (PostgreSQL pool singleton) and `lib/firebase.client.ts` / `lib/firebase.admin.ts` (Firebase init). No schema, no collections, no queries yet — add your project's tables/collections in `docs/SCHEMA_DATABASE.md` when you build features. |

## 5. Env Vars (used vs available)

| Name | Scope | Required | Purpose |
|------|-------|----------|---------|
| `DATABASE_URL` | used by `lib/db.ts` | yes for the PostgreSQL path (ADR-0002) | Local PostgreSQL connection string; pool singleton consumed on first query |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | public client config (`lib/firebase.client.ts`) | yes for the Firebase path (ADR-0003) | Firebase Web app config (public by design; restrict usage in Google Cloud Console) |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | public client config | yes for the Firebase path | Firebase Auth domain |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | public client config | yes for the Firebase path | Firebase project ID |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | public client config | yes for the Firebase path | Firebase Storage bucket |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | public client config | yes for the Firebase path | Firebase Cloud Messaging sender ID |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | public client config | yes for the Firebase path | Firebase Web app ID |
| `FIREBASE_PROJECT_ID` | server-only (`lib/firebase.admin.ts`) | yes for the Firebase path | Service account project ID (server secret) |
| `FIREBASE_CLIENT_EMAIL` | server-only | yes for the Firebase path | Service account email (server secret) |
| `FIREBASE_PRIVATE_KEY` | server-only | yes for the Firebase path | Service account private key, `\n`-escaped in `.env` (server secret) |

> Fill the env vars for your project's chosen backend (PostgreSQL §1a or Firebase §1b in `docs/SCHEMA_DATABASE.md`); leave the other group commented out in `.env`.

## 5a. Maintenance Policy (two faces of this repo)

- **`main`** — the template: ships clean, no internal session history. `docs/CHANGELOG_AI.md` and `docs/guides/CONTEXTS_B_C_D.md` are gitignored (local-only) and will not exist in a fresh clone.
- **Maintenance workspace (`dev`)** — the boilerplate maintainer's own living docs live here, not in the template. If you cloned this to start a NEW project: this file is yours now — fill it with your project's reality; the upstream boilerplate is irrelevant to you.

## 6. ADR Index

> Renumbered for the template: ADR-0002/0003/0004 here are the boilerplate's ADR-0012/0014/0013 re-keyed so a forked project starts its own sequence clean. Same decisions, new IDs.

| ID | Decision | Date | Rationale | Status |
|----|----------|------|-----------|--------|
| ADR-0001 | Design system: **pinned shadcn preset `b27Gdmim`** (radix-rhea style); only add components from this preset via `npx shadcn@latest add` | (upstream) | A single versioned design source avoids drift across projects and keeps every component restylable in one place | Accepted |
| ADR-0002 | Backend-as-choice (primary): **PostgreSQL (local instance) + `pg` driver, no ORM by default**; Prisma/Drizzle remain documented alternatives. Setup layer installed (`lib/db.ts` pool singleton) | (upstream) | Local Postgres keeps the dev loop self-contained; a direct `pg` query layer is dependency-light and SQL-explicit; ORMs stay opt-in per project | Accepted |
| ADR-0003 | Backend-as-choice (alternative): **Firebase = documented alternative backend** — a project picks exactly ONE backend. Auth follows the chosen backend: PostgreSQL → Better Auth (ADR-0004), Firebase → Firebase Auth. Setup layer installed (`lib/firebase.client.ts` + `lib/firebase.admin.ts`) | (upstream) | A project may legitimately need managed auth, realtime, serverless-first — both setup paths ship so the project only fills env vars and writes feature code; the one-backend rule prevents dual-backend complexity | Accepted |
| ADR-0004 | Auth direction (docs-only): **Better Auth as the documented default** for the future auth layer; **Clerk as opt-in SaaS alternative**; **Auth.js/NextAuth v5 not recommended** (still beta; the project itself redirects to Better Auth) | (upstream) | Local-first, no-vendor-dependency stance; Better Auth works directly with own PostgreSQL (aligns with ADR-0002); implementation still per-project | Accepted |
| ADR-0005 | User-owned release gate: during development, AI must NEVER create, merge, or push a PR into `main` — that action belongs to the user alone. AI work stays on `dev` (or feature branches merged into `dev`) | (upstream) | The PR to `main` is a human gate on what enters the stable template | Accepted |

## 7. Known Issues / Tech Debt

| ID | Description | Severity | Workaround | Owner |
|----|-------------|----------|------------|-------|
| KI-1 | (none) — add rows as your project discovers issues | — | — | — |

## 8. Task Board

- [ ] TODO: Choose your backend and fill `.env` (PostgreSQL §1a or Firebase §1b in `docs/SCHEMA_DATABASE.md`)
- [ ] TODO: Add auth when needed (Better Auth default per ADR-0004 on the PostgreSQL path; Firebase Auth on the Firebase path per ADR-0003; Clerk opt-in)
- [ ] TODO: Add your project's DB schema when features require it (`docs/SCHEMA_DATABASE.md` §3 template)
- [ ] TODO: Update `docs/PRD.md` + README "Stack" + this file with your project's reality (summary, domains, env vars)
- [ ] TODO: Create `docs/CHANGELOG_AI.md` from the RULES.md §6.2 template and start logging changes (CHG-0001 = your first change)

## 8a. Backlog / Ideas (do not consider in scope)

- (none yet)

## 9. Active Task Journal

(none — start one via the RULES.md §6.5 task-journal format when you begin work)

## 10. Drift Log

| Date | Drift | Resolution |
|------|-------|------------|
| (none yet) | | |
