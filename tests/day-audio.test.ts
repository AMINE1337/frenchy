import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { INTERVIEW_CHAPTERS, INTERVIEW_LEVELS, INTERVIEW_SCRIPT } from "../data/interview-script";
import { HOME_IMPORTANT, streetTargetForDeepLinkMode } from "../lib/home-important";
import { parseDeepLinkWithMode } from "../lib/notifications";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const player = read("components/StoryAudio.tsx");
const words = (t: string) => t.split(/\s+/).filter(Boolean).length;

describe("جمل المقابلة بصوتي exact interview script", () => {
  it("exact subjects, no repeats across levels, length grows", () => {
    const all = INTERVIEW_LEVELS.flatMap((lv) => INTERVIEW_SCRIPT[lv].map((l) => l.fr));
    expect(new Set(all).size).toBe(all.length);
    const joined = all.join(" ").toLowerCase();
    for (const kw of ["lave le visage", "train", "gilet de sécurité", "scanner", "charges", "livreur", "plongeur", "hôtel", "pâtisserie", "disponible immédiatement", "français", "quinze jours", "enfants", "hygiène", "allergique", "prochaine étape"])
      expect(joined).toContain(kw);
    expect(INTERVIEW_CHAPTERS.map((c) => c.id)).toEqual(["morning", "train", "tour", "experience", "availability", "contract", "cantinier", "closing"]);
    const avg = INTERVIEW_LEVELS.map((lv) => INTERVIEW_SCRIPT[lv].reduce((n, l) => n + words(l.fr), 0) / INTERVIEW_SCRIPT[lv].length);
    expect(avg[1]).toBeGreaterThan(avg[0]);
    expect(avg[2]).toBeGreaterThan(avg[1]);
    expect(avg[3]).toBeGreaterThan(avg[2]);
    for (const lv of INTERVIEW_LEVELS) expect(INTERVIEW_SCRIPT[lv].length).toBeGreaterThanOrEqual(20);
  });

  it("player: big sentence, respelling, own voice, next, no fake audio or typing", () => {
    expect(player).toContain("جمل المقابلة بصوتي");
    expect(player).toContain("INTERVIEW_SCRIPT");
    expect(player).toContain("pronunciationGuide(line.fr)");
    expect(player).toContain("VoiceRecorder");
    expect(player).toContain("الجملة اللي جاية");
    expect(player).toContain("text-4xl");
    expect(player).not.toMatch(/speechSynthesis|SpeechSynthesisUtterance|SpeechRecognition/);
    expect(player).not.toMatch(/<textarea|<input|<form/);
    expect(player).not.toMatch(/bg-white|text-black/);
  });

  it("home مهم دابا keeps only this one row", () => {
    expect(HOME_IMPORTANT).toHaveLength(1);
    expect(HOME_IMPORTANT[0].id).toBe("day-audio");
    expect(HOME_IMPORTANT[0].title("darija")).toBe("جمل المقابلة بصوتي");
    expect(HOME_IMPORTANT[0].meta("darija")).not.toMatch(/[A-Za-z]/);
    const parsed = parseDeepLinkWithMode("?go=oral&mode=day-audio");
    expect(parsed?.mode).toBe("day-audio");
    expect(streetTargetForDeepLinkMode(parsed?.mode)).toEqual({ name: "day-audio" });
  });
});
