# CONTEXTS_B_C_D.md — Reference: Other Boilerplate Contexts

> Verbatim reference extracted from the original AGENT_MASTER_SKILL.md (v1.0.0 §2.2–2.4).
> This repo is Context A (see `docs/ARCHITECTURE.md`). These contexts are kept in full so
> they can be refactored/adapted if a future project needs Context B, C, or D — or if this
> boilerplate is forked into a different context.

## Context B — Next.js + Firebase

> **Slimmed to a pointer (ADR-0014, CHG-0020):** the Firebase-on-Next.js setup
> is now part of this boilerplate itself (both `pg` and Firebase setup layers
> ship in-repo; a project picks one backend). The canonical Firebase guidance
> lives in **`docs/SCHEMA_DATABASE.md` §1b** (installed modules, env vars,
> client/admin separation, security-rules-first, per-project files).
> Keep the rules below as the behavioral reference when working on a project
> that chose the Firebase path.

**Intended use:** Rapid MVPs, realtime features, mobile-companion apps, apps where serverless-first and managed auth are priorities.

**Stack baseline**

- Next.js (App Router), React, TypeScript (strict)
- Firebase: Auth, Firestore (or Realtime DB if repo uses it), Storage, Cloud Functions, App Check
- **Firebase Web SDK v9+ modular** on client; **Firebase Admin SDK** on server only
- Validation: Zod; Styling: Tailwind CSS; Testing: Vitest/Jest + Firebase Emulator Suite

**Reference structure**

```
/src
  /app                    # routes, layouts, route handlers
  /components
  /features/<domain>
  /lib
    firebase.client.ts    # client SDK init (browser-safe config only)
    firebase.admin.ts     # admin SDK init (server-only, service account via env)
  /server                 # server-only helpers (verify ID token, privileged ops)
/functions                # Cloud Functions (if used)
firestore.rules
firestore.indexes.json
storage.rules
firebase.json
```

> **Drift note (this repo):** init modules live at `lib/firebase.client.ts` /
> `lib/firebase.admin.ts` (repo root alias `@/*`, no `/src` prefix). The
> per-project files (`firestore.rules`, `firebase.json`, `/functions`, ...) are
> NOT in the boilerplate — create them only when a project picks the Firebase
> path (SCHEMA_DATABASE.md §1b).

**Architectural rules**

- **Strict client/admin separation.** `firebase-admin` NEVER imported in client code. Service account credentials only via server env vars.
- **Security Rules are the real backend authorization.** Every collection has explicit rules; default deny. Rules must be tested with the Emulator Suite. Never rely on client-side checks alone.
- **Session handling:** verify Firebase ID tokens / session cookies server-side (Admin SDK) in route handlers, middleware, or server actions before privileged operations.
- **Data modeling (NoSQL):** model for read patterns, not normalization. Denormalize deliberately; document duplicated fields and how they are kept in sync.
- **Writes:** use `set(..., { merge: true })`, transactions, or batched writes for consistency; use deterministic document IDs or idempotency keys for retry-safety.
- **Queries & indexes:** every compound query requires an entry in `firestore.indexes.json`. Avoid unbounded listeners and reads; paginate with cursors (`startAfter`).
- **Realtime listeners:** always unsubscribe on cleanup; avoid duplicate listeners in React Strict Mode dev double-invoke.
- **Cost awareness:** flag patterns that cause read amplification.
- **Local dev:** use the Firebase Emulator Suite; never develop against production data.
- **App Check** and API key restrictions recommended for production.

**Common pitfalls:** open security rules (`allow read, write: if true`), exposing admin credentials, missing composite indexes, hot document write contention (~1 write/sec/doc sustained), timestamp handling (`serverTimestamp()` vs client time), SSR auth state mismatch.


## Context C — React SPA + PostgreSQL

**Intended use:** Internal tools, admin panels, authenticated apps where SEO is irrelevant; clear separation between frontend and a dedicated API.

**Stack baseline**

- **Frontend:** React + Vite + TypeScript (strict), React Router, TanStack Query, Zod, Tailwind CSS
- **Backend (separate service):** Node.js (Express / Fastify / NestJS — use what exists), PostgreSQL + ORM (Prisma/Drizzle/Knex)
- Auth: JWT (short-lived access + rotating refresh via httpOnly cookie) or session cookies
- Testing: Vitest + React Testing Library (FE); Vitest/Jest + Supertest (BE); Playwright (E2E)

