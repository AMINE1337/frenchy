import { describe, expect, it } from "vitest";
import { HOME_IMPORTANT, streetTargetForDeepLinkMode } from "../lib/home-important";
import { parseDeepLinkWithMode } from "../lib/notifications";
import { branchesFor, checklistFor, isFullInterview, scriptForTopic, youLines } from "../lib/shadowing";

const TOPIC = "manutentionnaire-tour-full";

describe("warehouse tour + 15-day mission scenario", () => {
  it("long realistic tour: 32 replies, arrival to contract closing", () => {
    const script = scriptForTopic(TOPIC)!;
    expect(script).toBeTruthy();
    expect(script.titleDarija).toBe("جولة المستودع");
    expect(isFullInterview(script)).toBe(true); // attempt-first hidden model
    expect(youLines(script).length).toBe(32);
    const all = script.lines.map((l) => l.fr).join(" ").toLowerCase();
    for (const cat of [
      "rendez-vous", "chaussures de sécurité", "gilet", "réception", "allée",
      "scanner", "code-barres", "palette", "transpalette", "charges lourdes",
      "rythme", "pause", "horaires", "chef d'équipe", "métro", "samedi",
      "disponible immédiatement", "passages piétons", "carton", "quinze jours",
      "contrat de mission", "salaire", "renouvelée", "documents", "signer",
      "en avance", "merci beaucoup pour la visite",
    ]) {
      expect(all, `missing ${cat}`).toContain(cat);
    }
    // contract questions he must ask: dates, hours, pay, renewal
    for (const q of ["commence quel jour", "avant de signer", "heures supplémentaires", "renouvelée après les quinze jours"]) {
      expect(all).toContain(q);
    }
    // short memorizable replies, keywords, pure-Darija notes
    for (const line of youLines(script)) {
      expect(line.fr.split(/\s+/).length, line.fr).toBeLessThanOrEqual(26);
      expect(line.keywords.length).toBeGreaterThanOrEqual(3);
      expect(line.noteDarija).not.toMatch(/[A-Za-z]/);
      expect(line.noteEn.length).toBeGreaterThan(5);
    }
    expect(script.contextDarija).not.toMatch(/[A-Za-z]/);
    // generic documents, never invented status
    expect(all).toContain("je peux vous montrer mes documents");
    expect(all).not.toMatch(/\bvisa\b|titre de séjour|\bVLS\b/i);
  });

  it("branching pièges + day-of checklist for the tour", () => {
    const script = scriptForTopic(TOPIC)!;
    expect(branchesFor(script).length).toBe(4);
    for (const b of branchesFor(script)) {
      expect(b.keywords.length).toBeGreaterThanOrEqual(3);
      expect(b.noteDarija).not.toMatch(/[A-Za-z]/);
    }
    const checklist = checklistFor(script)!;
    expect(checklist.itemsDarija.length).toBe(6);
    for (const item of checklist.itemsDarija) expect(item).not.toMatch(/[A-Za-z]/);
  });

  it("home مهم دابا row + deep link open the exact script", () => {
    const first = HOME_IMPORTANT.find((e) => e.id === TOPIC)!;
    expect(first.id).toBe(TOPIC);
    expect(first.title("darija")).toBe("جولة المستودع");
    expect(first.meta("darija")).not.toMatch(/[A-Za-z]/);
    expect(first.view).toBe("street-shadow-script");
    expect(first.targetId).toBe(TOPIC);
    const parsed = parseDeepLinkWithMode(`?go=oral&mode=${TOPIC}`);
    expect(parsed?.mode).toBe(TOPIC);
    expect(streetTargetForDeepLinkMode(parsed?.mode)).toEqual({ name: "shadowing", topic: TOPIC });
  });
});
