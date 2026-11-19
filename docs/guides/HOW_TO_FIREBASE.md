# HOW_TO_FIREBASE.md — Firebase local dev with the Emulator Suite

> Scope: local development against the Firebase Emulator Suite. Data modeling
> conventions live in `docs/SCHEMA_DATABASE.md`; rules/indexes skeletons are
> `firestore.rules` / `firestore.indexes.json` / `storage.rules` (CHG-0028).

## 1. Why

`docs/SCHEMA_DATABASE.md` §1a mandates the Emulator Suite for local dev:
**never develop against production data**. Emulators run Firestore, Auth, and
Storage locally with zero cloud cost and full reset-ability.

## 2. Install firebase-tools (GLOBAL — one time, per machine)

```bash
npm install -g firebase-tools
firebase --version   # verified working with 15.23.0
firebase login       # optional for local-only emulator work
```

**Convention (decided in TASK-0021 / CHG-0029):** firebase-tools is a
**global install only — never a dependency** of this repo. Adding it to
`package.json` would add hundreds of heavy packages to every `npm install`
(including CI and fresh template clones) for a tool used only on developer
machines. This also matches `firebase.json`'s role: config is committed, the
CLI is not.

**Fallback if not installed globally:** `npx firebase ...` works — npx
downloads firebase-tools on the fly (slow on first run, cached after). For
regular emulator use, prefer the global install.

## 3. Run the emulators

```bash
npm run emulators          # = firebase emulators:start
```

Starts all emulators wired in `firebase.json` (default ports):

| Emulator   | Port  | URL                          |
|------------|-------|------------------------------|
| Firestore  | 8080  | gRPC/WebChannel              |
| Auth       | 9099  | REST                         |
| Storage    | 9199  | REST                         |
| **UI**     | 4000  | http://localhost:4000 — inspect data, auth users, storage |

`singleProjectMode: true` keeps everything under one project. Use a
`demo-` prefixed project ID for local work (e.g. `--project demo-boilerplate`
for `emulators:exec`); demo projects never touch the cloud.

In a **second terminal**, run the app as usual:

```bash
npm run dev
```

## 4. Point the app at the emulators

The emulator env vars are already in `.env.example` (comment-only, CHG-0026).
Uncomment them in your local `.env` (never commit `.env`):

```bash
# .env (local dev only)
FIRESTORE_EMULATOR_HOST=127.0.0.1:8080
FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099
```

Wiring, per SDK (implemented in TASK-0021 / CHG-0029):

| SDK | Mechanism | Code? |
|-----|-----------|-------|
| Admin SDK (`lib/firebase.admin.ts`, server) | **Automatic** — `@google-cloud/firestore` reads `FIRESTORE_EMULATOR_HOST` and `firebase-admin/auth` reads `FIREBASE_AUTH_EMULATOR_HOST` from the environment | None — no wiring code exists |
| Client SDK (`lib/firebase.client.ts`, browser) | `connectFirestoreEmulator(firestore, host, port)` when `FIRESTORE_EMULATOR_HOST` is set, guarded by `runOnce` (globalThis) so HMR / Strict Mode never double-connects | Yes — `lib/emulator.ts` helpers |

For the **client Auth emulator**, feature code (lands with TASK-0022) should
call, guarded the same way:

```ts
import { getAuth, connectAuthEmulator } from "firebase/auth";
import { getAuthEmulatorTarget, runOnce } from "@/lib/emulator";

const target = getAuthEmulatorTarget();
if (target) {
  runOnce("auth", () =>
    connectAuthEmulator(getAuth(firebaseApp), `http://${target.host}:${target.port}`)
  );
}
```

Restart `npm run dev` after editing `.env` — Next.js reads env files at
server start.

## 5. Security note (read this)

- ⚠️ **NEVER set `FIRESTORE_EMULATOR_HOST` / `FIREBASE_AUTH_EMULATOR_HOST`
  in production** — not in Vercel env vars, not in any deployed host. The
  Admin SDK honors them automatically, so a leaked var would silently route
  all production database traffic to `localhost` (R3.8, risk: total backend
  outage or data written nowhere).
- These vars are deliberately **not** validated by `lib/env.ts` — they are a
  local-dev-only concern and must stay absent from production boot
  validation.
- Emulator data is disposable: it lives in memory (optionally exported via
  `firebase emulators:start --import/--export`) and never syncs to your real
  Firebase project.
- `.firebaserc` and emulator debug logs are git-ignored (CHG-0028).

## 6. Useful one-liners

```bash
# Boot emulators, run a script inside them, then shut down:
firebase emulators:exec --only firestore "node my-script.js" --project demo-boilerplate

# Verify rules compile (also done in CHG-0028 verification):
firebase emulators:exec --only firestore,storage "echo ok" --project demo-boilerplate
```
