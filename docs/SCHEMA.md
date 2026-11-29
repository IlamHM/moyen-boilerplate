# SCHEMA.md — Database Schema Documentation

## 1. Current State

**Installed (Phase 1-equivalent, CHG-0020 / ADR-0014 / ADR-0015):** Firebase is
the **only backend** shipped in this boilerplate — `firebase` client SDK +
`firebase-admin` server SDK, `lib/firebase.client.ts` / `lib/firebase.admin.ts`.
**No schema, migrations, seed data, Firestore rules, or Cloud Functions exist
yet** — those arrive per project (Firestore collections + security rules +
indexes + functions when needed).

**PostgreSQL is NOT shipped on `dev`/`main` anymore** (ADR-0015, CHG-0024). It
lives on the `postgres-db` archive branch (snapshot of the dual-setup state at
7800906). To revive PostgreSQL in a project: cherry-pick or manually restore
`lib/db.ts` + `pg`/`@types/pg` from that branch.

This file is the data truth source for Firebase-backed projects. For Firestore,
model per the rules in §1a below.

## 1a. Firebase Backend Setup (ADR-0014, primary per ADR-0015)

Decision: **Firebase is the primary and only backend** on `dev`/`main` —
Firestore for data, Firebase Auth for auth, Cloud Storage for files, Cloud
Functions for server logic. Use Firebase when a project needs managed auth,
realtime sync, storage, or serverless-first infrastructure.

**Installed (CHG-0020):**

| Piece | File | Purpose |
|-------|------|---------|
| `firebase` (client SDK, v9+ modular) | `lib/firebase.client.ts` | Browser-safe init from `NEXT_PUBLIC_FIREBASE_*` env; `getApps()` guard against double-init (React Strict Mode / hot reload) |
| `firebase-admin` (Admin SDK) | `lib/firebase.admin.ts` | Server-only init from service account env vars (`FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`); reuse-default-app guard for hot reload |
| Firestore/Storage starter files (default-deny skeleton) | `firestore.rules`, `firestore.indexes.json`, `storage.rules`, `firebase.json` | Security baseline + Emulator Suite wiring (CHG-0028); extend per project, test with the Emulator Suite |

**Not installed (per project, when Firestore is used):** real
per-collection rules/indexes entries, Cloud Functions — these are
project-specific and must not be created speculatively in the boilerplate.

**Rules (inherited from Context B):**

- **Strict client/admin separation** — `firebase-admin` is NEVER imported in
  client code; service account credentials only via server env vars (R3.8).
- **Security Rules are the real authorization layer** — default deny, explicit
  per-collection rules, tested with the Emulator Suite.
- **Local dev via the Firebase Emulator Suite** — never develop against
  production data. Setup: `docs/guides/HOW_TO_FIREBASE.md`.
- **Data modeling for read patterns** (NoSQL denormalization is deliberate and
  documented per collection, in this file).
- **Timestamps:** `serverTimestamp()`, never client time. **Writes:** merge /
  transactions / batches with deterministic IDs for retry-safety (R3.1).
- Every compound query needs an entry in `firestore.indexes.json`.
- Auth direction: **Firebase Auth** (ADR-0013's Better Auth default applies
  only to the archived PostgreSQL path; Clerk opt-in unchanged).

## 1b. PostgreSQL Archive Branch (ADR-0015)

**Not shipped on `dev`/`main`.** Snapshot preserved on branch `postgres-db`
(commit 7800906, 2026-10-19) with:

- `pg` ^8.23.1 + `@types/pg` ^8.23.1 (dev) deps
- `lib/db.ts` — `pg.Pool` singleton on `globalThis`, lazy connect, loud
  `DATABASE_URL` guard
- `.env.example` with `DATABASE_URL` reserved
- Docs: SCHEMA.md §1a (old phased plan), PRD §3/§4/§7,
  CONTEXTS_B_C_D.md Context B

**To revive PostgreSQL in a project:**

```bash
git checkout postgres-db -- lib/db.ts package.json package-lock.json
npm install  # pg + @types/pg restored
# Then restore docs from the branch or rewrite per ADR-0012 (local pg, no ORM).
```

## 2. Adding a Database (checklist)

Since Firebase is already the shipped backend, "adding a database" means
**adding Firestore collections + rules** for a real project:

1. **Decide Firestore vs Realtime Database** (default: Firestore — record the
   choice as a new ADR in `docs/RULES.md`-tracked decisions if RTDB is chosen).
2. [x] Starter files exist (CHG-0028): `firebase.json` + `firestore.rules` +
   `firestore.indexes.json` + `storage.rules` at repo root — **default deny**.
   Per project: replace the commented example blocks with explicit
   per-collection rules as collections are defined.
3. [x] Firebase Emulator Suite dev loop wired (CHG-0029 / TASK-0021):
   firebase-tools is a **documented GLOBAL install only, never a dependency**;
   `npm run emulators` starts the suite; env-guarded emulator connect in
   `lib/firebase.client.ts` (+ `lib/emulator.ts` helpers); Admin SDK honors
   `FIRESTORE_EMULATOR_HOST` / `FIREBASE_AUTH_EMULATOR_HOST` automatically.
   See `docs/guides/HOW_TO_FIREBASE.md`.
4. First collection: document it in §3 below (fields, indexes, access patterns).
5. Update `docs/SCHEMA.md` (this file) and `.env.example` if new env vars are
   added.

## 3. Template (fill per collection)

```markdown
### Collection: <collection_name>

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | string | Auto-ID or deterministic | |
| createdAt | Timestamp | `serverTimestamp()` | |
| updatedAt | Timestamp | `serverTimestamp()` | |
| ... | | | |

**Subcollections:**
- `<collection>/<docId>/<subcollection>` — purpose

**Indexes (firestore.indexes.json):**
- `<field1>` ASC, `<field2>` ASC — reason: <query pattern>

**Access pattern (who reads/writes):**
- <feature/service> reads <fields> where <pattern>
- <server action / Cloud Function> writes <fields>

**Security rules (firestore.rules):**
- allow read: if <condition>
- allow write: if <condition>
```

## 4. Schema Rules (from RULES.md / ARCHITECTURE.md)

- Firestore rules are **default deny, explicit per collection** — test with the
  Emulator Suite.
- Multi-step mutations run in **transactions or batches** (R3.3).
- Seeds must be idempotent (no duplicate docs on re-run; use deterministic IDs).
- Soft-delete by default (`deletedAt` timestamp); destructive deletes require
  explicit user confirmation (R3.9).
- Every compound query needs an index in `firestore.indexes.json`.
- Validate all input at the boundary with Zod before it reaches Firestore
  (R3.7).
- `server/firestore.ts` delegates transaction work to the shared Admin app via
  `getFirestore(firebaseAdminApp).runTransaction(work)`. Use
  `server/mutations/pipeline.ts` for the full mutation boundary; its
  authentication, validation, authorization, commit, and revalidation stages
  short-circuit in order and failures expose only safe typed error codes.
  Exception logs contain operation, static stage, and sanitized error name only.
