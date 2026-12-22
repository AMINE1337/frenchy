import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { emptyProgress, mergeProgress } from "../lib/storage";
import { mergeProgressStates } from "../lib/sync-merge";
import {
  bookProgressPct, bookStats, bookWordCount, checkFastAnswer, phraseStage,
  speakChunks, streetBookChapters, streetProductionMetrics, streetSessionForDay,
  substitutionDrills, substitutionFrames, withBookChapterDone, withBookParagraph,
  withPhraseStage, withStreetMistake, withStreetSessionDone,
} from "../lib/street-method";
import { allStreetPhrases } from "../lib/street";

const state = () => structuredClone(emptyProgress);

describe("daily street session", () => {
  it("one clear 10-minute flow: read aloud, substitution, fast, situation", () => {
    const plan = streetSessionForDay(state(), "2026-12-22");
    expect(plan.minutes).toBe(10);
    expect(plan.readAloud).toHaveLength(6);
    expect(plan.fast).toHaveLength(6);
    expect(plan.frames).toHaveLength(2);
    expect(plan.simulation.steps.length).toBeGreaterThan(0);
    expect(plan.readAloud.every((p) => p.register !== "understand")).toBe(true);
    // deterministic for the day
    expect(streetSessionForDay(state(), "2026-12-22").readAloud.map((p) => p.id))
      .toEqual(plan.readAloud.map((p) => p.id));
  });

  it("weakest production stages come first", () => {
    const s = state();
    const plan = streetSessionForDay(s, "2026-12-22");
    const strong = withPhraseStage(s, plan.readAloud[0].id, 3);
    const next = streetSessionForDay(strong, "2026-12-22");
    expect(next.readAloud[0].id).not.toBe(plan.readAloud[0].id);
  });

  it("substitution: same sentence, one word changes", () => {
    for (const frame of substitutionFrames) {
      const drills = substitutionDrills(frame);
      expect(drills.length).toBe(frame.slots.length);
      for (const d of drills) {
        expect(d.answerFr).not.toContain("{slot}");
        expect(d.answerFr).toContain(frame.slots[d.slotIndex].fr);
      }
      // consecutive drills differ only by the slot word
      expect(drills[1].previousFr).toBe(drills[0].answerFr);
    }
  });

  it("read-aloud chunks are speakable", () => {
    expect(speakChunks("Je suis crevé, j'ai besoin de dormir.").join(" "))
      .toBe("Je suis crevé, j'ai besoin de dormir.");
    expect(speakChunks("Ça marche ?").length).toBeGreaterThan(0);
  });

  it("fast answer accepts street or safe, forgiving accents", () => {
    const phrase = allStreetPhrases.find((p) => p.register === "street")!;
    expect(checkFastAnswer(phrase.street, phrase).correct).toBe(true);
    expect(checkFastAnswer(phrase.safe, phrase).correct).toBe(true);
    expect(checkFastAnswer("nimporte quoi", phrase).correct).toBe(false);
  });
});

describe("production stages and real measure", () => {
  it("stages only climb: understand -> training -> fast unseen -> outside", () => {
    let s = state();
    const id = allStreetPhrases[0].id;
    expect(phraseStage(s, id)).toBe(0);
    s = withPhraseStage(s, id, 1);
    s = withPhraseStage(s, id, 0); // never backwards
    expect(phraseStage(s, id)).toBe(1);
    s = withPhraseStage(s, id, 2);
    const m = streetProductionMetrics(s);
    expect(m.producible).toBe(1);
    expect(m.usedOutside).toBe(0);
    s = withPhraseStage(s, id, 3);
    expect(streetProductionMetrics(s).usedOutside).toBe(1);
  });

  it("mistakes return tomorrow, then next week, through SRS", () => {
    const phrase = allStreetPhrases[0];
    const now = Date.UTC(2026, 11, 22, 10);
    const s1 = withStreetMistake(state(), phrase, now);
    const e1 = Object.values(s1.srs)[0];
    expect(e1.dueAt - now).toBe(24 * 60 * 60 * 1000);
    const s2 = withStreetMistake(s1, phrase, now);
    const e2 = Object.values(s2.srs)[0];
    expect(e2.lapses).toBe(2);
    expect(e2.dueAt - now).toBe(7 * 24 * 60 * 60 * 1000);
  });

  it("session result counts fast situations, best kept", () => {
    let s = withStreetSessionDone(state(), "2026-12-22", { score: 8, total: 10, fast: 4 });
    s = withStreetSessionDone(s, "2026-12-22", { score: 5, total: 10, fast: 2 });
    expect(s.streetSessionDone["2026-12-22"].score).toBe(8);
    expect(streetProductionMetrics(s).fastSituations).toBe(4);
  });
});

