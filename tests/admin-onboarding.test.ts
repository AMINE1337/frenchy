import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  applyOnboarding,
  hasMeaningfulProgress,
  markExistingUserOnboarded,
  needsOnboarding,
  shouldShowAccountPrompt,
} from "../lib/onboarding";
import {
  DEFAULT_ADMIN_EMAILS,
  adminResetState,
  adminSetLevelState,
  adminStats,
  filterSortUsers,
  isAdminEmail,
  parseAdminEmails,
  summarizeUser,
  timestampMs,
  usersToCsv,
} from "../lib/admin";
import { mergeProgressStates } from "../lib/sync-merge";
import { emptyProgress, mergeProgress, type ProgressState } from "../lib/storage";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const state = (patch: Partial<ProgressState>): ProgressState =>
  mergeProgress({ ...emptyProgress, ...patch });

describe("onboarding gating", () => {
  it("brand-new user gets onboarding", () => {
    expect(needsOnboarding(state({}))).toBe(true);
    expect(hasMeaningfulProgress(state({}))).toBe(false);
  });

  it("existing user with progress is never forced; marked onboarded silently", () => {
    const existing = state({ xp: 320, sessionsDone: 4 });
    expect(needsOnboarding(existing)).toBe(false);
    expect(markExistingUserOnboarded(existing).onboarded).toBe(true);
    // profile-only / placement users count as existing too
    expect(needsOnboarding(state({ placementDone: true }))).toBe(false);
    expect(needsOnboarding(state({
      profile: { path: "emploi", level: "A2", goals: ["travail"], gloss: "full", setAt: 1 },
    }))).toBe(false);
    // already onboarded: unchanged
    const done = state({ onboarded: true });
    expect(markExistingUserOnboarded(done)).toBe(done);
    // new user: not marked
    expect(markExistingUserOnboarded(state({})).onboarded).toBe(false);
  });

  it("applyOnboarding sets profile/goal/path/métier and keeps progress", () => {
    const s = applyOnboarding(state({ xp: 50 }), { goal: "travail", level: "A2", path: "restaurant" }, 1234);
    expect(s.onboarded).toBe(true);
    expect(s.accountPromptSeen).toBe(true);
    expect(s.xp).toBe(50);
    expect(s.profile).toMatchObject({ path: "restaurant", level: "A2", setAt: 1234 });
    expect(s.profile?.goals).toContain("travail");
    expect(s.scriptProfile.metier).toContain("plongeur");
    const studies = applyOnboarding(state({}), { goal: "etudes", level: "B1", path: "etudiant" });
    expect(studies.profile?.gloss).toBe("light");
    expect(studies.profile?.goals).toContain("etudes");
  });

  it("gentle account prompt: once, only existing signed-out users", () => {
    const existing = state({ xp: 100, onboarded: true });
    const opts = { configured: true, signedIn: false, authResolved: true };
    expect(shouldShowAccountPrompt(existing, opts)).toBe(true);
    expect(shouldShowAccountPrompt(state({ xp: 100, onboarded: true, accountPromptSeen: true }), opts)).toBe(false);
    expect(shouldShowAccountPrompt(existing, { ...opts, signedIn: true })).toBe(false);
    expect(shouldShowAccountPrompt(existing, { ...opts, configured: false })).toBe(false);
    expect(shouldShowAccountPrompt(existing, { ...opts, authResolved: false })).toBe(false);
    // new users get full onboarding instead of the prompt
    expect(shouldShowAccountPrompt(state({}), opts)).toBe(false);
  });
});

