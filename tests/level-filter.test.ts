import { describe, expect, it } from "vitest";
import { readFileSync } from "fs";
import {
  LEVEL_FOCUS, dialogueLevel, filterExactLevel, grammarLevel, levelCounts,
  levelSummary, oralLevel, chunkLevel, wordLevel,
} from "../lib/level";
import { allWords } from "../data/content";
import { grammarLessons } from "../data/grammar";
import { dialogues } from "../data/dialogues";
import { oralEntries, chunks } from "../data/oral";
import { recommendNext, seedPool } from "../lib/guided";
import { emptyProgress, mergeProgress } from "../lib/storage";
import { withLevel } from "../lib/level";

describe("exact-level default filtering (switching visibly changes content)", () => {
  it("A1 vs B1 word lists are disjoint and counts differ", () => {
    const a1 = filterExactLevel(allWords, wordLevel, "A1");
    const b1 = filterExactLevel(allWords, wordLevel, "B1");
    expect(a1.length).toBeGreaterThan(100);
    expect(b1.length).toBeGreaterThan(50);
    expect(a1.length).not.toBe(b1.length);
    const ids = new Set(a1.map((w) => w.id));
    expect(b1.some((w) => ids.has(w.id))).toBe(false);
  });
  it("every level has grammar + dialogues + oral (no empty fallback needed)", () => {
    for (const lvl of ["A1", "A2", "B1", "B2"] as const) {
      expect(filterExactLevel(grammarLessons, grammarLevel, lvl).length, `grammar ${lvl}`).toBeGreaterThan(0);
      expect(filterExactLevel(dialogues, dialogueLevel, lvl).length, `dialogues ${lvl}`).toBeGreaterThan(0);
      expect(filterExactLevel(oralEntries, oralLevel, lvl).length, `oral ${lvl}`).toBeGreaterThan(0);
      expect(filterExactLevel(chunks, chunkLevel, lvl).length, `chunks ${lvl}`).toBeGreaterThan(0);
    }
  });
  it("counts + summary + focus differ per level", () => {
    const c = levelCounts();
    expect(c.A1.words).not.toBe(c.B1.words);
    expect(levelSummary("B1")).toContain("B1:");
    expect(LEVEL_FOCUS.A1.grammar).not.toBe(LEVEL_FOCUS.B2.grammar);
  });
  it("home Continue + seed pool follow the level", () => {
    const base = mergeProgress(emptyProgress);
    const a1 = recommendNext(withLevel(base, "A1"));
    const b2 = recommendNext(withLevel(base, "B2"));
    expect(a1.title).not.toBe(b2.title);
    const seedA1 = seedPool(withLevel(base, "A1")).map((e) => e.front);
    const seedB1 = seedPool(withLevel(base, "B1")).map((e) => e.front);
    expect(seedA1).not.toEqual(seedB1);
  });
  it("lists do not silently fall back to all levels when band is small", () => {
    for (const f of ["components/Grammar.tsx", "components/Scene.tsx", "components/Sections.tsx"]) {
      const src = readFileSync(f, "utf8");
      expect(src, f).not.toMatch(/band\.length < \d+ \? ordered/);
      expect(src, f).not.toMatch(/bandWords\.length < \d+ \? orderedWords/);
    }
  });
});
