# ARCHITECTURE.md — Context A (Next.js)

> This repo is **Context A: Next.js (App Router) + TypeScript strict**. Evidence: `next@16.4.6` + `app/` dir in `package.json`/repo, `components.json` (shadcn) present.
> Architectural targets below are **not mandates to rewrite the repo** — where the repo diverges, follow the repo and flag the drift to the user.
> For the other boilerplate contexts (B: Next.js+Firebase, C: React SPA+PostgreSQL, D: React SPA+Firebase), see `docs/guides/CONTEXTS_B_C_D.md`.

## 1. Context Detection (run at every session start)

| Signal | Indicates |
|---|---|
| `next` in dependencies + `app/` or `pages/` dir | Next.js |
| `vite` + `react-router` / no `next` | React SPA |
| `prisma`, `drizzle-orm`, `pg`, `knex`, `typeorm` | PostgreSQL |
| `firebase`, `firebase-admin`, `firestore.rules`, `firebase.json` | Firebase |
| `components.json` in repo root | shadcn/ui installed → check preset ID (this repo: `b27Gdmim`, ADR-0001) |
| `radix-ui` in dependencies | Radix-based UI (base = radix) |

> **NOTE (ADR-0015, CHG-0024):** this repo ships **Firebase only** as the
> backend setup layer (`firebase` + `firebase-admin`). PostgreSQL was archived
> to the `postgres-db` branch (commit 7800906) — `pg`/`@types/pg` and `lib/db.ts`
> are no longer on `dev`/`main`. The repo is still **Context A** (UI-only, no
> DB actually wired); a forked project's chosen backend is the one whose env
> vars are filled in `.env` and whose feature code is used.

Declare in the first response: `ACTIVE CONTEXT: [A|B|C|D|HYBRID|OTHER] — Evidence: <files/deps>`.
This repo currently declares **Context A** (UI-only; Firebase setup layer present per ADR-0015, no Firestore schema/auth yet).

## 2. Verified Structure (as it exists today)

```
/ (repo root = app root; import alias @/* → repo root)
├── app/
│   ├── layout.tsx        # root layout: fonts, ThemeProvider, TooltipProvider, Toaster (sonner)
│   ├── page.tsx          # landing page (marketing, pre-login; all CTAs → /login)
│   ├── login/page.tsx    # demo login (no real auth; routes to /dashboard)
│   ├── dashboard/page.tsx # analytics kitchen-sink: Bar/Line/Area/Pie charts via shadcn chart
│   ├── map/page.tsx      # Leaflet map (client-only via next/dynamic ssr:false, CARTO light/dark tiles)
│   └── globals.css       # Tailwind v4 + shadcn theme tokens (oklch) + scrollbar-thin utility
├── components/
│   ├── ui/               # shadcn preset components (52 components, ADR-0005)
│   └── theme-provider.tsx  # next-themes wrapper + dark-mode hotkey "d"
├── hooks/                # use-mobile.ts (sidebar); create per-feature hooks here
├── lib/
│   └── utils.ts          # re-exports cn
├── public/               # static assets
├── docs/                 # ALL documentation (see docs/guides/HOW_TO_WRITE_DOCS.md)
├── AGENTS.md             # always-on agent baseline + Master Skill entry point → docs/
├── components.json       # shadcn config (committed; MUST NOT be git-ignored)
├── eslint.config.mjs / tsconfig.json / package.json / package-lock.json
└── .gitignore
```

## 3. Target Structure (when the app grows)

```
/app                    # routes (App Router), layouts, route handlers
  /(auth) /(dashboard) /api
/components             # presentational UI (server/client explicit)
/features/<domain>      # domain modules: actions, queries, schemas, components
/lib                    # db client, auth, utils, env validation
/server                 # server-only logic (services, repositories)
/types
/prisma (or /drizzle)   # PostgreSQL archive path only (`postgres-db` branch) — Firebase-only on `dev`/`main` (ADR-0015); Firestore per-project files (`firestore.rules`, `firestore.indexes.json`, `firebase.json`) live at repo root
/tests
```

## 4. Architectural Rules (Context A)

- **Server Components by default.** Add `"use client"` only for interactivity/browser APIs; keep client boundaries small and low in the tree.
- **Data access layer.** DB access ONLY in `/server` (repositories/services) or server actions/route handlers. Never import the DB client into client components.
- **Mutations** via Server Actions or Route Handlers with: auth check → Zod validation → authorization check → transaction → cache revalidation (`revalidatePath` / `revalidateTag`). `server/mutations/pipeline.ts` implements this order, passes transformed Zod output to authorization and writes, and revalidates only after the transaction commits. Results use the client-safe `MutationResult` union from `lib/mutation-result.ts`; return safe error codes, never raw exceptions. Pipeline logs contain only operation, static stage, and an allowlisted non-secret `errorName` (otherwise `UnknownError`), never messages, stacks, causes, raw thrown values, or inputs.
- **Single DB client instance** (global singleton pattern in dev to avoid connection exhaustion on hot reload). Use a connection pooler for serverless.
- **Env validation** at boot (e.g., `@t3-oss/env-nextjs` or custom Zod) — fail fast if misconfigured.
- **Migrations (PostgreSQL archive path only, `postgres-db` branch):** schema changes via migration files. On `dev`/`main` there is **no ORM and no migrations** (ADR-0015) — Firestore schema is managed via `firestore.rules` + `firestore.indexes.json` (composite indexes for every multi-field query), never edited by hand in production without review.
- **Caching awareness:** be explicit about `fetch` cache, `dynamic`, `revalidate`, and the dev vs production difference.
- **Edge vs Node runtime:** the Firebase Admin SDK requires the Node runtime; declare `export const runtime = "nodejs"` on any route handler that uses it.
- **Maps:** Leaflet via `react-leaflet` (client-only). Pages load `components/map-view.tsx` through `next/dynamic` with `ssr: false` — Leaflet touches `window` at import time and cannot be server-rendered. Tiles: CARTO light/dark, theme-aware via `next-themes`. Use `L.divIcon` markers (avoids default-marker image asset bundling issues).
- **Error handling:** `error.tsx`, `not-found.tsx`, `loading.tsx` per route group; typed result objects (`{ ok, data | error }`) for actions.

**Common pitfalls to guard against:** hydration mismatches, leaking server-only code to client bundles, N+1 queries, missing `await` on cookies/headers/params in newer Next.js versions (check installed version), stale cache after mutations.

## 5. Verified Config Facts

- **Import alias:** `@/*` → repo root (`tsconfig.json` paths) — NOT `./src/*`.
- **TypeScript:** `strict: true`, `noEmit: true`, `moduleResolution: "bundler"`.
- **Fonts:** loaded via `next/font/google` — Instrument Sans (`--font-sans`) and Geist Mono (`--font-mono`).
- **Theme:** `next-themes` with `attribute="class"`, `defaultTheme="system"`, `enableSystem`; dark-mode toggle hotkey `d` (guards against typing in inputs).
- **Package manager:** npm (ADR-0006). `package-lock.json` committed; `pnpm-lock.yaml` deleted in CHG-0003 — do NOT reintroduce another lockfile.
