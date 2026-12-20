/**
 * Level curriculum map: spiral real-life curriculum, 8 units × A1/A2/B1/B2.
 * The SAME situations come back deeper at each level (se présenter →
 * raconter → expliquer son expérience → argumenter). Every unit links to
 * real content that already exists in the app: a season chapter, a dialogue,
 * a grammar lesson and an oral section / chunk group.
 *
 * Honest note: season chapters are A1/A2 core content. At B1/B2 the linked
 * chapter is a "challenge replay" — same story, but the speaking task and
 * exit check demand B-level language. The UI must label it that way.
 * No audio anywhere.
 */
import type { LearnerLevel, TriText } from "./seasons-types";
import type { ChunkGroup, OralSection } from "./oral";

export type { LearnerLevel, TriText };

export interface ExitQuestion {
  prompt: string;
  choices: [string, string, string];
  /** exact string, always one of `choices` */
  answer: string;
}

export interface CurriculumUnit {
  /** "a1-1" … "b2-8" */
  id: string;
  level: LearnerLevel;
  /** 1..8 inside the level */
  n: number;
  emoji: string;
  title: TriText;
  /** the real-life situation, in one line */
  situation: TriText;
  /** "I can…" outcome for this unit */
  canDo: TriText;
  grammarFocus: {
    /** short label, e.g. "être / avoir au présent" */
    label: string;
    /** id in data/grammar.ts grammarLessons */
    lessonId: string;
    /** extra linked lessons (spiral support), ids in grammarLessons */
    extraLessonIds?: string[];
  };
  vocabTarget: {
    /** new words to aim for in this unit */
    count: number;
    theme: TriText;
  };
  links: {
    /** id in data/seasons.ts allChapters (A1/A2 core; B1/B2 = challenge) */
    chapterId: string;
    /** id in data/dialogues.ts dialogues */
    dialogueId: string;
    /** id in data/oral.ts oralSections */
    oralSection?: OralSection;
    /** id in data/oral.ts chunkGroups */
    chunkGroup?: ChunkGroup;
  };
  /** say-it-out-loud task (typed / spoken to yourself — no audio in app) */
  speakingTask: TriText;
  /** exactly 5 questions; ≥4 correct = unit done */
  exitCheck: ExitQuestion[];
  estimatedDays: number;
}

export interface LevelCurriculumMeta {
  level: LearnerLevel;
  emoji: string;
  color: string;
  title: TriText;
  /** vocab promise for the level, e.g. "+200 kelma jdida" */
  vocabNote: TriText;
}

export const CURRICULUM_LEVELS: LearnerLevel[] = ["A1", "A2", "B1", "B2"];

export const LEVEL_CURRICULUM_META: Record<LearnerLevel, LevelCurriculumMeta> = {
  A1: {
    level: "A1", emoji: "🌱", color: "#178A4C",
    title: { darija: "Survie — n3ich lyoum", english: "Survival — get through the day", francais: "Survie — vivre la journée" },
    vocabNote: { darija: "≈ 320 kelma l'base dyal lyoum", english: "≈ 320 core everyday words", francais: "≈ 320 mots de base du quotidien" },
  },
  A2: {
    level: "A2", emoji: "💼", color: "#0B6B8A",
    title: { darija: "Routine w khedma", english: "Routines & work", francais: "Routine et travail" },
    vocabNote: { darija: "+200 kelma jdida f had niveau", english: "+200 new words at this level", francais: "+200 mots nouveaux à ce niveau" },
  },
  B1: {
    level: "B1", emoji: "🗣️", color: "#6A28C9",
    title: { darija: "Autonomie — nfassar w na3ti ra2yi", english: "Autonomy — explain & give opinions", francais: "Autonomie — expliquer et donner son avis" },
    vocabNote: { darija: "+200 kelma jdida f had niveau", english: "+200 new words at this level", francais: "+200 mots nouveaux à ce niveau" },
  },
  B2: {
    level: "B2", emoji: "🏆", color: "#9A3412",
    title: { darija: "Nuance pro — nna9ech b di99a", english: "Professional nuance — argue precisely", francais: "Nuance pro — argumenter avec précision" },
    vocabNote: { darija: "+150 kelma jdida f had niveau", english: "+150 new words at this level", francais: "+150 mots nouveaux à ce niveau" },
  },
};

/** Spiral promise, shown on the map. */
export const SPIRAL_NOTE: TriText = {
  darija: "Nafs lmaw9if kayt3awed f koul niveau, walakin a3ma9: t9addem rasek (A1) → t7ki tajribtek (A2) → tfassarha (B1) → tna9ech biha (B2).",
  english: "The same situations return at every level, deeper each time: introduce yourself (A1) → tell your experience (A2) → explain it (B1) → argue with it (B2).",
  francais: "Les mêmes situations reviennent à chaque niveau, plus profondes : te présenter (A1) → raconter ton expérience (A2) → l'expliquer (B1) → argumenter (B2).",
};

/* ---- compact authoring helpers (expanded to full objects below) ---- */

const t = (darija: string, english: string, francais: string): TriText => ({ darija, english, francais });

/** [prompt, correct, wrong, wrong] — answer position rotates deterministically. */
type Q = [string, string, string, string];
function exitCheck(qs: Q[]): ExitQuestion[] {
  return qs.map(([prompt, correct, w1, w2], i) => {
    const rot = (prompt.length + i) % 3;
    const choices = [correct, w1, w2];
    const rotated = [...choices.slice(rot), ...choices.slice(0, rot)] as [string, string, string];
    return { prompt, choices: rotated, answer: correct };
  });
}

type UnitInput = Omit<CurriculumUnit, "exitCheck"> & { exitCheck: Q[] };
const unit = (u: UnitInput): CurriculumUnit => ({ ...u, exitCheck: exitCheck(u.exitCheck) });

