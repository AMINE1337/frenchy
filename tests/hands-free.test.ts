import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  HANDS_FREE_GAP_MULTIPLIERS, HANDS_FREE_MEDIA_ACTIONS, HANDS_FREE_REPEATS,
  HANDS_FREE_TOPICS, handsFreePlaylist, handsFreePlaylists, litChunkAt,
  mediaMetaFor, nextStep, playlistMinutes, readAlongMs, remainingMs, repeatGapMs, stepIndex,
} from "../lib/hands-free";
import { HOME_IMPORTANT, streetTargetForDeepLinkMode } from "../lib/home-important";
import { parseDeepLinkWithMode } from "../lib/notifications";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const component = read("components/HandsFree.tsx");

describe("hands-free earbuds shadowing", () => {
  it("every hands-free line has playable real audio, exact transcript", () => {
    expect(HANDS_FREE_TOPICS).toEqual([
      "manutentionnaire-tour-full", "manutentionnaire-full", "cantinier-full",
    ]);
    for (const p of handsFreePlaylists()) {
      expect(p.items.length, p.source).toBeGreaterThan(5);
      expect(p.withAudio, p.source).toBe(p.items.length);
      for (const it of p.items) {
        expect(it.recording, it.fr).not.toBeNull();
        expect(it.fr).toBe(it.recording.text);
        expect(it.chunks.length).toBeGreaterThan(0);
        expect(it.promptFr).toBeTruthy();
      }
    }
  });

  it("whole story: tour + manutentionnaire + cantinier in order, about 30 minutes", () => {
    const story = handsFreePlaylist("story");
    expect(story.items.length).toBeGreaterThanOrEqual(70);
    expect(story.withAudio).toBe(story.items.length);
    expect(story.titleDarija).toBe("الحكاية كاملة");
    const titles = story.items.map((it) => it.titleDarija);
    expect(titles).toContain("جولة المستودع");
    expect(titles).toContain("مقابلة عامل مناولة كاملة");
    expect(titles).toContain("مقابلة مطعم مدرسي كاملة");
    // interview-day story order: chapters never go backwards
    const chapters = story.items.map((it) => it.chapterIndex);
    expect(chapters).toEqual([...chapters].sort((a, b) => a - b));
    expect(new Set(chapters).size).toBe(7);
    expect(story.items[0].chapterDarija).toBe("الخروج من الدار");
    expect(story.items[story.items.length - 1].chapterDarija).toBe("الختام والرجوع للدار");
    // repeat-once default; loop carries it past half an hour
    const mins = playlistMinutes(story, 1, 2, 1.5);
    expect(mins).toBeGreaterThanOrEqual(10);
    expect(component).toContain('useState<HandsFreeSource>("story")');
    expect(component).toContain("useState(true)"); // repeat once + loop defaults
    expect(component).toContain("دقيقة باقية");
    expect(component).toContain("remainingMs");
  });

  it("real-voices playlist contains only lines with a real recording", () => {
    const p = handsFreePlaylist("real-voices");
    expect(p.items.length).toBeGreaterThan(50);
    expect(p.withAudio).toBe(p.items.length);
    expect(p.items.every((it) => it.recording !== null)).toBe(true);
    for (const topic of HANDS_FREE_TOPICS) {
      const pl = handsFreePlaylist(topic);
      expect(pl.withAudio).toBe(pl.items.length);
    }
  });

  it("sequence is model -> timed gap, repeated, then next line. No taps", () => {
    for (const repeats of HANDS_FREE_REPEATS) {
      let step: ReturnType<typeof nextStep> = { phase: "model", round: 0 };
      const seen: string[] = [];
      while (step !== "next-line") {
        seen.push(`${step.phase}-${step.round}`);
        step = nextStep(step, repeats);
      }
      expect(seen).toEqual(
        Array.from({ length: repeats }, (_, r) => [`model-${r}`, `repeat-${r}`]).flat(),
      );
    }
  });

  it("repeat gap is proportional to line length and the chosen multiplier", () => {
    const short = "Merci beaucoup.";
    const long = "Je suis disponible immédiatement, semaine et week-end, et je peux commencer lundi matin sans problème.";
    expect(repeatGapMs(long)).toBeGreaterThan(repeatGapMs(short));
    // gap choices are exactly x1 / x1.5 / x2 of the line duration
    expect(HANDS_FREE_GAP_MULTIPLIERS).toEqual([1, 1.5, 2]);
    expect(repeatGapMs(long, 1, 2)).toBeGreaterThan(repeatGapMs(long, 1, 1.5));
    expect(repeatGapMs(long, 1, 1.5)).toBeGreaterThan(repeatGapMs(long, 1, 1));
    // long enough to say the whole line fully at natural pace
    const words = long.split(/\s+/).length;
    expect(repeatGapMs(long, 1, 1)).toBeGreaterThanOrEqual((words / 2.2) * 1000 * 0.95);
    // speed shrinks the gap, bounds hold
    expect(repeatGapMs(long, 1.15)).toBeLessThan(repeatGapMs(long, 0.75));
    expect(repeatGapMs(short)).toBeGreaterThanOrEqual(2000);
    expect(repeatGapMs(long, 1, 2)).toBeLessThanOrEqual(16000);
  });

  it("read-along model phase lights chunks in order", () => {
    const item = handsFreePlaylist("manutentionnaire-tour-full").items[2];
    const total = readAlongMs(item);
    expect(total).toBeGreaterThan(0);
    expect(litChunkAt(item, 0)).toBe(0);
    expect(litChunkAt(item, total)).toBe(item.chunks.length - 1);
    expect(readAlongMs(item, 0.75)).toBeGreaterThan(readAlongMs(item, 1.15));
  });

  it("loop stepping wraps, minutes grow with repeats and gap", () => {
    expect(stepIndex(31, 1, 32)).toBe(0);
    expect(stepIndex(0, -1, 32)).toBe(31);
    expect(stepIndex(3, 1, 32)).toBe(4);
    const p = handsFreePlaylist("cantinier-full");
    expect(playlistMinutes(p, 1, 2, 2)).toBeGreaterThan(playlistMinutes(p, 1, 1, 1));
    expect(playlistMinutes(p)).toBeGreaterThan(1);
    expect(remainingMs(p, 0, "model", 0)).toBeGreaterThan(remainingMs(p, 20, "model", 0));
    expect(remainingMs(p, p.items.length - 1, "repeat", 0, 1, 1, 1.5)).toBeGreaterThan(0);
    expect(handsFreePlaylists().length).toBe(5);
  });

  it("media session: earbud play/pause/stop/next/previous + line metadata", () => {
    expect(HANDS_FREE_MEDIA_ACTIONS).toEqual([
      "play", "pause", "stop", "nexttrack", "previoustrack",
    ]);
    const item = handsFreePlaylist("manutentionnaire-full").items[0];
    const meta = mediaMetaFor(item, 0, 72);
    expect(meta.title).toBe(item.fr);
    expect(meta.album).toContain("1/72");
    expect(component).toContain("navigator.mediaSession.setActionHandler");
    expect(component).toContain("new MediaMetadata");
    expect(component).toContain("wakeLock");
  });

  it("one tap start, zero interaction during the session, big stop only", () => {
    expect(component).toContain("ابدا، بلا ما تلمس");
    expect(component).toContain("وضع السماعات");
    // gap + repeat-once toggle chosen before start only
    expect(component).toContain("تعاود مرة وحدة");
    expect(component).toContain("بلا تعاود");
    expect(HANDS_FREE_REPEATS).toEqual([1, 2]);
    expect(component).toContain("HANDS_FREE_GAP_MULTIPLIERS.map");
    // no pause / prev / next clicking in the running UI
    const running = component.slice(component.indexOf("running: it plays itself"));
    expect(running).not.toContain("togglePause");
    expect(running).not.toContain("skip(");
    expect(running).toContain("onClick={stop}");
    expect(running).toContain("min-h-[84px]");
    // automatic advance on audio end + timers, loop wraps
    expect(component).toContain("onEnded");
    expect(component).toContain("nextStep");
    expect(component).toContain("setLoops");
  });

  it("never a robot voice; one persistent audio element, visible errors", () => {
    expect(component).not.toMatch(/speechSynthesis|SpeechSynthesisUtterance/);
    expect(component).toContain("proxyUrlFor(item.recording)");
    expect(component).toContain("أصوات حقيقية فقط");
    expect(component).not.toContain("بلا صوت، قراءة بصوتك");
    // exactly one real <audio> tag, shared by setup and running
    expect((component.match(/<audio ref=/g) ?? []).length).toBe(1);
    expect((component.match(/\{audioElement\}/g) ?? []).length).toBe(2);
    expect(component).toContain("playsInline");
    expect(component).toContain("onPlaying");
    expect(component).toContain("⚠ الصوت ما خدمش هاد السطر");
    const route = read("app/api/audio/[id]/route.ts");
    expect(route).toContain("content-length");
    expect(route).toContain("content-range");
    expect(route).toContain("status: 206");
  });

  it("home مهم دابا row + deep link open hands-free directly", () => {
    const entry = HOME_IMPORTANT.find((e) => e.id === "hands-free")!;
    expect(entry.id).toBe("hands-free");
    expect(entry.title("darija")).toBe("وضع السماعات");
    expect(entry.view).toBe("street-hands-free");
    expect(entry.streetTarget).toEqual({ name: "hands-free" });
    const parsed = parseDeepLinkWithMode("?go=oral&mode=hands-free");
    expect(parsed?.mode).toBe("hands-free");
    expect(streetTargetForDeepLinkMode(parsed?.mode)).toEqual({ name: "hands-free" });
    expect(read("app/page.tsx")).toContain('name === "street-hands-free"');
    expect(read("components/Street.tsx")).toContain("<HandsFree");
  });
});
