# SCHEMA_DATABASE.md — Database Schema Documentation

## 1. Current State

**Installed (Phase 1, CHG-0020 / ADR-0014):** the DB setup layer is in place —
`pg` + `@types/pg` dependencies and `lib/db.ts` (`pg.Pool` singleton, local
`DATABASE_URL`). The Firebase alternative setup is also installed (`firebase`
client SDK + `firebase-admin` server SDK, `lib/firebase.client.ts` /
`lib/firebase.admin.ts`). **No schema, migrations, or seed data exist yet** —
those arrive per project (Phase 2+ PostgreSQL, or Firestore collections +
security rules for Firebase). A project picks **one backend** (PostgreSQL
primary per ADR-0012; Firebase alternative per ADR-0014 — never both).

When a project built on this boilerplate adds a database, this file becomes the
data truth source. Follow the template below (PostgreSQL) — for Firestore,
model per the rules in §1b instead.

## 1a. Phased PostgreSQL (Local) Prep Plan (ADR-0011, revised by ADR-0012)

Decision: **PostgreSQL, running locally** (primary path), accessed directly via
the `pg` driver — **no ORM by default** (ADR-0012). Rationale: local Postgres
keeps the dev loop self-contained (no hosted service dependency); a thin `pg`
query layer in `/server` keeps the boilerplate dependency-light and SQL-explicit;
ORMs (Prisma/Drizzle) remain documented alternatives if a project wants typed
models and managed migrations. Each phase is only started when a real project
needs it — **no phase is implemented speculatively in the boilerplate itself**.

| Phase | Scope | Trigger | Status |
|-------|-------|---------|--------|
| 0 | Docs only: this plan, ADR-0011 + ADR-0012, env var name reserved (`DATABASE_URL`) | done with ADR-0011 + ADR-0012 revision | **Done** (2026-10-03) |
| 1 | Deps + local engine: `pg` + `@types/pg`, `lib/db.ts` connection pool singleton (local `DATABASE_URL`), `.env.example` entry | First project that persists data | **Done** (2026-10-05, CHG-0020 — setup layer only; no schema yet) |
| 2 | Migrations + seeds: plain SQL migration files (`/db/migrations`, forward-only, runner script), idempotent seed script, CI migration job | Phase 1 schema stabilizes | Not started |
| 3 | App integration: repositories in `/server`, server actions with Zod validation, cache revalidation | First DB-backed feature | Not started |

Phase rules:
- Every phase completion = one CHG entry + ADR update if the approach changed.
- Never skip Phase 2's baseline migration; forward-only afterwards (R3.2).
- `DATABASE_URL` is reserved as the env var name — do not reuse it for anything else.
- Local-first: Postgres is expected at `localhost` (native install or Docker);
  if a project later moves to hosted Postgres, only the connection string changes.

## 1b. Firebase Alternative Setup (ADR-0014)

Decision: **Firebase is the documented alternative backend** — a project picks
either this or PostgreSQL (§1a), never both. Use Firebase when a project needs
managed auth, realtime sync, storage, or serverless-first infrastructure
(mirrors Context B in `docs/guides/CONTEXTS_B_C_D.md`).

**Installed (CHG-0020):**

| Piece | File | Purpose |
|-------|------|---------|
| `firebase` (client SDK, v9+ modular) | `lib/firebase.client.ts` | Browser-safe init from `NEXT_PUBLIC_FIREBASE_*` env; `getApps()` guard against double-init (React Strict Mode / hot reload) |
| `firebase-admin` (Admin SDK) | `lib/firebase.admin.ts` | Server-only init from service account env vars (`FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`); reuse-default-app guard for hot reload |

**Not installed (per project, when Firebase is chosen):** `firestore.rules`,
`firestore.indexes.json`, `storage.rules`, `firebase.json`, Cloud Functions —
these are project-specific and must not be created speculatively in the
boilerplate (same principle as PostgreSQL Phase 2+).

**Rules (inherited from Context B):**

- **Strict client/admin separation** — `firebase-admin` is NEVER imported in
  client code; service account credentials only via server env vars (R3.8).
- **Security Rules are the real authorization layer** — default deny, explicit
  per-collection rules, tested with the Emulator Suite.
- **Local dev via the Firebase Emulator Suite** — never develop against
  production data.
- **Data modeling for read patterns** (NoSQL denormalization is deliberate and
  documented per collection, in this file).
- **Timestamps:** `serverTimestamp()`, never client time. **Writes:** merge /
  transactions / batches with deterministic IDs for retry-safety (R3.1).
- Every compound query needs an entry in `firestore.indexes.json`.
- Auth direction for a Firebase project: **Firebase Auth** (not Better Auth —
  ADR-0013's default applies to the PostgreSQL path only; Clerk opt-in unchanged).

## 2. Adding a Database (checklist)

1. **Decide the access layer** (default per ADR-0012: **PostgreSQL local + `pg` driver, no ORM**; Prisma/Drizzle are acceptable alternatives — needs an ADR if chosen) — record the choice as a new ADR in `docs/PROJECT_STATE.md` §6.
2. Primary path: `npm install pg` + `npm install -D @types/pg` — justify per RULES R3.10. (Alternative, Prisma: `npm install prisma @prisma/client`.)
3. Primary path: create `lib/db.ts` with a `pg.Pool` singleton (local `DATABASE_URL`). (Alternative, Prisma: `npx prisma init` → `prisma/schema.prisma` + `.env` entry.)
4. Add env var to `.env.example` (name + comment only, no value).
5. First migration: primary path — baseline SQL migration in `/db/migrations` via the runner script (Phase 2). (Alternative, Prisma: `npx prisma migrate dev --name init`.)
6. Ensure the DB client in `lib/db.ts` uses the global singleton pattern (dev hot reload safety; a single `pg.Pool`).
7. Document the schema below (Section 3 template).
8. Update `docs/PROJECT_STATE.md` §2 (Tech Stack), §4 (Data Model), §5 (Env Vars).
9. Append a CHG entry in `docs/CHANGELOG_AI.md` (type: feature; DB impact: yes).

## 3. Template (fill per table)

```markdown
### Table: <table_name>

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | uuid | PK, default gen_random_uuid() | |
| created_at | timestamptz | NOT NULL, default now() | |
| ... | | | |

**Relations:**
- <table>.<fk> → <other_table>.<id> (FK, onDelete: cascade/restrict/set null)

**Indexes:**
- idx_<table>_<col> on (<col>) — reason: <query pattern>

**Access pattern (who reads/writes):**
- <feature/service> reads <cols> where <pattern>
- <server action> writes <cols>
```

## 4. Schema Rules (from RULES.md / ARCHITECTURE.md)

- Migrations are **forward-only, versioned, re-runnable** (R3.2). Never edit prod DB by hand.
- Multi-step mutations run in transactions (R3.3).
- Seeds must be idempotent (no duplicate rows on re-run).
- Soft-delete by default; destructive migrations require explicit user confirmation (R3.9).
- Index every FK and every frequent filter column.
- Validate all input at the boundary with Zod before it reaches the DB (R3.7).
