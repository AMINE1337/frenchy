import type { HelpLang } from "./types";
import { pick as L } from "./i18n";

/**
 * «مهم دابا» — the important-now shortcuts pinned on the home page.
 * Each entry is one tap to an exact destination inside the street
 * section (a mode, or one exact shadowing script by topic), never to
 * a hub the learner then has to dig through.
 */
export type StreetTarget =
  | { name: "story-audio" }
  | { name: "hands-free" }
  | { name: "listening" }
  | { name: "shadowing"; topic?: string };

export interface HomeImportantEntry {
  id: string;
  /** view name handed to the home onOpen */
  view: string;
  /** exact destination id (shadowing topic) when the entry is specific */
  targetId?: string;
  streetTarget: StreetTarget;
  /** ?go=oral&mode=… value that opens this exact destination */
  deepLinkMode: string;
  title: (lang: HelpLang) => string;
  meta: (lang: HelpLang) => string;
}

export const HOME_IMPORTANT: HomeImportantEntry[] = [
  {
    id: "story-audio",
    view: "story-audio",
    streetTarget: { name: "story-audio" },
    deepLinkMode: "story-audio",
    title: (lang) => L(lang, "قصة بصوت حقيقي", "Story in a real voice", "Histoire en vraie voix"),
    meta: (lang) => L(lang, "سمع وعاود في السماعات، بلا ما تلمس التيليفون", "Listen and repeat in earbuds, no touching the phone", "Écoute et répète aux écouteurs, sans toucher le téléphone"),
  },
  {
    id: "story-interview-day",
    view: "street-shadow-script",
    targetId: "story-interview-day",
    streetTarget: { name: "shadowing", topic: "story-interview-day" },
    deepLinkMode: "story-interview-day",
    title: (lang) => L(lang, "قصة نهار المقابلة", "Story of interview day", "Histoire du jour de l'entretien"),
    meta: (lang) => L(lang, "من الخروج من الدار حتى توقيع العقد، فصل بعد فصل، سمع وعاود وسجل صوتك", "Leaving home to signing, chapter by chapter, hear repeat record", "De la maison à la signature, chapitre par chapitre"),
  },
  {
    id: "hands-free",
    view: "street-hands-free",
    streetTarget: { name: "hands-free" },
    deepLinkMode: "hands-free",
    title: (lang) => L(lang, "وضع السماعات", "Earbuds mode, hands free", "Mode écouteurs, mains libres"),
    meta: (lang) => L(lang, "حكاية كاملة حوالي ثلاثين دقيقة، كليكي مرة وحدة وسمع وعاود في الطريق", "Tap once, then listen and repeat on the road, no touching", "Un toucher, puis écoute et répète en route"),
  },
  {
    id: "manutentionnaire-tour-full",
    view: "street-shadow-script",
    targetId: "manutentionnaire-tour-full",
    streetTarget: { name: "shadowing", topic: "manutentionnaire-tour-full" },
    deepLinkMode: "manutentionnaire-tour-full",
    title: (lang) => L(lang, "جولة المستودع", "Warehouse tour and 15-day mission", "Visite de l'entrepôt et mission de quinze jours"),
    meta: (lang) => L(lang, "جولة كاملة وعقد خمسة عشر يوما، بلا كتابة، جاوب بصوتك أولا", "Full tour plus 15-day contract, answer aloud first", "Visite complète et contrat de quinze jours, réponds d'abord"),
  },
  {
    id: "manutentionnaire-full",
    view: "street-shadow-script",
    targetId: "manutentionnaire-full",
    streetTarget: { name: "shadowing", topic: "manutentionnaire-full" },
    deepLinkMode: "manutentionnaire-full",
    title: (lang) => L(lang, "مقابلة عامل مناولة كاملة", "Full manutentionnaire interview", "Entretien manutentionnaire complet"),
    meta: (lang) => L(lang, "اثنان وثلاثون سؤالا، بلا كتابة، جاوب بصوتك قبل ما تشوف الجواب", "32 questions, answer aloud before seeing the model", "32 questions, réponds avant de voir le modèle"),
  },
  {
    id: "cantinier-full",
    view: "street-shadow-script",
    targetId: "cantinier-full",
    streetTarget: { name: "shadowing", topic: "cantinier-full" },
    deepLinkMode: "cantinier-full",
    title: (lang) => L(lang, "مقابلة مطعم مدرسي كاملة", "Full school canteen interview", "Entretien cantine scolaire complet"),
    meta: (lang) => L(lang, "اثنان وثلاثون سؤالا، بلا كتابة، جاوب بصوتك قبل ما تشوف الجواب", "32 questions, answer aloud before seeing the model", "32 questions, réponds avant de voir le modèle"),
  },
  {
    id: "listening",
    view: "street-listening",
    streetTarget: { name: "listening" },
    deepLinkMode: "listening",
    title: (lang) => L(lang, "السمع بصوت حقيقي", "Listening, real voices", "Écoute, vraies voix"),
    meta: (lang) => L(lang, "أصوات ناس حقيقيين، ماشي آلة، وبلا كتابة", "Real human voices, not a machine", "De vraies voix humaines, pas une machine"),
  },
  {
    id: "shadowing",
    view: "street-shadowing",
    streetTarget: { name: "shadowing" },
    deepLinkMode: "shadowing",
    title: (lang) => L(lang, "عاود مع الصوت", "Shadowing conversations", "Répète avec la voix"),
    meta: (lang) => L(lang, "محادثات مقابلة الخدمة والخدمة، سطر بسطر بصوتك، بلا كتابة", "Interview and work conversations, line by line in your voice", "Conversations d'entretien et de travail, ligne par ligne"),
  },
];

export function streetTargetForDeepLinkMode(mode: string | null | undefined): StreetTarget | null {
  const entry = HOME_IMPORTANT.find((e) => e.deepLinkMode === mode);
  return entry ? entry.streetTarget : null;
}