**Reference structure (monorepo or two repos)**

```
/apps
  /web                    # React SPA
    /src
      /app (router, providers)
      /features/<domain>  # api hooks, components, schemas
      /components /lib /hooks /types
  /api                    # backend service
    /src
      /modules/<domain>   # controller → service → repository
      /middleware /config /db /utils
    /migrations
/packages
  /shared                 # shared Zod schemas, types, constants
```

**Architectural rules**

- **Layered backend:** `route/controller` (HTTP only) → `service` (business logic) → `repository` (DB). No SQL or ORM calls in controllers.
- **API contract first.** Define request/response schemas in `/packages/shared` (or OpenAPI) and reuse for validation + types on both sides. Version the API (`/api/v1`).
- **Server state via TanStack Query** (caching, retries, invalidation). Use local state/Context/Zustand only for UI state.
- **Auth:** tokens never stored in `localStorage` if avoidable (XSS risk) — prefer httpOnly, Secure, SameSite cookies. Implement route guards in SPA **and** enforce authorization on every API endpoint.
- **CORS & CSRF:** explicit allow-list origins; CSRF protection when using cookies.
- **Error contract:** consistent JSON error shape `{ error: { code, message, details? } }` with correct HTTP status codes.
- **Env separation:** `VITE_*` variables are public — never put secrets in them.
- **Migrations & pooling:** same discipline as Context A; use connection pooling and graceful shutdown.
- **Routing/code-splitting:** lazy-load routes; error boundaries at route level.
- **Deployment awareness:** SPA needs fallback rewrite to `index.html`; API and web may differ in origin (CORS, cookie domain).

**Common pitfalls:** secrets in `VITE_` vars, race conditions in `useEffect` fetching (use TanStack Query), stale closures, token refresh loops, CORS/cookie misconfiguration, duplicated types between FE/BE.

## Context D — React SPA + Firebase

**Intended use:** Lightweight apps, prototypes, realtime/collab tools, PWA-style apps with minimal backend ops.

**Stack baseline**

- React + Vite + TypeScript (strict), React Router, TanStack Query (optional with Firestore) or custom hooks, Zod, Tailwind CSS
- Firebase: Auth, Firestore, Storage, Hosting, Cloud Functions (for privileged logic), App Check
- Firebase Web SDK v9+ modular; Admin SDK only inside Cloud Functions
- Testing: Vitest + React Testing Library + Firebase Emulator Suite

**Reference structure**

```
/src
  /app (router, providers, auth context)
  /features/<domain>      # hooks, components, firestore access, schemas
  /lib/firebase.ts        # init (public config)
  /components /hooks /types
/functions                # privileged logic: admin ops, webhooks, triggers, scheduled jobs
firestore.rules
firestore.indexes.json
storage.rules
firebase.json
```

**Architectural rules**

- **No trusted logic in the client.** Anything involving payments, role assignment, cross-user writes, third-party secrets, or aggregation goes in **Cloud Functions** (callable/HTTPS/triggers).
- **Security Rules + custom claims** for RBAC. Roles assigned only by trusted server code. Rules default-deny and are emulator-tested.
- **Data access layer:** wrap Firestore calls in feature-level modules/hooks (`useXxx`, `xxxRepo`) — no raw Firestore calls scattered through components.
- **Realtime hygiene:** unsubscribe `onSnapshot` in cleanup; handle loading/error/empty states; avoid subscribing to large collections.
- **Auth state:** single `AuthProvider` handling `onAuthStateChanged`, with loading gate to prevent flicker/redirect loops.
- **Offline & optimistic UI:** leverage Firestore offline persistence deliberately; reconcile optimistic updates on failure.
- **Hosting:** Firebase Hosting with SPA rewrite (`** → /index.html`); environment-specific Firebase projects (`dev`, `staging`, `prod`) via `.firebaserc` aliases.
- **Idempotent Cloud Functions:** triggers can fire more than once — use event IDs / transactions for dedupe.
- **Cost & limits awareness:** flag read-heavy patterns, unbounded queries, and large documents (1 MiB limit).

**Common pitfalls:** trusting client-supplied roles, forgetting to unsubscribe listeners, infinite auth redirect loops, missing indexes, putting service account JSON in the repo, doing admin tasks from the browser.
