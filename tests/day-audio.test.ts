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
    expect(DAY_AUDIO.sizeBytes).toBe(4736749);
    expect(DAY_AUDIO.durationLabel).toBe("15:47");
    expect(DAY_AUDIO.sizeLabel).toBe("4.5 MB");
    expect(DAY_AUDIO.loops).toBe(3);
  });

  it("42 first-person phrases in day order, wake to home, interview inside", () => {
    expect(DAY_AUDIO_PHRASES).toHaveLength(42);
    expect(DAY_AUDIO_CHAPTERS.map((c) => c.titleDarija)).toEqual([
      "الصباح في الدار",
      "الخروج والطريق",
      "الوصول",
      "الجولة والخدمة",
      "أجوبة المقابلة",
      "العقد",
      "الرجوع للدار",
    ]);
    expect(DAY_AUDIO_PHRASES[0]).toBe("Je suis au lit.");
    expect(DAY_AUDIO_PHRASES).toContain("Je mange du pain.");
    expect(DAY_AUDIO_PHRASES).toContain("Je pars maintenant.");
    expect(DAY_AUDIO_PHRASES).toContain("Je parle un peu français.");
    expect(DAY_AUDIO_PHRASES).toContain("J'ai été engagé.");
    expect(DAY_AUDIO_PHRASES[41]).toBe("merci");
    // first person throughout (merci aside): je / j' lines only
    for (const phrase of DAY_AUDIO_PHRASES.slice(0, 41)) {
      expect(phrase, phrase).toMatch(/^(Je |J'|J’|Puis-je)/);
    }
    const labels = DAY_AUDIO_SOURCES.map((s) => s.label).join(" ");
    expect(labels).toContain("vlecomte");
    expect(labels).toContain("Punsisil");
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
