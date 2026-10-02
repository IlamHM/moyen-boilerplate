# ARCHITECTURE.md — Context A (Next.js)

> This repo is **Context A: Next.js (App Router) + TypeScript strict**. Evidence: `next@16.3.6` + `app/` dir in `package.json`/repo, `components.json` (shadcn) present.
> Architectural targets below are **not mandates to rewrite the repo** — where the repo diverges, follow the repo and flag the drift in `docs/PROJECT_STATE.md` §10.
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

Declare in the first response: `ACTIVE CONTEXT: [A|B|C|D|HYBRID|OTHER] — Evidence: <files/deps>`.
This repo currently declares **Context A** (UI-only; no DB/auth yet).

## 2. Verified Structure (as it exists today)

```
/ (repo root = app root; import alias @/* → repo root)
├── app/
│   ├── layout.tsx        # root layout: fonts (Instrument Sans, Geist Mono), ThemeProvider
│   ├── page.tsx          # starter page (demonstrates Button + dark-mode hint)
│   └── globals.css       # Tailwind v4 + shadcn theme tokens (oklch, light/dark)
├── components/
│   ├── ui/               # shadcn preset components (only button/ exists so far)
│   └── theme-provider.tsx  # next-themes wrapper + dark-mode hotkey "d"
├── hooks/                # (empty; create per-feature hooks here)
├── lib/
│   └── utils.ts          # re-exports cn
├── public/               # static assets
├── docs/                 # ALL documentation (see docs/guides/HOW_TO_WRITE_DOCS.md)
├── .clinerules/          # Cline extension rules
├── AGENT_MASTER_SKILL.md # thin entry point → docs/
├── components.json       # shadcn config (committed; MUST NOT be git-ignored)
├── eslint.config.mjs / tsconfig.json / package.json / pnpm-lock.yaml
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
/prisma (or /drizzle)   # schema + migrations
/tests
```

## 4. Architectural Rules (Context A)

- **Server Components by default.** Add `"use client"` only for interactivity/browser APIs; keep client boundaries small and low in the tree.
- **Data access layer.** DB access ONLY in `/server` (repositories/services) or server actions/route handlers. Never import the DB client into client components.
- **Mutations** via Server Actions or Route Handlers with: auth check → Zod validation → authorization check → transaction → cache revalidation (`revalidatePath` / `revalidateTag`).
- **Single DB client instance** (global singleton pattern in dev to avoid connection exhaustion on hot reload). Use a connection pooler for serverless.
- **Env validation** at boot (e.g., `@t3-oss/env-nextjs` or custom Zod) — fail fast if misconfigured.
- **Migrations:** schema changes only via migration files (`prisma migrate`). Never edit prod DB by hand. Include indexes for foreign keys and frequent filters.
- **Caching awareness:** be explicit about `fetch` cache, `dynamic`, `revalidate`, and the dev vs production difference.
- **Edge vs Node runtime:** the ORM/DB driver typically requires Node runtime; declare `export const runtime = "nodejs"` where needed.
- **Error handling:** `error.tsx`, `not-found.tsx`, `loading.tsx` per route group; typed result objects (`{ ok, data | error }`) for actions.

**Common pitfalls to guard against:** hydration mismatches, leaking server-only code to client bundles, N+1 queries, missing `await` on cookies/headers/params in newer Next.js versions (check installed version), stale cache after mutations.

## 5. Verified Config Facts

- **Import alias:** `@/*` → repo root (`tsconfig.json` paths) — NOT `./src/*`.
- **TypeScript:** `strict: true`, `noEmit: true`, `moduleResolution: "bundler"`.
- **Fonts:** loaded via `next/font/google` — Instrument Sans (`--font-sans`) and Geist Mono (`--font-mono`).
- **Theme:** `next-themes` with `attribute="class"`, `defaultTheme="system"`, `enableSystem`; dark-mode toggle hotkey `d` (guards against typing in inputs).
- **Package manager:** both `package-lock.json` and `pnpm-lock.yaml` exist; `npm ci` was last used to install. Pick ONE and delete the other lockfile when the next dependency change happens (flagged in PROJECT_STATE Known Issues).
