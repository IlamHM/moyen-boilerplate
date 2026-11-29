# HOW_TO_ADD_AUTH.md — Firebase Auth recipe

> Scope: **recipe only** — copy-pasteable, tested-pattern wiring a fork can
> follow to add Firebase Auth (ADR-0015). Nothing here is installed in the
> boilerplate itself (PRD §4: auth implementation is per-project). Every
> snippet is marked **adapt per project** — treat them as starting points,
> not drop-in implementation.
>
> API names verified against the installed `firebase` / `firebase-admin`
> versions in `package.json` (R1.1) — re-check at implementation time.

## 1. When to use this

Use this guide when your forked project **needs authentication** — protected
routes, per-user data, or server actions that must know who is calling.

### Hybrid auth mode (installed, 2026-11-29)

The boilerplate ships a working hybrid auth layer in `lib/auth.ts` +
`components/auth-guard.tsx`. It auto-switches between two modes based on the
public env config:

| Mode | Trigger | Behavior |
| ---- | ------- | -------- |
| **A — showcase** | No `NEXT_PUBLIC_FIREBASE_*` vars set | All pages (incl. `/dashboard`) are browsable; login is demo-only. |
| **B — guarded** | All 6 `NEXT_PUBLIC_FIREBASE_*` vars set (`.env.local` / `.env`) | `/dashboard` is wrapped in `AuthGuard`; anonymous users redirect to `/login`; email/password sign-in goes through Firebase Auth. |

**How to switch:** create `.env.local` with the six public Firebase vars
(see `.env.example`) and restart `npm run dev` — that's the entire switch.
Delete the file (or leave the vars empty) to go back to Mode A.

Notes:

- `isFirebaseConfigured()` in `lib/auth.ts` is the single source of truth.
  It reads literal `process.env.NEXT_PUBLIC_*` accesses because Next.js
  inlines those at build time — a dynamic `process.env[key]` lookup would
  always be `undefined` in the browser bundle.
- The **demo account button** works in both modes. In Mode B it marks a
  `sessionStorage` flag (`demo-auth`) so `AuthGuard` admits the tab without
  a real Firebase user. Demo sessions must never reach real data — guard
  real mutations accordingly when your project wires them up.
- The Auth emulator is wired lazily (dynamic import) only in Mode B, via
  `getAuthEmulatorTarget()` + `runOnce("auth", …)` — same once-guard pattern
  as Firestore. Never eager-import `firebase.client` from `lib/auth.ts`;
  Mode A has no env and `getPublicEnv()` would throw at import time
  (regression covered by `lib/auth.test.ts`).
- `useAuth()` has a 3s fallback: if the Firebase SDK hangs (unreachable
  project / dummy keys), the guard treats the user as anonymous instead of
  showing a spinner forever.
- The rest of this guide covers the full recipe (provider, server
  verification, rules) — the installed layer only covers client guard +
  email/password sign-in; extend per project from §4b onward.

**Prerequisites:**

1. **Firebase Console** → your project → *Build → Authentication →
   Sign-in method* → enable the **Email/Password** provider (this recipe
   covers email/password; other providers follow the same wiring with
   different `signInWith*` calls).
2. **Env vars** — already in place per `lib/env.ts` / `.env.example`
   (CHG-0026): the public `NEXT_PUBLIC_FIREBASE_*` client config and the
   server-only `FIREBASE_PROJECT_ID` / `FIREBASE_CLIENT_EMAIL` /
   `FIREBASE_PRIVATE_KEY` Admin SDK credentials. Nothing new to add.
3. **Local dev** — the Emulator Suite from
   [`HOW_TO_FIREBASE.md`](./HOW_TO_FIREBASE.md) (`npm run emulators`); the
   Auth emulator runs on port 9099 (`firebase.json`, CHG-0028).

## 2. Client wiring

`lib/firebase.client.ts` already exports the guarded `firebaseApp`
singleton. Add the Auth export in the same style (**adapt per project**):

```ts
// lib/firebase.client.ts — add near the firestore export
import { getAuth, connectAuthEmulator, type Auth } from "firebase/auth";
import { getAuthEmulatorTarget, runOnce } from "@/lib/emulator";

export const auth: Auth = getAuth(firebaseApp);

// Local dev only: point Auth at the Emulator Suite when the env var is
// set. Same globalThis once-guard pattern as Firestore (HMR/Strict-Mode
// safe — connecting twice on one instance throws).
const authEmulatorTarget = getAuthEmulatorTarget();
if (authEmulatorTarget) {
  runOnce("auth", () =>
    connectAuthEmulator(
      auth,
      `http://${authEmulatorTarget.host}:${authEmulatorTarget.port}`
    )
  );
}
```

Notes:

- `getAuthEmulatorTarget()` / `runOnce()` come from the existing
  `lib/emulator.ts` (CHG-0029) — do **not** reimplement them.
- The **Admin SDK needs no wiring**: it reads `FIREBASE_AUTH_EMULATOR_HOST`
  automatically (verified in CHG-0029; see `lib/firebase.admin.ts`).
- This snippet mirrors exactly the pattern documented in
  HOW_TO_FIREBASE.md §4 — keep them consistent if you change it.

## 3. Auth state provider

Create a small feature module per `HOW_TO_ADD_FEATURES.md` conventions
(`features/<domain>/`). All snippets below: **adapt per project**.

```tsx
// features/auth/auth-provider.tsx
"use client";

