import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const component = read("components/HandsFree.tsx");
const setup = component.slice(
  component.indexOf("setup: 3 choices"),
  component.indexOf("running: it plays itself"),
);
const running = component.slice(component.indexOf("running: it plays itself"));

describe("hands-free UI/UX: radically simple", () => {
  it("setup is one screen: big title, soul fox, short promise", () => {
    expect(setup).toContain("وضع السماعات");
    expect(setup).toContain("text-4xl");
    expect(setup).toContain("<SoulFox");
    expect(setup).toContain("سمع وعاود بصوتك. بلا ما تلمس والو");
  });

  it("exactly 3 big playlist choices, interview expands to 3 big rows", () => {
    expect(setup).toContain("الحكاية كاملة");
    expect(setup).toContain("أصوات حقيقية فقط");
    expect(setup).toContain("مقابلة وحدة");
    expect(setup).toContain("min-h-[84px]");
    expect(setup).toContain("text-2xl font-bold");
    // the old 5-card wall is gone
    expect(setup).not.toContain("playlists.map");
    expect(setup).toContain("manutentionnaire-tour-full");
    expect(setup).toContain("cantinier-full");
    expect(setup).toContain("min-h-[60px]");
  });

  it("only 2 switches on the main screen; speed/gap/wake hidden in advanced", () => {
    const main = setup.slice(0, setup.indexOf("<details"));
    expect(main).toContain("تعاود مرة وحدة");
    expect(main).toContain("عاود الحكاية");
    expect(main).not.toContain("HANDS_FREE_SPEEDS");
    expect(main).not.toContain("HANDS_FREE_GAP_MULTIPLIERS");
    expect(main).not.toContain("خلي الشاشة شاعلة");
    expect(setup).toContain("<details");
    expect(setup).toContain("إعدادات أخرى");
    const advanced = setup.slice(setup.indexOf("<details"));
    expect(advanced).toContain("HANDS_FREE_SPEEDS.map");
    expect(advanced).toContain("HANDS_FREE_GAP_MULTIPLIERS.map");
    expect(advanced).toContain("خلي الشاشة شاعلة");
    // no small pill rows anywhere in setup
    expect(setup).not.toContain("rounded-full border px-4 py-2");
    expect(setup).not.toContain("min-h-[44px]");
  });

  it("one huge sticky start button with the minutes on it", () => {
    expect(setup).toContain("ابدا، بلا ما تلمس");
    expect(setup).toContain("min-h-[96px]");
    expect(setup).toContain("sticky bottom-4");
    expect(setup).toContain("mins(playlist)");
  });

  it("running: huge phrase, phase pill, countdown ring, progress, one stop", () => {
    expect(running).toContain("text-4xl");
    expect(running).toContain("sm:text-5xl");
    expect(running).toContain("phaseLabel");
    expect(running).toContain("strokeDashoffset");
    expect(running).toContain("gapFraction");
    expect(running).toContain("دقيقة باقية");
    expect(running).toContain("onClick={stop}");
    expect(running).toContain("min-h-[84px]");
    // still zero interaction: no pause/prev/next buttons
    expect(running).not.toContain("togglePause");
    expect(running).not.toContain("skip(");
    expect((running.match(/<button/g) ?? []).length).toBe(1);
  });

  it("never a robot voice, dark-readable theme tokens only", () => {
    expect(component).not.toMatch(/speechSynthesis|SpeechSynthesisUtterance/);
    expect(component).toContain("ما كاينش تسجيل حقيقي لهاد السطر، بلا صوت آلي");
    expect(setup).not.toMatch(/bg-white|text-black|bg-gray-/);
    expect(running).not.toMatch(/bg-white|text-black|bg-gray-/);
  });
});

describe("hands-free sound: audible by default, never silent-by-surprise", () => {
  it("default playlist is real voices; story/interview labelled no-sound", () => {
    expect(component).toContain('useState<HandsFreeSource>("real-voices")');
    expect(setup.indexOf("أصوات حقيقية فقط")).toBeLessThan(setup.indexOf("الحكاية كاملة"));
    expect(setup).toContain("بلا صوت، قراءة بصوتك");
  });

  it("clear sound-test button before start, plays a real recording", () => {
    expect(setup).toContain("جرّب الصوت قبل ما تبدا");
    expect(setup).toContain("onClick={playSoundTest}");
    expect(setup.indexOf("جرّب الصوت قبل ما تبدا"))
      .toBeLessThan(setup.indexOf("ابدا، بلا ما تلمس"));
    expect(component).toContain("proxyUrlFor(rec)");
    expect(component).toContain("الصوت خدام");
    expect(component).toContain("الصوت ما خدمش، عاود جرّب");
  });

  it("audio primed inside the tap gesture, element exists before start", () => {
    const start = component.slice(component.indexOf("const start = () =>"));
    expect(start).toContain("el.play()");
    expect(start.indexOf("el.play()")).toBeLessThan(start.indexOf("setRunning(true)"));
    // setup renders the audio element so the tap can unlock it
    expect(setup).toContain("<audio ref={audioRef}");
    expect(component).not.toMatch(/speechSynthesis|SpeechSynthesisUtterance/);
  });
});
