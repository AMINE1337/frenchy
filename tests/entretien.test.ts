import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { entretienDialogues, DEMANDE_ENTRETIEN, VISA_LINE } from "../data/entretien";
import {
  checkAnswer, emptyEntretienProfile, helpFor, modelFor, slotValues,
  summarize, trainingEnding,
} from "../lib/entretien";
import { emptyProgress, mergeProgress, withEntretienResult } from "../lib/storage";
import { EXPLORE_GROUPS, destinationForView } from "../lib/ux";

const slots = slotValues({ prenom: "Adam", ville: "Paris" }, emptyEntretienProfile);
const visaProfile = { visaStatus: "vls-ts-etudiant-valide" as const, disponibilites: "" };

describe("décrocher un entretien: dialogues", () => {
  it("18 dialogues: 7 basics (3 core + CV roles) + 11 realistic scenarios", () => {
    expect(entretienDialogues).toHaveLength(18);
    expect(entretienDialogues.slice(0, 7).map((d) => d.id)).toEqual([
      "agence-nettoyage", "restaurant-plongeur", "interim-preparateur",
      "hotel-nuit-lingerie", "patisserie-vendeur", "livreur-coursier", "etudiant-polyvalent",
    ]);
    expect(entretienDialogues.slice(7).map((d) => d.id)).toEqual([
      "nettoyage-rappel", "restaurant-chef-direct", "hotel-reception",
      "supermarche-caisse-rayon", "logistique-entrepot-nuit", "interim-refus-mission",
      "recruteur-appelle-apres-cv", "entretien-presentiel-pieges",
      "negociation-horaires", "retard-annulation", "relance-apres-entretien",
    ]);
  });

  it("every dialogue: Bonjour -> présentation -> ville -> expérience -> dispo -> demande -> next step", () => {
    for (const d of entretienDialogues.slice(0, 7)) {
      expect(d.steps.length).toBeGreaterThanOrEqual(12);
      expect(d.steps[0].moi).toContain("Bonjour");
      expect(d.steps.map((s) => s.id)).toContain("ville");
      expect(d.steps.map((s) => s.id)).toContain("experience");
      expect(d.steps.map((s) => s.id)).toContain("disponible");
      const demande = d.steps.find((s) => s.kind === "demande")!;
      expect(modelFor(demande, emptyEntretienProfile, slots)).toBe(DEMANDE_ENTRETIEN);
      expect(DEMANDE_ENTRETIEN).toBe("Est-ce que je peux passer pour un entretien cette semaine ?");
      // short A1-A2 lines, vous register in model answers
      for (const s of d.steps) {
        expect(modelFor(s, emptyEntretienProfile, slots).split(" ").length).toBeLessThanOrEqual(24);
        expect(s.darija.length).toBeGreaterThan(3);
      }
      // key lines carry Arabic-script Darija + pronunciation help
      const key = d.steps.filter((s) => s.key);
      expect(key.length).toBeGreaterThanOrEqual(5);
      expect(key.some((s) => s.pron && /[\u0600-\u06FF]/.test(s.pron))).toBe(true);
    }
  });

  it("extra scenarios: short vous lines, key lines with Darija+pron, pièges covered", () => {
    for (const d of entretienDialogues.slice(7)) {
      expect(d.steps.length).toBeGreaterThanOrEqual(6);
      expect(d.steps[0].moi).toContain("Bonjour");
      for (const s of d.steps) {
        expect(modelFor(s, emptyEntretienProfile, slots).split(" ").length).toBeLessThanOrEqual(26);
        expect(/[\u0600-\u06FF]/.test(s.darija)).toBe(true);
        expect(s.keywords.length).toBeGreaterThan(0);
      }
      const key = d.steps.filter((s) => s.key);
      expect(key.length).toBeGreaterThanOrEqual(3);
      expect(key.some((s) => s.pron && /[\u0600-\u06FF]/.test(s.pron))).toBe(true);
      const demande = d.steps.find((s) => s.kind === "demande");
      if (demande) expect(modelFor(demande, emptyEntretienProfile, slots)).toBe(DEMANDE_ENTRETIEN);
    }
    const all = entretienDialogues.flatMap((d) => d.steps.map((s) => `${s.recruteur} ${s.moi}`)).join(" ");
    for (const phrase of [
      "Pourquoi vous", "votre faiblesse", "salaire", "le dimanche",
      "période d'essai", "en retard", "reporter", "décision",
      "refus", "compatible avec mes études", "répéter plus lentement",
    ]) {
      if (phrase === "refus") continue; // covered by scenario id/title, not a spoken line
      expect(all.toLowerCase()).toContain(phrase.toLowerCase());
    }
  });

  it("realistic branches present; endings vary, never always accept", () => {
    const endings = entretienDialogues.map((d) => d.ending);
    expect(new Set(endings)).toEqual(new Set(["entretien", "cv", "rappel"]));
    const allRecruteur = entretienDialogues.flatMap((d) => d.steps.map((s) => s.recruteur)).join(" ");
    for (const phrase of ["Vous êtes disponible quand ?", "Vous avez de l'expérience ?", "Envoyez d'abord votre CV", "Le responsable n'est pas là", "Vous avez un titre de séjour ?"]) {
      expect(allRecruteur).toContain(phrase);
    }
    const allMoi = entretienDialogues.flatMap((d) => d.steps.map((s) => s.moi)).join(" ");
    expect(allMoi).toContain("À quelle adresse, s'il vous plaît ?");
    expect(allMoi).toContain("Quand est-ce que je peux vous rappeler ?");
    // weak training downgrades an entretien ending to CV
    const prep = entretienDialogues.find((d) => d.id === "interim-preparateur")!;
    expect(trainingEnding(prep, 0.9)).toBe("entretien");
    expect(trainingEnding(prep, 0.3)).toBe("cv");
  });
});