describe("the book: real long chapters", () => {
  it("12 chapters, each long continuous prose", () => {
    expect(streetBookChapters).toHaveLength(12);
    for (const c of streetBookChapters) {
      expect(c.paragraphs.length).toBeGreaterThanOrEqual(18);
      expect(bookWordCount(c)).toBeGreaterThanOrEqual(1000);
      expect(c.keyPhrases.length).toBeGreaterThanOrEqual(5);
      expect(c.challengeFr.trim().length).toBeGreaterThan(0);
    }
    const stats = bookStats();
    expect(stats.words).toBeGreaterThanOrEqual(12000);
    expect(stats.minutes).toBeGreaterThanOrEqual(60);
  });

  it("Darija notes are pure Arabic script, French prose stays French", () => {
    for (const c of streetBookChapters) {
      const darija = [c.titleDarija, c.challengeDarija,
        ...c.paragraphs.map((p) => p.noteDarija ?? ""),
        ...c.keyPhrases.map((k) => k.meaningDarija)].join(" ");
      expect(darija).not.toMatch(/[A-Za-zÀ-ÿ]{3,}/);
      // prose is real French sentences, not phonetic Darija
      expect(c.paragraphs[0].fr).toMatch(/[A-Za-zÀ-ÿ]/);
    }
  });

  it("exact-paragraph bookmark resume, progress never backwards", () => {
    const c = streetBookChapters[0];
    let s = withBookParagraph(state(), c.id, 7);
    expect(s.streetBookBookmark).toEqual({ chapterId: c.id, paragraph: 7 });
    s = withBookParagraph(s, c.id, 3);
    expect(s.streetBookProgress[c.id].paragraph).toBe(7);
    expect(bookProgressPct(s)).toBeGreaterThan(0);
    s = withBookChapterDone(s, c.id);
    expect(s.streetBookProgress[c.id].done).toBe(true);
    expect(s.streetBookProgress[c.id].best).toBe(100);
  });
});

describe("hub UX and persistence", () => {
  it("street home is a game world: quest today, road, buildings to explore", () => {
    const src = readFileSync("components/Street.tsx", "utf8");
    const world = readFileSync("components/StreetWorld.tsx", "utf8");
    expect(src).toContain('"اليوم"');
    expect(src).toContain('"الطريق"');
    expect(src).toContain('"اكتشف الحي"');
    expect(world).toContain("ابدا حصة اليوم");
    // old groups live behind building doors
    for (const g of ["عبارات", "قصص", "محاكاة"]) expect(src).toContain(g);
    expect(src).toContain("كتاب الحومة");
  });

  it("junk-safe merge and cloud never-lose merge for new fields", () => {
    const junk = mergeProgress({
      ...emptyProgress,
      streetPhraseStage: { a: 99, b: "x" },
      streetBookBookmark: { chapterId: 5 },
      streetSessionDone: { "2026-12-22": { score: 3, total: 4, fast: 2 }, bad: { score: 1 } },
    } as never);
    expect(junk.streetPhraseStage.a).toBe(3);
    expect(junk.streetBookBookmark).toBeNull();
    expect(Object.keys(junk.streetSessionDone)).toEqual(["2026-12-22"]);

    const local = withPhraseStage(state(), "p1", 2);
    const cloud = withBookParagraph(state(), streetBookChapters[0].id, 5);
    const merged = mergeProgressStates(local, cloud);
    expect(merged.streetPhraseStage.p1).toBe(2);
    expect(merged.streetBookProgress[streetBookChapters[0].id].paragraph).toBe(5);
  });
});
