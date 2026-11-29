"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Spinner } from "@/components/ui/spinner"
import { isFirebaseConfigured, useAuth, isDemoSession } from "@/lib/auth"

/**
 * Hybrid auth guard for the dashboard (and future protected routes).
 *
 * Mode B (guard aktif): Firebase env vars are present → wait for the auth
 * state to settle, redirect anonymous users to /login, render children only
 * when signed in.
 *
 * Mode A (showcase): env vars are missing → render children immediately so
 * the kitchen-sink demo stays fully browsable.
 *
 * Keep this a client component: it reads `process.env.NEXT_PUBLIC_*` inlined
 * by Next.js at build time and subscribes to Firebase Auth.
 */
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const auth = useAuth()
  // Demo sessions bypass the guard in Mode B (see lib/auth.ts).
  const demoBypass = React.useSyncExternalStore(
    () => () => {},
    isDemoSession,
    () => false
  )

  React.useEffect(() => {
    if (demoBypass) return
    if (auth.mode === "firebase" && !auth.loading && !auth.user) {
      router.replace("/login")
    }
  }, [auth, router, demoBypass])

  if (!demoBypass && auth.mode === "firebase" && (auth.loading || !auth.user)) {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <Spinner className="size-8" />
      </div>
    )
  }

  return <>{children}</>
}

/** True when the app is running in guarded (Mode B) auth. */
export function isAuthGuardActive(): boolean {
  return isFirebaseConfigured()
}