export const curriculumUnits: CurriculumUnit[] = [
  /* ================= A1 — Survie ================= */
  unit({
    id: "a1-1", level: "A1", n: 1, emoji: "👋",
    title: t("N9addem rasi", "Introduce myself", "Se présenter"),
    situation: t("Awel marra m3a nass jdad: l'université, lkhedma, les voisins", "First time with new people: university, work, neighbours", "Première fois avec des gens nouveaux : université, travail, voisins"),
    canDo: t("N9der ngol chkoun ana, mnin jit, ch7al 3ndi, w chnou kandir", "I can say who I am, where I'm from, my age and what I do", "Je peux dire qui je suis, d'où je viens, mon âge et ce que je fais"),
    grammarFocus: { label: "être / avoir au présent + pronoms (je, tu, il…)", lessonId: "etre-avoir", extraLessonIds: ["pronoms"] },
    vocabTarget: { count: 40, theme: t("Salutations, nationalités, métiers", "Greetings, nationalities, jobs", "Salutations, nationalités, métiers") },
    links: { chapterId: "etudiant-inscription-universite", dialogueId: "se-presenter", chunkGroup: "presentation" },
    speakingTask: t("Gol 5 jomal 3la rasek b sout 3ali: smiya, blad, 3mer, khedma/9raya, hobb", "Say 5 sentences about yourself out loud: name, country, age, work/studies, a hobby", "Dis 5 phrases sur toi à voix haute : nom, pays, âge, travail/études, un loisir"),
    estimatedDays: 4,
    exitCheck: [
      ["Je ___ Amine.", "suis", "es", "est"],
      ["J'ai 25 ___.", "ans", "an", "âge"],
      ["« Tu t'appelles comment ? » — …", "Je m'appelle Sara.", "J'ai Sara.", "Je habite Sara."],
      ["Je viens ___ Maroc.", "du", "de le", "des"],
      ["Elle est ___.", "marocaine", "marocain", "marocains"],
    ],
  }),
  unit({
    id: "a1-2", level: "A1", n: 2, emoji: "🏠",
    title: t("Lfamila w dar", "Family & home", "La famille et la maison"),
    situation: t("Tehder 3la familtek w fin saken m3a shabek wla proprio", "Talk about your family and where you live, with friends or a landlord", "Parler de ta famille et de ton logement, avec des amis ou un propriétaire"),
    canDo: t("N9der nwasaf dari w familti b kalimat sahlin", "I can describe my home and my family in simple words", "Je peux décrire ma maison et ma famille avec des mots simples"),
    grammarFocus: { label: "articles un/une/le/la + adjectifs (grand, petit…)", lessonId: "articles", extraLessonIds: ["adjectifs"] },
    vocabTarget: { count: 40, theme: t("Famille, pièces dyal dar, meubles", "Family, rooms, furniture", "Famille, pièces de la maison, meubles") },
    links: { chapterId: "etudiant-logement-proprio", dialogueId: "louer-appartement", chunkGroup: "logement" },
    speakingTask: t("Wasaf darek: ch7al men bit, fin lkouzina, m3a men saken — 6 jomal", "Describe your home: how many rooms, where the kitchen is, who you live with — 6 sentences", "Décris ton logement : combien de pièces, où est la cuisine, avec qui tu habites — 6 phrases"),
    estimatedDays: 4,
    exitCheck: [
      ["C'est ___ maison.", "ma", "mon", "mes"],
      ["Il y a ___ chambres.", "deux", "de", "du"],
      ["Ma mère est dans la ___.", "cuisine", "cuisines", "cuisiner"],
      ["J'habite ___ Paris.", "à", "en", "au"],
      ["___ frère s'appelle Yassine.", "Mon", "Ma", "Mes"],
    ],
  }),
  unit({
    id: "a1-3", level: "A1", n: 3, emoji: "🛒",
    title: t("Les courses w café", "Shopping & café", "Les courses et le café"),
    situation: t("Boulangerie, souk, café: tcommandi w tkhelles bla khawf", "Bakery, market, café: order and pay without fear", "Boulangerie, marché, café : commander et payer sans peur"),
    canDo: t("N9der ncommandi, nsawwel 3la taman, w nkhelles", "I can order, ask the price, and pay", "Je peux commander, demander le prix et payer"),
    grammarFocus: { label: "vouloir / pouvoir + questions (combien ? vous désirez ?)", lessonId: "verbes-cles", extraLessonIds: ["questions"] },
    vocabTarget: { count: 45, theme: t("Mekla, boissons, flous w taman", "Food, drinks, money & prices", "Nourriture, boissons, argent et prix") },
    links: { chapterId: "retail-boulangerie-premier-jour", dialogueId: "boulangerie", chunkGroup: "courses" },
    speakingTask: t("L3ab rôle dyal client f café: salam, commande, taman, khallas, merci — b sout 3ali", "Play the café customer: hello, order, price, pay, thanks — out loud", "Joue le client au café : bonjour, commande, prix, payer, merci — à voix haute"),
    estimatedDays: 5,
    exitCheck: [
      ["Je voudrais ___ café, s'il vous plaît.", "un", "une", "des"],
      ["Ça coûte ___ ?", "combien", "comment", "quand"],
      ["À la boulangerie, on achète…", "du pain", "un billet", "une chambre"],
      ["Je prends ___ croissants.", "deux", "du", "de la"],
      ["« L'addition, s'il vous plaît » = …", "Je veux payer.", "Je veux dormir.", "Je veux partir en train."],
    ],
  }),
  unit({
    id: "a1-4", level: "A1", n: 4, emoji: "🚆",
    title: t("Transport w tri9", "Transport & directions", "Transport et chemin"),
    situation: t("RER, bus, gare: tsawwel 3la tri9 w tchri billet", "RER, bus, station: ask the way and buy a ticket", "RER, bus, gare : demander ton chemin et acheter un billet"),
    canDo: t("N9der nsawwel fin kayn chi blasa w nefhem jawab sahil", "I can ask where a place is and understand a simple answer", "Je peux demander où est un lieu et comprendre une réponse simple"),
    grammarFocus: { label: "prépositions de lieu (à, en, chez, près de…)", lessonId: "prepositions" },
    vocabTarget: { count: 40, theme: t("Gare, RER, directions, lwa9t", "Station, RER, directions, time", "Gare, RER, directions, l'heure") },
    links: { chapterId: "etudiant-banque-rer", dialogueId: "chemin", chunkGroup: "transport" },
    speakingTask: t("Sawwel 3la tri9 l la gare b 3 tari9at, w gol kifach ghadi temchi l khedma", "Ask the way to the station 3 ways, and say how you get to work", "Demande le chemin de la gare de 3 façons, et dis comment tu vas au travail"),
    estimatedDays: 4,
    exitCheck: [
      ["Le train part ___ 8 heures.", "à", "en", "de"],
      ["Je vais ___ la gare.", "à", "en", "chez"],
      ["Pardon, où est ___ métro ?", "le", "la", "les"],
      ["Tournez ___ gauche.", "à", "en", "de"],
      ["Le bus est ___ retard.", "en", "à", "de"],
    ],
  }),
  unit({
    id: "a1-5", level: "A1", n: 5, emoji: "🧹",
    title: t("Awel nhar f lkhedma", "First day at work", "Premier jour au travail"),
    situation: t("Restaurant, hôtel, magasin: awel nhar m3a chef w collègues", "Restaurant, hotel, shop: first day with the boss and colleagues", "Restaurant, hôtel, magasin : premier jour avec le chef et les collègues"),
    canDo: t("N9der nefhem instructions sahlin w ngol chnou khassni", "I can understand simple instructions and say what I need", "Je peux comprendre des instructions simples et dire ce qu'il me faut"),
    grammarFocus: { label: "verbes en -er au présent (travailler, commencer…)", lessonId: "verbes-er" },
    vocabTarget: { count: 45, theme: t("Khedma, horaires, outils, sécurité", "Work, schedules, tools, safety", "Travail, horaires, outils, sécurité") },
    links: { chapterId: "emploi-premier-jour", dialogueId: "entretien", chunkGroup: "travail" },
    speakingTask: t("9addem rasek l chef: smiya, awel nhar, w sawlo 3la planning w les outils", "Introduce yourself to the boss: name, first day, ask about the schedule and tools", "Présente-toi au chef : nom, premier jour, demande le planning et les outils"),
    estimatedDays: 5,
    exitCheck: [
      ["Je commence ___ 7 heures.", "à", "en", "de"],
      ["Mon chef est ___ restaurant.", "au", "à le", "en le"],
      ["C'est mon ___ jour.", "premier", "première", "premiers"],
      ["Je dois porter des ___ de sécurité.", "chaussures", "chaussure", "chapeau"],
      ["« Bon courage ! » = …", "Travaille bien !", "Dors bien !", "Mange bien !"],
    ],
  }),
  unit({
    id: "a1-6", level: "A1", n: 6, emoji: "🚑",
    title: t("Santé w urgence", "Health & emergencies", "Santé et urgences"),
    situation: t("Mrid, tjarra7ti, wla mochkil kbir: tgol chnou wa9e3 b zerba", "Sick, hurt, or a big problem: say what happened, fast", "Malade, blessé, ou gros problème : dire vite ce qui s'est passé"),
    canDo: t("N9der ngol fin kayderni w chnou wa9e3 l bare7", "I can say where it hurts and what happened yesterday", "Je peux dire où j'ai mal et ce qui s'est passé hier"),
    grammarFocus: { label: "passé composé intro + avoir ou être ?", lessonId: "passe-compose", extraLessonIds: ["avoir-ou-etre"] },
    vocabTarget: { count: 40, theme: t("Corps, douleur, médecin, pharmacie", "Body, pain, doctor, pharmacy", "Corps, douleur, médecin, pharmacie") },
    links: { chapterId: "hotel-objet-perdu-fuite", dialogueId: "medecin", chunkGroup: "sante" },
    speakingTask: t("Gol l médecin: fin kayderrek, men imta, w chnou khditi — 5 jomal", "Tell the doctor: where it hurts, since when, what you took — 5 sentences", "Dis au médecin : où tu as mal, depuis quand, ce que tu as pris — 5 phrases"),
    estimatedDays: 5,
    exitCheck: [
      ["Hier, je ___ tombé.", "suis", "ai", "est"],
      ["J'ai ___ au dos.", "mal", "maux", "malade"],
      ["Elle a ___ un médicament.", "pris", "prend", "prendre"],
      ["Nous sommes ___ chez le médecin.", "allés", "allé", "aller"],
      ["Je n'ai pas ___ hier.", "dormi", "dormir", "dors"],
    ],
  }),
  unit({
    id: "a1-7", level: "A1", n: 7, emoji: "🎉",
    title: t("Wa9t faragh w shab", "Free time & friends", "Temps libre et amis"),
    situation: t("Weekend m3a shab: plans, météo, invitations", "Weekend with friends: plans, weather, invitations", "Week-end avec des amis : plans, météo, invitations"),
    canDo: t("N9der ngol chnou ghadi ndir ghadda w n3red 3la sahbi", "I can say what I'll do tomorrow and invite a friend", "Je peux dire ce que je vais faire demain et inviter un ami"),
    grammarFocus: { label: "futur proche (je vais + infinitif)", lessonId: "futur-proche" },
    vocabTarget: { count: 40, theme: t("Loisirs, météo, iyam w lwa9t", "Hobbies, weather, days & time", "Loisirs, météo, jours et heure") },
    links: { chapterId: "etudiant-amis-soiree", dialogueId: "meteo-weekend", chunkGroup: "amis" },
    speakingTask: t("Gol plan dyal weekend dyalek b « je vais… » — 6 jomal", "Say your weekend plan with « je vais… » — 6 sentences", "Dis ton plan du week-end avec « je vais… » — 6 phrases"),
    estimatedDays: 4,
    exitCheck: [
      ["Demain, je vais ___ mes amis.", "voir", "vois", "vu"],
      ["On va ___ au parc.", "aller", "allez", "allons"],
      ["Il fait ___ aujourd'hui.", "beau", "belle", "beaux"],
      ["Tu veux venir ___ moi ?", "chez", "à", "en"],
      ["Ce soir, nous allons ___ un film.", "regarder", "regarde", "regardé"],
    ],
  }),
  unit({
    id: "a1-8", level: "A1", n: 8, emoji: "📄",
    title: t("Admin sahil", "Simple paperwork", "Admin simple"),
    situation: t("Banque, préfecture, association: papiers w rendez-vous", "Bank, prefecture, association: papers and appointments", "Banque, préfecture, association : papiers et rendez-vous"),
    canDo: t("N9der ngol chnou 3ndi w chnou ma 3ndich, w ntalab rendez-vous", "I can say what I have and don't have, and ask for an appointment", "Je peux dire ce que j'ai et ce que je n'ai pas, et demander un rendez-vous"),
    grammarFocus: { label: "négation (ne…pas, ne…plus, ne…personne)", lessonId: "negation" },
    vocabTarget: { count: 35, theme: t("Papiers, banque, rendez-vous", "Papers, bank, appointments", "Papiers, banque, rendez-vous") },
    links: { chapterId: "emploi-documents", dialogueId: "banque-virement", chunkGroup: "banque" },
    speakingTask: t("Gol chnou papiers 3ndek w chnou na9sek, w talab rendez-vous b politesse", "Say which papers you have and which are missing, and politely ask for an appointment", "Dis quels papiers tu as et lesquels manquent, et demande un rendez-vous poliment"),
    estimatedDays: 5,
    exitCheck: [
      ["Je n'ai pas ___ passeport.", "de", "du", "des"],
      ["Choisis la phrase correcte :", "Il n'y a personne.", "Il n'y a pas personne.", "Il y a ne personne."],
      ["« Je n'ai plus d'argent » = …", "Avant j'avais de l'argent, maintenant non.", "Je n'ai jamais d'argent.", "J'ai beaucoup d'argent."],
      ["Où est ___ préfecture ?", "la", "le", "les"],
      ["Je dois ___ un rendez-vous.", "prendre", "prends", "pris"],
    ],
  }),
  /* ================= A2 — Routine w khedma (+200 kelma) ================= */
  unit({
    id: "a2-1", level: "A2", n: 1, emoji: "📖",
    title: t("N7ki lpassé", "Tell the past", "Raconter le passé"),
    situation: t("T7ki weekend, nhar khedma, wla histoire sgira l shabek", "Tell your weekend, a work day, or a small story to friends", "Raconter ton week-end, une journée de travail, ou une petite histoire"),
    canDo: t("N9der n7ki histoire b passé composé w imparfait bla ma ntkharba9", "I can tell a story with passé composé and imparfait without mixing them up", "Je peux raconter une histoire au passé composé et à l'imparfait sans les mélanger"),
    grammarFocus: { label: "passé composé vs imparfait", lessonId: "imparfait-vs-passe-compose", extraLessonIds: ["imparfait"] },
    vocabTarget: { count: 25, theme: t("Connecteurs dyal l7kaya: d'abord, ensuite, soudain…", "Story connectors: d'abord, ensuite, soudain…", "Connecteurs du récit : d'abord, ensuite, soudain…") },
    links: { chapterId: "resto-rush-samedi", dialogueId: "meteo-weekend", chunkGroup: "raconter" },
    speakingTask: t("7ki nhar s3ib f lkhedma: l'ambiance b imparfait, l'événements b passé composé — 8 jomal", "Tell a hard day at work: background in imparfait, events in passé composé — 8 sentences", "Raconte une journée difficile au travail : décor à l'imparfait, événements au passé composé — 8 phrases"),
    estimatedDays: 6,
    exitCheck: [
      ["Quand j'étais enfant, je ___ au Maroc.", "habitais", "ai habité", "habite"],
      ["Soudain, le téléphone ___.", "a sonné", "sonnait", "sonne"],
      ["« Tous les samedis » = habitude → imparfait : Nous ___ au marché.", "allions", "allons", "irons"],
      ["D'abord j'ai mangé, ensuite je ___.", "suis sorti", "sortais", "sors"],
      ["« Je travaillais » est…", "à l'imparfait", "au passé composé", "au futur"],
    ],
  }),
  unit({
    id: "a2-2", level: "A2", n: 2, emoji: "🗓️",
    title: t("Routine w planning", "Routines & schedules", "Routine et planning"),
    situation: t("Planning dyal lkhedma, changements, w tsawwel 3la les horaires", "Work schedule, changes, asking about hours", "Planning de travail, changements, questions sur les horaires"),
    canDo: t("N9der nfassar routine dyali w planning dyal simana", "I can explain my routine and my weekly schedule", "Je peux expliquer ma routine et mon planning de la semaine"),
    grammarFocus: { label: "depuis / pendant / il y a", lessonId: "depuis-pendant-il-y-a" },
    vocabTarget: { count: 25, theme: t("Horaires, shifts, repos, heures sup", "Hours, shifts, days off, overtime", "Horaires, services, repos, heures supplémentaires") },
    links: { chapterId: "resto-fermeture-planning", dialogueId: "telephone", chunkGroup: "travail" },
    speakingTask: t("Fassar simana dyalek: imta katbda, imta katssali, nhar repos — w gol men imta katkhadem hna", "Explain your week: start, finish, day off — and say since when you work here", "Explique ta semaine : début, fin, jour de repos — et dis depuis quand tu travailles ici"),
    estimatedDays: 5,
    exitCheck: [
      ["Je travaille ici ___ 2023.", "depuis", "pendant", "il y a"],
      ["J'ai travaillé ___ trois heures.", "pendant", "depuis", "à"],
      ["Mon planning change ___ semaine.", "chaque", "chaques", "chacun"],
      ["Je commence tôt, ___ je me lève à 5h.", "donc", "mais", "parce que"],
      ["Il y a deux ans, je ___ à Lyon.", "habitais", "habite", "habiterai"],
    ],
  }),
  unit({
    id: "a2-3", level: "A2", n: 3, emoji: "🏦",
    title: t("Logement w banque", "Housing & bank", "Logement et banque"),
    situation: t("Loyer, caution, virement, w mochkil f dar m3a proprio", "Rent, deposit, transfers, and a problem at home with the landlord", "Loyer, caution, virement, et un problème à la maison avec le propriétaire"),
    canDo: t("N9der nfassar mochkil f dar w ndir virement bla ghalat", "I can explain a problem at home and make a transfer without mistakes", "Je peux expliquer un problème à la maison et faire un virement sans erreur"),
    grammarFocus: { label: "pronoms y / en (j'y habite, j'en ai besoin)", lessonId: "y-en" },
    vocabTarget: { count: 25, theme: t("Loyer, charges, virement, facture", "Rent, charges, transfers, bills", "Loyer, charges, virement, facture") },
    links: { chapterId: "etudiant-logement-proprio", dialogueId: "banque-virement", chunkGroup: "logement" },
    speakingTask: t("3ayyet l proprio: kayn fuite f lkouzina, fassar w talab réparation b politesse", "Call the landlord: there's a leak in the kitchen, explain and politely ask for a repair", "Appelle le propriétaire : il y a une fuite dans la cuisine, explique et demande une réparation poliment"),
    estimatedDays: 6,
    exitCheck: [
      ["Tu habites à Paris ? — Oui, j'___ habite.", "y", "en", "le"],
      ["Tu veux du pain ? — Oui, j'___ veux.", "en", "y", "le"],
      ["Le loyer est de 600 euros ___ mois.", "par", "pour", "à"],
      ["Je dois faire un ___ à mon propriétaire.", "virement", "retrait", "découvert"],
      ["La caution, c'est…", "l'argent donné au début", "le loyer de chaque mois", "la facture d'électricité"],
    ],
  }),
  unit({
    id: "a2-4", level: "A2", n: 4, emoji: "💼",
    title: t("Entretien: tajribti", "Interview: my experience", "Entretien : mon expérience"),
    situation: t("Recruteur kayssawlek 3la tajribtek w 3lach nta l a7sen", "A recruiter asks about your experience and why you're the right person", "Un recruteur te demande ton expérience et pourquoi toi"),
    canDo: t("N9der n7ki tajribti w qualités dyali b tari9a wadha", "I can talk about my experience and qualities clearly", "Je peux parler de mon expérience et de mes qualités clairement"),
    grammarFocus: { label: "relatif qui / que / où + conditionnel de politesse", lessonId: "relatif", extraLessonIds: ["conditionnel-politesse"] },
    vocabTarget: { count: 25, theme: t("Qualités, expérience, CV, disponibilité", "Qualities, experience, CV, availability", "Qualités, expérience, CV, disponibilité") },
    links: { chapterId: "emploi-entretien-experience", dialogueId: "entretien-approfondi", chunkGroup: "entretien" },
    speakingTask: t("Jawb 3la « Parlez-moi de votre expérience » f da9i9a wa7da, b sout 3ali", "Answer « Parlez-moi de votre expérience » in one minute, out loud", "Réponds à « Parlez-moi de votre expérience » en une minute, à voix haute"),
    estimatedDays: 6,
    exitCheck: [
      ["Le travail ___ j'ai fait avant était en cuisine.", "que", "qui", "où"],
      ["C'est le chef ___ m'a appelé.", "qui", "que", "dont"],
      ["J'ai de l'expérience ___ restauration.", "en", "dans le", "à la"],
      ["« Je suis ponctuel » veut dire…", "J'arrive à l'heure.", "Je travaille vite.", "Je suis fatigué."],
      ["Je pourrais commencer ___ lundi prochain.", "dès", "depuis", "pendant"],
    ],
  }),
  unit({
    id: "a2-5", level: "A2", n: 5, emoji: "💊",
    title: t("Santé b tafsil", "Health in detail", "La santé en détail"),
    situation: t("Médecin, pharmacie, arrêt de travail: tfassar mzyan", "Doctor, pharmacy, sick leave: explain properly", "Médecin, pharmacie, arrêt de travail : bien expliquer"),
    canDo: t("N9der nwasaf symptômes w nefhem ordonnance", "I can describe symptoms and understand a prescription", "Je peux décrire des symptômes et comprendre une ordonnance"),
    grammarFocus: { label: "modaux + infinitif (il faut, devoir, pouvoir)", lessonId: "modaux-infinitif" },
    vocabTarget: { count: 25, theme: t("Symptômes, médicaments, rendez-vous médical", "Symptoms, medicine, medical appointments", "Symptômes, médicaments, rendez-vous médical") },
    links: { chapterId: "resto-assiette-cassee", dialogueId: "pharmacie", chunkGroup: "sante" },
    speakingTask: t("Fassar l médecin symptômes dyalek men 3 iyam, w sawlo chnou khassek tdir", "Explain your symptoms for 3 days to the doctor, and ask what you must do", "Explique tes symptômes depuis 3 jours au médecin, et demande ce que tu dois faire"),
    estimatedDays: 5,
    exitCheck: [
      ["Il faut ___ ce médicament deux fois par jour.", "prendre", "prends", "pris"],
      ["Je dois ___ le médecin demain.", "voir", "vois", "vu"],
      ["Choisis la phrase correcte :", "Tu peux m'aider ?", "Tu peux aider me ?", "Peux-tu m'aider tu ?"],
      ["J'ai mal ___ gorge.", "à la", "au", "aux"],
      ["Le médecin m'a donné une ___.", "ordonnance", "recette", "facture"],
    ],
  }),
  unit({
    id: "a2-6", level: "A2", n: 6, emoji: "🧳",
    title: t("Voyages w RER", "Travel & RER", "Voyages et RER"),
    situation: t("Retard, correspondance, billet ghalat: t7ell mochkil f transport", "Delay, connection, wrong ticket: solve a transport problem", "Retard, correspondance, mauvais billet : régler un problème de transport"),
    canDo: t("N9der n7ell mochkil f gare w nfassar retard l chef", "I can solve a problem at the station and explain a delay to my boss", "Je peux régler un problème à la gare et expliquer un retard au chef"),
    grammarFocus: { label: "pronoms doubles (je le lui donne)", lessonId: "pronoms-doubles", extraLessonIds: ["pronoms-cod-coi"] },
    vocabTarget: { count: 25, theme: t("Retard, correspondance, abonnement, contrôle", "Delays, connections, passes, ticket checks", "Retard, correspondance, abonnement, contrôle") },
    links: { chapterId: "logistique-livraison-client-absent", dialogueId: "gare", chunkGroup: "transport" },
    speakingTask: t("3ayyet l chef: RER m3attal, fassar sabab w imta ghadi twsal", "Call your boss: the RER is late, explain why and when you'll arrive", "Appelle ton chef : le RER est en retard, explique pourquoi et quand tu arriveras"),
    estimatedDays: 5,
    exitCheck: [
      ["Tu donnes le billet au contrôleur ? — Oui, je ___ donne.", "le lui", "lui le", "le leur"],
      ["Je te prête mon pass, tu ___ rends demain.", "me le", "le me", "te le"],
      ["Le RER est ___ retard à cause d'un incident.", "en", "à", "de"],
      ["« Un aller-retour » = …", "aller et revenir", "seulement aller", "deux personnes"],
      ["Je lui ai envoyé l'adresse, il ___ a reçue.", "l'", "lui", "en"],
    ],
  }),
  unit({
    id: "a2-7", level: "A2", n: 7, emoji: "💭",
    title: t("Opinions sahlin", "Simple opinions", "Opinions simples"),
    situation: t("Tkhtar, tqaren, w tgol ra2yek m3a shab w collègues", "Choose, compare, and give your opinion with friends and colleagues", "Choisir, comparer, et donner ton avis avec amis et collègues"),
    canDo: t("N9der nqaren joj hwayej w ngol achmen a7sen w 3lach", "I can compare two things and say which is better and why", "Je peux comparer deux choses et dire laquelle est mieux et pourquoi"),
    grammarFocus: { label: "comparatif (plus / moins / aussi… que)", lessonId: "comparatif" },
    vocabTarget: { count: 25, theme: t("Préférences, goûts, choix", "Preferences, tastes, choices", "Préférences, goûts, choix") },
    links: { chapterId: "etudiant-amis-soiree", dialogueId: "vetements", oralSection: "accord" },
    speakingTask: t("Qaren bin joj khedmat wla joj mdoun, w gol achmen katfaddel w 3lach — 6 jomal", "Compare two jobs or two cities, say which you prefer and why — 6 sentences", "Compare deux métiers ou deux villes, dis lequel tu préfères et pourquoi — 6 phrases"),
    estimatedDays: 5,
    exitCheck: [
      ["Le train va vite, le bus va lentement. Le train est ___ rapide que le bus.", "plus", "moins", "aussi"],
      ["Paris est ___ grande ville de France.", "la plus", "plus", "le plus"],
      ["Ce pull coûte 30 €, l'autre 50 €. Ce pull est ___ cher que l'autre.", "moins", "plus", "aussi"],
      ["Je préfère le thé ___ café.", "au", "que le", "du"],
      ["C'est le ___ jour de la semaine !", "meilleur", "meilleure", "mieux"],
    ],
  }),
  unit({
    id: "a2-8", level: "A2", n: 8, emoji: "🔮",
    title: t("Projets w mosta9bal", "Plans & future", "Projets et avenir"),
    situation: t("CDI, formation, projets: tehder 3la ghadda b thi9a", "Permanent contract, training, plans: talk about tomorrow with confidence", "CDI, formation, projets : parler de demain avec confiance"),
    canDo: t("N9der ngol projets dyali l 3am jay b futur simple", "I can talk about my plans for next year in the futur simple", "Je peux parler de mes projets pour l'année prochaine au futur simple"),
    grammarFocus: { label: "futur simple vs futur proche", lessonId: "futur-simple", extraLessonIds: ["futur-proche-vs-simple"] },
    vocabTarget: { count: 25, theme: t("Contrat, formation, objectifs", "Contracts, training, goals", "Contrat, formation, objectifs") },
    links: { chapterId: "emploi-contrat-salaire", dialogueId: "appel-entreprise", chunkGroup: "rendez-vous" },
    speakingTask: t("Gol 3 projets l 3am jay b futur simple, w chnou ghadi tdir bach twsal lihom", "Say 3 plans for next year in futur simple, and what you'll do to reach them", "Dis 3 projets pour l'année prochaine au futur simple, et ce que tu feras pour y arriver"),
    estimatedDays: 6,
    exitCheck: [
      ["Demain, je ___ le recruteur.", "appellerai", "appelais", "appeler"],
      ["Nous ___ à 9h demain.", "partirons", "partions", "partir"],
      ["L'année prochaine, tu ___ un CDI.", "auras", "avais", "avoir"],
      ["Quand j'___ mon diplôme, je chercherai un travail.", "aurai", "aie", "avais"],
      ["« Je te rappellerai » = …", "Je vais te téléphoner encore.", "Je t'ai téléphoné.", "Téléphone-moi."],
    ],
  }),
  /* ================= B1 — Autonomie (+200 kelma) =================
     Chapters below are A1/A2 core stories replayed as a B1 challenge. */
  unit({
    id: "b1-1", level: "B1", n: 1, emoji: "🧭",
    title: t("Tajriba pro b tafsil", "Professional experience in detail", "Expérience pro en détail"),
    situation: t("Entretien approfondi: t7ki parcours dyalek w chnou t3allemti", "In-depth interview: tell your path and what you learned", "Entretien approfondi : raconter ton parcours et ce que tu as appris"),
    canDo: t("N9der nfassar parcours dyali w compétences dyali b amtila", "I can explain my path and skills with examples", "Je peux expliquer mon parcours et mes compétences avec des exemples"),
    grammarFocus: { label: "gérondif (en travaillant, j'ai appris…)", lessonId: "gerondif" },
    vocabTarget: { count: 25, theme: t("Compétences, responsabilités, résultats", "Skills, responsibilities, results", "Compétences, responsabilités, résultats") },
    links: { chapterId: "emploi-entretien-experience", dialogueId: "entretien-approfondi", chunkGroup: "entretien" },
    speakingTask: t("7ki parcours dyalek f joj d9aye9: bda b « En commençant… », w salé b chnou t3allemti", "Tell your path in two minutes: start with « En commençant… », end with what you learned", "Raconte ton parcours en deux minutes : commence par « En commençant… », finis par ce que tu as appris"),
    estimatedDays: 7,
    exitCheck: [
      ["___ travaillant en cuisine, j'ai appris la rapidité.", "En", "Dans", "Pour"],
      ["Il a trouvé un travail ___ envoyant son CV partout.", "en", "par", "pour"],
      ["« En arrivant, j'ai vu le chef » = …", "quand je suis arrivé", "avant d'arriver", "sans arriver"],
      ["Elle parle ___ souriant.", "en", "à", "de"],
      ["J'ai progressé ___ pratiquant chaque jour.", "en", "parce que", "mais"],
    ],
  }),
  unit({
    id: "b1-2", level: "B1", n: 2, emoji: "🧯",
    title: t("Machakil w holoul", "Problems & solutions", "Problèmes et solutions"),
    situation: t("Client ghadban, fuite, retard: tqtareh hal w theddi lwa9t", "Angry client, leak, delay: propose a solution and calm things down", "Client en colère, fuite, retard : proposer une solution et calmer la situation"),
    canDo: t("N9der nfassar mochkil, nqtareh hal, w ntfawed b hodo2", "I can explain a problem, propose a solution, and negotiate calmly", "Je peux expliquer un problème, proposer une solution et négocier calmement"),
    grammarFocus: { label: "conditionnel présent (je devrais, on pourrait…)", lessonId: "conditionnel-present" },
    vocabTarget: { count: 25, theme: t("Réclamation, excuse, solution, délai", "Complaints, apologies, solutions, deadlines", "Réclamation, excuse, solution, délai") },
    links: { chapterId: "hotel-objet-perdu-fuite", dialogueId: "urgence-probleme", chunkGroup: "urgence" },
    speakingTask: t("Client kayghawwet 3la retard: i3tader, fassar, w qtareh hal b conditionnel", "A client is shouting about a delay: apologise, explain, propose a solution in the conditional", "Un client crie à cause d'un retard : excuse-toi, explique, propose une solution au conditionnel"),
    estimatedDays: 7,
    exitCheck: [
      ["À ta place, je ___ le technicien.", "appellerais", "appelle", "appelais"],
      ["Il y a une fuite : il faudrait ___ l'eau.", "couper", "coupes", "coupé"],
      ["« Je ferais mieux de partir » = …", "C'est une bonne idée de partir.", "Je suis déjà parti.", "Je ne pars jamais."],
      ["Si j'avais le temps, je ___.", "viendrais", "viendrai", "viens"],
      ["On ___ appeler un technicien, ce serait plus sûr.", "pourrait", "pouvoir", "pouvant"],
    ],
  }),
  unit({
    id: "b1-3", level: "B1", n: 3, emoji: "🎩",
    title: t("Politesse w hypothèses", "Politeness & hypotheses", "Politesse et hypothèses"),
    situation: t("Ttalab service kbir, w tehder 3la « ila kan… » bla ma tjra7 hadd", "Ask a big favour, and talk about « if… » without offending anyone", "Demander un grand service, et parler de « si… » sans blesser personne"),
    canDo: t("N9der ntalab b politesse kbira w nfassar hypothèses", "I can ask very politely and explain hypotheses", "Je peux demander très poliment et expliquer des hypothèses"),
    grammarFocus: { label: "si + imparfait → conditionnel ; je voudrais / pourriez-vous", lessonId: "conditionnel-present", extraLessonIds: ["conditionnel-politesse"] },
    vocabTarget: { count: 25, theme: t("Demandes polies, services, conditions", "Polite requests, favours, conditions", "Demandes polies, services, conditions") },
    links: { chapterId: "retail-reclamation-remboursement", dialogueId: "demande-polie", chunkGroup: "demander" },
    speakingTask: t("Talab men chef ybeddel lik planning, b 3 jomal polies b conditionnel", "Ask your boss to change your schedule, with 3 polite conditional sentences", "Demande à ton chef de changer ton planning, avec 3 phrases polies au conditionnel"),
    estimatedDays: 6,
    exitCheck: [
      ["Si tu venais demain, on ___ travailler ensemble.", "pourrait", "pourra", "peut"],
      ["Forme polie : Je ___ un renseignement, s'il vous plaît.", "voudrais", "voulais", "vouloir"],
      ["Si j'étais chef, je ___ les horaires.", "changerais", "changerai", "change"],
      ["Pourriez-vous ___ répéter ?", "me", "moi", "je"],
      ["« Au cas où il pleuvrait » = …", "si peut-être il pleut", "parce qu'il pleut", "quand il a plu"],
    ],
  }),
  unit({
    id: "b1-4", level: "B1", n: 4, emoji: "⚖️",
    title: t("Il faut que…", "Il faut que… (subjunctive)", "Il faut que… (subjonctif)"),
    situation: t("Règles dyal lkhedma, obligations, w chnou khass ytdar", "Work rules, obligations, and what must be done", "Règles du travail, obligations, et ce qui doit être fait"),
    canDo: t("N9der ngol obligations w souhaits b subjonctif s7i7", "I can express obligations and wishes with correct subjunctive", "Je peux exprimer des obligations et des souhaits au subjonctif correct"),
    grammarFocus: { label: "subjonctif présent (il faut que tu sois…)", lessonId: "subjonctif-present" },
    vocabTarget: { count: 25, theme: t("Obligations, règles, souhaits", "Obligations, rules, wishes", "Obligations, règles, souhaits") },
    links: { chapterId: "resto-instructions-chef", dialogueId: "restaurant", chunkGroup: "travail" },
    speakingTask: t("Fassar 5 règles l collègue jdid b « il faut que… » w « il est important que… »", "Explain 5 rules to a new colleague with « il faut que… » and « il est important que… »", "Explique 5 règles à un nouveau collègue avec « il faut que… » et « il est important que… »"),
    estimatedDays: 8,
    exitCheck: [
      ["Il faut que tu ___ à l'heure.", "sois", "es", "être"],
      ["Je veux qu'il ___ demain.", "vienne", "vient", "venir"],
      ["Bien qu'il ___ fatigué, il travaille.", "soit", "est", "être"],
      ["Il est important que nous ___ le contrat.", "lisions", "lisons", "lire"],
      ["Je ne pense pas qu'elle ___ raison.", "ait", "a", "avoir"],
    ],
  }),
  unit({
    id: "b1-5", level: "B1", n: 5, emoji: "🗞️",
    title: t("Discours rapporté", "Reported speech", "Discours rapporté"),
    situation: t("Tna9el kalam chef, recruteur wla sahbek bla ma tbeddel lma3na", "Pass on what the boss, recruiter or a friend said without changing the meaning", "Rapporter les paroles du chef, du recruteur ou d'un ami sans changer le sens"),
    canDo: t("N9der nna9el kalam nass b tari9a s7i7a f lpassé", "I can report what people said correctly in the past", "Je peux rapporter les paroles des gens correctement au passé"),
    grammarFocus: { label: "discours rapporté (il a dit qu'il était…)", lessonId: "discours-rapporte" },
    vocabTarget: { count: 25, theme: t("Verbes dyal lhadra: annoncer, promettre, demander…", "Speech verbs: annoncer, promettre, demander…", "Verbes de parole : annoncer, promettre, demander…") },
    links: { chapterId: "emploi-appel-recruteur", dialogueId: "telephone", oralSection: "fillers" },
    speakingTask: t("7ki appel dyal recruteur l sahbek: chnou gal, chnou sawlek, chnou wa3dek", "Tell a friend about the recruiter's call: what he said, asked, and promised", "Raconte l'appel du recruteur à un ami : ce qu'il a dit, demandé et promis"),
    estimatedDays: 7,
    exitCheck: [
      ["Il a dit : « Je suis fatigué. » → Il a dit qu'il ___ fatigué.", "était", "est", "sera"],
      ["Elle demande : « Tu viens ? » → Elle demande si tu ___.", "viens", "viens-tu", "venir"],
      ["Le chef a dit : « Fermez la porte. » → Il a dit ___ fermer la porte.", "de", "à", "que"],
      ["Il m'a demandé où j'___.", "habitais", "habiter", "habitez"],
      ["« Elle a annoncé qu'elle partirait » : ses mots ?", "« Je partirai. »", "« Je pars hier. »", "« Pars ! »"],
    ],
  }),
  unit({
    id: "b1-6", level: "B1", n: 6, emoji: "⚔️",
    title: t("Débat w ra2y", "Debate & opinions", "Débat et opinion"),
    situation: t("Na9ach m3a collègues w shab: ra2yek, dalil, w i7tiram ra2y akhor", "Debate with colleagues and friends: your opinion, arguments, respect for others", "Débattre avec collègues et amis : ton avis, des arguments, le respect des autres"),
    canDo: t("N9der na3ti ra2yi, ndafe3 3lih, w njawb 3la i3tirad", "I can give my opinion, defend it, and answer an objection", "Je peux donner mon avis, le défendre et répondre à une objection"),
    grammarFocus: { label: "superlatif + connecteurs d'opinion (cependant, en revanche…)", lessonId: "superlatif", extraLessonIds: ["comparatif"] },
    vocabTarget: { count: 25, theme: t("Opinion, accord, désaccord poli", "Opinions, agreement, polite disagreement", "Opinion, accord, désaccord poli") },
    links: { chapterId: "etudiant-cours-projet-dev", dialogueId: "coiffeur", oralSection: "accord" },
    speakingTask: t("Dafe3 3la ra2yek: « le télétravail, c'est mieux » — 3 arguments w jawab 3la i3tirad", "Defend your opinion: « remote work is better » — 3 arguments and an answer to an objection", "Défends ton avis : « le télétravail, c'est mieux » — 3 arguments et une réponse à une objection"),
    estimatedDays: 7,
    exitCheck: [
      ["À mon avis, c'est ___ solution.", "la meilleure", "le meilleur", "meilleure que"],
      ["Cependant = …", "mais", "donc", "parce que"],
      ["___, je suis d'accord ; cependant, le prix est élevé.", "En général", "Soudain", "Hier"],
      ["Je suis plutôt ___ cet avis.", "d'accord avec", "accord de", "en accordé"],
      ["« Franchement, c'est pas mal » = …", "C'est assez bien.", "C'est terrible.", "C'est interdit."],
    ],
  }),
  unit({
    id: "b1-7", level: "B1", n: 7, emoji: "🗂️",
    title: t("Admin m3a99ad w contrats", "Complex admin & contracts", "Admin complexe et contrats"),
    situation: t("Contrat, dossier, administration: tefhem w tsawwel b di99a", "Contract, file, administration: understand and ask precisely", "Contrat, dossier, administration : comprendre et demander avec précision"),
    canDo: t("N9der nefhem contrat w nfassar dossier dyali bla ghalat", "I can understand a contract and explain my file without errors", "Je peux comprendre un contrat et expliquer mon dossier sans erreur"),
    grammarFocus: { label: "relatifs composés (dont, auquel, avec laquelle…)", lessonId: "relatifs-composes" },
    vocabTarget: { count: 25, theme: t("Contrat, clauses, dossier, délais", "Contracts, clauses, files, deadlines", "Contrat, clauses, dossier, délais") },
    links: { chapterId: "emploi-documents", dialogueId: "banque-virement", chunkGroup: "banque" },
    speakingTask: t("Fassar l administration dossier dyalek: chnou fih, chnou na9es, w imta ghadi ykoun wajed", "Explain your file to the administration: what's in it, what's missing, when it will be ready", "Explique ton dossier à l'administration : ce qu'il contient, ce qui manque, quand il sera prêt"),
    estimatedDays: 8,
    exitCheck: [
      ["Le dossier ___ je parle est complet.", "dont", "que", "qui"],
      ["La personne avec ___ je travaille est gentille.", "laquelle", "lequel", "lesquelles"],
      ["C'est le bureau ___ je dois aller.", "auquel", "à qui", "que"],
      ["Les documents ___ j'ai besoin sont ici.", "dont", "que", "qui"],
      ["Le projet sur ___ nous travaillons avance.", "lequel", "laquelle", "lesquels"],
    ],
  }),
  unit({
    id: "b1-8", level: "B1", n: 8, emoji: "😄",
    title: t("Culture w humour oral", "Culture & spoken humour", "Culture et humour oral"),
    situation: t("Shab français, blagues, argot: tefhem w tjawb b nafs style", "French friends, jokes, slang: understand and answer in the same style", "Amis français, blagues, argot : comprendre et répondre dans le même style"),
    canDo: t("N9der nefhem humour w argot dyal shab, w na3ref imta ma nsta3melhomch", "I can understand friends' humour and slang, and know when not to use it", "Je peux comprendre l'humour et l'argot des amis, et savoir quand ne pas l'utiliser"),
    grammarFocus: { label: "négation complète à l'oral (ne…que, rien, personne)", lessonId: "negation-complete" },
    vocabTarget: { count: 25, theme: t("Argot poli, expressions, humour", "Friendly slang, expressions, humour", "Argot poli, expressions, humour") },
    links: { chapterId: "etudiant-amis-soiree", dialogueId: "au-cafe", oralSection: "argot" },
    speakingTask: t("7ki histoire mda7ka wa9e3at lik, b expressions orales, l shabek", "Tell a funny story that happened to you, with oral expressions, to your friends", "Raconte une histoire drôle qui t'est arrivée, avec des expressions orales, à tes amis"),
    estimatedDays: 6,
    exitCheck: [
      ["« J'ai rien pigé » = …", "Je n'ai rien compris.", "J'ai tout compris.", "Je n'ai rien mangé."],
      ["Il ne vient ___ le samedi.", "que", "pas que", "rien"],
      ["« C'est ouf ! » (entre amis) = …", "C'est incroyable.", "C'est ennuyeux.", "C'est interdit."],
      ["Elle ne parle à ___.", "personne", "rien", "jamais"],
      ["« T'inquiète » = …", "Ne t'inquiète pas.", "Inquiète-toi.", "Je suis inquiet."],
    ],
  }),
  /* ================= B2 — Nuance pro (+150 kelma) =================
     Chapters below are A1/A2 core stories replayed as a B2 challenge. */
  unit({
    id: "b2-1", level: "B2", n: 1, emoji: "🏛️",
    title: t("Argumenter", "Argue a case", "Argumenter"),
    situation: t("Réunion, débat, client s3ib: tbni argument mna99i w mratteb", "Meeting, debate, difficult client: build a clean, ordered argument", "Réunion, débat, client difficile : construire un argument propre et ordonné"),
    canDo: t("N9der nbni argument kamel: thèse, dalil, i3tirad, kholasa", "I can build a full argument: thesis, evidence, objection, conclusion", "Je peux construire un argument complet : thèse, preuves, objection, conclusion"),
    grammarFocus: { label: "connecteurs argumentatifs (en revanche, toutefois, en effet…)", lessonId: "connecteurs-argumentatifs" },
    vocabTarget: { count: 19, theme: t("Argumentation, concession, conclusion", "Argumentation, concession, conclusions", "Argumentation, concession, conclusion") },
    links: { chapterId: "retail-reclamation-remboursement", dialogueId: "demande-polie", oralSection: "connecteurs" },
    speakingTask: t("Argumente 3la mawdo3 katkhtarou joj d9aye9: thèse, joj dalil, i3tirad w jawab, kholasa", "Argue a topic of your choice for two minutes: thesis, two arguments, objection + answer, conclusion", "Argumente deux minutes sur un sujet au choix : thèse, deux arguments, objection + réponse, conclusion"),
    estimatedDays: 8,
    exitCheck: [
      ["Le loyer augmente ; ___, les salaires stagnent.", "en revanche", "par conséquent", "d'abord"],
      ["___ il pleuve, la manifestation aura lieu.", "Bien qu'", "Parce qu'", "Puisqu'"],
      ["Il est compétent ; ___, il manque d'expérience.", "toutefois", "donc", "en effet"],
      ["En effet sert à…", "expliquer / confirmer", "opposer", "conclure"],
      ["Phrase de conclusion :", "En résumé, le projet est viable.", "D'abord, le projet…", "Par exemple, hier…"],
    ],
  }),
  unit({
    id: "b2-2", level: "B2", n: 2, emoji: "🤝",
    title: t("Négocier", "Negotiate", "Négocier"),
    situation: t("Salaire, horaires, contrat: ttfawed bla ma tkhser l3ala9a", "Salary, hours, contract: negotiate without damaging the relationship", "Salaire, horaires, contrat : négocier sans abîmer la relation"),
    canDo: t("N9der ntfawed 3la salaire w chorout b hodo2 w dalil", "I can negotiate salary and conditions calmly, with arguments", "Je peux négocier le salaire et les conditions calmement, avec des arguments"),
    grammarFocus: { label: "conditionnel passé (j'aurais accepté si…)", lessonId: "conditionnel-passe" },
    vocabTarget: { count: 19, theme: t("Négociation, compromis, conditions", "Negotiation, compromise, conditions", "Négociation, compromis, conditions") },
    links: { chapterId: "emploi-contrat-salaire", dialogueId: "appel-entreprise", chunkGroup: "refuser" },
    speakingTask: t("Tfawed 3la augmentation: qtareh ra9m, 3ti dalil, w qtareh compromis ila rfdou", "Negotiate a raise: propose a number, give arguments, offer a compromise if refused", "Négocie une augmentation : propose un chiffre, donne des arguments, propose un compromis si refus"),
    estimatedDays: 8,
    exitCheck: [
      ["Si tu m'avais prévenu, je ___.", "serais venu", "viendrais", "étais venu"],
      ["J'___ accepté si le salaire avait été plus élevé.", "aurais", "avais", "aurai"],
      ["Tu aurais ___ négocier avant de signer.", "dû", "dois", "devoir"],
      ["« On aurait pu éviter ce conflit » = …", "C'était possible, mais on ne l'a pas fait.", "On va l'éviter.", "On l'a évité."],
      ["Si le contrat avait été clair, nous n'___ pas eu ce problème.", "aurions", "avions", "aurons"],
    ],
  }),
  unit({
    id: "b2-3", level: "B2", n: 3, emoji: "⏳",
    title: t("Concordance des temps", "Sequence of tenses", "Concordance des temps"),
    situation: t("T7ki histoire m3a99ada: passé, futur f lpassé, w tartib s7i7", "Tell a complex story: past, future-in-the-past, correct order", "Raconter une histoire complexe : passé, futur dans le passé, ordre correct"),
    canDo: t("N9der n7ki histoire twila b les temps kamlin bla ghalat", "I can tell a long story with all the tenses, without mistakes", "Je peux raconter une longue histoire avec tous les temps, sans erreur"),
    grammarFocus: { label: "concordance des temps (il a dit qu'il viendrait)", lessonId: "concordance-des-temps" },
    vocabTarget: { count: 19, theme: t("Récit m3a99ad, tartib l'événements", "Complex narration, ordering events", "Récit complexe, ordre des événements") },
    links: { chapterId: "etudiant-bug-reunion", dialogueId: "telephone", oralSection: "expressions" },
    speakingTask: t("7ki projet men lbedya l nihaya: chnou twa99e3ti, chnou wa9e3, w chnou ghadi yji", "Tell a project from start to end: what you expected, what happened, what comes next", "Raconte un projet du début à la fin : ce que tu attendais, ce qui s'est passé, la suite"),
    estimatedDays: 9,
    exitCheck: [
      ["Il a dit qu'il ___ le lendemain.", "viendrait", "viendra", "vient"],
      ["Elle pensait que le train ___ déjà parti.", "était", "est", "sera"],
      ["Quand il aura fini, nous ___.", "partirons", "partirions", "partions"],
      ["Je savais qu'elle ___ le poste.", "obtiendrait", "obtiendra", "obtient"],
      ["Il m'a promis qu'il m'___ dès son arrivée.", "appellerait", "appellera", "appelle"],
    ],
  }),
  unit({
    id: "b2-4", level: "B2", n: 4, emoji: "🔗",
    title: t("Connecteurs w écrit mna99i", "Connectors & clean writing", "Connecteurs et écrit propre"),
    situation: t("Rapport, mail twil, présentation: ktaba wadha w mratba", "Report, long email, presentation: clear, ordered writing", "Rapport, long e-mail, présentation : une écriture claire et ordonnée"),
    canDo: t("N9der nkteb texte pro mratteb b connecteurs w nominalisation", "I can write an ordered professional text with connectors and nominalisation", "Je peux écrire un texte pro ordonné avec connecteurs et nominalisation"),
    grammarFocus: { label: "nominalisation + connecteurs écrits (par ailleurs, néanmoins…)", lessonId: "nominalisation", extraLessonIds: ["connecteurs-argumentatifs"] },
    vocabTarget: { count: 19, theme: t("Écrit pro, rapports, synthèse", "Professional writing, reports, summaries", "Écrit pro, rapports, synthèse") },
    links: { chapterId: "etudiant-cours-projet-dev", dialogueId: "banque-virement", chunkGroup: "opinions" },
    speakingTask: t("Lakhkhes projet dyalek f da9i9a: contexte, mochkil, hal, natija — b connecteurs", "Summarise your project in one minute: context, problem, solution, result — with connectors", "Résume ton projet en une minute : contexte, problème, solution, résultat — avec des connecteurs"),
    estimatedDays: 8,
    exitCheck: [
      ["« Le client a refusé » → le ___ du client.", "refus", "refuser", "refusé"],
      ["« On a augmenté les prix » → l'___ des prix.", "augmentation", "augmenter", "augmenté"],
      ["Par ailleurs = …", "en plus", "au contraire", "finalement"],
      ["Néanmoins introduit…", "une opposition", "une cause", "un exemple"],
      ["« La mise en place du projet » = …", "l'installation / l'organisation du projet", "la fin du projet", "le refus du projet"],
    ],
  }),
  unit({
    id: "b2-5", level: "B2", n: 5, emoji: "🎭",
    title: t("Registres w ironie", "Registers & irony", "Registres et ironie"),
    situation: t("Chef, shab, administration: tbdel style 3la hsab lwa9t w tefhem l'ironie", "Boss, friends, administration: switch style to fit, and get irony", "Chef, amis, administration : adapter ton style et comprendre l'ironie"),
    canDo: t("N9der nbdel registre w nefhem ironie w humour français", "I can switch register and understand French irony and humour", "Je peux changer de registre et comprendre l'ironie et l'humour français"),
    grammarFocus: { label: "discours rapporté ironique + registres (familier / soutenu)", lessonId: "discours-rapporte" },
    vocabTarget: { count: 18, theme: t("Registres, ironie, verlan (tefhem ghir)", "Registers, irony, verlan (understand only)", "Registres, ironie, verlan (comprendre seulement)") },
    links: { chapterId: "etudiant-amis-soiree", dialogueId: "coiffeur", oralSection: "verlan" },
    speakingTask: t("Gol nafs lmessage b 3 registres: l sahbek, l chef, w f mail officiel", "Say the same message in 3 registers: to a friend, to your boss, in an official email", "Dis le même message en 3 registres : à un ami, à ton chef, dans un e-mail officiel"),
    estimatedDays: 7,
    exitCheck: [
      ["« Super, encore un retard… » (ton ironique) : la personne est…", "mécontente", "contente", "indifférente"],
      ["« Je vous prie d'agréer… » s'utilise dans…", "une lettre officielle", "un texto à un ami", "un marché"],
      ["« Ça craint » : registre…", "familier", "soutenu", "administratif"],
      ["Soutenu : « se rendre à » = …", "aller à", "revenir de", "attendre"],
      ["« Tu m'étonnes ! » = …", "Évidemment !", "Tu me surprends vraiment.", "Je ne te crois pas."],
    ],
  }),
  unit({
    id: "b2-6", level: "B2", n: 6, emoji: "✉️",
    title: t("Écrit pro: mail w CV", "Professional writing: email & CV", "Écrit pro : e-mail et CV"),
    situation: t("Lettre de motivation, mail l recruteur, CV mna99i", "Cover letter, email to a recruiter, clean CV", "Lettre de motivation, e-mail au recruteur, CV propre"),
    canDo: t("N9der nkteb mail pro w lettre de motivation bla ghalat kbir", "I can write a professional email and cover letter without big mistakes", "Je peux écrire un e-mail pro et une lettre de motivation sans grosse erreur"),
    grammarFocus: { label: "subjonctif passé (bien que le dossier ait été envoyé…)", lessonId: "subjonctif-passe" },
    vocabTarget: { count: 19, theme: t("Candidature, formules pro, CV", "Applications, professional formulas, CV", "Candidature, formules pro, CV") },
    links: { chapterId: "emploi-cv-envoi", dialogueId: "entretien", chunkGroup: "entretien" },
    speakingTask: t("9ra lettre de motivation dyalek b sout 3ali, w fassar 3lach koul phrase tema", "Read your cover letter out loud, and explain why each sentence is there", "Lis ta lettre de motivation à voix haute, et explique pourquoi chaque phrase est là"),
    estimatedDays: 8,
    exitCheck: [
      ["Bien que le dossier ___ envoyé hier, je n'ai pas de réponse.", "ait été", "a été", "est été"],
      ["Je vous écris afin de ___ ma candidature.", "présenter", "présente", "présenté"],
      ["Formule de fin d'e-mail pro :", "Cordialement", "Bisous", "À plus"],
      ["Il est essentiel que le CV ___ à jour.", "soit", "est", "être"],
      ["« Suite à votre annonce, je… » = …", "Après avoir lu votre annonce…", "Avant votre annonce…", "Sans votre annonce…"],
    ],
  }),
  unit({
    id: "b2-7", level: "B2", n: 7, emoji: "📊",
    title: t("Réunion w présentation", "Meetings & presentations", "Réunion et présentation"),
    situation: t("Présentation 9oddam équipe, questions s3iba, w décision jama3iya", "Presenting to the team, hard questions, group decisions", "Présentation devant l'équipe, questions difficiles, décision collective"),
    canDo: t("N9der n9addem projet w njawb 3la questions b thi9a", "I can present a project and answer questions with confidence", "Je peux présenter un projet et répondre aux questions avec confiance"),
    grammarFocus: { label: "relatifs composés en réunion (le point sur lequel…)", lessonId: "relatifs-composes", extraLessonIds: ["gerondif"] },
    vocabTarget: { count: 19, theme: t("Réunion, présentation, décision", "Meetings, presentations, decisions", "Réunion, présentation, décision") },
    links: { chapterId: "logistique-securite-equipe", dialogueId: "entretien-approfondi", chunkGroup: "travail" },
    speakingTask: t("9addem projet f joj d9aye9: objectif, plan, risques, w chnou kattlab men équipe", "Present a project in two minutes: goal, plan, risks, and what you ask of the team", "Présente un projet en deux minutes : objectif, plan, risques, et ce que tu demandes à l'équipe"),
    estimatedDays: 8,
    exitCheck: [
      ["Le point sur ___ nous devons décider est le budget.", "lequel", "laquelle", "lesquelles"],
      ["Les personnes avec ___ je collabore sont efficaces.", "lesquelles", "lesquels", "lequel"],
      ["La réunion ___ je vous ai parlé aura lieu lundi.", "dont", "que", "qui"],
      ["« Je vous laisse la parole » = …", "À vous de parler.", "Taisez-vous.", "Je pars."],
      ["« En présentant les chiffres, elle a convaincu l'équipe » = …", "Pendant qu'elle présentait…", "Avant de présenter…", "Sans présenter…"],
    ],
  }),
  unit({
    id: "b2-8", level: "B2", n: 8, emoji: "🌍",
    title: t("Débat société", "Society debate", "Débat de société"),
    situation: t("Logement, santé, transport, travail: na9ach kbir m3a nass mkhtalfin", "Housing, health, transport, work: big debates with all kinds of people", "Logement, santé, transport, travail : grands débats avec des gens différents"),
    canDo: t("N9der ncharak f débat société b nuance w i7tiram", "I can take part in a society debate with nuance and respect", "Je peux participer à un débat de société avec nuance et respect"),
    grammarFocus: { label: "subjonctif après il est indispensable que / bien que", lessonId: "subjonctif-present", extraLessonIds: ["connecteurs-argumentatifs"] },
    vocabTarget: { count: 18, theme: t("Société, droits, services publics", "Society, rights, public services", "Société, droits, services publics") },
    links: { chapterId: "etudiant-inscription-universite", dialogueId: "association-aide", oralSection: "accord" },
    speakingTask: t("Na9ech mawdo3 société (logement wla santé) 3 d9aye9: ra2yek, dalil, w i7tiram ra2y akhor", "Debate a society topic (housing or health) for 3 minutes: your view, evidence, respect for the other side", "Débatte 3 minutes d'un sujet de société (logement ou santé) : ton avis, des preuves, le respect de l'autre camp"),
    estimatedDays: 9,
    exitCheck: [
      ["Il est indispensable que chacun ___ accès aux soins.", "ait", "a", "avoir"],
      ["Bien que les transports ___ chers, ils restent essentiels.", "soient", "sont", "être"],
      ["À condition qu'il ___, on pourra commencer.", "vienne", "vient", "venir"],
      ["Je doute que ce soit la ___ solution.", "meilleure", "meilleur", "mieux"],
      ["« Force est de constater que… » = …", "On doit reconnaître que…", "On espère que…", "On refuse de voir que…"],
    ],
  }),
];

/* ---- helpers ---- */

export function unitsForLevel(level: LearnerLevel): CurriculumUnit[] {
  return curriculumUnits.filter((u) => u.level === level).sort((a, b) => a.n - b.n);
}

export function unitById(id: string): CurriculumUnit | null {
  return curriculumUnits.find((u) => u.id === id) ?? null;
}

/** Minimal shape of progress needed here (lib/storage UnitProgress). */
export type UnitProgressLike = Record<string, { done?: boolean } | undefined>;

/**
 * Current (recommended) unit for a level: first not-done unit in order.
 * Returns null when all 8 are done. Free browse stays allowed in the UI.
 */
export function currentUnit(
  unitProgress: UnitProgressLike | null | undefined,
  level: LearnerLevel,
): CurriculumUnit | null {
  const progress = unitProgress ?? {};
  return unitsForLevel(level).find((u) => !progress[u.id]?.done) ?? null;
}

/** How many units of a level are done (0..8). */
export function doneCountForLevel(
  unitProgress: UnitProgressLike | null | undefined,
  level: LearnerLevel,
): number {
  const progress = unitProgress ?? {};
  return unitsForLevel(level).filter((u) => progress[u.id]?.done).length;
}
