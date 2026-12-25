import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { REAL_RECORDINGS } from "../data/audio-manifest";
import {
  allProxyIds, audioContentType, isAllowedUpstream, proxyUrlFor,
  recordingByProxyId, recordingProxyId, upstreamUrls,
} from "../lib/audio-proxy";
import {
  checkKeywords, chunkLine, durationVerdict, scriptsFor, shadowStats, youLines,
} from "../lib/shadowing";
import { shadowBranches, shadowScripts } from "../data/shadowing";

describe("audio proxy allowlist", () => {
  it("every manifest recording has a same-origin proxy URL that resolves back", () => {
    for (const rec of REAL_RECORDINGS) {
      const url = proxyUrlFor(rec);
      expect(url, rec.text).toMatch(/^\/api\/audio\/[tl]\d+$/);
      const id = recordingProxyId(rec)!;
      expect(recordingByProxyId(id)?.url).toBe(rec.url);
    }
    expect(new Set(allProxyIds()).size).toBe(allProxyIds().length);
  });

  it("rejects unknown, malformed and SSRF-style ids", () => {
    for (const bad of ["", "x1", "t999999999", "../etc/passwd", "t1/../../x",
      "https://evil.example/a.mp3", "t", "l9999", "t12a", "T123"]) {
      expect(recordingByProxyId(bad), bad).toBeNull();
    }
  });

  it("upstream stays on allowlisted hosts, Tatoeba API route first", () => {
    for (const rec of REAL_RECORDINGS) {
      for (const u of upstreamUrls(rec)) expect(isAllowedUpstream(u), u).toBe(true);
      if (rec.source === "tatoeba") {
        expect(upstreamUrls(rec)[0]).toMatch(/^https:\/\/api\.tatoeba\.org\/v1\/audios\/\d+\/file$/);
      }
    }
    expect(isAllowedUpstream("https://evil.example/x.mp3")).toBe(false);
    expect(isAllowedUpstream("http://tatoeba.org/en/audio/download/1")).toBe(false);
    expect(isAllowedUpstream("not a url")).toBe(false);
  });

  it("content type is always audio, never HTML", () => {
    expect(audioContentType("audio/mpeg", "https://x/y")).toBe("audio/mpeg");
    expect(audioContentType("text/html", "https://upload.wikimedia.org/a.wav")).toBe("audio/wav");
    expect(audioContentType(null, "https://tatoeba.org/en/audio/download/1")).toBe("audio/mpeg");
  });

  it("route is manifest-only and play buttons use the proxy, no TTS", () => {
    const route = readFileSync("app/api/audio/[id]/route.ts", "utf8");
    expect(route).toContain("recordingByProxyId");
    expect(route).not.toMatch(/searchParams\.get\(["']url/);
    const btn = readFileSync("components/StreetListening.tsx", "utf8");
    expect(btn).toContain("proxyUrlFor");
    expect(btn).not.toContain("el.src = current.url");
    for (const f of ["lib/audio-proxy.ts", "lib/shadowing.ts", "components/StreetShadowing.tsx"]) {
      const src = readFileSync(f, "utf8");
      expect(src, f).not.toMatch(/speechSynthesis|SpeechSynthesisUtterance|SpeechRecognition/);
    }
    const sw = readFileSync("public/sw.js", "utf8");
    expect(sw).toContain("/api/audio/");
    expect(sw).toContain("206");
    expect(sw).not.toContain('url.hostname === "upload.wikimedia.org"');
  });
});

describe("shadowing conversations", () => {
  it("entretien + work scripts at A1/A2/B1, distinct per level", () => {
    const stats = shadowStats();
    expect(stats.scripts).toBeGreaterThanOrEqual(30);
    for (const area of ["entretien", "work"] as const) {
      const ids = new Set<string>();
      for (const level of ["A1", "A2", "B1"] as const) {
        const list = scriptsFor(area, level);
        expect(list.length, `${area} ${level}`).toBeGreaterThanOrEqual(5);
        for (const s of list) {
          expect(ids.has(s.id)).toBe(false);
          ids.add(s.id);
          expect(youLines(s).length).toBeGreaterThanOrEqual(3);
          for (const line of youLines(s)) {
            expect(line.keywords.length).toBeGreaterThanOrEqual(2);
            expect(line.noteDarija.length).toBeGreaterThan(0);
            // pure Darija: no Latin letters in Darija fields
            expect(line.noteDarija).not.toMatch(/[A-Za-z]/);
          }
          expect(s.titleDarija).not.toMatch(/[A-Za-z]/);
          expect(s.contextDarija).not.toMatch(/[A-Za-z]/);
        }
      }
    }
  });

  it("priority interviews exist: manutentionnaire + cantinier at every level", () => {
    for (const topic of ["manutentionnaire", "cantinier"]) {
      for (const level of ["A1", "A2", "B1"] as const) {
        const found = shadowScripts.filter(
          (s) => s.topic === topic && s.level === level && s.area === "entretien",
        );
        expect(found.length, `${topic} ${level}`).toBe(1);
      }
    }
    const allFr = shadowScripts.flatMap((s) => s.lines.map((l) => l.fr)).join(" ");
    for (const needle of ["genoux", "dos droit", "transpalette", "HACCP",
      "allergies", "ponctuel", "temps partiel", "montrez-moi"]) {
      expect(allFr).toContain(needle);
    }
  });

  it("keyword check, chunks and duration feedback work", () => {
    const s = scriptsFor("entretien", "A2")[0];
    const line = youLines(s)[0];
    const full = checkKeywords(line.fr, line);
    expect(full.ok).toBe(true);
    const empty = checkKeywords("bonjour", line);
    expect(empty.ok).toBe(false);
    expect(empty.missing.length).toBeGreaterThan(0);
    expect(chunkLine(line.fr).join(" ").length).toBeGreaterThan(0);
    expect(durationVerdict(0.5, line)).toBe("too-short");
    expect(durationVerdict(60, line)).toBe("too-long");
  });

  it("own-voice recording is local only, deletable, permission-honest", () => {
    const comp = readFileSync("components/StreetShadowing.tsx", "utf8")
      + readFileSync("components/VoiceRecorder.tsx", "utf8");
    expect(comp).toContain("MediaRecorder");
    expect(comp).toContain("getUserMedia");
    expect(comp).toContain("revokeObjectURL");
    expect(comp).not.toMatch(/fetch\(|XMLHttpRequest|sendBeacon/);
    const street = readFileSync("components/Street.tsx", "utf8");
    expect(street).toContain("StreetShadowing");
    expect(street).toContain('"shadowing"');
  });
});

describe("full priority interviews", () => {
  it("manutentionnaire-full and cantinier-full cover start to finish", () => {
    for (const topic of ["manutentionnaire-full", "cantinier-full"]) {
      const found = shadowScripts.filter((x) => x.topic === topic);
      expect(found.length, topic).toBe(1);
      expect(youLines(found[0]).length).toBeGreaterThanOrEqual(14);
      const fr = found[0].lines.map((l) => l.fr).join(" ");
      for (const needle of ["Présentez-vous", "documents", "question", "disponib", "salaire", "faible"]) {
        expect(fr.toLowerCase()).toContain(needle.toLowerCase());
      }
    }
    expect(shadowBranches.length).toBeGreaterThanOrEqual(8);
    for (const b of shadowBranches) {
      expect(b.keywords.length).toBeGreaterThanOrEqual(3);
      expect(b.noteDarija).not.toMatch(/[A-Za-z]/);
    }
    const comp = readFileSync("components/StreetShadowing.tsx", "utf8")
      + readFileSync("components/VoiceRecorder.tsx", "utf8");
    // Redesigned 2026-12-25: one simple hear-and-repeat screen for
    // every script (full interviews included), branches kept at end.
    expect(comp).toContain("سمع وعاود");
    expect(comp).toContain("branchesFor");
  });
});
