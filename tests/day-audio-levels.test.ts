import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DAY_AUDIO_PHRASES } from "../data/day-audio";
import { DAY_AUDIO_LEVELS, DAY_AUDIO_LEVEL_SOURCES } from "../data/day-audio-levels";
import { DAY_AUDIO_A2_B64_CHUNKS, DAY_AUDIO_A2_SHA256 } from "../data/day-audio-a2-data";
import { DAY_AUDIO_B1_B64_CHUNKS, DAY_AUDIO_B1_SHA256 } from "../data/day-audio-b1-data";
import { DAY_AUDIO_B2_B64_CHUNKS, DAY_AUDIO_B2_SHA256 } from "../data/day-audio-b2-data";
import { GET as getA2 } from "../app/day-real-voices-a2.mp3/route";
import { GET as getB1 } from "../app/day-real-voices-b1.mp3/route";
import { GET as getB2 } from "../app/day-real-voices-b2.mp3/route";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const words = (t: string) => t.split(/\s+/).filter(Boolean).length;
const avgUnitWords = (units: string[][]) =>
  units.reduce((n, u) => n + words(u.join(" ")), 0) / units.length;

describe("نهاري بصوتي levels A1 A2 B1 B2", () => {
  it("distinct content per level, units get longer and longer", () => {
    const a1 = avgUnitWords(DAY_AUDIO_PHRASES.map((p) => [p]));
    const a2 = avgUnitWords(DAY_AUDIO_LEVELS.A2.units);
    const b1 = avgUnitWords(DAY_AUDIO_LEVELS.B1.units);
    const b2 = avgUnitWords(DAY_AUDIO_LEVELS.B2.units);
    expect(a2).toBeGreaterThan(a1);
    expect(b1).toBeGreaterThan(a2);
    expect(b2).toBeGreaterThan(b1);
    expect(DAY_AUDIO_LEVELS.A2.sentencesPerUnit).toBe(2);
    expect(DAY_AUDIO_LEVELS.B1.sentencesPerUnit).toBe(3);
    expect(DAY_AUDIO_LEVELS.B2.sentencesPerUnit).toBe(4);
    const sets = [new Set(DAY_AUDIO_PHRASES), ...(["A2", "B1", "B2"] as const).map(
      (lv) => new Set(DAY_AUDIO_LEVELS[lv].units.flat()),
    )];
    for (let i = 0; i < sets.length; i++)
      for (let j = i + 1; j < sets.length; j++)
        for (const phrase of sets[i]) expect(sets[j].has(phrase), phrase).toBe(false);
    for (const lv of ["A2", "B1", "B2"] as const) {
      expect(DAY_AUDIO_LEVELS[lv].units.flat().length).toBeGreaterThanOrEqual(16);
      for (const phrase of DAY_AUDIO_LEVELS[lv].units.flat())
        expect(phrase, phrase).toMatch(/^(Je |J'|J’|Puis-je|Fais |Allons|Apporte|Parlons|Pouvons|Apprendre|Parlez|Apprenez|Sommes|Vous|Cuisine|Le pain|Étudions|Comment|Ton |Pourquoi|Leur |Quelle|Nous|Dites|Cela|Laissez|Votre)/);
    }
    expect(DAY_AUDIO_LEVEL_SOURCES.map((s) => s.label).join(" ")).toContain("vlecomte");
    expect(DAY_AUDIO_LEVEL_SOURCES.map((s) => s.label).join(" ")).toContain("CC BY-SA 4.0");
    const all = [...DAY_AUDIO_PHRASES, ...(["A2","B1","B2"] as const).flatMap((lv)=>DAY_AUDIO_LEVELS[lv].units.flat())].join(" ");
    for (const kw of ["cuisine","sécurité","contrat","équipe","enfants","rendez-vous","commencer","service"])
      expect(all).toContain(kw);
  });

  it("chunks reconstruct each rendered MP3 exactly, size stated", () => {
    const cases = [
      ["A2", DAY_AUDIO_A2_B64_CHUNKS, DAY_AUDIO_A2_SHA256],
      ["B1", DAY_AUDIO_B1_B64_CHUNKS, DAY_AUDIO_B1_SHA256],
      ["B2", DAY_AUDIO_B2_B64_CHUNKS, DAY_AUDIO_B2_SHA256],
    ] as const;
    for (const [lv, chunks, sha] of cases) {
      const bytes = Buffer.from(chunks.join(""), "base64");
      expect(bytes.length).toBe(DAY_AUDIO_LEVELS[lv].sizeBytes);
      expect(createHash("sha256").update(bytes).digest("hex")).toBe(sha);
      expect(DAY_AUDIO_LEVELS[lv].src).toBe(`/day-real-voices-${lv.toLowerCase()}.mp3`);
      expect(DAY_AUDIO_LEVELS[lv].loops).toBe(3);
    }
  });

  it("routes serve audio/mpeg with real 206 range", async () => {
    for (const get of [getA2, getB1, getB2]) {
      const res = get(new Request("http://x/day.mp3", { headers: { range: "bytes=0-1023" } }));
      expect(res.status).toBe(206);
      expect(res.headers.get("content-type")).toBe("audio/mpeg");
      expect((await res.arrayBuffer()).byteLength).toBe(1024);
    }
  });

  it("player has big level selector, no robot, no typing; SW range-safe", () => {
    const player = read("components/StoryAudio.tsx");
    expect(player).toContain("DAY_AUDIO_LEVELS");
    expect(player).toContain('["A1", "A2", "B1", "B2"]');
    expect(player).toContain("min-h-[64px]");
    expect(player).not.toMatch(/speechSynthesis|SpeechSynthesisUtterance|SpeechRecognition/);
    expect(player).not.toMatch(/<textarea|<input|<form/);
    const sw = read("public/sw.js");
    expect(sw).toContain('url.pathname.startsWith("/day-real-voices")');
    expect(sw).not.toContain('"/day-real-voices-a2.mp3",');
  });
});
