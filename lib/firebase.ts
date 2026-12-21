/**
 * Firebase (Auth + Firestore) — lazy, optional, config-driven.
 *
 * The app works fully local/offline when the NEXT_PUBLIC_FIREBASE_* env vars
 * are absent: nothing is loaded, nothing is sent. When they are present
 * (see SETUP-FIREBASE.md), the SDK is dynamically imported on first use so
 * it never weighs down the unconfigured app.
 */

export interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId: string;
}

type EnvLike = Record<string, string | undefined>;

export function firebaseConfigFromEnv(env: EnvLike): FirebaseConfig | null {
  const apiKey = env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim();
  const authDomain = env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN?.trim();
  const projectId = env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim();
  const appId = env.NEXT_PUBLIC_FIREBASE_APP_ID?.trim();
  if (!apiKey || !authDomain || !projectId || !appId) return null;
  return {
    apiKey,
    authDomain,
    projectId,
    storageBucket: env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET?.trim() || undefined,
    messagingSenderId: env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID?.trim() || undefined,
    appId,
  };
}

// Public web config for the frenchy Firebase project (created 2026-12-21
// under the owner's account). Firebase web config values are public
// identifiers, not secrets — security comes from Auth + firestore.rules.
// Env vars, when set, override these defaults.
const DEFAULT_CONFIG: FirebaseConfig = {
  apiKey: "AIzaSyDOGoJov9WAiLCobdYQkIimbBVbkUtEtog",
  authDomain: "frenchy-aef97.firebaseapp.com",
  projectId: "frenchy-aef97",
  storageBucket: "frenchy-aef97.firebasestorage.app",
  messagingSenderId: "404065951789",
  appId: "1:404065951789:web:3d91f2037b9889146718a4",
};

export function getFirebaseConfig(): FirebaseConfig | null {
  // Next.js inlines NEXT_PUBLIC_* at build time; read them literally.
  return firebaseConfigFromEnv({
    NEXT_PUBLIC_FIREBASE_API_KEY: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    NEXT_PUBLIC_FIREBASE_PROJECT_ID: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    NEXT_PUBLIC_FIREBASE_APP_ID: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  }) ?? DEFAULT_CONFIG;
}

export function isFirebaseConfigured(): boolean {
  return getFirebaseConfig() !== null;
}

export interface FirebaseServices {
  // Typed loosely on purpose: the SDK types are only pulled in with the
  // dynamic import, keeping this module light for the unconfigured app.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  app: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  auth: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  db: any;
}

let servicesPromise: Promise<FirebaseServices | null> | null = null;

/** Lazily initialise Firebase once; resolves null when unconfigured. */
export function getFirebase(): Promise<FirebaseServices | null> {
  if (typeof window === "undefined") return Promise.resolve(null);
  const config = getFirebaseConfig();
  if (!config) return Promise.resolve(null);
  if (!servicesPromise) {
    servicesPromise = (async () => {
      const [{ initializeApp, getApps }, { getAuth }, firestore] = await Promise.all([
        import("firebase/app"),
        import("firebase/auth"),
        import("firebase/firestore"),
      ]);
      const app = getApps()[0] ?? initializeApp(config);
      const auth = getAuth(app);
      let db;
      try {
        // Offline persistence: progress keeps syncing when the network returns.
        db = firestore.initializeFirestore(app, {
          localCache: firestore.persistentLocalCache({
            tabManager: firestore.persistentMultipleTabManager(),
          }),
        });
      } catch {
        db = firestore.getFirestore(app);
      }
      return { app, auth, db };
    })().catch(() => {
      servicesPromise = null;
      return null;
    });
  }
  return servicesPromise;
}