describe("admin guard", () => {
  it("allowlist parsing + default owner", () => {
    expect(parseAdminEmails(" A@x.com, b@y.com ,, junk ")).toEqual(["a@x.com", "b@y.com"]);
    expect(parseAdminEmails("")).toEqual([]);
    expect(parseAdminEmails(undefined)).toEqual([]);
    expect(isAdminEmail(DEFAULT_ADMIN_EMAILS[0])).toBe(true);
    expect(isAdminEmail(DEFAULT_ADMIN_EMAILS[0].toUpperCase())).toBe(true);
    expect(isAdminEmail("someone@example.com")).toBe(false);
    expect(isAdminEmail(null)).toBe(false);
    expect(isAdminEmail("boss@x.com", ["boss@x.com"])).toBe(true);
  });

  it("admin entry only rendered for admins; dashboard guards itself", () => {
    const page = read("app/page.tsx");
    expect(page).toContain("showAdmin={cloud.isAdmin}");
    expect(page).toContain("AdminDashboard");
    expect(page).toContain("needsOnboarding(state)");
    expect(page).toContain("BlockedScreen");
    const sections = read("components/Sections.tsx");
    expect(sections).toContain('group.id === "tools" && showAdmin');
    const admin = read("components/Admin.tsx");
    expect(admin).toContain("if (!cloud.isAdmin)");
    // honest Auth limit is stated in the UI
    expect(admin).toContain("Firebase Console");
  });
});

describe("admin user summaries / stats / csv", () => {
  const now = new Date("2026-12-21T12:00:00").getTime();
  const progress = state({
    xp: 900,
    streakCount: 4,
    streakLastDay: "2026-12-21",
    sessionsDone: 9,
    profile: { path: "restaurant", level: "A2", goals: ["travail"], gloss: "full", setAt: 5 },
    myDictionary: {
      rappel: { id: "rappel", fr: "rappel", pos: "nom", darija: "تذكير", english: "reminder", defFr: "…", addedAt: 1 },
    },
    srs: {
      a: { id: "a", kind: "phrase", front: "bonjour", back: "hello", box: 2, dueAt: now - 1000, lapses: 0, reviews: 1, enrolledAt: 1 },
      b: { id: "b", kind: "phrase", front: "merci", back: "thanks", box: 3, dueAt: now + 86400000, lapses: 0, reviews: 2, enrolledAt: 1 },
    },
    unitProgress: { "a1-1": { done: true, best: 5 }, "a1-2": { done: true, best: 4 } },
  });
  const u1 = summarizeUser("uid1",
    { name: "Adam, A.", email: "adam@example.com", level: "A1", createdAt: { seconds: 1700000000 }, lastSeen: now - 3600000 },
    { progressJson: JSON.stringify(progress), xp: 1, updatedAt: now - 3600000 },
    now);
  const u2 = summarizeUser("uid2",
    { name: "", email: "lina@example.com", level: "B1", disabled: true, lastSeen: now - 3 * 86400000 },
    null, now);

  it("summary prefers progress state over stale profile fields", () => {
    expect(u1.level).toBe("A2");
    expect(u1.xp).toBe(900);
    expect(u1.streak).toBe(4);
    expect(u1.dictionaryCount).toBe(1);
    expect(u1.srsDue).toBe(1);
    expect(u1.srsTotal).toBe(2);
    expect(u1.districtsUnlocked).toBeGreaterThanOrEqual(2);
    expect(u1.titles.length).toBeGreaterThan(0);
    expect(u1.goal).toBe("travail");
    expect(u1.createdAt).toBe(1700000000000);
    expect(u2.level).toBe("B1");
    expect(u2.disabled).toBe(true);
    expect(u2.state).toBeNull();
  });

  it("timestamp parsing: ms, ISO, Firestore seconds/toMillis, junk", () => {
    expect(timestampMs(123)).toBe(123);
    expect(timestampMs({ seconds: 10 })).toBe(10000);
    expect(timestampMs({ toMillis: () => 456 })).toBe(456);
    expect(timestampMs("2026-12-21T00:00:00.000Z")).toBe(Date.parse("2026-12-21T00:00:00.000Z"));
    expect(timestampMs(null)).toBeNull();
    expect(timestampMs("junk")).toBeNull();
    expect(timestampMs(0)).toBeNull();
  });

  it("search/sort/stats/csv", () => {
    expect(filterSortUsers([u1, u2], "lina", "lastSeen").map((u) => u.uid)).toEqual(["uid2"]);
    expect(filterSortUsers([u2, u1], "", "xp").map((u) => u.uid)).toEqual(["uid1", "uid2"]);
    expect(filterSortUsers([u1, u2], "b1", "name").map((u) => u.uid)).toEqual(["uid2"]);
    const stats = adminStats([u1, u2], now);
    expect(stats).toEqual({ total: 2, activeToday: 1, avgXp: 450, disabled: 1 });
    const csv = usersToCsv([u1]);
    expect(csv.split("\n")[0]).toContain("uid,name,email,level,xp");
    expect(csv).toContain('"Adam, A."'); // comma escaped
    expect(csv).toContain("adam@example.com");
  });
});