import * as React from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "@/lib/firebase.client";

interface AuthContextValue {
  user: User | null;
  loading: boolean; // true until the first onAuthStateChanged callback
}

const AuthContext = React.createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [value, setValue] = React.useState<AuthContextValue>({
    user: null,
    loading: true,
  });

  React.useEffect(() => {
    // Returns Unsubscribe — clean up on unmount.
    return onAuthStateChanged(auth, (user) =>
      setValue({ user, loading: false })
    );
  }, []);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = React.useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return ctx;
}
```

**Mount point** — inside the existing provider stack in `app/layout.tsx`
(ARCHITECTURE conventions: providers nest inside `ThemeProvider`):

```tsx
// app/layout.tsx — adapt per project
<body>
  <ThemeProvider>
    <AuthProvider>
      <TooltipProvider delayDuration={200}>{children}</TooltipProvider>
    </AuthProvider>
    <Toaster />
  </ThemeProvider>
</body>
```

## 4. Route guarding

Two layers — they answer different questions. Use both.

### 4a. Client guard (UX for demo-app routes)

Redirects unauthenticated users away from client-rendered pages. **This is
UX, not security** — real authorization lives in Firestore rules and
server-side checks.

```tsx
// features/auth/require-auth.tsx — adapt per project
"use client";

import { useRouter } from "next/navigation";
import * as React from "react";
import { useAuth } from "./auth-provider";

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  React.useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  if (loading || !user) {
    return null; // or a skeleton — never flash protected content
  }
  return <>{children}</>;
}
```

Wrap protected pages (e.g. `/dashboard`) in `<RequireAuth>` from a small
client boundary; keep the page itself a Server Component where possible.

### 4b. Server verification (server actions / route handlers)

**Never trust a client-provided `uid` (R3.8).** The client sends its ID
token (from `user.getIdToken()`); the server verifies it with the Admin
SDK. The Admin SDK requires the **Node.js runtime** — declare
`export const runtime = "nodejs"` on any route handler that uses it
(ARCHITECTURE.md §4; Server Actions are Node by default).

```ts
// features/auth/server.ts — SERVER ONLY, adapt per project
import { getAuth } from "firebase-admin/auth";
import { firebaseAdminApp } from "@/lib/firebase.admin";

/** Verify a bearer ID token; returns the decoded uid or null. */
export async function verifyRequestUser(
  authorizationHeader: string | null
): Promise<{ uid: string } | null> {
  const token = authorizationHeader?.startsWith("Bearer ")
    ? authorizationHeader.slice(7)
    : null;
  if (!token) return null;
  try {
    const decoded = await getAuth(firebaseAdminApp).verifyIdToken(token);
    return { uid: decoded.uid };
  } catch {
    return null;
  }
}
```

Pattern inside a server action / route handler: **auth check → Zod
validation → authorization → mutation → `revalidatePath`/`revalidateTag`**
(per ARCHITECTURE §4 mutation conventions). The installed
`server/mutations/pipeline.ts` accepts a verified principal from
`authenticate`, then supplies that principal and transformed Zod output to
`authorize` and the Firestore transaction. Do not pass raw credentials or
client-supplied identity into authorization. The example action and route are
disabled and return `not_configured`; they deliberately import no auth/Admin
code until a project configures a real mutation.

```ts
// features/<domain>/actions.ts — sketch, adapt per project
"use server";

import { headers } from "next/headers";
import { verifyRequestUser } from "@/features/auth/server";

export async function doThing(input: unknown) {
  const user = await verifyRequestUser((await headers()).get("authorization"));
  if (!user) {
    return { ok: false as const, error: "unauthenticated" };
  }
  // ... Zod-validate `input`, authorize against user.uid, mutate ...
  return { ok: true as const, data: null };
}
```

## 5. Swapping the demo `/login` page

`app/login/page.tsx` currently performs fake auth (any credentials "work";
CHG-0027 added the "DEMO ONLY" banner for risk R-6). Replace the fake
submit handler with a real sign-in (**adapt per project**):

```tsx
// inside the existing client component
import { signInWithEmailAndPassword } from "firebase/auth";
import { FirebaseError } from "firebase/app";
import { auth } from "@/lib/firebase.client";
import { toast } from "sonner";

