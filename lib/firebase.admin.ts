import { cert, getApps, initializeApp, type App } from "firebase-admin/app";

import { getServerEnv } from "@/lib/env";

/**
 * Firebase Admin SDK initializer — SERVER-ONLY (ADR-0015 Firebase-only path).
 *
 * Never import this module from client code: it consumes the service account
 * (RULES R3.8). Service account credentials come exclusively from server env
 * vars, validated by `lib/env.ts` (Zod, CHG-0026) — the `\n`-escaped private
 * key is unescaped by the schema transform before use.
 *
 * Feature code imports what it needs, e.g.:
 *   import { getAuth } from "firebase-admin/auth";
 *   const auth = getAuth(firebaseAdminApp);
 */
const { FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY } =
  getServerEnv();

function getAdminApp(): App {
  // Reuse the default app if already initialized (dev hot reload safety).
  const existing = getApps();
  if (existing.length > 0) {
    return existing[0];
  }
  return initializeApp({
    credential: cert({
      projectId: FIREBASE_PROJECT_ID,
      clientEmail: FIREBASE_CLIENT_EMAIL,
      privateKey: FIREBASE_PRIVATE_KEY,
    }),
  });
}

export const firebaseAdminApp: App = getAdminApp();
