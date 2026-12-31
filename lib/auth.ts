"use client"

import * as React from "react"
import type { User } from "firebase/auth"

/**
 * Hybrid auth mode detection - ADR-0015 Firebase-only path.
 *
 * Mode B (guard aktif): when the public Firebase env vars are present, the
 * app mounts a real auth guard on the dashboard. Mode A (showcase): when the
 * env vars are missing, the app stays fully browsable (demo showcase).
 *
 * Detection is client-side: `process.env.NEXT_PUBLIC_*` is inlined by Next.js
 * at build time, so the check is reliable in the browser. The lazy env cache
 * in `lib/env.ts` is NOT used here because `getPublicEnv()` throws on
 * missing vars - we need a soft check instead.
 */

/**
 * Reads MUST be literal `process.env.NEXT_PUBLIC_*` accesses — Next.js inlines
 * those at build time; a dynamic lookup (`process.env[key]`) would always
 * return undefined in the browser bundle.
 */
export function isFirebaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim() &&
      process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN?.trim() &&
      process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim() &&
      process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET?.trim() &&
      process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID?.trim() &&
      process.env.NEXT_PUBLIC_FIREBASE_APP_ID?.trim()
  )
}

/**
 * Demo session flag (sessionStorage) — the one-click demo account marks the
 * tab so the auth guard admits it in Mode B without a real Firebase account.
 * Cleared when the tab closes. Demo accounts must never reach real data.
 */
const DEMO_SESSION_KEY = "demo-auth"

export function setDemoSession(): void {
  if (typeof window !== "undefined") {
    window.sessionStorage.setItem(DEMO_SESSION_KEY, "1")
  }
}

export function isDemoSession(): boolean {
  if (typeof window === "undefined") return false
  return window.sessionStorage.getItem(DEMO_SESSION_KEY) === "1"
}

export function clearDemoSession(): void {
  if (typeof window !== "undefined") {
    window.sessionStorage.removeItem(DEMO_SESSION_KEY)
  }
}

export type AuthState =
  | { mode: "demo"; user: null }
  | { mode: "firebase"; user: User | null; loading: boolean }

/**
 * Lazily create the Firebase Auth instance. Importing `firebase/auth` and
 * `firebase.client` at module scope would evaluate `getPublicEnv()` eagerly
 * and crash Mode A - keep the SDK tree-shaken until Mode B is confirmed.
 */
async function getFirebaseAuth() {
  const [{ getAuth, connectAuthEmulator }, { firebaseApp }, { getAuthEmulatorTarget, runOnce }] =
    await Promise.all([
      import("firebase/auth"),
      import("@/lib/firebase.client"),
      import("@/lib/emulator"),
    ])
  const auth = getAuth(firebaseApp)
  const emulatorTarget = getAuthEmulatorTarget()
  if (emulatorTarget) {
    runOnce("auth", () =>
      connectAuthEmulator(
        auth,
        `http://${emulatorTarget.host}:${emulatorTarget.port}`
      )
    )
  }
  return auth
}

/**
 * Client-side auth hook - Mode A returns a static demo state; Mode B subscribes
 * to Firebase Auth. The Auth emulator is wired when the env target is set
 * (local dev only, HMR-safe via `runOnce`).
 */
export function useAuth(): AuthState {
  const isConfigured = isFirebaseConfigured()
  const [state, setState] = React.useState<AuthState>(
    isConfigured
      ? { mode: "firebase", user: null, loading: true }
      : { mode: "demo", user: null }
  )

  React.useEffect(() => {
    if (!isConfigured) return

    let unsubscribe: (() => void) | undefined
    let cancelled = false

    // Fallback: if the Firebase SDK hangs (unreachable project, blocked
    // network, dummy keys), stop showing the spinner and treat the user as
    // anonymous so the guard can redirect. 3s is generous for local dev.
    const fallback = setTimeout(() => {
      if (!cancelled) {
        setState((s) => (s.mode === "firebase" && s.loading ? { mode: "firebase", user: null, loading: false } : s))
      }
    }, 3000)

    void getFirebaseAuth().then(async (auth) => {
      if (cancelled) return
      const { onAuthStateChanged } = await import("firebase/auth")
      unsubscribe = onAuthStateChanged(auth, (user) => {
        clearTimeout(fallback)
        setState({ mode: "firebase", user, loading: false })
      })
    })

    return () => {
      cancelled = true
      clearTimeout(fallback)
      unsubscribe?.()
    }
  }, [isConfigured])

  return state
}

/** Sign in with email/password - Mode B only. Throws on Mode A. */
export async function signInWithEmail(email: string, password: string) {
  if (!isFirebaseConfigured()) {
    throw new Error("Firebase is not configured - use the demo account instead.")
  }
  const [auth, { signInWithEmailAndPassword }] = await Promise.all([
    getFirebaseAuth(),
    import("firebase/auth"),
  ])
  await signInWithEmailAndPassword(auth, email, password)
}

/** Sign out - Mode B only. No-op on Mode A. */
export async function signOutUser() {
  if (!isFirebaseConfigured()) return
  const [auth, { signOut }] = await Promise.all([
    getFirebaseAuth(),
    import("firebase/auth"),
  ])
  await signOut(auth)
}
