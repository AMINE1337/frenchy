/**
 * Soul layer — the living app (Phase 1 companion/ritual + Phase 2 world).
 *
 * Pure logic only: companion mood + contextual greeting, daily real-life
 * missions, streak plant, Paris districts that unlock with unit progress,
 * returning characters, identity titles, story-choice callbacks.
 * Darija is authored in Arabic script. No audio anywhere; haptics are
 * optional, guarded, and respect prefers-reduced-motion.
 */
import type { HelpLang } from "./types";
import { personalize } from "./identity";
import {
  addDaysKey, currentStreak, withStreakTouch, withXp,
  type ProgressState, type SoulState,
} from "./storage";

export type Tri = { darija: string; english: string; francais: string };
export const tri = (lang: HelpLang, x: Tri): string =>
  personalize(lang === "darija" ? x.darija : lang === "francais" ? x.francais : x.english);

/* ---------------- companion ---------------- */

export const COMPANION_NAME: Tri = { darija: "نونو", english: "Nounou", francais: "Nounou" };

export type CompanionMood = "idle" | "happy" | "proud" | "sleepy" | "thinking" | "celebrating";
export const COMPANION_MOODS: CompanionMood[] = ["idle", "happy", "proud", "sleepy", "thinking", "celebrating"];

/** Mood from the clock + what just happened. Night = sleepy, never scolding. */
export function companionMood(hour: number, event?: "correct" | "wrong" | "finish" | "thinking"): CompanionMood {
  if (event === "finish") return "celebrating";
  if (event === "correct") return "happy";
  if (event === "wrong" || event === "thinking") return "thinking";
  if (hour >= 23 || hour < 5) return "sleepy";
  if (hour >= 5 && hour < 11) return "happy";
  return "idle";
}

export interface Greeting {
  mood: CompanionMood;
  /** one warm line, contextual */
  line: Tri;
  /** one clear next step */
  next: Tri;
  weakWord?: { front: string; misses: number };
}

