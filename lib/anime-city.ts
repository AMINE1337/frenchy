import type { Category, HelpLang, Word } from "./types";
import { pick } from "./i18n";
import { darijaAr } from "./darija-ar";

/**
 * Anime City Adventure — shared arcade logic.
 *
 * Explore is a city of game districts. Marché, Caisse, Chess, Pont, Usine, Atelier and Café are
 * full objective games here; other districts honestly preview/route to the
 * existing section until their own full game is built. No speaking, typing,
 * self-grading or synthetic voice is used by the new games.
 */

export type AnimeDistrictStatus = "full" | "preview" | "locked";
export type AnimeScene =
  | "market" | "cash" | "farm" | "bridge" | "factory" | "atelier" | "cafe"
  | "night" | "sound" | "metro" | "theatre" | "book" | "agency" | "boss"
  | "radio" | "cards" | "lab" | "home" | "tournament" | "rescue" | "chess";

export interface AnimeDistrict {
  id: string;
  /** existing app view this district routes to */
  view: string;
  titleFr: string;
  titleDarija: string;
  titleEn: string;
  missionDarija: string;
  missionEn: string;
  missionFr: string;
  scene: AnimeScene;
  colors: [string, string, string];
  status: AnimeDistrictStatus;
  /** keys required when status is locked */
  keysRequired?: number;
  count?: string;
}

