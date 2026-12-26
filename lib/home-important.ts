import type { HelpLang } from "./types";
import { pick as L } from "./i18n";

/**
 * «مهم دابا» — the important-now shortcuts pinned on the home page.
 * Each entry is one tap to an exact destination, never to a hub the
 * learner then has to dig through. Shadowing was removed completely
 * (2026-12-26) — the first-person day audio, the real-voice story
 * and listening remain.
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
    title: (lang) => L(lang, "نهاري بصوتي", "My day, in my voice", "Ma journée, avec ma voix"),
    meta: (lang) => L(lang, "أنا اللي درت، عبارات قصار ومن بعد طوال شوية بشوية، سمع وعاود وانت غادي", "I did it, short sentences then longer and longer, listen and repeat while walking", "C'est moi qui l'ai fait, phrases courtes puis de plus en plus longues, écoute et répète en marchant"),
  },
  {
    id: "story-audio",
    view: "story-audio",
    streetTarget: { name: "story-audio" },
    deepLinkMode: "story-audio",
    title: (lang) => L(lang, "قصة بصوت حقيقي", "Story in a real voice", "Histoire en vraie voix"),
    meta: (lang) => L(lang, "سمع وعاود في السماعات، بلا ما تلمس التيليفون", "Listen and repeat in earbuds, no touching the phone", "Écoute et répète aux écouteurs, sans toucher le téléphone"),
  },
  {
    id: "listening",
    view: "street-listening",
    streetTarget: { name: "listening" },
    deepLinkMode: "listening",
    title: (lang) => L(lang, "السمع بصوت حقيقي", "Listening, real voices", "Écoute, vraies voix"),
    meta: (lang) => L(lang, "أصوات ناس حقيقيين، ماشي آلة، وبلا كتابة", "Real human voices, not a machine", "De vraies voix humaines, pas une machine"),
  },
];

export function streetTargetForDeepLinkMode(mode: string | null | undefined): StreetTarget | null {
  const entry = HOME_IMPORTANT.find((e) => e.deepLinkMode === mode);
  return entry ? entry.streetTarget : null;
}
