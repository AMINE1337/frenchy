import { describe, expect, it } from "vitest";
import { loanCategoryMeta, loanVerbs, loanwords, type LoanCategory } from "../data/darija-loanwords";
import { loanDialogues } from "../data/darija-dialogues";
import { genLoanQuiz, loanPool, loanProgress, loanwordByDarija } from "../lib/darija";
import { emptyProgress, mergeProgress, unlockedAchievements } from "../lib/storage";
import { withLevel } from "../lib/level";
import { normalizeFr } from "../lib/evaluate";
import { generateFeed } from "../lib/feed";
import { searchAll } from "../lib/search";

describe("français f darija — loanwords", () => {
  it("≥250 words, ≥20 per category, unique Darija forms, complete fields", () => {
    expect(loanwords.length).toBeGreaterThanOrEqual(250);
    const cats = Object.keys(loanCategoryMeta) as LoanCategory[];
    expect(cats).toHaveLength(10);
    for (const c of cats) {
      expect(loanwords.filter((w) => w.category === c).length, c).toBeGreaterThanOrEqual(20);
    }
    const seen = new Set<string>();
    for (const w of loanwords) {
      const key = normalizeFr(w.darija);
      expect(seen.has(key), w.darija).toBe(false);
      seen.add(key);
      for (const f of [w.darija, w.arabic, w.french, w.english, w.noteDarija, w.noteEn, w.pronDarija, w.pronFr, w.exampleDarija, w.exampleFr]) {
        expect(f.trim().length, w.id).toBeGreaterThan(1);
      }
      expect(w.exampleDarija.toLowerCase(), w.id).toContain(w.darija.toLowerCase().replace(/^l/, ""));
    }
    expect(loanwords.filter((w) => w.shift !== "same").length).toBeGreaterThanOrEqual(20);
    // classic examples are all there
    for (const form of ["tomobil", "biro", "roubini", "formaj", "tilifon"]) {
      expect(loanwords.some((w) => normalizeFr(w.darija).includes(form)), form).toBe(true);
    }
  });

  it("≥60 Darija-ized verbs with conjugation pattern + French je form", () => {
    expect(loanVerbs.length).toBeGreaterThanOrEqual(60);
    const seen = new Set<string>();
    for (const v of loanVerbs) {
      expect(seen.has(normalizeFr(v.darija)), v.darija).toBe(false);
      seen.add(normalizeFr(v.darija));
      expect(v.present.length, v.id).toBeGreaterThan(3);
      expect(v.future, v.id).toContain("ghadi");
      expect(v.past.length, v.id).toBeGreaterThan(3);
      expect(v.french.length, v.id).toBeGreaterThan(2);
      expect(v.frenchJe.length, v.id).toBeGreaterThan(2);
      expect(v.exampleDarija.length, v.id).toBeGreaterThan(5);
      expect(v.exampleFr.length, v.id).toBeGreaterThan(5);
    }
    expect(loanVerbs.some((v) => v.darija.includes("parki"))).toBe(true);
  });

  it("≥12 dialogues, highlighted loanwords resolve in text", () => {
    expect(loanDialogues.length).toBeGreaterThanOrEqual(12);
    let highlights = 0;
    for (const d of loanDialogues) {
      expect(d.turns.length, d.id).toBeGreaterThanOrEqual(6);
      for (const t of d.turns) {
        expect(t.loanwords.length, d.id).toBeGreaterThanOrEqual(1);
        expect(t.french.length, d.id).toBeGreaterThan(3);
        for (const form of t.loanwords) {
          highlights += 1;
          expect(t.darija.toLowerCase(), `${d.id}: ${form}`).toContain(form.toLowerCase());
        }
      }
    }
    expect(highlights).toBeGreaterThan(200);
    // tap-a-word lookup works for common forms
    expect(loanwordByDarija("tomobil")?.french).toBeTruthy();
  });

  it("quiz valid + level-aware; progress/achievements from SRS", () => {
    let seed = 7;
    const rng = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
    for (const lvl of ["A1", "B2"] as const) {
      const qs = genLoanQuiz(withLevel(emptyProgress, lvl), 10, rng);
      expect(qs).toHaveLength(10);
      for (const q of qs) {
        expect(q.options).toHaveLength(4);
        expect(new Set(q.options).size).toBe(4);
        expect(q.options).toContain(q.answer);
        expect(q.whyDarija.length).toBeGreaterThan(5);
      }
    }
    expect(loanPool("B2").length).toBeGreaterThanOrEqual(loanPool("A1").length);
    const srs = Object.fromEntries(
      loanwords.slice(0, 12).map((w, i) => [`loan:${w.id}`, {
        id: `loan:${w.id}`, kind: "word", front: w.french, back: w.darija,
        box: i < 3 ? 4 : 1, dueAt: 0, lapses: 0, reviews: 1, enrolledAt: 0,
      }]),
    );
    const state = mergeProgress({ srs });
    expect(loanProgress(state).enrolled).toBe(12);
    expect(loanProgress(state).mastered).toBe(3);
    expect(unlockedAchievements(state).some((a) => a.id === "darija-10")).toBe(true);
  });

  it("scroll feed includes darija cards; search finds loanwords", () => {
    let seed = 99;
    const rng = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
    const feed = generateFeed(emptyProgress, "all", { count: 40, rng });
    expect(feed.some((c) => c.kind === "darija")).toBe(true);
    const hits = searchAll("tomobil", "darija");
    expect(hits.some((h) => h.target.kind === "extra" && h.target.name === "darija")).toBe(true);
  });
});