describe("admin manage actions (payloads + epoch merge)", () => {
  const before = state({
    xp: 800,
    sessionsDone: 12,
    profile: { path: "emploi", level: "A1", goals: ["travail"], gloss: "full", setAt: 1 },
    myDictionary: {
      x: { id: "x", fr: "x", pos: "nom", darija: "", english: "", defFr: "", addedAt: 1 },
    },
  });

  it("set level keeps progress, bumps adminEpoch", () => {
    const after = adminSetLevelState(before, "B1", 9999);
    expect(after.profile?.level).toBe("B1");
    expect(after.xp).toBe(800);
    expect(after.adminEpoch).toBe(9999);
    expect(after.onboarded).toBe(true);
  });

  it("reset clears progress, keeps profile/language, bumps adminEpoch", () => {
    const after = adminResetState({ ...before, helpLang: "english" }, 8888);
    expect(after.xp).toBe(0);
    expect(after.sessionsDone).toBe(0);
    expect(Object.keys(after.myDictionary)).toHaveLength(0);
    expect(after.profile?.level).toBe("A1");
    expect(after.helpLang).toBe("english");
    expect(after.adminEpoch).toBe(8888);
    expect(after.onboarded).toBe(true);
  });

  it("higher adminEpoch wins wholesale in sync merge (reset not resurrected)", () => {
    const reset = adminResetState(before, 5000);
    const merged = mergeProgressStates(before, reset);
    expect(merged.xp).toBe(0);
    expect(merged.adminEpoch).toBe(5000);
    // and a stale cloud copy cannot undo a newer local epoch
    const merged2 = mergeProgressStates(reset, before);
    expect(merged2.xp).toBe(0);
    // equal epochs: normal never-lose merge still applies
    const normal = mergeProgressStates(before, state({ xp: 100 }));
    expect(normal.xp).toBe(800);
  });
});

describe("firestore rules + docs", () => {
  const rules = read("firestore.rules");
  it("admin allowlist hardcoded, owner-only otherwise, disabled cannot write", () => {
    expect(rules).toContain(DEFAULT_ADMIN_EMAILS[0]);
    expect(rules).toContain("function isAdmin()");
    expect(rules).toContain("request.auth.token.email_verified == true");
    expect(rules).toContain("request.auth.uid == userId");
    expect(rules).toContain("allow read: if isAdmin() || isOwner(userId)");
    expect(rules).toContain("resource.data.get('disabled', false) != true");
    expect(rules).toContain("!isDisabled(userId)");
    expect(rules).toContain("allow delete: if isAdmin()");
    expect(rules).toContain("allow read, write: if false");
  });

  it("env example + setup doc cover admin activation and honest limits", () => {
    expect(read(".env.example")).toContain("NEXT_PUBLIC_ADMIN_EMAILS");
    const setup = read("SETUP-FIREBASE.md");
    expect(setup).toContain("NEXT_PUBLIC_ADMIN_EMAILS");
    expect(setup).toContain("firestore.rules");
    expect(setup).toContain("Authentication → Users");
  });

  it("cloud sync blocks disabled users and exposes isAdmin", () => {
    const sync = read("lib/cloud-sync.ts");
    expect(sync).toContain("isAdminEmail");
    expect(sync).toContain('setStatus("disabled")');
    expect(sync).toContain("disabledRef");
  });
});
