import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { emptyProgress, mergeProgress } from "../lib/storage";
import { mergeProgressStates } from "../lib/sync-merge";
import {
  canDoMilestones, checkGap, checkRetell, collocationFamilies, diagnose,
  fluencyTopics, gapItems, interleavedReview, ladderRounds, microReadings,
  minimalPairs, noticingItems, pedagogyStats, pronunciationGuide,
  repairPhrases, withSkillResult,
} from "../lib/street-pedagogy";

const LATIN = /[A-Za-zÀ-ÿ]/;

function darijaStrings(value: unknown, out: string[] = []): string[] {
  if (Array.isArray(value)) value.forEach((v) => darijaStrings(v, out));
  else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) {
      if (/darija/i.test(k) && typeof v === "string") out.push(v);
      else darijaStrings(v, out);
    }
  }
  return out;
}

describe("street pedagogy content", () => {
  it("has real authored volume in every gap area", () => {
    const s = pedagogyStats();
    expect(s.families).toBeGreaterThanOrEqual(12);
    expect(s.familyItems).toBeGreaterThanOrEqual(60);
    expect(s.repair).toBeGreaterThanOrEqual(16);
    expect(s.fluencyTopics).toBeGreaterThanOrEqual(12);
    expect(s.microReadings).toBeGreaterThanOrEqual(14);
    expect(s.minimalPairs).toBeGreaterThanOrEqual(12);
    expect(s.canDo).toBeGreaterThanOrEqual(12);
    for (const f of collocationFamilies) expect(f.items.length).toBeGreaterThanOrEqual(5);
    for (const m of microReadings) {
      expect(m.optionsDarija).toHaveLength(3);
      expect(m.answerIndex).toBeGreaterThanOrEqual(0);
      expect(m.answerIndex).toBeLessThan(3);
    }
  });

  it("Darija fields are pure Arabic script, no Latin loanwords", () => {
    const all = [
      ...darijaStrings(collocationFamilies), ...darijaStrings(repairPhrases),
      ...darijaStrings(fluencyTopics), ...darijaStrings(microReadings),
      ...darijaStrings(minimalPairs), ...darijaStrings(canDoMilestones),
    ];
    expect(all.length).toBeGreaterThan(100);
    for (const s of all) expect(s, s).not.toMatch(LATIN);
  });
});

describe("pedagogy engines", () => {
  it("noticing compares safe vs street and finds contractions", () => {
    const items = noticingItems(8, 42);
    expect(items).toHaveLength(8);
    for (const it of items) {
      expect(it.phrase.safe).not.toBe(it.phrase.street);
    }
    expect(items.some((i) => i.contractions.length > 0)).toBe(true);
  });

  it("pronunciation guide gives rhythm, respelling, elisions", () => {
    const g = pronunciationGuide("J'y vais, t'inquiète pas !");
    expect(g.rhythm).toContain("/");
    expect(g.respelling.length).toBeGreaterThan(0);
    expect(g.elisions.length).toBeGreaterThan(0);
  });

  it("gap-fill blanks one word and checks it", () => {
    const items = gapItems(8, 7);
    expect(items).toHaveLength(8);
    for (const item of items) {
      expect(item.gapped).toContain("____");
      expect(checkGap(item.missing, item).correct).toBe(true);
      expect(checkGap("zzzz", item).correct).toBe(false);
    }
  });

  it("ladder shrinks time and interleaves old with new", () => {
    const state = {
      ...emptyProgress,
      streetSeen: ["x"],
      streetPhraseStage: {},
    };
    const rounds = ladderRounds(state, 3);
    expect(rounds.map((r) => r.seconds)).toEqual([20, 14, 9, 6]);
    expect(rounds[0].phrases.length).toBeGreaterThan(0);
    const mixed = interleavedReview(state, 8, 3);
    expect(mixed).toHaveLength(8);
    expect(new Set(mixed.map((p) => p.id)).size).toBe(8);
  });

  it("retell checks keywords and length", () => {
    const r = checkRetell(
      "Je pense que le travail est dur mais je suis motivé et je veux apprendre vite avec les collègues chaque jour sans peur et avec le sourire toujours",
      ["je pense que", "motivé", "collègues", "salaire"],
    );
    expect(r.hits).toContain("motivé");
    expect(r.missing).toContain("salaire");
    expect(r.longEnough).toBe(true);
    expect(checkRetell("oui", ["motivé"]).longEnough).toBe(false);
  });

  it("diagnosis finds weakest skill and prescribes a mode", () => {
    const fresh = diagnose(emptyProgress);
    expect(fresh.prescriptionMode).toBeTruthy();
    expect(fresh.prescriptionDarija).not.toMatch(LATIN);
    expect(fresh.canDo).toHaveLength(canDoMilestones.length);
    const strong = diagnose({
      ...emptyProgress,
      streetSkillProgress: {
        noticing: { best: 100, done: true, attempts: 1 },
        pronunciation: { best: 100, done: true, attempts: 1 },
        families: { best: 100, done: true, attempts: 1 },
        ladder: { best: 100, done: true, attempts: 1 },
        repair: { best: 100, done: true, attempts: 1 },
        fluency: { best: 0, done: false, attempts: 0 },
      },
    });
    expect(strong.weakest).toBe("fluency");
    expect(strong.prescriptionMode).toBe("fluency");
  });

  it("skill progress persists, merges junk-safely and cloud-merges", () => {
    const s = withSkillResult(emptyProgress, "ladder", 90, 10);
    expect(s.streetSkillProgress.ladder.best).toBe(90);
    expect(s.streetSkillProgress.ladder.done).toBe(true);
    const merged = mergeProgress({
      ...s, streetSkillProgress: { ladder: { best: 999, done: "yes", attempts: -2 } },
    } as never);
    expect(merged.streetSkillProgress.ladder.best).toBeLessThanOrEqual(100);
    const cloud = mergeProgressStates(s, emptyProgress);
    expect(cloud.streetSkillProgress.ladder.best).toBe(90);
  });

  it("story readers are continuous, no scene gating buttons", () => {
    const street = readFileSync("components/Street.tsx", "utf8");
    const plan = readFileSync("components/StreetPlan.tsx", "utf8");
    expect(street).not.toContain("كمل القصة");
    expect(plan).not.toContain("كمل المشهد");
    expect(street).not.toMatch(/scenes\.slice\(0, revealed\)/);
    expect(plan).not.toMatch(/lines\.slice\(0, revealed\)/);
  });
});
