/**
 * Same-origin proxy for verified real-human recordings.
 *
 * Why: playing the cross-origin Tatoeba "download" endpoint directly
 * from an <audio> element is unreliable (attachment-style response,
 * redirects, and the service worker intercepting cross-origin range
 * requests and failing to cache partial 206 responses). The app now
 * streams recordings through /api/audio/{id} on its own origin.
 *
 * Safety: this is NOT an open proxy. Only ids derived from the
 * verified manifest (data/audio-manifest.ts) resolve, and the
 * upstream URL always comes from the manifest entry itself — never
 * from the request. No audio files are committed or bulk-downloaded;
 * one recording streams per tap.
 */
import { REAL_RECORDINGS, type RealRecording } from "../data/audio-manifest";

/** Stable proxy id for a manifest recording: t<id> Tatoeba, l<index> Lingua Libre. */
export function recordingProxyId(rec: RealRecording): string | null {
  if (rec.source === "tatoeba") {
    const m = rec.url.match(/\/audio\/download\/(\d+)$/);
    return m ? `t${m[1]}` : null;
  }
  const idx = REAL_RECORDINGS.indexOf(rec);
  return idx >= 0 ? `l${idx}` : null;
}

/** Same-origin playback URL for a verified recording, or null. */
export function proxyUrlFor(rec: RealRecording): string | null {
  const id = recordingProxyId(rec);
  return id ? `/api/audio/${id}` : null;
}

const byProxyId = new Map<string, RealRecording>();
for (const rec of REAL_RECORDINGS) {
  const id = recordingProxyId(rec);
  if (id && !byProxyId.has(id)) byProxyId.set(id, rec);
}

/** Allowlist lookup: only manifest recordings resolve. */
export function recordingByProxyId(id: string): RealRecording | null {
  if (!/^[tl]\d{1,10}$/.test(id)) return null;
  return byProxyId.get(id) ?? null;
}

export function allProxyIds(): string[] {
  return [...byProxyId.keys()];
}

/**
 * Upstream candidates for a manifest recording, in order.
 * Tatoeba: the API file route (/v1/audios/{id}/file, plural) first,
 * then the website download route stored in the manifest.
 */
export function upstreamUrls(rec: RealRecording): string[] {
  if (rec.source === "tatoeba") {
    const m = rec.url.match(/\/audio\/download\/(\d+)$/);
    const urls = m ? [`https://api.tatoeba.org/v1/audios/${m[1]}/file`] : [];
    urls.push(rec.url);
    return urls;
  }
  return [rec.url];
}

const ALLOWED_HOSTS = new Set(["api.tatoeba.org", "tatoeba.org", "upload.wikimedia.org"]);

/** Defence in depth: upstream must stay on an allowlisted host over https. */
export function isAllowedUpstream(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === "https:" && ALLOWED_HOSTS.has(u.hostname);
  } catch {
    return false;
  }
}

/** Audio content type from upstream header / file extension, never HTML. */
export function audioContentType(upstreamType: string | null, url: string): string {
  const t = (upstreamType ?? "").split(";")[0].trim().toLowerCase();
  if (t.startsWith("audio/")) return t;
  if (/\.wav($|\?)/i.test(url)) return "audio/wav";
  if (/\.ogg($|\?)/i.test(url)) return "audio/ogg";
  if (/\.mp3($|\?)/i.test(url)) return "audio/mpeg";
  // Tatoeba sentence recordings are MP3.
  return "audio/mpeg";
}
