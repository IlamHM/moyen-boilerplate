# PROJECT_STATE.md

> **Template state** — a forked project fills this file with its own reality as work happens (maintenance contract: `docs/guides/HOW_TO_WRITE_DOCS.md` §2). The boilerplate maintainer's full ADR/task history is not shipped in this template.

**Last Updated:** 2026-11-19 — template release v1.0.0 prep; awaiting user release PR
**Active Context:** A (Next.js) — evidence: `next@16.4.6` in `package.json`, `app/` dir present, `components.json` present
**Current Branch:** `main` (template release v1.0.0)

## 1. Project Summary

Project starter based on the moyen-boilerplate (Next.js App Router + pinned shadcn design system + Firebase setup). Replace this summary with your project's one-paragraph reality.

## 2. Tech Stack (Verified)

| Layer | Technology | Version | Source of truth |
|---|---|---|---|
| Framework | Next.js (App Router) | 16.4.6 | `package.json` |
| UI | React | 19.3.1 | `package.json` |
| Language | TypeScript (strict) | ^5 | `package.json` + `tsconfig.json` |
| Styling | Tailwind CSS | ^4.3.5 | `package.json` + `app/globals.css` |
| UI kit | shadcn (radix-rhea) | ^4.23.0 | `package.json` + `components.json` |
| Icons | Lucide (lucide-react) | ^1.76.0 | `package.json` |
| Theming | next-themes | ^0.4.6 | `package.json` |
| Class util | cn | ^0.5.2 | `package.json` + `lib/utils.ts` |
| Charts | Recharts (via shadcn `chart`) | ^3.11.0 | `package.json` + `components/ui/chart.tsx` |
| Tables | @tanstack/react-table (headless) | ^9.3.1 | `package.json` |
| Toast | sonner (via shadcn `sonner`) | ^2.0.8 | `package.json` + `components/ui/sonner.tsx` |
| Maps | Leaflet + react-leaflet (client-only) | 1.9.4 / 5.0.0 | `package.json` + `app/map/page.tsx` |
| Lint | ESLint (eslint-config-next) | ^9 / 16.4.6 | `package.json` + `eslint.config.mjs` |
| Format | Prettier (+tailwind plugin) | ^3.10.1 | `package.json` |
| Validation | Zod (env validation at boot) | ^4.6.7 | `package.json` + `lib/env.ts` |
| Backend | Firebase client SDK + Admin SDK (ADR-0005) | firebase ^13.4.0, firebase-admin ^14.5.1 | `package.json` + `lib/firebase.client.ts` + `lib/firebase.admin.ts` |
| Auth | Not installed; Firebase Auth recipe provided (ADR-0005) | — | `docs/guides/HOW_TO_ADD_AUTH.md` |
| Testing | Vitest + RTL (unit) + Playwright (E2E) | vitest@4.1.12, @playwright/test@1.65.1 | `package.json` + test configs |

## 3. Architecture Snapshot

- Repo root is the app root; import alias `@/*` maps to the repo root.
- `app/` contains routes, layouts, and global styles; `components/ui/` contains the pinned shadcn component set.
- `hooks/` and `lib/` contain shared utilities and Firebase setup.
- `docs/` centralizes architecture, conventions, workflows, and living project state.
- No application data layer, authentication flow, or business domains are installed.
- `ThemeProvider` → `TooltipProvider` wraps the root layout; sonner provides toast notifications.
- Instrument Sans and Geist Mono are loaded through `next/font/google`.

## 4. Data Model Summary

No project schema exists. Firebase client/Admin initialization, default-deny Firestore/Storage rules, an empty indexes skeleton, and Emulator Suite configuration are provided. Add collections and access patterns here and in `docs/SCHEMA_DATABASE.md` as features require them.

## 5. Environment Variables (names only)

| Name | Scope | Required | Purpose |
|---|---|---|---|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | public client config | yes | Firebase Web app API key |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | public client config | yes | Firebase Auth domain |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | public client config | yes | Firebase project ID |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | public client config | yes | Firebase Storage bucket |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | public client config | yes | Firebase Cloud Messaging sender ID |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | public client config | yes | Firebase Web app ID |
| `FIREBASE_PROJECT_ID` | server-only | yes | Service account project ID |
| `FIREBASE_CLIENT_EMAIL` | server-only | yes | Service account email |
| `FIREBASE_PRIVATE_KEY` | server-only | yes | Service account private key, `\n`-escaped in `.env` |

Optional local-only `FIRESTORE_EMULATOR_HOST` and `FIREBASE_AUTH_EMULATOR_HOST` variables are documented in `.env.example`. Never set them in production.

## 6. Architectural Decisions (ADR Index)

> ADRs are re-keyed for the template so a fork starts with a clean, coherent decision sequence. This index records shipped template decisions, not upstream maintainer history.

| ID | Decision | Date | Rationale | Status |
|---|---|---|---|---|
| ADR-0001 | Pin shadcn preset `b27Gdmim` (radix-rhea); add components only from this preset | (upstream) | One versioned design source prevents component drift | Accepted |
| ADR-0002 | Keep the application at repo root | (upstream) | One source of truth for tooling, ignores, and CI | Accepted |
| ADR-0003 | Centralize documentation in `docs/`; keep agent entry points thin | (upstream) | One documentation home with stable entry points | Accepted |
| ADR-0004 | Use `main` for the stable template and `dev` for integration; changes enter `main` only through a user-executed PR | (upstream) | A human gate protects the stable template | Accepted |
| ADR-0005 | Ship Firebase as the only backend; use Firebase Auth when authentication is required | (upstream) | A single managed backend avoids unused dual-backend complexity | Accepted |
| ADR-0006 | Use the shipped shadcn component set, Recharts, TanStack Table, sonner, and Lucide | (upstream) | These composable tools cover the template UI without unnecessary presentation overhead | Accepted |
| ADR-0007 | Use npm exclusively and commit `package-lock.json` | (upstream) | One package manager and lockfile keep installs consistent | Accepted |
| ADR-0008 | Use Vitest + React Testing Library for unit/component tests and Playwright for local E2E | (upstream) | ESM/TS-native unit testing with explicit browser-based E2E | Accepted |

## 7. Known Issues / Tech Debt

| ID | Description | Severity | Workaround | Owner |
|---|---|---|---|---|
| — | No project issues recorded; add rows as your project discovers them | — | — | — |

## 8. Task Board

- [ ] TODO: Rename the project in `package.json` and update this summary.
- [ ] TODO: Create a Firebase project, fill `.env`, and keep Admin credentials server-only.
- [ ] TODO: Add Firebase Auth when required, following `docs/guides/HOW_TO_ADD_AUTH.md`.
- [ ] TODO: Define project collections, indexes, and explicit security rules in `docs/SCHEMA_DATABASE.md`.
- [ ] TODO: Replace demo pages with project features and update the PRD, README, and this file.
- [ ] TODO: Create `docs/CHANGELOG_AI.md` from `docs/RULES.md` §6.2 and start logging changes at CHG-0001.
- [ ] TODO: Select and configure the deployment target, then verify a production deployment.

## 9. Active Task Journal

(none — start one using `docs/RULES.md` §6.5 when project work begins)

## 10. Drift Log

| Date | Drift | Resolution |
|---|---|---|
| — | No project drift recorded | — |
