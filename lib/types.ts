export type HelpLang = "arabizi" | "darija" | "en";

export interface Localized {
  darija: string; // Arabic script (RTL)
  arabizi: string; // Darija in Latin letters
  en: string;
}

export function pick(text: Localized, lang: HelpLang): string {
  return lang === "darija" ? text.darija : lang === "en" ? text.en : text.arabizi;
}

export type Tense = "present" | "passe" | "futur";

export const TENSE_LABELS: Record<Tense, string> = {
  present: "Présent",
  passe: "Passé composé",
  futur: "Futur simple",
};
