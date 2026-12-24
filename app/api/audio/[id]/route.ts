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
      const res = await fetch(upstream, {
        method: headOnly ? "HEAD" : "GET",
        headers: {
          accept: "audio/*",
          ...(range && !headOnly ? { range } : {}),
          "user-agent": "frenchy real-audio proxy (attribution in app)",
        },
        redirect: "follow",
        signal: AbortSignal.timeout(15000),
      });
      lastStatus = res.status;
      if (!res.ok && res.status !== 206) continue;
      const type = audioContentType(res.headers.get("content-type"), upstream);
      const headers = new Headers({
        "content-type": type,
        // Recordings are immutable; let browser/CDN cache the stream.
        "cache-control": "public, max-age=86400, stale-while-revalidate=604800",
        "accept-ranges": res.headers.get("accept-ranges") ?? "bytes",
        "x-recording-source": rec.source,
        "x-recording-licence": rec.licence,
      });
      for (const h of ["content-length", "content-range", "etag", "last-modified"]) {
        const v = res.headers.get(h);
        if (v) headers.set(h, v);
      }
      return new Response(headOnly ? null : res.body, {
        status: res.status === 206 ? 206 : 200,
        headers,
      });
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
