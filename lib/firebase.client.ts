import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";

/**
 * Firebase client SDK initializer (browser-safe) — ADR-0014 alternative path.
 *
 * `getApps()` guard prevents double-initialization during React dev
 * double-invoke (Strict Mode) and hot reloads. Only public config values are
 * used here — never put service account credentials in client code
 * (RULES R3.8, Context B "strict client/admin separation").
 *
 * Feature code imports the SDK pieces it needs, e.g.:
 *   import { getAuth } from "firebase/auth";
 *   const auth = getAuth(firebaseApp);
 */
const requiredClientEnv = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
} as const;

const missing = Object.entries(requiredClientEnv)
  .filter(([, value]) => !value)
  .map(([key]) => key);

if (missing.length > 0) {
  throw new Error(
    `Firebase client config incomplete — missing env vars: ${missing.join(", ")}. ` +
      "Add the NEXT_PUBLIC_FIREBASE_* values to .env (see .env.example, ADR-0014)."
  );
}

export const firebaseApp: FirebaseApp = getApps().length
  ? getApp()
  : initializeApp(requiredClientEnv);
