import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { REAL_RECORDINGS } from "../data/audio-manifest";
import {
  allProxyIds, audioContentType, isAllowedUpstream, proxyUrlFor,
  recordingByProxyId, recordingProxyId, upstreamUrls,
} from "../lib/audio-proxy";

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

