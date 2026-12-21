import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { firebaseConfigFromEnv } from "../lib/firebase";
import { mergeProgressStates } from "../lib/sync-merge";
import { emptyProgress, mergeProgress, type ProgressState } from "../lib/storage";

const fullEnv = {
  NEXT_PUBLIC_FIREBASE_API_KEY: "key",
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "frenchy.firebaseapp.com",
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: "frenchy",
  NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: "frenchy.appspot.com",
  NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: "123",
  NEXT_PUBLIC_FIREBASE_APP_ID: "1:123:web:abc",
};

describe("firebase config guard", () => {
  it("returns null when unconfigured (app stays fully local)", () => {
    expect(firebaseConfigFromEnv({})).toBeNull();
    expect(firebaseConfigFromEnv({ NEXT_PUBLIC_FIREBASE_API_KEY: "key" })).toBeNull();
    expect(firebaseConfigFromEnv({ ...fullEnv, NEXT_PUBLIC_FIREBASE_APP_ID: "  " })).toBeNull();
  });

  it("parses a complete config, optional fields may be absent", () => {
    const cfg = firebaseConfigFromEnv(fullEnv);
    expect(cfg?.projectId).toBe("frenchy");
    expect(cfg?.appId).toBe("1:123:web:abc");
    const minimal = firebaseConfigFromEnv({
      NEXT_PUBLIC_FIREBASE_API_KEY: "k",
      NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "d",
      NEXT_PUBLIC_FIREBASE_PROJECT_ID: "p",
      NEXT_PUBLIC_FIREBASE_APP_ID: "a",
    });
    expect(minimal).not.toBeNull();
    expect(minimal?.storageBucket).toBeUndefined();
  });

  it(".env.example lists every var and firestore.rules lock users to their own docs", () => {
    const env = readFileSync(new URL("../.env.example", import.meta.url), "utf8");
    for (const name of Object.keys(fullEnv)) expect(env).toContain(name);
    const rules = readFileSync(new URL("../firestore.rules", import.meta.url), "utf8");
    expect(rules).toContain("request.auth.uid == userId");
    expect(rules).toContain("match /users/{userId}");
    expect(rules).toContain("allow read, write: if false");
    const setup = readFileSync(new URL("../SETUP-FIREBASE.md", import.meta.url), "utf8");
    expect(setup).toContain("console.firebase.google.com");
    expect(setup).toContain("frenchy.vercel.app");
  });
});

function state(patch: Partial<ProgressState>): ProgressState {
  return mergeProgress({ ...emptyProgress, ...patch });
}

