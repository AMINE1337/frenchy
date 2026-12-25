/**
 * Same-origin streaming proxy for verified real-human recordings.
 * Allowlist only: {id} must resolve to a manifest recording and the
 * upstream URL comes from the manifest, never from the request —
 * this cannot be used as an open proxy / SSRF hop.
 * No audio is stored here; one recording streams per tap.
 */
import {
  audioContentType, isAllowedUpstream, recordingByProxyId, upstreamUrls,
} from "../../../../lib/audio-proxy";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function handle(req: Request, id: string, headOnly: boolean): Promise<Response> {
  const rec = recordingByProxyId(id);
  if (!rec) {
    return Response.json({ error: "unknown recording" }, { status: 404 });
  }
  const range = req.headers.get("range");
  let lastStatus = 502;
  for (const upstream of upstreamUrls(rec)) {
    if (!isAllowedUpstream(upstream)) continue;
    try {
      // Buffer the (small) recording instead of streaming chunked:
      // iOS Safari refuses / stalls on chunked audio without
      // content-length, and upstream ignores Range. Buffering lets
      // us answer real 206 range requests with exact lengths.
      const res = await fetch(upstream, {
        method: "GET",
        headers: {
          accept: "audio/*",
          "user-agent": "frenchy real-audio proxy (attribution in app)",
        },
        redirect: "follow",
        signal: AbortSignal.timeout(15000),
      });
      lastStatus = res.status;
      if (!res.ok) continue;
      const type = audioContentType(res.headers.get("content-type"), upstream);
      const buf = new Uint8Array(await res.arrayBuffer());
      if (buf.length === 0) continue;
      const headers = new Headers({
        "content-type": type,
        // Recordings are immutable; let browser/CDN cache the stream.
        "cache-control": "public, max-age=86400, stale-while-revalidate=604800",
        "accept-ranges": "bytes",
        "x-recording-source": rec.source,
        "x-recording-licence": rec.licence,
      });
      const m = range?.match(/^bytes=(\d*)-(\d*)$/);
      if (m && !headOnly) {
        const start = m[1] ? Number(m[1]) : Math.max(0, buf.length - Number(m[2] || 0));
        const end = m[1] && m[2] ? Math.min(buf.length - 1, Number(m[2])) : buf.length - 1;
        if (start > end || start >= buf.length) {
          headers.set("content-range", `bytes */${buf.length}`);
          return new Response(null, { status: 416, headers });
        }
        const slice = buf.subarray(start, end + 1);
        headers.set("content-length", String(slice.length));
        headers.set("content-range", `bytes ${start}-${end}/${buf.length}`);
        return new Response(slice, { status: 206, headers });
      }
      headers.set("content-length", String(buf.length));
      return new Response(headOnly ? null : buf, { status: 200, headers });
    } catch {
      lastStatus = 502;
    }
  }
  return Response.json(
    { error: "recording unavailable upstream" },
    { status: lastStatus === 404 ? 404 : 502 },
  );
}

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  return handle(req, id, false);
}

export async function HEAD(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  return handle(req, id, true);
}