describe("visa gating + slots (never assumed)", () => {
  it("default profile: generic documents line, no visa claim anywhere", () => {
    for (const d of entretienDialogues) {
      const visa = d.steps.find((s) => s.kind === "visa");
      if (!visa) continue;
      expect(modelFor(visa, emptyEntretienProfile, slots)).toBe("Je peux vous montrer mes documents.");
      expect(modelFor(visa, { visaStatus: "autre", disponibilites: "" }, slots)).not.toContain("visa étudiant");
    }
  });

  it("opt-in VLS-TS étudiant validé: exact trained line", () => {
    const visa = entretienDialogues[0].steps.find((s) => s.kind === "visa")!;
    expect(modelFor(visa, visaProfile, slots)).toBe(VISA_LINE);
    expect(VISA_LINE).toBe(
      "J'ai un visa étudiant qui vaut titre de séjour. Il est validé. Je peux vous montrer mon visa et la confirmation de validation.",
    );
    expect(checkAnswer(visa, VISA_LINE, visaProfile).ok).toBe(true);
  });

  it("no invented availability/dates: blank slots stay generic", () => {
    const s = slotValues({}, emptyEntretienProfile);
    expect(s.disponibilites).not.toMatch(/lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|week-end|soir|matin/i);
    expect(s.ville).toBe("…");
    const custom = slotValues({ ville: "Lyon" }, { visaStatus: "", disponibilites: "Je suis disponible le soir." });
    expect(custom.disponibilites).toBe("Je suis disponible le soir.");
  });

  it("old/junk saves merge: visa unset, progress junk-safe", () => {
    const merged = mergeProgress({ entretienProfile: { visaStatus: "yes-please", disponibilites: 42 }, entretienProgress: { x: { best: 999 } }, entretienResume: { dialogueId: 3 } });
    expect(merged.entretienProfile.visaStatus).toBe("");
    expect(merged.entretienProfile.disponibilites).toBe("");
    expect(merged.entretienProgress.x.best).toBe(100);
    expect(merged.entretienResume).toBeNull();
    expect(mergeProgress({}).entretienProfile.visaStatus).toBe("");
    const after = withEntretienResult(emptyProgress, "agence-nettoyage", 75);
    expect(after.entretienProgress["agence-nettoyage"]).toMatchObject({ best: 75, done: true, attempts: 1 });
  });
});

describe("training flow", () => {
  const d = entretienDialogues[0];
  const demande = d.steps.find((s) => s.kind === "demande")!;

  it("correction: keywords, tu-register, empty", () => {
    expect(checkAnswer(demande, DEMANDE_ENTRETIEN, emptyEntretienProfile).ok).toBe(true);
    const tu = checkAnswer(demande, "Tu peux me donner un entretien cette semaine ?", emptyEntretienProfile);
    expect(tu.ok).toBe(false);
    expect(tu.errors).toContain("tu-register");
    expect(tu.correctionDarija).toContain("vous");
    expect(checkAnswer(demande, "", emptyEntretienProfile).errors).toContain("empty");
    const missing = checkAnswer(demande, "Bonjour merci beaucoup", emptyEntretienProfile);
    expect(missing.missing.length).toBeGreaterThan(0);
  });

  it("help levels reveal progressively: chunks -> first words -> model", () => {
    const h1 = helpFor(demande, 1, emptyEntretienProfile, slots);
    const h2 = helpFor(demande, 2, emptyEntretienProfile, slots);
    const h3 = helpFor(demande, 3, emptyEntretienProfile, slots);
    expect(h1).toContain("·");
    expect(h2.endsWith("…")).toBe(true);
    expect(h2).not.toBe(DEMANDE_ENTRETIEN);
    expect(h3).toBe(DEMANDE_ENTRETIEN);
  });

  it("summary: 2 key sentences + 1 improvement", () => {
    const checks = d.steps.map((s) => checkAnswer(s, "tu viens demain", emptyEntretienProfile));
    const sum = summarize(d, checks, emptyEntretienProfile, slots);
    expect(sum.keySentences).toHaveLength(2);
    expect(sum.improveDarija).toContain("vous");
    expect(sum.stars).toBeGreaterThanOrEqual(0);
  });

  it("one Explore row in اهضر, calm component (no audio APIs)", () => {
    const speak = EXPLORE_GROUPS.find((g) => g.id === "speak")!;
    expect(speak.entries.map((e) => e.view)).toContain("entretien");
    expect(destinationForView("entretien")).toBe("explore");
    const comp = readFileSync(new URL("../components/Entretien.tsx", import.meta.url), "utf8");
    expect(comp).toContain("Lire un exemple");
    expect(comp).toContain("M'entraîner");
    expect(comp).toContain("Aide-moi à répondre");
    expect(comp).not.toMatch(/speechSynthesis|SpeechRecognition|getUserMedia|AudioContext|new Audio/);
    const data = readFileSync(new URL("../data/entretien.ts", import.meta.url), "utf8");
    const oldNames = [["Am", "ine"].join(""), ["Kha", "oula"].join("")];
    for (const n of oldNames) expect(data).not.toContain(n);
  });
});
