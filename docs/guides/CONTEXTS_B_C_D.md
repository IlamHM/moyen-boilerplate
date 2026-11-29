# CONTEXTS_B_C_D.md — Multi-Context Stack Guide

> **Status:** Only **Context A** (Next.js + Firebase) is implemented in this
> working tree, per **ADR-0015**. Contexts B, C, and D are **documented options
> for forks** — they are not installed, not configured, and must not be
> introduced on `dev`/`main` (PostgreSQL was archived to the `postgres-db`
> branch; do not reintroduce `pg`/`lib/db.ts` here).

The boilerplate is designed so a fork can switch between four stack
combinations by swapping well-defined layers. This guide explains what changes
per context and what stays the same.

## Context Matrix

| Context | Frontend | Backend / DB | Status in this repo |
|---|---|---|---|
| **A** | Next.js (App Router) | Firebase (client SDK + Admin SDK, Firestore) | **ACTIVE** — implemented |
| **B** | React SPA (Vite) | Firebase (client SDK + Cloud Functions) | documented option |
| **C** | Next.js (App Router) | PostgreSQL (raw `pg` driver; Prisma optional) | archived → `postgres-db` branch |
| **D** | React SPA (Vite) | PostgreSQL (raw `pg` driver; Prisma optional) | documented option |

---

## Context A — Next.js + Firebase (ACTIVE)

**Intended use:** Rapid MVPs, realtime features, serverless-first apps.

**Stack:** Next.js (App Router), React 19, TypeScript strict, Firebase Web SDK
(client) + Firebase Admin SDK (server), Firestore, Tailwind CSS v4, Zod.

**Canonical structure (this repo):**

```
app/                  # routes, layouts, route handlers
components/           # UI components
features/<domain>/    # feature modules
lib/
  firebase.client.ts  # client SDK init (browser-safe NEXT_PUBLIC_ config)
  firebase.admin.ts   # Admin SDK init (server-only, service account env vars)
  env.ts              # Zod env validation (server + client split)
  emulator.ts         # Emulator Suite wiring (dev only)
server/
  firestore.ts        # privileged Firestore transaction helper (server-only)
  mutations/pipeline.ts # auth → Zod → authorization → transaction pipeline
firestore.rules
firestore.indexes.json
storage.rules
firebase.json
```

**Rules:** strict client/admin separation (`firebase-admin` never in client
code, enforced by `import "server-only"` in `lib/firebase.admin.ts` and
`server/firestore.ts`); Firestore Security Rules are the real authorization
(default deny); service-account credentials only via server env vars
(`FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`,
validated by `lib/env.ts`); compound queries need entries in
`firestore.indexes.json`; use the Emulator Suite locally and never enable
emulator env vars in production.

**See:** `docs/SCHEMA.md`, `docs/guides/HOW_TO_FIREBASE.md`,
`docs/guides/HOW_TO_ADD_AUTH.md`.

---

## How to Switch Contexts

Switching context = swapping the **data access layer**, the **env var set**,
and the **authorization mechanism**. Everything above that layer (UI
components, design tokens, testing setup, docs conventions) carries over.

### A → B (Next.js + Firebase → React SPA + Firebase)

Same backend; the frontend frame changes.

- **Swap:** `app/` (App Router) → `src/` with React Router + Vite; delete
  Next.js route handlers and Server Actions.
- **Move privileged logic:** `lib/firebase.admin.ts` and `server/` cannot run
  in an SPA — move admin operations into **Cloud Functions** (callable/HTTPS).
  `lib/firebase.client.ts` becomes `src/lib/firebase.ts` (public config only).
- **Keep:** `firestore.rules`, `firestore.indexes.json`, `storage.rules`,
  `firebase.json`, `functions/` (if present).
- **Env vars:** `NEXT_PUBLIC_*` → `VITE_*` (both are public; never put secrets
  in either). Service-account env vars move to Cloud Functions config.
- **Auth:** Firebase Auth on the client + custom claims; verify in Cloud
  Functions, not in Next.js middleware/route handlers.
- **Deployment:** Firebase Hosting with SPA rewrite (`** → /index.html`).

### A → C (Next.js + Firebase → Next.js + PostgreSQL)

Same frontend frame; the backend layer changes. (Historical implementation
archived on the `postgres-db` branch.)

- **Swap:** `lib/firebase.client.ts`, `lib/firebase.admin.ts`,
  `server/firestore.ts`, `firestore.rules`, `firestore.indexes.json`,
  `storage.rules`, `firebase.json` → a `server/db` pg layer:
  `lib/db.ts` (`pg.Pool` singleton on `globalThis`, lazy connect, loud
  `DATABASE_URL` guard). Prisma only if the project actually needs an ORM.
