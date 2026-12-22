import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { emptyProgress, type ProgressState } from "../lib/storage";
import {
  ADULT_PHASES, adultLevelCounts, adultSessionForDay, adultTasksForLevel,
  checkAdultChoice, checkAdultTyped, learnerStreetLevel, withAdultMistake,
} from "../lib/street-adult";
import type { AdultLevel } from "../data/street-adult";

const LEVELS: AdultLevel[] = ["A1", "A2", "B1", "B2"];
const atLevel = (level: AdultLevel): ProgressState => ({
  ...structuredClone(emptyProgress),
  profile: { path: "emploi", level, goals: [], gloss: "full", setAt: 1 },
} as ProgressState);

describe("adult street content per level", () => {
  it("honest counts: 20 authored tasks per level, 80 total", () => {
    expect(adultLevelCounts()).toEqual({ A1: 20, A2: 20, B1: 20, B2: 20 });
  });

  it("level pools are distinct: no shared task ids or prompts", () => {
    const ids = LEVELS.flatMap((l) => adultTasksForLevel(l).map((t) => t.id));
    expect(new Set(ids).size).toBe(ids.length);
    const prompts = LEVELS.map((l) =>
      new Set(adultTasksForLevel(l).map((t) => t.promptFr)));
    for (let i = 0; i < LEVELS.length; i++) {
      for (let j = i + 1; j < LEVELS.length; j++) {
        const shared = [...prompts[i]].filter((p) => prompts[j].has(p));
        expect(shared).toEqual([]);
      }
    }
  });

  it("each level has its own difficulty character", () => {
    const kinds = (l: AdultLevel) => new Set(adultTasksForLevel(l).map((t) => t.kind));
    expect(kinds("A1").has("complete")).toBe(true); // survival dialogues
    expect(kinds("A2").has("register")).toBe(true); // boss vs friend
    expect(kinds("B1").has("justify")).toBe(true); // opinion/debate
    expect(kinds("B2").has("analyse")).toBe(true); // nuance
    for (const l of LEVELS) {
      expect(kinds(l).has("timed")).toBe(true);
      expect(kinds(l).size).toBeGreaterThanOrEqual(5);
    }
  });

  it("every task is complete: model, why, register, real situation", () => {
    for (const l of LEVELS) {
      for (const t of adultTasksForLevel(l)) {
        expect(t.level).toBe(l);
        expect(t.modelFr.trim().length).toBeGreaterThan(3);
        expect(t.whyDarija.trim().length).toBeGreaterThan(10);
        expect(t.whyEn.trim().length).toBeGreaterThan(10);
        expect(["safe", "street", "understand"]).toContain(t.register);
        if (t.choices) {
          expect(t.choices.length).toBeGreaterThanOrEqual(3);
          expect(t.answerIndex).toBeGreaterThanOrEqual(0);
          expect(t.answerIndex).toBeLessThan(t.choices.length);
        } else {
          expect(t.accepted?.length).toBeGreaterThan(0);
          expect(t.keywords?.length).toBeGreaterThan(0);
          // the model answer passes its own check
          expect(checkAdultTyped(t, t.modelFr).correct).toBe(true);
        }
      }
    }
  });

  it("Darija fields are pure Arabic script, French stays French", () => {
    for (const l of LEVELS) {
      for (const t of adultTasksForLevel(l)) {
        const darija = [t.situationDarija, t.taskDarija, t.whyDarija,
          ...(t.choices ?? []).map((c) => c.darija ?? "")].join(" ");
        expect(darija).not.toMatch(/[A-Za-zÀ-ÿ]{3,}/);
        expect(t.promptFr).toMatch(/[A-Za-zÀ-ÿ]{3,}/);
        expect(t.modelFr).toMatch(/[A-Za-zÀ-ÿ]{3,}/);
      }
    }
  });
});

