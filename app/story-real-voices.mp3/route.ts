/**
 * قصة بصوت حقيقي — serves the rendered real-voice story MP3.
 *
 * The audio is stored as base64 text chunks in data/ (a binary
 * public/ file cannot ship through text-only snapshot pushes),
 * decoded once here on the server and served same-origin as
 * audio/mpeg with real Range 206 responses, so the native player
 * can seek, download and keep playing with the screen locked.
 * Player src stays "/story-real-voices.mp3".
 */
import { STORY_AUDIO_B64_CHUNKS } from "../../data/story-audio-data";

export const runtime = "nodejs";
// Dynamic so Range requests always hit the 206 logic below;
// cache-control still lets browser/CDN cache the immutable bytes.
export const dynamic = "force-dynamic";

let cached: Uint8Array<ArrayBuffer> | null = null;

function audioBytes(): Uint8Array<ArrayBuffer> {
  if (!cached) {
    cached = new Uint8Array(
      Buffer.from(STORY_AUDIO_B64_CHUNKS.join(""), "base64"),
    );
  }
  return cached;
}

function handle(req: Request, headOnly: boolean): Response {
  const buf = audioBytes();
  const headers = new Headers({
    "content-type": "audio/mpeg",
    "accept-ranges": "bytes",
    "cache-control": "public, max-age=31536000, immutable",
    "content-disposition": 'inline; filename="frenchy-story-real-voices.mp3"',
  });
  const range = req.headers.get("range");
  const m = range?.match(/^bytes=(\d*)-(\d*)$/);
  if (m && (m[1] || m[2])) {
    const start = m[1]
      ? Number(m[1])
      : Math.max(0, buf.length - Number(m[2]));
    const end =
      m[1] && m[2] ? Math.min(buf.length - 1, Number(m[2])) : buf.length - 1;
    if (start > end || start >= buf.length) {
      headers.set("content-range", `bytes */${buf.length}`);
      headers.set("content-length", "0");
      return new Response(null, { status: 416, headers });
    }
    const slice = buf.subarray(start, end + 1);
    headers.set("content-length", String(slice.length));
    headers.set("content-range", `bytes ${start}-${end}/${buf.length}`);
    return new Response(headOnly ? null : slice, { status: 206, headers });
  }
  headers.set("content-length", String(buf.length));
  return new Response(headOnly ? null : buf, { status: 200, headers });
}

export function GET(req: Request): Response {
  return handle(req, false);
}

export function HEAD(req: Request): Response {
  return handle(req, true);
}