export const ANIME_DISTRICTS: AnimeDistrict[] = [
  { id: "echecs", view: "echecs", titleFr: "Club d'Échecs", titleDarija: "نادي الشطرنج", titleEn: "Chess Club", missionDarija: "ألغاز شطرنج حقيقية بالفرنسية", missionEn: "Real chess puzzles in French", missionFr: "Échec et mat en 1 ou 2 coups", scene: "chess", colors: ["#f5d76e", "#8e44ad", "#12082e"], status: "full", count: "12" },
  { id: "marche", view: "marche", titleFr: "Marché Anime", titleDarija: "السوق", titleEn: "Anime Market", missionDarija: "عطي لكل زبون الكلمة الصحيحة", missionEn: "Give each customer the right word", missionFr: "Donne le bon mot à chaque client", scene: "market", colors: ["#ff5d8f", "#ffb347", "#221133"], status: "preview", count: "1445" },
  { id: "caisse", view: "caisse", titleFr: "Caisse Express", titleDarija: "الكيس", titleEn: "Express Checkout", missionDarija: "خلّص، رجّع الصرف، وما تفوّتش التران", missionEn: "Pay, give change, catch the train", missionFr: "Paie, rends la monnaie, attrape le train", scene: "cash", colors: ["#00c2ff", "#7c4dff", "#101a3a"], status: "preview" },
  { id: "ferme", view: "verbs", titleFr: "Ferme des Verbes", titleDarija: "مزرعة الأفعال", titleEn: "Verb Farm", missionDarija: "خمسة أفعال، سيناريو، ومن بعد الحفلة", missionEn: "Five verbs, a scenario, then the festival", missionFr: "Cinq verbes, un scénario, puis la fête", scene: "farm", colors: ["#38d977", "#ffd166", "#12351f"], status: "full", count: "30" },
  { id: "pont", view: "pont", titleFr: "Pont Néon", titleDarija: "قنطرة القواعد", titleEn: "Neon Bridge", missionDarija: "بني القنطرة بالقواعد الصحيحة", missionEn: "Build the bridge with correct grammar", missionFr: "Construis le pont avec la bonne grammaire", scene: "bridge", colors: ["#4cc9f0", "#4361ee", "#111133"], status: "full", count: "62" },
  { id: "usine", view: "usine", titleFr: "Usine des Temps", titleDarija: "معمل الأزمنة", titleEn: "Tense Factory", missionDarija: "صاوب صيغة الفعل قبل ما توصل للماكينة", missionEn: "Build the verb form before the machine", missionFr: "Fabrique la forme avant la machine", scene: "factory", colors: ["#f72585", "#7209b7", "#1b1035"], status: "full", count: "131" },
  { id: "atelier", view: "atelier", titleFr: "Atelier Style", titleDarija: "ورشة الوصف", titleEn: "Style Atelier", missionDarija: "وصف الشخصيات بالصفة الصحيحة", missionEn: "Describe characters with the right adjective", missionFr: "Décris les personnages avec le bon adjectif", scene: "atelier", colors: ["#ff8fab", "#c77dff", "#2b123d"], status: "full", count: "162" },
  { id: "cafe", view: "oral", titleFr: "Café des Expressions", titleDarija: "قهوة العبارات", titleEn: "Expression Café", missionDarija: "اختار الجواب الطبيعي في القهوة", missionEn: "Choose the natural café reply", missionFr: "Choisis la réponse naturelle au café", scene: "cafe", colors: ["#ffb703", "#fb8500", "#2d1600"], status: "preview", count: "504" },
  { id: "grammaire-biblio", view: "grammar", titleFr: "Bibliothèque Grammaire", titleDarija: "مكتبة القواعد", titleEn: "Grammar Library", missionDarija: "الدروس كاملة للمراجعة", missionEn: "Full lessons for review", missionFr: "Toutes les leçons à revoir", scene: "book", colors: ["#577590", "#43aa8b", "#10202d"], status: "preview", count: "62" },
  { id: "adjectifs-biblio", view: "adjectives", titleFr: "Bibliothèque Adjectifs", titleDarija: "مكتبة الصفات", titleEn: "Adjective Library", missionDarija: "جميع الصفات والاتفاق", missionEn: "All adjectives and agreement", missionFr: "Tous les adjectifs et l'accord", scene: "book", colors: ["#577590", "#43aa8b", "#10202d"], status: "preview", count: "162" },
  { id: "oral-biblio", view: "oral", titleFr: "Bibliothèque Orale", titleDarija: "مكتبة الهضرة", titleEn: "Oral Library", missionDarija: "العبارات والكلام الطبيعي", missionEn: "Chunks and natural speech", missionFr: "Expressions et français oral", scene: "book", colors: ["#577590", "#43aa8b", "#10202d"], status: "preview", count: "504" },
  { id: "nuit", view: "oral", titleFr: "Quartier de Nuit", titleDarija: "حي الليل", titleEn: "Night Quarter", missionDarija: "فرّق بين الآمن وكلام الشارع والفهم غير", missionEn: "Tell safe, street and understand-only apart", missionFr: "Distingue sûr, rue et à comprendre seulement", scene: "night", colors: ["#7209b7", "#3a0ca3", "#0b0620"], status: "preview", count: "997" },
  { id: "sons", view: "pronunciation", titleFr: "Serrure des Sons", titleDarija: "قفل الأصوات", titleEn: "Sound Lock", missionDarija: "حلّ الأبواب بنفس الصوت", missionEn: "Open doors with the same sound", missionFr: "Ouvre les portes avec le même son", scene: "sound", colors: ["#06d6a0", "#118ab2", "#062a33"], status: "preview" },
  { id: "metro", view: "reading", titleFr: "Métro des Lettres", titleDarija: "ميترو الحروف", titleEn: "Letter Metro", missionDarija: "سافر بالكلمة من محطة لمحطة", missionEn: "Route each word station by station", missionFr: "Fais voyager le mot de station en station", scene: "metro", colors: ["#00f5d4", "#00bbf9", "#06283d"], status: "preview", count: "12" },
  { id: "theatre", view: "dialogues", titleFr: "Théâtre de Rue", titleDarija: "مسرح الشارع", titleEn: "Street Theatre", missionDarija: "اختار الجواب وبدّل نهاية المشهد", missionEn: "Choose replies and change the ending", missionFr: "Choisis les réponses et change la fin", scene: "theatre", colors: ["#ef476f", "#ffd166", "#33101d"], status: "preview", count: "22" },
  { id: "roman", view: "stories", titleFr: "Roman Interactif", titleDarija: "رواية تفاعلية", titleEn: "Interactive Novel", missionDarija: "عيش الحلقة واختار شنو غادي يوقع", missionEn: "Live the episode and choose what happens", missionFr: "Vis l'épisode et choisis la suite", scene: "book", colors: ["#9b5de5", "#f15bb5", "#21103d"], status: "preview", count: "53" },
  { id: "scroll", view: "scroll", titleFr: "Scroll City", titleDarija: "مدينة التمرير", titleEn: "Scroll City", missionDarija: "قصص وكلمات في تمرير سريع", missionEn: "Stories and words in a fast feed", missionFr: "Histoires et mots en défilement rapide", scene: "book", colors: ["#fee440", "#f15bb5", "#2d1b00"], status: "preview" },
  { id: "agence", view: "ana", titleFr: "Agence d'Emploi", titleDarija: "وكالة الخدمة", titleEn: "Job Agency", missionDarija: "أنا اللي كنهضر على خدمتي", missionEn: "I speak about my work", missionFr: "Je parle de mon travail", scene: "agency", colors: ["#4cc9f0", "#4895ef", "#0b1d3a"], status: "preview", count: "21" },
  { id: "boss", view: "entretien", titleFr: "Boss Entretien", titleDarija: "زعيم المقابلة", titleEn: "Interview Boss", missionDarija: "جولة المستودع، السلامة، والعقد", missionEn: "Warehouse tour, safety and the contract", missionFr: "Visite, sécurité et contrat", scene: "boss", colors: ["#e63946", "#f4a261", "#2b0d12"], status: "preview", count: "18" },
  { id: "radio", view: "oral", titleFr: "Radio Paris", titleDarija: "راديو باريس", titleEn: "Paris Radio", missionDarija: "سمع غير الأصوات الحقيقية الموثقة", missionEn: "Hear only verified real recordings", missionFr: "Écoute seulement de vrais enregistrements vérifiés", scene: "radio", colors: ["#43aa8b", "#90be6d", "#102a1d"], status: "preview", count: "72" },
  { id: "casa", view: "darija", titleFr: "Pont Casablanca–Paris", titleDarija: "قنطرة كازا باريس", titleEn: "Casablanca–Paris Bridge", missionDarija: "الكلمات الفرنسية اللي دخلت للدارجة", missionEn: "French words living in Darija", missionFr: "Les mots français dans la darija", scene: "bridge", colors: ["#f94144", "#f3722c", "#2d1005"], status: "preview", count: "283" },
  { id: "cartes", view: "dictionary", titleFr: "Cartes Anime", titleDarija: "بطاقاتي", titleEn: "Anime Cards", missionDarija: "كل كلمة كتحفظها كتولي بطاقة", missionEn: "Every mastered word becomes a card", missionFr: "Chaque mot appris devient une carte", scene: "cards", colors: ["#ffd60a", "#ff8500", "#2d1e00"], status: "preview" },
  { id: "mots", view: "categories", titleFr: "Bibliothèque des Mots", titleDarija: "مكتبة الكلمات", titleEn: "Word Library", missionDarija: "جميع الأصناف والكلمات", missionEn: "All categories and words", missionFr: "Toutes les catégories et tous les mots", scene: "book", colors: ["#577590", "#43aa8b", "#10202d"], status: "preview", count: "25" },
  { id: "labo", view: "lab", titleFr: "Laboratoire", titleDarija: "المختبر", titleEn: "Laboratory", missionDarija: "طرق الحفظ والتجارب الصغيرة", missionEn: "Memory methods and mini experiments", missionFr: "Méthodes de mémoire et mini-expériences", scene: "lab", colors: ["#80ffdb", "#5390d9", "#062a33"], status: "preview", count: "16" },
  { id: "decodeur", view: "decoder", titleFr: "Décodeur", titleDarija: "فكّك كلمة", titleEn: "Decoder", missionDarija: "فكّك أي كلمة صوت بصوت", missionEn: "Decode any word sound by sound", missionFr: "Décode un mot son par son", scene: "sound", colors: ["#b8f2e6", "#5e60ce", "#101733"], status: "preview" },
  { id: "tournoi", view: "placement", titleFr: "Tournoi des Niveaux", titleDarija: "بطولة المستويات", titleEn: "Level Tournament", missionDarija: "من أ واحد حتى ب جوج", missionEn: "From A1 to B2", missionFr: "De A1 à B2", scene: "tournament", colors: ["#ffea00", "#ff6d00", "#2d1a00"], status: "preview" },
  { id: "delf", view: "delf", titleFr: "Arène DELF", titleDarija: "حلبة الامتحان", titleEn: "DELF Arena", missionDarija: "تدرّب على الامتحان بلا ضغط", missionEn: "Exam practice without pressure", missionFr: "Entraînement à l'examen sans pression", scene: "tournament", colors: ["#90e0ef", "#0077b6", "#06283d"], status: "preview", count: "A1" },
  { id: "arcade", view: "games", titleFr: "Arcade Bonus", titleDarija: "ألعاب إضافية", titleEn: "Bonus Arcade", missionDarija: "ألعاب سريعة للمراجعة", missionEn: "Fast review games", missionFr: "Jeux rapides de révision", scene: "tournament", colors: ["#ff006e", "#8338ec", "#1d0633"], status: "preview", count: "8" },
  { id: "secours", view: "review", titleFr: "Secours des Quartiers", titleDarija: "إنقاذ الأحياء", titleEn: "District Rescue", missionDarija: "راجع اللي قرب يتنسى", missionEn: "Review what is about to be forgotten", missionFr: "Révise ce qui risque d'être oublié", scene: "rescue", colors: ["#06d6a0", "#ffd166", "#12351f"], status: "preview" },
  { id: "maison", view: "progress", titleFr: "Ma Maison Anime", titleDarija: "داري وتقدمي", titleEn: "My Anime Home", missionDarija: "تقدمك والإعدادات وحسابك", missionEn: "Your progress, settings and account", missionFr: "Tes progrès, réglages et compte", scene: "home", colors: ["#ffafcc", "#ffc8dd", "#33101d"], status: "preview" },
  { id: "fete", view: "games", titleFr: "Fête de la Ville", titleDarija: "حفلة المدينة", titleEn: "City Festival", missionDarija: "جمع ثلاثة مفاتيح باش تفتح الحفلة", missionEn: "Collect three keys to open the festival", missionFr: "Réunis trois clés pour ouvrir la fête", scene: "boss", colors: ["#ffd60a", "#ff006e", "#2d0a1d"], status: "locked", keysRequired: 3 },
];