/** The word/expression he keeps missing (SRS lapses, then mistakes notebook). */
export function weakWord(state: ProgressState): { front: string; misses: number } | undefined {
  const srs = Object.values(state.srs ?? {})
    .filter((e) => e.lapses >= 2 && e.front.trim())
    .sort((a, b) => b.lapses - a.lapses)[0];
  if (srs) return { front: srs.front, misses: srs.lapses };
  const counts = new Map<string, number>();
  for (const m of state.mistakes ?? []) {
    const key = (m.correct || "").trim();
    if (key) counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
  return top && top[1] >= 3 ? { front: top[0], misses: top[1] } : undefined;
}

export function companionGreeting(
  state: ProgressState,
  today: string,
  hour: number,
  due: number,
  nextTitle: string,
  /** signed-in / set first name; greeting addresses the user by name */
  userName?: string | null,
): Greeting {
  const name = userName?.trim() && userName.trim() !== "Adam" ? userName.trim() : "";
  const yesterday = addDaysKey(today, -1);
  const learnedYesterday = (state.learnedLog ?? []).filter((e) => e.day === yesterday).length;
  const xpYesterday = (state.xpHistory ?? {})[yesterday] ?? 0;
  const streak = currentStreak(state, today);
  const weak = weakWord(state);
  const mood = companionMood(hour);

  const hello: Tri = name
    ? hour >= 23 || hour < 5
      ? { darija: `مساء الخير ${name}… باقي صاحي؟`, english: `Good evening ${name}… still up?`, francais: `Bonsoir ${name}… encore debout ?` }
      : hour < 12
        ? { darija: `صباح الخير ${name}!`, english: `Good morning ${name}!`, francais: `Bonjour ${name} !` }
        : hour < 18
          ? { darija: `سلام ${name}! مرحبا بيك.`, english: `Hi ${name}! Welcome back.`, francais: `Salut ${name} ! Content de te voir.` }
          : { darija: `مساء الخير ${name}!`, english: `Good evening ${name}!`, francais: `Bonsoir ${name} !` }
    : hour >= 23 || hour < 5
      ? { darija: "مساء الخير… باقي صاحي؟", english: "Good evening… still up?", francais: "Bonsoir… encore debout ?" }
      : hour < 12
        ? { darija: "صباح الخير!", english: "Good morning!", francais: "Bonjour !" }
        : hour < 18
          ? { darija: "سلام! مرحبا بيك.", english: "Hi! Welcome back.", francais: "Salut ! Content de te voir." }
          : { darija: "مساء الخير!", english: "Good evening!", francais: "Bonsoir !" };

  let memory: Tri;
  if (weak) {
    memory = {
      darija: `«${weak.front}» غلطتي فيها ${weak.misses} مرات — اليوم نربحوها بجوج.`,
      english: `“${weak.front}” caught you ${weak.misses} times — today we beat it together.`,
      francais: `« ${weak.front} » t'a eu ${weak.misses} fois — aujourd'hui, on la gagne ensemble.`,
    };
  } else if (learnedYesterday > 0 || xpYesterday > 0) {
    memory = {
      darija: `البارح ربحتي ${xpYesterday} XP. اليوم نكملو من تما.`,
      english: `Yesterday you earned ${xpYesterday} XP. Today we continue from there.`,
      francais: `Hier, tu as gagné ${xpYesterday} XP. Aujourd'hui, on continue.`,
    };
  } else if (due > 0) {
    memory = {
      darija: `عندك ${due} مراجعة كتسناك — خمس دقائق وصافي.`,
      english: `${due} reviews are waiting — five minutes, that's all.`,
      francais: `${due} révisions t'attendent — cinq minutes, c'est tout.`,
    };
  } else if (streak >= 2) {
    memory = {
      darija: `${streak} أيام متتالية. النبتة ديالك كتكبر.`,
      english: `${streak} days in a row. Your plant is growing.`,
      francais: `${streak} jours de suite. Ta plante grandit.`,
    };
  } else {
    memory = {
      darija: "أنا معاك. كلمة بكلمة، غادي توصل.",
      english: "I'm with you. Word by word, you'll get there.",
      francais: "Je suis avec toi. Mot après mot, tu vas y arriver.",
    };
  }

  return {
    mood,
    line: {
      darija: `${hello.darija} ${memory.darija}`,
      english: `${hello.english} ${memory.english}`,
      francais: `${hello.francais} ${memory.francais}`,
    },
    next: {
      darija: `الخطوة الجاية: ${nextTitle}`,
      english: `Next step: ${nextTitle}`,
      francais: `Prochaine étape : ${nextTitle}`,
    },
    weakWord: weak,
  };
}

/** Short reaction line for an answer moment. Gentle, never a punishment. */
export function reactionLine(event: "correct" | "wrong" | "finish", seed = 0): Tri {
  const correct: Tri[] = [
    { darija: "صحيحة! هادي ولات ديالك.", english: "Correct! That one's yours now.", francais: "Correct ! Celle-ci est à toi." },
    { darija: "برافو، كمل هكذا.", english: "Bravo, keep going like that.", francais: "Bravo, continue comme ça." },
    { darija: "شفتي؟ وليتي كتهضر.", english: "See? You're speaking now.", francais: "Tu vois ? Tu parles, maintenant." },
  ];
  const wrong: Tri[] = [
    { darija: "قريبة! شوف الفرق، وعاودها بصوتك.", english: "Close! See the difference, say it again aloud.", francais: "Presque ! Regarde la différence et redis-la." },
    { darija: "ماشي مشكل، الغلط هو الطريق. عاودها مرة.", english: "No problem — mistakes are the road. Say it once more.", francais: "Pas de souci, l'erreur fait partie du chemin. Redis-la une fois." },
  ];
  if (event === "finish") {
    return {
      darija: "ساليتي! أنا فخور بيك اليوم.",
      english: "Done! I'm proud of you today.",
      francais: "Terminé ! Je suis fier de toi aujourd'hui.",
    };
  }
  const pool = event === "correct" ? correct : wrong;
  return pool[Math.abs(seed) % pool.length];
}

/* ---------------- daily ritual ---------------- */

export interface RealMission { id: string; text: Tri; phrase: string; xp: number }

const m = (id: string, darija: string, english: string, francais: string, phrase: string): RealMission =>
  ({ id, text: { darija, english, francais }, phrase, xp: 15 });

/** 36 real-life micro-missions: one small true thing in the street today. */
export const REAL_MISSIONS: RealMission[] = [
  m("bonjour", "اليوم في الزنقة، قول Bonjour لشي واحد وابتسم.", "Today in the street, say Bonjour to someone and smile.", "Aujourd'hui dans la rue, dis Bonjour à quelqu'un avec un sourire.", "Bonjour !"),
  m("prix", "في الحانوت، سول على الثمن: C'est combien ?", "In a shop, ask the price: C'est combien ?", "Dans un magasin, demande le prix : C'est combien ?", "C'est combien ?"),
  m("merci", "قول Merci, bonne journée لشي واحد خدمك اليوم.", "Say Merci, bonne journée to someone who served you today.", "Dis Merci, bonne journée à quelqu'un qui t'a servi.", "Merci, bonne journée !"),
  m("cafe", "طلب قهوة ولا أتاي بالفرنسية: Un café, s'il vous plaît.", "Order a coffee or tea in French: Un café, s'il vous plaît.", "Commande un café ou un thé en français.", "Un café, s'il vous plaît."),
  m("chemin", "سول على الطريق: Pardon, c'est où la gare ?", "Ask for directions: Pardon, c'est où la gare ?", "Demande ton chemin : Pardon, c'est où la gare ?", "Pardon, c'est où la gare ?"),
  m("heure", "سول على الساعة: Excusez-moi, quelle heure est-il ?", "Ask the time: Excusez-moi, quelle heure est-il ?", "Demande l'heure : Excusez-moi, quelle heure est-il ?", "Excusez-moi, quelle heure est-il ?"),
  m("pain", "في البولانجري، طلب: Une baguette, s'il vous plaît.", "At the bakery, ask: Une baguette, s'il vous plaît.", "À la boulangerie, demande une baguette.", "Une baguette, s'il vous plaît."),
  m("carte", "خلص بالكارطة وقول: Par carte, s'il vous plaît.", "Pay by card and say: Par carte, s'il vous plaît.", "Paie par carte : Par carte, s'il vous plaît.", "Par carte, s'il vous plaît."),
  m("pardon", "إلا دفعتي شي واحد، قول Pardon بابتسامة.", "If you bump into someone, say Pardon with a smile.", "Si tu bouscules quelqu'un, dis Pardon avec un sourire.", "Pardon !"),
  m("voisin", "قول Bonjour لجيرانك في الدروج ولا الأسانسور.", "Say Bonjour to a neighbour on the stairs or in the lift.", "Dis Bonjour à un voisin dans l'escalier ou l'ascenseur.", "Bonjour !"),
  m("bus", "في البيس، قول للشيفور Bonjour ملي تطلع.", "On the bus, say Bonjour to the driver when you get on.", "Dans le bus, dis Bonjour au chauffeur en montant.", "Bonjour !"),
  m("sac", "في السوق، سول: Vous avez un sac, s'il vous plaît ?", "At the market, ask: Vous avez un sac, s'il vous plaît ?", "Au marché, demande un sac.", "Vous avez un sac, s'il vous plaît ?"),
  m("eau", "طلب الماء: Une bouteille d'eau, s'il vous plaît.", "Ask for water: Une bouteille d'eau, s'il vous plaît.", "Demande de l'eau : Une bouteille d'eau, s'il vous plaît.", "Une bouteille d'eau, s'il vous plaît."),
  m("toilettes", "سول بأدب: Pardon, les toilettes sont où ?", "Ask politely: Pardon, les toilettes sont où ?", "Demande poliment où sont les toilettes.", "Pardon, les toilettes sont où ?"),
  m("lentement", "إلا ما فهمتيش، قول: Plus lentement, s'il vous plaît.", "If you don't understand, say: Plus lentement, s'il vous plaît.", "Si tu ne comprends pas, dis : Plus lentement, s'il vous plaît.", "Plus lentement, s'il vous plaît."),
  m("repeter", "طلب يعاودو ليك: Vous pouvez répéter, s'il vous plaît ?", "Ask them to repeat: Vous pouvez répéter, s'il vous plaît ?", "Demande de répéter, s'il vous plaît.", "Vous pouvez répéter, s'il vous plaît ?"),
  m("presenter", "قدم راسك لشي واحد: Bonjour, je m'appelle Adam.", "Introduce yourself: Bonjour, je m'appelle Adam.", "Présente-toi : Bonjour, je m'appelle Adam.", "Bonjour, je m'appelle Adam."),
  m("daccord", "قول D'accord في محادثة حقيقية اليوم.", "Say D'accord in a real conversation today.", "Dis D'accord dans une vraie conversation aujourd'hui.", "D'accord."),
  m("bonne-soiree", "في الليل، قول Bonne soirée لشي واحد.", "In the evening, say Bonne soirée to someone.", "Le soir, dis Bonne soirée à quelqu'un.", "Bonne soirée !"),
  m("weekend", "سول شي واحد: Bon week-end ! نهار الجمعة ولا السبت.", "Wish someone Bon week-end on Friday or Saturday.", "Souhaite un bon week-end à quelqu'un.", "Bon week-end !"),
  m("aide", "عرض المساعدة: Je peux vous aider ?", "Offer help: Je peux vous aider ?", "Propose ton aide : Je peux vous aider ?", "Je peux vous aider ?"),
  m("porte", "شد الباب لشي واحد وقول: Après vous.", "Hold the door for someone and say: Après vous.", "Tiens la porte à quelqu'un : Après vous.", "Après vous."),
  m("photo", "طلب تصويرة بأدب: Vous pouvez prendre une photo ?", "Ask for a photo politely.", "Demande une photo poliment.", "Vous pouvez prendre une photo, s'il vous plaît ?"),
  m("wifi", "في قهوة، سول: Vous avez le wifi ?", "In a café, ask: Vous avez le wifi ?", "Dans un café, demande le wifi.", "Vous avez le wifi ?"),
  m("addition", "طلب الحساب: L'addition, s'il vous plaît.", "Ask for the bill: L'addition, s'il vous plaît.", "Demande l'addition, s'il vous plaît.", "L'addition, s'il vous plaît."),
  m("sans-sucre", "طلب بلا سكر: Sans sucre, s'il vous plaît.", "Order without sugar: Sans sucre, s'il vous plaît.", "Commande sans sucre, s'il vous plaît.", "Sans sucre, s'il vous plaît."),
  m("demain", "قول À demain لشي واحد غادي تشوفو غدا.", "Say À demain to someone you'll see tomorrow.", "Dis À demain à quelqu'un que tu verras demain.", "À demain !"),
  m("bonne-chance", "قول Bonne chance لشي واحد عندو شي حاجة مهمة.", "Say Bonne chance to someone with something important.", "Dis Bonne chance à quelqu'un.", "Bonne chance !"),
  m("felicitations", "قول Félicitations لشي واحد نجح في شي حاجة.", "Say Félicitations to someone who succeeded.", "Dis Félicitations à quelqu'un.", "Félicitations !"),
  m("question", "بدا سؤال بـ Excusez-moi, j'ai une question.", "Start a question with Excusez-moi, j'ai une question.", "Commence par : Excusez-moi, j'ai une question.", "Excusez-moi, j'ai une question."),
  m("telephone", "جاوب في التيليفون بـ Allô, bonjour.", "Answer the phone with Allô, bonjour.", "Réponds au téléphone : Allô, bonjour.", "Allô, bonjour."),
  m("message", "صيفط ميساج قصير بالفرنسية لشي صديق.", "Send a short message in French to a friend.", "Envoie un petit message en français à un ami.", "Salut ! Ça va ?"),
  m("lire-panneau", "قرا بصوت عالي شي بلاكة في الزنقة وحاول تفهمها.", "Read a street sign aloud and try to understand it.", "Lis un panneau dans la rue à voix haute.", "Sortie · Entrée · Ouvert"),
  m("compter", "عد من 1 حتى 20 بصوت عالي ونتا كتمشى.", "Count from 1 to 20 aloud while walking.", "Compte de 1 à 20 à voix haute en marchant.", "un, deux, trois… vingt"),
  m("couleurs", "قول بالفرنسية ألوان ثلاثة حوايج كتشوفهم دابا.", "Say in French the colours of three things you see now.", "Dis en français les couleurs de trois choses.", "rouge, bleu, vert…"),
  m("au-revoir", "سالي نهارك بـ Au revoir, merci لآخر واحد هضرتي معاه.", "End your day with Au revoir, merci to the last person you spoke to.", "Termine ta journée par Au revoir, merci.", "Au revoir, merci !"),
];

/** Deterministic daily rotation (same mission all day, new one tomorrow). */
export function missionForDay(day: string): RealMission {
  let hash = 0;
  for (const ch of day) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return REAL_MISSIONS[hash % REAL_MISSIONS.length];
}

export function missionDoneToday(state: ProgressState, today: string): boolean {
  return state.soul?.missionDone?.[today] === missionForDay(today).id;
}

/** Mark today's real-life mission done: +XP once, streak touched. Idempotent. */
export function withMissionComplete(state: ProgressState, today: string): ProgressState {
  const mission = missionForDay(today);
  if (state.soul?.missionDone?.[today] === mission.id) return state;
  const soul: SoulState = {
    ...(state.soul ?? { missionDone: {}, coffeeDays: [], seenDistricts: [], choices: {}, lastSeenDay: null }),
    missionDone: { ...(state.soul?.missionDone ?? {}), [today]: mission.id },
  };
  return withStreakTouch(withXp({ ...state, soul }, mission.xp, today), today);
}

/** قهوة الصباح: morning, or first open of the day, until taken. */
export function coffeeAvailable(state: ProgressState, today: string, hour: number): boolean {
  if ((state.soul?.coffeeDays ?? []).includes(today)) return false;
  return (hour >= 5 && hour < 12) || state.soul?.lastSeenDay !== today;
}

export function withCoffeeTaken(state: ProgressState, today: string): ProgressState {
  const days = state.soul?.coffeeDays ?? [];
  if (days.includes(today)) return state;
  return {
    ...state,
    soul: {
      ...(state.soul ?? { missionDone: {}, coffeeDays: [], seenDistricts: [], choices: {}, lastSeenDay: null }),
      coffeeDays: [...days, today].slice(-120),
      lastSeenDay: today,
    },
  };
}

export function withSeenToday(state: ProgressState, today: string): ProgressState {
  if (state.soul?.lastSeenDay === today) return state;
  return {
    ...state,
    soul: {
      ...(state.soul ?? { missionDone: {}, coffeeDays: [], seenDistricts: [], choices: {}, lastSeenDay: null }),
      lastSeenDay: today,
    },
  };
}

/* ---------------- streak plant ---------------- */

export interface PlantState { stage: 0 | 1 | 2 | 3 | 4 | 5; wilted: boolean; streak: number }

/** Plant grows with the streak; a missed day makes it thirsty, never dead. */
export function plantState(state: ProgressState, today: string): PlantState {
  const streak = currentStreak(state, today);
  const missed = !!state.streakLastDay && state.streakLastDay < addDaysKey(today, -1) && state.streakCount > 0;
  const basis = missed ? state.streakCount : streak;
  const stage = (basis >= 30 ? 5 : basis >= 14 ? 4 : basis >= 7 ? 3 : basis >= 3 ? 2 : basis >= 1 ? 1 : 0) as PlantState["stage"];
  return { stage, wilted: missed, streak };
}

/* ---------------- Paris districts (Phase 2 world) ---------------- */

export interface DistrictLink { view: string; label: Tri }
export interface District {
  id: string;
  name: Tri;
  /** units (of 32) that must be done to unlock */
  unlockUnits: number;
  /** map position, % of the illustrated board */
  x: number; y: number;
  color: string;
  landmark: "home" | "market" | "station" | "restaurant" | "agency" | "bank" | "university" | "tower";
  characterId: string;
  unlockLine: Tri;
  links: DistrictLink[];
}

const link = (view: string, darija: string, english: string, francais: string): DistrictLink =>
  ({ view, label: { darija, english, francais } });

export const DISTRICTS: District[] = [
  {
    id: "quartier", name: { darija: "الحي ديالك", english: "Your neighbourhood", francais: "Ton quartier" },
    unlockUnits: 0, x: 16, y: 74, color: "#178A4C", landmark: "home", characterId: "karim",
    unlockLine: { darija: "هنا بدات الحكاية. الحي ديالك، والباب الأول مفتوح.", english: "Here the story begins. Your neighbourhood, first door open.", francais: "Ici commence l'histoire. Ton quartier, première porte ouverte." },
    links: [link("stories", "قصص الحي", "Neighbourhood stories", "Histoires du quartier"), link("dialogues", "محادثات", "Conversations", "Conversations")],
  },
  {
    id: "marche", name: { darija: "السوق", english: "The market", francais: "Le marché" },
    unlockUnits: 1, x: 34, y: 52, color: "#D97706", landmark: "market", characterId: "lina",
    unlockLine: { darija: "السوق تفتح! لينا كتسناك حدا الخضرة.", english: "The market is open! Lina is waiting by the vegetables.", francais: "Le marché est ouvert ! Lina t'attend près des légumes." },
    links: [link("categories", "كلمات السوق", "Market words", "Mots du marché"), link("oral", "عبارات الشراء", "Shopping phrases", "Phrases d'achat")],
  },
  {
    id: "gare", name: { darija: "المحطة", english: "The station", francais: "La gare" },
    unlockUnits: 3, x: 54, y: 66, color: "#12809A", landmark: "station", characterId: "yassine",
    unlockLine: { darija: "المحطة ولات ديالك. ياسين كيعرف كل خط.", english: "The station is yours now. Yassine knows every line.", francais: "La gare est à toi. Yassine connaît toutes les lignes." },
    links: [link("dialogues", "محادثات الطريق", "Travel conversations", "Conversations de voyage"), link("scroll", "قصص قصيرة", "Short stories", "Histoires courtes")],
  },
  {
    id: "restaurant", name: { darija: "المطعم", english: "The restaurant", francais: "Le restaurant" },
    unlockUnits: 5, x: 70, y: 44, color: "#C2187A", landmark: "restaurant", characterId: "sophie",
    unlockLine: { darija: "باب المطعم تفتح. صوفي، المسؤولة، بغات تسمعك كتهضر.", english: "The restaurant door opened. Sophie, the manager, wants to hear you speak.", francais: "La porte du restaurant s'ouvre. Sophie, la responsable, veut t'entendre parler." },
    links: [link("entretien", "Décrocher un entretien", "Décrocher un entretien", "Décrocher un entretien"), link("ana", "أنا اللي كنهضر", "I am the one speaking", "C'est moi qui parle")],
  },
  {
    id: "agence", name: { darija: "الوكالة", english: "The agency", francais: "L'agence" },
    unlockUnits: 8, x: 84, y: 62, color: "#6A28C9", landmark: "agency", characterId: "nadia",
    unlockLine: { darija: "الوكالة كتستقبلك. نادية عندها ليك أول مهمة.", english: "The agency welcomes you. Nadia has a first mission for you.", francais: "L'agence t'accueille. Nadia a une première mission pour toi." },
    links: [link("entretien", "تدريب مقابلة الخدمة", "Interview training", "Entraînement entretien"), link("ana", "جمل الخدمة", "Work lines", "Phrases du travail")],
  },
  {
    id: "banque", name: { darija: "البنك", english: "The bank", francais: "La banque" },
    unlockUnits: 12, x: 42, y: 28, color: "#0B6B8A", landmark: "bank", characterId: "leroy",
    unlockLine: { darija: "البنك ما بقاش كيخوف. مدام لوروا فخورة بيك.", english: "The bank isn't scary anymore. Mme Leroy is proud of you.", francais: "La banque ne fait plus peur. Mme Leroy est fière de toi." },
    links: [link("dialogues", "محادثات إدارية", "Admin conversations", "Conversations administratives"), link("grammar", "قواعد", "Grammar", "Grammaire")],
  },
  {
    id: "universite", name: { darija: "الجامعة", english: "The university", francais: "L'université" },
    unlockUnits: 16, x: 64, y: 20, color: "#9A3412", landmark: "university", characterId: "lina",
    unlockLine: { darija: "الجامعة فتحات بابها. لينا كتقول: وليتي منا.", english: "The university opened its door. Lina says: you're one of us now.", francais: "L'université ouvre sa porte. Lina dit : tu es des nôtres." },
    links: [link("reading", "قراءة ونطق", "Reading & pronunciation", "Lecture et prononciation"), link("verbs", "أفعال", "Verbs", "Verbes")],
  },
  {
    id: "paris", name: { darija: "باريس كاملة", english: "All of Paris", francais: "Tout Paris" },
    unlockUnits: 24, x: 86, y: 24, color: "#B45309", landmark: "tower", characterId: "karim",
    unlockLine: { darija: "باريس كاملة ولات حيك. كريم كيضحك: وليتي باريسي!", english: "All of Paris is your neighbourhood now. Karim laughs: you're a Parisian!", francais: "Tout Paris est ton quartier. Karim rit : tu es parisien !" },
    links: [link("scroll", "قصص باريس", "Paris stories", "Histoires de Paris"), link("games", "ألعاب", "Games", "Jeux")],
  },
];

export function doneUnitsTotal(state: ProgressState): number {
  return Object.values(state.unitProgress ?? {}).filter((u) => u.done).length;
}

export type DistrictState = "done" | "current" | "locked";

export function districtStates(state: ProgressState): { district: District; state: DistrictState }[] {
  const done = doneUnitsTotal(state);
  let currentAssigned = false;
  return DISTRICTS.map((district, i) => {
    const next = DISTRICTS[i + 1];
    const unlocked = done >= district.unlockUnits;
    const passed = next ? done >= next.unlockUnits : done >= 32;
    if (!unlocked) return { district, state: "locked" as const };
    if (passed) return { district, state: "done" as const };
    if (!currentAssigned) { currentAssigned = true; return { district, state: "current" as const }; }
    return { district, state: "done" as const };
  });
}

/** Newly unlocked district whose scene hasn't been shown yet (oldest first). */
export function pendingUnlock(state: ProgressState): District | null {
  const done = doneUnitsTotal(state);
  const seen = new Set(state.soul?.seenDistricts ?? []);
  // the home district is the starting point, never a surprise scene
  return DISTRICTS.find((d) => d.unlockUnits > 0 && done >= d.unlockUnits && !seen.has(d.id)) ?? null;
}

export function withDistrictSeen(state: ProgressState, districtId: string): ProgressState {
  const seen = state.soul?.seenDistricts ?? [];
  if (seen.includes(districtId)) return state;
  return {
    ...state,
    soul: {
      ...(state.soul ?? { missionDone: {}, coffeeDays: [], seenDistricts: [], choices: {}, lastSeenDay: null }),
      seenDistricts: [...seen, districtId].slice(0, 32),
    },
  };
}

/* ---------------- returning characters ---------------- */

export interface SoulCharacter {
  id: string; name: string; color: string; role: Tri; line: Tri;
}

export const CHARACTERS: SoulCharacter[] = [
  { id: "lina", name: "Lina", color: "#C2187A",
    role: { darija: "صديقة ومغامرات", english: "Friend & adventures", francais: "Amie et aventures" },
    line: { darija: "يالاه، عندي ليك مغامرة جديدة!", english: "Come on, I have a new adventure for you!", francais: "Allez, j'ai une nouvelle aventure pour toi !" } },
  { id: "karim", name: "Karim", color: "#178A4C",
    role: { darija: "جار وصديق الحي", english: "Neighbour & friend", francais: "Voisin et ami" },
    line: { darija: "الحي كامل كيسول عليك.", english: "The whole neighbourhood asks about you.", francais: "Tout le quartier demande de tes nouvelles." } },
  { id: "leroy", name: "Mme Leroy", color: "#6A28C9",
    role: { darija: "المسؤولة في الأوتيل", english: "Hotel manager", francais: "Gouvernante à l'hôtel" },
    line: { darija: "الخدمة النقية كتبان. كمّل.", english: "Clean work shows. Keep going.", francais: "Le travail soigné se voit. Continue." } },
  { id: "sophie", name: "Sophie", color: "#D97706",
    role: { darija: "مسؤولة المطعم", english: "Restaurant manager", francais: "Responsable du restaurant" },
    line: { darija: "في الكوزينة، الهضرة السريعة هي كلشي.", english: "In the kitchen, fast talking is everything.", francais: "En cuisine, parler vite, c'est tout." } },
  { id: "yassine", name: "Yassine", color: "#12809A",
    role: { darija: "زميل في الخدمة", english: "Work colleague", francais: "Collègue de travail" },
    line: { darija: "أنا معاك في أول نهار، ما تخافش.", english: "I'm with you on day one, don't worry.", francais: "Je suis avec toi le premier jour, t'inquiète." } },
  { id: "nadia", name: "Nadia", color: "#0B6B8A",
    role: { darija: "في الوكالة", english: "At the agency", francais: "À l'agence" },
    line: { darija: "CV ديالك واجد؟ عندي مهمة ليك.", english: "Is your CV ready? I have a mission for you.", francais: "Ton CV est prêt ? J'ai une mission pour toi." } },
];

/**
 * Relationship warmth 0..5, earned from real activity in their world
 * (chapters/dialogues/entretien/speaking) + remembered choices.
 */
export function relationshipLevel(state: ProgressState, characterId: string): number {
  const chapters = Object.values(state.seasonChapters ?? {}).filter((c) => c.done).length;
  const dialogues = Object.values(state.dialogues ?? {}).filter((d) => d.done).length;
  const entretien = Object.values(state.entretienProgress ?? {}).filter((e) => e.done).length;
  const speaking = Object.values(state.speakingProgress ?? {}).filter((s) => s.done).length;
  const stories = Object.values(state.stories ?? {}).filter((s) => s.done).length + (state.storyStoriesTotal ?? 0);
  const charName = CHARACTERS.find((c) => c.id === characterId)?.name ?? characterId;
  const choices = Object.values(state.soul?.choices ?? {})
    .filter((c) => c.character === characterId || c.character === charName).length;
  const base: Record<string, number> = {
    lina: stories + chapters / 2,
    karim: dialogues + chapters / 3,
    leroy: entretien + speaking / 2,
    sophie: entretien + chapters / 3,
    yassine: speaking + dialogues / 2,
    nadia: entretien * 1.5,
  };
  const score = (base[characterId] ?? 0) + choices * 2;
  return Math.min(5, Math.floor(score / 2.5));
}

/* ---------------- story choices & callbacks ---------------- */

export function withChoice(
  state: ProgressState, key: string, character: string, line: string, at = Date.now(),
): ProgressState {
  return {
    ...state,
    soul: {
      ...(state.soul ?? { missionDone: {}, coffeeDays: [], seenDistricts: [], choices: {}, lastSeenDay: null }),
      choices: { ...(state.soul?.choices ?? {}), [key.slice(0, 120)]: { character, line: line.slice(0, 240), at } },
    },
  };
}

/** Latest remembered choice, as a callback line for home/map. */
export function latestCallback(state: ProgressState): { character: string; line: string } | null {
  const all = Object.values(state.soul?.choices ?? {}).sort((a, b) => b.at - a.at);
  return all[0] ? { character: all[0].character, line: all[0].line } : null;
}

/* ---------------- identity titles ---------------- */

export interface SoulTitle { id: string; label: Tri; test: (s: ProgressState) => boolean }

export const TITLES: SoulTitle[] = [
  { id: "arrive", label: { darija: "يالاه وصل لباريس", english: "Just arrived in Paris", francais: "Arrivé à Paris" },
    test: () => true },
  { id: "premier-bonjour", label: { darija: "أول Bonjour", english: "First Bonjour", francais: "Premier Bonjour" },
    test: (s) => Object.keys(s.soul?.missionDone ?? {}).length >= 1 || s.sessionsDone >= 1 },
  { id: "premiere-mission", label: { darija: "أول مهمة في الزنقة", english: "First street mission", francais: "Première mission dans la rue" },
    test: (s) => Object.keys(s.soul?.missionDone ?? {}).length >= 3 },
  { id: "marche", label: { darija: "كيهضر في السوق", english: "Talks at the market", francais: "Parle au marché" },
    test: (s) => doneUnitsTotal(s) >= 1 },
  { id: "premier-appel", label: { darija: "أول مكالمة", english: "First phone call", francais: "Premier appel" },
    test: (s) => Object.values(s.entretienProgress ?? {}).some((e) => e.attempts >= 1) },
  { id: "pret-entretien", label: { darija: "جاهز لمقابلة الخدمة", english: "Ready for the interview", francais: "Prêt pour l'entretien" },
    test: (s) => Object.values(s.entretienProgress ?? {}).filter((e) => e.done).length >= 3 },
  { id: "conteur", label: { darija: "كيقرا القصص", english: "Story reader", francais: "Lecteur d'histoires" },
    test: (s) => (s.storyStoriesTotal ?? 0) + Object.values(s.seasonChapters ?? {}).filter((c) => c.done).length >= 6 },
  { id: "regulier", label: { darija: "ما كيغيبش", english: "Never misses a day", francais: "Régulier" },
    test: (s) => s.streakCount >= 7 },
  { id: "parisien", label: { darija: "باريسي جديد", english: "New Parisian", francais: "Nouveau Parisien" },
    test: (s) => doneUnitsTotal(s) >= 16 },
];

export function earnedTitles(state: ProgressState): SoulTitle[] {
  return TITLES.filter((t) => t.test(state));
}

/** Highest earned title (identity shown on home/profile). */
export function currentTitle(state: ProgressState): SoulTitle {
  const earned = earnedTitles(state);
  return earned[earned.length - 1] ?? TITLES[0];
}

/* ---------------- feel: haptics + reduced motion ---------------- */

export function prefersReducedMotion(): boolean {
  try {
    return typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch { return false; }
}

/** Tiny guarded haptic tick. Silent when unsupported / reduced-motion. */
export function haptic(pattern: number | number[] = 10): void {
  try {
    if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
    if (prefersReducedMotion()) return;
    navigator.vibrate(pattern);
  } catch { /* haptics are a bonus, never a blocker */ }
}
