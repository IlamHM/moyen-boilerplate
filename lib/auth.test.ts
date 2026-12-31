import { describe, it, expect, vi, afterEach } from "vitest"

/**
 * Mode detection is build-time inlined by Next.js (`process.env.NEXT_PUBLIC_*`),
 * but unit tests run in Vitest where we can stub env vars. The eager-import
 * regression (importing `firebase.client` at module scope crashed Mode A)
 * is covered by importing `lib/auth.ts` with NO Firebase env set — the module
 * must load without throwing.
 */

const PUBLIC_KEYS = [
  "NEXT_PUBLIC_FIREBASE_API_KEY",
  "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
  "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
  "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET",
  "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
  "NEXT_PUBLIC_FIREBASE_APP_ID",
] as const

afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
})

describe("lib/auth — isFirebaseConfigured", () => {
  it("returns false when no Firebase env vars are set (Mode A)", async () => {
    for (const key of PUBLIC_KEYS) vi.stubEnv(key, "")
    const { isFirebaseConfigured } = await import("./auth")
    expect(isFirebaseConfigured()).toBe(false)
  })

  it("returns true when all public Firebase env vars are set (Mode B)", async () => {
    for (const key of PUBLIC_KEYS) vi.stubEnv(key, "test-value")
    const { isFirebaseConfigured } = await import("./auth")
    expect(isFirebaseConfigured()).toBe(true)
  })

  it("returns false when only some vars are set (partial config = not configured)", async () => {
    for (const key of PUBLIC_KEYS) vi.stubEnv(key, "")
    vi.stubEnv("NEXT_PUBLIC_FIREBASE_API_KEY", "test-value")
    const { isFirebaseConfigured } = await import("./auth")
    expect(isFirebaseConfigured()).toBe(false)
  })
})

describe("lib/auth — Mode A must not touch Firebase (eager-import regression)", () => {
  it("module loads without env vars set (no throw at import time)", async () => {
    for (const key of PUBLIC_KEYS) vi.stubEnv(key, "")
    await expect(import("./auth")).resolves.toBeDefined()
  })

  it("signInWithEmail throws a friendly error in Mode A instead of importing firebase", async () => {
    for (const key of PUBLIC_KEYS) vi.stubEnv(key, "")
    const { signInWithEmail } = await import("./auth")
    await expect(signInWithEmail("a@b.c", "pw")).rejects.toThrow(
      /demo account/
    )
  })

  it("signOutUser is a no-op in Mode A", async () => {
    for (const key of PUBLIC_KEYS) vi.stubEnv(key, "")
    const { signOutUser } = await import("./auth")
    await expect(signOutUser()).resolves.toBeUndefined()
  })
})
