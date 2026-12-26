import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { GET, HEAD } from "../app/story-real-voices.mp3/route";
import { STORY_AUDIO } from "../data/story-audio";
import {
  STORY_AUDIO_B64_CHUNKS,
  STORY_AUDIO_SHA256,
} from "../data/story-audio-data";

const decoded = Buffer.from(STORY_AUDIO_B64_CHUNKS.join(""), "base64");
const req = (headers: Record<string, string> = {}) =>
  new Request("http://localhost/story-real-voices.mp3", { headers });

describe("story audio base64 chunks + route delivery", () => {
  it("chunks reconstruct the exact MP3 (size + sha256)", () => {
    expect(decoded.length).toBe(STORY_AUDIO.sizeBytes);
    expect(createHash("sha256").update(decoded).digest("hex")).toBe(
      STORY_AUDIO_SHA256,
    );
    expect(STORY_AUDIO_SHA256).toBe(
      "2e57ed789c4527e6f680be51bc5391eb0501e15c20e1fe2567100113d28d6e52",
    );
    // MP3 frame sync / ID3 sanity
    expect(decoded.subarray(0, 3).toString("latin1")).toMatch(/ID3|\xff\xfb/);
  });

  it("every chunk file is text and <500 KB for snapshot push", () => {
    const dir = new URL("../data/story-audio-chunks/", import.meta.url);
    const files = readdirSync(dir).filter((f) => f.endsWith(".ts")).sort();
    expect(files).toHaveLength(STORY_AUDIO_B64_CHUNKS.length);
    for (const f of files) {
      const url = new URL(f, dir);
      expect(statSync(url).size).toBeLessThan(500_000);
      const text = readFileSync(url, "utf8");
      // pure ASCII text, no binary bytes
      expect(/^[\x09\x0a\x0d\x20-\x7e]*$/.test(text)).toBe(true);
    }
  });

  it("no client code imports the chunks (audio stays server-only)", () => {
    for (const p of ["components/StoryAudio.tsx", "data/story-audio.ts"]) {
      const src = readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
      expect(src).not.toContain("story-audio-data");
      expect(src).not.toContain("story-audio-chunks");
    }
    expect(STORY_AUDIO.src).toBe("/story-real-voices.mp3");
  });

  it("GET serves full audio/mpeg with content-length", async () => {
    const res = GET(req());
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("audio/mpeg");
    expect(res.headers.get("accept-ranges")).toBe("bytes");
    expect(Number(res.headers.get("content-length"))).toBe(decoded.length);
    const body = Buffer.from(await res.arrayBuffer());
    expect(body.equals(decoded)).toBe(true);
  });

  it("Range requests answer real 206 with exact slice", async () => {
    const res = GET(req({ range: "bytes=0-1023" }));
    expect(res.status).toBe(206);
    expect(res.headers.get("content-range")).toBe(
      `bytes 0-1023/${decoded.length}`,
    );
    expect(res.headers.get("content-length")).toBe("1024");
    const body = Buffer.from(await res.arrayBuffer());
    expect(body.equals(decoded.subarray(0, 1024))).toBe(true);

    const mid = GET(req({ range: "bytes=1000000-1000999" }));
    expect(mid.status).toBe(206);
    expect(Buffer.from(await mid.arrayBuffer()).equals(
      decoded.subarray(1000000, 1001000),
    )).toBe(true);

    const suffix = GET(req({ range: "bytes=-512" }));
    expect(suffix.status).toBe(206);
    expect(suffix.headers.get("content-range")).toBe(
      `bytes ${decoded.length - 512}-${decoded.length - 1}/${decoded.length}`,
    );
    expect(Buffer.from(await suffix.arrayBuffer()).equals(
      decoded.subarray(decoded.length - 512),
    )).toBe(true);

    const open = GET(req({ range: `bytes=${decoded.length - 10}-` }));
    expect(open.status).toBe(206);
    expect((await open.arrayBuffer()).byteLength).toBe(10);
  });

  it("out-of-range is 416, HEAD has headers and no body", async () => {
    const bad = GET(req({ range: `bytes=${decoded.length + 1}-` }));
    expect(bad.status).toBe(416);
    expect(bad.headers.get("content-range")).toBe(`bytes */${decoded.length}`);

    const head = HEAD(req());
    expect(head.status).toBe(200);
    expect(Number(head.headers.get("content-length"))).toBe(decoded.length);
    expect((await head.arrayBuffer()).byteLength).toBe(0);
  });
});