- **Keep:** `app/` routing, `components/`, `features/`, Tailwind/shadcn UI.
- **Authorization:** Firestore Security Rules → SQL constraints + application
  authorization in the server layer (row-level checks in service code; RLS
  optional). Default deny still applies.
- **Env vars:** Firebase vars → `DATABASE_URL` (+ optional pooling vars).
- **Auth:** Firebase Auth → a session/JWT solution (Better Auth was the
  archived choice, ADR-0013).
- **Deployment:** any Node host (Vercel with a pooled/external Postgres,
  Docker, etc.); no Firebase project needed.

### A → D (Next.js + Firebase → React SPA + PostgreSQL)

Both layers change; this is the full split (frontend SPA + separate API).

- **Swap:** `app/` → `src/` (Vite + React Router); `server/` + Firebase files
  → a separate API service (`apps/api`, Express/Fastify/Nest) with
  `route → service → repository` layering over the `pg` pool.
- **Monorepo layout:** `apps/web` (SPA), `apps/api` (backend),
  `packages/shared` (shared Zod schemas/types).
- **API contract first:** define request/response schemas in
  `packages/shared`; version the API (`/api/v1`); consistent JSON error shape.
- **Auth:** JWT (short-lived access + rotating refresh in httpOnly cookie) or
  session cookies; never tokens in `localStorage`. Enforce authorization on
  every API endpoint — SPA route guards are UX only.
- **Env vars:** `VITE_*` public on web; `DATABASE_URL` and secrets on the API
  only. CORS + CSRF configuration required.
- **Deployment:** SPA static host (with `index.html` fallback) + API service.

---

## Context B — React SPA + Firebase (reference)

**Stack:** React + Vite + TypeScript strict, React Router, TanStack Query
(optional) or custom hooks, Zod, Tailwind. Firebase Web SDK v9+ modular;
Admin SDK only inside Cloud Functions. Emulator Suite for local dev.

**Structure:**

```
src/
  app/ (router, providers, auth context)
  features/<domain>/   # hooks, components, firestore access, schemas
  lib/firebase.ts      # init (public config only)
functions/             # privileged logic: admin ops, webhooks, triggers
firestore.rules
firestore.indexes.json
storage.rules
firebase.json
```

**Key rules:** no trusted logic in the client (payments, role assignment,
cross-user writes → Cloud Functions); Security Rules + custom claims for
RBAC, default-deny, emulator-tested; wrap Firestore calls in feature-level
modules/hooks — no raw calls scattered in components; unsubscribe
`onSnapshot` in cleanup; single `AuthProvider` with a loading gate; idempotent
Cloud Functions (triggers can fire twice).

**Pitfalls:** trusting client-supplied roles, forgotten listener cleanup,
auth redirect loops, missing composite indexes, service-account JSON in the
repo, admin tasks from the browser.

## Context C — Next.js + PostgreSQL (reference)

**Stack:** Next.js (App Router), React, TypeScript strict, `pg` driver with a
pooled singleton (Prisma optional), Zod, Tailwind. Auth via session/JWT
library.

**Structure:**

```
app/                  # routes, layouts, route handlers
lib/
  db.ts               # pg.Pool singleton (globalThis, lazy connect)
server/
  db/                 # query helpers / repositories
  mutations/          # server actions / route handlers
migrations/           # forward-only, versioned, re-runnable
```

**Key rules:** raw SQL/`pg` queries only in the `server/db` layer (never in
route handlers or components); migrations forward-only and idempotent;
transactions for multi-step writes; connection pooling + graceful shutdown;
validate all input with Zod at the boundary.

**Pitfalls:** connection exhaustion in dev (hot reload without the
`globalThis` singleton), string-concatenated SQL (use parameterized queries),
missing indexes on foreign keys, `DATABASE_URL` leaking into client bundles.

## Context D — React SPA + PostgreSQL (reference)

**Stack:** React + Vite + TS strict (web) + Node API (Express/Fastify/Nest)
with PostgreSQL. TanStack Query for server state. Shared Zod schemas in
`packages/shared`.

**Structure (monorepo):**

```
apps/
  web/                # React SPA
    src/features/<domain>/  # api hooks, components, schemas
  api/                # backend service
    src/modules/<domain>/   # controller → service → repository
    migrations/
packages/
  shared/             # shared Zod schemas, types, constants
```

**Key rules:** layered backend (no SQL in controllers); API contract first;
tokens in httpOnly cookies, never `localStorage`; explicit CORS allow-list +
CSRF protection; consistent error contract
`{ error: { code, message, details? } }`; lazy-loaded routes with error
boundaries; SPA hosting needs `index.html` fallback rewrite.

**Pitfalls:** secrets in `VITE_*` vars, `useEffect` fetch race conditions
(use TanStack Query), token refresh loops, CORS/cookie misconfiguration,
duplicated types between FE and BE.
