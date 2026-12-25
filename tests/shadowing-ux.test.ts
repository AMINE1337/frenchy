import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  SHADOW_STEPS, chunkStepMs, recordingForLine, respellingChunks,
  scriptForTopic, youLines,
} from "../lib/shadowing";

const ui = readFileSync("components/StreetShadowing.tsx", "utf8");
const recorder = readFileSync("components/VoiceRecorder.tsx", "utf8");

describe("shadowing one-screen flow", () => {
  it("three beats only: hear+repeat, record alone, compare", () => {
    expect(SHADOW_STEPS).toEqual(["hear", "record", "compare"]);
    expect(ui).toContain("سمع وعاود");
    expect(ui).toContain("سجل بوحدك");
    expect(ui).toContain("قارن");
  });

  it("ONE huge hear-and-repeat button plays the model via the proxy", () => {
    expect(ui).toContain("min-h-[84px]");
    expect(ui).toContain("proxyUrlFor(recording)");
    expect(ui).toContain("hearAndRepeat");
    // loop toggle replays with a pause to shadow again
    expect(ui).toContain("التكرار");
    expect(ui).toContain("loopRef");
    expect(ui).toContain("onEnded={onAudioEnded}");
  });

  it("no recording = honest note + slow respelling read-along, never TTS", () => {
    expect(ui).toContain("ما كاينش تسجيل حقيقي لهاد السطر، بلا صوت آلي");
    expect(ui).toContain("قراها معايا بشوية وعاود");
    expect(ui).toContain("respellingChunks");
    expect(ui).toContain("litChunk");
    for (const src of [ui, recorder]) {
      expect(src).not.toMatch(/speechSynthesis|SpeechSynthesisUtterance|SpeechRecognition/);
    }
  });

  it("no typing, no forms, no old three-stage clutter", () => {
    expect(ui).not.toMatch(/<textarea|<input|<form/);
    expect(ui).not.toContain("خبي النص وقولو بلا ما تشوف");
    expect(ui).not.toContain("قلتها بصوت عالي");
    expect(ui).not.toContain("Stage");
  });

  it("big phrase, progress dots, character bubble, big record + next", () => {
    expect(ui).toContain("text-[1.7rem] sm:text-4xl");
    expect(ui).toContain("anim-node-pulse");
    expect(ui).toContain("CharacterFace");
    expect(ui).toContain("bare");
    expect(recorder).toContain("سجل صوتك بوحدك");
    expect(ui).toContain("السطر اللي جاي");
  });

  it("respelling chunks cover every priority line and step slowly", () => {
    for (const topic of ["manutentionnaire-tour-full", "manutentionnaire-full", "cantinier-full"]) {
      const script = scriptForTopic(topic);
      expect(script, topic).not.toBeNull();
      for (const line of youLines(script!)) {
        const chunks = respellingChunks(line.fr);
        expect(chunks.length, line.fr).toBeGreaterThan(0);
        expect(chunks.map((c) => c.chunk).join(" ").length).toBeGreaterThan(0);
        expect(chunks.some((c) => c.sounds.length > 0), line.fr).toBe(true);
        for (const c of chunks) {
          expect(chunkStepMs(c.chunk)).toBeGreaterThanOrEqual(900);
          expect(chunkStepMs(c.chunk)).toBeLessThanOrEqual(3200);
        }
      }
    }
  });

  it("recording lookup stays exact: a line either has a real one or none", () => {
    const script = scriptForTopic("manutentionnaire-tour-full")!;
    for (const line of youLines(script)) {
      const rec = recordingForLine(line);
      if (rec) expect(rec.text.toLowerCase()).toContain(line.fr.toLowerCase().slice(0, 12));
    }
  });
});