describe("adult session plan", () => {
  it("switching level changes the whole session", () => {
    const plans = LEVELS.map((l) => adultSessionForDay(atLevel(l), "2026-12-22"));
    for (const [i, plan] of plans.entries()) {
      expect(plan.level).toBe(LEVELS[i]);
      expect(plan.tasks).toHaveLength(8);
      expect(plan.phases).toHaveLength(4);
      expect(plan.tasks.every((t) => t.level === LEVELS[i])).toBe(true);
      // each phase holds its adult task kinds
      plan.phases.forEach((tasks, p) => {
        for (const t of tasks) {
          const inPhase = (ADULT_PHASES[p].kinds as readonly string[]).includes(t.kind);
          expect(inPhase || p === 1).toBe(true); // phase 2 may fall back at B2
        }
      });
    }
    const idSets = plans.map((p) => new Set(p.tasks.map((t) => t.id)));
    for (let i = 0; i < 4; i++) {
      for (let j = i + 1; j < 4; j++) {
        expect([...idSets[i]].filter((id) => idSets[j].has(id))).toEqual([]);
      }
    }
    // harder levels get more production time
    expect(plans[3].timedSeconds).toBeGreaterThan(plans[0].timedSeconds);
  });

  it("no profile defaults to A1; deterministic per day", () => {
    expect(learnerStreetLevel(structuredClone(emptyProgress))).toBe("A1");
    const a = adultSessionForDay(atLevel("B1"), "2026-12-22");
    const b = adultSessionForDay(atLevel("B1"), "2026-12-22");
    expect(a.tasks.map((t) => t.id)).toEqual(b.tasks.map((t) => t.id));
  });

  it("checks: choice, typed keywords, wrong register", () => {
    const choiceTask = adultTasksForLevel("A2").find((t) => t.kind === "register")!;
    expect(checkAdultChoice(choiceTask, choiceTask.answerIndex!).correct).toBe(true);
    expect(checkAdultChoice(choiceTask, (choiceTask.answerIndex! + 1) % 3).correct).toBe(false);

    const typedTask = adultTasksForLevel("B1").find((t) => t.kind === "continue")!;
    expect(checkAdultTyped(typedTask, typedTask.modelFr).correct).toBe(true);
    const miss = checkAdultTyped(typedTask, "je sais pas quoi dire");
    expect(miss.correct).toBe(false);
    expect(miss.missing.length).toBeGreaterThan(0);

    const safeTask = adultTasksForLevel("B2").find(
      (t) => t.register === "safe" && !t.choices)!;
    const friendy = checkAdultTyped(safeTask, `Ouais t'inquiète, ${safeTask.modelFr}`);
    expect(friendy.wrongRegister).toBe(true);
    expect(friendy.correct).toBe(false);
  });

  it("mistakes return tomorrow, then next week, through SRS", () => {
    const task = adultTasksForLevel("B1")[0];
    const now = Date.UTC(2026, 11, 22, 10);
    const s1 = withAdultMistake(atLevel("B1"), task, now);
    const e1 = Object.values(s1.srs).find((e) => e.id.includes(task.id))!;
    expect(e1.dueAt - now).toBe(24 * 60 * 60 * 1000);
    expect(e1.front).toBe(task.modelFr);
    const s2 = withAdultMistake(s1, task, now);
    const e2 = Object.values(s2.srs).find((e) => e.id.includes(task.id))!;
    expect(e2.lapses).toBe(2);
    expect(e2.dueAt - now).toBe(7 * 24 * 60 * 60 * 1000);
  });

  it("session UI has no childish self-mark mechanic", () => {
    const ui = readFileSync("components/StreetMethod.tsx", "utf8");
    expect(ui).not.toContain("قلتها بصوت عالي");
    expect(ui).not.toContain("صعيبة عليا");
    expect(ui).not.toContain("speakChunks");
    expect(ui).toContain("adultSessionForDay");
    expect(readFileSync("lib/street-adult.ts", "utf8")).toContain("حلل الموقف");
  });
});
