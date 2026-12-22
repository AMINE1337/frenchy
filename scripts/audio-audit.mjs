#!/usr/bin/env node
/**
 * audio-audit.mjs — audit REAL human French recordings for frenchy.
 *
 * No TTS / synthetic voice is ever accepted. Two free sources only:
 *   1. Tatoeba  (api.tatoeba.org) — sentence recordings by human speakers.
 *      A phrase target is accepted only when a Tatoeba sentence's text
 *      matches the target after normalization (case / punctuation /
 *      apostrophes / hyphens). NOTE: the API's `download_url`
 *      (https://api.tatoeba.org/v1/audio/{id}/file) currently returns 404;
 *      the working file route is https://tatoeba.org/en/audio/download/{id}.
 *      This script verifies the API URL first and falls back to the working
 *      route first, storing only a URL that actually served audio bytes.
 *   2. Lingua Libre on Wikimedia Commons — single-word (and very short
 *      phrase) pronunciations, filename `LL-Q150 (fra)-<Speaker>-<word>.wav`.
 *      Accepted only on an exact filename-suffix match `-<word>.wav`.
 *
 * Licences: only CC BY / CC BY-SA / CC0 / public domain are kept.
 * CC BY-NC recordings are skipped (counted), as are recordings with an
 * empty/unknown licence. Every kept URL is verified with a range GET
 * (status 200/206 and content-type audio/* or application/octet-stream).
 *
 * Sample (deterministic, evenly spaced, A1/A2 preferred):
 *   - data/street.ts       streetRows safe+street forms (register != understand)
 *   - data/street-deep.ts  rows safe+street forms        (register != understand)
 *   - data/vocab-*.ts      single-token headwords (article stripped)
 * If exact phrase matching is low (<35%) or the total is small, extra
 * verified Tatoeba sentences are added by searching street-category
 * keywords; their `text` is the actual sentence recorded. Extras are NOT
 * counted in the audited sample (see sampleNote in the manifest).
 *
 * Usage: node scripts/audio-audit.mjs [--dry-sample] [--limit N] [--no-extras]
 *        node scripts/audio-audit.mjs --topup [--target-total N]
 *        (--topup keeps already-verified manifest entries, drops any that
 *         fail the local filename/licence rules, and adds Tatoeba extras
 *         only — useful after a provider rate-limit stop.)
 * Output: data/audio-manifest.ts  (+ JSON summary on stdout)
 * Politeness: concurrency <= 4, small delay per request, one retry.
 * A 429 from a provider stops further requests to that provider.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const UA = "frenchy-audio-audit/1.0 (local learning-app audit; contact: repo AMINE1337/frenchy)";
const args = process.argv.slice(2);
const DRY = args.includes("--dry-sample");
const NO_EXTRAS = args.includes("--no-extras");
const LIMIT = (() => { const i = args.indexOf("--limit"); return i >= 0 ? Number(args[i + 1]) : Infinity; })();

/* ---------------- normalization ---------------- */
export function normalize(text) {
  return String(text)
    .toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .replace(/[-‐-―]/g, " ")
    .replace(/[.!?…:,;«»"()[\]{}*_/\\|<>+=~^%$#@]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
const words = (t) => normalize(t).split(" ").filter(Boolean);

/* ---------------- extraction from data files ---------------- */
function quotedFields(line) {
  const out = [];
  const re = /"((?:[^"\\]|\\.)*)"/g;
  let m;
  while ((m = re.exec(line))) { try { out.push(JSON.parse(`"${m[1]}"`)); } catch { out.push(m[1]); } }
  return out;
}
function readLines(rel) { return readFileSync(join(ROOT, rel), "utf8").split("\n"); }

