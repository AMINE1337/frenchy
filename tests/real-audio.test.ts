import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { AUDIO_COVERAGE, REAL_RECORDINGS } from "../data/audio-manifest";
import { checkDictation, normalizeFr, recordingFor } from "../lib/real-audio";
import { listeningItems, listeningRound, matchedListeningItems } from "../lib/listening";

describe("real human audio manifest", () => {
  it("has verified recordings with source, licence and page", () => {
    expect(REAL_RECORDINGS.length).toBeGreaterThanOrEqual(30);
    for (const rec of REAL_RECORDINGS) {
      expect(rec.text.trim().length).toBeGreaterThan(0);
      expect(rec.url).toMatch(/^https:\/\//);
      expect(rec.pageUrl).toMatch(/^https:\/\//);
      expect(["tatoeba", "lingua-libre"]).toContain(rec.source);
      expect(rec.licence).toMatch(/^(CC BY(?!-NC)|CC BY-SA|CC0)/);
      if (rec.source === "tatoeba") expect(rec.url).toContain("tatoeba.org/en/audio/download/");
      if (rec.source === "lingua-libre") expect(rec.url).toContain("upload.wikimedia.org");
    }
  });

  it("coverage numbers are honest and consistent", () => {
    expect(AUDIO_COVERAGE.audited).toBeGreaterThan(0);
    expect(AUDIO_COVERAGE.found).toBeLessThanOrEqual(AUDIO_COVERAGE.audited);
    expect(AUDIO_COVERAGE.tatoeba + AUDIO_COVERAGE.linguaLibre)
      .toBeGreaterThanOrEqual(AUDIO_COVERAGE.found);
  });

  it("lookup matches normalized French and returns null otherwise", () => {
    const first = REAL_RECORDINGS[0];
    expect(recordingFor(first.text)?.url).toBe(first.url);
    expect(recordingFor("phrase qui nexiste vraiment pas du tout xyz")).toBeNull();
    expect(normalizeFr("Ça va ?")).toBe("ca va");
  });

  it("no synthetic speech anywhere in the audio layer", () => {
    for (const f of ["lib/real-audio.ts", "lib/listening.ts", "components/StreetListening.tsx"]) {
      const src = readFileSync(f, "utf8");
      expect(src, f).not.toMatch(/speechSynthesis|SpeechSynthesisUtterance|SpeechRecognition/);
      expect(src, f).not.toMatch(/autoPlay|autoplay/);
    }
    const comp = readFileSync("components/StreetListening.tsx", "utf8");
    expect(comp).toContain('preload="none"');
    expect(comp).toContain("Attribution");
  });
});

describe("listening training", () => {
  it("items join recordings to known street phrases", () => {
    const items = listeningItems();
    expect(items.length).toBeGreaterThanOrEqual(60);
    for (const item of items) expect(recordingFor(item.text)).not.toBeNull();
    const matched = matchedListeningItems();
    expect(matched.length).toBeGreaterThanOrEqual(3);
    for (const item of matched) {
      expect(item.meaningDarija!.length).toBeGreaterThan(0);
      expect(["safe", "street", "understand"]).toContain(item.register);
    }
  });

  it("round mixes adult modes with meaning options containing the answer", () => {
    const round = listeningRound(42, 8);
    expect(round.length).toBeGreaterThanOrEqual(4);
    expect(new Set(round.map((q) => q.mode)).size).toBeGreaterThanOrEqual(3);
    for (const q of round) {
      if (q.mode === "meaning") expect(q.options).toContain(q.item.meaningDarija);
      if (q.mode === "register") expect(q.item.register).toBeTruthy();
      expect(new Set(q.options).size).toBe(q.options.length);
    }
  });

  it("dictation is accent-forgiving but word-strict", () => {
    expect(checkDictation("ca va merci", "Ça va, merci !").correct).toBe(true);
    const miss = checkDictation("ça va", "Ça va très bien");
    expect(miss.correct).toBe(false);
    expect(miss.missing).toContain("bien");
  });
});
