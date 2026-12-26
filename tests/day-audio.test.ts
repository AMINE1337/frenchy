import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DAY_AUDIO, DAY_AUDIO_CHAPTERS, DAY_AUDIO_PHRASES, DAY_AUDIO_SOURCES } from "../data/day-audio";
import { HOME_IMPORTANT, streetTargetForDeepLinkMode } from "../lib/home-important";
import { parseDeepLinkWithMode } from "../lib/notifications";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const player = read("components/StoryAudio.tsx");
const page = read("app/page.tsx");
const sw = read("public/sw.js");

describe("نهاري بصوتي first-person day audio", () => {
  it("size and duration stated honestly, served by route", () => {
    expect(DAY_AUDIO.src).toBe("/day-real-voices.mp3");
    expect(DAY_AUDIO.sizeBytes).toBe(2818125);
    expect(DAY_AUDIO.durationLabel).toBe("5:52");
    expect(DAY_AUDIO.sizeLabel).toBe("2.8 MB");
    expect(DAY_AUDIO.loops).toBe(3);
  });

  it("16 unique interview-subject phrases, no repeats or filler", () => {
    expect(DAY_AUDIO_PHRASES).toHaveLength(16);
    expect(new Set(DAY_AUDIO_PHRASES).size).toBe(16);
    expect(DAY_AUDIO_CHAPTERS.map((c) => c.titleDarija)).toEqual([
      "تقديم راسي والفرنسية",
      "الموعد والوصول",
      "الجولة والسلامة والخدمة",
      "الدافع والبداية والأطفال",
    ]);
    const joined = DAY_AUDIO_PHRASES.join(" ");
    for (const kw of ["français", "rendez-vous", "sécurité", "service", "travaillerai", "commencer", "enfants", "propre", "rapide"])
      expect(joined).toContain(kw);
    for (const phrase of DAY_AUDIO_PHRASES)
      expect(phrase, phrase).toMatch(/^(Je |J'|J’|Puis-je)/);
    const labels = DAY_AUDIO_SOURCES.map((s) => s.label).join(" ");
    expect(labels).toContain("vlecomte");
    expect(labels).toContain("CC BY-SA 4.0");
  });

  it("player: أنا اللي درت, huge play, native seek, download, no robot, no typing", () => {
    expect(player).toContain("نهاري بصوتي");
    expect(player).toContain("أنا اللي درت");
    expect(player).toContain("DAY_AUDIO_CHAPTERS");
    expect(player).toContain("min-h-[104px]");
    expect(player).toContain("controls");
    expect(player).toContain("mediaSession");
    expect(player).toContain("onPlaying");
    expect(player).not.toMatch(/speechSynthesis|SpeechSynthesisUtterance|SpeechRecognition/);
    expect(player).not.toMatch(/<textarea|<input|<form/);
    expect(player).not.toMatch(/bg-white|text-black/);
  });

  it("home مهم دابا first row + deep link open it in one tap", () => {
    const first = HOME_IMPORTANT[0];
    expect(first.id).toBe("day-audio");
    expect(first.title("darija")).toBe("نهاري بصوتي");
    expect(first.meta("darija")).not.toMatch(/[A-Za-z]/);
    expect(first.view).toBe("day-audio");
    const parsed = parseDeepLinkWithMode("?go=oral&mode=day-audio");
    expect(parsed?.mode).toBe("day-audio");
    expect(streetTargetForDeepLinkMode(parsed?.mode)).toEqual({ name: "day-audio" });
    expect(page).toContain('name === "day-audio"');
    expect(page).toContain('case "day-audio":');
  });

  it("service worker never caches a partial day-audio range response", () => {
    expect(sw).toContain('url.pathname.startsWith("/day-real-voices")');
    expect(sw).toContain('request.headers.has("range")');
    expect(sw).toContain("res.status === 200");
    expect(sw).not.toContain('"/day-real-voices.mp3",'); // never precached
  });
});
