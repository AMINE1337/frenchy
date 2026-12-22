/**
 * Street world — the game layer over فرنسية الشارع والعبارات.
 * Pure logic: Paris places on a winding road, today's quest giver,
 * buildings to enter. Presentation lives in components/StreetWorld.tsx.
 * Progress is derived from the existing path stages — nothing new stored.
 */
import type { ProgressState } from "./storage";
import { pathStageStates } from "./street-plan";

export type PlaceKind = "home" | "cafe" | "metro" | "work" | "bank" | "park" | "tower";
export type PlaceStatus = "done" | "current" | "locked";

export interface StreetPlace {
  id: string;
  kind: PlaceKind;
  /** pure Darija, Arabic script */
  nameDarija: string;
  nameEn: string;
  nameFr: string;
  /** position on the scene, percent */
  x: number;
  y: number;
  color: string;
  characterId: "lina" | "karim" | "sophie" | "yassine" | "nadia" | "leroy";
  /** what the character says when you arrive (pure Darija) */
  lineDarija: string;
  lineEn: string;
}

/** One place per path stage, in journey order, winding up the street. */
export const STREET_PLACES: StreetPlace[] = [
  { id: "houma", kind: "home", nameDarija: "الحومة", nameEn: "Your neighbourhood", nameFr: "Ton quartier",
    x: 14, y: 78, color: "#178A4C", characterId: "karim",
    lineDarija: "مرحبا بيك في الحومة. من هنا كتبدا الحكاية.",
    lineEn: "Welcome to the neighbourhood. The story starts here." },
  { id: "cafe-marche", kind: "cafe", nameDarija: "القهوة والسوق", nameEn: "Café & market", nameFr: "Café et marché",
    x: 38, y: 64, color: "#D97706", characterId: "lina",
    lineDarija: "يالاه نطلبو قهوة ونشريو من السوق بلا خوف.",
    lineEn: "Let's order a coffee and shop at the market, no fear." },
  { id: "metro", kind: "metro", nameDarija: "المحطة", nameEn: "The station", nameFr: "La station",
    x: 66, y: 72, color: "#12809A", characterId: "yassine",
    lineDarija: "المحطة عامرة، ولكن غادي نوصلو في الوقت.",
    lineEn: "The station is full, but we'll get there on time." },
  { id: "travail", kind: "work", nameDarija: "الخدمة", nameEn: "Work", nameFr: "Le travail",
    x: 84, y: 50, color: "#6A28C9", characterId: "sophie",
    lineDarija: "في الخدمة، الهضرة الواضحة هي كلشي.",
    lineEn: "At work, clear talking is everything." },
  { id: "banque", kind: "bank", nameDarija: "البنك والأوراق", nameEn: "Bank & papers", nameFr: "Banque et papiers",
    x: 58, y: 38, color: "#0B6B8A", characterId: "nadia",
    lineDarija: "الأوراق كتخوف غير من بعيد. قرب، وغادي تفهم.",
    lineEn: "Papers only look scary from far. Come closer, you'll understand." },
  { id: "amis", kind: "park", nameDarija: "مع الصحاب", nameEn: "With friends", nameFr: "Avec les amis",
    x: 30, y: 26, color: "#C2187A", characterId: "lina",
    lineDarija: "هنا كنضحكو وكنهضرو كيفما في الحقيقة.",
    lineEn: "Here we laugh and talk like in real life." },
  { id: "paris", kind: "tower", nameDarija: "باريس كاملة", nameEn: "All of Paris", nameFr: "Tout Paris",
    x: 72, y: 14, color: "#E11D63", characterId: "leroy",
    lineDarija: "باريس كاملة قدامك. وليتي واحد منها.",
    lineEn: "All of Paris in front of you. You belong here now." },
];

export interface PlaceState {
  place: StreetPlace;
  status: PlaceStatus;
  stageTitleDarija: string;
  stageDescDarija: string;
  unlockDarija: string;
}

