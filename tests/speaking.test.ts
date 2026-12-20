import { describe, expect, it } from "vitest";
import { emergencyPhrases, speakingScripts } from "../data/speaking-scripts";
import {
  checkRecall,
  clozeLine,
  fillSlots,
  normalizeFr,
  scriptById,
  shuffleDeterministic,
} from "../lib/speaking";

const REQUIRED_IDS = [
  "appel-recruteur",
  "appel-agence-interim",
  "entretien-general",
  "entretien-plongeur",
  "entretien-housekeeping",
  "entretien-retail",
  "entretien-logistique",
  "entretien-etudiant-dev",
  "travail-aide",
  "travail-probleme",
  "travail-client-difficile",
  "vie-proprio",
  "vie-banque",
  "vie-transport-pharmacie",
  "vie-association-amis",
];

const allLines = speakingScripts.flatMap((s) => s.lines.map((line) => ({ script: s, line })));

describe("ANA LI KANDWI speaking scripts data", () => {
  it("has at least 14 scripts including all required ids, unique", () => {
    expect(speakingScripts.length).toBeGreaterThanOrEqual(14);
    const ids = speakingScripts.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of REQUIRED_IDS) expect(ids).toContain(id);
  });

  it("each script has 8-14 lines, metadata, and an npc prompt on most lines", () => {
    for (const s of speakingScripts) {
      expect(s.lines.length, s.id).toBeGreaterThanOrEqual(8);
      expect(s.lines.length, s.id).toBeLessThanOrEqual(14);
      for (const field of [s.titleFr, s.titleDarija, s.titleEn, s.emoji, s.introDarija, s.introEn]) {
        expect(field.trim().length, s.id).toBeGreaterThan(0);
      }
      const withNpc = s.lines.filter((l) => l.npc?.trim()).length;
      expect(withNpc / s.lines.length, `${s.id} npc coverage`).toBeGreaterThanOrEqual(0.5);
    }
  });

  it("line ids are globally unique", () => {
    const ids = allLines.map(({ line }) => line.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("every line is complete: fr/oral/darija/en/frFacile, oral differs from fr", () => {
    for (const { script, line } of allLines) {
      for (const field of [line.fr, line.oral, line.darija, line.en, line.frFacile]) {
        expect(field.trim().length, `${script.id}/${line.id}`).toBeGreaterThan(2);
      }
      expect(line.oral, `${script.id}/${line.id} oral`).not.toBe(line.fr);
      if (line.npc) {
        expect(line.npcDarija?.trim().length, line.id).toBeGreaterThan(2);
        expect(line.npcEn?.trim().length, line.id).toBeGreaterThan(2);
        // npc prompts carry no personalisation slots (only my lines do)
        expect(line.npc, line.id).not.toMatch(/\{(prenom|metier|ville|experience|telephone)\}/);
      }
    }
  });

  it("chunks are 2-5 speakable pieces that join back into fr", () => {
    for (const { script, line } of allLines) {
      expect(line.chunks.length, `${script.id}/${line.id}`).toBeGreaterThanOrEqual(2);
      expect(line.chunks.length, `${script.id}/${line.id}`).toBeLessThanOrEqual(5);
      for (const chunk of line.chunks) expect(chunk.trim().length, line.id).toBeGreaterThan(0);
      expect(normalizeFr(line.chunks.join(" ")), `${script.id}/${line.id} chunks`).toBe(
        normalizeFr(line.fr),
      );
    }
  });

  it("keywords are 1-3 whole words present in fr", () => {
    for (const { script, line } of allLines) {
      expect(line.keywords.length, `${script.id}/${line.id}`).toBeGreaterThanOrEqual(1);
      expect(line.keywords.length, `${script.id}/${line.id}`).toBeLessThanOrEqual(3);
      // whole-word/phrase containment on normalised text (hyphens split:
      // "week-end" -> "week end", still a standalone phrase in fr)
      const frPadded = ` ${normalizeFr(line.fr)} `;
      for (const keyword of line.keywords) {
        expect(
          frPadded.includes(` ${normalizeFr(keyword)} `),
          `${line.id} keyword "${keyword}" in "${line.fr}"`,
        ).toBe(true);
      }
    }
  });

  it("appel and entretien scripts use several personalisation slots", () => {
    for (const s of speakingScripts.filter((x) => x.situation === "appel" || x.situation === "entretien")) {
      const text = s.lines.map((l) => `${l.fr} ${l.oral} ${l.darija} ${l.en} ${l.frFacile}`).join(" ");
      const slots = new Set(text.match(/\{(prenom|metier|ville|experience|telephone)\}/g) ?? []);
      expect(slots.size, `${s.id} distinct slots`).toBeGreaterThanOrEqual(3);
    }
  });

  it("covers the tenses Amine studies", () => {
    const tenses = new Set(allLines.map(({ line }) => line.tense));
    for (const tense of ["present", "passeCompose", "futurSimple", "imparfait", "conditionnel", "imperatif"]) {
      expect(tenses.has(tense as never), tense).toBe(true);
    }
  });

  it("has at least 8 complete emergency phrases", () => {
    expect(emergencyPhrases.length).toBeGreaterThanOrEqual(8);
    for (const p of emergencyPhrases) {
      for (const field of [p.fr, p.oral, p.darija, p.en]) {
        expect(field.trim().length).toBeGreaterThan(2);
      }
    }
  });
});

describe("speaking logic", () => {
  it("fillSlots replaces every slot and falls back to defaults", () => {
    const text = "{prenom} est {metier} à {ville}, {experience}, tél {telephone}. {prenom} !";
    expect(
      fillSlots(text, {
        prenom: "Yasmine",
        metier: "vendeuse",
        ville: "Lyon",
        experience: "trois ans d'expérience",
        telephone: "07 00 00 00 00",
      }),
    ).toBe("Yasmine est vendeuse à Lyon, trois ans d'expérience, tél 07 00 00 00 00. Yasmine !");
    expect(fillSlots(text, {})).toBe(
      "Amine est plongeur à Paris, deux ans d'expérience, tél 06 00 00 00 00. Amine !",
    );
    // blank values fall back too, unknown tokens are left alone
    expect(fillSlots("{prenom} {inconnu}", { prenom: "  " })).toBe("Amine {inconnu}");
  });

  it("filled scripts contain no leftover known slots", () => {
    for (const { line } of allLines) {
      for (const field of [line.fr, line.oral, line.darija, line.en, line.frFacile, ...line.chunks]) {
        expect(fillSlots(field, {}), line.id).not.toMatch(/\{(prenom|metier|ville|experience|telephone)\}/);
      }
    }
  });

  it("clozeLine blanks the keywords in fr", () => {
    for (const { line } of allLines) {
      const { prompt, answers } = clozeLine(line);
      expect(answers, line.id).toEqual(line.keywords);
      expect(prompt.match(/____/g)?.length, line.id).toBe(line.keywords.length);
      for (const keyword of line.keywords) {
        expect(normalizeFr(prompt).split(" "), `${line.id} "${keyword}" blanked`).not.toContain(
          normalizeFr(keyword),
        );
      }
    }
  });

  it("checkRecall: exact (raw or filled) is ok, empty is not", () => {
    for (const { line } of allLines) {
      const raw = checkRecall(line, line.fr);
      expect(raw.ok, `${line.id} raw exact score=${raw.score}`).toBe(true);
      expect(raw.score).toBeGreaterThanOrEqual(0.6);
      const filled = checkRecall(line, fillSlots(line.fr, {}));
      expect(filled.ok, `${line.id} filled exact score=${filled.score}`).toBe(true);
      expect(filled.missing, line.id).toEqual([]);
      const empty = checkRecall(line, "");
      expect(empty.ok, line.id).toBe(false);
      expect(empty.score).toBe(0);
      expect(empty.missing).toEqual(line.keywords);
    }
  });

  it("checkRecall is accent-insensitive and reports missing keywords", () => {
    const line = scriptById("appel-recruteur")!.lines[4]; // week-end / travailler
    const noAccents = fillSlots(line.fr, {})
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "");
    const result = checkRecall(line, noAccents.toUpperCase());
    expect(result.ok).toBe(true);
    expect(result.score).toBe(1);

    const partial = checkRecall(line, "Oui je peux");
    expect(partial.ok).toBe(false);
    expect(partial.missing).toContain("travailler");
    expect(partial.notes.length).toBeGreaterThan(0);
  });

  it("shuffleDeterministic is deterministic, a permutation, and does not mutate", () => {
    const input = [1, 2, 3, 4, 5, 6, 7, 8];
    const a = shuffleDeterministic(input, 42);
    const b = shuffleDeterministic(input, 42);
    expect(a).toEqual(b);
    expect([...a].sort((x, y) => x - y)).toEqual(input);
    expect(input).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(shuffleDeterministic(input, 7)).not.toEqual(a);
  });

  it("scriptById finds scripts and returns undefined for unknown ids", () => {
    expect(scriptById("entretien-plongeur")?.metier).toBe("plongeur");
    expect(scriptById("n-existe-pas")).toBeUndefined();
  });

  it("normalizeFr strips accents, case and punctuation", () => {
    expect(normalizeFr("L'Été, ça va ?")).toBe("l'ete ca va");
  });
});
