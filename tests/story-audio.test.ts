import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { STORY_AUDIO, STORY_AUDIO_PHRASES, STORY_AUDIO_SOURCES } from "../data/story-audio";
import { HOME_IMPORTANT, streetTargetForDeepLinkMode } from "../lib/home-important";
import { parseDeepLinkWithMode } from "../lib/notifications";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const player = read("components/StoryAudio.tsx");
const guided = read("components/Guided.tsx");
const home = guided.slice(
  guided.indexOf("export function GuidedHome"),
  guided.indexOf("/* ---------------- Unified review"),
);
const page = read("app/page.tsx");
const sw = read("public/sw.js");

describe("قصة بصوت حقيقي story audio file in app", () => {
  it("size stated honestly, served by route not a public binary", () => {
    // Exact bytes/hash/range are verified in story-audio-route.test.ts;
    // a binary public/ MP3 cannot ship through text-only snapshot push.
    expect(STORY_AUDIO.src).toBe("/story-real-voices.mp3");
    expect(STORY_AUDIO.sizeBytes).toBeGreaterThan(4_000_000);
    expect(STORY_AUDIO.sizeBytes).toBeLessThan(5_000_000);
    expect(STORY_AUDIO.durationLabel).toBe("12:41");
    expect(STORY_AUDIO.sizeLabel).toBe("4.4 MB");
  });

  it("transcript is the 26 phrases in heard order, sources + licences shown", () => {
    expect(STORY_AUDIO_PHRASES).toHaveLength(26);
    expect(STORY_AUDIO_PHRASES[0]).toBe("Comment ça va ?");
    expect(STORY_AUDIO_PHRASES[12]).toBe("Je peux le faire.");
    expect(STORY_AUDIO_PHRASES[25]).toBe("merci");
    const labels = STORY_AUDIO_SOURCES.map((s) => s.label).join(" ");
    expect(labels).toContain("vlecomte");
    expect(labels).toContain("Punsisil");
    expect(labels).toContain("CC BY-SA 4.0");
    expect(player).toContain("STORY_AUDIO_PHRASES.map");
    expect(player).toContain("STORY_AUDIO_SOURCES.map");
  });

  it("one huge play, native seek player, download, media session, no robot voice", () => {
    expect(player).toContain("min-h-[104px]");
    expect(player).toContain("سمع وعاود");
    expect(player).toContain("controls");
    expect(player).toContain('preload="metadata"');
    expect(player).toContain("download={STORY_AUDIO.downloadName}");
    expect(player).toContain("mediaSession");
    expect(player).toContain("onPlaying");
    expect(player).toContain("onError");
    expect(player).not.toMatch(/speechSynthesis|SpeechSynthesisUtterance|SpeechRecognition/);
    expect(player).not.toMatch(/<textarea|<input|<form/);
    // dark readable: theme tokens only
    expect(player).not.toMatch(/bg-white|text-black/);
  });

  it("home مهم دابا first row + deep link open the player in one tap", () => {
    const first = HOME_IMPORTANT[0];
    expect(first.id).toBe("story-audio");
    expect(first.title("darija")).toBe("قصة بصوت حقيقي");
    expect(first.meta("darija")).not.toMatch(/[A-Za-z]/);
    expect(first.view).toBe("story-audio");
    const parsed = parseDeepLinkWithMode("?go=oral&mode=story-audio");
    expect(parsed?.mode).toBe("story-audio");
    expect(streetTargetForDeepLinkMode(parsed?.mode)).toEqual({ name: "story-audio" });
    expect(page).toContain('name === "story-audio"');
    expect(page).toContain('case "story-audio":');
  });

  it("mobile home is one simple column: big rows, no small pills", () => {
    expect(home).toContain("min-h-[84px] w-full");
    expect(home).toContain("text-2xl font-semibold leading-snug");
    expect(home).toContain("min-h-[80px] text-2xl");
    expect(home).not.toContain("<Pill");
    expect(home).toContain("hidden sm:block"); // streak plant off phones
    expect(home.indexOf("مهم دابا")).toBeLessThan(home.indexOf("الأساسيات"));
  });

  it("service worker never caches a partial story-audio range response", () => {
    expect(sw).toContain('url.pathname === "/story-real-voices.mp3"');
    expect(sw).toContain('request.headers.has("range")');
    expect(sw).toContain("res.status === 200");
    expect(sw).not.toContain('"/story-real-voices.mp3",'); // never precached
  });
});
