import { describe, expect, it } from "vitest";
import {
  outsideMissions,
  quickReplyPrompts,
  registerMap,
  situationSimulations,
  streetPathStages,
} from "../data/street-features";

const ARABIC = /[\u0600-\u06FF]/;
const LATIN = /[A-Za-z]/;
// French loanwords written in Arabic script must never appear in Darija help.
const LOANWORDS = [
  "بلاصة", "طوموبيل", "تيليفون", "كوزينة", "سيرفيس", "كليان", "طوبيس",
  "ميترو", "ريستوران", "أوطيل", "بيرو", "تيكي", "كونجي", "سمانة",
  "صالير", "كونطرا", "باسبور", "أدريس", "نمرة", "مساج", "باطرون",
  "طابلة", "ويكاند", "فيزا",
];

function expectPureDarija(text: string) {
  expect(text.length).toBeGreaterThan(0);
  expect(text).toMatch(ARABIC);
  expect(text).not.toMatch(LATIN);
  for (const w of LOANWORDS) expect(text).not.toContain(w);
}

function expectFrench(text: string) {
  expect(text.length).toBeGreaterThan(0);
  expect(text).toMatch(LATIN);
  expect(text).not.toMatch(ARABIC);
}

describe("street features data", () => {
  it("has at least 15 multi-turn situation simulations", () => {
    expect(situationSimulations.length).toBeGreaterThanOrEqual(15);
    const ids = new Set(situationSimulations.map((s) => s.id));
    expect(ids.size).toBe(situationSimulations.length);
    for (const sim of situationSimulations) {
      expectPureDarija(sim.titleDarija);
      expectPureDarija(sim.settingDarija);
      expectPureDarija(sim.goalDarija);
      expect(sim.steps.length).toBeGreaterThanOrEqual(3);
      for (const step of sim.steps) {
        expectFrench(step.npcFr);
        expect(step.expectedFr.length).toBeGreaterThanOrEqual(2);
        step.expectedFr.forEach(expectFrench);
        expectPureDarija(step.hintDarija);
        expectPureDarija(step.registerNoteDarija);
        if (step.wrongRegisterFr) expectFrench(step.wrongRegisterFr);
      }
    }
    // required settings are covered
    for (const id of [
      "cafe-order", "kitchen-service", "hotel-night", "delivery-door",
      "warehouse-boss", "street-directions", "phone-recruiter",
      "stranger-problem", "shop-clothes", "transport-bus",
      "neighbour-noise", "admin-office",
    ]) {
      expect(ids.has(id)).toBe(true);
    }
  });

  it("has at least 40 quick-reply prompts", () => {
    expect(quickReplyPrompts.length).toBeGreaterThanOrEqual(40);
    const ids = new Set(quickReplyPrompts.map((q) => q.id));
    expect(ids.size).toBe(quickReplyPrompts.length);
    for (const q of quickReplyPrompts) {
      expectPureDarija(q.situationDarija);
      expectFrench(q.npcFr);
      expect(q.answersFr.length).toBeGreaterThanOrEqual(2);
      q.answersFr.forEach(expectFrench);
      expect(["formal", "safe", "street"]).toContain(q.register);
    }
  });

  it("maps register for all five audiences with at least 6 examples each", () => {
    expect(registerMap.map((g) => g.audience).sort()).toEqual(
      ["boss", "colleague", "elder", "friend", "stranger"],
    );
    for (const guide of registerMap) {
      expectPureDarija(guide.titleDarija);
      expect(guide.sayDarija.length).toBeGreaterThanOrEqual(3);
      expect(guide.avoidDarija.length).toBeGreaterThanOrEqual(3);
      guide.sayDarija.forEach(expectPureDarija);
      guide.avoidDarija.forEach(expectPureDarija);
      expect(guide.examples.length).toBeGreaterThanOrEqual(6);
      for (const example of guide.examples) {
        expectFrench(example.safeFr);
        expectFrench(example.streetFr);
        expect(example.safeFr).not.toBe(example.streetFr);
        expectPureDarija(example.noteDarija);
      }
    }
  });

  it("has at least 30 outside missions with a report prompt", () => {
    expect(outsideMissions.length).toBeGreaterThanOrEqual(30);
    const ids = new Set(outsideMissions.map((m) => m.id));
    expect(ids.size).toBe(outsideMissions.length);
    for (const m of outsideMissions) {
      expectPureDarija(m.missionDarija);
      expectFrench(m.phraseFr);
      expectPureDarija(m.reportPromptDarija);
      expectPureDarija(m.placeDarija);
    }
  });

  it("has a clear basic-to-advanced path of at least 6 stages", () => {
    expect(streetPathStages.length).toBeGreaterThanOrEqual(6);
    const ids = new Set(streetPathStages.map((s) => s.id));
    expect(ids.size).toBe(streetPathStages.length);
    for (const stage of streetPathStages) {
      expectPureDarija(stage.titleDarija);
      expectPureDarija(stage.descDarija);
      expectPureDarija(stage.unlockDarija);
      expect(stage.focus.length).toBeGreaterThan(0);
    }
    expect(streetPathStages[0].focus).toBe("greetings");
    expect(streetPathStages[streetPathStages.length - 1].focus).toBe("hard-moments");
  });
});
