import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import {
  connectFirestoreEmulator,
  getFirestore,
  type Firestore,
} from "firebase/firestore";

import { getPublicEnv } from "@/lib/env";
import { getFirestoreEmulatorTarget, runOnce } from "@/lib/emulator";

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
 * Emulator Suite (TASK-0021): when `FIRESTORE_EMULATOR_HOST` is set (local
 * dev only, never production — see .env.example), the exported `firestore`
 * instance is pointed at the emulator once via a globalThis guard. For the
 * Auth emulator, call `connectAuthEmulator(getAuth(firebaseApp),
 * \`http://${host}:${port}\`)` from your auth feature module, guarded the same
 * way with `runOnce("auth", ...)`.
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

export const firestore: Firestore = getFirestore(firebaseApp);

// Local dev only: point Firestore at the Emulator Suite when the env var is
// set. `runOnce` (globalThis) makes this HMR/Strict-Mode safe — calling
// connectFirestoreEmulator twice on the same instance throws.
const firestoreEmulatorTarget = getFirestoreEmulatorTarget();
if (firestoreEmulatorTarget) {
  runOnce("firestore", () =>
    connectFirestoreEmulator(
      firestore,
      firestoreEmulatorTarget.host,
      firestoreEmulatorTarget.port
    )
  );
}
