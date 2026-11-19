import { z } from "zod";

/**
 * Environment variable validation — ADR-0015 (Firebase-only backend).
 *
 * Fail fast at boot (R3.6): the client/admin Firebase initializers import
 * from this module instead of hand-rolled guards, so a missing or malformed
 * env var throws one aggregated, readable error at import time.
 *
 * Server/client separation (R3.8): callers must pick the right parse helper:
 *   - `getPublicEnv()`   → lib/firebase.client.ts (safe: NEXT_PUBLIC_* only)
 *   - `getServerEnv()`   → lib/firebase.admin.ts (server-only; never import
 *                          from client code — firebase-admin does not load in
 *                          the browser, so the server vars cannot leak)
 */

// --- Schemas ---------------------------------------------------------------

const nonEmpty = (label: string) =>
  z.string().min(1, `${label} is required (see .env.example)`);

const publicEnvSchema = z.object({
  NEXT_PUBLIC_FIREBASE_API_KEY: nonEmpty("NEXT_PUBLIC_FIREBASE_API_KEY"),
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: nonEmpty("NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN"),
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: nonEmpty("NEXT_PUBLIC_FIREBASE_PROJECT_ID"),
  NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: nonEmpty("NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET"),
  NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: nonEmpty(
    "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID"
  ),
  NEXT_PUBLIC_FIREBASE_APP_ID: nonEmpty("NEXT_PUBLIC_FIREBASE_APP_ID"),
});

const serverEnvSchema = z.object({
  FIREBASE_PROJECT_ID: nonEmpty("FIREBASE_PROJECT_ID"),
  // Loose email check — enough to catch copy/paste of the wrong JSON field.
  FIREBASE_CLIENT_EMAIL: z
    .string()
    .min(1, "FIREBASE_CLIENT_EMAIL is required (see .env.example)")
    .email("FIREBASE_CLIENT_EMAIL must be the service account email"),
  // `.env` stores the service-account private key with \n-escaped newlines;
  // `.refine` sees the RAW value, so either form is accepted here — the
  // unescape happens in the transform below.
  FIREBASE_PRIVATE_KEY: z
    .string()
    .min(1, "FIREBASE_PRIVATE_KEY is required (see .env.example)")
    .refine((key) => key.includes("\\n") || key.includes("\n"), {
      message:
        "FIREBASE_PRIVATE_KEY must contain newlines (\\n-escaped in .env) — " +
        "paste the full service account key incl. BEGIN/END PRIVATE KEY markers",
    })
    .transform((key) => key.replace(/\\n/g, "\n")),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;
export type ServerEnv = z.infer<typeof serverEnvSchema>;

// --- Parsing ---------------------------------------------------------------

function formatIssues(error: z.ZodError): string {
  return error.issues
    .map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`)
    .join("\n");
}

/** Parse `source` (defaults to `process.env`) against `schema`, or throw. */
export function parseEnv<S extends z.ZodType>(
  schema: S,
  label: string,
  source: Record<string, string | undefined> = process.env
): z.infer<S> {
  const result = schema.safeParse(source);
  if (!result.success) {
    throw new Error(
      `${label} environment validation failed:\n${formatIssues(result.error)}\n` +
        "Fix the values in .env (names documented in .env.example)."
    );
  }
  return result.data;
}

// Lazy singletons — parsing happens on first use, not at module import, so
// unit tests can import this module without env vars set and tooling that
// only needs the schemas never triggers the throw.

let cachedPublic: PublicEnv | undefined;

/** Validated `NEXT_PUBLIC_FIREBASE_*` config (client-safe). */
export function getPublicEnv(): PublicEnv {
  if (!cachedPublic) {
    cachedPublic = parseEnv(publicEnvSchema, "Firebase client (public)");
  }
  return cachedPublic;
}

let cachedServer: ServerEnv | undefined;

/**
 * Validated `FIREBASE_*` service-account config — SERVER-ONLY.
 * Never call from client code (R3.8): these are service account secrets.
 */
export function getServerEnv(): ServerEnv {
  if (!cachedServer) {
    cachedServer = parseEnv(serverEnvSchema, "Firebase Admin (server-only)");
  }
  return cachedServer;
}

/** Test-only: reset the cached parse results. */
export function _resetEnvCacheForTests(): void {
  cachedPublic = undefined;
  cachedServer = undefined;
}
