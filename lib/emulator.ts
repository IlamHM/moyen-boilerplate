/**
 * Firebase Emulator Suite helpers — local dev only (TASK-0021 / CHG-0029).
 *
 * The Admin SDK needs NO explicit wiring: `@google-cloud/firestore` reads
 * `FIRESTORE_EMULATOR_HOST` and `firebase-admin/auth` reads
 * `FIREBASE_AUTH_EMULATOR_HOST` automatically when set (verified against
 * installed sources). The client SDK needs `connectFirestoreEmulator()` /
 * `connectAuthEmulator()` calls — the helpers below parse the env vars into
 * the exact args those functions take, so the wiring stays unit-testable
 * without importing firebase modules.
 *
 * SECURITY: these vars must NEVER be set in production (R3.8) — the SDKs
 * would otherwise talk to localhost instead of the live project. They are
 * deliberately NOT validated by `lib/env.ts` (local-dev-only concern).
 */

export interface EmulatorHostPort {
  host: string;
  port: number;
}

/** Split a `host:port` value (e.g. `127.0.0.1:8080`); null if unset. */
export function parseHostPort(value: string | undefined): EmulatorHostPort | null {
  if (!value) {
    return null;
  }
  const idx = value.lastIndexOf(":");
  if (idx <= 0) {
    throw new Error(
      `Invalid emulator host value "${value}" — expected "host:port" (see .env.example)`
    );
  }
  const host = value.slice(0, idx);
  const port = Number(value.slice(idx + 1));
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(
      `Invalid emulator port in "${value}" — expected an integer between 1 and 65535`
    );
  }
  return { host, port };
}

/** Validated `FIRESTORE_EMULATOR_HOST`, or null when unset (production). */
export function getFirestoreEmulatorTarget(): EmulatorHostPort | null {
  if (process.env.NODE_ENV === "production") {
    return null;
  }
  return parseHostPort(process.env.FIRESTORE_EMULATOR_HOST);
}

/** Validated `FIREBASE_AUTH_EMULATOR_HOST`, or null when unset (production). */
export function getAuthEmulatorTarget(): EmulatorHostPort | null {
  if (process.env.NODE_ENV === "production") {
    return null;
  }
  return parseHostPort(process.env.FIREBASE_AUTH_EMULATOR_HOST);
}

/** HMR-safe once-guard keyed by name (dev hot reload / Strict Mode safety). */
export function runOnce(key: string, fn: () => void): boolean {
  const g = globalThis as Record<string, unknown>;
  const storeKey = `__firebaseEmulatorConnected:${key}`;
  if (g[storeKey]) {
    return false;
  }
  fn();
  g[storeKey] = true;
  return true;
}

/** Test-only: clear all once-guard flags. */
export function _resetEmulatorOnceForTests(): void {
  const g = globalThis as Record<string, unknown>;
  for (const key of Object.keys(g)) {
    if (key.startsWith("__firebaseEmulatorConnected:")) {
      delete g[key];
    }
  }
}