function streetTargets() {
  const a1 = [], a2 = [];
  for (const line of readLines("data/street.ts")) {
    if (!/^\s*\["/.test(line)) continue;
    const f = quotedFields(line);
    if (f.length !== 10) continue;
    const [, safe, street, register, , , , , , level] = f;
    if (register === "understand" || (level !== "A1" && level !== "A2")) continue;
    (level === "A1" ? a1 : a2).push(
      { text: safe, kind: "phrase", origin: `street.ts ${level} safe` },
      { text: street, kind: "phrase", origin: `street.ts ${level} street` },
    );
  }
  return { a1, a2 };
}
function streetDeepTargets() {
  const a1 = [], a2 = [];
  for (const line of readLines("data/street-deep.ts")) {
    if (!/^\s*\["/.test(line)) continue;
    const f = quotedFields(line);
    if (f.length !== 15) continue;
    const [, level, register, , safe, street] = f;
    if (register === "understand" || (level !== "A1" && level !== "A2")) continue;
    (level === "A1" ? a1 : a2).push(
      { text: safe, kind: "phrase", origin: `street-deep.ts ${level} safe` },
      { text: street, kind: "phrase", origin: `street-deep.ts ${level} street` },
    );
  }
  return { a1, a2 };
}
function headword(raw) {
  let w = raw.trim().replace(/\s*\([^)]*\)\s*$/, "").split("/")[0].trim();
  w = w.replace(/[.!?…]+$/, "").trim();
  let prev;
  do { prev = w; w = w.replace(/^(le|la|les|un|une|des|du|au|aux|de la|de l'|l')\s+/i, "").replace(/^l'/i, ""); } while (w !== prev);
  return w.trim();
}
function vocabTargets() {
  const perFile = [];
  for (const rel of ["data/vocab-a.ts", "data/vocab-b.ts", "data/vocab-c.ts", "data/vocab-d.ts"]) {
    const list = [];
    for (const line of readLines(rel)) {
      if (!/^\s*\["/.test(line)) continue;
      const f = quotedFields(line);
      if (f.length !== 5) continue;
      list.push({ text: headword(f[0]), kind: "word", origin: rel });
    }
    perFile.push(list);
  }
  { // vocab-cv.ts: w(role, fr, ...) — fr is the 2nd argument
    const list = [];
    for (const line of readLines("data/vocab-cv.ts")) {
      const m = line.match(/w\("([^"]+)",\s*"([^"]+)"/);
      if (m) list.push({ text: headword(m[2]), kind: "word", origin: "data/vocab-cv.ts" });
    }
    perFile.push(list);
  }
  { // vocab-levels.ts: A2 pack only, rows [categoryId, fr, ...]
    const list = []; let inA2 = false;
    for (const line of readLines("data/vocab-levels.ts")) {
      if (/^const a2/.test(line)) inA2 = true;
      else if (/^const (b1|b2)/.test(line)) inA2 = false;
      if (!inA2 || !/^\s*\["/.test(line)) continue;
      const f = quotedFields(line);
      if (f.length === 7) list.push({ text: headword(f[1]), kind: "word", origin: "data/vocab-levels.ts (A2)" });
    }
    perFile.push(list);
  }
  // keep single-token headwords only; interleave files round-robin
  const clean = perFile.map((l) => l.filter((t) =>
    /^[^\s]+$/.test(t.text) && t.text.length >= 2 && /[a-zàâäéèêëîïôöùûüÿçœæ]/i.test(t.text) && !/\d/.test(t.text)));
  const out = [];
  for (let i = 0; clean.some((l) => i < l.length); i++)
    for (const l of clean) if (i < l.length) out.push(l[i]);
  return out;
}
function pickEvenly(list, n) {
  if (list.length <= n) return [...list];
  const out = [], seen = new Set();
  for (let i = 0; i < n; i++) {
    const idx = Math.floor((i + 0.5) * list.length / n);
    if (!seen.has(idx)) { seen.add(idx); out.push(list[idx]); }
  }
  return out;
}
function pickForms(list, n) { // half safe, half street (lists alternate safe/street)
  const safe = list.filter((t) => t.origin.endsWith(" safe"));
  const street = list.filter((t) => t.origin.endsWith(" street"));
  return [...pickEvenly(safe, Math.ceil(n / 2)), ...pickEvenly(street, Math.floor(n / 2))];
}
function buildSample() {
  const s = streetTargets(), d = streetDeepTargets(), v = vocabTargets();
  const raw = [
    ...pickForms(s.a1, 42), ...pickForms(s.a2, 28),   // 70 street phrases
    ...pickForms(d.a1, 16), ...pickForms(d.a2, 24),   // 40 street-deep phrases
    ...pickEvenly(v, 90),                              // 90 vocab words
  ];
  const seen = new Set(), sample = [];
  for (const t of raw) {
    const n = normalize(t.text);
    if (!n || seen.has(n)) continue;
    seen.add(n); sample.push({ ...t, normalized: n });
  }
  return { sample, pools: { streetA1: s.a1.length, streetA2: s.a2.length, deepA1: d.a1.length, deepA2: d.a2.length, vocabWords: v.length } };
}

/* ---------------- HTTP helpers ---------------- */
const stopped = new Set(); // providers that returned 429
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function fetchRetry(url, opts = {}, provider = "") {
  for (let attempt = 0; attempt < 2; attempt++) {
    if (provider && stopped.has(provider)) throw new Error(`provider-stopped:${provider}`);
    try {
      const res = await fetch(url, { ...opts, headers: { "User-Agent": UA, ...(opts.headers || {}) }, signal: AbortSignal.timeout(25000) });
      if (res.status === 429) { stopped.add(provider); throw new Error(`429 from ${provider}`); }
      if (res.status >= 500 && attempt === 0) { await sleep(1500); continue; }
      return res;
    } catch (e) {
      if (attempt === 0 && !String(e.message).startsWith("429") && !String(e.message).startsWith("provider-stopped")) { await sleep(1200); continue; }
      throw e;
    }
  }
}
let commonsChain = Promise.resolve(), commonsLastStart = 0;
function paceCommons(fn) { // Wikimedia etiquette: serial, >=800ms apart
  const run = commonsChain.then(async () => {
    const wait = commonsLastStart + 800 - Date.now();
    if (wait > 0) await sleep(wait);
    commonsLastStart = Date.now();
    return fn();
  });
  commonsChain = run.catch(() => {});
  return run;
}
async function fetchJson(url, provider) {
  if (provider === "commons") return paceCommons(() => fetchJson(url, ""));
  const res = await fetchRetry(url, { headers: { Accept: "application/json" } }, provider);
  if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
  return res.json();
}
/** Verify a URL really serves audio: range GET, 200/206, audio/* or octet-stream. */
const verifyCache = new Map();
async function verifyAudio(url, provider) {
  if (verifyCache.has(url)) return verifyCache.get(url);
  let ok = false, detail = "";
  try {
    const res = await fetchRetry(url, { headers: { Range: "bytes=0-1023" } }, provider);
    const ct = (res.headers.get("content-type") || "").toLowerCase();
    ok = (res.status === 200 || res.status === 206) && (ct.startsWith("audio/") || ct.includes("octet-stream"));
    detail = `${res.status} ${ct}`;
    try { await res.body?.cancel(); } catch { /* ignore */ }
  } catch (e) { detail = String(e.message); }
  verifyCache.set(url, { ok, detail });
  return { ok, detail };
}
async function pool(items, size, fn) {
  const results = new Array(items.length); let next = 0;
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, async () => {
    while (next < items.length) { const i = next++; results[i] = await fn(items[i], i); await sleep(120); }
  }));
  return results;
}

/* ---------------- licences ---------------- */
const isNc = (lic) => /\bNC\b|noncommercial|non-commercial/i.test(lic || "");
const licenceAllowed = (lic) => {
  if (!lic || isNc(lic)) return false;
  return /^CC BY(-SA)?\b/i.test(lic) || /^CC0\b/i.test(lic) || /public domain/i.test(lic);
};
function ccLicenceUrl(lic) {
  const m = String(lic).match(/^CC (BY(?:-SA)?)(?: (\d\.\d))?(?: ([A-Z]{2}))?/i);
  if (/^CC0/i.test(lic)) return "https://creativecommons.org/publicdomain/zero/1.0/";
  if (!m) return undefined;
  return `https://creativecommons.org/licenses/${m[1].toLowerCase()}/${m[2] || "4.0"}/`;
}

/* ---------------- Tatoeba ---------------- */
const stats = { verifyFailed: 0, verifyFailures: [], errors: [] };
const skippedNcIds = new Set(), skippedUnknownIds = new Set();
const skippedNcCount = () => skippedNcIds.size;
const skippedUnknownCount = () => skippedUnknownIds.size;
async function tatoebaSearch(q) {
  const url = "https://api.tatoeba.org/v1/sentences?" + new URLSearchParams({
    lang: "fra", q, sort: "relevance", include: "audios", has_audio: "yes",
  });
  const json = await fetchJson(url, "tatoeba");
  return Array.isArray(json.data) ? json.data : [];
}
/** Pick first allowed-licence audio of a sentence; count NC/unknown skips. */
function pickTatoebaAudio(sentence) {
  for (const a of sentence.audios || []) {
    if (isNc(a.license)) { skippedNcIds.add(`tatoeba:${a.id}`); continue; }
    if (!licenceAllowed(a.license)) { skippedUnknownIds.add(`tatoeba:${a.id}`); continue; }
    return a;
  }
  return null;
}
async function tatoebaRecording(sentence) {
  const audio = pickTatoebaAudio(sentence);
  if (!audio) return null;
  // download_url 404s at audit time; try the working route first, API URL as fallback.
  const candidates = [`https://tatoeba.org/en/audio/download/${audio.id}`, audio.download_url].filter(Boolean);
  for (const url of [...new Set(candidates)]) {
    const v = await verifyAudio(url, "tatoeba");
    if (v.ok) return {
      text: sentence.text, normalized: normalize(sentence.text), source: "tatoeba",
      url, pageUrl: `https://tatoeba.org/en/sentences/show/${sentence.id}`,
      speaker: audio.author || undefined, licence: audio.license,
      licenceUrl: ccLicenceUrl(audio.license),
    };
  }
  stats.verifyFailed++; stats.verifyFailures.push(sentence.text);
  return null;
}
async function tatoebaExact(target) {
  const q = target.text.replace(/[.!?…]+$/, "").trim();
  const sentences = await tatoebaSearch(q);
  for (const s of sentences) {
    if (normalize(s.text) !== target.normalized) continue;
    const rec = await tatoebaRecording(s);
    if (rec) return rec;
  }
  return null;
}

/* ---------------- Lingua Libre / Commons ---------------- */
const stripHtml = (h) => String(h || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
/**
 * Exact LL filename match: LL-Q150 (fra)-<Speaker>-<word>.wav.
 * A bare "-<word>.wav" suffix is NOT enough: "…-faire_du_lèche-vitrine.wav"
 * records a phrase, not the word "vitrine". The speaker part (everything
 * before the final -<word>) must contain no "_" (LL joins phrase words with
 * underscores) and its last hyphen segment must look like a username
 * (starts uppercase/digit), not a lowercase French word.
 */
function linguaLibreFileMatches(file, word) {
  const prefix = "LL-Q150 (fra)-", suffix = `-${word}.wav`;
  if (!file.startsWith(prefix) || !file.toLowerCase().endsWith(suffix.toLowerCase())) return false;
  const speakerPart = file.slice(prefix.length, file.length - suffix.length);
  if (!speakerPart || speakerPart.includes("_")) return false;
  const last = speakerPart.split("-").pop();
  return /^[A-ZÀ-Þ0-9]/.test(last);
}
async function commonsExact(target) {
  const word = target.text.trim();
  const search = "https://commons.wikimedia.org/w/api.php?" + new URLSearchParams({
    action: "query", format: "json", list: "search", srnamespace: "6", srlimit: "10",
    srsearch: `intitle:"LL-Q150" intitle:${word}`,
  });
  const found = await fetchJson(search, "commons");
  const titles = (found.query?.search || []).map((x) => x.title)
    .filter((t) => linguaLibreFileMatches(t.replace(/^File:/, ""), word));
  if (!titles.length) return null;
  const infoUrl = "https://commons.wikimedia.org/w/api.php?" + new URLSearchParams({
    action: "query", format: "json", prop: "imageinfo", iiprop: "url|extmetadata|mime",
    titles: titles.slice(0, 10).join("|"),
  });
  const info = await fetchJson(infoUrl, "commons");
  const pages = Object.values(info.query?.pages || {}).filter((p) => p.imageinfo?.length);
  // deterministic order: as returned by search ranking
  pages.sort((a, b) => titles.indexOf(a.title) - titles.indexOf(b.title));
  for (const page of pages) {
    const ii = page.imageinfo[0], meta = ii.extmetadata || {};
    const licence = meta.LicenseShortName?.value || "";
    if (isNc(licence)) { skippedNcIds.add(`commons:${page.title}`); continue; }
    if (!licenceAllowed(licence)) { skippedUnknownIds.add(`commons:${page.title}`); continue; }
    const url = String(ii.url).split("?")[0];
    const v = await verifyAudio(url, "commons");
    if (!v.ok) { stats.verifyFailed++; stats.verifyFailures.push(page.title); continue; }
    const file = page.title.replace(/^File:/, "");
    const speakerFromName = file.slice("LL-Q150 (fra)-".length, file.length - word.length - 5); // strip -<word>.wav
    const artist = stripHtml(meta.Artist?.value);
    const speaker = (artist.match(/Speaker:\s*([^;]+?)(?:\s+Recorder:|$)/)?.[1] || speakerFromName || "").trim() || undefined;
    return {
      text: word, normalized: normalize(word), source: "lingua-libre",
      url, pageUrl: ii.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title.replace(/ /g, "_"))}`,
      speaker, licence, licenceUrl: meta.LicenseUrl?.value || ccLicenceUrl(licence),
    };
  }
  return null;
}

/* ---------------- audit one target ---------------- */
async function auditTarget(target) {
  try {
    const n = words(target.text).length;
    let rec = null;
    if (target.kind === "word" || n === 1) {
      rec = await commonsExact(target);
      if (!rec) rec = await tatoebaExact(target);
    } else {
      rec = await tatoebaExact(target);
      if (!rec && n <= 3) rec = await commonsExact(target); // exact -<phrase>.wav only
    }
    return { target, rec };
  } catch (e) {
    stats.errors.push(`${target.text}: ${e.message}`);
    return { target, rec: null, error: String(e.message) };
  }
}

/* ---------------- extra useful sentences (only if needed) ---------------- */
const EXTRA_KEYWORDS = ["travail", "train", "gare", "argent", "téléphone", "ami", "maison",
  "manger", "rendez-vous", "merci", "pardon", "demain", "matin", "famille", "école",
  "bus", "prix", "chambre", "cuisine", "bonjour", "français", "apprendre", "comprendre",
  "parler", "acheter", "payer", "attendre", "partir", "arriver", "rentrer", "dormir",
  "boire", "café", "pain", "rue", "ville", "soir", "semaine", "combien", "comment",
  "pourquoi", "je voudrais", "je cherche", "je veux", "je peux", "excusez-moi",
  "s'il vous plaît", "au revoir", "bonne journée", "à demain", "d'accord"];
const CORPUS_NAMES = /\b(tom|boston|mary|john|alice|bob|paris|france|marie|pierre)\b/i;
const EXTRA_BLOCKLIST = /\b(mourir|mort|déteste|tuer|guerre)\b/i; // not useful daily-life listening
function usefulSentence(text, keyword) {
  const n = words(text).length;
  if (n < 3 || n > 8 || /\d/.test(text) || CORPUS_NAMES.test(text) || EXTRA_BLOCKLIST.test(text)) return false;
  if (!/[.?!]$/.test(text.trim())) return false;
  // proper noun after the first word -> corpus-specific, skip
  if (text.trim().split(/\s+/).slice(1).some((w) => /^[A-ZÀ-Þ]/.test(w))) return false;
  return ` ${normalize(text)} `.includes(` ${normalize(keyword)} `) ||
    normalize(text).startsWith(`${normalize(keyword)} `);
}
function nearDuplicate(text, existingTexts) {
  const a = new Set(words(text));
  for (const other of existingTexts) {
    const b = new Set(words(other));
    const inter = [...a].filter((w) => b.has(w)).length;
    if (inter / Math.max(a.size, b.size) >= 0.65) return true;
  }
  return false;
}
async function extraSentences(existingRecordings, cap = 70) {
  const existingNormalized = new Set(existingRecordings.map((r) => r.normalized));
  const existingTexts = existingRecordings.map((r) => r.text);
  const extras = [];
  await pool(EXTRA_KEYWORDS, 4, async (kw) => {
    if (extras.length >= cap) return;
    try {
      const sentences = (await tatoebaSearch(kw))
        .filter((s) => usefulSentence(s.text, kw) && !existingNormalized.has(normalize(s.text)))
        .sort((a, b) => words(a.text).length - words(b.text).length);
      let added = 0;
      for (const s of sentences) {
        if (added >= 4 || extras.length >= cap) break;
        if (existingNormalized.has(normalize(s.text)) || nearDuplicate(s.text, existingTexts)) continue;
        const rec = await tatoebaRecording(s);
        if (rec) {
          existingNormalized.add(rec.normalized); existingTexts.push(rec.text);
          extras.push(rec); added++;
        }
      }
    } catch (e) { stats.errors.push(`extra ${kw}: ${e.message}`); }
  });
  return extras;
}

/* ---------------- manifest generation ---------------- */
function manifestTs(recordings, coverage) {
  const header = `// GENERATED by scripts/audio-audit.mjs on ${new Date().toISOString().slice(0, 10)} — do not edit by hand.
// Real human recordings only (no TTS): Tatoeba sentence audio + Lingua Libre
// (Wikimedia Commons) pronunciations. Every URL was verified to serve audio.
// Licences are CC BY / CC BY-SA / CC0 only (CC BY-NC was skipped): keep the
// speaker + licence + pageUrl attribution wherever a recording is played.
// Note: Tatoeba's API download_url (api.tatoeba.org/v1/audio/{id}/file)
// returned 404 at audit time, so tatoeba urls use the working
// tatoeba.org/en/audio/download/{id} route.
`;
  const body = recordings.map((r) => `  ${JSON.stringify(r)},`).join("\n");
  return `${header}
export interface RealRecording {
  text: string;
  normalized: string;
  source: "tatoeba" | "lingua-libre";
  url: string;
  pageUrl: string;
  speaker?: string;
  licence: string;
  licenceUrl?: string;
}

export const REAL_RECORDINGS: RealRecording[] = [
${body}
];

export const AUDIO_COVERAGE = ${JSON.stringify(coverage, null, 2)};
`;
}


/* ---------------- top-up mode ----------------
 * Keeps already-verified entries from data/audio-manifest.ts, drops any
 * that fail today's local rules (invalid LL filename, NC licence, or
 * corpus-specific extra sentence with a proper name / digits), then adds
 * quality-filtered Tatoeba keyword extras until --target-total is reached.
 * Makes NO Commons requests, so it is safe after a Commons 429 stop. */
async function topup() {
  const targetTotal = (() => { const i = args.indexOf("--target-total"); return i >= 0 ? Number(args[i + 1]) : 70; })();
  const src = readFileSync(join(ROOT, "data/audio-manifest.ts"), "utf8");
  const existing = src.split("\n").filter((l) => /^\s+\{"/.test(l))
    .map((l) => JSON.parse(l.trim().replace(/,$/, "")));
  const audited = Number(src.match(/"audited": (\d+)/)?.[1] || 0);
  const oldSkippedNc = Number(src.match(/"skippedNc": (\d+)/)?.[1] || 0);
  const noteMatch = src.match(/(\d+) matched a verified recording \([\d.]+%; phrases (\d+)\/(\d+) = ([\d.]+)%\)/);
  let sampleFound = Number(noteMatch?.[1] || 0);
  let phraseFound = Number(noteMatch?.[2] || 0);
  const phraseAudited = Number(noteMatch?.[3] || 0);
  const dropped = [];
  const kept = existing.filter((r) => {
    let drop = null;
    if (isNc(r.licence) || !licenceAllowed(r.licence)) drop = "licence";
    else if (r.source === "lingua-libre") {
      const file = decodeURIComponent(r.pageUrl.split("/").pop() || "")
        .replace(/^File:/, "").replace(/_/g, " ");
      if (!linguaLibreFileMatches(file, r.text)) drop = "ll-filename";
    } else if (CORPUS_NAMES.test(r.text) || EXTRA_BLOCKLIST.test(r.text) || /\d/.test(r.text)) drop = "corpus-extra";
    if (drop) {
      dropped.push({ text: r.text, reason: drop });
      if (drop === "ll-filename") { // was a sample match
        sampleFound = Math.max(0, sampleFound - 1);
        if (words(r.text).length > 1) phraseFound = Math.max(0, phraseFound - 1);
      }
      return false;
    }
    return true;
  });
  const cap = Math.max(0, targetTotal - kept.length);
  console.error(`topup: existing=${existing.length} kept=${kept.length} dropped=${dropped.length} adding up to ${cap} extras`);
  const extras = cap ? await extraSentences(kept, cap) : [];
  const recordings = [...kept, ...extras]
    .sort((a, b) => a.normalized.localeCompare(b.normalized, "fr") || a.source.localeCompare(b.source));
  const tatoeba = recordings.filter((r) => r.source === "tatoeba").length;
  const linguaLibre = recordings.filter((r) => r.source === "lingua-libre").length;
  const licences = {};
  for (const r of recordings) licences[r.licence] = (licences[r.licence] || 0) + 1;
  const pct = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : 0);
  const totalExtras = Math.max(0, recordings.length - sampleFound);
  const coverage = {
    audited,
    found: recordings.length,
    tatoeba,
    linguaLibre,
    skippedNc: oldSkippedNc,
    sampleNote:
      `Sample of ${audited} targets (street.ts + street-deep.ts A1/A2 safe/street phrases, ` +
      `vocab-*.ts single-word headwords): ${sampleFound} matched a verified recording ` +
      `(${pct(sampleFound, audited)}%; phrases ${phraseFound}/${phraseAudited} = ${pct(phraseFound, phraseAudited)}%). ` +
      `Exact-match coverage is low mainly because most Tatoeba audio is CC BY-NC (skipped) ` +
      `and Commons rate-limited (429) the word audit, so word coverage is a lower bound; ` +
      `rerun scripts/audio-audit.mjs later for a full Commons pass. ` +
      `${totalExtras} extra verified Tatoeba sentences from street-category keywords are included ` +
      `(text = actual sentence; in REAL_RECORDINGS/found, not in audited). ` +
      `Real human recordings only, no TTS; every URL verified (range GET, audio content-type).`,
  };
  writeFileSync(join(ROOT, "data/audio-manifest.ts"), manifestTs(recordings, coverage));
  console.log(JSON.stringify({
    mode: "topup", audited, sampleFound, samplePct: pct(sampleFound, audited),
    phrases: { audited: phraseAudited, found: phraseFound, pct: pct(phraseFound, phraseAudited) },
    dropped, extrasAdded: extras.length, totalExtras, manifestTotal: recordings.length,
    tatoeba, linguaLibre, licences, skippedNc: coverage.skippedNc,
    skippedNcThisScan: skippedNcCount(), skippedUnknownThisScan: skippedUnknownCount(),
    verifyFailed: stats.verifyFailed, verifyFailures: stats.verifyFailures,
    stoppedProviders: [...stopped], errors: stats.errors.slice(0, 20), errorCount: stats.errors.length,
  }, null, 2));
}

/* ---------------- main ---------------- */
if (args.includes("--topup")) { await topup(); process.exit(0); }
const { sample, pools } = buildSample();
const targets = sample.slice(0, LIMIT);
console.error(`pools=${JSON.stringify(pools)} sample=${sample.length} auditing=${targets.length}`);
if (DRY) {
  for (const t of targets) console.log(`${t.kind}\t${t.origin}\t${t.text}`);
  process.exit(0);
}
const interleaved = [];
{
  const ph = targets.filter((t) => t.kind === "phrase"), wd = targets.filter((t) => t.kind !== "phrase");
  for (let i = 0; i < Math.max(ph.length, wd.length); i++) { if (ph[i]) interleaved.push(ph[i]); if (wd[i]) interleaved.push(wd[i]); }
}
const results = await pool(interleaved, 4, auditTarget);
const byNormalized = new Map();
let sampleFound = 0;
const perOrigin = {};
for (const { target, rec } of results) {
  const key = target.origin.replace(/ (safe|street)$/, "");
  perOrigin[key] ??= { audited: 0, found: 0 };
  perOrigin[key].audited++;
  if (rec) {
    sampleFound++; perOrigin[key].found++;
    if (!byNormalized.has(rec.normalized)) byNormalized.set(rec.normalized, rec);
  }
}
const phraseResults = results.filter((r) => r.target.kind === "phrase");
const phraseFound = phraseResults.filter((r) => r.rec).length;
const phraseRate = phraseResults.length ? phraseFound / phraseResults.length : 0;

let extras = [];
if (!NO_EXTRAS && (phraseRate < 0.35 || byNormalized.size < 70)) {
  console.error(`phrase match ${(phraseRate * 100).toFixed(1)}% / total ${byNormalized.size} -> adding keyword extras`);
  extras = await extraSentences([...byNormalized.values()]);
  for (const r of extras) if (!byNormalized.has(r.normalized)) byNormalized.set(r.normalized, r);
}
const recordings = [...byNormalized.values()]
  .sort((a, b) => a.normalized.localeCompare(b.normalized, "fr") || a.source.localeCompare(b.source));
const tatoeba = recordings.filter((r) => r.source === "tatoeba").length;
const linguaLibre = recordings.filter((r) => r.source === "lingua-libre").length;
const licences = {};
for (const r of recordings) licences[r.licence] = (licences[r.licence] || 0) + 1;
const pct = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : 0);
const coverage = {
  audited: targets.length,
  found: recordings.length,
  tatoeba,
  linguaLibre,
  skippedNc: skippedNcCount(),
  sampleNote:
    `Sample of ${targets.length} targets (street.ts + street-deep.ts A1/A2 safe/street phrases, ` +
    `vocab-*.ts single-word headwords): ${sampleFound} matched a verified recording ` +
    `(${pct(sampleFound, targets.length)}%; phrases ${phraseFound}/${phraseResults.length} = ${pct(phraseFound, phraseResults.length)}%). ` +
    (extras.length
      ? `Phrase match was low, so ${extras.length} extra verified Tatoeba sentences from street-category keywords were added (text = actual sentence); they are in REAL_RECORDINGS/found but not in audited. `
      : NO_EXTRAS ? `Keyword extras disabled for this run. ` : `No keyword extras were needed. `) +
    `CC BY-NC recordings skipped: ${skippedNcCount()} distinct; unknown/empty licence skipped: ${skippedUnknownCount()} distinct. ` +
    `Real human recordings only, no TTS; every URL verified (range GET, audio content-type).`,
};
writeFileSync(join(ROOT, "data/audio-manifest.ts"), manifestTs(recordings, coverage));
console.log(JSON.stringify({
  pools, audited: targets.length, sampleFound, samplePct: pct(sampleFound, targets.length),
  phrases: { audited: phraseResults.length, found: phraseFound, pct: pct(phraseFound, phraseResults.length) },
  words: { audited: targets.length - phraseResults.length, found: sampleFound - phraseFound, pct: pct(sampleFound - phraseFound, targets.length - phraseResults.length) },
  perOrigin, extras: extras.length, manifestTotal: recordings.length,
  tatoeba, linguaLibre, licences, skippedNc: skippedNcCount(),
  skippedUnknownLicence: stats.skippedUnknownLicence, verifyFailed: stats.verifyFailed,
  stoppedProviders: [...stopped], errors: stats.errors.slice(0, 20), errorCount: stats.errors.length,
}, null, 2));
