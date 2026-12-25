import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { branchesFor, checklistFor, scriptForTopic, youLines } from "../lib/shadowing";

const CATEGORIES = {
  "manutentionnaire-full": [
    "rendez-vous", "CV", "Présentez-vous", "parcours", "expérience", "sécurité",
    "transpalette", "disponibilités", "métro", "salaire", "point faible",
    "documents", "questions", "Au revoir",
  ],
  "cantinier-full": [
    "rendez-vous", "CV", "présentez-vous", "parcours", "hygiène", "HACCP",
    "allergies", "enfants", "nettoyage", "disponibilités", "salaire",
    "point faible", "documents", "question", "au revoir",
  ],
} as const;

describe("long detailed priority interviews", () => {
  for (const topic of ["manutentionnaire-full", "cantinier-full"] as const) {
    it(`${topic}: 32 questions, arrival to closing, every category`, () => {
      const script = scriptForTopic(topic)!;
      expect(script).toBeTruthy();
      expect(youLines(script).length).toBe(32);
      const all = script.lines.map((l) => l.fr).join(" ");
      for (const cat of CATEGORIES[topic]) {
        expect(all.toLowerCase(), `${topic} missing ${cat}`).toContain(cat.toLowerCase());
      }
      // short memorizable models + why + keywords on every answer
      for (const line of youLines(script)) {
        expect(line.fr.split(/\s+/).length, line.fr).toBeLessThanOrEqual(26);
        expect(line.keywords.length).toBeGreaterThanOrEqual(3);
        expect(line.noteDarija).not.toMatch(/[A-Za-z]/);
        expect(line.noteEn.length).toBeGreaterThan(5);
      }
      // generic documents answer, never invented status
      expect(all).toContain("je peux vous montrer mes documents");
      expect(all).not.toMatch(/\bvisa\b|titre de séjour|\bVLS\b/i);
    });

    it(`${topic}: 8 branching pièges + day-of checklist`, () => {
      const script = scriptForTopic(topic)!;
      expect(branchesFor(script).length).toBe(8);
      for (const b of branchesFor(script)) {
        expect(b.answerFr.length).toBeGreaterThan(10);
        expect(b.keywords.length).toBeGreaterThanOrEqual(3);
        expect(b.noteDarija).not.toMatch(/[A-Za-z]/);
      }
      const checklist = checklistFor(script)!;
      expect(checklist.itemsDarija.length).toBe(6);
      expect(checklist.itemsEn.length).toBe(6);
      for (const item of checklist.itemsDarija) expect(item).not.toMatch(/[A-Za-z]/);
    });
  }

  it("speaking-only attempt-first flow stays, checklist rendered", () => {
    const src = readFileSync("components/StreetShadowing.tsx", "utf8");
    expect(src).not.toContain("<textarea");
    expect(src).toContain("checklistFor");
    expect(src).toContain("لائحة نهار المقابلة");
    expect(src).toContain("VoiceRecorder");
  });
});
