import type { Category, RawCategory, Word } from "../lib/types";
import { vocabA } from "./vocab-a";
import { vocabB } from "./vocab-b";
import { vocabC } from "./vocab-c";

interface CategoryMeta {
  id: string;
  titleFr: string;
  titleDarija: string;
  titleEn: string;
  emoji: string;
  color: string;
  dark: string;
}

/** Learning-path order: greetings first, useful words last. */
export const categoryMeta: CategoryMeta[] = [
  { id: "salutations", titleFr: "Salutations & politesse", titleDarija: "Salam w l'adab", titleEn: "Greetings & politeness", emoji: "👋", color: "#2FBF71", dark: "#1E9E57" },
  { id: "presentation", titleFr: "Se présenter", titleDarija: "Nqaddem rassi", titleEn: "Introducing yourself", emoji: "🙋", color: "#3EC1D3", dark: "#2596A6" },
  { id: "nombres", titleFr: "Nombres & temps", titleDarija: "Ar9am w lwa9t", titleEn: "Numbers & time", emoji: "🔢", color: "#FFC93C", dark: "#E0A81E" },
  { id: "famille", titleFr: "Famille & gens", titleDarija: "L3a2ila w nnass", titleEn: "Family & people", emoji: "👨‍👩‍👧", color: "#FF6B6B", dark: "#E04E4E" },
  { id: "nourriture", titleFr: "Nourriture & boissons", titleDarija: "Lmakla w chrab", titleEn: "Food & drinks", emoji: "🍎", color: "#FF8C42", dark: "#E06E24" },
  { id: "restaurant", titleFr: "Au café & restaurant", titleDarija: "F l9ahwa w resto", titleEn: "At the café & restaurant", emoji: "☕", color: "#B5651D", dark: "#8F4E14" },
  { id: "maison", titleFr: "Maison & objets", titleDarija: "Ddar w l7wayej", titleEn: "Home & objects", emoji: "🏠", color: "#7C5CBF", dark: "#5F43A0" },
  { id: "ville", titleFr: "Ville & directions", titleDarija: "Lmdina w tri9", titleEn: "City & directions", emoji: "🗺️", color: "#4D96FF", dark: "#2F74D6" },
  { id: "transport", titleFr: "Transport & voyage", titleDarija: "Transport w safar", titleEn: "Transport & travel", emoji: "🚆", color: "#00B8A9", dark: "#008F83" },
  { id: "shopping", titleFr: "Shopping & argent", titleDarija: "T9addya w lflouss", titleEn: "Shopping & money", emoji: "🛍️", color: "#F15BB5", dark: "#C93A92" },
  { id: "vetements", titleFr: "Vêtements & couleurs", titleDarija: "L7wayej w lalwan", titleEn: "Clothes & colors", emoji: "👕", color: "#9B5DE5", dark: "#7A3FC4" },
  { id: "corps", titleFr: "Corps & santé", titleDarija: "Ljism w sse7a", titleEn: "Body & health", emoji: "🩺", color: "#EF476F", dark: "#C92C52" },
  { id: "travail", titleFr: "Travail & école", titleDarija: "Lkhedma w lmadrasa", titleEn: "Work & school", emoji: "💼", color: "#118AB2", dark: "#0B6B8A" },
  { id: "meteo", titleFr: "Météo & saisons", titleDarija: "Ljaw w lfossoul", titleEn: "Weather & seasons", emoji: "🌦️", color: "#06D6A0", dark: "#04A87D" },
  { id: "loisirs", titleFr: "Loisirs & sport", titleDarija: "Lhoubayat w sport", titleEn: "Hobbies & sport", emoji: "⚽", color: "#FFD166", dark: "#E0B13E" },
  { id: "animaux", titleFr: "Animaux & nature", titleDarija: "L7ayawanat w tabi3a", titleEn: "Animals & nature", emoji: "🦁", color: "#8AC926", dark: "#6BA31B" },
  { id: "verbes", titleFr: "Verbes essentiels", titleDarija: "Af3al mohimma", titleEn: "Essential verbs", emoji: "🏃", color: "#FF595E", dark: "#D63A3F" },
  { id: "mots-utiles", titleFr: "Adjectifs & mots utiles", titleDarija: "Sifat w kalemat nafi3a", titleEn: "Adjectives & useful words", emoji: "🧩", color: "#6A4C93", dark: "#513874" },
];

const rawById = new Map<string, RawCategory>();
for (const raw of [...vocabA, ...vocabB, ...vocabC]) rawById.set(raw.id, raw);

export const categories: Category[] = categoryMeta.map((meta) => {
  const raw = rawById.get(meta.id);
  const words: Word[] = (raw?.words ?? []).map((t, i) => ({
    id: `${meta.id}:${i}`,
    categoryId: meta.id,
    fr: t[0],
    darija: t[1],
    english: t[2],
    exampleFr: t[3],
    exampleEn: t[4],
  }));
  return { ...meta, words };
});

export const allWords: Word[] = categories.flatMap((c) => c.words);
export const wordById = new Map(allWords.map((w) => [w.id, w]));
export const categoryById = new Map(categories.map((c) => [c.id, c]));
export const totalWords = allWords.length;
