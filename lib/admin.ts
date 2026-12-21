import { getFirebase, isAdminEmail } from "./firebase";
import { currentLevel, withLevel, type LearnerLevel } from "./level";
import { districtStates, earnedTitles } from "./soul";
import {
  currentStreak,
  dayKey,
  emptyProgress,
  mergeProgress,
  type ProgressState,
} from "./storage";

/**
 * Admin (owner) tools: see and manage signed-up users.
 *
 * Who is admin: NEXT_PUBLIC_ADMIN_EMAILS (comma list) when set, otherwise
 * the owner default below. This client check only decides what UI shows —
 * the real guard is firestore.rules, which hardcodes the owner email
 * (rules cannot read env vars; keep both in sync, see SETUP-FIREBASE.md).
 *
 * Honest limit: from the browser we can manage app data (progress docs +
 * disabled flag) but we cannot delete or disable a Firebase Auth account —
 * that needs the Firebase Console or a server with the Admin SDK.
 */

export { DEFAULT_ADMIN_EMAILS, adminEmails, isAdminEmail, parseAdminEmails } from "./firebase";

/* ---------------- user summaries (pure) ---------------- */

export interface AdminUserSummary {
  uid: string;
  name: string;
  email: string;
  level: LearnerLevel;
  xp: number;
  streak: number;
  disabled: boolean;
  createdAt: number | null;
  lastSeen: number | null;
  dictionaryCount: number;
  srsDue: number;
  srsTotal: number;
  districtsUnlocked: number;
  titles: string[];
  sessionsDone: number;
  wordsSeen: number;
  goal: string;
  path: string;
  /** raw progress state, kept for detail + manage actions */
  state: ProgressState | null;
}

const num = (v: unknown): number =>
  typeof v === "number" && Number.isFinite(v) ? v : 0;

/** Firestore Timestamp | epoch ms | ISO string -> epoch ms (or null). */
export function timestampMs(v: unknown): number | null {
  if (typeof v === "number" && Number.isFinite(v) && v > 0) return v;
  if (typeof v === "string" && v.trim()) {
    const t = Date.parse(v);
    return Number.isFinite(t) ? t : null;
  }
  if (v && typeof v === "object") {
    const o = v as { toMillis?: unknown; seconds?: unknown; _seconds?: unknown };
    if (typeof o.toMillis === "function") {
      try {
        const t = (o.toMillis as () => number)();
        return Number.isFinite(t) && t > 0 ? t : null;
      } catch { return null; }
    }
    const seconds = num(o.seconds) || num(o._seconds);
    if (seconds > 0) return seconds * 1000;
  }
  return null;
}

export function summarizeUser(
  uid: string,
  profileDoc: Record<string, unknown> | null | undefined,
  progressDoc: Record<string, unknown> | null | undefined,
  now: number = Date.now(),
): AdminUserSummary {
  const profile = profileDoc ?? {};
  let state: ProgressState | null = null;
  const rawJson = progressDoc?.progressJson;
  if (typeof rawJson === "string" && rawJson.trim()) {
    try { state = mergeProgress(JSON.parse(rawJson)); } catch { state = null; }
  }
  const levelFromDoc = typeof profile.level === "string" ? profile.level : "";
  const level = (state ? currentLevel(state)
    : (["A1", "A2", "B1", "B2"].includes(levelFromDoc) ? levelFromDoc : "A1")) as LearnerLevel;
  const today = dayKey(new Date(now));
  return {
    uid,
    name: typeof profile.name === "string" ? profile.name : "",
    email: typeof profile.email === "string" ? profile.email : "",
    level,
    xp: state ? state.xp : num(progressDoc?.xp) || num(profile.xp),
    streak: state ? currentStreak(state, today) : num(profile.streakCount),
    disabled: profile.disabled === true,
    createdAt: timestampMs(profile.createdAt),
    lastSeen: timestampMs(profile.lastSeen) ?? timestampMs(progressDoc?.updatedAt),
    dictionaryCount: state ? Object.keys(state.myDictionary ?? {}).length : 0,
    srsDue: state
      ? Object.values(state.srs ?? {}).filter((e) => e && e.dueAt <= now).length
      : 0,
    srsTotal: state ? Object.keys(state.srs ?? {}).length : 0,
    districtsUnlocked: state
      ? districtStates(state).filter((d) => d.state !== "locked").length
      : 0,
    titles: state ? earnedTitles(state).map((t) => t.label.darija) : [],
    sessionsDone: state ? state.sessionsDone : 0,
    wordsSeen: state
      ? Object.values(state.words ?? {}).filter((w) => (w?.seen ?? 0) > 0).length
      : 0,
    goal: state?.profile?.goals?.[0] ?? (typeof profile.goal === "string" ? profile.goal : ""),
    path: state?.profile?.path ?? (typeof profile.path === "string" ? profile.path : ""),
    state,
  };
}

export type AdminSort = "lastSeen" | "xp" | "createdAt" | "name";