async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
  e.preventDefault();
  const form = new FormData(e.currentTarget);
  try {
    await signInWithEmailAndPassword(
      auth,
      String(form.get("email")),
      String(form.get("password"))
    );
    toast.success("Signed in");
    router.push("/dashboard");
  } catch (err) {
    toast.error("Sign-in failed", { description: mapAuthError(err) });
  }
}

// Error codes verified in @firebase/auth core/errors.d.ts:
function mapAuthError(err: unknown): string {
  if (err instanceof FirebaseError) {
    switch (err.code) {
      case "auth/invalid-credential":   // covers wrong password / user mismatch
      case "auth/user-not-found":
        return "Invalid email or password.";
      case "auth/invalid-email":
        return "That email address is not valid.";
      case "auth/too-many-requests":
        return "Too many attempts — try again later.";
    }
  }
  return "Something went wrong. Please try again.";
}
```

Then:

- **Remove the "DEMO ONLY" `Alert` block** — it exists only because the
  page performs no real authentication (R-6). It must not survive the swap.
- Keep the repo's conventions: toasts via the shared sonner `Toaster`
  (mounted in `app/layout.tsx`), route-level failures via `app/error.tsx`
  (CHG-0027) — sign-in errors are toasts, not boundary throws.
- Sign-out elsewhere: `await signOut(auth)` (`firebase/auth`).

## 6. Firestore rules tie-in

Once real auth exists, `request.auth` is populated and the commented
example blocks in `firestore.rules` (CHG-0028) become live. Exactly:

- **EXAMPLE 1 — authenticated read/write** (`match /items/{itemId}`):
  `allow read: if request.auth != null;` plus create/update checks that
  pin `ownerId` to `request.auth.uid` and `createdAt` to `request.time`.
- **EXAMPLE 2 — owner-scoped access** (`match /users/{userId}`):
  `request.auth.uid == userId` so users only touch their own document.

Uncomment + adapt per collection when your schema lands
(SCHEMA.md §2 checklist). Until then the baseline stays
**default-deny** — auth being wired does not open any data on its own.
The `uid` you verified server-side in §4b is the same identity rules see
as `request.auth.uid` for direct client SDK reads/writes.

## 7. Security notes

- **Never trust client-provided identity (R3.8).** A `uid` in a request
  body is attacker-controlled. Server code must derive identity from a
  verified ID token (§4b) — nothing else.
- **Token verification is server-side only**, via `firebase-admin`
  (`lib/firebase.admin.ts`). Never import `firebase-admin` from client
  code; the service account never leaves server env vars.
- **Emulator vars never in production.** `FIRESTORE_EMULATOR_HOST` /
  `FIREBASE_AUTH_EMULATOR_HOST` are local-dev-only, deliberately excluded
  from `lib/env.ts` validation, and must never be set in Vercel or any
  deployed environment (HOW_TO_FIREBASE.md §5 — the Admin SDK honors them
  automatically, so a leaked var silently reroutes production traffic to
  localhost).
- **Client route guards are UX, not authorization.** Firestore Security
  Rules are the real authorization layer for direct client access; server
  actions authorize per §4b.

## 8. Testing pointers

- **Emulator-based auth testing:** with `npm run emulators` running and
  `FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099` in `.env`, the client SDK
  (§2 wiring) and Admin SDK both talk to the local Auth emulator — create
  test users via the Emulator UI (http://localhost:4000) or
  `createUserWithEmailAndPassword` in a test setup. Emulator data is
  disposable; never test against a real project.
- **Rules testing:** once real collections land, unit-test the
  `request.auth` rules (§6) with `@firebase/rules-unit-testing` against
  the Firestore emulator (carried as a TASK-0023 follow-up — install it
  per project then, not now).
- **Unit tests** for the pieces you add follow ADR-0010 colocation
  (e.g. `features/auth/auth-provider.test.tsx`); the emulator-target
  parsing and `runOnce` guard are already covered by `lib/emulator.test.ts`
  (CHG-0029) — don't retest them.

## 9. References

- `lib/firebase.client.ts` / `lib/firebase.admin.ts` — SDK singletons
- `lib/emulator.ts` — `getAuthEmulatorTarget()` / `runOnce()` helpers
- [`HOW_TO_FIREBASE.md`](./HOW_TO_FIREBASE.md) — Emulator Suite dev loop
- `firestore.rules` — default-deny skeleton + commented auth examples
- `docs/SCHEMA.md` §1a — backend rules (client/admin separation,
  rules-as-authorization)
- `docs/ARCHITECTURE.md` §4 — `runtime = "nodejs"` for Admin SDK routes,
  mutation conventions
- ADR-0015 (Firebase-only backend decision) — Firebase Auth is the decided
  direction