export function districtTitle(d: AnimeDistrict, lang: HelpLang): string {
  return lang === "darija" ? d.titleDarija : lang === "english" ? d.titleEn : d.titleFr;
}
export function districtMission(d: AnimeDistrict, lang: HelpLang): string {
  return pick(lang, d.missionDarija, d.missionEn, d.missionFr);
}

/* ---------------- shared progress ---------------- */

export interface AnimeEvidence {
  correct: number;
  wrong: number;
  /** distinct local days with a correct answer */
  correctDays: string[];
  learnedDay: string | null;
  lastDay: string | null;
}

export interface AnimeCityState {
  coins: number;
  keys: number;
  stars: Record<string, number>;
  best: Record<string, number>;
  plays: Record<string, number>;
  evidence: Record<string, AnimeEvidence>;
  dailyDone: Record<string, string[]>; // dayKey -> district ids
  chestClaimed: string[]; // session ids, anti-farming
}

export const emptyAnimeCity: AnimeCityState = {
  coins: 0, keys: 0, stars: {}, best: {}, plays: {}, evidence: {}, dailyDone: {}, chestClaimed: [],
};

const num = (v: unknown): number => (typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
const strRecord = (v: unknown): Record<string, number> => {
  if (!v || typeof v !== "object" || Array.isArray(v)) return {};
  return Object.fromEntries(Object.entries(v as Record<string, unknown>).map(([k, x]) => [k, num(x)]).filter(([, x]) => (x as number) > 0));
};

export function mergeAnimeCity(raw: unknown): AnimeCityState {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return { ...emptyAnimeCity };
  const r = raw as Partial<AnimeCityState>;
  const evidence: Record<string, AnimeEvidence> = {};
  if (r.evidence && typeof r.evidence === "object" && !Array.isArray(r.evidence)) {
    for (const [id, e] of Object.entries(r.evidence as Record<string, unknown>)) {
      if (!e || typeof e !== "object") continue;
      const ev = e as Partial<AnimeEvidence>;
      evidence[id] = {
        correct: num(ev.correct),
        wrong: num(ev.wrong),
        correctDays: Array.isArray(ev.correctDays) ? [...new Set(ev.correctDays.filter((d): d is string => typeof d === "string"))].slice(-60) : [],
        learnedDay: typeof ev.learnedDay === "string" ? ev.learnedDay : null,
        lastDay: typeof ev.lastDay === "string" ? ev.lastDay : null,
      };
    }
  }
  const dailyDone: Record<string, string[]> = {};
  if (r.dailyDone && typeof r.dailyDone === "object" && !Array.isArray(r.dailyDone)) {
    for (const [day, ids] of Object.entries(r.dailyDone as Record<string, unknown>)) {
      if (Array.isArray(ids)) dailyDone[day] = [...new Set(ids.filter((x): x is string => typeof x === "string"))];
    }
  }
  return {
    coins: num(r.coins),
    keys: num(r.keys),
    stars: strRecord(r.stars),
    best: strRecord(r.best),
    plays: strRecord(r.plays),
    evidence,
    dailyDone,
    chestClaimed: Array.isArray(r.chestClaimed) ? [...new Set(r.chestClaimed.filter((x): x is string => typeof x === "string"))].slice(-200) : [],
  };
}

export function mergeAnimeCityStates(aRaw: unknown, bRaw: unknown): AnimeCityState {
  const a = mergeAnimeCity(aRaw);
  const b = mergeAnimeCity(bRaw);
  const maxRecord = (x: Record<string, number>, y: Record<string, number>) => {
    const out = { ...x };
    for (const [k, v] of Object.entries(y)) out[k] = Math.max(out[k] ?? 0, v);
    return out;
  };
  const evidence: Record<string, AnimeEvidence> = { ...a.evidence };
  for (const [id, e] of Object.entries(b.evidence)) {
    const prev = evidence[id];
    evidence[id] = prev ? {
      correct: Math.max(prev.correct, e.correct),
      wrong: Math.max(prev.wrong, e.wrong),
      correctDays: [...new Set([...prev.correctDays, ...e.correctDays])].sort(),
      learnedDay: [prev.learnedDay, e.learnedDay].filter(Boolean).sort()[0] ?? null,
      lastDay: [prev.lastDay, e.lastDay].filter(Boolean).sort().pop() ?? null,
    } : e;
  }
  const dailyDone: Record<string, string[]> = { ...a.dailyDone };
  for (const [day, ids] of Object.entries(b.dailyDone)) dailyDone[day] = [...new Set([...(dailyDone[day] ?? []), ...ids])];
  return {
    coins: Math.max(a.coins, b.coins),
    keys: Math.max(a.keys, b.keys),
    stars: maxRecord(a.stars, b.stars),
    best: maxRecord(a.best, b.best),
    plays: maxRecord(a.plays, b.plays),
    evidence,
    dailyDone,
    chestClaimed: [...new Set([...a.chestClaimed, ...b.chestClaimed])].slice(-200),
  };
}

/** Mastered only after correct recall on a later day — never same-session. */
export function animeMastered(ev: AnimeEvidence | undefined): boolean {
  if (!ev || !ev.learnedDay) return false;
  return ev.correctDays.some((d) => d > (ev.learnedDay as string)) && ev.correct >= 2;
}
export function animeLearned(ev: AnimeEvidence | undefined): boolean {
  return !!ev && ev.correct > 0;
}

export interface AnimeSessionResult {
  districtId: string;
  sessionId: string;
  correctIds: string[];
  wrongIds: string[];
  correct: number;
  total: number;
  bestCombo: number;
  day: string;
}

export interface AnimeReward { xp: number; coins: number; keys: number; stars: number; alreadyClaimed: boolean }

/**
 * Apply a finished session once (chest claim). Wrong answers earn nothing:
 * a wrong-only session pays 0 XP / 0 coins / 0 stars / 0 keys.
 */
export function applyAnimeSession(prevRaw: unknown, result: AnimeSessionResult): { state: AnimeCityState; reward: AnimeReward } {
  const prev = mergeAnimeCity(prevRaw);
  if (prev.chestClaimed.includes(result.sessionId)) {
    return { state: prev, reward: { xp: 0, coins: 0, keys: 0, stars: prev.stars[result.districtId] ?? 0, alreadyClaimed: true } };
  }
  const correct = Math.max(0, Math.min(result.correct, result.total));
  const pct = result.total > 0 ? correct / result.total : 0;
  const stars = correct === 0 ? 0 : pct >= 0.9 ? 3 : pct >= 0.7 ? 2 : pct >= 0.5 ? 1 : 0;
  const xp = correct * 4 + Math.max(0, result.bestCombo - 2) * 2;
  const coins = correct * 3 + stars * 10;
  const keys = stars === 3 ? 1 : 0;
  const evidence = { ...prev.evidence };
  for (const id of result.correctIds) {
    const ev = evidence[id] ?? { correct: 0, wrong: 0, correctDays: [], learnedDay: null, lastDay: null };
    evidence[id] = {
      ...ev,
      correct: ev.correct + 1,
      correctDays: [...new Set([...ev.correctDays, result.day])].sort(),
      learnedDay: ev.learnedDay ?? result.day,
      lastDay: result.day,
    };
  }
  for (const id of result.wrongIds) {
    const ev = evidence[id] ?? { correct: 0, wrong: 0, correctDays: [], learnedDay: null, lastDay: null };
    evidence[id] = { ...ev, wrong: ev.wrong + 1, lastDay: result.day };
  }
  const state: AnimeCityState = {
    ...prev,
    coins: prev.coins + coins,
    keys: prev.keys + keys,
    stars: { ...prev.stars, [result.districtId]: Math.max(prev.stars[result.districtId] ?? 0, stars) },
    best: { ...prev.best, [result.districtId]: Math.max(prev.best[result.districtId] ?? 0, correct) },
    plays: { ...prev.plays, [result.districtId]: (prev.plays[result.districtId] ?? 0) + 1 },
    evidence,
    dailyDone: {
      ...prev.dailyDone,
      [result.day]: [...new Set([...(prev.dailyDone[result.day] ?? []), ...(correct > 0 ? [result.districtId] : [])])],
    },
    chestClaimed: [...prev.chestClaimed, result.sessionId].slice(-200),
  };
  return { state, reward: { xp, coins, keys, stars, alreadyClaimed: false } };
}

export function animeTotalStars(state: AnimeCityState): number {
  return Object.values(state.stars).reduce((a, b) => a + b, 0);
}

/** Daily episode route: only real full games, seeded by day. */
export function dailyEpisode(day: string, due: number): string[] {
  void due; // rescue/preview districts are hidden from Explore
  const seed = hashSeed(day);
  const full = ["echecs", "ferme", "pont", "usine", "atelier"];
  const rotated = full.map((_, i) => full[(i + seed) % full.length]);
  return rotated.slice(0, 3);
}

/* ---------------- seeded randomness ---------------- */

export function hashSeed(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function seededRng(seed: number): () => number {
  let a = seed >>> 0 || 1;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleSeeded<T>(items: readonly T[], rng: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/* ---------------- Marché Anime ---------------- */

export type MarcheKind = "meaning-to-word" | "word-to-meaning" | "sort-category";
export interface MarcheRound {
  id: string;
  kind: MarcheKind;
  target: Word;
  /** customer line in French (the thing being taught stays French) */
  customerFr: string;
  options: Word[];
  /** for sort-category: stall category ids, one is target.categoryId */
  stalls: string[];
  correctId: string;
}

const CUSTOMERS = ["Lina", "Adam", "Nono", "Yuki", "Sora", "Mei", "Ren", "Aya"];
export function customerName(index: number): string {
  return CUSTOMERS[index % CUSTOMERS.length];
}

function nearMissWords(pool: Word[], target: Word, n: number, rng: () => number): Word[] {
  const sameCat = pool.filter((w) => w.id !== target.id && w.categoryId === target.categoryId);
  const similar = pool.filter((w) => w.id !== target.id && w.categoryId !== target.categoryId &&
    (w.fr[0]?.toLowerCase() === target.fr[0]?.toLowerCase() || Math.abs(w.fr.length - target.fr.length) <= 1));
  const rest = pool.filter((w) => w.id !== target.id && !sameCat.includes(w) && !similar.includes(w));
  const picked: Word[] = [];
  const seenFr = new Set([target.fr.toLowerCase()]);
  const seenMeaning = new Set([target.english.toLowerCase()]);
  for (const group of [shuffleSeeded(sameCat, rng), shuffleSeeded(similar, rng), shuffleSeeded(rest, rng)]) {
    for (const w of group) {
      if (picked.length >= n) break;
      if (seenFr.has(w.fr.toLowerCase()) || seenMeaning.has(w.english.toLowerCase())) continue;
      seenFr.add(w.fr.toLowerCase());
      seenMeaning.add(w.english.toLowerCase());
      picked.push(w);
    }
  }
  return picked;
}

/**
 * Build a Marché session: no repeated target word, shuffled options,
 * near-miss distractors (same stall / similar shape), three round kinds.
 */
export function buildMarcheSession(
  categories: Category[],
  opts: { categoryId?: string; rounds?: number; seed?: number; excludeIds?: string[] } = {},
): MarcheRound[] {
  const rng = seededRng(opts.seed ?? Date.now());
  const roundsWanted = Math.max(4, Math.min(16, opts.rounds ?? 10));
  const pool = categories.flatMap((c) => c.words).filter((w) => w.fr && w.english);
  const focus = opts.categoryId && opts.categoryId !== "all"
    ? pool.filter((w) => w.categoryId === opts.categoryId)
    : pool;
  const excluded = new Set(opts.excludeIds ?? []);
  const targets = shuffleSeeded(focus.filter((w) => !excluded.has(w.id)), rng).slice(0, roundsWanted);
  const kinds: MarcheKind[] = ["meaning-to-word", "word-to-meaning", "sort-category"];
  return targets.map((target, i) => {
    const kind = kinds[i % kinds.length];
    const options = shuffleSeeded([target, ...nearMissWords(pool, target, 3, rng)], rng);
    const otherCats = shuffleSeeded(categories.filter((c) => c.id !== target.categoryId && c.words.length > 0), rng)
      .slice(0, 3).map((c) => c.id);
    const stalls = shuffleSeeded([target.categoryId, ...otherCats], rng);
    const customerFr =
      kind === "meaning-to-word" ? "Bonjour ! Je cherche quelque chose, s'il vous plaît." :
      kind === "word-to-meaning" ? `Pardon, ça veut dire quoi, « ${target.fr} » ?` :
      `Où est-ce que je range « ${target.fr} » ?`;
    return { id: `marche:${target.id}:${kind}`, kind, target, customerFr, options, stalls, correctId: target.id };
  });
}

export function marcheMeaning(word: Word, lang: HelpLang): string {
  return lang === "darija" ? darijaAr(word.darija) : lang === "francais" ? (word.definitionFr || word.english) : word.english;
}

/* ---------------- Caisse Express ---------------- */

export const DENOMINATIONS_CENTS = [2000, 1000, 500, 200, 100, 50, 20, 10, 5, 2, 1] as const;

export type CaisseKind = "pay-exact" | "change" | "train-time" | "read-price";
export interface CaisseRound {
  id: string;
  kind: CaisseKind;
  promptFr: string;
  /** amount the learner must build with coins/notes (pay-exact / change) */
  targetCents: number;
  priceCents: number;
  paidCents: number;
  /** choice rounds (train-time / read-price) */
  choices: string[];
  correctChoice: string;
  itemId: string;
}

export function formatEuros(cents: number): string {
  const euros = Math.floor(cents / 100);
  const rest = cents % 100;
  return rest === 0 ? `${euros} €` : `${euros},${String(rest).padStart(2, "0")} €`;
}

const ONES_FR = ["zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix", "onze", "douze", "treize", "quatorze", "quinze", "seize", "dix-sept", "dix-huit", "dix-neuf"];
const TENS_FR = ["", "", "vingt", "trente", "quarante", "cinquante", "soixante", "soixante", "quatre-vingt", "quatre-vingt"];
export function numberFr(n: number): string {
  if (n < 20) return ONES_FR[n];
  if (n < 70) {
    const t = Math.floor(n / 10);
    const r = n % 10;
    return r === 0 ? TENS_FR[t] : r === 1 ? `${TENS_FR[t]} et un` : `${TENS_FR[t]}-${ONES_FR[r]}`;
  }
  if (n < 80) return n === 71 ? "soixante et onze" : `soixante-${ONES_FR[n - 60]}`;
  if (n < 100) return n === 80 ? "quatre-vingts" : `quatre-vingt-${ONES_FR[n - 80]}`;
  return String(n);
}
export function priceFr(cents: number): string {
  const euros = Math.floor(cents / 100);
  const rest = cents % 100;
  const euroPart = `${numberFr(euros)} euro${euros > 1 ? "s" : ""}`;
  return rest === 0 ? euroPart : `${euroPart} ${numberFr(rest)}`;
}

function timeLabel(minutes: number): string {
  const h = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  return `${h}h${String(m).padStart(2, "0")}`;
}

export function buildCaisseSession(opts: { rounds?: number; seed?: number } = {}): CaisseRound[] {
  const rng = seededRng(opts.seed ?? Date.now());
  const roundsWanted = Math.max(4, Math.min(16, opts.rounds ?? 10));
  const kinds: CaisseKind[] = ["pay-exact", "change", "train-time", "read-price"];
  const used = new Set<string>();
  const rounds: CaisseRound[] = [];
  let guard = 0;
  while (rounds.length < roundsWanted && guard < 300) {
    guard += 1;
    const kind = kinds[rounds.length % kinds.length];
    const priceCents = 120 + Math.floor(rng() * 2800 / 5) * 5; // 1,20 € – 29,15 €
    let round: CaisseRound;
    if (kind === "pay-exact") {
      round = {
        id: `caisse:pay:${priceCents}`, kind, priceCents, paidCents: 0, targetCents: priceCents,
        promptFr: `Ça fait ${formatEuros(priceCents)}, s'il vous plaît.`,
        choices: [], correctChoice: "", itemId: `caisse:pay:${Math.floor(priceCents / 100)}`,
      };
    } else if (kind === "change") {
      const paidCents = priceCents <= 500 ? 500 : priceCents <= 1000 ? 1000 : priceCents <= 2000 ? 2000 : 5000;
      const change = paidCents - priceCents;
      round = {
        id: `caisse:change:${priceCents}:${paidCents}`, kind, priceCents, paidCents, targetCents: change,
        promptFr: `Ça fait ${formatEuros(priceCents)}. Je vous donne ${formatEuros(paidCents)}.`,
        choices: [], correctChoice: "", itemId: `caisse:change:${Math.floor(change / 100)}`,
      };
    } else if (kind === "train-time") {
      const depart = 6 * 60 + Math.floor(rng() * 12 * 4) * 15;
      const duration = [25, 35, 45, 55, 70, 90][Math.floor(rng() * 6)];
      const arrive = depart + duration;
      const correct = timeLabel(arrive);
      const choices = shuffleSeeded([...new Set([correct, timeLabel(arrive + 15), timeLabel(arrive - 15), timeLabel(arrive + 30)])], rng);
      round = {
        id: `caisse:train:${depart}:${duration}`, kind, priceCents: 0, paidCents: 0, targetCents: 0,
        promptFr: `Le train part à ${timeLabel(depart)}. Le trajet dure ${duration} minutes. On arrive à quelle heure ?`,
        choices, correctChoice: correct, itemId: `caisse:train:${duration}`,
      };
    } else {
      const cents = (2 + Math.floor(rng() * 40)) * 100 + [0, 20, 50, 80][Math.floor(rng() * 4)];
      const correct = formatEuros(cents);
      const choices = shuffleSeeded([...new Set([
        correct,
        formatEuros(cents + 100),
        formatEuros(Math.max(100, cents - 100)),
        formatEuros(cents + 20),
      ])], rng);
      round = {
        id: `caisse:read:${cents}`, kind, priceCents: cents, paidCents: 0, targetCents: cents,
        promptFr: `« Ça fait ${priceFr(cents)}. »`,
        choices, correctChoice: correct, itemId: `caisse:read:${Math.floor(cents / 100)}`,
      };
    }
    if (used.has(round.id)) continue;
    used.add(round.id);
    rounds.push(round);
  }
  return rounds;
}

/** Greedy coin breakdown, for feedback ("2 € + 50 c + 20 c"). */
export function coinBreakdown(cents: number): number[] {
  const out: number[] = [];
  let rest = cents;
  for (const d of DENOMINATIONS_CENTS) {
    while (rest >= d) { out.push(d); rest -= d; }
  }
  return out;
}
