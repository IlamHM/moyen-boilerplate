import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";

import { getPublicEnv } from "@/lib/env";

/**
 * Firebase client SDK initializer (browser-safe) — ADR-0015 Firebase-only path.
 *
 * `getApps()` guard prevents double-initialization during React dev
 * double-invoke (Strict Mode) and hot reloads. Only public config values are
 * used here — never put service account credentials in client code
 * (RULES R3.8, Context B "strict client/admin separation").
 *
 * Env config is validated by `lib/env.ts` (Zod, CHG-0026) — a missing
 * `NEXT_PUBLIC_FIREBASE_*` var throws an aggregated Zod error on first use.
 *
 * Feature code imports the SDK pieces it needs, e.g.:
 *   import { getAuth } from "firebase/auth";
 *   const auth = getAuth(firebaseApp);
 */
const publicEnv = getPublicEnv();

export const firebaseApp: FirebaseApp = getApps().length
  ? getApp()
  : initializeApp({
      apiKey: publicEnv.NEXT_PUBLIC_FIREBASE_API_KEY,
      authDomain: publicEnv.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
      projectId: publicEnv.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      storageBucket: publicEnv.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: publicEnv.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
      appId: publicEnv.NEXT_PUBLIC_FIREBASE_APP_ID,
    });