export function streetWorldState(state: ProgressState): {
  places: PlaceState[];
  currentIndex: number;
  current: PlaceState;
  next: PlaceState | null;
  doneCount: number;
  pct: number;
} {
  const stages = pathStageStates(state);
  const places: PlaceState[] = STREET_PLACES.map((place, i) => {
    const st = stages[i];
    const status: PlaceStatus = st?.done ? "done" : st?.unlocked ? "current" : "locked";
    return {
      place,
      status,
      stageTitleDarija: st?.stage.titleDarija ?? place.nameDarija,
      stageDescDarija: st?.stage.descDarija ?? "",
      unlockDarija: st?.stage.unlockDarija ?? "",
    };
  });
  // exactly one current: the first not-done place (all done -> last stays current)
  let currentIndex = places.findIndex((p) => p.status !== "done");
  if (currentIndex === -1) currentIndex = places.length - 1;
  places.forEach((p, i) => {
    if (i === currentIndex && p.status === "locked") p.status = "current";
    else if (i > currentIndex && p.status === "current") p.status = "locked";
  });
  const doneCount = places.filter((p) => p.status === "done").length;
  return {
    places,
    currentIndex,
    current: places[currentIndex],
    next: places[currentIndex + 1] ?? null,
    doneCount,
    pct: Math.round((doneCount / places.length) * 100),
  };
}

/** Today's quest giver rotates deterministically by day. */
export const QUEST_GIVERS = ["lina", "karim", "sophie"] as const;
export type QuestGiver = (typeof QUEST_GIVERS)[number];

export const QUEST_LINES: Record<QuestGiver, { darija: string; en: string; fr: string }> = {
  lina: {
    darija: "عندي ليك مهمة اليوم. هضر معايا كيفما في الزنقة، بلا ما تخاف من الغلط.",
    en: "I have a mission for you today. Talk to me like in the street — don't fear mistakes.",
    fr: "J'ai une mission pour toi aujourd'hui. Parle-moi comme dans la rue.",
  },
  karim: {
    darija: "الحومة كاملة كتسول عليك. يالاه نخرجو ونهضرو مع الناس.",
    en: "The whole neighbourhood asks about you. Let's go out and talk to people.",
    fr: "Tout le quartier demande de tes nouvelles. On sort parler aux gens ?",
  },
  sophie: {
    darija: "الخدمة كتسناك. اليوم غادي تهضر بسرعة ووضوح، وأنا معاك.",
    en: "Work is waiting. Today you'll speak fast and clear, and I'm with you.",
    fr: "Le travail t'attend. Aujourd'hui, tu parles vite et clair.",
  },
};

export function questForDay(day: string): { giver: QuestGiver; line: (typeof QUEST_LINES)[QuestGiver]; rewardXp: number } {
  let h = 0;
  for (const ch of day) h = (h * 37 + ch.charCodeAt(0)) >>> 0;
  const giver = QUEST_GIVERS[h % QUEST_GIVERS.length];
  return { giver, line: QUEST_LINES[giver], rewardXp: 30 };
}

/** Buildings of the library quarter — every old tool lives behind a door. */
export type BuildingId = "library" | "market" | "cafe" | "school" | "arena" | "post";
export interface StreetBuilding {
  id: BuildingId;
  kind: "library" | "market" | "cafe" | "school" | "arena" | "post";
  nameDarija: string;
  nameEn: string;
  nameFr: string;
  /** one short line: what happens inside (pure Darija) */
  insideDarija: string;
  insideEn: string;
  color: string;
}

export const STREET_BUILDINGS: StreetBuilding[] = [
  { id: "library", kind: "library", nameDarija: "المكتبة", nameEn: "The library", nameFr: "La bibliothèque",
    insideDarija: "قصص طويلة كتقرأ كيفما الكتاب", insideEn: "Long stories, read like a book", color: "#6A28C9" },
  { id: "market", kind: "market", nameDarija: "السوق", nameEn: "The market", nameFr: "Le marché",
    insideDarija: "عبارات على حساب المكان والمقام", insideEn: "Phrases by place and register", color: "#D97706" },
  { id: "cafe", kind: "cafe", nameDarija: "القهوة", nameEn: "The café", nameFr: "Le café",
    insideDarija: "محاكاة ومحادثات مع الناس", insideEn: "Simulations and real dialogues", color: "#B45309" },
  { id: "school", kind: "school", nameDarija: "المدرسة", nameEn: "The school", nameFr: "L'école",
    insideDarija: "تدريب عميق على نقطة الضعف ديالك", insideEn: "Deep training on your weak point", color: "#12809A" },
  { id: "arena", kind: "arena", nameDarija: "ساحة التحدي", nameEn: "Challenge square", nameFr: "Place des défis",
    insideDarija: "تحديات سريعة ضد الوقت", insideEn: "Fast challenges against the clock", color: "#E11D63" },
  { id: "post", kind: "post", nameDarija: "البريد والمهمات", nameEn: "Post & missions", nameFr: "Poste et missions",
    insideDarija: "مهمات حقيقية برا في الزنقة", insideEn: "Real missions out in the street", color: "#178A4C" },
];