export function filterSortUsers(
  users: AdminUserSummary[],
  query: string,
  sort: AdminSort,
): AdminUserSummary[] {
  const q = query.trim().toLowerCase();
  const filtered = q
    ? users.filter((u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.uid.toLowerCase().includes(q) ||
        u.level.toLowerCase() === q)
    : [...users];
  const by: Record<AdminSort, (a: AdminUserSummary, b: AdminUserSummary) => number> = {
    lastSeen: (a, b) => (b.lastSeen ?? 0) - (a.lastSeen ?? 0),
    xp: (a, b) => b.xp - a.xp,
    createdAt: (a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0),
    name: (a, b) => (a.name || a.email).localeCompare(b.name || b.email),
  };
  return filtered.sort(by[sort]);
}

export interface AdminStats {
  total: number;
  activeToday: number;
  avgXp: number;
  disabled: number;
}

export function adminStats(users: AdminUserSummary[], now: number = Date.now()): AdminStats {
  const today = dayKey(new Date(now));
  return {
    total: users.length,
    activeToday: users.filter(
      (u) => u.lastSeen != null && dayKey(new Date(u.lastSeen)) === today,
    ).length,
    avgXp: users.length
      ? Math.round(users.reduce((sum, u) => sum + u.xp, 0) / users.length)
      : 0,
    disabled: users.filter((u) => u.disabled).length,
  };
}

function csvCell(v: string | number | boolean | null): string {
  const s = v == null ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function usersToCsv(users: AdminUserSummary[]): string {
  const head = [
    "uid", "name", "email", "level", "xp", "streak", "disabled",
    "createdAt", "lastSeen", "dictionary", "srsDue", "districts", "goal", "path",
  ];
  const iso = (t: number | null) => (t ? new Date(t).toISOString() : "");
  const rows = users.map((u) => [
    u.uid, u.name, u.email, u.level, u.xp, u.streak, u.disabled,
    iso(u.createdAt), iso(u.lastSeen), u.dictionaryCount, u.srsDue,
    u.districtsUnlocked, u.goal, u.path,
  ].map(csvCell).join(","));
  return [head.join(","), ...rows].join("\n");
}

/* ---------------- manage payloads (pure) ---------------- */

/** Progress state after an admin set-level (epoch bumped so devices adopt it). */
export function adminSetLevelState(
  state: ProgressState | null,
  level: LearnerLevel,
  now: number = Date.now(),
): ProgressState {
  const base = state ?? mergeProgress(emptyProgress);
  return { ...withLevel(base, level), onboarded: true, adminEpoch: now };
}

/** Fresh progress after an admin reset (profile/level/language kept). */
export function adminResetState(
  state: ProgressState | null,
  now: number = Date.now(),
): ProgressState {
  return {
    ...mergeProgress(emptyProgress),
    helpLang: state?.helpLang ?? "darija",
    profile: state?.profile ?? null,
    scriptProfile: state?.scriptProfile ?? { ...emptyProgress.scriptProfile },
    onboarded: true,
    accountPromptSeen: true,
    adminEpoch: now,
  };
}

/* ---------------- Firestore operations ---------------- */

async function requireAdminServices() {
  const services = await getFirebase();
  if (!services) throw new Error("not-configured");
  const email = services.auth.currentUser?.email as string | undefined;
  if (!isAdminEmail(email)) throw new Error("not-admin");
  return services;
}

export async function fetchAdminUsers(): Promise<AdminUserSummary[]> {
  const services = await requireAdminServices();
  const { collection, doc, getDoc, getDocs } = await import("firebase/firestore");
  const snap = await getDocs(collection(services.db, "users"));
  const users = await Promise.all(
    snap.docs.map(async (d) => {
      let progress: Record<string, unknown> | null = null;
      try {
        const p = await getDoc(doc(services.db, "users", d.id, "state", "progress"));
        progress = p.exists() ? (p.data() as Record<string, unknown>) : null;
      } catch { progress = null; }
      return summarizeUser(d.id, d.data() as Record<string, unknown>, progress);
    }),
  );
  return filterSortUsers(users, "", "lastSeen");
}

async function writeProgress(uid: string, state: ProgressState, now: number) {
  const services = await requireAdminServices();
  const { doc, serverTimestamp, setDoc } = await import("firebase/firestore");
  await setDoc(
    doc(services.db, "users", uid, "state", "progress"),
    {
      progressJson: JSON.stringify(state),
      xp: state.xp,
      level: currentLevel(state),
      updatedAt: now,
      device: "admin",
      serverUpdatedAt: serverTimestamp(),
    },
    { merge: true },
  );
  await setDoc(
    doc(services.db, "users", uid),
    {
      level: currentLevel(state),
      xp: state.xp,
      streakCount: state.streakCount,
      adminEpoch: state.adminEpoch,
    },
    { merge: true },
  );
}

export async function adminSetLevel(user: AdminUserSummary, level: LearnerLevel): Promise<void> {
  const now = Date.now();
  await writeProgress(user.uid, adminSetLevelState(user.state, level, now), now);
}

export async function adminResetProgress(user: AdminUserSummary): Promise<void> {
  const now = Date.now();
  await writeProgress(user.uid, adminResetState(user.state, now), now);
}

/** Disable/enable: app-data flag only — the Auth account itself stays. */
export async function adminSetDisabled(uid: string, disabled: boolean): Promise<void> {
  const services = await requireAdminServices();
  const { doc, serverTimestamp, setDoc } = await import("firebase/firestore");
  await setDoc(
    doc(services.db, "users", uid),
    { disabled, disabledAt: disabled ? serverTimestamp() : null },
    { merge: true },
  );
}

/** Delete the user's app data docs (profile + progress). Auth account stays. */
export async function adminDeleteUserData(uid: string): Promise<void> {
  const services = await requireAdminServices();
  const { deleteDoc, doc } = await import("firebase/firestore");
  await deleteDoc(doc(services.db, "users", uid, "state", "progress"));
  await deleteDoc(doc(services.db, "users", uid));
}
