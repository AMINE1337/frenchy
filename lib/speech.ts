// Browser speech helpers. TTS is a placeholder for future original recordings
// (see README). Everything degrades gracefully when the APIs are missing.

export function ttsAvailable(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

function frenchVoice(): SpeechSynthesisVoice | undefined {
  if (!ttsAvailable()) return undefined;
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((v) => v.lang.toLowerCase().startsWith("fr-fr")) ??
    voices.find((v) => v.lang.toLowerCase().startsWith("fr"))
  );
}

/** Speak French text. rate < 1 = slower ("Plus lent"). */
export function speak(text: string, rate = 1): boolean {
  if (!ttsAvailable()) return false;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "fr-FR";
  u.rate = rate;
  const voice = frenchVoice();
  if (voice) u.voice = voice;
  window.speechSynthesis.speak(u);
  return true;
}

/** Split a sentence into speakable chunks, keeping word groups together. */
export function chunksOf(text: string): string[] {
  const clean = text.replace(/[.!?…]+$/g, "").trim();
  if (clean.includes("/")) return clean.split("/").map((s) => s.trim()).filter(Boolean);
  const words = clean.split(/\s+/);
  if (words.length <= 3) return [clean];
  const size = Math.ceil(words.length / Math.ceil(words.length / 3));
  const chunks: string[] = [];
  for (let i = 0; i < words.length; i += size) chunks.push(words.slice(i, i + size).join(" "));
  return chunks;
}

/** "Découper": play the sentence chunk by chunk, slowly, with small pauses. */
export function speakChunks(text: string): boolean {
  if (!ttsAvailable()) return false;
  window.speechSynthesis.cancel();
  const voice = frenchVoice();
  for (const chunk of chunksOf(text)) {
    const u = new SpeechSynthesisUtterance(chunk);
    u.lang = "fr-FR";
    u.rate = 0.72;
    if (voice) u.voice = voice;
    window.speechSynthesis.speak(u);
  }
  return true;
}

// --- Speech recognition (Web Speech API, Chromium-based browsers) ---

type RecognitionCtor = new () => {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

export function recognitionAvailable(): boolean {
  if (typeof window === "undefined") return false;
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.SpeechRecognition ?? w.webkitSpeechRecognition);
}

/**
 * Listen once in French. Resolves with the transcript, or rejects with a
 * short reason ("unavailable" | "denied" | "no-speech" | …).
 */
export function listenOnce(onState?: (listening: boolean) => void): Promise<string> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined") return reject(new Error("unavailable"));
    const w = window as unknown as Record<string, unknown>;
    const Ctor = (w.SpeechRecognition ?? w.webkitSpeechRecognition) as RecognitionCtor | undefined;
    if (!Ctor) return reject(new Error("unavailable"));
    const rec = new Ctor();
    rec.lang = "fr-FR";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    let settled = false;
    rec.onresult = (e) => {
      settled = true;
      onState?.(false);
      resolve(e.results[0][0].transcript);
    };
    rec.onerror = (e) => {
      if (!settled) {
        settled = true;
        onState?.(false);
        reject(new Error(e.error === "not-allowed" ? "denied" : e.error));
      }
    };
    rec.onend = () => {
      onState?.(false);
      if (!settled) {
        settled = true;
        reject(new Error("no-speech"));
      }
    };
    onState?.(true);
    try {
      rec.start();
    } catch {
      onState?.(false);
      reject(new Error("unavailable"));
    }
  });
}
