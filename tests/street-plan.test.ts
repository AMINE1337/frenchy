import { describe, expect, it } from "vitest";
import {
  checkQuickReply, checkSimAnswer, deepCounts, filterDeep, outsideMissionForDay,
  pathStageStates, quickReplyRound, seasonStats, streetPlanStats,
  withDeepKnown, withMissionReport, withSeasonResult, withSimResult, withStreetChoice,
  streetDeepEntries, streetSeason, situationSimulations,
} from "../lib/street-plan";
import { emptyProgress, mergeProgress } from "../lib/storage";
import { mergeProgressStates } from "../lib/sync-merge";
import { readFileSync } from "fs";

describe("full street plan", () => {
  it("deep lessons: 200+ entries, real B1, deep fields, eras", () => {
    const c = deepCounts();
    expect(c.total).toBeGreaterThanOrEqual(200);
    expect(c.byLevel.B1).toBeGreaterThanOrEqual(80);
    expect(c.byLevel.B2).toBeGreaterThan(0);
    expect(c.byEra.dated).toBeGreaterThan(0);
    expect(c.byEra.new).toBeGreaterThan(0);
    for (const e of streetDeepEntries) {
      expect(e.originDarija.length).toBeGreaterThan(10);
      expect(e.whoDarija.length).toBeGreaterThan(10);
      expect(e.mistakeDarija.length).toBeGreaterThan(10);
      expect(e.examples.friend && e.examples.work && e.examples.street).toBeTruthy();
      expect(e.challenge).toBe(e.level === "B2");
      // Darija explanation pure: no Latin letters
      for (const f of [e.meaningDarija, e.originDarija, e.whoDarija, e.whenDarija, e.mistakeDarija]) {
        expect(f).not.toMatch(/[A-Za-z]/);
      }
    }
    expect(filterDeep({ level: "B1" }).length).toBe(c.byLevel.B1);
    expect(filterDeep({ query: "سخرية" }).length).toBeGreaterThan(0);
  });

  it("long season: 12 episodes, 20+ scenes each, choices, challenges", () => {
    const s = seasonStats();
    expect(s.episodes).toBe(12);
    for (const ep of streetSeason) {
      expect(ep.scenes.length).toBeGreaterThanOrEqual(20);
      expect(ep.keyPhrases.length).toBeGreaterThanOrEqual(4);
      expect(ep.challenge.model.length).toBeGreaterThanOrEqual(2);
    }
    expect(s.lines).toBeGreaterThan(400);
    expect(s.choices).toBeGreaterThanOrEqual(12);
  });

  it("features: simulations, quick reply, register map, missions, path", () => {
    const p = streetPlanStats();
    expect(p.simulations).toBeGreaterThanOrEqual(15);
    expect(p.quickReply).toBeGreaterThanOrEqual(40);
    expect(p.registerAudiences).toBe(5);
    expect(p.registerExamples).toBeGreaterThanOrEqual(30);
    expect(p.missions).toBeGreaterThanOrEqual(30);
    expect(p.pathStages).toBeGreaterThanOrEqual(6);
    const sim = situationSimulations[0];
    expect(checkSimAnswer(sim.steps[0].expectedFr[0], sim, 0).correct).toBe(true);
    if (sim.steps[0].wrongRegisterFr) {
      expect(checkSimAnswer(sim.steps[0].wrongRegisterFr, sim, 0).wrongRegister).toBe(true);
    }
    const round = quickReplyRound(10, () => 0.42);
    expect(round.length).toBe(10);
    expect(checkQuickReply(round[0].answersFr[0], round[0]).correct).toBe(true);
    expect(outsideMissionForDay("2026-12-21").id).toBe(outsideMissionForDay("2026-12-21").id);
  });

  it("progress persists, merges, junk-safe", () => {
    let s = structuredClone(emptyProgress);
    s = withDeepKnown(s, streetDeepEntries[0]);
    expect(s.streetSeen).toContain(`deep:${streetDeepEntries[0].id}`);
    s = withSimResult(s, "cafe-order", 100, 20);
    s = withSeasonResult(s, streetSeason[0].id, 100, 30);
    s = withStreetChoice(s, "ep:scene", "flag-a");
    s = withMissionReport(s, "m1", "درتها مع صاحب المحل", "2026-12-21");
    expect(s.streetSimProgress["cafe-order"].done).toBe(true);
    expect(s.streetSeasonProgress[streetSeason[0].id].done).toBe(true);
    expect(s.streetChoices["ep:scene"]).toBe("flag-a");
    expect(Object.values(s.streetMissionReports)[0]).toContain("صاحب المحل");
    const merged = mergeProgress({ ...s, streetSimProgress: { x: { best: "junk" } }, streetChoices: "junk" } as never);
    expect(merged.streetChoices).toEqual({});
    const cloud = mergeProgressStates(structuredClone(emptyProgress), s);
    expect(cloud.streetSeasonProgress[streetSeason[0].id].done).toBe(true);
    expect(pathStageStates(s)[0].unlocked).toBe(true);
  });

  it("UI wiring: home rows for every feature, no audio", () => {
    const street = readFileSync("components/Street.tsx", "utf8");
    for (const v of ["deep", "season", "simulations", "quick", "register-map", "missions", "path"]) {
      expect(street).toContain(`name: "${v}"`);
    }
    const plan = readFileSync("components/StreetPlan.tsx", "utf8");
    expect(plan).not.toMatch(/speechSynthesis|SpeechRecognition|new Audio/);
    expect(plan).toContain("personalize(");
    expect(plan).toContain("AddToDictionaryButton");
  });
});
