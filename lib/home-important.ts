import type { HelpLang } from "./types";
import { pick as L } from "./i18n";

/**
 * «مهم دابا» — the important-now shortcuts pinned on the home page.
 * Each entry is one tap to an exact destination, never to a hub the
 * learner then has to dig through. Only the exact interview
 * script remains on home (2026-12-27, learner request).
 */
export type StreetTarget =
  | { name: "day-audio" }
  | { name: "story-audio" }
  | { name: "listening" };

export interface HomeImportantEntry {
  id: string;
  /** view name handed to the home onOpen */
  view: string;
  /** exact destination id when the entry is specific */
  targetId?: string;
  streetTarget: StreetTarget;
  /** ?go=oral&mode=… value that opens this exact destination */
  deepLinkMode: string;
  title: (lang: HelpLang) => string;
  meta: (lang: HelpLang) => string;
}

export const HOME_IMPORTANT: HomeImportantEntry[] = [
  {
    id: "day-audio",
    view: "day-audio",
    streetTarget: { name: "day-audio" },
    deepLinkMode: "day-audio",
    title: (lang) => L(lang, "جمل المقابلة بصوتي", "Interview sentences in my voice", "Mes phrases d'entretien, avec ma voix"),
    meta: (lang) => L(lang, "جمل المقابلة بالضبط، قراهم وسجلهم بصوتك، بلا كتابة", "Exact interview sentences, read and record them in your voice", "Les phrases exactes de l'entretien, lis-les et enregistre-les avec ta voix"),
  },
];

export function streetTargetForDeepLinkMode(mode: string | null | undefined): StreetTarget | null {
  const entry = HOME_IMPORTANT.find((e) => e.deepLinkMode === mode);
  if (entry) return entry.streetTarget;
  // Removed from home only; old deep links still resolve.
  if (mode === "story-audio") return { name: "story-audio" };
  if (mode === "listening") return { name: "listening" };
  return null;
}
