// Local-only persistence (v1). localStorage is used for simplicity; the spec's
// IndexedDB upgrade can swap this module without touching the UI.

import type { HelpLang } from "./types";

export interface SavedPhrase {
  id: string;
  fr: string; // may be "" = "À compléter"
  meaning: string; // intent in Darija / Arabizi / English
  source: "scene" | "mine";
  createdAt: number;
}

export interface Progress {
  sessionsDone: number;
  attempts: number;
  hintsUsed: number;
  meaningReached: number;
  targetUsed: number;
  lastSessionAt: number | null;
}

const KEYS = {
  lang: "frenchy:lang",
  phrases: "frenchy:phrases",
  progress: "frenchy:progress",
};

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage full / private mode: the app keeps working in-memory
  }
}

export const loadLang = (): HelpLang => read<HelpLang>(KEYS.lang, "arabizi");
export const saveLang = (lang: HelpLang) => write(KEYS.lang, lang);

export const loadPhrases = (): SavedPhrase[] => read<SavedPhrase[]>(KEYS.phrases, []);
export const savePhrases = (p: SavedPhrase[]) => write(KEYS.phrases, p);

export const emptyProgress: Progress = {
  sessionsDone: 0,
  attempts: 0,
  hintsUsed: 0,
  meaningReached: 0,
  targetUsed: 0,
  lastSessionAt: null,
};
export const loadProgress = (): Progress => ({ ...emptyProgress, ...read(KEYS.progress, {}) });
export const saveProgress = (p: Progress) => write(KEYS.progress, p);
