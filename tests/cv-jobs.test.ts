import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CV_ROLES, cvScripts } from "../data/speaking-cv";
import { speakingScripts } from "../data/speaking-scripts";
import { cvChapters } from "../data/seasons-cv";
import { seasons, allChapters } from "../data/seasons";
import { cvVocab } from "../data/vocab-cv";
import { allWords } from "../data/content";
import { emptyProgress, withProfile } from "../lib/storage";
import { speakingDailySet } from "../lib/guided";
import { basicsProgress, hud, nodeState, sessionStars, unitPct } from "../lib/game";

const words = (s: string) => s.replace(/\{[a-z]+\}/g, "x").split(/\s+/).filter(Boolean).length;

describe("CV-based job content (fictionalised)", () => {
  it("5 roles + experience pitch, 12 short lines each", () => {
    expect(CV_ROLES.map((r) => r.id)).toEqual([
      "patisserie", "livreur", "plongeur", "hotel-nuit", "etudiant-polyvalent",
    ]);
    expect(cvScripts).toHaveLength(6);
    expect(speakingScripts).toHaveLength(21);
    for (const s of cvScripts) {
      expect(s.lines, s.id).toHaveLength(12);
      for (const line of s.lines) {
        // short memorizable A1-A2 answers
        expect(words(line.fr), `${s.id}/${line.id}: ${line.fr}`).toBeLessThanOrEqual(11);
        expect(line.oral).not.toBe(line.fr);
        expect(line.darija.length).toBeGreaterThan(2);
        expect(line.frFacile.length).toBeGreaterThan(2);
      }
    }
    expect(cvScripts.find((s) => s.id === "cv-experience-30s")).toBeTruthy();
  });

  it("smart honest equipment + motivated lines in every role script", () => {
    for (const role of CV_ROLES) {
      const s = cvScripts.find((x) => x.id === role.scriptId)!;
      const text = s.lines.map((l) => l.fr).join(" ");
      expect(text, role.id).toContain("Montrez-moi une fois, j'apprends vite");
      expect(text, role.id).toContain("Je suis motivé, sérieux et ponctuel");
      expect(text, role.id).toMatch(/je ne connais pas encore/i);
    }
    const plongeur = cvScripts.find((s) => s.id === "cv-plongeur")!;
    expect(plongeur.lines.map((l) => l.fr).join(" "))
      .toContain("Au Maroc, je lavais souvent à la main");
    expect(plongeur.lines.map((l) => l.fr).join(" "))
      .toContain("Je ne connais pas encore votre machine");
  });

  it("one connected chapter per role, inside its season (Scroll stream)", () => {
    expect(cvChapters).toHaveLength(5);
    expect(allChapters).toHaveLength(41);
    for (const ch of cvChapters) {
      const season = seasons.find((s) => s.id === ch.seasonId)!;
      expect(season.chapters.map((c) => c.id)).toContain(ch.id);
      expect(ch.keyPhrases.map((k) => k.fr).join(" ")).toContain("j'apprends vite");
    }
  });

  it("job vocabulary integrated, unique, français facile + Darija", () => {
    expect(cvVocab.length).toBeGreaterThanOrEqual(40);
    const frs = allWords.map((w) => w.fr.toLowerCase());
    expect(new Set(frs).size).toBe(frs.length);
    for (const v of cvVocab) {
      expect(allWords.some((w) => w.fr === v.fr), v.fr).toBe(true);
      expect(v.definitionFr.length).toBeGreaterThan(5);
      expect(v.darija.length).toBeGreaterThan(2);
    }
    const joined = cvVocab.map((v) => v.fr).join(" ");
    for (const term of ["plonge", "vaisselle", "couverts", "vitrine", "fraîcheur",
      "bon de livraison", "lingerie", "réassort", "horaires décalés", "comptoir",
      "mise en place", "dégraisser", "déchets", "encaisser"]) {
      expect(joined, term).toContain(term);
    }
  });

  it("guided speaking weights the chosen role path", () => {
    let state = structuredClone(emptyProgress);
    state = withProfile(state, {
      path: "restaurant", level: "A2", goals: ["travail"], gloss: "full", setAt: 1,
    });
    const set = speakingDailySet(state, "2026-12-21", 8);
    expect(set.some((i) => i.script.id === "cv-plongeur")).toBe(true);
  });

  it("privacy: no real names/employers/contacts in new content files", () => {
    const banned = [["dio", "uane"].join(""), ["om", "nia"].join(""), "@gmail", "@hotmail", "@yahoo"];
    for (const f of ["data/speaking-cv.ts", "data/seasons-cv.ts", "data/vocab-cv.ts"]) {
      const src = readFileSync(new URL(`../${f}`, import.meta.url), "utf8").toLowerCase();
      for (const b of banned) expect(src, `${f}:${b}`).not.toContain(b);
      // phone numbers only as the {telephone} slot / placeholder
      expect(src).not.toMatch(/0[67](?:[ .-]?\d{2}){4}/);
    }
    void readdirSync;
  });
});

describe("gamified polish logic", () => {
  it("HUD: xp, streak, daily goal ring pct", () => {
    const s = structuredClone(emptyProgress);
    s.xp = 320; s.streakCount = 5; s.dailyGoalXp = 60;
    s.xpDay = "2026-12-21"; s.xpToday = 30;
    expect(hud(s, "2026-12-21")).toEqual({
      xp: 320, streak: 5, xpToday: 30, dailyGoal: 60, goalPct: 0.5,
    });
    expect(hud(s, "2026-12-22").xpToday).toBe(0);
  });

  it("basics progress, node states, unit pct, stars", () => {
    const s = structuredClone(emptyProgress);
    s.top30DaysDone = { "1": "x", "2": "x" };
    s.speakingProgress = { a: { best: 90, done: true, modes: [] } };
    const b = basicsProgress(s);
    expect(b.verbs).toEqual({ done: 10, total: 30, pct: 10 / 30 });
    expect(b.ana.total).toBe(21);
    expect(b.stories.total).toBe(53);
    expect(nodeState(true, false)).toBe("done");
    expect(nodeState(false, true)).toBe("current");
    expect(nodeState(false, false)).toBe("future");
    expect(unitPct(undefined)).toBe(0);
    expect(unitPct({ done: false, best: 3 })).toBe(60);
    expect(unitPct({ done: true, best: 4 })).toBe(100);
    expect(sessionStars(9, 10)).toBe(3);
    expect(sessionStars(6, 10)).toBe(2);
    expect(sessionStars(1, 10)).toBe(1);
    expect(sessionStars(0, 0)).toBe(1);
  });
});
