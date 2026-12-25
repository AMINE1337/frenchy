import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expectedSeconds, paceVerdict, speakingScore } from "../lib/speaking-only";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

// Speaking flows: no required typing/keyboard anywhere.
const VOICE_ONLY = [
  "components/StreetShadowing.tsx",
  "components/StreetListening.tsx",
  "components/StreetMethod.tsx",
  "components/Entretien.tsx",
  "components/Guided.tsx",
];

describe("speaking-only scoring (no recognition claim)", () => {
  it("pace from duration vs model length", () => {
    expect(expectedSeconds(11)).toBeCloseTo(5);
    expect(paceVerdict(0, "Bonjour je suis disponible")).toBe("none");
    expect(paceVerdict(1, "Bonjour, je suis disponible le soir et le week-end")).toBe("too-short");
    expect(paceVerdict(4, "Bonjour, je suis disponible")).toBe("good");
    expect(paceVerdict(30, "Bonjour")).toBe("too-long");
  });
  it("score = completion + recording + pace + self-compare, capped", () => {
    expect(speakingScore({ recorded: false, seconds: 0, modelFr: "Bonjour" })).toBe(50);
    expect(speakingScore({ recorded: true, seconds: 3, modelFr: "Bonjour, je suis disponible", selfClose: true, loops: 3 })).toBe(100);
    expect(speakingScore({ recorded: false, seconds: 0, modelFr: "Bonjour", selfClose: false })).toBe(40);
  });
});

describe("speaking flows require no typing", () => {
  for (const file of VOICE_ONLY) {
    it(`${file} has no textarea / answer input`, () => {
      const src = read(file);
      expect(src).not.toContain("<textarea");
      // Entretien profile settings inputs are optional config, not answers:
      // the trainer itself must not gate on typed text.
      expect(src).not.toMatch(/disabled=\{!typed/);
      expect(src).not.toMatch(/disabled=\{!text\.trim/);
    });
  }
  it("Ana scripts: no write-from-memory mode, voice recorder present", () => {
    const src = read("components/Speaking.tsx");
    expect(src).not.toContain('"kteb"');
    expect(src).toContain("VoiceRecorder");
    expect(src).not.toMatch(/disabled=\{!typed/);
  });
  it("voice recorder: local only, no upload, no speech recognition, no TTS", () => {
    const src = read("components/VoiceRecorder.tsx");
    expect(src).toContain("getUserMedia");
    expect(src).toContain("createObjectURL");
    expect(src).not.toMatch(/fetch\(|XMLHttpRequest|sendBeacon/);
    expect(src).not.toMatch(/SpeechRecognition|speechSynthesis/);
    expect(src).toContain("ما كيتصيفط");
  });
  it("home مهم دابا promises بلا كتابة", () => {
    const src = read("lib/home-important.ts");
    expect(src.match(/بلا كتابة/g)?.length).toBeGreaterThanOrEqual(4);
  });
  it("dictation typing is gone from listening", () => {
    const src = read("components/StreetListening.tsx");
    expect(src).not.toContain("سمع واكتب");
    expect(src).toContain("سمع وعاود بصوتك");
  });
});
