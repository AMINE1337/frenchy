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

// Firebase config comes from NEXT_PUBLIC_FIREBASE_* env vars (Vercel),
// never hardcoded in the repo.
export function getFirebaseConfig(): FirebaseConfig | null {
  // Next.js inlines NEXT_PUBLIC_* at build time; read them literally.
  return firebaseConfigFromEnv({
    NEXT_PUBLIC_FIREBASE_API_KEY: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    NEXT_PUBLIC_FIREBASE_PROJECT_ID: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    NEXT_PUBLIC_FIREBASE_APP_ID: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  });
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

/* ---------------- admin allowlist ----------------
 * Who sees the admin dashboard. NEXT_PUBLIC_ADMIN_EMAILS (comma list)
 * when set, otherwise the owner default. This only gates UI — the real
 * guard is firestore.rules, which hardcodes the same emails.
 */
export const DEFAULT_ADMIN_EMAILS = ["lkolchi99@gmail.com"];

export function parseAdminEmails(raw: string | undefined | null): string[] {
  const list = (raw ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter((e) => e.includes("@"));
  return [...new Set(list)];
}

export function adminEmails(): string[] {
  // Next.js inlines NEXT_PUBLIC_* at build time; read it literally.
  const fromEnv = parseAdminEmails(process.env.NEXT_PUBLIC_ADMIN_EMAILS);
  return fromEnv.length > 0 ? fromEnv : DEFAULT_ADMIN_EMAILS;
}

export function isAdminEmail(
  email: string | null | undefined,
  allowlist: string[] = adminEmails(),
): boolean {
  if (!email) return false;
  return allowlist.includes(email.trim().toLowerCase());
}
