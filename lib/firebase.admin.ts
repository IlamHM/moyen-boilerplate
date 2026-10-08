import { cert, getApps, initializeApp, type App } from "firebase-admin/app";

/**
 * Firebase Admin SDK initializer — SERVER-ONLY (ADR-0014 alternative path).
 *
 * Never import this module from client code: it consumes the service account
 * (RULES R3.8). Service account credentials come exclusively from server env
 * vars — the private key is stored escaped (\n) in .env and must be unescaped
 * before use.
 *
 * Feature code imports what it needs, e.g.:
 *   import { getAuth } from "firebase-admin/auth";
 *   const auth = getAuth(firebaseAdminApp);
 */
const projectId = process.env.FIREBASE_PROJECT_ID;
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const privateKey = (process.env.FIREBASE_PRIVATE_KEY ?? "").replace(/\\n/g, "\n");

if (!projectId || !clientEmail || !privateKey) {
  throw new Error(
    "Firebase Admin config incomplete — required env vars: FIREBASE_PROJECT_ID, " +
      "FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY (see .env.example, ADR-0014)."
  );
}

function getAdminApp(): App {
  // Reuse the default app if already initialized (dev hot reload safety).
  const existing = getApps();
  if (existing.length > 0) {
    return existing[0];
  }
  return initializeApp({
    credential: cert({ projectId, clientEmail, privateKey }),
  });
}

export const firebaseAdminApp: App = getAdminApp();
