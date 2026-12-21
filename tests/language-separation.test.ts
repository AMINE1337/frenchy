import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { emptyProgress, type SrsEntry } from "../lib/storage";
import { enroll, meaningFor, migratedSrs, reviewQuestion } from "../lib/guided";
import { darijaAr } from "../lib/darija-ar";
import { allWords } from "../data/content";
import { curriculumUnits } from "../data/curriculum";
import { GOALS, PATHS } from "../data/seasons-types";

const entryFor = (fr: string): SrsEntry => {
  const w = allWords.find((x) => x.fr === fr)!;
  return {
    id: `word:${w.id}`, kind: "word", front: w.fr, back: w.english,
    example: w.exampleFr, box: 0, dueAt: 0, lapses: 0, reviews: 0, enrolledAt: 0,
  };
};
const pool = [
  entryFor("enchanté de vous rencontrer"),
  entryFor("l'expérience professionnelle"),
  ...allWords.slice(0, 6).map((w) => ({
    id: `word:${w.id}`, kind: "word" as const, front: w.fr, back: w.english,
    backDarija: w.darija, example: w.exampleFr,
    box: 0, dueAt: 0, lapses: 0, reviews: 0, enrolledAt: 0,
  })),
];

describe("language separation: French taught stays French, Darija stays pure", () => {
  it("screenshot: enchanté prompt + example unchanged, options are Darija meanings", () => {
    const e = entryFor("enchanté de vous rencontrer"); // old save: no backDarija
    const q = reviewQuestion(e, pool, () => 0.3, "A2", "darija");
    expect(q.prompt).toBe("enchanté de vous rencontrer");
    expect(q.hint).toBe("Enchanté de vous rencontrer, madame.");
    expect(q.prompt).not.toContain("رنكونتر");
    expect(q.hint).not.toContain("رنكونتر");
    expect(q.hint).not.toContain("مادام");
    // answer/choices: Darija meanings, never English in Darija mode
    expect(q.answer).toBe(darijaAr("mtcharfin b ma3riftkom"));
    expect(q.choices.join(" ")).not.toMatch(/pleased|mirror|toothbrush|service/i);
    expect(q.choices).toContain(q.answer);
  });

  it("screenshot: l'expérience professionnelle unchanged, meaning in Darija", () => {
    const e = entryFor("l'expérience professionnelle");
    const q = reviewQuestion(e, pool, () => 0.3, "A2", "darija");
    expect(q.prompt).toBe("l'expérience professionnelle");
    expect(q.hint).toBe("J'ai deux ans d'expérience professionnelle.");
    expect(q.prompt).not.toContain("التجربة");
    expect(q.prompt).not.toContain("بروفسيونل");
    expect(meaningFor(e, "darija")).toBe(darijaAr("ttajriba lmehniya"));
    expect(meaningFor(e, "english")).toBe("work experience");
  });

  it("old saves are enriched with tagged Darija meanings on migration/enroll", () => {
    const old = entryFor("enchanté de vous rencontrer");
    const state = { ...emptyProgress, srs: { [old.id]: old } };
    expect(migratedSrs(state)[old.id].backDarija).toBe("mtcharfin b ma3riftkom");
    const enrolled = enroll(emptyProgress, [{
      id: old.id, kind: "word", front: old.front, back: old.back, example: old.example,
    }]);
    expect(enrolled.srs[old.id].backDarija).toBe("mtcharfin b ma3riftkom");
    expect(enrolled.srs[old.id].front).toBe("enchanté de vous rencontrer");
  });

  it("every review type keeps French raw and meanings in the help language", () => {
    for (let r = 0; r < 4; r++) {
      const q = reviewQuestion({ ...entryFor("enchanté de vous rencontrer"), reviews: r }, pool, () => 0.3, "A2", "darija");
      expect(q.prompt + (q.hint ?? "")).not.toContain("رنكونتر");
      expect(q.choices.join(" ")).not.toMatch(/pleased to meet/i);
    }
    const en = reviewQuestion(entryFor("enchanté de vous rencontrer"), pool, () => 0.3, "A2", "english");
    expect(en.answer).toBe("pleased to meet you (formal)");
  });

  it("screenshot: story title, profile labels and path/goal labels are pure Darija", () => {
    const seasons = readFileSync("components/Seasons.tsx", "utf8");
    expect(seasons).toContain("قصص ديال الحياة بصح");
    expect(seasons).not.toContain("Histoires dyal hyat b sah");
    expect(seasons).not.toContain('"Profession / tri9"');
    expect(darijaAr("Profession + niveau + objectifs")).not.toMatch(/Profession|niveau|objectifs/);
    for (const p of [...PATHS, ...GOALS]) {
      const out = darijaAr(p.darija).replace(/«[^»]*»/g, "");
      expect(out, p.darija).not.toMatch(/[A-Za-zÀ-ÿ]{2,}/);
    }
  });

  it("screenshot: curriculum path descriptions are pure Darija (taught titles excepted)", () => {
    for (const u of curriculumUnits) {
      for (const f of [u.title, u.situation, u.canDo, u.vocabTarget.theme, u.speakingTask]) {
        const out = darijaAr(f.darija).replace(/«[^»]*»/g, "");
        const bad = (out.match(/[A-Za-zÀ-ÿ]{2,}/g) ?? [])
          .filter((w) => !["RER", "CDI", "DELF", "A1", "A2", "B1", "B2", "XP", "Il", "faut", "que"].includes(w));
        expect(bad, `${u.id}: ${f.darija} => ${out}`).toEqual([]);
      }
    }
    expect(darijaAr("N9der nwasaf symptômes w nefhem ordonnance")).not.toContain("symptômes");
    expect(darijaAr("b futur simple")).toContain("المستقبل البسيط");
  });

  it("screenshot: review UI chrome is Darija in Darija mode", () => {
    const guided = readFileSync("components/Guided.tsx", "utf8");
    for (const label of ["المراجعة", "كمّل", "الهضرة", "التذكر", "عاود", "صعيبة", "مزيان", "ساهلة", "تخطى المراجعة"]) {
      expect(guided).toContain(label);
    }
    expect(guided).not.toContain('title="Review"');
    expect(guided).not.toContain("showAr(lang, question.prompt)");
    expect(guided).not.toContain("fr-en ·");
    expect(guided).not.toContain('"Skip review →", "Skip review');
  });

  it("grammar French column renders raw; only mixed explanation converts", () => {
    const grammar = readFileSync("components/Grammar.tsx", "utf8");
    expect(grammar).toContain("frColumn(fr, lang)");
    expect(grammar).not.toContain("darijaAr(fr)");
    expect(grammar).not.toContain("darijaAr(row[0])");
  });
});
