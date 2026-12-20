import { describe, expect, it } from "vitest";
import { emptyProgress, mergeProgress, type SrsEntry } from "../lib/storage";
import {
  DAY_MS, dueEntries, enroll, forecast, gradeEntry, migratedSrs,
  recommendNext, reviewQuestion,
} from "../lib/guided";
import { allWords } from "../data/content";

const entry = (over: Partial<SrsEntry> = {}): SrsEntry => ({
  id: "phrase:x", kind: "phrase", front: "J'ai reçu un appel", back: "I received a call",
  box: 0, dueAt: 0, lapses: 0, reviews: 0, enrolledAt: 0, source: "L'appel de la recruteuse",
  ...over,
});

describe("unified SRS", () => {
  it("ladder 1/3/7/14/30 with grade adjustment and lapses", () => {
    const now = 1_000_000;
    expect(gradeEntry(entry(), "good", now).dueAt).toBe(now + 1 * DAY_MS);
    expect(gradeEntry(entry({ box: 1 }), "good", now).dueAt).toBe(now + 3 * DAY_MS);
    expect(gradeEntry(entry({ box: 2 }), "good", now).dueAt).toBe(now + 7 * DAY_MS);
    expect(gradeEntry(entry({ box: 3 }), "good", now).dueAt).toBe(now + 14 * DAY_MS);
    expect(gradeEntry(entry({ box: 4 }), "good", now).dueAt).toBe(now + 30 * DAY_MS);
    const again = gradeEntry(entry({ box: 3 }), "again", now);
    expect(again.dueAt).toBe(now + 10 * 60_000);
    expect(again.box).toBe(0);
    expect(again.lapses).toBe(1);
    expect(gradeEntry(entry({ box: 2 }), "hard", now).dueAt).toBeLessThan(now + 7 * DAY_MS);
    expect(gradeEntry(entry({ box: 2 }), "easy", now).dueAt).toBeGreaterThan(now + 7 * DAY_MS);
  });

  it("auto-enroll dedupes", () => {
    const items = [{ id: "phrase:a", kind: "phrase" as const, front: "Bonjour", back: "Hello" }];
    const once = enroll(emptyProgress, items);
    const twice = enroll(once, items);
    expect(Object.keys(twice.srs)).toHaveLength(1);
  });

  it("migrates old word/verb progress without loss", () => {
    const w = allWords[0];
    const state = mergeProgress({
      words: { [w.id]: { box: 3, seen: 5, correct: 4, wrong: 1, lastSeen: 100, dueAt: 200 } },
      verbProgress: { etre: { box: 2, seen: 3, correct: 2, wrong: 1, lastSeen: 100, dueAt: 300 } },
    });
    const srs = migratedSrs(state, 1000);
    expect(srs[`word:${w.id}`]?.front).toBe(w.fr);
    expect(srs[`word:${w.id}`]?.dueAt).toBe(200);
    expect(Object.keys(srs).length).toBeGreaterThanOrEqual(1);
  });

  it("due ordering: lapses first, capped; forecast buckets", () => {
    const now = Date.now();
    const state = {
      ...emptyProgress,
      srs: {
        a: entry({ id: "a", dueAt: now - DAY_MS, lapses: 0 }),
        b: entry({ id: "b", dueAt: now - 1000, lapses: 3 }),
        c: entry({ id: "c", dueAt: now + 2 * DAY_MS }),
      },
    };
    expect(dueEntries(state, now).map((e) => e.id)).toEqual(["b", "a"]);
    const fc = forecast(state, now);
    expect(fc).toHaveLength(7);
    expect(fc[0]).toBe(2);
    expect(fc[2]).toBe(1);
  });

  it("review types rotate by history and choices contain answer", () => {
    const pool = [entry(), entry({ id: "p2", front: "Merci beaucoup", back: "Thank you" }),
      entry({ id: "p3", front: "À demain", back: "See you tomorrow" }),
      entry({ id: "p4", front: "Bonne journée", back: "Have a nice day" })];
    const types = new Set<string>();
    for (let r = 0; r < 4; r++) {
      const q = reviewQuestion(entry({ reviews: r }), pool, () => 0.3, "A2");
      types.add(q.type);
      expect(q.choices).toContain(q.answer);
      expect(q.prompt.length).toBeGreaterThan(3);
    }
    expect(types.size).toBe(4);
  });

  it("recommendation follows chosen path; junk saves merge safely", () => {
    const state = mergeProgress({
      profile: { path: "restaurant", level: "A1", goals: ["travail"], gloss: "full", setAt: 1 },
      srs: { bad: { front: 42 }, good: entry({ id: "good" }) },
      lastActivity: { view: 7 },
      guidedSession: "junk",
    });
    const rec = recommendNext(state);
    expect(rec.view).toBe("chapter");
    expect(rec.reasonEn).toContain("chose this path");
    expect(Object.keys(state.srs)).toEqual(["good"]);
    expect(state.lastActivity).toBeNull();
    expect(state.guidedSession).toBeNull();
  });
});
