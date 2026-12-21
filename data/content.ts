import type { Category, RawCategory, Word } from "../lib/types";
import { vocabA } from "./vocab-a";
import { vocabB } from "./vocab-b";
import { vocabC } from "./vocab-c";
import { vocabD } from "./vocab-d";
import { definitionsFr } from "./definitions-fr";
import { levelVocab, type PackLevel } from "./vocab-levels";
import { cvVocab } from "./vocab-cv";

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
  { id: "salutations", titleFr: "Salutations & politesse", titleDarija: "Salam w l'adab", titleEn: "Greetings & politeness", emoji: "👋", color: "#178A4C", dark: "#1E9E57" },
  { id: "presentation", titleFr: "Se présenter", titleDarija: "Nqaddem rassi", titleEn: "Introducing yourself", emoji: "🙋", color: "#12809A", dark: "#2596A6" },
  { id: "routine", titleFr: "Routine quotidienne", titleDarija: "Routine dyal kol nhar", titleEn: "Daily routine", emoji: "⏰", color: "#B45309", dark: "#B45309" },
  { id: "nombres", titleFr: "Nombres & temps", titleDarija: "Ar9am w lwa9t", titleEn: "Numbers & time", emoji: "🔢", color: "#9A7200", dark: "#9A7200" },
  { id: "calendrier", titleFr: "Calendrier & dates", titleDarija: "Calendrier w ttawarikh", titleEn: "Calendar & dates", emoji: "📅", color: "#8338EC", dark: "#6A28C9" },
  { id: "famille", titleFr: "Famille & gens", titleDarija: "L3a2ila w nnass", titleEn: "Family & people", emoji: "👨‍👩‍👧", color: "#D63A3A", dark: "#E04E4E" },
  { id: "emotions", titleFr: "Émotions & caractère", titleDarija: "Lmacha3ir w chchakhsiya", titleEn: "Emotions & character", emoji: "😊", color: "#C2185B", dark: "#E04E85" },
  { id: "nourriture", titleFr: "Nourriture & boissons", titleDarija: "Lmakla w chrab", titleEn: "Food & drinks", emoji: "🍎", color: "#C75B12", dark: "#E06E24" },
  { id: "restaurant", titleFr: "Au café & restaurant", titleDarija: "F l9ahwa w resto", titleEn: "At the café & restaurant", emoji: "☕", color: "#B5651D", dark: "#8F4E14" },
  { id: "maison", titleFr: "Maison & objets", titleDarija: "Ddar w l7wayej", titleEn: "Home & objects", emoji: "🏠", color: "#7C5CBF", dark: "#5F43A0" },
  { id: "technologie", titleFr: "Technologie & internet", titleDarija: "Technologia w internet", titleEn: "Technology & internet", emoji: "📱", color: "#4361EE", dark: "#2F4BC4" },
  { id: "ville", titleFr: "Ville & directions", titleDarija: "Lmdina w tri9", titleEn: "City & directions", emoji: "🗺️", color: "#2563EB", dark: "#2F74D6" },
  { id: "urgence", titleFr: "Urgences & papiers", titleDarija: "Ttawari2 w lwra9", titleEn: "Emergencies & paperwork", emoji: "🚨", color: "#D90429", dark: "#B00321" },
  { id: "transport", titleFr: "Transport & voyage", titleDarija: "Transport w safar", titleEn: "Transport & travel", emoji: "🚆", color: "#0F766E", dark: "#008F83" },
  { id: "shopping", titleFr: "Shopping & argent", titleDarija: "T9addya w lflouss", titleEn: "Shopping & money", emoji: "🛍️", color: "#C2187A", dark: "#C93A92" },
  { id: "quantites", titleFr: "Quantités & mesures", titleDarija: "Lkammiyat w l9iyas", titleEn: "Quantities & measures", emoji: "⚖️", color: "#0F766E", dark: "#1F7A6E" },
  { id: "vetements", titleFr: "Vêtements & couleurs", titleDarija: "L7wayej w lalwan", titleEn: "Clothes & colors", emoji: "👕", color: "#9B5DE5", dark: "#7A3FC4" },
  { id: "corps", titleFr: "Corps & santé", titleDarija: "Ljism w sse7a", titleEn: "Body & health", emoji: "🩺", color: "#C2185B", dark: "#C92C52" },
  { id: "travail", titleFr: "Travail & école", titleDarija: "Lkhedma w lmadrasa", titleEn: "Work & school", emoji: "💼", color: "#118AB2", dark: "#0B6B8A" },
  { id: "professions", titleFr: "Professions & métiers", titleDarija: "Lmihan w l7iraf", titleEn: "Professions & jobs", emoji: "👷", color: "#B45309", dark: "#D96A00" },
  { id: "meteo", titleFr: "Météo & saisons", titleDarija: "Ljaw w lfossoul", titleEn: "Weather & seasons", emoji: "🌦️", color: "#047857", dark: "#04A87D" },
  { id: "loisirs", titleFr: "Loisirs & sport", titleDarija: "Lhoubayat w sport", titleEn: "Hobbies & sport", emoji: "⚽", color: "#9A7200", dark: "#9A7200" },
  { id: "animaux", titleFr: "Animaux & nature", titleDarija: "L7ayawanat w tabi3a", titleEn: "Animals & nature", emoji: "🦁", color: "#4D7C0F", dark: "#6BA31B" },
  { id: "verbes", titleFr: "Verbes essentiels", titleDarija: "Af3al mohimma", titleEn: "Essential verbs", emoji: "🏃", color: "#C62F3B", dark: "#D63A3F" },
  { id: "mots-utiles", titleFr: "Adjectifs & mots utiles", titleDarija: "Sifat w kalemat nafi3a", titleEn: "Adjectives & useful words", emoji: "🧩", color: "#6A4C93", dark: "#513874" },
];

const rawById = new Map<string, RawCategory>();
for (const raw of [...vocabA, ...vocabB, ...vocabC, ...vocabD]) rawById.set(raw.id, raw);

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
    definitionFr: definitionsFr[t[0]] ?? "",
  }));
  // A2/B1/B2 real-life packs appended into their categories (level-tagged).
  for (const lvl of ["A2", "B1", "B2"] as PackLevel[]) {
    levelVocab[lvl]
      .filter((w) => w.categoryId === meta.id)
      .forEach((w, i) => {
        words.push({
          id: `lvl-${lvl.toLowerCase()}:${meta.id}:${i}`,
          categoryId: meta.id,
          fr: w.fr, darija: w.darija, english: w.english,
          exampleFr: w.exampleFr, exampleEn: w.exampleEn,
          definitionFr: w.definitionFr, level: lvl,
        });
      });
  }
  // CV-based job words (pâtisserie, livreur, plonge, hôtel nuit, polyvalent)
  if (meta.id === "travail") {
    cvVocab.forEach((w, i) => {
      words.push({
        id: `cv:${w.role}:${i}`, categoryId: meta.id,
        fr: w.fr, darija: w.darija, english: w.english,
        exampleFr: w.exampleFr, exampleEn: w.exampleEn,
        definitionFr: w.definitionFr, level: "A2",
      });
    });
  }
  return { ...meta, words };
});

export const allWords: Word[] = categories.flatMap((c) => c.words);
export const wordById = new Map(allWords.map((w) => [w.id, w]));
export const categoryById = new Map(categories.map((c) => [c.id, c]));
export const totalWords = allWords.length;