describe("never-lose progress merge (local + cloud)", () => {
  const local = state({
    xp: 500,
    streakCount: 3,
    streakLastDay: "2026-12-20",
    favorites: ["w1"],
    words: { a: { box: 2, seen: 4, correct: 3, wrong: 1, lastSeen: 100, dueAt: 1000 } },
    srs: {
      "phrase:x": {
        id: "phrase:x", kind: "phrase", front: "bonjour", back: "hello",
        box: 2, dueAt: 5000, lapses: 1, reviews: 3, enrolledAt: 10, lastReviewedAt: 100, lastGrade: "hard",
      },
    },
    myDictionary: {
      nettoyage: { id: "nettoyage", fr: "nettoyage", pos: "nom", darija: "تنظيف", english: "cleaning", defFr: "action de nettoyer", addedAt: 50 },
    },
    dialogues: { d1: { best: 80, done: true } },
    entretienProgress: { e1: { best: 60, done: false, attempts: 2 } },
    soul: { missionDone: { "2026-12-20": "m1" }, coffeeDays: ["2026-12-20"], seenDistricts: ["quartier"], choices: {}, lastSeenDay: "2026-12-20" },
    xpHistory: { "2026-12-20": 40 },
    helpLang: "darija",
  });
  const cloud = state({
    xp: 350,
    streakCount: 5,
    streakLastDay: "2026-12-21",
    favorites: ["w2"],
    words: {
      a: { box: 4, seen: 2, correct: 2, wrong: 0, lastSeen: 200, dueAt: 9000 },
      b: { box: 1, seen: 1, correct: 0, wrong: 1, lastSeen: 200, dueAt: 300 },
    },
    srs: {
      "phrase:x": {
        id: "phrase:x", kind: "phrase", front: "bonjour", back: "hello",
        box: 4, dueAt: 2000, lapses: 0, reviews: 5, enrolledAt: 10, lastReviewedAt: 300, lastGrade: "good",
      },
      "phrase:y": {
        id: "phrase:y", kind: "phrase", front: "merci", back: "thanks",
        box: 1, dueAt: 7000, lapses: 0, reviews: 0, enrolledAt: 20,
      },
    },
    myDictionary: {
      rappel: { id: "rappel", fr: "rappel", pos: "nom", darija: "تذكير", english: "reminder", defFr: "action de rappeler", addedAt: 60 },
      nettoyage: { id: "nettoyage", fr: "nettoyage", pos: "mot", darija: "", english: "", defFr: "", addedAt: 10, candidate: true },
    },
    dialogues: { d1: { best: 50, done: false }, d2: { best: 100, done: true } },
    entretienProgress: { e1: { best: 90, done: true, attempts: 1 } },
    soul: { missionDone: { "2026-12-21": "m2" }, coffeeDays: ["2026-12-21"], seenDistricts: ["souk"], choices: { c1: { character: "Karim", line: "…", at: 5 } }, lastSeenDay: "2026-12-21" },
    xpHistory: { "2026-12-20": 25, "2026-12-21": 70 },
    helpLang: "english",
  });

  const merged = mergeProgressStates(local, cloud);

  it("XP max, streak from most recent day, xpHistory per-day max", () => {
    expect(merged.xp).toBe(500);
    expect(merged.streakLastDay).toBe("2026-12-21");
    expect(merged.streakCount).toBe(5);
    expect(merged.xpHistory).toEqual({ "2026-12-20": 40, "2026-12-21": 70 });
  });

  it("SRS/words keep better box + later due, nothing dropped", () => {
    expect(merged.words.a.box).toBe(4);
    expect(merged.words.a.dueAt).toBe(9000);
    expect(merged.words.a.seen).toBe(4);
    expect(merged.words.b).toBeDefined();
    expect(merged.srs["phrase:x"].box).toBe(4);
    expect(merged.srs["phrase:x"].dueAt).toBe(5000); // later due wins
    expect(merged.srs["phrase:x"].reviews).toBe(5);
    expect(merged.srs["phrase:y"]).toBeDefined();
  });

  it("dictionary/favorites/completions/soul union; real gloss beats candidate", () => {
    expect(Object.keys(merged.myDictionary).sort()).toEqual(["nettoyage", "rappel"]);
    expect(merged.myDictionary.nettoyage.candidate).toBeUndefined();
    expect(merged.favorites.sort()).toEqual(["w1", "w2"]);
    expect(merged.dialogues.d1).toEqual({ best: 80, done: true });
    expect(merged.dialogues.d2.done).toBe(true);
    expect(merged.entretienProgress.e1).toMatchObject({ best: 90, done: true, attempts: 2 });
    expect(merged.soul.missionDone).toEqual({ "2026-12-20": "m1", "2026-12-21": "m2" });
    expect(merged.soul.coffeeDays).toEqual(["2026-12-20", "2026-12-21"]);
    expect(merged.soul.seenDistricts.sort()).toEqual(["quartier", "souk"]);
    expect(merged.soul.choices.c1.character).toBe("Karim");
  });

  it("device preference (help language) stays local; merge is idempotent-ish", () => {
    expect(merged.helpLang).toBe("darija");
    const again = mergeProgressStates(merged, cloud);
    expect(again.xp).toBe(merged.xp);
    expect(Object.keys(again.myDictionary)).toHaveLength(2);
    expect(mergeProgressStates(local, null).xp).toBe(500);
    expect(mergeProgressStates(local, "junk").xp).toBe(500);
  });
});
