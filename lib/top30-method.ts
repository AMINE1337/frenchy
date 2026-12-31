import {
  top30PhrasesForVerb,
  type Top30Phrase,
} from "../data/top30-phrases";
import {
  conjugate,
  sentenceFor,
  top30Verbs,
  verbById,
  type MasterVerb,
  type Tense,
} from "../data/verb-master";

/**
 * Top 30 objective phrase game. Thirty verb levels plus a real-life
 * scenario after every five verbs. Every answer is tapped or built and
 * checked by the app: no speaking, recording, self-grading, typing, TTS or
 * speech recognition in this game. The match-3 board is a short reward and
 * review arena after phrase learning.
 */

export const TOP30_METHOD_STORAGE_KEY = "frenchy-top30-method-v1";

export const TOP30_DARIJA_MEANINGS: Record<string, string> = {
  etre: "يكون",
  avoir: "يكون عندو / يملك",
  aller: "يمشي",
  faire: "يدير / يصاوب",
  pouvoir: "يقدر",
  vouloir: "يبغي",
  devoir: "خاصّو",
  venir: "يجي",
  prendre: "ياخد",
  mettre: "يحط",
  dire: "يقول",
  voir: "يشوف",
  savoir: "يعرف معلومة",
  connaitre: "يعرف شخص ولا بلاصة",
  parler: "يهضر",
  manger: "ياكل",
  travailler: "يخدم",
  habiter: "يسكن",
  aimer: "يعجبو / يبغي",
  regarder: "يتفرّج",
  ecouter: "يسمع بانتباه",
  acheter: "يشري",
  payer: "يخلّص",
  chercher: "يقلّب على",
  trouver: "يلقى",
  demander: "يسوّل / يطلب",
  donner: "يعطي",
  partir: "يغادر",
  sortir: "يخرج",
  arriver: "يوصل",
};

export function top30DarijaMeaning(verb: MasterVerb): string {
  return TOP30_DARIJA_MEANINGS[verb.id] ?? "";
}

export interface Top30Group {
  index: number;
  day: 1 | 2;
  verbs: MasterVerb[];
  zoneDarija: string;
  zoneEnglish: string;
  zoneFrancais: string;
  challengeDarija: string;
  challengeEnglish: string;
  challengeFrancais: string;
  challengeKind: "scarecrow" | "barn" | "greenhouse" | "dairy" | "market" | "festival";
  color: string;
  sky: string;
  ground: string;
}

const ZONE_META = [
  ["حقل البداية", "Starter Field", "Champ du début", "مهرجان الحظيرة الكبيرة", "Grand Barn Harvest Festival", "Fête de la grande grange", "scarecrow", "#65A30D", "#BAE6FD", "#BBF7D0"],
  ["بستان الفواكه", "Fruit Orchard", "Verger de fruits", "مهرجان البستان", "Orchard Harvest Festival", "Fête du verger", "barn", "#EA580C", "#FDE68A", "#FED7AA"],
  ["الدفيئة الخضراء", "Greenhouse", "Serre verte", "مهرجان الدفيئة", "Greenhouse Harvest Festival", "Fête de la serre", "greenhouse", "#0F766E", "#A7F3D0", "#CCFBF1"],
  ["حظيرة الحليب", "Dairy Barn", "Étable laitière", "مهرجان الحليب", "Dairy Harvest Festival", "Fête du lait", "dairy", "#B45309", "#FEF3C7", "#FDE68A"],
  ["سوق القرية", "Village Market", "Marché du village", "مهرجان السوق", "Market Harvest Festival", "Fête du marché", "market", "#C026D3", "#FBCFE8", "#FCE7F3"],
  ["مزرعة المهرجان", "Festival Farm", "Ferme du festival", "مهرجان الحصاد الكبير", "Great Harvest Festival", "Grande fête de la récolte", "festival", "#2563EB", "#BFDBFE", "#DBEAFE"],
] as const;

export const TOP30_GROUPS: Top30Group[] = Array.from({ length: 6 }, (_, index) => ({
  index,
  day: index < 3 ? 1 : 2,
  verbs: top30Verbs.slice(index * 5, index * 5 + 5),
  zoneDarija: ZONE_META[index][0],
  zoneEnglish: ZONE_META[index][1],
  zoneFrancais: ZONE_META[index][2],
  challengeDarija: ZONE_META[index][3],
  challengeEnglish: ZONE_META[index][4],
  challengeFrancais: ZONE_META[index][5],
  challengeKind: ZONE_META[index][6],
  color: ZONE_META[index][7],
  sky: ZONE_META[index][8],
  ground: ZONE_META[index][9],
}));

/* ---------------- pronouns ---------------- */

export type Top30PronounId = "je" | "tu" | "ilElleOn" | "nous" | "vous" | "ilsElles";

export interface Top30Pronoun {
  id: Top30PronounId;
  label: string;
  personIndex: number;
  darija: string;
  english: string;
}

export const TOP30_PRONOUNS: Top30Pronoun[] = [
  { id: "je", label: "je", personIndex: 0, darija: "أنا", english: "I" },
  { id: "tu", label: "tu", personIndex: 1, darija: "نتا / نتي", english: "you" },
  { id: "ilElleOn", label: "il / elle / on", personIndex: 2, darija: "هو / هي / حنا في الهضرة اليومية", english: "he / she / we (spoken)" },
  { id: "nous", label: "nous", personIndex: 3, darija: "حنا", english: "we" },
  { id: "vous", label: "vous", personIndex: 4, darija: "نتوما / نتا بالاحترام", english: "you (plural / polite)" },
  { id: "ilsElles", label: "ils / elles", personIndex: 5, darija: "هوما", english: "they" },
];

export const TOP30_NON_JE_PRONOUNS: Top30PronounId[] = ["tu", "ilElleOn", "nous", "vous", "ilsElles"];
export const TOP30_TENSES: Tense[] = ["imparfait", "passeCompose", "present", "futurSimple"];

export function top30Pronoun(id: Top30PronounId): Top30Pronoun {
  return TOP30_PRONOUNS.find((pronoun) => pronoun.id === id) ?? TOP30_PRONOUNS[0];
}

const VOWEL_START = /^[aeiouyhàâäéèêëîïôöùûü]/i;

export function top30PronounForm(
  verb: MasterVerb,
  pronounId: Top30PronounId,
  tense: Tense = "present",
): string {
  const pronoun = top30Pronoun(pronounId);
  const form = conjugate(verb, tense)[pronoun.personIndex];
  if (pronounId === "je" && VOWEL_START.test(form)) return `j'${form}`;
  const label = pronounId === "ilElleOn" ? "il" : pronounId === "ilsElles" ? "ils" : pronoun.label;
  return `${label} ${form}`;
}

export function top30PronounSentence(
  verb: MasterVerb,
  pronounId: Top30PronounId,
  tense: Tense = "present",
  marker?: string,
): string {
  const core = top30PronounForm(verb, pronounId, tense);
  const sentence = verb.complement ? `${core} ${verb.complement}` : core;
  const capitalised = sentence.charAt(0).toUpperCase() + sentence.slice(1);
  return marker ? `${marker}, ${sentence}.` : `${capitalised}.`;
}

export const TOP30_TENSE_MARKERS: Record<Tense, string> = {
  imparfait: "Avant, chaque jour",
  passeCompose: "Hier",
  present: "Aujourd'hui",
  futurSimple: "Demain",
};

export interface Top30TimelineRow {
  tense: Tense;
  marker: string;
  sentence: string;
}

export function top30Timeline(verb: MasterVerb, pronounId: Top30PronounId): Top30TimelineRow[] {
  return TOP30_TENSES.map((tense) => ({
    tense,
    marker: TOP30_TENSE_MARKERS[tense],
    sentence: top30PronounSentence(verb, pronounId, tense, TOP30_TENSE_MARKERS[tense]),
  }));
}

export function top30PresentLadder(verb: MasterVerb): { pronoun: Top30Pronoun; form: string }[] {
  return TOP30_PRONOUNS.map((pronoun) => ({
    pronoun,
    form: top30PronounForm(verb, pronoun.id, "present"),
  }));
}

export function top30AllPronounForms(
  verb: MasterVerb,
): Record<Tense, { pronoun: Top30Pronoun; form: string }[]> {
  return Object.fromEntries(
    TOP30_TENSES.map((tense) => [
      tense,
      TOP30_PRONOUNS.map((pronoun) => ({
        pronoun,
        form: top30PronounForm(verb, pronoun.id, tense),
      })),
    ]),
  ) as Record<Tense, { pronoun: Top30Pronoun; form: string }[]>;
}

/* ---------------- farm friends, anchors, dialogue missions ---------------- */

export type Top30FarmFeature =
  | "cow" | "chicken" | "sheep" | "pig" | "duck"
  | "goat" | "donkey" | "rabbit" | "horse" | "bee"
  | "parrot" | "owl" | "sunflower" | "cat" | "frog"
  | "bear" | "wheat" | "pumpkin" | "strawberry" | "peacock"
  | "corn" | "alpaca" | "turkey" | "dog" | "hedgehog"
  | "rooster" | "deer" | "swan" | "mole" | "stork";

export interface Top30FarmFriend {
  verbId: string;
  /** Fictional French farm name, e.g. Margot the cow. */
  personalName: string;
  kind: "animal" | "crop";
  feature: Top30FarmFeature;
  nameDarija: string;
  nameEnglish: string;
  nameFrancais: string;
  produceDarija: string;
  produceEnglish: string;
  produceFrancais: string;
  color: string;
  accent: string;
  variant: number;
}

const FARM_FRIEND_META = [
  ["animal", "cow", "بقرة", "cow", "vache", "الحليب", "milk", "lait", "#FFF7ED", "#92400E"],
  ["animal", "chicken", "دجاجة", "chicken", "poule", "البيض", "eggs", "œufs", "#FEF3C7", "#DC2626"],
  ["animal", "sheep", "خروف", "sheep", "mouton", "الصوف", "wool", "laine", "#F8FAFC", "#475569"],
  ["animal", "pig", "خنزير", "pig", "cochon", "الكمأة", "truffles", "truffes", "#FBCFE8", "#BE185D"],
  ["animal", "duck", "بطة", "duck", "canard", "بيض البط", "duck eggs", "œufs de cane", "#FEF08A", "#F97316"],
  ["animal", "goat", "معزة", "goat", "chèvre", "الجبن", "cheese", "fromage", "#E7E5E4", "#78716C"],
  ["animal", "donkey", "حمار", "donkey", "âne", "الجزر", "carrots", "carottes", "#CBD5E1", "#64748B"],
  ["animal", "rabbit", "أرنب", "rabbit", "lapin", "الخس", "lettuce", "laitue", "#F5F5F4", "#F472B6"],
  ["animal", "horse", "حصان", "horse", "cheval", "التبن", "hay", "foin", "#D6A05A", "#78350F"],
  ["animal", "bee", "نحلة", "bee", "abeille", "العسل", "honey", "miel", "#FDE047", "#292524"],
  ["animal", "parrot", "ببغاء", "parrot", "perroquet", "زريعة عباد الشمس", "sunflower seeds", "graines de tournesol", "#4ADE80", "#EF4444"],
  ["animal", "owl", "بومة", "owl", "chouette", "التوت", "berries", "baies", "#A78BFA", "#F59E0B"],
  ["crop", "sunflower", "عباد الشمس", "sunflower", "tournesol", "الزريعة", "seeds", "graines", "#FACC15", "#92400E"],
  ["animal", "cat", "قط", "cat", "chat", "السمك", "fish", "poisson", "#FDBA74", "#9A3412"],
  ["animal", "frog", "ضفدع", "frog", "grenouille", "النعناع", "mint", "menthe", "#86EFAC", "#15803D"],
  ["animal", "bear", "دب", "bear", "ours", "التفاح", "apples", "pommes", "#B45309", "#78350F"],
  ["crop", "wheat", "القمح", "wheat", "blé", "سنابل القمح", "wheat ears", "épis de blé", "#FDE68A", "#D97706"],
  ["crop", "pumpkin", "اليقطين", "pumpkin", "citrouille", "يقطين كبير", "big pumpkin", "grosse citrouille", "#FB923C", "#166534"],
  ["crop", "strawberry", "الفراولة", "strawberry", "fraise", "الفراولة الحمراء", "red strawberries", "fraises rouges", "#F87171", "#15803D"],
  ["animal", "peacock", "طاووس", "peacock", "paon", "الريش الملون", "colourful feathers", "plumes colorées", "#38BDF8", "#166534"],
  ["crop", "corn", "الذرة", "corn", "maïs", "كوز الذرة", "corn cob", "épi de maïs", "#FDE047", "#65A30D"],
  ["animal", "alpaca", "ألباكا", "alpaca", "alpaga", "وشاح الصوف", "wool scarf", "écharpe en laine", "#F5D0FE", "#A21CAF"],
  ["animal", "turkey", "ديك رومي", "turkey", "dinde", "اليقطين", "pumpkin", "citrouille", "#A16207", "#DC2626"],
  ["animal", "dog", "كلب", "dog", "chien", "سلة الخضرة", "vegetable basket", "panier de légumes", "#FCD34D", "#92400E"],
  ["animal", "hedgehog", "قنفذ", "hedgehog", "hérisson", "الفطر", "mushrooms", "champignons", "#D6A05A", "#57534E"],
  ["animal", "rooster", "ديك", "rooster", "coq", "بيض الصباح", "morning eggs", "œufs du matin", "#F8FAFC", "#DC2626"],
  ["animal", "deer", "غزال", "deer", "cerf", "الإجاص", "pears", "poires", "#D6A05A", "#78350F"],
  ["animal", "swan", "بجعة", "swan", "cygne", "القصب", "reeds", "roseaux", "#FFFFFF", "#F97316"],
  ["animal", "mole", "خلد", "mole", "taupe", "البطاطس", "potatoes", "pommes de terre", "#78716C", "#F9A8D4"],
  ["animal", "stork", "لقلاق", "stork", "cigogne", "الخوخ", "peaches", "pêches", "#FFFFFF", "#DC2626"],
] as const;

const FARM_FRIEND_NAMES = [
  "Margot", "Praline", "Gaston", "Rosalie", "Cannelle",
  "Biscotte", "Félix", "Noisette", "Pompon", "Miel",
  "Oscar", "Hulotte", "Soleil", "Moustache", "Rainette",
  "Bruno", "Épi", "Potiron", "Fraise", "Plume",
  "Doré", "Lavande", "Gédéon", "Rex", "Piquant",
  "Cocorico", "Brume", "Nacre", "Miette", "Aile",
] as const;

export const TOP30_FARM_FRIENDS: Record<string, Top30FarmFriend> = Object.fromEntries(
  top30Verbs.map((verb, i) => {
    const meta = FARM_FRIEND_META[i];
    return [
      verb.id,
      {
        verbId: verb.id,
        personalName: FARM_FRIEND_NAMES[i] ?? `Ami ${i + 1}`,
        kind: meta[0],
        feature: meta[1],
        nameDarija: meta[2],
        nameEnglish: meta[3],
        nameFrancais: meta[4],
        produceDarija: meta[5],
        produceEnglish: meta[6],
        produceFrancais: meta[7],
        color: meta[8],
        accent: meta[9],
        variant: i % 6,
      },
    ];
  }),
);

export function top30FarmFriend(verbId: string): Top30FarmFriend {
  return TOP30_FARM_FRIENDS[verbId] ?? TOP30_FARM_FRIENDS.etre;
}

export type Top30FriendMood = "idle" | "happy" | "worried" | "thirsty" | "win";

/** Growth stage from correct answers only: seed / sprout / leaves / flower. */
export function top30GrowthStage(correctCount: number): 0 | 1 | 2 | 3 {
  if (correctCount >= 4) return 3;
  if (correctCount >= 2) return 2;
  if (correctCount >= 1) return 1;
  return 0;
}

/* ---------------- farm shop ---------------- */

export type Top30ShopItemId =
  | "fence"
  | "flowers"
  | "windmill"
  | "barnUpgrade"
  | "hintToken"
  | "streakFreeze"
  | "hat"
  | "scarf"
  | "glasses"
  | "marketSkin"
  | "bakerySkin"
  | "parisSkin";

export interface Top30ShopItem {
  id: Top30ShopItemId;
  kind: "decoration" | "hint" | "freeze" | "accessory" | "boardSkin";
  price: number;
  nameDarija: string;
  nameEnglish: string;
  nameFrancais: string;
  detailDarija: string;
  detailEnglish: string;
  detailFrancais: string;
}

export const TOP30_SHOP_ITEMS: Top30ShopItem[] = [
  { id: "flowers", kind: "decoration", price: 30, nameDarija: "ورد المزرعة", nameEnglish: "Farm flowers", nameFrancais: "Fleurs de la ferme", detailDarija: "الورد غادي يبان حدا الحقول.", detailEnglish: "Flowers appear beside the fields.", detailFrancais: "Les fleurs apparaissent près des champs." },
  { id: "fence", kind: "decoration", price: 40, nameDarija: "سياج خشبي", nameEnglish: "Wooden fence", nameFrancais: "Clôture en bois", detailDarija: "سياج جديد حول المزرعة.", detailEnglish: "A new fence around the farm.", detailFrancais: "Une nouvelle clôture autour de la ferme." },
  { id: "hintToken", kind: "hint", price: 25, nameDarija: "بطاقة تلميح", nameEnglish: "Hint token", nameFrancais: "Jeton d'indice", detailDarija: "تلميح واحد قبل ما تبين الجواب.", detailEnglish: "One hint before revealing an answer.", detailFrancais: "Un indice avant de révéler une réponse." },
  { id: "streakFreeze", kind: "freeze", price: 80, nameDarija: "تجميد السلسلة", nameEnglish: "Streak freeze", nameFrancais: "Gel de série", detailDarija: "كيحمي السلسلة إلا فاتك نهار واحد.", detailEnglish: "Protects your streak if you miss one day.", detailFrancais: "Protège ta série si tu manques un jour." },
  { id: "windmill", kind: "decoration", price: 120, nameDarija: "طاحونة الهواء", nameEnglish: "Windmill", nameFrancais: "Moulin à vent", detailDarija: "طاحونة كتدور فوق التلة.", detailEnglish: "A turning windmill on the hill.", detailFrancais: "Un moulin qui tourne sur la colline." },
  { id: "barnUpgrade", kind: "decoration", price: 180, nameDarija: "حظيرة كبيرة", nameEnglish: "Grand barn upgrade", nameFrancais: "Grande grange", detailDarija: "سقف ذهبي وراية فوق الحظيرة.", detailEnglish: "A golden roof and flag on the barn.", detailFrancais: "Un toit doré et un drapeau sur la grange." },
  { id: "hat", kind: "accessory", price: 45, nameDarija: "قبعة المزرعة", nameEnglish: "Farm hat", nameFrancais: "Chapeau de ferme", detailDarija: "صديقك غادي يلبس قبعة في اللوحة.", detailEnglish: "Your friend wears a hat on the board.", detailFrancais: "Ton ami porte un chapeau sur le plateau." },
  { id: "scarf", kind: "accessory", price: 60, nameDarija: "وشاح ملون", nameEnglish: "Colourful scarf", nameFrancais: "Écharpe colorée", detailDarija: "وشاح دافئ لصديقك.", detailEnglish: "A warm scarf for your friend.", detailFrancais: "Une écharpe chaude pour ton ami." },
  { id: "glasses", kind: "accessory", price: 75, nameDarija: "نظارات شمسية", nameEnglish: "Sunglasses", nameFrancais: "Lunettes de soleil", detailDarija: "نظارات شمسية لصديقك.", detailEnglish: "Sunglasses for your friend.", detailFrancais: "Des lunettes de soleil pour ton ami." },
  { id: "marketSkin", kind: "boardSkin", price: 90, nameDarija: "لوحة السوق", nameEnglish: "Market board", nameFrancais: "Plateau du marché", detailDarija: "ألوان السوق للوحة اللعب.", detailEnglish: "Market colours for the game board.", detailFrancais: "Les couleurs du marché pour le plateau." },
  { id: "bakerySkin", kind: "boardSkin", price: 130, nameDarija: "لوحة المخبزة", nameEnglish: "Bakery board", nameFrancais: "Plateau de la boulangerie", detailDarija: "ألوان دافئة بحال المخبزة.", detailEnglish: "Warm bakery colours for the board.", detailFrancais: "Des couleurs chaudes comme à la boulangerie." },
  { id: "parisSkin", kind: "boardSkin", price: 170, nameDarija: "لوحة باريس", nameEnglish: "Paris board", nameFrancais: "Plateau de Paris", detailDarija: "ألوان باريس في الليل.", detailEnglish: "Paris-at-night colours for the board.", detailFrancais: "Les couleurs de Paris la nuit." },
];

export function top30ShopItem(id: Top30ShopItemId): Top30ShopItem {
  return TOP30_SHOP_ITEMS.find((item) => item.id === id) ?? TOP30_SHOP_ITEMS[0];
}

export const TOP30_ANCHORS: Record<string, string> = {
  etre: "Je suis prêt pour le travail.",
  avoir: "J'ai un rendez-vous à l'agence.",
  aller: "Je vais au travail en train.",
  faire: "Je fais de mon mieux chaque jour.",
  pouvoir: "Je peux commencer demain.",
  vouloir: "Je veux un travail stable.",
  devoir: "Je dois partir tôt le matin.",
  venir: "Je viens avec mes documents.",
  prendre: "Je prends le train pour aller travailler.",
  mettre: "Je mets mes documents dans mon sac.",
  dire: "Je dis bonjour au responsable.",
  voir: "Je vois les horaires sur le mur.",
  savoir: "Je sais préparer les commandes.",
  connaitre: "Je connais ce quartier.",
  parler: "Je parle lentement, mais avec confiance.",
  manger: "Je mange avant le service.",
  travailler: "Je travaille avec une équipe calme.",
  habiter: "J'habite près de la gare.",
  aimer: "J'aime le contact avec les clients.",
  regarder: "Je regarde l'heure avant de partir.",
  ecouter: "J'écoute les consignes du responsable.",
  acheter: "J'achète un ticket pour le train.",
  payer: "Je paie le loyer chaque mois.",
  chercher: "Je cherche un travail à temps partiel.",
  trouver: "Je trouve des offres près de chez moi.",
  demander: "Je demande les horaires au responsable.",
  donner: "Je donne mon numéro à l'agence.",
  partir: "Je pars de la maison à sept heures.",
  sortir: "Je sors du train à la gare.",
  arriver: "J'arrive au travail en avance.",
};

export interface Top30LevelStakes {
  darija: string;
  english: string;
  francais: string;
}

/**
 * Why this level matters: help the named friend, tied to the verb's anchor
 * phrase and its real-life context. `lang` is accepted for callers that
 * track a UI language; all three lines are always returned.
 */
export function top30LevelStakes(
  verbId: string,
  lang?: "darija" | "english" | "francais",
): Top30LevelStakes {
  void lang;
  const friend = top30FarmFriend(verbId);
  const verb = verbById[verbId];
  const anchor = TOP30_ANCHORS[verbId] ?? (verb ? top30ExampleSentence(verb) : "");
  const meaning = verb ? top30DarijaMeaning(verb) : "";
  return {
    darija: `عاون صديقك يجمع ${friend.produceDarija}. تعلم معنى «${meaning}» واستعملها في جملة من الحياة اليومية.`,
    english: `Help ${friend.personalName} the ${friend.nameEnglish} gather the ${friend.produceEnglish}. Learn to say: “${anchor}”`,
    francais: `Aide ${friend.personalName} (${friend.nameFrancais}) à récolter : ${friend.produceFrancais}. Apprends à dire : « ${anchor} »`,
  };
}

export interface Top30UseIt {
  promptFr: string;
  answerFr: string;
  pronoun: Top30PronounId;
  tense: Tense;
}

export const TOP30_USE_IT: Record<string, Top30UseIt> = {
  etre: { promptFr: "Vous êtes prêt pour le poste ?", answerFr: "Oui, je suis prêt pour le poste.", pronoun: "je", tense: "present" },
  avoir: { promptFr: "Tu as un rendez-vous ?", answerFr: "Oui, j'ai un rendez-vous à l'agence.", pronoun: "je", tense: "present" },
  aller: { promptFr: "Vous allez au travail comment ?", answerFr: "Nous allons au travail en train.", pronoun: "nous", tense: "present" },
  faire: { promptFr: "Qu'est-ce que vous faites quand c'est difficile ?", answerFr: "Je fais de mon mieux et je demande de l'aide.", pronoun: "je", tense: "present" },
  pouvoir: { promptFr: "Vous pouvez commencer demain ?", answerFr: "Oui, je peux commencer demain.", pronoun: "je", tense: "present" },
  vouloir: { promptFr: "Qu'est-ce que vous voulez ?", answerFr: "Je veux un travail stable.", pronoun: "je", tense: "present" },
  devoir: { promptFr: "Tu dois partir à quelle heure ?", answerFr: "Je dois partir tôt le matin.", pronoun: "je", tense: "present" },
  venir: { promptFr: "Vous venez avec vos documents ?", answerFr: "Oui, nous venons avec nos documents.", pronoun: "nous", tense: "present" },
  prendre: { promptFr: "Tu prends quel train ?", answerFr: "Je prends le train pour aller travailler.", pronoun: "je", tense: "present" },
  mettre: { promptFr: "Où est-ce que tu mets tes documents ?", answerFr: "Je mets mes documents dans mon sac.", pronoun: "je", tense: "present" },
  dire: { promptFr: "Qu'est-ce que vous dites au responsable ?", answerFr: "Je dis bonjour au responsable.", pronoun: "je", tense: "present" },
  voir: { promptFr: "Vous voyez les horaires ?", answerFr: "Oui, nous voyons les horaires sur le mur.", pronoun: "nous", tense: "present" },
  savoir: { promptFr: "Tu sais préparer les commandes ?", answerFr: "Oui, je sais préparer les commandes.", pronoun: "je", tense: "present" },
  connaitre: { promptFr: "Vous connaissez ce quartier ?", answerFr: "Oui, je connais ce quartier.", pronoun: "je", tense: "present" },
  parler: { promptFr: "Tu parles français ?", answerFr: "Je parle lentement, mais avec confiance.", pronoun: "je", tense: "present" },
  manger: { promptFr: "Vous mangez avant le service ?", answerFr: "Oui, nous mangeons avant le service.", pronoun: "nous", tense: "present" },
  travailler: { promptFr: "Tu travailles avec qui ?", answerFr: "Je travaille avec une équipe calme.", pronoun: "je", tense: "present" },
  habiter: { promptFr: "Vous habitez loin ?", answerFr: "Non, j'habite près de la gare.", pronoun: "je", tense: "present" },
  aimer: { promptFr: "Qu'est-ce que tu aimes dans ce travail ?", answerFr: "J'aime le contact avec les clients.", pronoun: "je", tense: "present" },
  regarder: { promptFr: "Vous regardez l'heure ?", answerFr: "Oui, je regarde l'heure avant de partir.", pronoun: "je", tense: "present" },
  ecouter: { promptFr: "Tu écoutes les consignes ?", answerFr: "Oui, j'écoute les consignes du responsable.", pronoun: "je", tense: "present" },
  acheter: { promptFr: "Vous achetez un ticket ?", answerFr: "Oui, nous achetons un ticket pour le train.", pronoun: "nous", tense: "present" },
  payer: { promptFr: "Tu paies le loyer quand ?", answerFr: "Je paie le loyer chaque mois.", pronoun: "je", tense: "present" },
  chercher: { promptFr: "Qu'est-ce que vous cherchez ?", answerFr: "Je cherche un travail à temps partiel.", pronoun: "je", tense: "present" },
  trouver: { promptFr: "Tu trouves des offres ?", answerFr: "Oui, je trouve des offres près de chez moi.", pronoun: "je", tense: "present" },
  demander: { promptFr: "Qu'est-ce que vous demandez au responsable ?", answerFr: "Je demande les horaires au responsable.", pronoun: "je", tense: "present" },
  donner: { promptFr: "Tu donnes ton numéro à l'agence ?", answerFr: "Oui, je donne mon numéro à l'agence.", pronoun: "je", tense: "present" },
  partir: { promptFr: "Vous partez à quelle heure ?", answerFr: "Nous partons de la maison à sept heures.", pronoun: "nous", tense: "present" },
  sortir: { promptFr: "Tu sors où ?", answerFr: "Je sors du train à la gare.", pronoun: "je", tense: "present" },
  arriver: { promptFr: "Vous arrivez à l'heure ?", answerFr: "Oui, j'arrive au travail en avance.", pronoun: "je", tense: "present" },
};

export function top30ExampleSentence(verb: MasterVerb): string {
  return TOP30_ANCHORS[verb.id] ?? `${sentenceFor(verb, "present", 0)}.`;
}

/* ---------------- pattern parts ---------------- */

export interface Top30PatternParts {
  stem: string;
  ending: string;
  form: string;
  cueDarija: string;
  cueEnglish: string;
  cueFrancais: string;
  soundGroup: string;
}

function commonPrefix(values: string[]): string {
  if (!values.length) return "";
  let prefix = values[0];
  for (const value of values.slice(1)) {
    while (prefix && !value.startsWith(prefix)) prefix = prefix.slice(0, -1);
  }
  return prefix;
}

export function top30PatternParts(
  verb: MasterVerb,
  pronounId: Top30PronounId,
  tense: Tense = "present",
): Top30PatternParts {
  const pronoun = top30Pronoun(pronounId);
  const forms = conjugate(verb, tense);
  const form = forms[pronoun.personIndex];
  let stem = "";
  let ending = form;
  if (tense === "passeCompose") {
    const split = form.lastIndexOf(" ");
    stem = split > 0 ? form.slice(0, split + 1) : "";
    ending = split > 0 ? form.slice(split + 1) : form;
  } else if (tense === "futurSimple") {
    stem = verb.futurStem ?? (verb.id === "aller" ? "ir" : verb.baseInfinitive);
    ending = form.startsWith(stem) ? form.slice(stem.length) : form;
    if (ending === form) stem = "";
  } else if (tense === "imparfait") {
    const endings = ["ais", "ais", "ait", "ions", "iez", "aient"];
    ending = endings[pronoun.personIndex];
    stem = form.endsWith(ending) ? form.slice(0, -ending.length) : commonPrefix(forms);
    if (!form.startsWith(stem)) { stem = ""; ending = form; }
  } else {
    stem = commonPrefix(forms);
    if (stem.length < 2) stem = "";
    ending = stem ? form.slice(stem.length) : form;
  }
  const singularSound = ["je", "tu", "ilElleOn"].includes(pronounId);
  const soundGroup = singularSound
    ? "je / tu / il-elle-on"
    : pronounId === "nous"
      ? "nous"
      : pronounId === "vous"
        ? "vous"
        : "ils / elles";
  return {
    stem,
    ending,
    form,
    soundGroup,
    cueDarija: stem
      ? `الجزء اللي كيبقى هو ${stem}، والنهاية هي ${ending || "خاوية"}.`
      : "هاد الصيغة خاصها تتحفظ كاملة، ما عندهاش جزء ثابت واضح.",
    cueEnglish: stem
      ? `Keep ${stem}, change the ending to ${ending || "nothing"}.`
      : "Learn this whole form by heart; it has no clear fixed stem.",
    cueFrancais: stem
      ? `Garde ${stem}, change la fin en ${ending || "rien"}.`
      : "Apprends cette forme entière par cœur.",
  };
}

export function top30HiddenCue(verb: MasterVerb, pronounId: Top30PronounId, tense: Tense = "present"): string {
  const parts = top30PatternParts(verb, pronounId, tense);
  const first = parts.form.charAt(0);
  return parts.stem ? `${parts.stem}…` : `${first}…`;
}


/* ---------------- harvest-festival story scenes ---------------- */

export interface Top30StorySegment {
  verbId: string;
  pronoun: Top30PronounId;
  before: string;
  answer: string;
  after: string;
}

export interface Top30Story {
  groupIndex: number;
  titleDarija: string;
  titleEnglish: string;
  titleFrancais: string;
  segments: Top30StorySegment[];
}

/**
 * One coherent scene per group; every target verb is used and the subjects
 * vary across pronouns instead of staying with je. The pronoun assignment is
 * rotated so that, together with the drill queue, each verb is produced with
 * every non-je pronoun category during its group session.
 */
export const TOP30_STORIES: Top30Story[] = [
  {
    groupIndex: 0,
    titleDarija: "الموعد والخدمة",
    titleEnglish: "The appointment and work",
    titleFrancais: "Le rendez-vous et le travail",
    segments: [
      { verbId: "etre", pronoun: "ilElleOn", before: "Il ", answer: "est", after: " fatigué. " },
      { verbId: "avoir", pronoun: "nous", before: "Nous ", answer: "avons", after: " un rendez-vous. " },
      { verbId: "aller", pronoun: "vous", before: "Vous ", answer: "allez", after: " au travail. " },
      { verbId: "faire", pronoun: "ilsElles", before: "Ils ", answer: "font", after: " de leur mieux. " },
      { verbId: "pouvoir", pronoun: "tu", before: "Tu ", answer: "peux", after: " réussir." },
    ],
  },
  {
    groupIndex: 1,
    titleDarija: "الصباح قبل الوكالة",
    titleEnglish: "The morning before the agency",
    titleFrancais: "Le matin avant l'agence",
    segments: [
      { verbId: "vouloir", pronoun: "nous", before: "Nous ", answer: "voulons", after: " un travail stable. " },
      { verbId: "devoir", pronoun: "vous", before: "Vous ", answer: "devez", after: " partir tôt. " },
      { verbId: "venir", pronoun: "ilsElles", before: "Ils ", answer: "viennent", after: " à l'agence avec leur dossier. " },
      { verbId: "prendre", pronoun: "tu", before: "Tu ", answer: "prends", after: " le train. " },
      { verbId: "mettre", pronoun: "ilElleOn", before: "Elle ", answer: "met", after: " ses documents dans son sac." },
    ],
  },
  {
    groupIndex: 2,
    titleDarija: "أول نهار مع المسؤول",
    titleEnglish: "First day with the manager",
    titleFrancais: "Premier jour avec le responsable",
    segments: [
      { verbId: "dire", pronoun: "vous", before: "Vous ", answer: "dites", after: " bonjour au responsable. " },
      { verbId: "voir", pronoun: "ilsElles", before: "Elles ", answer: "voient", after: " les horaires sur le mur. " },
      { verbId: "savoir", pronoun: "tu", before: "Tu ", answer: "sais", after: " préparer les commandes. " },
      { verbId: "connaitre", pronoun: "ilElleOn", before: "Il ", answer: "connaît", after: " ce quartier. " },
      { verbId: "parler", pronoun: "nous", before: "Nous ", answer: "parlons", after: " lentement, mais avec confiance." },
    ],
  },
  {
    groupIndex: 3,
    titleDarija: "نهار الخدمة",
    titleEnglish: "A work day",
    titleFrancais: "Une journée de travail",
    segments: [
      { verbId: "manger", pronoun: "ilsElles", before: "Ils ", answer: "mangent", after: " avant le service. " },
      { verbId: "travailler", pronoun: "tu", before: "Tu ", answer: "travailles", after: " avec une équipe calme. " },
      { verbId: "habiter", pronoun: "ilElleOn", before: "On ", answer: "habite", after: " près de la gare. " },
      { verbId: "aimer", pronoun: "nous", before: "Nous ", answer: "aimons", after: " le contact avec les clients. " },
      { verbId: "regarder", pronoun: "vous", before: "Vous ", answer: "regardez", after: " l'heure avant de partir." },
    ],
  },
  {
    groupIndex: 4,
    titleDarija: "الخلاص والقلب على خدمة",
    titleEnglish: "Paying and looking for work",
    titleFrancais: "Payer et chercher un travail",
    segments: [
      { verbId: "ecouter", pronoun: "tu", before: "Tu ", answer: "écoutes", after: " les consignes du responsable. " },
      { verbId: "acheter", pronoun: "ilElleOn", before: "Il ", answer: "achète", after: " un ticket pour le train. " },
      { verbId: "payer", pronoun: "nous", before: "Nous ", answer: "payons", after: " le loyer chaque mois. " },
      { verbId: "chercher", pronoun: "vous", before: "Vous ", answer: "cherchez", after: " un travail à temps partiel. " },
      { verbId: "trouver", pronoun: "ilsElles", before: "Elles ", answer: "trouvent", after: " des offres près de chez elles." },
    ],
  },
  {
    groupIndex: 5,
    titleDarija: "من الدار حتى الخدمة",
    titleEnglish: "From home to work",
    titleFrancais: "De la maison au travail",
    segments: [
      { verbId: "demander", pronoun: "ilElleOn", before: "Elle ", answer: "demande", after: " les horaires au responsable. " },
      { verbId: "donner", pronoun: "nous", before: "Nous ", answer: "donnons", after: " notre numéro à l'agence. " },
      { verbId: "partir", pronoun: "vous", before: "Vous ", answer: "partez", after: " de la maison à sept heures. " },
      { verbId: "sortir", pronoun: "ilsElles", before: "Ils ", answer: "sortent", after: " du train à la gare. " },
      { verbId: "arriver", pronoun: "tu", before: "Tu ", answer: "arrives", after: " au travail en avance." },
    ],
  },
];

export function top30StorySentence(segment: Top30StorySegment): string {
  return `${segment.before}${segment.answer}${segment.after}`.trim();
}

/** Subject + form for the harvest-festival story segment. */
export function top30StoryCorrectChoice(segment: Top30StorySegment): string {
  const verb = verbById[segment.verbId];
  return verb ? top30PronounForm(verb, segment.pronoun, "present") : segment.answer;
}



/* ---------------- evidence, game state, mastery ---------------- */

export type Top30StepKind =
  | "anchor"
  | "buildLadder"
  | "hideLadder"
  | "meaning"
  | "flip"
  | "timeJourney"
  | "useIt"
  | "error"
  | "story"
  | "festivalMeaning";

export const TOP30_STEP_KINDS: Top30StepKind[] = [
  "anchor", "buildLadder", "hideLadder", "meaning", "flip",
  "timeJourney", "useIt", "error", "story", "festivalMeaning",
];

export type Top30Phase = "intro" | "play" | "festival" | "done";
export type Top30SessionKind = "group" | "day2Review" | "final" | "wilting";

export interface Top30VerbEvidence {
  /** Derived mirrors kept for reference-card compatibility. */
  meaningToVerb: boolean;
  verbToMeaning: boolean;
  pronouns: Partial<Record<Top30PronounId, boolean>>;
  tenses: Partial<Record<Tense, boolean>>;
  production: boolean;
  useIt: boolean;
  /** v7 evidence counts/confidence: wrong answers reduce, never erase. */
  meaningToVerbCount: number;
  verbToMeaningCount: number;
  pronounCounts: Partial<Record<Top30PronounId, number>>;
  tenseCounts: Partial<Record<Tense, number>>;
  productionCount: number;
  useItCount: number;
  confidence: number;
  sessionDays: string[];
  learnedAt: number | null;
  delayedReviewAt: number | null;
  correct: number;
  wrong: number;
  lastAt: number | null;
  nextRecallAt: number | null;
  recallStage: number;
}

export interface Top30Step {
  id: string;
  kind: Top30StepKind;
  verbId: string;
  verbIndex: number;
  pronoun?: Top30PronounId;
  sourcePronoun?: Top30PronounId;
  tense?: Tense;
  meaningDirection?: "verbToMeaning" | "meaningToVerb";
  timeMode?: "pronounJourney" | "timeAcrossPronouns";
  promptFr: string;
  answerFr: string;
  wrongFr?: string;
  attempts: number;
  interleave: boolean;
  festival: boolean;
  returnVisit: boolean;
}

export interface Top30Feedback {
  known: boolean;
  xpEarned: number;
  coinsEarned: number;
  growth: number;
  sunnyAfter: number;
  waterAfter: number;
  waterRefilled: boolean;
  returnIn: number | null;
  harvested: boolean;
  sunnyBonus: boolean;
}

export interface Top30Session {
  kind: Top30SessionKind;
  groupIndex: number | null;
  phase: Top30Phase;
  steps: Top30Step[];
  index: number;
  revealed: boolean;
  buildReveal: number;
  seasonReveal: number;
  feedback: Top30Feedback | null;
  sunnyStreak: number;
  bestSunnyStreak: number;
  xpEarned: number;
  coinsEarned: number;
  waterDrops: number;
  growth: Record<string, number>;
  festivalGrowth: number;
  festivalMaxGrowth: number;
  hintRevealed: boolean;
  festivalStartedAt: number | null;
  festivalSeconds: number | null;
  verbResults: Record<string, { known: number; hard: number }>;
  starsEarned: number;
  srsReported: boolean;
  seed: number;
  startedAt: number;
}

export interface Top30MethodState {
  version: 8;
  evidence: Record<string, Top30VerbEvidence>;
  completedGroups: number[];
  day2ReviewDone: boolean;
  finalDone: boolean;
  session: Top30Session | null;
  totalXp: number;
  coins: number;
  bestSunnyStreak: number;
  streakDays: number;
  lastPlayedDay: string | null;
  lastDailyBonusDay: string | null;
  dailyBonusCoins: number;
  groupStars: Record<string, number>;
  harvestedVerbIds: string[];
  decorations: Top30ShopItemId[];
  hintTokens: number;
  streakFreeze: number;
  /** Match-3 progression: stars per level node id (verb-1..30, boss-1..6). */
  levelStars: Record<string, number>;
  /** Highest unlocked node index in TOP30_LEVEL_NODES (0..35). */
  unlockedNode: number;
  powerups: Top30Powerups;
  matchSession: Top30MatchSession | null;
  /** Verbs missed in missions or due for watering review. */
  reviewVerbIds: string[];
  /** Highest star level whose chest was already claimed, per node (anti-farm). */
  chestClaimedStars: Record<string, number>;
  /** Owned friend accessories (hat/scarf/glasses shop ids). */
  accessories: string[];
  /** Owned board skins (marketSkin/bakerySkin/parisSkin shop ids). */
  boardSkins: string[];
  activeBoardSkin: string | null;
  mysterySeedDay: string | null;
  mysterySeedRevealedDay: string | null;
  dailyQuestDay: string | null;
  dailyQuestProgress: number;
  dailyQuestClaimedDay: string | null;
  /** verbId -> local day its collection quick-check paid out. */
  collectionQuickDay: Record<string, string>;
}

export function emptyEvidence(): Top30VerbEvidence {
  return {
    meaningToVerb: false,
    verbToMeaning: false,
    pronouns: {},
    tenses: {},
    production: false,
    useIt: false,
    meaningToVerbCount: 0,
    verbToMeaningCount: 0,
    pronounCounts: {},
    tenseCounts: {},
    productionCount: 0,
    useItCount: 0,
    confidence: 0,
    sessionDays: [],
    learnedAt: null,
    delayedReviewAt: null,
    correct: 0,
    wrong: 0,
    lastAt: null,
    nextRecallAt: null,
    recallStage: 0,
  };
}

export function emptyTop30MethodState(): Top30MethodState {
  return {
    version: 8,
    evidence: {},
    completedGroups: [],
    day2ReviewDone: false,
    finalDone: false,
    session: null,
    totalXp: 0,
    coins: 0,
    bestSunnyStreak: 0,
    streakDays: 0,
    lastPlayedDay: null,
    lastDailyBonusDay: null,
    dailyBonusCoins: 0,
    groupStars: {},
    harvestedVerbIds: [],
    decorations: [],
    hintTokens: 0,
    streakFreeze: 0,
    levelStars: {},
    unlockedNode: 0,
    powerups: { undo: 3, hint: 3, shuffle: 2, blast: 1 },
    matchSession: null,
    reviewVerbIds: [],
    chestClaimedStars: {},
    accessories: [],
    boardSkins: [],
    activeBoardSkin: null,
    mysterySeedDay: null,
    mysterySeedRevealedDay: null,
    dailyQuestDay: null,
    dailyQuestProgress: 0,
    dailyQuestClaimedDay: null,
    collectionQuickDay: {},
  };
}

export function evidenceFor(state: Top30MethodState, verbId: string): Top30VerbEvidence {
  return state.evidence[verbId] ?? emptyEvidence();
}

export function meaningEvidenceCount(evidence: Top30VerbEvidence): number {
  return (evidence.meaningToVerbCount > 0 ? 1 : 0) + (evidence.verbToMeaningCount > 0 ? 1 : 0);
}
export function pronounEvidenceCount(evidence: Top30VerbEvidence): number {
  return TOP30_PRONOUNS.filter((pronoun) => (evidence.pronounCounts[pronoun.id] ?? 0) > 0).length;
}

export function nonJePronounCount(evidence: Top30VerbEvidence): number {
  return TOP30_NON_JE_PRONOUNS.filter((pronoun) => (evidence.pronounCounts[pronoun] ?? 0) > 0).length;
}

export function tenseEvidenceCount(evidence: Top30VerbEvidence): number {
  return TOP30_TENSES.filter((tense) => (evidence.tenseCounts[tense] ?? 0) > 0).length;
}

/** Same-session completion is "learned", never "mastered". */
export function isTop30VerbLearned(evidence: Top30VerbEvidence): boolean {
  return meaningEvidenceCount(evidence) === 2
    && pronounEvidenceCount(evidence) >= 4
    && tenseEvidenceCount(evidence) >= 2
    && evidence.productionCount > 0;
}
export function evidenceCount(evidence: Top30VerbEvidence): number {
  return (
    (meaningEvidenceCount(evidence) === 2 ? 1 : 0) +
    (pronounEvidenceCount(evidence) === 6 ? 1 : 0) +
    (tenseEvidenceCount(evidence) === 4 ? 1 : 0) +
    (evidence.productionCount > 0 && evidence.delayedReviewAt ? 1 : 0)
  );
}
export function isTop30VerbMastered(state: Top30MethodState, verbId: string): boolean {
  const evidence = evidenceFor(state, verbId);
  return meaningEvidenceCount(evidence) === 2
    && pronounEvidenceCount(evidence) === 6
    && evidence.sessionDays.length >= 2
    && tenseEvidenceCount(evidence) === 4
    && evidence.productionCount > 0
    && evidence.delayedReviewAt !== null;
}
export function top30DueVerbIds(state: Top30MethodState, now = Date.now()): string[] {
  const due = top30Verbs
    .filter((verb) => {
      const evidence = evidenceFor(state, verb.id);
      return state.reviewVerbIds.includes(verb.id)
        || (evidence.nextRecallAt !== null && evidence.nextRecallAt <= now && evidence.correct > 0);
    })
    .map((verb) => verb.id);
  return [...new Set([...state.reviewVerbIds, ...due])].filter((id) => verbById[id]);
}

export interface Top30MethodCounts {
  learned: number;
  mastered: number;
  harvested: number;
  totalXp: number;
  coins: number;
  bestSunnyStreak: number;
  streakDays: number;
  stars: number;
  hintTokens: number;
  streakFreeze: number;
  decorations: number;
}

export function top30MethodCounts(state: Top30MethodState): Top30MethodCounts {
  return {
    learned: top30Verbs.filter((verb) => isTop30VerbLearned(evidenceFor(state, verb.id))).length,
    mastered: top30Verbs.filter((verb) => isTop30VerbMastered(state, verb.id)).length,
    harvested: state.harvestedVerbIds.length,
    totalXp: state.totalXp,
    coins: state.coins,
    bestSunnyStreak: state.bestSunnyStreak,
    streakDays: state.streakDays,
    stars: Object.values(state.levelStars).reduce((sum, value) => sum + value, 0),
    hintTokens: state.hintTokens,
    streakFreeze: state.streakFreeze,
    decorations: state.decorations.length,
  };
}

export function isTop30GroupUnlocked(state: Top30MethodState, groupIndex: number): boolean {
  if (groupIndex <= 0) return true;
  if (state.completedGroups.includes(groupIndex)) return true;
  if (!state.completedGroups.includes(groupIndex - 1)) return false;
  if (groupIndex === 3 && !state.day2ReviewDone && !state.completedGroups.includes(3)) return false;
  return true;
}

export function isTop30Day2ReviewUnlocked(state: Top30MethodState): boolean {
  return state.day2ReviewDone || [0, 1, 2].every((index) => state.completedGroups.includes(index));
}

export function isTop30FinalUnlocked(state: Top30MethodState): boolean {
  return state.finalDone || (state.day2ReviewDone && [0, 1, 2, 3, 4, 5].every((index) => state.completedGroups.includes(index)));
}

export type Top30RecommendedAction =
  | { kind: "continue" }
  | { kind: "group"; groupIndex: number }
  | { kind: "day2Review" }
  | { kind: "final" }
  | { kind: "wilting" };

export function recommendedTop30Action(state: Top30MethodState): Top30RecommendedAction {
  if (state.session && state.session.phase !== "done") return { kind: "continue" };
  for (let groupIndex = 0; groupIndex < 3; groupIndex += 1) {
    if (!state.completedGroups.includes(groupIndex)) return { kind: "group", groupIndex };
  }
  if (!state.day2ReviewDone) return { kind: "day2Review" };
  for (let groupIndex = 3; groupIndex < 6; groupIndex += 1) {
    if (!state.completedGroups.includes(groupIndex)) return { kind: "group", groupIndex };
  }
  if (!state.finalDone) return { kind: "final" };
  if (top30WiltingVerbIds(state).length) return { kind: "wilting" };
  return { kind: "final" };
}

/* ---------------- step generation ---------------- */

function rngFromSeed(seed: number): () => number {
  let value = seed >>> 0 || 1;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function shuffled<T>(items: T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const FLIP_PAIRS: [Top30PronounId, Top30PronounId][] = [
  ["je", "nous"], ["tu", "vous"], ["ilElleOn", "ilsElles"],
  ["nous", "je"], ["vous", "tu"], ["ilsElles", "ilElleOn"],
];
const TIME_PRONOUNS: Top30PronounId[] = ["je", "tu", "nous", "vous", "ilsElles", "ilElleOn"];
const REVIEW_KINDS: Top30StepKind[] = ["meaning", "flip", "timeJourney", "useIt", "error", "hideLadder"];

function stepBase(
  kind: Top30StepKind,
  verb: MasterVerb,
  verbIndex: number,
  extra: Partial<Top30Step> = {},
): Top30Step {
  return {
    id: `${kind}-${verb.id}-${verbIndex}-${extra.pronoun ?? "x"}-${extra.tense ?? "present"}-${extra.meaningDirection ?? ""}`,
    kind,
    verbId: verb.id,
    verbIndex,
    promptFr: "",
    answerFr: "",
    attempts: 0,
    interleave: false,
    festival: false,
    returnVisit: false,
    ...extra,
  };
}

function meaningStep(verb: MasterVerb, verbIndex: number, direction: "verbToMeaning" | "meaningToVerb", extra: Partial<Top30Step> = {}): Top30Step {
  return stepBase("meaning", verb, verbIndex, {
    meaningDirection: direction,
    promptFr: direction === "verbToMeaning" ? verb.infinitive : top30DarijaMeaning(verb),
    answerFr: direction === "verbToMeaning" ? top30DarijaMeaning(verb) : verb.infinitive,
    ...extra,
  });
}

function flipStep(verb: MasterVerb, verbIndex: number, pairIndex: number, extra: Partial<Top30Step> = {}): Top30Step {
  const [source, target] = FLIP_PAIRS[pairIndex % FLIP_PAIRS.length];
  return stepBase("flip", verb, verbIndex, {
    sourcePronoun: source,
    pronoun: target,
    tense: "present",
    promptFr: top30PronounForm(verb, source, "present"),
    answerFr: top30PronounSentence(verb, target, "present"),
    ...extra,
  });
}

function timeStep(verb: MasterVerb, verbIndex: number, pronoun: Top30PronounId, mode: "pronounJourney" | "timeAcrossPronouns", extra: Partial<Top30Step> = {}): Top30Step {
  return stepBase("timeJourney", verb, verbIndex, {
    pronoun,
    timeMode: mode,
    tense: "present",
    promptFr: mode === "pronounJourney" ? top30Pronoun(pronoun).label : "Aujourd'hui",
    answerFr: top30Timeline(verb, pronoun).map((row) => row.sentence).join(" "),
    ...extra,
  });
}

function dialogueStep(verb: MasterVerb, verbIndex: number, extra: Partial<Top30Step> = {}): Top30Step {
  const useIt = TOP30_USE_IT[verb.id];
  return stepBase("useIt", verb, verbIndex, {
    pronoun: useIt.pronoun,
    tense: useIt.tense,
    promptFr: useIt.promptFr,
    answerFr: useIt.answerFr,
    ...extra,
  });
}

function wrongFormFor(verb: MasterVerb, pronoun: Top30PronounId): string {
  const forms = conjugate(verb, "present");
  const person = top30Pronoun(pronoun).personIndex;
  const wrongPerson = person === 5 ? 2 : person + 1;
  const wrong = forms[wrongPerson];
  if (pronoun === "je" && VOWEL_START.test(wrong)) return `j'${wrong}`;
  return `${top30Pronoun(pronoun).label} ${wrong}`;
}

function errorStep(verb: MasterVerb, verbIndex: number, pronoun: Top30PronounId, extra: Partial<Top30Step> = {}): Top30Step {
  const wrong = wrongFormFor(verb, pronoun);
  const wrongSentence = verb.complement ? `${wrong} ${verb.complement}` : wrong;
  return stepBase("error", verb, verbIndex, {
    pronoun,
    tense: "present",
    promptFr: `${wrongSentence.charAt(0).toUpperCase()}${wrongSentence.slice(1)}.`,
    wrongFr: wrong,
    answerFr: top30PronounSentence(verb, pronoun, "present"),
    ...extra,
  });
}

function verbFarmSteps(verb: MasterVerb, verbIndex: number): Top30Step[] {
  return [
    stepBase("anchor", verb, verbIndex, {
      pronoun: "je", tense: "present",
      promptFr: verb.infinitive, answerFr: top30ExampleSentence(verb),
    }),
    stepBase("buildLadder", verb, verbIndex, {
      tense: "present", promptFr: verb.infinitive,
      answerFr: top30PresentLadder(verb).map((row) => row.form).join(" · "),
    }),
    stepBase("hideLadder", verb, verbIndex, {
      tense: "present", promptFr: verb.infinitive,
      answerFr: top30PresentLadder(verb).map((row) => row.form).join(" · "),
    }),
    meaningStep(verb, verbIndex, "verbToMeaning"),
    flipStep(verb, verbIndex, verbIndex),
    timeStep(verb, verbIndex, TIME_PRONOUNS[verbIndex % TIME_PRONOUNS.length], "pronounJourney"),
    dialogueStep(verb, verbIndex),
  ];
}

function groupSteps(groupIndex: number, seed: number): Top30Step[] {
  const group = TOP30_GROUPS[groupIndex];
  const steps: Top30Step[] = [];
  group.verbs.forEach((verb, verbIndex) => {
    steps.push(...verbFarmSteps(verb, verbIndex));
    if (verbIndex > 0) {
      const previous = group.verbs[verbIndex - 1];
      steps.push(meaningStep(previous, verbIndex - 1, "meaningToVerb", { interleave: true }));
      if (verbIndex > 1) {
        const second = group.verbs[verbIndex - 2];
        steps.push(errorStep(second, verbIndex - 2, TOP30_NON_JE_PRONOUNS[(verbIndex + groupIndex) % TOP30_NON_JE_PRONOUNS.length], { interleave: true }));
      }
    }
  });
  const story = TOP30_STORIES[groupIndex];
  story.segments.forEach((segment, segmentIndex) => {
    const verb = verbById[segment.verbId];
    steps.push(stepBase("story", verb, segmentIndex, {
      pronoun: segment.pronoun, tense: "present", festival: true,
      promptFr: `${segment.before}…${segment.after}`,
      answerFr: top30StorySentence(segment),
    }));
  });
  const last = group.verbs[4];
  steps.push(stepBase("festivalMeaning", last, 4, {
    meaningDirection: "meaningToVerb", festival: true,
    promptFr: top30DarijaMeaning(last), answerFr: last.infinitive,
  }));
  steps.push(timeStep(group.verbs[0], 0, "vous", "timeAcrossPronouns", { festival: true }));
  void seed;
  return steps;
}

function reviewSteps(kind: "day2Review" | "final", seed: number): Top30Step[] {
  const rng = rngFromSeed(seed);
  const verbs = kind === "day2Review" ? top30Verbs.slice(0, 15) : top30Verbs;
  const order = shuffled(verbs.map((verb, index) => ({ verb, index })), rng);
  const steps = order.map(({ verb, index }, position) => {
    const stepKind = REVIEW_KINDS[position % REVIEW_KINDS.length];
    if (stepKind === "meaning") {
      return meaningStep(verb, index % 5, position % 2 === 0 ? "meaningToVerb" : "verbToMeaning");
    }
    if (stepKind === "flip") return flipStep(verb, index % 5, position);
    if (stepKind === "timeJourney") {
      return timeStep(verb, index % 5, TIME_PRONOUNS[position % TIME_PRONOUNS.length], position % 2 ? "timeAcrossPronouns" : "pronounJourney");
    }
    if (stepKind === "useIt") return dialogueStep(verb, index % 5);
    if (stepKind === "error") return errorStep(verb, index % 5, TOP30_NON_JE_PRONOUNS[position % TOP30_NON_JE_PRONOUNS.length]);
    return stepBase("hideLadder", verb, index % 5, {
      tense: "present", promptFr: verb.infinitive,
      answerFr: top30PresentLadder(verb).map((row) => row.form).join(" · "),
    });
  });
  const festivalVerbs = kind === "day2Review" ? verbs.slice(0, 5) : verbs.slice(25, 30);
  festivalVerbs.forEach((verb, index) => {
    steps.push(stepBase("festivalMeaning", verb, index, {
      meaningDirection: "meaningToVerb", festival: true,
      promptFr: top30DarijaMeaning(verb), answerFr: verb.infinitive,
    }));
  });
  return steps;
}

function wiltingSteps(state: Top30MethodState, now: number): Top30Step[] {
  const ids = top30WiltingVerbIds(state, now).slice(0, 5);
  return ids.map((verbId, position) => {
    const verb = verbById[verbId];
    const verbIndex = top30Verbs.findIndex((item) => item.id === verbId) % 5;
    const kind = REVIEW_KINDS[position % REVIEW_KINDS.length];
    if (kind === "meaning") return meaningStep(verb, verbIndex, position % 2 ? "verbToMeaning" : "meaningToVerb");
    if (kind === "flip") return flipStep(verb, verbIndex, position + 1);
    if (kind === "timeJourney") return timeStep(verb, verbIndex, TIME_PRONOUNS[position % TIME_PRONOUNS.length], "pronounJourney");
    if (kind === "useIt") return dialogueStep(verb, verbIndex);
    if (kind === "error") return errorStep(verb, verbIndex, TOP30_NON_JE_PRONOUNS[position % TOP30_NON_JE_PRONOUNS.length]);
    return stepBase("hideLadder", verb, verbIndex, {
      tense: "present", promptFr: verb.infinitive,
      answerFr: top30PresentLadder(verb).map((row) => row.form).join(" · "),
    });
  });
}

function makeSession(
  kind: Top30SessionKind,
  groupIndex: number | null,
  seed: number,
  state?: Top30MethodState,
): Top30Session {
  const steps = kind === "group"
    ? groupSteps(groupIndex ?? 0, seed)
    : kind === "wilting"
      ? wiltingSteps(state ?? emptyTop30MethodState(), seed)
      : reviewSteps(kind, seed);
  const verbs = kind === "group"
    ? TOP30_GROUPS[groupIndex ?? 0].verbs
    : kind === "day2Review"
      ? top30Verbs.slice(0, 15)
      : kind === "wilting"
        ? [...new Set(steps.map((step) => step.verbId))].map((id) => verbById[id])
        : top30Verbs;
  const festivalSteps = steps.filter((step) => step.festival).length;
  return {
    kind,
    groupIndex,
    phase: "intro",
    steps,
    index: 0,
    revealed: false,
    buildReveal: 0,
    seasonReveal: 0,
    feedback: null,
    sunnyStreak: 0,
    bestSunnyStreak: 0,
    xpEarned: 0,
    coinsEarned: 0,
    waterDrops: 3,
    growth: Object.fromEntries(verbs.map((verb) => [verb.id, state?.harvestedVerbIds.includes(verb.id) ? 100 : 0])),
    festivalGrowth: 0,
    festivalMaxGrowth: Math.max(1, festivalSteps) * 20,
    hintRevealed: false,
    festivalStartedAt: null,
    festivalSeconds: null,
    verbResults: {},
    starsEarned: 0,
    srsReported: false,
    seed,
    startedAt: seed,
  };
}

/** Local calendar day, so the daily harvest follows the learner's midnight. */
export function top30LocalDayKey(now: number): string {
  const date = new Date(now);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function localDayOffset(now: number, offset: number): string {
  const date = new Date(now);
  date.setDate(date.getDate() + offset);
  return top30LocalDayKey(date.getTime());
}

function touchStreak(state: Top30MethodState, now: number): Top30MethodState {
  const day = top30LocalDayKey(now);
  if (state.lastPlayedDay === day) return state;
  const yesterday = localDayOffset(now, -1);
  const twoDaysAgo = localDayOffset(now, -2);
  const freezeUsed = state.lastPlayedDay === twoDaysAgo && state.streakFreeze > 0 && state.streakDays > 0;
  return {
    ...state,
    lastPlayedDay: day,
    streakDays: state.lastPlayedDay === yesterday || freezeUsed ? state.streakDays + 1 : 1,
    streakFreeze: freezeUsed ? state.streakFreeze - 1 : state.streakFreeze,
  };
}

export const TOP30_DAILY_BONUS_COINS = 20;

/** Daily harvest bonus: coins once per local day, never twice. */
export function claimTop30DailyBonus(state: Top30MethodState, now = Date.now()): Top30MethodState {
  const day = top30LocalDayKey(now);
  const touched = touchStreak(state, now);
  if (touched.lastDailyBonusDay === day) return touched;
  return {
    ...touched,
    coins: touched.coins + TOP30_DAILY_BONUS_COINS,
    lastDailyBonusDay: day,
    dailyBonusCoins: TOP30_DAILY_BONUS_COINS,
  };
}

/** Buy a decoration or helpful item. Purchases never create verb mastery. */
export function buyTop30ShopItem(state: Top30MethodState, itemId: Top30ShopItemId): Top30MethodState {
  const item = top30ShopItem(itemId);
  if (item.kind === "decoration" && state.decorations.includes(item.id)) return state;
  if (item.kind === "accessory" && state.accessories.includes(item.id)) return state;
  if (item.kind === "boardSkin" && state.boardSkins.includes(item.id)) {
    // Already owned: buying again just equips it, free.
    return state.activeBoardSkin === item.id ? state : { ...state, activeBoardSkin: item.id };
  }
  if (state.coins < item.price) return state;
  return {
    ...state,
    coins: state.coins - item.price,
    decorations: item.kind === "decoration" ? [...state.decorations, item.id] : state.decorations,
    accessories: item.kind === "accessory" ? [...state.accessories, item.id] : state.accessories,
    boardSkins: item.kind === "boardSkin" ? [...state.boardSkins, item.id] : state.boardSkins,
    activeBoardSkin: item.kind === "boardSkin" ? item.id : state.activeBoardSkin,
    hintTokens: item.kind === "hint" ? state.hintTokens + 1 : state.hintTokens,
    streakFreeze: item.kind === "freeze" ? state.streakFreeze + 1 : state.streakFreeze,
  };
}

/** Cheapest ownable shop item not yet owned (consumables excluded), or null. */
export function top30NextShopUnlock(state: Top30MethodState): Top30ShopItem | null {
  const owned = new Set<string>([...state.decorations, ...state.accessories, ...state.boardSkins]);
  const candidates = TOP30_SHOP_ITEMS
    .filter((item) => item.kind !== "hint" && item.kind !== "freeze" && !owned.has(item.id))
    .sort((a, b) => a.price - b.price);
  return candidates[0] ?? null;
}

/** Equip an owned board skin, or clear back to the default board with null. */
export function top30SetActiveBoardSkin(
  state: Top30MethodState,
  skinId: string | null,
): Top30MethodState {
  if (skinId !== null && !state.boardSkins.includes(skinId)) return state;
  return { ...state, activeBoardSkin: skinId };
}

/** Spend one hint token on the current hidden mission. */
export function spendTop30Hint(state: Top30MethodState): Top30MethodState {
  const session = state.session;
  const step = currentTop30Step(state);
  if (!session || !step || session.feedback || session.revealed || session.hintRevealed) return state;
  if (step.kind === "anchor" || step.kind === "buildLadder" || state.hintTokens <= 0) return state;
  return {
    ...state,
    hintTokens: state.hintTokens - 1,
    session: { ...session, hintRevealed: true },
  };
}

/**
 * Harvested/mastered verbs that need watering: due for recall and at least
 * three days since the last spoken review (evidence.lastAt = lastReviewed).
 */
export function top30WiltingVerbIds(state: Top30MethodState, now = Date.now()): string[] {
  return top30Verbs
    .filter((verb) => state.harvestedVerbIds.includes(verb.id) || isTop30VerbMastered(state, verb.id))
    .map((verb) => {
      const evidence = evidenceFor(state, verb.id);
      const dueAt = evidence.lastAt === null
        ? Number.POSITIVE_INFINITY
        : Math.max(evidence.nextRecallAt ?? 0, evidence.lastAt + 3 * 86400000);
      return { id: verb.id, dueAt };
    })
    .filter((item) => item.dueAt <= now)
    .sort((a, b) => a.dueAt - b.dueAt)
    .map((item) => item.id);
}

export function startGroupSession(
  state: Top30MethodState,
  groupIndex: number,
  seed = Date.now(),
): Top30MethodState {
  const safeIndex = Math.min(5, Math.max(0, Math.floor(groupIndex) || 0));
  if (!isTop30GroupUnlocked(state, safeIndex)) return state;
  return touchStreak({ ...state, session: makeSession("group", safeIndex, seed, state) }, seed);
}

export function startReviewSession(
  state: Top30MethodState,
  kind: "day2Review" | "final",
  seed = Date.now(),
): Top30MethodState {
  if (kind === "day2Review" && !isTop30Day2ReviewUnlocked(state)) return state;
  if (kind === "final" && !isTop30FinalUnlocked(state)) return state;
  return touchStreak({ ...state, session: makeSession(kind, null, seed, state) }, seed);
}

/** Short watering round for wilting crops: at most five hidden missions. */
export function startWiltingSession(state: Top30MethodState, seed = Date.now()): Top30MethodState {
  if (state.session && state.session.phase !== "done") return state;
  if (!top30WiltingVerbIds(state, seed).length) return state;
  return touchStreak({ ...state, session: makeSession("wilting", null, seed, state) }, seed);
}

export function currentTop30Step(state: Top30MethodState): Top30Step | null {
  const session = state.session;
  if (!session || session.phase === "done" || session.phase === "intro") return null;
  return session.steps[session.index] ?? null;
}

export function beginTop30Farm(state: Top30MethodState, now = Date.now()): Top30MethodState {
  const session = state.session;
  if (!session || session.phase !== "intro") return state;
  const festival = Boolean(session.steps[0]?.festival);
  return {
    ...state,
    session: {
      ...session,
      phase: festival ? "festival" : "play",
      festivalStartedAt: festival ? now : session.festivalStartedAt,
    },
  };
}

/** Build-ladder interaction: tap pronoun rows in ladder order. */
export function tapBuildRow(state: Top30MethodState, pronounId: Top30PronounId): Top30MethodState {
  const session = state.session;
  const step = currentTop30Step(state);
  if (!session || !step || step.kind !== "buildLadder" || session.feedback) return state;
  const expected = TOP30_PRONOUNS[session.buildReveal]?.id;
  if (pronounId !== expected) return state;
  return { ...state, session: { ...session, buildReveal: Math.min(6, session.buildReveal + 1) } };
}

export function revealSeason(state: Top30MethodState): Top30MethodState {
  const session = state.session;
  const step = currentTop30Step(state);
  if (!session || !step || step.kind !== "timeJourney" || session.feedback) return state;
  const seasonTotal = step.timeMode === "timeAcrossPronouns" ? 6 : 4;
  const seasonReveal = Math.min(seasonTotal, session.seasonReveal + 1);
  return {
    ...state,
    session: { ...session, seasonReveal, revealed: seasonReveal >= seasonTotal ? true : session.revealed },
  };
}

export function revealCurrent(state: Top30MethodState): Top30MethodState {
  const session = state.session;
  const step = currentTop30Step(state);
  if (!session || !step || session.feedback) return state;
  if (step.kind === "buildLadder" && session.buildReveal < 6) return state;
  if (step.kind === "timeJourney" && session.seasonReveal < (step.timeMode === "timeAcrossPronouns" ? 6 : 4)) return state;
  return { ...state, session: { ...session, revealed: true } };
}

export function top30GrowthForStep(step: Top30Step): number {
  switch (step.kind) {
    case "hideLadder": return 25;
    case "meaning": return 10;
    case "festivalMeaning": return 20;
    case "flip": return 20;
    case "timeJourney": return 25;
    case "useIt": return 20;
    case "error": return 15;
    case "story": return 20;
    default: return 0;
  }
}

function xpForStep(step: Top30Step, sunnyStreak: number): number {
  const base = step.festival || step.returnVisit ? 30 : step.kind === "meaning" ? 10 : 20;
  return base + Math.min(20, sunnyStreak * 2);
}

function applyEvidence(
  previous: Top30VerbEvidence,
  step: Top30Step,
  known: boolean,
  now: number,
): Top30VerbEvidence {
  const evidence: Top30VerbEvidence = {
    ...previous,
    pronouns: { ...previous.pronouns },
    tenses: { ...previous.tenses },
    correct: previous.correct + (known ? 1 : 0),
    wrong: previous.wrong + (known ? 0 : 1),
    lastAt: now,
    recallStage: known ? Math.min(4, previous.recallStage + 1) : 0,
    nextRecallAt: now + (known ? [1, 3, 7, 14, 30][Math.min(4, previous.recallStage)] : 0) * 86400000,
  };
  if (step.kind === "meaning" || step.kind === "festivalMeaning") {
    if (step.meaningDirection === "meaningToVerb") evidence.meaningToVerb = known;
    else evidence.verbToMeaning = known;
  }
  if (step.kind === "hideLadder") {
    for (const pronoun of TOP30_PRONOUNS) evidence.pronouns[pronoun.id] = known;
    evidence.tenses.present = known;
    evidence.production = known;
  }
  if (step.kind === "flip" || step.kind === "error" || step.kind === "story") {
    if (step.pronoun) evidence.pronouns[step.pronoun] = known;
    evidence.tenses.present = known;
    evidence.production = known;
  }
  if (step.kind === "timeJourney") {
    if (step.pronoun) evidence.pronouns[step.pronoun] = known;
    for (const tense of TOP30_TENSES) evidence.tenses[tense] = known;
    evidence.production = known;
  }
  if (step.kind === "useIt") {
    if (step.pronoun) evidence.pronouns[step.pronoun] = known;
    if (step.tense) evidence.tenses[step.tense] = known;
    evidence.production = known;
    evidence.useIt = known;
  }
  return evidence;
}

const REQUEUE_GAPS = [1, 3, 7];

export function gradeCurrent(
  state: Top30MethodState,
  known: boolean,
  now = Date.now(),
): Top30MethodState {
  const session = state.session;
  const step = currentTop30Step(state);
  if (!session || !step || !session.revealed || session.feedback) return state;
  if (step.kind === "anchor" || step.kind === "buildLadder") return state;

  const sunnyAfter = known ? session.sunnyStreak + 1 : 0;
  const xpEarned = known ? xpForStep(step, sunnyAfter) : 0;
  const growth = known ? top30GrowthForStep(step) : 0;
  let waterAfter = known ? session.waterDrops : session.waterDrops - 1;
  let waterRefilled = false;
  if (known && sunnyAfter > 0 && sunnyAfter % 5 === 0 && waterAfter < 3) {
    waterAfter += 1;
    waterRefilled = true;
  }
  if (waterAfter <= 0) {
    waterAfter = 3;
    waterRefilled = true;
  }

  const growthByVerb = { ...session.growth };
  const growthBefore = growthByVerb[step.verbId] ?? 0;
  if (growthByVerb[step.verbId] !== undefined) {
    growthByVerb[step.verbId] = Math.min(100, growthBefore + growth);
  }
  const festivalGrowth = step.festival
    ? Math.min(session.festivalMaxGrowth, session.festivalGrowth + growth)
    : session.festivalGrowth;
  const harvestedNow = known
    && growthBefore < 100
    && (growthByVerb[step.verbId] ?? 0) >= 100
    && !state.harvestedVerbIds.includes(step.verbId);
  const coinsEarned = known
    ? (step.festival || step.returnVisit ? 8 : 5)
      + (sunnyAfter > 0 && sunnyAfter % 5 === 0 ? 5 : 0)
      + (harvestedNow ? 20 : 0)
    : 0;

  let steps = session.steps;
  let returnIn: number | null = null;
  if (!known) {
    const gap = REQUEUE_GAPS[Math.min(2, step.attempts)];
    returnIn = gap;
    const retry: Top30Step = {
      ...step,
      id: `${step.id}-retry-${step.attempts + 1}`,
      attempts: step.attempts + 1,
      returnVisit: true,
      interleave: true,
    };
    const insertAt = Math.min(steps.length, session.index + 1 + gap);
    steps = [...steps.slice(0, insertAt), retry, ...steps.slice(insertAt)];
  }

  const verbResults = { ...session.verbResults };
  const result = verbResults[step.verbId] ?? { known: 0, hard: 0 };
  verbResults[step.verbId] = {
    known: result.known + (known ? 1 : 0),
    hard: result.hard + (known ? 0 : 1),
  };

  const evidence = applyEvidence(evidenceFor(state, step.verbId), step, known, now);
  return touchStreak({
    ...state,
    evidence: { ...state.evidence, [step.verbId]: evidence },
    totalXp: state.totalXp + xpEarned,
    coins: state.coins + coinsEarned,
    bestSunnyStreak: Math.max(state.bestSunnyStreak, sunnyAfter),
    harvestedVerbIds: harvestedNow ? [...state.harvestedVerbIds, step.verbId] : state.harvestedVerbIds,
    session: {
      ...session,
      steps,
      sunnyStreak: sunnyAfter,
      bestSunnyStreak: Math.max(session.bestSunnyStreak, sunnyAfter),
      xpEarned: session.xpEarned + xpEarned,
      coinsEarned: session.coinsEarned + coinsEarned,
      waterDrops: waterAfter,
      growth: growthByVerb,
      festivalGrowth,
      verbResults,
      feedback: {
        known,
        xpEarned,
        coinsEarned,
        growth,
        sunnyAfter,
        waterAfter,
        waterRefilled,
        returnIn,
        harvested: harvestedNow,
        sunnyBonus: known && sunnyAfter >= 3,
      },
    },
  }, now);
}

function starsForSession(session: Top30Session): number {
  const results = Object.values(session.verbResults);
  const known = results.reduce((sum, result) => sum + result.known, 0);
  const hard = results.reduce((sum, result) => sum + result.hard, 0);
  const accuracy = known + hard ? known / (known + hard) : 1;
  if (accuracy >= 0.9 && session.waterDrops >= 2) return 3;
  if (accuracy >= 0.7) return 2;
  return 1;
}

export const TOP30_FESTIVAL_TARGET_SECONDS = 90;

export function advanceCurrent(state: Top30MethodState, now = Date.now()): Top30MethodState {
  const session = state.session;
  const step = currentTop30Step(state);
  if (!session || !step) return state;
  const isReadingStep = step.kind === "anchor" || step.kind === "buildLadder";
  if (isReadingStep) {
    if (step.kind === "buildLadder" && session.buildReveal < 6) return state;
  } else if (!session.feedback) {
    return state;
  }
  const nextIndex = session.index + 1;
  if (nextIndex >= session.steps.length) {
    const stars = starsForSession(session);
    const festivalSeconds = session.festivalStartedAt === null
      ? null
      : Math.max(0, Math.round((now - session.festivalStartedAt) / 1000));
    const festivalBonus = festivalSeconds !== null && festivalSeconds <= TOP30_FESTIVAL_TARGET_SECONDS ? 15 : 0;
    const completedGroups = session.kind === "group" && session.groupIndex !== null
      ? [...new Set([...state.completedGroups, session.groupIndex])].sort((a, b) => a - b)
      : state.completedGroups;
    const groupStars = session.kind === "group" && session.groupIndex !== null
      ? { ...state.groupStars, [String(session.groupIndex)]: Math.max(stars, state.groupStars[String(session.groupIndex)] ?? 0) }
      : state.groupStars;
    return {
      ...state,
      coins: state.coins + festivalBonus,
      completedGroups,
      groupStars,
      day2ReviewDone: state.day2ReviewDone || session.kind === "day2Review",
      finalDone: state.finalDone || session.kind === "final",
      session: {
        ...session,
        phase: "done",
        index: nextIndex,
        revealed: false,
        feedback: null,
        hintRevealed: false,
        coinsEarned: session.coinsEarned + festivalBonus,
        festivalSeconds,
        starsEarned: stars,
      },
    };
  }
  const nextStep = session.steps[nextIndex];
  return {
    ...state,
    session: {
      ...session,
      phase: nextStep.festival ? "festival" : "play",
      index: nextIndex,
      revealed: false,
      buildReveal: 0,
      seasonReveal: 0,
      feedback: null,
      hintRevealed: false,
      festivalStartedAt: nextStep.festival && session.festivalStartedAt === null ? now : session.festivalStartedAt,
    },
  };
}

export function markSrsReported(state: Top30MethodState): Top30MethodState {
  if (!state.session) return state;
  return { ...state, session: { ...state.session, srsReported: true } };
}


/* ---------------- persistence and migration ---------------- */

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function safeCount(value: unknown, max = 100000): number {
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number) || number < 0) return 0;
  return Math.min(max, Math.floor(number));
}

function safeBoolRecord<T extends string>(value: unknown, keys: readonly T[]): Partial<Record<T, boolean>> {
  if (!isRecord(value)) return {};
  const result: Partial<Record<T, boolean>> = {};
  for (const key of keys) if (value[key] === true) result[key] = true;
  return result;
}

function safeCountRecord<T extends string>(value: unknown, keys: readonly T[]): Partial<Record<T, number>> {
  if (!isRecord(value)) return {};
  const result: Partial<Record<T, number>> = {};
  for (const key of keys) {
    const count = safeCount(value[key], 9999);
    if (count) result[key] = count;
  }
  return result;
}
function parseEvidence(raw: unknown, version: number): Record<string, Top30VerbEvidence> {
  if (!isRecord(raw)) return {};
  const result: Record<string, Top30VerbEvidence> = {};
  for (const verb of top30Verbs) {
    const item = raw[verb.id];
    if (!isRecord(item)) continue;
    const evidence = emptyEvidence();
    if (version >= 7) {
      evidence.meaningToVerbCount = safeCount(item.meaningToVerbCount, 9999);
      evidence.verbToMeaningCount = safeCount(item.verbToMeaningCount, 9999);
      evidence.pronounCounts = safeCountRecord(item.pronounCounts, TOP30_PRONOUNS.map((x) => x.id));
      evidence.tenseCounts = safeCountRecord(item.tenseCounts, TOP30_TENSES);
      evidence.productionCount = safeCount(item.productionCount, 9999);
      evidence.useItCount = safeCount(item.useItCount, 9999);
      evidence.confidence = Math.min(100, safeCount(item.confidence, 100));
      evidence.sessionDays = Array.isArray(item.sessionDays)
        ? [...new Set(item.sessionDays.filter((d): d is string => safeDay(d) !== null))].slice(-30) : [];
      evidence.learnedAt = typeof item.learnedAt === "number" && Number.isFinite(item.learnedAt) ? item.learnedAt : null;
      evidence.delayedReviewAt = typeof item.delayedReviewAt === "number" && Number.isFinite(item.delayedReviewAt) ? item.delayedReviewAt : null;
    } else if (version === 6) {
      // v6 objective booleans become one count each; no delayed mastery invented.
      evidence.meaningToVerbCount = item.meaningToVerb === true ? 1 : 0;
      evidence.verbToMeaningCount = item.verbToMeaning === true ? 1 : 0;
      const pronouns = safeBoolRecord(item.pronouns, TOP30_PRONOUNS.map((x) => x.id));
      for (const key of Object.keys(pronouns) as Top30PronounId[]) evidence.pronounCounts[key] = 1;
      const tenses = safeBoolRecord(item.tenses, TOP30_TENSES);
      for (const key of Object.keys(tenses) as Tense[]) evidence.tenseCounts[key] = 1;
      evidence.productionCount = item.production === true ? 1 : 0;
      evidence.useItCount = item.useIt === true ? 1 : 0;
      evidence.confidence = Math.min(60, safeCount(item.correct, 999) * 5);
      if (typeof item.lastAt === "number" && Number.isFinite(item.lastAt)) {
        evidence.sessionDays = [top30LocalDayKey(item.lastAt)];
      }
    }
    evidence.meaningToVerb = evidence.meaningToVerbCount > 0;
    evidence.verbToMeaning = evidence.verbToMeaningCount > 0;
    evidence.production = evidence.productionCount > 0;
    evidence.useIt = evidence.useItCount > 0;
    for (const pronoun of TOP30_PRONOUNS) {
      if ((evidence.pronounCounts[pronoun.id] ?? 0) > 0) evidence.pronouns[pronoun.id] = true;
    }
    for (const tense of TOP30_TENSES) {
      if ((evidence.tenseCounts[tense] ?? 0) > 0) evidence.tenses[tense] = true;
    }
    evidence.correct = safeCount(item.correct);
    evidence.wrong = safeCount(item.wrong);
    evidence.lastAt = typeof item.lastAt === "number" && Number.isFinite(item.lastAt) ? item.lastAt : null;
    evidence.nextRecallAt = typeof item.nextRecallAt === "number" && Number.isFinite(item.nextRecallAt) ? item.nextRecallAt : null;
    evidence.recallStage = safeCount(item.recallStage, 4);
    if (evidence.learnedAt === null && isTop30VerbLearned(evidence)) {
      evidence.learnedAt = evidence.lastAt;
    }
    result[verb.id] = evidence;
  }
  return result;
}

function parseStep(raw: unknown): Top30Step | null {
  if (!isRecord(raw)) return null;
  // v3 used the old festival-step name; migrate it to the farm name.
  const rawKind = raw.kind === "bossMeaning" ? "festivalMeaning" : raw.kind;
  if (!TOP30_STEP_KINDS.includes(rawKind as Top30StepKind)) return null;
  if (typeof raw.verbId !== "string" || !verbById[raw.verbId]) return null;
  const pronoun = TOP30_PRONOUNS.some((item) => item.id === raw.pronoun)
    ? raw.pronoun as Top30PronounId : undefined;
  const sourcePronoun = TOP30_PRONOUNS.some((item) => item.id === raw.sourcePronoun)
    ? raw.sourcePronoun as Top30PronounId : undefined;
  const tense = TOP30_TENSES.includes(raw.tense as Tense) ? raw.tense as Tense : undefined;
  return {
    id: typeof raw.id === "string" && raw.id ? raw.id : `${rawKind}-${raw.verbId}`,
    kind: rawKind as Top30StepKind,
    verbId: raw.verbId,
    verbIndex: safeCount(raw.verbIndex, 29),
    pronoun,
    sourcePronoun,
    tense,
    meaningDirection: raw.meaningDirection === "meaningToVerb" || raw.meaningDirection === "verbToMeaning"
      ? raw.meaningDirection : undefined,
    timeMode: raw.timeMode === "pronounJourney" || raw.timeMode === "timeAcrossPronouns"
      ? raw.timeMode : undefined,
    promptFr: typeof raw.promptFr === "string" ? raw.promptFr : "",
    answerFr: typeof raw.answerFr === "string" ? raw.answerFr : "",
    wrongFr: typeof raw.wrongFr === "string" ? raw.wrongFr : undefined,
    attempts: safeCount(raw.attempts, 99),
    interleave: raw.interleave === true,
    festival: raw.festival === true || raw.boss === true,
    returnVisit: raw.returnVisit === true || raw.miniBoss === true,
  };
}

function parseSession(raw: unknown, version: number): Top30Session | null {
  if (!isRecord(raw)) return null;
  if (!["group", "day2Review", "final", "wilting"].includes(String(raw.kind))) return null;
  const rawPhase = raw.phase === "boss" ? "festival" : raw.phase;
  if (!["intro", "play", "festival", "done"].includes(String(rawPhase))) return null;
  if (!Array.isArray(raw.steps)) return null;
  const steps = raw.steps.map(parseStep).filter((step): step is Top30Step => step !== null);
  if (!steps.length) return null;
  const index = Math.min(steps.length, safeCount(raw.index, steps.length));
  const phase = rawPhase as Top30Phase;
  if (phase !== "done" && phase !== "intro" && index >= steps.length) return null;

  const growth: Record<string, number> = {};
  if (isRecord(raw.growth)) {
    for (const verb of top30Verbs) {
      if (raw.growth[verb.id] !== undefined) growth[verb.id] = safeCount(raw.growth[verb.id], 100);
    }
  } else if (version === 3 && isRecord(raw.monsterHealth)) {
    // Old health counted down from 100; farm growth counts up to 100.
    for (const verb of top30Verbs) {
      if (raw.monsterHealth[verb.id] !== undefined) {
        growth[verb.id] = 100 - safeCount(raw.monsterHealth[verb.id], 100);
      }
    }
  }

  const verbResults: Top30Session["verbResults"] = {};
  if (isRecord(raw.verbResults)) {
    for (const verb of top30Verbs) {
      const item = raw.verbResults[verb.id];
      if (isRecord(item)) verbResults[verb.id] = { known: safeCount(item.known), hard: safeCount(item.hard) };
    }
  }

  let feedback: Top30Feedback | null = null;
  if (isRecord(raw.feedback) && typeof raw.feedback.known === "boolean") {
    const old = raw.feedback;
    feedback = {
      known: old.known === true,
      xpEarned: safeCount(old.xpEarned),
      coinsEarned: safeCount(old.coinsEarned),
      growth: safeCount(old.growth ?? old.damage, 100),
      sunnyAfter: safeCount(old.sunnyAfter ?? old.comboAfter),
      waterAfter: Math.max(1, Math.min(3, safeCount(old.waterAfter ?? old.heartsAfter, 3) || 3)),
      waterRefilled: old.waterRefilled === true || old.heartsRefilled === true,
      returnIn: typeof (old.returnIn ?? old.miniBossIn) === "number"
        ? safeCount(old.returnIn ?? old.miniBossIn, 7) : null,
      harvested: old.harvested === true || old.captured === true,
      sunnyBonus: old.sunnyBonus === true || old.critical === true,
    };
  }

  const festivalMaxGrowth = Math.max(
    20,
    safeCount(raw.festivalMaxGrowth ?? raw.bossMaxHealth, 1000) || 20,
  );
  const festivalGrowth = raw.festivalGrowth !== undefined
    ? Math.min(festivalMaxGrowth, safeCount(raw.festivalGrowth, festivalMaxGrowth))
    : version === 3
      ? Math.max(0, festivalMaxGrowth - safeCount(raw.bossHealth, festivalMaxGrowth))
      : 0;

  return {
    kind: raw.kind as Top30SessionKind,
    groupIndex: typeof raw.groupIndex === "number" ? Math.min(5, Math.max(0, Math.floor(raw.groupIndex))) : null,
    phase,
    steps,
    index,
    revealed: raw.revealed === true,
    buildReveal: safeCount(raw.buildReveal, 6),
    seasonReveal: safeCount(raw.seasonReveal ?? raw.gateReveal, 6),
    feedback,
    sunnyStreak: safeCount(raw.sunnyStreak ?? raw.combo),
    bestSunnyStreak: safeCount(raw.bestSunnyStreak ?? raw.bestCombo),
    xpEarned: safeCount(raw.xpEarned),
    coinsEarned: safeCount(raw.coinsEarned),
    waterDrops: Math.max(1, Math.min(3, safeCount(raw.waterDrops ?? raw.hearts, 3) || 3)),
    growth,
    festivalGrowth,
    festivalMaxGrowth,
    hintRevealed: raw.hintRevealed === true,
    festivalStartedAt: typeof raw.festivalStartedAt === "number" && Number.isFinite(raw.festivalStartedAt)
      ? raw.festivalStartedAt : null,
    festivalSeconds: typeof raw.festivalSeconds === "number" && Number.isFinite(raw.festivalSeconds)
      ? safeCount(raw.festivalSeconds, 86400) : null,
    verbResults,
    starsEarned: safeCount(raw.starsEarned, 3),
    srsReported: raw.srsReported === true,
    seed: safeCount(raw.seed, Number.MAX_SAFE_INTEGER),
    startedAt: typeof raw.startedAt === "number" && Number.isFinite(raw.startedAt) ? raw.startedAt : Date.now(),
  };
}

function safeDay(value: unknown): string | null {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null;
}

function parsePowerups(raw: unknown, hintTokens: number): Top30Powerups {
  if (!isRecord(raw)) return { undo: 3, hint: 3 + hintTokens, shuffle: 2, blast: 1 };
  return {
    undo: safeCount(raw.undo, 999),
    hint: safeCount(raw.hint, 999),
    shuffle: safeCount(raw.shuffle, 999),
    blast: safeCount(raw.blast, 999),
  };
}

function parseTile(raw: unknown): Top30Tile | null {
  if (!isRecord(raw)) return null;
  if (!TOP30_TILE_KINDS.includes(raw.kind as Top30TileKind)) return null;
  const special = ["row", "col", "bomb", "rainbow"].includes(String(raw.special))
    ? raw.special as Top30Special : undefined;
  const event = ["gift", "rain", "bee", "mole"].includes(String(raw.event))
    ? raw.event as Top30EventKind : undefined;
  return {
    id: safeCount(raw.id, Number.MAX_SAFE_INTEGER) || 1,
    kind: raw.kind as Top30TileKind,
    special,
    phraseForm: typeof raw.phraseForm === "string" && raw.phraseForm ? raw.phraseForm : undefined,
    phraseFr: typeof raw.phraseFr === "string" && raw.phraseFr ? raw.phraseFr : undefined,
    event,
  };
}

function parseBoard(raw: unknown): Top30Tile[][] | null {
  if (!Array.isArray(raw) || raw.length !== TOP30_BOARD_ROWS) return null;
  const board: Top30Tile[][] = [];
  for (const line of raw) {
    if (!Array.isArray(line) || line.length !== TOP30_BOARD_COLS) return null;
    const tiles = line.map(parseTile);
    if (tiles.some((tile) => tile === null)) return null;
    board.push(tiles as Top30Tile[]);
  }
  return board;
}


function parseObjectiveFields(raw: Record<string, unknown>): Top30ObjectiveFields {
  const drills = ["formChoice", "buildPhrase", "meaningMatch", "dialogueReply", "pronounFlip", "tenseTransform", "errorHunt", "scenarioReply"];
  const contexts = ["home", "work", "transport", "shopping", "restaurant", "hotel", "delivery", "bank", "friends", "phone"];
  const strings = (value: unknown) => Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string" && item.length > 0).slice(0, 12)
    : undefined;
  const text = (value: unknown) => typeof value === "string" && value ? value : undefined;
  const parsedChoices = strings(raw.choices);
  const parsedCorrect = text(raw.correctChoice);
  const choices = parsedChoices?.length && parsedCorrect && !parsedChoices.includes(parsedCorrect)
    ? [parsedCorrect, ...parsedChoices].slice(0, 4) : parsedChoices;
  return {
    drill: drills.includes(String(raw.drill)) ? raw.drill as Top30DrillKind : undefined,
    phraseId: text(raw.phraseId),
    context: contexts.includes(String(raw.context)) ? raw.context as Top30Phrase["context"] : undefined,
    choices,
    correctChoice: text(raw.correctChoice),
    tiles: strings(raw.tiles),
    highlightForm: text(raw.highlightForm),
    translationDarija: text(raw.translationDarija),
    translationEnglish: text(raw.translationEnglish),
    explanationDarija: text(raw.explanationDarija),
    explanationEnglish: text(raw.explanationEnglish),
    explanationFrancais: text(raw.explanationFrancais),
    interlocutorFr: text(raw.interlocutorFr),
    sourceFr: text(raw.sourceFr),
    promptDarija: text(raw.promptDarija),
    promptEnglish: text(raw.promptEnglish),
    meaningDirection: raw.meaningDirection === "meaningToVerb" || raw.meaningDirection === "verbToMeaning"
      ? raw.meaningDirection : undefined,
  };
}

function parseMission(raw: unknown): Top30Mission | null {
  if (!isRecord(raw)) return null;
  if (!["meaning", "form", "flip", "error", "useIt"].includes(String(raw.kind))) return null;
  if (typeof raw.verbId !== "string" || !verbById[raw.verbId]) return null;
  const pronoun = TOP30_PRONOUNS.some((item) => item.id === raw.pronoun)
    ? raw.pronoun as Top30PronounId : undefined;
  const sourcePronoun = TOP30_PRONOUNS.some((item) => item.id === raw.sourcePronoun)
    ? raw.sourcePronoun as Top30PronounId : undefined;
  const tense = TOP30_TENSES.includes(raw.tense as Tense) ? raw.tense as Tense : undefined;
  return {
    id: typeof raw.id === "string" && raw.id ? raw.id : `mission-${raw.verbId}`,
    kind: raw.kind as Top30MissionKind,
    verbId: raw.verbId,
    pronoun,
    sourcePronoun,
    tense,
    meaningDirection: raw.meaningDirection === "meaningToVerb" || raw.meaningDirection === "verbToMeaning"
      ? raw.meaningDirection : undefined,
    promptFr: typeof raw.promptFr === "string" ? raw.promptFr : "",
    answerFr: typeof raw.answerFr === "string" ? raw.answerFr : "",
    attempts: safeCount(raw.attempts, 99),
    ...parseObjectiveFields(raw),
  };
}

function parseCollected(raw: unknown): Partial<Record<Top30TileKind, number>> {
  const collected: Partial<Record<Top30TileKind, number>> = {};
  if (!isRecord(raw)) return collected;
  for (const kind of TOP30_TILE_KINDS) {
    const count = safeCount(raw[kind], 100000);
    if (count) collected[kind] = count;
  }
  return collected;
}


function parseTeachStep(raw: unknown): Top30TeachStep | null {
  if (!isRecord(raw)) return null;
  if (!["anchor", "pattern", "build", "hide", "flip", "time", "useIt", "personal", "ready", "boardTeaser"]
    .includes(String(raw.stage))) return null;
  if (typeof raw.verbId !== "string" || !verbById[raw.verbId]) return null;
  const pronoun = TOP30_PRONOUNS.some((item) => item.id === raw.pronoun)
    ? raw.pronoun as Top30PronounId : undefined;
  const tense = TOP30_TENSES.includes(raw.tense as Tense) ? raw.tense as Tense : undefined;
  return {
    id: typeof raw.id === "string" && raw.id ? raw.id : `teach-${raw.verbId}`,
    stage: raw.stage as Top30TeachStage,
    verbId: raw.verbId,
    pronoun,
    tense,
    promptFr: typeof raw.promptFr === "string" ? raw.promptFr : "",
    answerFr: typeof raw.answerFr === "string" ? raw.answerFr : "",
    attempts: safeCount(raw.attempts, 99),
    ...parseObjectiveFields(raw),
  };
}

function parseMatchSession(raw: unknown): Top30MatchSession | null {
  if (!isRecord(raw)) return null;
  if (!["verb", "boss", "review"].includes(String(raw.kind))) return null;
  if (!["intro", "board", "mission", "won", "lost"].includes(String(raw.phase))) return null;
  const board = parseBoard(raw.board);
  if (!board) return null;
  const verbIds = Array.isArray(raw.verbIds)
    ? [...new Set(raw.verbIds.filter((id): id is string => typeof id === "string" && Boolean(verbById[id])))]
    : [];
  if (!verbIds.length) return null;
  const missions = Array.isArray(raw.missions)
    ? raw.missions.map(parseMission).filter((m): m is Top30Mission => m !== null)
    : [];
  if (!missions.length) return null;
  const missionIndex = Math.min(missions.length, safeCount(raw.missionIndex, missions.length));
  let phase = raw.phase as Top30MatchPhase;
  if (phase === "mission" && missionIndex >= missions.length) phase = "board";
  const kindCount = Math.min(6, Math.max(3, safeCount(raw.kindCount, 6) || 5));
  const availableKinds = TARGET_KINDS.slice(0, kindCount);
  const targetKind = availableKinds.includes(raw.targetKind as Top30TileKind)
    ? raw.targetKind as Top30TileKind : availableKinds[0];
  let undoSnapshot: Top30MatchSnapshot | null = null;
  if (isRecord(raw.undoSnapshot)) {
    const snapBoard = parseBoard(raw.undoSnapshot.board);
    if (snapBoard) {
      undoSnapshot = {
        board: snapBoard,
        movesLeft: safeCount(raw.undoSnapshot.movesLeft, 999),
        score: safeCount(raw.undoSnapshot.score, 10000000),
        collected: parseCollected(raw.undoSnapshot.collected),
        combo: safeCount(raw.undoSnapshot.combo, 999),
        nextTileId: safeCount(raw.undoSnapshot.nextTileId, Number.MAX_SAFE_INTEGER) || 1,
        rngState: safeCount(raw.undoSnapshot.rngState, Number.MAX_SAFE_INTEGER) || 1,
        eventKind: ["gift", "rain", "bee", "mole"].includes(String(raw.undoSnapshot.eventKind))
          ? raw.undoSnapshot.eventKind as Top30EventKind : undefined,
        eventMovesLeft: typeof raw.undoSnapshot.eventMovesLeft === "number"
          ? safeCount(raw.undoSnapshot.eventMovesLeft, 99) : undefined,
        bonusPos: isRecord(raw.undoSnapshot.bonusPos)
          && typeof raw.undoSnapshot.bonusPos.row === "number"
          && typeof raw.undoSnapshot.bonusPos.col === "number"
          ? {
            row: Math.min(TOP30_BOARD_ROWS - 1, Math.max(0, Math.floor(raw.undoSnapshot.bonusPos.row))),
            col: Math.min(TOP30_BOARD_COLS - 1, Math.max(0, Math.floor(raw.undoSnapshot.bonusPos.col))),
          }
          : undefined,
      };
    }
  }
  let missionFeedback: Top30MissionFeedback | null = null;
  if (isRecord(raw.missionFeedback) && typeof raw.missionFeedback.known === "boolean") {
    missionFeedback = {
      known: raw.missionFeedback.known === true,
      coinsEarned: safeCount(raw.missionFeedback.coinsEarned),
      xpEarned: safeCount(raw.missionFeedback.xpEarned),
      bonusMove: raw.missionFeedback.bonusMove === true,
      returnsLater: raw.missionFeedback.returnsLater === true,
      selected: typeof raw.missionFeedback.selected === "string" ? raw.missionFeedback.selected : undefined,
      correctChoice: typeof raw.missionFeedback.correctChoice === "string" ? raw.missionFeedback.correctChoice : undefined,
    };
  }
  const hintMoveRaw = raw.hintMove;
  let hintMove: [Top30Pos, Top30Pos] | null = null;
  if (Array.isArray(hintMoveRaw) && hintMoveRaw.length === 2
    && hintMoveRaw.every((pos) => isRecord(pos)
      && typeof pos.row === "number" && typeof pos.col === "number"
      && pos.row >= 0 && pos.row < TOP30_BOARD_ROWS
      && pos.col >= 0 && pos.col < TOP30_BOARD_COLS)) {
    hintMove = [
      { row: Math.floor((hintMoveRaw[0] as Top30Pos).row), col: Math.floor((hintMoveRaw[0] as Top30Pos).col) },
      { row: Math.floor((hintMoveRaw[1] as Top30Pos).row), col: Math.floor((hintMoveRaw[1] as Top30Pos).col) },
    ];
  }
  const teachQueue = (() => {
    const parsed = Array.isArray(raw.teachQueue)
      ? raw.teachQueue.map(parseTeachStep).filter((step): step is Top30TeachStep => step !== null)
      : [];
    // v8 removes the ready screen; drop it from saved queues.
    const withoutReady = parsed.filter((step) => step.stage !== "ready");
    if (withoutReady.length) return withoutReady;
    const node = typeof raw.nodeId === "string" ? top30LevelNode(raw.nodeId) : null;
    const difficulty = node?.kind === "verb" ? (node.levelNumber ?? 1) - 1 : 10;
    return top30TeachStepsForSession(raw.kind as Top30MatchSession["kind"], verbIds, difficulty, safeCount(raw.seed, Number.MAX_SAFE_INTEGER));
  })();
  const rawTeachIndex = safeCount(raw.teachIndex, 999);
  const readyBeforeIndex = Array.isArray(raw.teachQueue)
    ? raw.teachQueue.slice(0, rawTeachIndex).filter(
      (step) => isRecord(step) && step.stage === "ready",
    ).length
    : 0;
  const teachIndex = Math.min(
    teachQueue.length,
    Math.max(0, rawTeachIndex - readyBeforeIndex),
  );
  if (phase === "intro" && teachIndex >= teachQueue.length) phase = "board";
  return {
    nodeId: typeof raw.nodeId === "string" ? raw.nodeId : "verb-1",
    kind: raw.kind as Top30MatchSession["kind"],
    verbIds,
    phase,
    board,
    kindCount,
    targetKind,
    targetCount: safeCount(raw.targetCount, 10000) || 16,
    targetScore: safeCount(raw.targetScore, 10000000) || 900,
    collected: parseCollected(raw.collected),
    score: safeCount(raw.score, 10000000),
    movesLeft: safeCount(raw.movesLeft, 999),
    movesTotal: safeCount(raw.movesTotal, 999) || 24,
    movesPlayed: safeCount(raw.movesPlayed, 9999),
    combo: safeCount(raw.combo, 999),
    bestCombo: safeCount(raw.bestCombo, 999),
    missions,
    missionIndex,
    missionsDone: Math.min(missions.length, safeCount(raw.missionsDone, missions.length)),
    missionWrong: safeCount(raw.missionWrong, 999),
    movesSinceMission: safeCount(raw.movesSinceMission, 99),
    missionFeedback,
    teachQueue,
    teachIndex,
    teachFeedback: isRecord(raw.teachFeedback) && typeof raw.teachFeedback.known === "boolean"
      ? {
        known: raw.teachFeedback.known === true,
        selected: typeof raw.teachFeedback.selected === "string" ? raw.teachFeedback.selected : "",
        correctChoice: typeof raw.teachFeedback.correctChoice === "string" ? raw.teachFeedback.correctChoice : "",
        xpEarned: safeCount(raw.teachFeedback.xpEarned),
        returnsLater: raw.teachFeedback.returnsLater === true,
      }
      : null,
    undoSnapshot,
    hintMove,
    bonusPos: isRecord(raw.bonusPos)
      && typeof raw.bonusPos.row === "number" && typeof raw.bonusPos.col === "number"
      && raw.bonusPos.row >= 0 && raw.bonusPos.row < TOP30_BOARD_ROWS
      && raw.bonusPos.col >= 0 && raw.bonusPos.col < TOP30_BOARD_COLS
      ? { row: Math.floor(raw.bonusPos.row), col: Math.floor(raw.bonusPos.col) }
      : top30BonusPosForSeed(safeCount(raw.seed, Number.MAX_SAFE_INTEGER)),
    starsEarned: safeCount(raw.starsEarned, 3),
    coinsEarned: safeCount(raw.coinsEarned),
    xpEarned: safeCount(raw.xpEarned),
    chestClaimed: raw.chestClaimed === true,
    continuedWithCoins: raw.continuedWithCoins === true,
    missionsTarget: Math.max(1, Math.min(missions.length, safeCount(raw.missionsTarget, missions.length) || Math.min(4, missions.length))),
    answerCombo: safeCount(raw.answerCombo, 999),
    bestAnswerCombo: safeCount(raw.bestAnswerCombo, 999),
    pendingBoardXp: safeCount(raw.pendingBoardXp),
    pendingBoardCoins: safeCount(raw.pendingBoardCoins),
    builtTileIndexes: Array.isArray(raw.builtTileIndexes)
      ? [...new Set(raw.builtTileIndexes.filter((i): i is number => typeof i === "number" && Number.isInteger(i) && i >= 0 && i < 16))]
      : [],
    selectedPos: isRecord(raw.selectedPos)
      && typeof raw.selectedPos.row === "number" && typeof raw.selectedPos.col === "number"
      && raw.selectedPos.row >= 0 && raw.selectedPos.row < TOP30_BOARD_ROWS
      && raw.selectedPos.col >= 0 && raw.selectedPos.col < TOP30_BOARD_COLS
      ? { row: Math.floor(raw.selectedPos.row), col: Math.floor(raw.selectedPos.col) } : null,
    growthCorrect: safeCount(raw.growthCorrect, 9999),
    friendMood: ["idle", "happy", "worried", "thirsty", "win"].includes(String(raw.friendMood))
      ? raw.friendMood as Top30FriendMood : "idle",
    comboCharge: ["row", "col", "bomb", "rainbow"].includes(String(raw.comboCharge))
      ? raw.comboCharge as Top30Special : null,
    comboChargeNotice: typeof raw.comboChargeNotice === "string" && raw.comboChargeNotice
      ? raw.comboChargeNotice : null,
    missionRewardPending: raw.missionRewardPending === true,
    lastPhraseBonus: isRecord(raw.lastPhraseBonus)
      && typeof raw.lastPhraseBonus.form === "string"
      && typeof raw.lastPhraseBonus.phrase === "string"
      ? {
        form: raw.lastPhraseBonus.form,
        phrase: raw.lastPhraseBonus.phrase,
        coins: safeCount(raw.lastPhraseBonus.coins),
      }
      : null,
    eventKind: ["gift", "rain", "bee", "mole"].includes(String(raw.eventKind))
      ? raw.eventKind as Top30EventKind : "gift",
    eventMovesLeft: typeof raw.eventMovesLeft === "number"
      ? safeCount(raw.eventMovesLeft, 99) : 6,
    festivalLights: Math.min(10, safeCount(raw.festivalLights, 10)),
    festivalRushDone: raw.festivalRushDone === true,
    replayGoal: isRecord(raw.replayGoal)
      && typeof raw.replayGoal.id === "string"
      && typeof raw.replayGoal.labelDarija === "string"
      && typeof raw.replayGoal.labelEnglish === "string"
      && typeof raw.replayGoal.labelFrancais === "string"
      ? {
        id: raw.replayGoal.id,
        labelDarija: raw.replayGoal.labelDarija,
        labelEnglish: raw.replayGoal.labelEnglish,
        labelFrancais: raw.replayGoal.labelFrancais,
        target: safeCount(raw.replayGoal.target, 10000000),
      }
      : null,
    replayGoalDone: raw.replayGoalDone === true,
    bonusCascadeMoves: safeCount(raw.bonusCascadeMoves, 999),
    chestChoices: Array.isArray(raw.chestChoices)
      ? raw.chestChoices.filter(isRecord).slice(0, 3).map((choice) => ({
        coins: safeCount(choice.coins),
        powerup: ["undo", "hint", "shuffle", "blast"].includes(String(choice.powerup))
          ? choice.powerup as Top30PowerupId : null,
        label: typeof choice.label === "string" ? choice.label : "",
      }))
      : [],
    chestRevealed: Array.isArray(raw.chestRevealed)
      ? [...new Set(raw.chestRevealed.filter(
        (i): i is number => typeof i === "number" && Number.isInteger(i) && i >= 0 && i < 3,
      ))]
      : [],
    nextTileId: safeCount(raw.nextTileId, Number.MAX_SAFE_INTEGER) || 1000,
    rngState: safeCount(raw.rngState, Number.MAX_SAFE_INTEGER) || 1,
    seed: safeCount(raw.seed, Number.MAX_SAFE_INTEGER),
    startedAt: typeof raw.startedAt === "number" && Number.isFinite(raw.startedAt) ? raw.startedAt : Date.now(),
  };
}

export function parseTop30MethodState(raw: unknown): Top30MethodState {
  const empty = emptyTop30MethodState();
  if (!isRecord(raw)) return empty;
  const version = typeof raw.version === "number" ? raw.version : 0;
  if (![1, 2, 3, 4, 5, 6, 7, 8].includes(version)) return empty;
  const completedGroups = Array.isArray(raw.completedGroups)
    ? [...new Set(raw.completedGroups.filter((item): item is number =>
      typeof item === "number" && Number.isInteger(item) && item >= 0 && item <= 5))].sort((a, b) => a - b)
    : [];
  const groupStars: Record<string, number> = {};
  if (isRecord(raw.groupStars)) {
    for (let index = 0; index < 6; index += 1) {
      const stars = safeCount(raw.groupStars[String(index)], 3);
      if (stars) groupStars[String(index)] = stars;
    }
  }
  const harvestedRaw = Array.isArray(raw.harvestedVerbIds)
    ? raw.harvestedVerbIds
    : Array.isArray(raw.capturedVerbIds) ? raw.capturedVerbIds : [];
  const harvestedVerbIds = [...new Set(harvestedRaw.filter((item): item is string =>
    typeof item === "string" && Boolean(verbById[item])))];
  const decorationIds = new Set(
    TOP30_SHOP_ITEMS.filter((item) => item.kind === "decoration").map((item) => item.id),
  );
  const decorations = Array.isArray(raw.decorations)
    ? [...new Set(raw.decorations.filter((item): item is Top30ShopItemId =>
      typeof item === "string" && decorationIds.has(item as Top30ShopItemId)))]
    : [];
  const hintTokens = safeCount(raw.hintTokens, 999);

  // Progression: read v5/v6 directly; derive from older farm progress so
  // completed groups keep stars/unlocks. Objective mastery is v6-only.
  const levelStars: Record<string, number> = {};
  if (version >= 5 && isRecord(raw.levelStars)) {
    for (const node of TOP30_LEVEL_NODES) {
      const stars = safeCount(raw.levelStars[node.id], 3);
      if (stars) levelStars[node.id] = stars;
    }
  } else {
    for (const groupIndex of completedGroups) {
      const stars = groupStars[String(groupIndex)] || 1;
      for (const node of TOP30_LEVEL_NODES.filter((item) => item.groupIndex === groupIndex)) {
        levelStars[node.id] = Math.max(stars, levelStars[node.id] ?? 0);
      }
    }
    for (const verbId of harvestedVerbIds) {
      const node = TOP30_LEVEL_NODES.find((item) => item.verbId === verbId);
      if (node) levelStars[node.id] = Math.max(1, levelStars[node.id] ?? 0);
    }
  }
  let unlockedNode = 0;
  if (version >= 5) {
    unlockedNode = Math.min(
      TOP30_LEVEL_NODES.length - 1,
      safeCount(raw.unlockedNode, TOP30_LEVEL_NODES.length - 1),
    );
  } else {
    for (const node of TOP30_LEVEL_NODES) {
      if (levelStars[node.id] > 0) {
        unlockedNode = Math.max(
          unlockedNode,
          Math.min(TOP30_LEVEL_NODES.length - 1, node.nodeIndex + 1),
        );
      }
    }
    const legacy = version >= 3 ? parseSession(raw.session, version) : null;
    if (legacy?.kind === "group" && legacy.groupIndex !== null) {
      unlockedNode = Math.max(
        unlockedNode,
        Math.min(TOP30_LEVEL_NODES.length - 1, legacy.groupIndex * 6),
      );
    }
  }
  const reviewVerbIds = version >= 6 && Array.isArray(raw.reviewVerbIds)
    ? [...new Set(raw.reviewVerbIds.filter((id): id is string =>
      typeof id === "string" && Boolean(verbById[id])))]
    : [];

  const chestClaimedStars: Record<string, number> = {};
  if (isRecord(raw.chestClaimedStars)) {
    for (const node of TOP30_LEVEL_NODES) {
      const stars = safeCount(raw.chestClaimedStars[node.id], 3);
      if (stars) chestClaimedStars[node.id] = stars;
    }
  }
  // Retroactive collection cards for already-completed verb levels.
  const retroCards = TOP30_LEVEL_NODES
    .filter((node) => node.verbId && (levelStars[node.id] ?? 0) > 0)
    .map((node) => node.verbId as string);
  const accessoryIds = new Set(
    TOP30_SHOP_ITEMS.filter((item) => item.kind === "accessory").map((item) => item.id),
  );
  const accessories = Array.isArray(raw.accessories)
    ? [...new Set(raw.accessories.filter((item): item is string =>
      typeof item === "string" && accessoryIds.has(item as Top30ShopItemId)))]
    : [];
  const boardSkinIds = new Set(
    TOP30_SHOP_ITEMS.filter((item) => item.kind === "boardSkin").map((item) => item.id),
  );
  const boardSkins = Array.isArray(raw.boardSkins)
    ? [...new Set(raw.boardSkins.filter((item): item is string =>
      typeof item === "string" && boardSkinIds.has(item as Top30ShopItemId)))]
    : [];
  const collectionQuickDay: Record<string, string> = {};
  if (isRecord(raw.collectionQuickDay)) {
    for (const verb of top30Verbs) {
      const day = safeDay(raw.collectionQuickDay[verb.id]);
      if (day) collectionQuickDay[verb.id] = day;
    }
  }
  const parsed: Top30MethodState = {
    version: 8,
    // Pre-v6 evidence came from speaking/self-grading. Preserve coins, XP,
    // stars and unlocks, but never convert it into objective mastery.
    evidence: version >= 6 ? parseEvidence(raw.evidence, version) : {},
    completedGroups,
    day2ReviewDone: raw.day2ReviewDone === true,
    finalDone: raw.finalDone === true,
    // Legacy speaking sessions are not resumed in the objective game.
    session: null,
    totalXp: safeCount(raw.totalXp),
    coins: safeCount(raw.coins),
    bestSunnyStreak: safeCount(raw.bestSunnyStreak ?? raw.bestCombo),
    streakDays: safeCount(raw.streakDays, 3650),
    lastPlayedDay: safeDay(raw.lastPlayedDay),
    lastDailyBonusDay: safeDay(raw.lastDailyBonusDay),
    dailyBonusCoins: safeCount(raw.dailyBonusCoins, 1000),
    groupStars,
    harvestedVerbIds: [...new Set([...(version >= 6 ? harvestedVerbIds : []), ...retroCards])],
    decorations,
    hintTokens,
    streakFreeze: safeCount(raw.streakFreeze, 999),
    levelStars,
    unlockedNode,
    powerups: parsePowerups(version >= 5 ? raw.powerups : null, hintTokens),
    matchSession: version >= 6 ? parseMatchSession(raw.matchSession) : null,
    reviewVerbIds,
    chestClaimedStars,
    accessories,
    boardSkins,
    activeBoardSkin: typeof raw.activeBoardSkin === "string"
      && boardSkins.includes(raw.activeBoardSkin)
      ? raw.activeBoardSkin : null,
    mysterySeedDay: safeDay(raw.mysterySeedDay),
    mysterySeedRevealedDay: safeDay(raw.mysterySeedRevealedDay),
    dailyQuestDay: safeDay(raw.dailyQuestDay),
    dailyQuestProgress: safeCount(raw.dailyQuestProgress, 999),
    dailyQuestClaimedDay: safeDay(raw.dailyQuestClaimedDay),
    collectionQuickDay,
  };
  if (version < 6) parsed.reviewVerbIds = [];
  return parsed;
}

export function loadTop30MethodState(): Top30MethodState {
  try {
    const raw = window.localStorage.getItem(TOP30_METHOD_STORAGE_KEY);
    return raw ? parseTop30MethodState(JSON.parse(raw)) : emptyTop30MethodState();
  } catch {
    return emptyTop30MethodState();
  }
}

export function saveTop30MethodState(state: Top30MethodState): void {
  try {
    window.localStorage.setItem(TOP30_METHOD_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage can be unavailable in private mode; the game still plays.
  }
}

/* =====================================================================
 * Match-3 reward engine + objective missions (state v6)
 * ===================================================================== */

export type Top30TileKind =
  | "tomato" | "melon" | "eggplant" | "pumpkin" | "carrot" | "corn" | "berry";

export const TOP30_TILE_KINDS: Top30TileKind[] = [
  "tomato", "melon", "eggplant", "pumpkin", "carrot", "corn", "berry",
];

export type Top30Special = "row" | "col" | "bomb" | "rainbow";

/** Surprise event riding on one board tile. */
export type Top30EventKind = "gift" | "rain" | "bee" | "mole";

export interface Top30Tile {
  id: number;
  kind: Top30TileKind;
  special?: Top30Special;
  /** Daily-phrase tile: verb form shown on the tile. */
  phraseForm?: string;
  /** Daily-phrase tile: full French phrase it belongs to. */
  phraseFr?: string;
  event?: Top30EventKind;
}

export interface Top30Pos { row: number; col: number }

export const TOP30_BOARD_ROWS = 8;
export const TOP30_BOARD_COLS = 7;

export function top30PosKey(pos: Top30Pos): string {
  return `${pos.row},${pos.col}`;
}

export function top30AreAdjacent(a: Top30Pos, b: Top30Pos): boolean {
  return Math.abs(a.row - b.row) + Math.abs(a.col - b.col) === 1;
}

function cloneBoard(board: Top30Tile[][]): Top30Tile[][] {
  return board.map((row) => row.map((tile) => ({ ...tile })));
}

export interface Top30MatchGroup {
  kind: Top30TileKind;
  positions: Top30Pos[];
  horizontal: boolean;
}

/** All horizontal/vertical runs of 3+ same-kind tiles. Rainbow never matches by kind. */
export function top30FindMatches(board: Top30Tile[][]): Top30MatchGroup[] {
  const groups: Top30MatchGroup[] = [];
  const rows = board.length;
  const cols = board[0]?.length ?? 0;
  for (let row = 0; row < rows; row += 1) {
    let run: Top30Pos[] = [];
    let kind: Top30TileKind | null = null;
    const flush = () => {
      if (kind && run.length >= 3) groups.push({ kind, positions: run, horizontal: true });
      run = [];
    };
    for (let col = 0; col <= cols; col += 1) {
      const tile = col < cols ? board[row][col] : null;
      const tileKind = tile && tile.special !== "rainbow" ? tile.kind : null;
      if (tileKind && tileKind === kind) {
        run.push({ row, col });
      } else {
        flush();
        kind = tileKind;
        run = tileKind ? [{ row, col }] : [];
      }
    }
  }
  for (let col = 0; col < cols; col += 1) {
    let run: Top30Pos[] = [];
    let kind: Top30TileKind | null = null;
    const flush = () => {
      if (kind && run.length >= 3) groups.push({ kind, positions: run, horizontal: false });
      run = [];
    };
    for (let row = 0; row <= rows; row += 1) {
      const tile = row < rows ? board[row][col] : null;
      const tileKind = tile && tile.special !== "rainbow" ? tile.kind : null;
      if (tileKind && tileKind === kind) {
        run.push({ row, col });
      } else {
        flush();
        kind = tileKind;
        run = tileKind ? [{ row, col }] : [];
      }
    }
  }
  return groups;
}

export function top30SwapTiles(board: Top30Tile[][], a: Top30Pos, b: Top30Pos): Top30Tile[][] {
  const next = cloneBoard(board);
  const tmp = next[a.row][a.col];
  next[a.row][a.col] = next[b.row][b.col];
  next[b.row][b.col] = tmp;
  return next;
}

/** First legal swap (creates a match, or involves a special tile), or null. */
export function top30FindValidMove(board: Top30Tile[][]): [Top30Pos, Top30Pos] | null {
  const rows = board.length;
  const cols = board[0]?.length ?? 0;
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      for (const [dr, dc] of [[0, 1], [1, 0]] as const) {
        const other = { row: row + dr, col: col + dc };
        if (other.row >= rows || other.col >= cols) continue;
        const a = board[row][col];
        const b = board[other.row][other.col];
        if (a.special || b.special) return [{ row, col }, other];
        if (a.kind === b.kind) continue;
        const swapped = top30SwapTiles(board, { row, col }, other);
        if (top30FindMatches(swapped).length) return [{ row, col }, other];
      }
    }
  }
  return null;
}

export interface Top30GeneratedBoard {
  board: Top30Tile[][];
  nextTileId: number;
  rngState: number;
}

/**
 * Deterministic seeded board: no initial matches, at least one valid move.
 * Retries with advanced seeds until both hold (bounded, then accepts the
 * last board only if it has a valid move — in practice the first seed wins).
 */
export function top30GenerateBoard(
  seed: number,
  kindCount = 5,
  rows = TOP30_BOARD_ROWS,
  cols = TOP30_BOARD_COLS,
  startTileId = 1,
): Top30GeneratedBoard {
  const kinds = TOP30_TILE_KINDS.slice(0, Math.min(TOP30_TILE_KINDS.length, Math.max(3, kindCount)));
  let attemptSeed = seed >>> 0 || 1;
  for (let attempt = 0; attempt < 200; attempt += 1) {
    const rng = rngFromSeed(attemptSeed);
    let nextTileId = startTileId;
    const board: Top30Tile[][] = [];
    for (let row = 0; row < rows; row += 1) {
      const line: Top30Tile[] = [];
      for (let col = 0; col < cols; col += 1) {
        const banned = new Set<Top30TileKind>();
        if (col >= 2 && line[col - 1].kind === line[col - 2].kind) banned.add(line[col - 1].kind);
        if (row >= 2 && board[row - 1][col].kind === board[row - 2][col].kind) banned.add(board[row - 1][col].kind);
        const allowed = kinds.filter((kind) => !banned.has(kind));
        const kind = allowed[Math.floor(rng() * allowed.length)];
        line.push({ id: nextTileId, kind });
        nextTileId += 1;
      }
      board.push(line);
    }
    if (!top30FindMatches(board).length && top30FindValidMove(board)) {
      return { board, nextTileId, rngState: attemptSeed };
    }
    attemptSeed = (attemptSeed * 1664525 + 1013904223) >>> 0;
  }
  // Extremely defensive fallback: a hand-patterned board with a known move.
  const pattern: Top30TileKind[] = ["tomato", "melon", "eggplant", "pumpkin", "carrot"];
  let nextTileId = startTileId;
  const board = Array.from({ length: rows }, (_, row) =>
    Array.from({ length: cols }, (_, col) => ({
      id: nextTileId++,
      kind: pattern[(row * 2 + col) % Math.min(kindCount, pattern.length)],
    })));
  return { board, nextTileId, rngState: attemptSeed };
}

export interface Top30CascadeStep {
  /** Tiles cleared in this cascade (for pop animation). */
  cleared: {
    pos: Top30Pos;
    kind: Top30TileKind;
    special?: Top30Special;
    phraseForm?: string;
    phraseFr?: string;
    event?: Top30EventKind;
  }[];
  /** Board after gravity + refill (for fall animation). */
  boardAfter: Top30Tile[][];
  score: number;
  combo: number;
  /** First created special (compat); see createdSpecials for all of them. */
  createdSpecial: { pos: Top30Pos; special: Top30Special } | null;
  createdSpecials: { pos: Top30Pos; special: Top30Special }[];
}

export interface Top30ResolveResult {
  board: Top30Tile[][];
  steps: Top30CascadeStep[];
  clearedByKind: Partial<Record<Top30TileKind, number>>;
  totalCleared: number;
  score: number;
  maxCombo: number;
  nextTileId: number;
  rngState: number;
}

function specialClearPositions(
  board: Top30Tile[][],
  pos: Top30Pos,
  special: Top30Special,
  rainbowKind?: Top30TileKind,
): Top30Pos[] {
  const rows = board.length;
  const cols = board[0]?.length ?? 0;
  const out: Top30Pos[] = [];
  if (special === "row") {
    for (let col = 0; col < cols; col += 1) out.push({ row: pos.row, col });
  } else if (special === "col") {
    for (let row = 0; row < rows; row += 1) out.push({ row, col: pos.col });
  } else if (special === "bomb") {
    for (let dr = -1; dr <= 1; dr += 1) {
      for (let dc = -1; dc <= 1; dc += 1) {
        const row = pos.row + dr;
        const col = pos.col + dc;
        if (row >= 0 && row < rows && col >= 0 && col < cols) out.push({ row, col });
      }
    }
  } else if (special === "rainbow" && rainbowKind) {
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        if (board[row][col].kind === rainbowKind && board[row][col].special !== "rainbow") {
          out.push({ row, col });
        }
      }
    }
  }
  return out;
}

/**
 * Resolve matches/cascades until stable. `forcedClears` seeds the first
 * cascade (special activation / blast power-up). Match-4 leaves a striped
 * tile, match-5 a rainbow, at the swapped cell when it is part of the match.
 */
export function top30ResolveBoard(
  input: Top30Tile[][],
  options: {
    seed: number;
    kindCount?: number;
    nextTileId: number;
    swapped?: [Top30Pos, Top30Pos];
    forcedClears?: Top30Pos[];
    /** Goal crop: refills are weighted toward it so goals stay reachable. */
    targetKind?: Top30TileKind;
  },
): Top30ResolveResult {
  const kindCount = options.kindCount ?? 5;
  const kinds = TOP30_TILE_KINDS.slice(0, Math.min(TOP30_TILE_KINDS.length, Math.max(3, kindCount)));
  let rngState = options.seed >>> 0 || 1;
  const rng = () => {
    rngState = (rngState * 1664525 + 1013904223) >>> 0;
    return rngState / 4294967296;
  };
  let board = cloneBoard(input);
  let nextTileId = options.nextTileId;
  const steps: Top30CascadeStep[] = [];
  const clearedByKind: Partial<Record<Top30TileKind, number>> = {};
  let totalCleared = 0;
  let score = 0;
  let combo = 0;
  let forced = options.forcedClears ? [...options.forcedClears] : null;

  for (let guard = 0; guard < 40; guard += 1) {
    const groups = top30FindMatches(board);
    if (!groups.length && !forced?.length) break;
    combo += 1;

    const clearSet = new Map<string, Top30Pos>();
    const addClear = (pos: Top30Pos) => clearSet.set(top30PosKey(pos), pos);
    for (const group of groups) for (const pos of group.positions) addClear(pos);
    if (forced) for (const pos of forced) addClear(pos);
    forced = null;

    // Special creation: match-4 striped, match-5 rainbow, and an L/T
    // intersection (a cell shared by a horizontal and a vertical group)
    // leaves a bomb. Several groups can each leave a special.
    const createdSpecials: { pos: Top30Pos; special: Top30Special }[] = [];
    const priority: Record<Top30Special, number> = { row: 1, col: 1, bomb: 2, rainbow: 3 };
    const addCreated = (pos: Top30Pos, special: Top30Special) => {
      const existing = createdSpecials.find(
        (item) => item.pos.row === pos.row && item.pos.col === pos.col,
      );
      if (existing) {
        if (priority[special] > priority[existing.special]) existing.special = special;
        return;
      }
      createdSpecials.push({ pos, special });
    };
    const horizontalKeys = new Map<string, Top30Pos>();
    for (const group of groups) {
      if (!group.horizontal) continue;
      for (const pos of group.positions) horizontalKeys.set(top30PosKey(pos), pos);
    }
    for (const group of groups) {
      if (group.horizontal) continue;
      for (const pos of group.positions) {
        if (horizontalKeys.has(top30PosKey(pos))) addCreated(pos, "bomb");
      }
    }
    for (const group of groups) {
      if (group.positions.length < 4) continue;
      const swappedHit = options.swapped?.find((pos) =>
        group.positions.some((p) => p.row === pos.row && p.col === pos.col));
      const anchor = swappedHit ?? group.positions[Math.floor(group.positions.length / 2)];
      addCreated(anchor, group.positions.length >= 5
        ? "rainbow"
        : group.horizontal ? "col" : "row");
    }
    const createdSpecial = createdSpecials[0] ?? null;
    for (const created of createdSpecials) clearSet.delete(top30PosKey(created.pos));

    // Chain-activate specials caught in the clear set.
    const queue = [...clearSet.values()];
    const activated = new Set<string>();
    while (queue.length) {
      const pos = queue.shift() as Top30Pos;
      const key = top30PosKey(pos);
      if (activated.has(key)) continue;
      activated.add(key);
      const tile = board[pos.row]?.[pos.col];
      if (!tile?.special) continue;
      if (createdSpecials.some((c) => c.pos.row === pos.row && c.pos.col === pos.col)) continue;
      for (const extra of specialClearPositions(board, pos, tile.special, tile.kind)) {
        if (!clearSet.has(top30PosKey(extra))) {
          addClear(extra);
          queue.push(extra);
        }
      }
    }
    for (const created of createdSpecials) clearSet.delete(top30PosKey(created.pos));

    const cleared = [...clearSet.values()].map((pos) => ({
      pos,
      kind: board[pos.row][pos.col].kind,
      special: board[pos.row][pos.col].special,
      phraseForm: board[pos.row][pos.col].phraseForm,
      phraseFr: board[pos.row][pos.col].phraseFr,
      event: board[pos.row][pos.col].event,
    }));
    for (const item of cleared) {
      clearedByKind[item.kind] = (clearedByKind[item.kind] ?? 0) + 1;
    }
    totalCleared += cleared.length;
    const stepScore = cleared.length * 10 * combo + createdSpecials.length * 40;
    score += stepScore;

    // Apply clears, plant the created special, gravity + refill per column.
    const rows = board.length;
    const cols = board[0]?.length ?? 0;
    const clearedKeys = new Set(cleared.map((item) => top30PosKey(item.pos)));
    const next: (Top30Tile | null)[][] = board.map((line, row) =>
      line.map((tile, col) => (clearedKeys.has(`${row},${col}`) ? null : { ...tile })));
    for (const created of createdSpecials) {
      const { pos, special } = created;
      // Phrase/event payloads survive becoming a special tile.
      next[pos.row][pos.col] = { ...board[pos.row][pos.col], special };
    }
    for (let col = 0; col < cols; col += 1) {
      const survivors: Top30Tile[] = [];
      for (let row = rows - 1; row >= 0; row -= 1) {
        const tile = next[row][col];
        if (tile) survivors.push(tile);
      }
      let write = rows - 1;
      for (const tile of survivors) {
        next[write][col] = tile;
        write -= 1;
      }
      while (write >= 0) {
        // Goal-crop weighting: roughly a third of refills are the target.
        const kind = options.targetKind && kinds.includes(options.targetKind) && rng() < 0.34
          ? options.targetKind
          : kinds[Math.floor(rng() * kinds.length)];
        next[write][col] = { id: nextTileId, kind };
        nextTileId += 1;
        write -= 1;
      }
    }
    board = next as Top30Tile[][];
    steps.push({ cleared, boardAfter: cloneBoard(board), score: stepScore, combo, createdSpecial, createdSpecials });
  }

  return {
    board,
    steps,
    clearedByKind,
    totalCleared,
    score,
    maxCombo: combo,
    nextTileId,
    rngState,
  };
}

export interface Top30SwapOutcome {
  valid: boolean;
  /** Board right after the swap (for slide animation); equals input when invalid after swap-back. */
  swappedBoard: Top30Tile[][];
  resolve: Top30ResolveResult | null;
}

/** Bigger, distinct clears when two special tiles are swapped together. */
function specialComboClears(board: Top30Tile[][], a: Top30Pos, b: Top30Pos): Top30Pos[] {
  const rows = board.length;
  const cols = board[0]?.length ?? 0;
  const tileA = board[a.row][a.col];
  const tileB = board[b.row][b.col];
  const out = new Map<string, Top30Pos>();
  const add = (pos: Top30Pos) => {
    if (pos.row >= 0 && pos.row < rows && pos.col >= 0 && pos.col < cols) {
      out.set(top30PosKey(pos), pos);
    }
  };
  const addRow = (row: number) => { for (let col = 0; col < cols; col += 1) add({ row, col }); };
  const addCol = (col: number) => { for (let row = 0; row < rows; row += 1) add({ row, col }); };
  const addBox = (center: Top30Pos, radius: number) => {
    for (let dr = -radius; dr <= radius; dr += 1) {
      for (let dc = -radius; dc <= radius; dc += 1) add({ row: center.row + dr, col: center.col + dc });
    }
  };
  const kinds = [tileA.special, tileB.special];
  add(a); add(b);
  if (kinds[0] === "rainbow" && kinds[1] === "rainbow") {
    for (let row = 0; row < rows; row += 1) addRow(row);
  } else if (kinds.includes("rainbow")) {
    // Rainbow + anything: every tile of the partner kind, plus a cross.
    const partner = kinds[0] === "rainbow" ? tileB : tileA;
    const rainbowPos = kinds[0] === "rainbow" ? a : b;
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        if (board[row][col].kind === partner.kind) add({ row, col });
      }
    }
    addRow(rainbowPos.row); addCol(rainbowPos.col);
    if (partner.special === "bomb") addBox(partner === tileA ? a : b, 2);
  } else if (kinds[0] === "bomb" && kinds[1] === "bomb") {
    addBox(a, 2); addBox(b, 2);
  } else if (kinds.includes("bomb")) {
    // Bomb + striped: three rows and three columns through the bomb.
    const bombPos = kinds[0] === "bomb" ? a : b;
    for (let d = -1; d <= 1; d += 1) { addRow(bombPos.row + d); addCol(bombPos.col + d); }
  } else {
    // Striped + striped: a cross through both tiles.
    addRow(a.row); addCol(a.col); addRow(b.row); addCol(b.col);
  }
  return [...out.values()];
}

/** Attempt a swap. Invalid swaps report valid=false so the UI animates back. */
export function top30AttemptSwap(
  board: Top30Tile[][],
  a: Top30Pos,
  b: Top30Pos,
  options: { seed: number; kindCount?: number; nextTileId: number; targetKind?: Top30TileKind },
): Top30SwapOutcome {
  if (!top30AreAdjacent(a, b)) return { valid: false, swappedBoard: board, resolve: null };
  const swappedBoard = top30SwapTiles(board, a, b);
  const tileA = swappedBoard[a.row][a.col];
  const tileB = swappedBoard[b.row][b.col];
  const forced: Top30Pos[] = [];
  if (tileA.special && tileB.special) {
    forced.push(...specialComboClears(swappedBoard, a, b));
  } else if (tileA.special === "rainbow") {
    forced.push(a, ...specialClearPositions(swappedBoard, a, "rainbow", tileB.kind));
  } else if (tileA.special) {
    forced.push(...specialClearPositions(swappedBoard, a, tileA.special));
  }
  if (!tileA.special || !tileB.special) {
    if (tileB.special === "rainbow") {
      forced.push(b, ...specialClearPositions(swappedBoard, b, "rainbow", tileA.kind));
    } else if (tileB.special) {
      forced.push(...specialClearPositions(swappedBoard, b, tileB.special));
    }
  }
  const hasMatch = top30FindMatches(swappedBoard).length > 0;
  if (!hasMatch && !forced.length) {
    return { valid: false, swappedBoard, resolve: null };
  }
  const resolve = top30ResolveBoard(swappedBoard, {
    seed: options.seed,
    kindCount: options.kindCount,
    nextTileId: options.nextTileId,
    swapped: [a, b],
    forcedClears: forced.length ? forced : undefined,
    targetKind: options.targetKind,
  });
  return { valid: true, swappedBoard, resolve };
}

/** Shuffle kinds (specials stay) until no matches and a valid move exists. */
export function top30ShuffleBoard(
  board: Top30Tile[][],
  seed: number,
  kindCount = 5,
): { board: Top30Tile[][]; rngState: number } {
  let rngState = seed >>> 0 || 1;
  const rng = () => {
    rngState = (rngState * 1664525 + 1013904223) >>> 0;
    return rngState / 4294967296;
  };
  const flat = board.flat();
  for (let attempt = 0; attempt < 200; attempt += 1) {
    const kinds = shuffled(flat.map((tile) => tile.kind), rng);
    let index = 0;
    const next = board.map((line) => line.map((tile) => ({ ...tile, kind: kinds[index++] })));
    if (!top30FindMatches(next).length && top30FindValidMove(next)) {
      return { board: next, rngState };
    }
  }
  const generated = top30GenerateBoard(rngState, kindCount, board.length, board[0]?.length ?? TOP30_BOARD_COLS,
    Math.max(...flat.map((tile) => tile.id)) + 1);
  return { board: generated.board, rngState: generated.rngState };
}

/* ---------------- level nodes: 30 verbs + 6 bosses ---------------- */

export interface Top30LevelNode {
  id: string;
  nodeIndex: number;
  kind: "verb" | "boss" | "review";
  /** Verb level number 1..30 for verb nodes. */
  levelNumber: number | null;
  verbId: string | null;
  groupIndex: number;
  verbIds: string[];
}

export const TOP30_LEVEL_NODES: Top30LevelNode[] = (() => {
  const nodes: Top30LevelNode[] = [];
  TOP30_GROUPS.forEach((group) => {
    group.verbs.forEach((verb, verbIndex) => {
      nodes.push({
        id: `verb-${group.index * 5 + verbIndex + 1}`,
        nodeIndex: nodes.length,
        kind: "verb",
        levelNumber: group.index * 5 + verbIndex + 1,
        verbId: verb.id,
        groupIndex: group.index,
        verbIds: [verb.id],
      });
    });
    nodes.push({
      id: `boss-${group.index + 1}`,
      nodeIndex: nodes.length,
      kind: "boss",
      levelNumber: null,
      verbId: null,
      groupIndex: group.index,
      verbIds: group.verbs.map((verb) => verb.id),
    });
  });
  return nodes;
})();

export const TOP30_LEVELS_PER_PAGE = 12;

export function top30LevelNode(id: string): Top30LevelNode | null {
  return TOP30_LEVEL_NODES.find((node) => node.id === id) ?? null;
}

export function top30CurrentNodeIndex(state: Top30MethodState): number {
  const firstOpen = TOP30_LEVEL_NODES.findIndex(
    (node) => node.nodeIndex <= state.unlockedNode && !(state.levelStars[node.id] > 0),
  );
  if (firstOpen >= 0) return firstOpen;
  return Math.min(state.unlockedNode, TOP30_LEVEL_NODES.length - 1);
}

export interface Top30Powerups {
  undo: number;
  hint: number;
  shuffle: number;
  blast: number;
}

export type Top30PowerupId = keyof Top30Powerups;

export const TOP30_POWERUP_PRICES: Record<Top30PowerupId, number> = {
  undo: 40, hint: 30, shuffle: 50, blast: 80,
};

/* ---------------- objective phrase drills + missions ---------------- */

export type Top30MissionKind = "meaning" | "form" | "flip" | "error" | "useIt";
export type Top30DrillKind =
  | "formChoice" | "buildPhrase" | "meaningMatch" | "dialogueReply"
  | "pronounFlip" | "tenseTransform" | "errorHunt" | "scenarioReply";

export interface Top30ObjectiveFields {
  drill?: Top30DrillKind;
  phraseId?: string;
  context?: Top30Phrase["context"];
  choices?: string[];
  correctChoice?: string;
  tiles?: string[];
  highlightForm?: string;
  translationDarija?: string;
  translationEnglish?: string;
  explanationDarija?: string;
  explanationEnglish?: string;
  explanationFrancais?: string;
  interlocutorFr?: string;
  sourceFr?: string;
  promptDarija?: string;
  promptEnglish?: string;
  meaningDirection?: "verbToMeaning" | "meaningToVerb";
}

export interface Top30Mission extends Top30ObjectiveFields {
  id: string;
  kind: Top30MissionKind;
  verbId: string;
  pronoun?: Top30PronounId;
  sourcePronoun?: Top30PronounId;
  tense?: Tense;
  meaningDirection?: "verbToMeaning" | "meaningToVerb";
  promptFr: string;
  answerFr: string;
  attempts: number;
}

const OBJECTIVE_EXPLANATIONS: Record<Top30DrillKind, [string, string, string]> = {
  formChoice: ["شوف الضمير والوقت في الجملة، واختار الشكل اللي كيتناسب معاهم.", "Look at the pronoun and time in the sentence, then choose the matching form.", "Regarde le pronom et le temps, puis choisis la forme qui va avec."],
  buildPhrase: ["رتب الكلمات باش تولي الجملة طبيعية في الحياة اليومية.", "Order the words so the sentence sounds natural in daily life.", "Mets les mots dans l'ordre pour faire une phrase naturelle."],
  meaningMatch: ["المعنى خاصو يتناسب مع الجملة كاملة، ماشي غير كلمة وحدة.", "The meaning must match the whole sentence, not just one word.", "Le sens doit correspondre à toute la phrase."],
  dialogueReply: ["الجواب خاصو يجاوب على السؤال ويستعمل الضمير والوقت الصحيحين.", "The reply must answer the question with the right pronoun and time.", "La réponse doit répondre à la question avec le bon pronom et le bon temps."],
  pronounFlip: ["بدل الضمير، ومن بعد بدل شكل الفعل معاه.", "Change the pronoun, then change the verb form with it.", "Change le pronom, puis change la forme du verbe."],
  tenseTransform: ["كلمة الوقت كتقول ليك واش الجملة عادة قديمة، حدث سالى، دابا، ولا غدا.", "The time word tells you if it is a past habit, a finished event, now, or tomorrow.", "Le mot de temps indique une habitude passée, un événement fini, maintenant ou demain."],
  errorHunt: ["قارن شكل الفعل مع الضمير، واختار الجملة الصحيحة.", "Compare the verb form with the pronoun and choose the correct sentence.", "Compare la forme du verbe avec le pronom et choisis la phrase correcte."],
  scenarioReply: ["اختار الجواب اللي كيكمل المحادثة وكيستعمل الفعل بالشكل الصحيح.", "Choose the reply that continues the conversation with the correct verb form.", "Choisis la réponse qui continue la conversation avec la bonne forme."],
};

function specificExplanationFor(
  verb: MasterVerb,
  pronounId: Top30PronounId,
  tense: Tense,
  form: string,
): Pick<Top30ObjectiveFields, "explanationDarija" | "explanationEnglish" | "explanationFrancais"> {
  const phrase = { pronoun: pronounId, tense, form };
  const pronoun = top30Pronoun(phrase.pronoun);
  const forms = conjugate(verb, phrase.tense);
  // Contrast pronoun must have a visibly different spelling, otherwise the
  // "not X" line would contradict the correct form (je parle / tu parles
  // is fine; je parle / il parle is not a contrast).
  let contrastPronoun = TOP30_PRONOUNS[(pronoun.personIndex + 1) % TOP30_PRONOUNS.length];
  for (let offset = 1; offset <= TOP30_PRONOUNS.length; offset += 1) {
    const candidate = TOP30_PRONOUNS[(pronoun.personIndex + offset) % TOP30_PRONOUNS.length];
    if (forms[candidate.personIndex] !== phrase.form) { contrastPronoun = candidate; break; }
  }
  const contrastForm = forms[contrastPronoun.personIndex];
  const tenseFr = phrase.tense === "present" ? "présent"
    : phrase.tense === "passeCompose" ? "passé composé"
    : phrase.tense === "imparfait" ? "imparfait" : "futur simple";
  const auxNote = phrase.tense === "passeCompose"
    ? ` ${verb.auxiliary} + ${verb.participle}.` : "";
  return {
    explanationDarija: contrastForm !== phrase.form
      ? `الضمير هو ${pronoun.label} والوقت هو ${TOP30_TENSE_MARKERS[phrase.tense]}، لذلك الشكل الصحيح هو ${phrase.form}. ماشي ${contrastForm} ديال ${contrastPronoun.label}.${auxNote}`
      : `الضمير هو ${pronoun.label} والوقت هو ${TOP30_TENSE_MARKERS[phrase.tense]}، لذلك الشكل الصحيح هو ${phrase.form}.${auxNote}`,
    explanationEnglish: contrastForm !== phrase.form
      ? `Pronoun ${pronoun.label} + ${tenseFr} (${TOP30_TENSE_MARKERS[phrase.tense]}) gives ${phrase.form}, not ${contrastForm} (${contrastPronoun.label}).${auxNote}`
      : `Pronoun ${pronoun.label} + ${tenseFr} (${TOP30_TENSE_MARKERS[phrase.tense]}) gives ${phrase.form}.${auxNote}`,
    explanationFrancais: contrastForm !== phrase.form
      ? `Avec ${pronoun.label} au ${tenseFr} (${TOP30_TENSE_MARKERS[phrase.tense]}), la forme est ${phrase.form}, pas ${contrastForm} (${contrastPronoun.label}).${auxNote}`
      : `Avec ${pronoun.label} au ${tenseFr} (${TOP30_TENSE_MARKERS[phrase.tense]}), la forme est ${phrase.form}.${auxNote}`,
  };
}

function specificExplanation(
  verb: MasterVerb | undefined,
  phrase: Top30Phrase | undefined,
): Pick<Top30ObjectiveFields, "explanationDarija" | "explanationEnglish" | "explanationFrancais"> | null {
  if (!verb || !phrase) return null;
  return specificExplanationFor(verb, phrase.pronoun, phrase.tense, phrase.form);
}

function objectiveFields(
  drill: Top30DrillKind,
  phrase: Top30Phrase | undefined,
  choices: string[],
  correctChoice: string,
  tiles?: string[],
  extra: Partial<Top30ObjectiveFields> = {},
): Top30ObjectiveFields {
  const explanation = OBJECTIVE_EXPLANATIONS[drill];
  const specific = specificExplanation(phrase ? verbById[phrase.verbId] : undefined, phrase);
  return {
    drill,
    phraseId: phrase?.id,
    context: phrase?.context,
    choices: [...new Set(choices)],
    correctChoice,
    tiles,
    highlightForm: phrase?.form,
    translationDarija: phrase?.darija,
    translationEnglish: phrase?.english,
    explanationDarija: specific?.explanationDarija ?? explanation[0],
    explanationEnglish: specific?.explanationEnglish ?? explanation[1],
    explanationFrancais: specific?.explanationFrancais ?? explanation[2],
    ...extra,
  };
}

export function top30PhraseFor(
  verbId: string,
  pronoun: Top30PronounId,
  tense: Tense = "present",
): Top30Phrase {
  const phrases = top30PhrasesForVerb(verbId);
  return phrases.find((phrase) => phrase.pronoun === pronoun && phrase.tense === tense)
    ?? phrases.find((phrase) => phrase.pronoun === pronoun)
    ?? phrases[0];
}

function blankPhrase(phrase: Top30Phrase): string {
  return phrase.fr.replace(phrase.form, "___");
}

const TIME_MARKER_WORDS = [
  "hier", "demain", "avant", "chaque", "aujourd'hui", "aujourd’hui",
  "maintenant", "ce matin", "ce soir", "toujours", "souvent", "déjà",
  "bientôt", "la semaine", "le matin", "le soir",
];

/**
 * Tense drills must carry an explicit time marker so présent vs imparfait
 * (etc.) is never ambiguous. Prepends the tense marker when the phrase
 * itself has no time word.
 */
function withTenseMarker(promptFr: string, tense: Tense): string {
  const lower = promptFr.toLowerCase();
  if (TIME_MARKER_WORDS.some((word) => lower.includes(word))) return promptFr;
  const marker = TOP30_TENSE_MARKERS[tense];
  const body = promptFr.charAt(0).toLowerCase() + promptFr.slice(1);
  return `${marker}, ${body}`;
}

function blankPhraseWithMarker(phrase: Top30Phrase): string {
  return withTenseMarker(blankPhrase(phrase), phrase.tense);
}

export function top30SeededShuffle<T>(items: T[], seed: number): T[] {
  return shuffled(items, rngFromSeed(Math.floor(Math.abs(seed)) + 1));
}
function rotateChoices(correct: string, distractors: string[], seed: number): string[] {
  const unique = [...new Set([correct, ...distractors])].filter(Boolean).slice(0, 4);
  return top30SeededShuffle(unique, seed * 2654435761 + correct.length);
}
function formChoices(verb: MasterVerb, phrase: Top30Phrase, seed: number): string[] {
  const person = top30Pronoun(phrase.pronoun).personIndex;
  const sameTense = conjugate(verb, phrase.tense);
  const distractors: string[] = [
    sameTense[(person + 1) % 6],
    sameTense[(person + 3) % 6],
  ];
  // Wrong-tense form for the same pronoun.
  for (const tense of TOP30_TENSES) {
    if (tense !== phrase.tense) distractors.push(conjugate(verb, tense)[person]);
  }
  if (phrase.tense === "passeCompose") {
    const otherAux = verb.auxiliary === "être" ? "avoir" : "être";
    distractors.push(`${conjugate(verbById[otherAux === "être" ? "etre" : "avoir"], "present")[person]} ${verb.participle}`);
    distractors.push(`${conjugate(verbById[verb.auxiliary === "être" ? "etre" : "avoir"], "present")[person]} ${verb.baseInfinitive}`);
  }
  // Top up with remaining same-verb forms (other pronouns / tenses) so a
  // drill always has near-miss choices, never unrelated verbs.
  for (const form of sameTense) distractors.push(form);
  for (const tense of TOP30_TENSES) {
    if (tense !== phrase.tense) distractors.push(...conjugate(verb, tense));
  }
  // Never the bare infinitive: it is a throwaway distractor.
  return rotateChoices(phrase.form, distractors.filter((d) => d && d !== verb.infinitive && d !== phrase.form), seed);
}
function phraseChoices(verb: MasterVerb, correct: Top30Phrase, seed: number): string[] {
  const forms = conjugate(verb, correct.tense);
  const person = top30Pronoun(correct.pronoun).personIndex;
  // Wrong-form distractor must visibly differ from the correct form.
  const wrong = forms.find((form, index) => index !== person && form !== correct.form)
    ?? forms[(person + 1) % 6];
  const wrongForm = correct.fr.replace(correct.form, wrong);
  const semantic = top30SeededShuffle(
    top30PhrasesForVerb(verb.id).filter((item) => item.id !== correct.id && item.fr !== correct.fr),
    seed + 7,
  ).map((item) => item.fr);
  return rotateChoices(correct.fr, [wrongForm, ...semantic], seed);
}
/**
 * Meaning-match choices: near meanings from the same verb, preferring the
 * same context / pronoun / tense, never unrelated verbs or topics.
 */
function meaningChoices(phrase: Top30Phrase, seed: number): string[] {
  const pool = top30PhrasesForVerb(phrase.verbId)
    .filter((item) => item.id !== phrase.id && item.darija !== phrase.darija)
    .map((item) => ({
      item,
      score: (item.context === phrase.context ? 4 : 0)
        + (item.pronoun === phrase.pronoun ? 2 : 0)
        + (item.tense === phrase.tense ? 1 : 0),
    }))
    .sort((a, b) => b.score - a.score);
  const near = pool.slice(0, 6).map((entry) => entry.item.darija);
  return rotateChoices(phrase.darija, top30SeededShuffle(near, seed + 5), seed);
}

function buildTiles(phrase: Top30Phrase, seed: number): string[] {
  const words = phrase.fr.split(/\s+/).filter(Boolean);
  const chunks: string[] = [];
  for (let i = 0; i < words.length; i += 2) chunks.push(words.slice(i, i + 2).join(" "));
  const distractorPool = ["demain", "hier", "avec moi", "à la maison", "s'il vous plaît", "maintenant"]
    .filter((chunk) => !phrase.fr.toLowerCase().includes(chunk.replace("'", "’")) && !phrase.fr.toLowerCase().includes(chunk));
  const distractor = distractorPool[Math.abs(seed) % Math.max(1, distractorPool.length)];
  const tiles = distractor ? [...chunks, distractor] : chunks;
  let result = top30SeededShuffle(tiles, seed * 97 + 13);
  if (result.join(" ") === phrase.fr) result = [...result].reverse();
  return result;
}
const DIALOGUE_OPENERS: Record<Top30Phrase["context"], string> = {
  home: "— Tu peux m'aider à la maison ?",
  work: "— Bonjour, je vous écoute pour le travail.",
  transport: "— Pardon, pour le train, s'il vous plaît ?",
  shopping: "— Bonjour, vous cherchez quelque chose ?",
  restaurant: "— Bonjour, vous désirez ?",
  hotel: "— Bonsoir, bienvenue à l'hôtel.",
  delivery: "— Bonjour, c'est pour la livraison.",
  bank: "— Bonjour, je peux vous aider pour votre dossier ?",
  friends: "— Salut ! Alors, raconte-moi.",
  phone: "— Allô, bonjour, je vous écoute.",
};
function dialogueExtra(phrase: Top30Phrase): Partial<Top30ObjectiveFields> {
  return {
    interlocutorFr: DIALOGUE_OPENERS[phrase.context],
    promptDarija: phrase.darija,
    promptEnglish: phrase.english,
  };
}
function pickCorePhrase(verbId: string, seed: number): Top30Phrase {
  const core = top30PhrasesForVerb(verbId).filter(
    (item) => item.kind === "core" && item.pronoun === "je" && item.tense === "present",
  );
  return core.length
    ? top30SeededShuffle(core, seed)[0]
    : pickPhrase(verbId, "je", "present", seed);
}

function pickPhrase(
  verbId: string,
  pronoun: Top30PronounId,
  tense: Tense,
  seed: number,
  excludePhraseIds?: Set<string>,
): Top30Phrase {
  const all = top30PhrasesForVerb(verbId);
  const fresh = excludePhraseIds?.size
    ? all.filter((item) => !excludePhraseIds.has(item.id))
    : all;
  const source = fresh.length ? fresh : all;
  const matches = source.filter((item) => item.pronoun === pronoun && item.tense === tense);
  const pool = matches.length ? matches : source.filter((item) => item.pronoun === pronoun);
  const list = pool.length ? pool : source;
  return top30SeededShuffle(list, seed)[0];
}

/**
 * Four short objective review missions for one verb (board reward loop).
 * Seeded by session/attempt so replay changes phrases and answer positions.
 */
export function top30VerbMissions(
  verb: MasterVerb,
  levelNumber: number,
  seed = levelNumber,
  excludePhraseIds?: Set<string>,
): Top30Mission[] {
  // Missions never repeat a teach-queue phrase (or each other) when the
  // phrase bank has a fresh alternative.
  const used = new Set<string>(excludePhraseIds ?? []);
  const pick = (pronoun: Top30PronounId, tense: Tense, offset: number) => {
    const phrase = pickPhrase(verb.id, pronoun, tense, seed + offset, used);
    used.add(phrase.id);
    return phrase;
  };
  const meaningPhrase = pick("je", "present", 1);
  const formPhrase = pick("tu", "present", 2);
  const buildPhrase = pick("nous", "present", 3);
  const tenseOptions: Tense[] = ["passeCompose", "imparfait", "futurSimple"];
  const tense = tenseOptions[Math.abs(Math.floor(seed)) % 3];
  const tensePool = top30PhrasesForVerb(verb.id)
    .filter((item) => item.tense === tense && !used.has(item.id));
  const tensePhrase = tensePool.length
    ? top30SeededShuffle(tensePool, seed + 4)[0]
    : pick("vous", "futurSimple", 4);
  used.add(tensePhrase.id);
  const missions: Top30Mission[] = [
    {
      id: `mission-meaning-${meaningPhrase.id}-${seed}`, kind: "meaning", verbId: verb.id,
      pronoun: meaningPhrase.pronoun, tense: meaningPhrase.tense,
      meaningDirection: "meaningToVerb",
      promptFr: meaningPhrase.darija, answerFr: meaningPhrase.fr, attempts: 0,
      ...objectiveFields("meaningMatch", meaningPhrase,
        phraseChoices(verb, meaningPhrase, seed + 11), meaningPhrase.fr, undefined,
        { meaningDirection: "meaningToVerb", promptDarija: meaningPhrase.darija, promptEnglish: meaningPhrase.english }),
    },
    {
      id: `mission-form-${formPhrase.id}-${seed}`, kind: "form", verbId: verb.id,
      pronoun: formPhrase.pronoun, tense: formPhrase.tense,
      promptFr: blankPhraseWithMarker(formPhrase), answerFr: formPhrase.fr, attempts: 0,
      ...objectiveFields("formChoice", formPhrase,
        formChoices(verb, formPhrase, seed + 12), formPhrase.form),
    },
    {
      id: `mission-build-${buildPhrase.id}-${seed}`, kind: "useIt", verbId: verb.id,
      pronoun: buildPhrase.pronoun, tense: buildPhrase.tense,
      promptFr: buildPhrase.darija, answerFr: buildPhrase.fr, attempts: 0,
      ...objectiveFields("buildPhrase", buildPhrase, [], buildPhrase.fr,
        buildTiles(buildPhrase, seed + 13),
        { promptDarija: buildPhrase.darija, promptEnglish: buildPhrase.english }),
    },
    {
      id: `mission-tense-${tensePhrase.id}-${seed}`, kind: "form", verbId: verb.id,
      pronoun: tensePhrase.pronoun, tense: tensePhrase.tense,
      promptFr: blankPhraseWithMarker(tensePhrase), answerFr: tensePhrase.fr, attempts: 0,
      ...objectiveFields("tenseTransform", tensePhrase,
        formChoices(verb, tensePhrase, seed + 14), tensePhrase.form),
    },
  ];
  return top30SeededShuffle(missions, seed + 21);
}

/** Three objective review missions for a scenario/review board. */
export function top30BossMissions(
  verbIds: string[],
  seed: number,
  excludePhraseIds?: Set<string>,
): Top30Mission[] {
  const chosen = top30SeededShuffle(verbIds, seed + 31).slice(0, 3);
  const used = new Set<string>(excludePhraseIds ?? []);
  return chosen.map((verbId, index) => {
    const verb = verbById[verbId];
    const all = top30PhrasesForVerb(verbId);
    const fresh = all.filter((item) => !used.has(item.id));
    const phrase = top30SeededShuffle(fresh.length ? fresh : all, seed + index * 17)[0];
    used.add(phrase.id);
    const drill: Top30DrillKind = index === 0 ? "dialogueReply" : index === 1 ? "formChoice" : "meaningMatch";
    return {
      id: `boss-objective-${phrase.id}-${seed}-${index}`,
      kind: index === 0 ? "useIt" : index === 2 ? "meaning" : "form",
      verbId,
      pronoun: phrase.pronoun, tense: phrase.tense,
      meaningDirection: drill === "meaningMatch" ? "meaningToVerb" : undefined,
      promptFr: drill === "formChoice" ? blankPhraseWithMarker(phrase)
        : drill === "meaningMatch" ? phrase.darija
        : DIALOGUE_OPENERS[phrase.context],
      answerFr: phrase.fr, attempts: 0,
      ...objectiveFields(
        drill, phrase,
        drill === "formChoice" ? formChoices(verb, phrase, seed + index) : phraseChoices(verb, phrase, seed + index),
        drill === "formChoice" ? phrase.form : phrase.fr,
        undefined,
        drill === "dialogueReply" ? dialogueExtra(phrase)
          : drill === "meaningMatch"
            ? { meaningDirection: "meaningToVerb" as const, promptDarija: phrase.darija, promptEnglish: phrase.english }
            : {},
      ),
    } satisfies Top30Mission;
  });
}

/* ---------------- learning-first teaching queue ----------------
 * One useful phrase first, a brief pattern, then varied objective drills.
 * No speaking or self-grading: the app checks every tapped/built answer.
 * The match-3 board is only a short reward/review arena afterwards.
 */

export type Top30TeachStage =
  | "anchor" | "pattern" | "build" | "hide" | "flip"
  | "time" | "useIt" | "personal" | "ready" | "boardTeaser";

export interface Top30TeachStep extends Top30ObjectiveFields {
  id: string;
  stage: Top30TeachStage;
  verbId: string;
  pronoun?: Top30PronounId;
  tense?: Tense;
  promptFr: string;
  answerFr: string;
  attempts: number;
}

export interface Top30PatternNote {
  stem: string;
  endings: string[];
  groups: { label: string; forms: string[] }[];
  noteDarija: string;
  noteEnglish: string;
  noteFrancais: string;
}

const IRREGULAR_NOTES: Record<string, [string, string, string]> = {
  etre: ["احفظها كأغنية: suis / es / est، ومن بعد sommes / êtes / sont.", "Learn it as a chant: suis / es / est, then sommes / êtes / sont.", "Apprends-la comme un chant : suis / es / est, puis sommes / êtes / sont."],
  avoir: ["احفظها كأغنية: ai / as / a، ومن بعد avons / avez / ont.", "Learn it as a chant: ai / as / a, then avons / avez / ont.", "Apprends-la comme un chant : ai / as / a, puis avons / avez / ont."],
  aller: ["ثلاثة أشكال: vais / vas / va، ومن بعد allons / allez / vont. المستقبل: ir-.", "Three shapes: vais / vas / va, then allons / allez / vont. Future stem: ir-.", "Trois formes : vais / vas / va, puis allons / allez / vont. Futur : ir-."],
  faire: ["fais / fais / fait بصوت واحد تقريبا، ومن بعد faisons / faites / font.", "fais / fais / fait sound almost the same, then faisons / faites / font.", "fais / fais / fait se ressemblent, puis faisons / faites / font."],
  pouvoir: ["peux / peux / peut، ومن بعد pouvons / pouvez / peuvent. المستقبل: pourr-.", "peux / peux / peut, then pouvons / pouvez / peuvent. Future stem: pourr-.", "peux / peux / peut, puis pouvons / pouvez / peuvent. Futur : pourr-."],
  vouloir: ["veux / veux / veut، ومن بعد voulons / voulez / veulent. المستقبل: voudr-.", "veux / veux / veut, then voulons / voulez / veulent. Future stem: voudr-.", "veux / veux / veut, puis voulons / voulez / veulent. Futur : voudr-."],
  devoir: ["dois / dois / doit، ومن بعد devons / devez / doivent. المستقبل: devr-.", "dois / dois / doit, then devons / devez / doivent. Future stem: devr-.", "dois / dois / doit, puis devons / devez / doivent. Futur : devr-."],
  venir: ["viens / viens / vient، ومن بعد venons / venez / viennent. الماضي مع être.", "viens / viens / vient, then venons / venez / viennent. Past uses être.", "viens / viens / vient, puis venons / venez / viennent. Passé avec être."],
  prendre: ["prends / prends / prend، ومن بعد prenons / prenez / prennent.", "prends / prends / prend, then prenons / prenez / prennent.", "prends / prends / prend, puis prenons / prenez / prennent."],
  mettre: ["mets / mets / met، ومن بعد mettons / mettez / mettent.", "mets / mets / met, then mettons / mettez / mettent.", "mets / mets / met, puis mettons / mettez / mettent."],
  dire: ["dis / dis / dit، ومن بعد disons / dites / disent. انتبه: vous dites ماشي disez.", "dis / dis / dit, then disons / dites / disent. Careful: vous dites, not disez.", "dis / dis / dit, puis disons / dites / disent. Attention : vous dites."],
  voir: ["vois / vois / voit، ومن بعد voyons / voyez / voient. المستقبل: verr-.", "vois / vois / voit, then voyons / voyez / voient. Future stem: verr-.", "vois / vois / voit, puis voyons / voyez / voient. Futur : verr-."],
  savoir: ["sais / sais / sait، ومن بعد savons / savez / savent. المستقبل: saur-.", "sais / sais / sait, then savons / savez / savent. Future stem: saur-.", "sais / sais / sait, puis savons / savez / savent. Futur : saur-."],
  connaitre: ["connais / connais / connaît، ومن بعد connaissons / connaissez / connaissent.", "connais / connais / connaît, then connaissons / connaissez / connaissent.", "connais / connais / connaît, puis connaissons / connaissez / connaissent."],
};

export function top30PatternNote(verb: MasterVerb): Top30PatternNote {
  const forms = conjugate(verb, "present");
  const groups = [
    { label: "je / tu / il-elle-on", forms: [forms[0], forms[1], forms[2]] },
    { label: "nous", forms: [forms[3]] },
    { label: "vous", forms: [forms[4]] },
    { label: "ils / elles", forms: [forms[5]] },
  ];
  const irregular = IRREGULAR_NOTES[verb.id];
  if (irregular) {
    return {
      stem: verb.infinitive, endings: [], groups,
      noteDarija: irregular[0], noteEnglish: irregular[1], noteFrancais: irregular[2],
    };
  }
  if (verb.family === "er") {
    const stem = verb.baseInfinitive.slice(0, -2);
    return {
      stem, endings: ["e", "es", "e", "ons", "ez", "ent"], groups,
      noteDarija: `الجزء الثابت هو ${stem}. je وtu وil كيتنطقو تقريبا بحال بحال، ومن بعد ons / ez / ent.`,
      noteEnglish: `Keep ${stem}. je, tu and il sound almost the same, then ons / ez / ent.`,
      noteFrancais: `Garde ${stem}. je, tu et il se ressemblent, puis ons / ez / ent.`,
    };
  }
  if (verb.family === "er-changements") {
    const stem = commonPrefix(forms) || verb.baseInfinitive.slice(0, -2);
    const note = verb.id === "manger"
      ? ["مع nous كنزيدو e: nous mangeons، باش يبقى صوت g خفيف.", "With nous add e: nous mangeons, to keep the soft g sound.", "Avec nous, ajoute e : nous mangeons, pour garder le son doux."]
      : verb.id === "acheter"
        ? ["الصوت كيتبدل: j'achète / ils achètent، ولكن nous achetons.", "The sound changes: j'achète / ils achètent, but nous achetons.", "Le son change : j'achète / ils achètent, mais nous achetons."]
        : verb.id === "payer"
          ? ["je paie وils paient، ولكن nous payons وvous payez.", "je paie and ils paient, but nous payons and vous payez.", "je paie et ils paient, mais nous payons et vous payez."]
          : ["الجزء الثابت كيبقى، والنهايات هي e / es / e / ons / ez / ent.", "Keep the stem; endings are e / es / e / ons / ez / ent.", "Garde le radical ; les fins sont e / es / e / ons / ez / ent."];
    return {
      stem, endings: ["e", "es", "e", "ons", "ez", "ent"], groups,
      noteDarija: note[0], noteEnglish: note[1], noteFrancais: note[2],
    };
  }
  if (verb.family === "ir-partir" || verb.pattern === "irPartir") {
    const stem = commonPrefix([forms[3], forms[4], forms[5]]) || verb.baseInfinitive.slice(0, -2);
    return {
      stem, endings: ["s", "s", "t", "ons", "ez", "ent"], groups,
      noteDarija: verb.auxiliary === "être" ? "في المفرد الحرف الأخير كيختفي: je pars / tu pars / il part، ومن بعد nous partons. الماضي مع être." : "في المفرد الحرف الأخير كيختفي من الصوت، ومن بعد nous وvous وils.",
      noteEnglish: "In the singular the last letter drops in sound: je pars / tu pars / il part, then nous partons.",
      noteFrancais: "Au singulier, la dernière lettre disparaît : je pars / tu pars / il part, puis nous partons.",
    };
  }
  if (verb.auxiliary === "être") {
    const stem = verb.baseInfinitive.slice(0, -2);
    return {
      stem, endings: ["e", "es", "e", "ons", "ez", "ent"], groups,
      noteDarija: "فعل عادي في الحاضر، ولكن الماضي مع être: je suis arrivé.",
      noteEnglish: "Regular in the present, but the past uses être: je suis arrivé.",
      noteFrancais: "Régulier au présent, mais le passé utilise être : je suis arrivé.",
    };
  }
  const stem = commonPrefix(forms) || verb.baseInfinitive;
  return {
    stem, endings: [], groups,
    noteDarija: "شوف مجموعات الصوت: المفرد بوحدو، ومن بعد nous وvous وils.",
    noteEnglish: "See the sound groups: singular first, then nous, vous and ils.",
    noteFrancais: "Regarde les groupes de son : le singulier, puis nous, vous et ils.",
  };
}

/** Tense chunk taught on the time-journey screens. */
export function top30TenseChunk(verb: MasterVerb, tense: Tense): {
  chunkFr: string; noteDarija: string; noteEnglish: string; noteFrancais: string;
} {
  if (tense === "passeCompose") {
    return {
      chunkFr: `${verb.auxiliary} + ${verb.participle}`,
      noteDarija: `الماضي جوج أجزاء: ${verb.auxiliary} في الحاضر + ${verb.participle}.`,
      noteEnglish: `Past = two parts: ${verb.auxiliary} in the present + ${verb.participle}.`,
      noteFrancais: `Passé = deux parties : ${verb.auxiliary} au présent + ${verb.participle}.`,
    };
  }
  if (tense === "imparfait") {
    const nous = conjugate(verb, "present")[3];
    const stem = verb.id === "etre" ? "ét" : nous.replace(/ons$/, "");
    return {
      chunkFr: `${stem} + ais / ais / ait / ions / iez / aient`,
      noteDarija: `العادة في الماضي: ${stem} + ais / ait / ions / iez / aient.`,
      noteEnglish: `Past habit: ${stem} + ais / ait / ions / iez / aient.`,
      noteFrancais: `Habitude au passé : ${stem} + ais / ait / ions / iez / aient.`,
    };
  }
  if (tense === "futurSimple") {
    const stem = verb.futurStem ?? (verb.id === "aller" ? "ir" : verb.baseInfinitive);
    return {
      chunkFr: `${stem} + ai / as / a / ons / ez / ont`,
      noteDarija: `المستقبل: ${stem} + ai / as / a / ons / ez / ont.`,
      noteEnglish: `Future: ${stem} + ai / as / a / ons / ez / ont.`,
      noteFrancais: `Futur : ${stem} + ai / as / a / ons / ez / ont.`,
    };
  }
  const note = top30PatternNote(verb);
  return {
    chunkFr: note.endings.length ? `${note.stem} + ${note.endings.join(" / ")}` : verb.infinitive,
    noteDarija: note.noteDarija, noteEnglish: note.noteEnglish, noteFrancais: note.noteFrancais,
  };
}


/* Real-life group scenarios: after five verbs, use all five together in one
 * connected scene. Learner chooses/builds Adam's reply and the app checks it.
 * Every verb appears at least twice; later groups interleave earlier verbs. */
export interface Top30ScenarioLine {
  verbId: string;
  pronoun: Top30PronounId;
  tense: Tense;
  promptFr: string;
  answerFr: string;
}

export interface Top30Scenario {
  groupIndex: number;
  titleDarija: string;
  titleEnglish: string;
  titleFrancais: string;
  lines: Top30ScenarioLine[];
}

function scenarioLine(
  verbId: string, pronoun: Top30PronounId, tense: Tense, promptFr: string, answerFr: string,
): Top30ScenarioLine {
  return { verbId, pronoun, tense, promptFr, answerFr };
}

export const TOP30_SCENARIOS: Top30Scenario[] = [
  {
    groupIndex: 0,
    titleDarija: "صباح المقابلة في الوكالة", titleEnglish: "Interview morning at the agency", titleFrancais: "Matin d'entretien à l'agence",
    lines: [
      scenarioLine("etre", "je", "present", "Bonjour, vous êtes Adam ?", "Oui, je suis Adam, je suis prêt pour l'entretien."),
      scenarioLine("avoir", "je", "present", "Vous avez vos documents ?", "Oui, j'ai mon CV et mes documents dans mon sac."),
      scenarioLine("aller", "je", "passeCompose", "Comment êtes-vous venu hier ?", "Hier, je suis allé à l'agence en train."),
      scenarioLine("faire", "je", "present", "Qu'est-ce que vous faites quand c'est difficile ?", "Je fais de mon mieux et je demande de l'aide."),
      scenarioLine("pouvoir", "je", "present", "Vous pouvez commencer demain ?", "Oui, je peux commencer demain matin."),
      scenarioLine("etre", "nous", "present", "Votre équipe est prête ?", "Oui, nous sommes prêts pour le service."),
      scenarioLine("avoir", "nous", "imparfait", "Avant, vous aviez un rendez-vous chaque semaine ?", "Avant, nous avions un rendez-vous chaque lundi."),
      scenarioLine("aller", "ilsElles", "futurSimple", "Demain, ils iront où ?", "Demain, ils iront au travail avec l'équipe."),
      scenarioLine("faire", "ilsElles", "present", "Ils font quoi dans l'entrepôt ?", "Ils font les commandes et ils préparent les cartons."),
      scenarioLine("pouvoir", "tu", "present", "Je porte ce carton tout seul ?", "Non, tu peux le porter avec moi, il n'est pas lourd."),
      scenarioLine("etre", "nous", "futurSimple", "Vous serez là à sept heures ?", "Oui, nous serons là à sept heures, sans retard."),
      scenarioLine("avoir", "ilsElles", "present", "Ils ont le temps de finir ?", "Oui, ils ont encore une heure pour finir."),
    ],
  },
  {
    groupIndex: 1,
    titleDarija: "الوثائق والقطار", titleEnglish: "Documents and the train", titleFrancais: "Les documents et le train",
    lines: [
      scenarioLine("vouloir", "je", "present", "Qu'est-ce que vous voulez comme travail ?", "Je veux un travail stable, près de chez moi."),
      scenarioLine("devoir", "je", "present", "Vous devez partir à quelle heure ?", "Je dois partir à six heures pour prendre le train."),
      scenarioLine("venir", "ilElleOn", "present", "Il vient avec quoi ?", "Il vient avec son CV et ses documents."),
      scenarioLine("prendre", "je", "present", "Vous prenez quel train ?", "Je prends le train de six heures vingt."),
      scenarioLine("mettre", "je", "present", "Où mettez-vous vos documents ?", "Je mets mes documents dans mon sac, toujours au même endroit."),
      scenarioLine("vouloir", "nous", "imparfait", "Avant, vous vouliez travailler le week-end ?", "Avant, nous voulions travailler aussi le week-end."),
      scenarioLine("devoir", "je", "futurSimple", "Demain, vous devrez signer quoi ?", "Demain, je devrai signer le contrat de mission."),
      scenarioLine("venir", "ilsElles", "passeCompose", "Ils sont venus hier ?", "Oui, ils sont venus hier avec leur dossier complet."),
      scenarioLine("prendre", "je", "present", "Tu prends ton badge ?", "Oui, je prends mon badge avant d'entrer."),
      scenarioLine("mettre", "nous", "present", "On met les cartons où ?", "Nous mettons les cartons près de la porte."),
      scenarioLine("etre", "je", "imparfait", "Hier, vous étiez à l'heure ?", "Oui, hier, j'étais à l'heure à l'agence."),
      scenarioLine("aller", "nous", "futurSimple", "Demain, on ira comment ?", "Demain, nous irons en train, comme aujourd'hui."),
    ],
  },
  {
    groupIndex: 2,
    titleDarija: "التعليمات في الخدمة", titleEnglish: "Instructions at work", titleFrancais: "Les consignes au travail",
    lines: [
      scenarioLine("dire", "je", "present", "Qu'est-ce que vous dites au responsable ?", "Je dis bonjour et je demande les consignes."),
      scenarioLine("voir", "je", "present", "Vous voyez les horaires ?", "Oui, je vois les horaires sur le mur."),
      scenarioLine("savoir", "je", "present", "Vous savez préparer les commandes ?", "Oui, je sais préparer les commandes, mais montrez-moi votre machine une fois."),
      scenarioLine("connaitre", "je", "present", "Vous connaissez ce quartier ?", "Oui, je connais ce quartier, j'habite près de la gare."),
      scenarioLine("parler", "ilElleOn", "present", "Il parle français ?", "Il parle lentement, mais il comprend les consignes."),
      scenarioLine("dire", "nous", "passeCompose", "Hier, vous avez dit quoi au chef ?", "Hier, nous avons dit que la machine ne marchait pas."),
      scenarioLine("voir", "je", "futurSimple", "Demain, vous verrez le nouveau planning ?", "Oui, demain, je verrai le nouveau planning à l'entrée."),
      scenarioLine("savoir", "ilsElles", "present", "Ils savent où sont les produits ?", "Oui, ils savent où sont les produits frais."),
      scenarioLine("connaitre", "nous", "present", "Vous connaissez le responsable ?", "Oui, nous connaissons le responsable, il est calme et clair."),
      scenarioLine("parler", "nous", "imparfait", "Avant, vous parliez avec les clients ?", "Avant, nous parlions avec les clients chaque matin."),
      scenarioLine("vouloir", "je", "present", "Vous voulez apprendre quoi ?", "Je veux apprendre les mots du travail, chaque jour."),
      scenarioLine("prendre", "nous", "present", "On prend les produits où ?", "Nous prenons les produits dans la réserve."),
    ],
  },
  {
    groupIndex: 3,
    titleDarija: "خدمة المطعم والدار", titleEnglish: "Restaurant shift and home", titleFrancais: "Service au restaurant et maison",
    lines: [
      scenarioLine("manger", "je", "present", "Vous mangez avant le service ?", "Oui, je mange avant le service, avec l'équipe."),
      scenarioLine("travailler", "je", "present", "Vous travaillez où ?", "Je travaille au restaurant, en plonge et en aide-cuisine."),
      scenarioLine("habiter", "je", "present", "Vous habitez loin ?", "Non, j'habite près de la gare, à vingt minutes."),
      scenarioLine("aimer", "je", "present", "Qu'est-ce que vous aimez dans ce travail ?", "J'aime le contact avec les clients et le travail en équipe."),
      scenarioLine("regarder", "ilElleOn", "present", "Il regarde quoi avant de partir ?", "Il regarde l'heure et il vérifie son sac."),
      scenarioLine("manger", "nous", "passeCompose", "Hier, vous avez mangé où ?", "Hier, nous avons mangé à la cantine, après le service."),
      scenarioLine("travailler", "nous", "futurSimple", "Demain, vous travaillerez le soir ?", "Oui, demain, nous travaillerons le soir jusqu'à vingt-deux heures."),
      scenarioLine("habiter", "ilsElles", "imparfait", "Avant, ils habitaient à Paris ?", "Avant, ils habitaient à Paris, près du restaurant."),
      scenarioLine("aimer", "nous", "present", "Vous aimez le travail de nuit ?", "Oui, nous aimons le calme de la nuit à l'hôtel."),
      scenarioLine("regarder", "nous", "present", "On regarde les réservations ?", "Nous regardons les réservations avant le service du soir."),
      scenarioLine("dire", "je", "present", "Vous dites quoi aux clients ?", "Je dis bonjour et je demande ce qu'ils veulent."),
      scenarioLine("savoir", "nous", "present", "Vous savez fermer la cuisine ?", "Oui, nous savons laisser la cuisine propre."),
    ],
  },
  {
    groupIndex: 4,
    titleDarija: "السوق والبنك والخدمة", titleEnglish: "Market, bank and job search", titleFrancais: "Marché, banque et recherche d'emploi",
    lines: [
      scenarioLine("ecouter", "je", "present", "Vous écoutez les consignes ?", "Oui, j'écoute les consignes du responsable, sans téléphone."),
      scenarioLine("acheter", "je", "present", "Vous achetez quoi pour le train ?", "J'achète un ticket et un café avant de partir."),
      scenarioLine("payer", "ilElleOn", "present", "Il paie comment ?", "Il paie par carte, et il garde le reçu."),
      scenarioLine("chercher", "je", "present", "Vous cherchez quoi ?", "Je cherche un travail à temps partiel, le soir et le week-end."),
      scenarioLine("trouver", "je", "passeCompose", "Hier, vous avez trouvé une offre ?", "Oui, hier, j'ai trouvé une offre près de chez moi."),
      scenarioLine("ecouter", "nous", "imparfait", "Avant, vous écoutiez la radio le matin ?", "Avant, nous écoutions la radio pendant le petit déjeuner."),
      scenarioLine("acheter", "nous", "futurSimple", "Demain, vous achèterez les courses ?", "Oui, demain, nous achèterons les légumes au marché."),
      scenarioLine("payer", "ilsElles", "present", "Ils paient le loyer quand ?", "Ils paient le loyer le premier jour du mois."),
      scenarioLine("chercher", "nous", "present", "Vous cherchez vos badges ?", "Oui, nous cherchons nos badges dans nos sacs."),
      scenarioLine("trouver", "nous", "present", "On trouve la banque où ?", "Nous trouvons la banque à côté de la gare."),
      scenarioLine("travailler", "je", "futurSimple", "Demain, vous travaillerez ?", "Oui, demain, je travaillerai avec une nouvelle équipe."),
      scenarioLine("habiter", "nous", "present", "Vous habitez ensemble ?", "Nous habitons dans le même quartier, chacun son contrat."),
    ],
  },
  {
    groupIndex: 5,
    titleDarija: "نهار التوصيل والمقابلة", titleEnglish: "Delivery and interview day", titleFrancais: "Journée de livraison et d'entretien",
    lines: [
      scenarioLine("demander", "je", "present", "Vous demandez quoi au responsable ?", "Je demande les horaires et le lieu de livraison."),
      scenarioLine("donner", "je", "present", "Vous donnez votre numéro ?", "Oui, je donne mon numéro à l'agence, sans problème."),
      scenarioLine("partir", "ilElleOn", "present", "Il part à quelle heure ?", "Il part de la maison à sept heures."),
      scenarioLine("sortir", "je", "present", "Vous sortez où ?", "Je sors du train à la gare, puis je marche cinq minutes."),
      scenarioLine("arriver", "je", "present", "Vous arrivez à l'heure ?", "Oui, j'arrive au travail en avance, toujours."),
      scenarioLine("demander", "nous", "passeCompose", "Hier, vous avez demandé quoi ?", "Hier, nous avons demandé une pause après les livraisons."),
      scenarioLine("donner", "je", "futurSimple", "Demain, vous donnerez le colis à qui ?", "Demain, je donnerai le colis au client, avec le bon de livraison."),
      scenarioLine("partir", "ilsElles", "imparfait", "Avant, ils partaient tôt ?", "Avant, ils partaient tôt, avant les embouteillages."),
      scenarioLine("sortir", "nous", "present", "Vous sortez par quelle porte ?", "Nous sortons par la porte de service, près des cartons."),
      scenarioLine("arriver", "nous", "futurSimple", "Demain, on arrivera quand ?", "Demain, nous arriverons à huit heures, avec les documents."),
      scenarioLine("chercher", "je", "present", "Vous cherchez encore un travail ?", "Je cherche toujours des heures en plus, le week-end."),
      scenarioLine("payer", "nous", "present", "On paie le transport comment ?", "Nous payons le transport avec le pass Navigo."),
    ],
  },
];

export function top30ScenarioForGroup(groupIndex: number): Top30Scenario {
  return TOP30_SCENARIOS[groupIndex] ?? TOP30_SCENARIOS[0];
}

function teachStep(
  stage: Top30TeachStage, verb: MasterVerb, promptFr: string, answerFr: string,
  extra: Partial<Top30TeachStep> = {},
): Top30TeachStep {
  return {
    id: `${stage}-${verb.id}-${extra.pronoun ?? "x"}-${extra.tense ?? "x"}`,
    stage, verbId: verb.id, promptFr, answerFr, attempts: 0, ...extra,
  };
}


function objectiveTeachStep(
  stage: Top30TeachStage,
  verb: MasterVerb,
  drill: Top30DrillKind,
  phrase: Top30Phrase,
  promptFr: string,
  choices: string[],
  correctChoice: string,
  seed: number,
  tiles?: string[],
): Top30TeachStep {
  return teachStep(stage, verb, promptFr, phrase.fr, {
    pronoun: phrase.pronoun,
    tense: phrase.tense,
    ...objectiveFields(drill, phrase, choices, correctChoice, tiles),
    id: `${stage}-${drill}-${phrase.id}-${seed}`,
  });
}

/**
 * Max 8 screens per verb: anchor chunk (one daily phrase + meaning),
 * present pattern chunk, then five seeded objective drills (nous build,
 * il/elle/on meaning, vous dialogue, ils/elles pronoun flip, one taught
 * tense) with a board teaser after the second drill. No ready screen:
 * the last drill flows straight into the board. Je is the anchor; tu
 * form choice returns in missions, so every pronoun is graded in-level.
 */
export function top30VerbTeachSteps(
  verb: MasterVerb, levelNumber: number, seed = levelNumber * 1009,
): Top30TeachStep[] {
  const je = pickCorePhrase(verb.id, seed + 1);
  const used = new Set<string>([je.id]);
  const pick = (pronoun: Top30PronounId, tense: Tense, offset: number) => {
    const phrase = pickPhrase(verb.id, pronoun, tense, seed + offset, used);
    used.add(phrase.id);
    return phrase;
  };
  const il = pick("ilElleOn", "present", 3);
  const nous = pick("nous", "present", 4);
  const vous = pick("vous", "present", 5);
  const tenseOptions: Tense[] = ["passeCompose", "imparfait", "futurSimple"];
  const tense = tenseOptions[Math.abs(Math.floor(seed / 7)) % 3];
  const tensePool = top30PhrasesForVerb(verb.id)
    .filter((item) => item.tense === tense && !used.has(item.id));
  const tensePhrase = tensePool.length
    ? top30SeededShuffle(tensePool, seed + 6)[0]
    : pick("je", "futurSimple", 6);
  used.add(tensePhrase.id);
  const tenseChunk = top30TenseChunk(verb, tensePhrase.tense);
  const timeStep = objectiveTeachStep(
    "time", verb, "tenseTransform", tensePhrase, blankPhraseWithMarker(tensePhrase),
    formChoices(verb, tensePhrase, seed + 16), tensePhrase.form, seed + 16,
  );
  // The time drill teaches its one tense: chunk in sourceFr, chunk note
  // first in the explanation, then the specific pronoun contrast.
  timeStep.sourceFr = tenseChunk.chunkFr;
  timeStep.explanationDarija = `${tenseChunk.noteDarija} ${timeStep.explanationDarija ?? ""}`.trim();
  timeStep.explanationEnglish = `${tenseChunk.noteEnglish} ${timeStep.explanationEnglish ?? ""}`.trim();
  timeStep.explanationFrancais = `${tenseChunk.noteFrancais} ${timeStep.explanationFrancais ?? ""}`.trim();
  // Pronoun flip je -> ils/elles, same complement, visibly wrong form.
  const flipSource = top30PronounSentence(verb, "je", "present");
  const flipAnswer = top30PronounSentence(verb, "ilsElles", "present");
  const flipForm = conjugate(verb, "present")[top30Pronoun("ilsElles").personIndex];
  const flipWrongSpelling = conjugate(verb, "present")
    .find((form) => form !== flipForm) ?? flipForm;
  const flipWrong = flipAnswer.replace(flipForm, flipWrongSpelling);
  const flipSemanticPhrase = pick("ilsElles", "present", 8);
  const flipSemantic = flipSemanticPhrase.fr;
  const flipStep = teachStep(
    "flip", verb, `${flipSource} → ${top30Pronoun("ilsElles").label} ?`, flipAnswer, {
      pronoun: "ilsElles", tense: "present",
      drill: "pronounFlip",
      // Semantic-choice phrase id: keeps missions from repeating it.
      phraseId: flipSemanticPhrase.id,
      choices: rotateChoices(flipAnswer, [flipWrong, flipSemantic, flipSource], seed + 15),
      correctChoice: flipAnswer,
      highlightForm: flipForm,
      sourceFr: flipSource,
      ...specificExplanationFor(verb, "ilsElles", "present", flipForm),
      id: `flip-${verb.id}-ilsElles-${seed}`,
    },
  );
  const drills: Top30TeachStep[] = [
    flipStep,
    objectiveTeachStep("build", verb, "buildPhrase", nous, nous.darija,
      [], nous.fr, seed + 12, buildTiles(nous, seed + 12)),
    objectiveTeachStep("hide", verb, "meaningMatch", il, il.fr,
      meaningChoices(il, seed + 13), il.darija, seed + 13),
    objectiveTeachStep("useIt", verb, "dialogueReply", vous,
      DIALOGUE_OPENERS[vous.context], phraseChoices(verb, vous, seed + 14), vous.fr, seed + 14),
    timeStep,
  ];
  for (const step of drills) {
    const phrase = top30PhrasesForVerb(verb.id).find((item) => item.id === step.phraseId);
    if (!phrase) continue;
    if (step.drill === "buildPhrase" || step.drill === "meaningMatch") {
      step.promptDarija = phrase.darija;
      step.promptEnglish = phrase.english;
      if (step.drill === "meaningMatch") step.meaningDirection = "verbToMeaning";
    }
    if (step.drill === "dialogueReply") Object.assign(step, dialogueExtra(phrase));
  }
  const ordered = top30SeededShuffle(drills, seed + 23);
  const presentChunk = top30TenseChunk(verb, "present");
  const patternForms = top30PresentLadder(verb).map((row) => row.form).join(" · ");
  return [
    // Anchor chunk only: phrase + meaning, no tense dump.
    teachStep("anchor", verb, je.fr, je.fr, {
      pronoun: je.pronoun, tense: je.tense,
      ...objectiveFields("formChoice", je, [], je.form),
      id: `anchor-${je.id}-${seed}`,
    }),
    // Present pattern chunk only (one tense), non-graded.
    teachStep("pattern", verb, verb.infinitive, patternForms, {
      tense: "present",
      highlightForm: je.form,
      sourceFr: presentChunk.chunkFr,
      explanationDarija: presentChunk.noteDarija,
      explanationEnglish: presentChunk.noteEnglish,
      explanationFrancais: presentChunk.noteFrancais,
      id: `pattern-${verb.id}-${seed}`,
    }),
    ordered[0],
    ordered[1],
    // Board teaser: preview the phrase tile waiting on the board.
    teachStep("boardTeaser", verb, je.fr, je.fr, {
      pronoun: je.pronoun, tense: je.tense,
      highlightForm: je.form,
      translationDarija: je.darija,
      translationEnglish: je.english,
      id: `boardTeaser-${verb.id}-${seed}`,
    }),
    ordered[2],
    ordered[3],
    ordered[4],
  ];
}

/** Boss = 10-line objective scenario. Review = short mixed recall. */
export function top30MixedTeachSteps(verbIds: string[], seed = 42): Top30TeachStep[] {
  const firstIndex = top30Verbs.findIndex((verb) => verb.id === verbIds[0]);
  const groupIndex = firstIndex >= 0 ? Math.floor(firstIndex / 5) : 0;
  const groupVerbIds = TOP30_GROUPS[groupIndex].verbs.map((verb) => verb.id);
  const isFullGroup = verbIds.length >= 5
    && groupVerbIds.every((id) => verbIds.includes(id));
  if (isFullGroup) {
    const scenario = top30ScenarioForGroup(groupIndex);
    // 10 lines, every group verb at least once, seeded selection, story order.
    const indexed = scenario.lines.map((line, index) => ({ line, index }));
    const shuffledLines = top30SeededShuffle(indexed, seed + groupIndex);
    const chosen: typeof indexed = [];
    for (const verbId of groupVerbIds) {
      const hit = shuffledLines.find((item) => item.line.verbId === verbId && !chosen.includes(item));
      if (hit) chosen.push(hit);
    }
    for (const item of shuffledLines) {
      if (chosen.length >= 10) break;
      if (!chosen.includes(item)) chosen.push(item);
    }
    chosen.sort((a, b) => a.index - b.index);
    const steps = chosen.map(({ line, index }) => {
      const verb = verbById[line.verbId];
      const phrase = top30PhrasesForVerb(line.verbId)
        .find((item) => item.pronoun === line.pronoun && item.tense === line.tense);
      const forms = conjugate(verb, line.tense);
      const person = top30Pronoun(line.pronoun).personIndex;
      const correctForm = phrase?.form && line.answerFr.includes(phrase.form)
        ? phrase.form : forms[person];
      const wrongSpelling = forms.find((form, i) => i !== person && form !== correctForm)
        ?? forms[(person + 1) % 6];
      const wrongForm = line.answerFr.replace(correctForm, wrongSpelling);
      const semantic = top30SeededShuffle(
        scenario.lines.filter((item) => item.answerFr !== line.answerFr),
        seed + index,
      ).map((item) => item.answerFr);
      const fields = objectiveFields(
        "scenarioReply", phrase,
        rotateChoices(line.answerFr, [wrongForm, ...semantic], seed + index),
        line.answerFr, undefined, { interlocutorFr: line.promptFr },
      );
      if (!phrase || phrase.fr !== line.answerFr) {
        // Translation must come from the exact phrase shown; a different
        // bank phrase would mistranslate the scenario line.
        fields.translationDarija = undefined;
        fields.translationEnglish = undefined;
        fields.phraseId = undefined;
        Object.assign(fields, specificExplanationFor(verb, line.pronoun, line.tense, correctForm));
        fields.highlightForm = correctForm;
      }
      return teachStep("useIt", verb, line.promptFr, line.answerFr, {
        pronoun: line.pronoun, tense: line.tense,
        ...fields,
        id: `scenario-${groupIndex}-${index}-${line.verbId}-${seed}`,
      });
    });
    return steps;
  }
  const steps: Top30TeachStep[] = [];
  top30SeededShuffle(verbIds.slice(0, 5), seed + 41).forEach((verbId, index) => {
    const verb = verbById[verbId];
    if (!verb) return;
    const phrase = top30SeededShuffle(top30PhrasesForVerb(verbId), seed + index * 13)[0];
    const meaning = objectiveTeachStep(
      "hide", verb, "meaningMatch", phrase, phrase.darija,
      phraseChoices(verb, phrase, seed + index * 13 + 1), phrase.fr, seed + index,
    );
    meaning.promptDarija = phrase.darija;
    meaning.promptEnglish = phrase.english;
    meaning.meaningDirection = "meaningToVerb";
    steps.push(meaning);
    const second = top30SeededShuffle(
      top30PhrasesForVerb(verbId).filter((item) => item.id !== phrase.id),
      seed + index * 19,
    )[0] ?? phrase;
    const dialogue = objectiveTeachStep(
      "useIt", verb, "dialogueReply", second, DIALOGUE_OPENERS[second.context],
      phraseChoices(verb, second, seed + index * 19 + 1), second.fr, seed + index + 50,
    );
    Object.assign(dialogue, dialogueExtra(second));
    steps.push(dialogue);
  });
  return steps;
}

export function top30TeachStepsForSession(
  kind: "verb" | "boss" | "review", verbIds: string[], difficulty: number, seed = difficulty * 1009 + 42,
): Top30TeachStep[] {
  if (kind === "verb" && verbById[verbIds[0]]) {
    return top30VerbTeachSteps(verbById[verbIds[0]], difficulty + 1, seed);
  }
  return top30MixedTeachSteps(verbIds, seed);
}

/* ---------------- match session ---------------- */

export type Top30MatchPhase = "intro" | "board" | "mission" | "won" | "lost";

export interface Top30MatchSnapshot {
  board: Top30Tile[][];
  movesLeft: number;
  score: number;
  collected: Partial<Record<Top30TileKind, number>>;
  combo: number;
  nextTileId: number;
  rngState: number;
  eventKind?: Top30EventKind;
  eventMovesLeft?: number;
  bonusPos?: Top30Pos;
}

export interface Top30MissionFeedback {
  known: boolean;
  coinsEarned: number;
  xpEarned: number;
  bonusMove: boolean;
  returnsLater: boolean;
  selected?: string;
  correctChoice?: string;
}

export interface Top30TeachFeedback {
  known: boolean;
  selected: string;
  correctChoice: string;
  xpEarned: number;
  returnsLater: boolean;
}

export interface Top30MatchSession {
  nodeId: string;
  kind: "verb" | "boss" | "review";
  verbIds: string[];
  phase: Top30MatchPhase;
  board: Top30Tile[][];
  kindCount: number;
  targetKind: Top30TileKind;
  targetCount: number;
  targetScore: number;
  collected: Partial<Record<Top30TileKind, number>>;
  score: number;
  movesLeft: number;
  movesTotal: number;
  movesPlayed: number;
  combo: number;
  bestCombo: number;
  missions: Top30Mission[];
  missionIndex: number;
  missionsDone: number;
  missionWrong: number;
  movesSinceMission: number;
  missionFeedback: Top30MissionFeedback | null;
  teachQueue: Top30TeachStep[];
  teachIndex: number;
  teachFeedback: Top30TeachFeedback | null;
  undoSnapshot: Top30MatchSnapshot | null;
  hintMove: [Top30Pos, Top30Pos] | null;
  /** Surprise gift tile: clear it for coins and a bonus move. */
  bonusPos: Top30Pos;
  starsEarned: number;
  coinsEarned: number;
  xpEarned: number;
  chestClaimed: boolean;
  continuedWithCoins: boolean;
  missionsTarget: number;
  answerCombo: number;
  bestAnswerCombo: number;
  pendingBoardXp: number;
  pendingBoardCoins: number;
  builtTileIndexes: number[];
  selectedPos: Top30Pos | null;
  /** Correct teach/mission answers this session (drives growth stage). */
  growthCorrect: number;
  friendMood: Top30FriendMood;
  /** Special planted by the latest answer-combo milestone, if any. */
  comboCharge: Top30Special | null;
  /** Machine-readable notice, e.g. "combo-3-row" or "festival-rush". */
  comboChargeNotice: string | null;
  /** Correct mission waiting for the player to pick a reward. */
  missionRewardPending: boolean;
  lastPhraseBonus: { form: string; phrase: string; coins: number } | null;
  eventKind: Top30EventKind;
  eventMovesLeft: number;
  /** Boss festival lanterns lit (0..10); wrong dims one, retry relights. */
  festivalLights: number;
  festivalRushDone: boolean;
  replayGoal: {
    id: string;
    labelDarija: string;
    labelEnglish: string;
    labelFrancais: string;
    target: number;
  } | null;
  replayGoalDone: boolean;
  /** Leftover moves converted to bonus cascades on win. */
  bonusCascadeMoves: number;
  chestChoices: { coins: number; powerup: Top30PowerupId | null; label: string }[];
  chestRevealed: number[];
  nextTileId: number;
  rngState: number;
  seed: number;
  startedAt: number;
}

const TARGET_KINDS: Top30TileKind[] = ["tomato", "melon", "eggplant", "pumpkin", "carrot", "corn"];

export function top30BonusPosForSeed(seed: number, salt = 0): Top30Pos {
  const value = Math.abs(Math.floor(seed) + salt * 2654435761);
  return {
    row: value % TOP30_BOARD_ROWS,
    col: Math.floor(value / TOP30_BOARD_ROWS) % TOP30_BOARD_COLS,
  };
}

const TOP30_EVENT_KINDS: Top30EventKind[] = ["gift", "rain", "bee", "mole"];

function eventKindForSeed(seed: number, salt = 0): Top30EventKind {
  return TOP30_EVENT_KINDS[Math.abs(Math.floor(seed) + salt * 7) % TOP30_EVENT_KINDS.length];
}

/** Plant a special on a plain tile (preferring the goal crop), visibly. */
function plantSpecialOnBoard(
  board: Top30Tile[][],
  special: Top30Special,
  seed: number,
  targetKind?: Top30TileKind,
): Top30Tile[][] {
  const flat = board.flatMap((line, row) => line.map((tile, col) => ({ tile, row, col })));
  const plain = flat.filter(({ tile }) => !tile.special && !tile.event && !tile.phraseForm);
  const pool = plain.length ? plain : flat.filter(({ tile }) => !tile.special);
  if (!pool.length) return board;
  const preferred = targetKind ? pool.filter(({ tile }) => tile.kind === targetKind) : [];
  const choices = preferred.length ? preferred : pool;
  const pick = choices[Math.abs(Math.floor(seed)) % choices.length];
  const next = cloneBoard(board);
  next[pick.row][pick.col] = { ...next[pick.row][pick.col], special };
  return next;
}

/** Plant an event on a plain tile; returns board + position, or null. */
function plantEventTile(
  board: Top30Tile[][],
  event: Top30EventKind,
  seed: number,
): { board: Top30Tile[][]; pos: Top30Pos } | null {
  const flat = board.flatMap((line, row) => line.map((tile, col) => ({ tile, row, col })));
  const pool = flat.filter(({ tile }) => !tile.special && !tile.event && !tile.phraseForm);
  if (!pool.length) return null;
  const pick = pool[Math.abs(Math.floor(seed)) % pool.length];
  const next = cloneBoard(board);
  next[pick.row][pick.col] = { ...next[pick.row][pick.col], event };
  return { board: next, pos: { row: pick.row, col: pick.col } };
}

/** Plant a daily-phrase tile on a plain goal-crop tile (kind unchanged). */
function plantPhraseTile(
  board: Top30Tile[][],
  phrase: Top30Phrase,
  targetKind: Top30TileKind,
  seed: number,
): Top30Tile[][] {
  const flat = board.flatMap((line, row) => line.map((tile, col) => ({ tile, row, col })));
  const pool = flat.filter(({ tile }) =>
    tile.kind === targetKind && !tile.special && !tile.event && !tile.phraseForm);
  const fallback = flat.filter(({ tile }) => !tile.special && !tile.event && !tile.phraseForm);
  const choices = pool.length ? pool : fallback;
  if (!choices.length) return board;
  const pick = choices[Math.abs(Math.floor(seed)) % choices.length];
  const next = cloneBoard(board);
  next[pick.row][pick.col] = {
    ...next[pick.row][pick.col],
    phraseForm: phrase.form,
    phraseFr: phrase.fr,
  };
  return next;
}

export interface Top30ChestChoice {
  coins: number;
  powerup: Top30PowerupId | null;
  label: string;
}

function makeChestChoices(seed: number, stars: number): Top30ChestChoice[] {
  const choices: Top30ChestChoice[] = [
    { coins: 30 + stars * 10, powerup: "hint", label: "صندوق التلميح" },
    { coins: 20 + stars * 15, powerup: stars >= 3 ? "blast" : "shuffle", label: "صندوق القوة" },
    { coins: 50 + stars * 20, powerup: null, label: "صندوق الذهب" },
  ];
  return top30SeededShuffle(choices, seed + stars * 101);
}

function makeReplayGoal(
  state: Top30MethodState | undefined,
  nodeId: string,
  targetScore: number,
  seed: number,
): Top30MatchSession["replayGoal"] {
  if (!state || !(state.levelStars[nodeId] > 0)) return null;
  const variants: NonNullable<Top30MatchSession["replayGoal"]>[] = [
    {
      id: "score",
      labelDarija: "اجمع نقاط أكثر من قبل",
      labelEnglish: "Beat your old score",
      labelFrancais: "Bats ton ancien score",
      target: targetScore + 400,
    },
    {
      id: "combo",
      labelDarija: "اعمل سلسلة أجوبة طويلة",
      labelEnglish: "Build a long answer combo",
      labelFrancais: "Fais une longue série de réponses",
      target: 6,
    },
    {
      id: "clean",
      labelDarija: "اسال بلا غلطة في المهام",
      labelEnglish: "Finish with no mission mistakes",
      labelFrancais: "Termine sans faute aux missions",
      target: 0,
    },
  ];
  return variants[Math.abs(Math.floor(seed)) % variants.length];
}

function replayGoalMet(session: Top30MatchSession): boolean {
  const goal = session.replayGoal;
  if (!goal) return false;
  if (goal.id === "score") return session.score >= goal.target;
  if (goal.id === "combo") return session.bestAnswerCombo >= goal.target;
  if (goal.id === "clean") return session.missionWrong <= goal.target
    && top30MissionsMet(session) && top30BoardGoalMet(session);
  return false;
}

function makeMatchSession(
  nodeId: string,
  kind: Top30MatchSession["kind"],
  verbIds: string[],
  difficulty: number,
  seed: number,
  state?: Top30MethodState,
): Top30MatchSession {
  const kindCount = kind === "boss" ? 6 : 5;
  const generated = top30GenerateBoard(seed, kindCount);
  // Goal crop must exist on the board and in refills. With five kinds, corn
  // is not generated, so never ask for corn in those levels.
  const availableKinds = TARGET_KINDS.slice(0, kindCount);
  const targetKind = availableKinds[Math.abs(Math.floor(seed)) % availableKinds.length];
  const boss = kind !== "verb";
  const teachQueue = top30TeachStepsForSession(kind, verbIds, difficulty, seed);
  // Missions exclude every teach phrase so nothing repeats within a level.
  const teachPhraseIds = new Set(
    teachQueue.map((step) => step.phraseId).filter(Boolean) as string[],
  );
  const missions = boss
    ? top30BossMissions(verbIds, seed, teachPhraseIds)
    : top30VerbMissions(verbById[verbIds[0]], difficulty + 1, seed, teachPhraseIds);
  const targetScore = boss ? 400 : 200 + difficulty * 8;
  // Plant one daily-phrase tile and one seeded event tile on the board.
  const phraseVerbId = verbIds[Math.abs(Math.floor(seed / 3)) % verbIds.length];
  const dailyPhrase = pickCorePhrase(phraseVerbId, seed + 77);
  let board = plantPhraseTile(generated.board, dailyPhrase, targetKind, seed + 5);
  const eventKind = eventKindForSeed(seed);
  const plantedEvent = plantEventTile(board, eventKind, seed + 9);
  let bonusPos = top30BonusPosForSeed(seed);
  if (plantedEvent) {
    board = plantedEvent.board;
    bonusPos = plantedEvent.pos;
  }
  return {
    nodeId,
    kind,
    verbIds,
    phase: "intro",
    board,
    kindCount,
    targetKind,
    targetCount: boss ? 8 : 5,
    targetScore,
    collected: {},
    score: 0,
    movesLeft: boss ? 14 : 12,
    movesTotal: boss ? 14 : 12,
    movesPlayed: 0,
    combo: 0,
    bestCombo: 0,
    missions,
    missionIndex: 0,
    missionsDone: 0,
    missionWrong: 0,
    movesSinceMission: 0,
    missionFeedback: null,
    teachQueue,
    teachIndex: 0,
    teachFeedback: null,
    undoSnapshot: null,
    hintMove: null,
    bonusPos,
    starsEarned: 0,
    coinsEarned: 0,
    xpEarned: 0,
    chestClaimed: false,
    continuedWithCoins: false,
    missionsTarget: missions.length,
    answerCombo: 0,
    bestAnswerCombo: 0,
    pendingBoardXp: 0,
    pendingBoardCoins: 0,
    builtTileIndexes: [],
    selectedPos: null,
    growthCorrect: 0,
    friendMood: "idle",
    comboCharge: null,
    comboChargeNotice: null,
    missionRewardPending: false,
    lastPhraseBonus: null,
    eventKind,
    eventMovesLeft: 6,
    festivalLights: 0,
    festivalRushDone: false,
    replayGoal: makeReplayGoal(state, nodeId, targetScore, seed),
    replayGoalDone: false,
    bonusCascadeMoves: 0,
    chestChoices: [],
    chestRevealed: [],
    nextTileId: generated.nextTileId,
    rngState: generated.rngState,
    seed,
    startedAt: seed,
  };
}

export function top30StartLevel(
  state: Top30MethodState,
  nodeId: string,
  seed = Date.now(),
): Top30MethodState {
  const node = top30LevelNode(nodeId);
  if (!node || node.nodeIndex > state.unlockedNode) return state;
  if (state.matchSession?.nodeId === nodeId
    && state.matchSession.phase !== "won" && state.matchSession.phase !== "lost") {
    return state;
  }
  const difficulty = node.kind === "verb" ? (node.levelNumber ?? 1) - 1 : node.groupIndex * 5 + 5;
  return touchStreak({
    ...state,
    matchSession: makeMatchSession(node.id, node.kind, node.verbIds, difficulty, seed, state),
  }, seed);
}

/** Wilting/wrong-verb review board (up to five verbs), outside node progression. */
export function top30StartReviewLevel(
  state: Top30MethodState,
  seed = Date.now(),
): Top30MethodState {
  const ids = [...new Set([...top30DueVerbIds(state, seed), ...top30WiltingVerbIds(state, seed)])]
    .filter((id) => verbById[id])
    .slice(0, 5);
  if (!ids.length) return state;
  return touchStreak({
    ...state,
    matchSession: makeMatchSession("review", "review", ids, 10, seed, state),
  }, seed);
}

export function top30BeginMatch(state: Top30MethodState): Top30MethodState {
  const session = state.matchSession;
  if (!session || session.phase !== "intro") return state;
  if (session.teachIndex < session.teachQueue.length) return state;
  return { ...state, matchSession: { ...session, phase: "board", teachFeedback: null } };
}

export function top30CurrentTeachStep(state: Top30MethodState): Top30TeachStep | null {
  const session = state.matchSession;
  if (!session || session.phase !== "intro") return null;
  return session.teachQueue[session.teachIndex] ?? null;
}

/* ---------------- daily quest, mystery seed, collection ---------------- */

export type Top30DailyQuestKind = "dialogue" | "match4" | "watering";

export interface Top30DailyQuest {
  id: string;
  kind: Top30DailyQuestKind;
  day: string;
  target: number;
  progress: number;
  claimed: boolean;
  labelDarija: string;
  labelEnglish: string;
  labelFrancais: string;
}

const DAILY_QUEST_META: Record<Top30DailyQuestKind, {
  target: number;
  labelDarija: string;
  labelEnglish: string;
  labelFrancais: string;
}> = {
  dialogue: {
    target: 3,
    labelDarija: "جاوب صحيح في 3 حوارات",
    labelEnglish: "Answer 3 dialogues correctly",
    labelFrancais: "Réponds juste à 3 dialogues",
  },
  match4: {
    target: 2,
    labelDarija: "اصنع قطعة خاصة مرتين",
    labelEnglish: "Create a special tile twice",
    labelFrancais: "Crée une tuile spéciale deux fois",
  },
  watering: {
    target: 3,
    labelDarija: "اسق 3 أفعال في المراجعة",
    labelEnglish: "Water 3 verbs in review",
    labelFrancais: "Arrose 3 verbes en révision",
  },
};

/** Deterministic daily quest for the local day containing `now`. */
export function top30DailyQuest(state: Top30MethodState, now = Date.now()): Top30DailyQuest {
  const day = top30LocalDayKey(now);
  const hash = [...day].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const kinds: Top30DailyQuestKind[] = ["dialogue", "match4", "watering"];
  const kind = kinds[hash % kinds.length];
  const meta = DAILY_QUEST_META[kind];
  const progress = state.dailyQuestDay === day
    ? Math.min(meta.target, state.dailyQuestProgress)
    : 0;
  return {
    id: `daily-${day}-${kind}`,
    kind,
    day,
    target: meta.target,
    progress,
    claimed: state.dailyQuestClaimedDay === day,
    labelDarija: meta.labelDarija,
    labelEnglish: meta.labelEnglish,
    labelFrancais: meta.labelFrancais,
  };
}

function applyDailyProgress(
  state: Top30MethodState,
  kind: Top30DailyQuestKind,
  amount: number,
  now: number,
): Top30MethodState {
  if (amount <= 0) return state;
  const quest = top30DailyQuest(state, now);
  if (quest.kind !== kind || quest.claimed) return state;
  const progress = Math.min(quest.target, quest.progress + amount);
  if (state.dailyQuestDay === quest.day && state.dailyQuestProgress === progress) return state;
  return { ...state, dailyQuestDay: quest.day, dailyQuestProgress: progress };
}

/** Claim the daily quest coins once, when its target is reached. */
export function top30ClaimDailyQuest(
  state: Top30MethodState,
  now = Date.now(),
): Top30MethodState {
  const quest = top30DailyQuest(state, now);
  if (quest.claimed || quest.progress < quest.target) return state;
  return touchStreak({
    ...state,
    coins: state.coins + 25,
    dailyQuestDay: quest.day,
    dailyQuestClaimedDay: quest.day,
  }, now);
}

/** Plant today's mystery seed (free, once per day until revealed). */
export function top30PlantMysterySeed(
  state: Top30MethodState,
  now = Date.now(),
): Top30MethodState {
  const day = top30LocalDayKey(now);
  if (state.mysterySeedDay === day && state.mysterySeedRevealedDay !== day) return state;
  if (state.mysterySeedRevealedDay === day) return state;
  return touchStreak({ ...state, mysterySeedDay: day }, now);
}

/**
 * Reveal the mystery seed for coins. Only after some daily-quest progress,
 * a completed quest, or a level win today — never for free.
 */
export function top30RevealMysterySeed(
  state: Top30MethodState,
  now = Date.now(),
): Top30MethodState {
  const day = top30LocalDayKey(now);
  if (!state.mysterySeedDay || state.mysterySeedRevealedDay === day) return state;
  const quest = top30DailyQuest(state, now);
  const wonToday = state.matchSession?.phase === "won"
    && top30LocalDayKey(state.matchSession.startedAt) === day;
  if (quest.progress <= 0 && !wonToday) return state;
  const hash = [...day].reduce((sum, ch) => sum * 31 + ch.charCodeAt(0), 7);
  const coins = 20 + (Math.abs(hash) % 31);
  return touchStreak({
    ...state,
    coins: state.coins + coins,
    mysterySeedRevealedDay: day,
    powerups: quest.progress >= quest.target
      ? { ...state.powerups, hint: state.powerups.hint + 1 }
      : state.powerups,
  }, now);
}

/**
 * Collection quick-check: small coin reward once per day per collected
 * verb, only on a correct answer. Wrong answers pay and record nothing.
 */
export function top30CompleteCollectionQuick(
  state: Top30MethodState,
  verbId: string,
  correct: boolean,
  now = Date.now(),
): Top30MethodState {
  if (!correct || !verbById[verbId]) return state;
  const collected = state.harvestedVerbIds.includes(verbId)
    || TOP30_LEVEL_NODES.some(
      (node) => node.verbId === verbId && (state.levelStars[node.id] ?? 0) > 0,
    );
  if (!collected) return state;
  const day = top30LocalDayKey(now);
  if (state.collectionQuickDay[verbId] === day) return state;
  return touchStreak({
    ...state,
    coins: state.coins + 8,
    collectionQuickDay: { ...state.collectionQuickDay, [verbId]: day },
  }, now);
}

function normalizeObjectiveAnswer(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

export function top30IsObjectiveCorrect(
  item: Top30ObjectiveFields,
  selected: string,
): boolean {
  return Boolean(item.correctChoice)
    && normalizeObjectiveAnswer(selected) === normalizeObjectiveAnswer(item.correctChoice ?? "");
}

function applyObjectiveEvidence(
  previous: Top30VerbEvidence,
  item: Top30ObjectiveFields & {
    pronoun?: Top30PronounId;
    tense?: Tense;
    meaningDirection?: "verbToMeaning" | "meaningToVerb";
  },
  known: boolean,
  now: number,
  delayedReview = false,
): Top30VerbEvidence {
  const day = top30LocalDayKey(now);
  const evidence: Top30VerbEvidence = {
    ...previous,
    pronouns: { ...previous.pronouns },
    tenses: { ...previous.tenses },
    pronounCounts: { ...previous.pronounCounts },
    tenseCounts: { ...previous.tenseCounts },
    sessionDays: previous.sessionDays.includes(day)
      ? previous.sessionDays : [...previous.sessionDays, day].slice(-30),
    confidence: Math.max(0, Math.min(100, previous.confidence + (known ? 8 : -12))),
    correct: previous.correct + (known ? 1 : 0),
    wrong: previous.wrong + (known ? 0 : 1),
    lastAt: now,
  };
  if (known) {
    // Recall stage advances at most once per day: same-session answers do
    // not prove delayed retention.
    const firstToday = !previous.sessionDays.includes(day);
    evidence.recallStage = firstToday ? Math.min(4, previous.recallStage + 1) : previous.recallStage;
    evidence.nextRecallAt = now + [1, 3, 7, 14, 30][evidence.recallStage] * 86400000;
    if (item.drill === "meaningMatch") {
      if (item.meaningDirection === "meaningToVerb") evidence.meaningToVerbCount += 1;
      else evidence.verbToMeaningCount += 1;
    }
    if (item.pronoun) evidence.pronounCounts[item.pronoun] = (evidence.pronounCounts[item.pronoun] ?? 0) + 1;
    if (item.tense) evidence.tenseCounts[item.tense] = (evidence.tenseCounts[item.tense] ?? 0) + 1;
    if (["buildPhrase", "dialogueReply", "pronounFlip", "scenarioReply"].includes(item.drill ?? "")) {
      evidence.productionCount += 1;
      evidence.useItCount += 1;
    }
    if (delayedReview && previous.learnedAt !== null
      && top30LocalDayKey(previous.learnedAt) !== day) {
      evidence.delayedReviewAt = now;
    }
  } else {
    evidence.recallStage = Math.max(0, previous.recallStage - 1);
    evidence.nextRecallAt = now;
  }
  evidence.meaningToVerb = evidence.meaningToVerbCount > 0;
  evidence.verbToMeaning = evidence.verbToMeaningCount > 0;
  evidence.production = evidence.productionCount > 0;
  evidence.useIt = evidence.useItCount > 0;
  for (const pronoun of TOP30_PRONOUNS) {
    if ((evidence.pronounCounts[pronoun.id] ?? 0) > 0) evidence.pronouns[pronoun.id] = true;
  }
  for (const tense of TOP30_TENSES) {
    if ((evidence.tenseCounts[tense] ?? 0) > 0) evidence.tenses[tense] = true;
  }
  if (evidence.learnedAt === null && isTop30VerbLearned(evidence)) evidence.learnedAt = now;
  return evidence;
}

function freshRetryPhrase(
  verbId: string,
  usedPhraseIds: Set<string>,
  attempts: number,
): Top30Phrase | null {
  const phrases = top30PhrasesForVerb(verbId);
  for (let offset = 0; offset < phrases.length; offset += 1) {
    const phrase = phrases[(attempts + offset) % phrases.length];
    if (!usedPhraseIds.has(phrase.id)) return phrase;
  }
  return null;
}


function generatedRetryStep(
  verb: MasterVerb,
  pronoun: Top30PronounId,
  tense: Tense,
  attempts: number,
  usedPrompts: Set<string>,
): Top30TeachStep | null {
  for (let offset = 0; offset < TOP30_PRONOUNS.length; offset += 1) {
    const candidatePronoun = TOP30_PRONOUNS[
      (top30Pronoun(pronoun).personIndex + offset) % TOP30_PRONOUNS.length
    ].id;
    const sentence = top30PronounSentence(
      verb, candidatePronoun, tense, TOP30_TENSE_MARKERS[tense],
    );
    const form = conjugate(verb, tense)[top30Pronoun(candidatePronoun).personIndex];
    const prompt = sentence.replace(form, "___");
    if (usedPrompts.has(prompt) || usedPrompts.has(sentence)) continue;
    return teachStep("flip", verb, prompt, sentence, {
      pronoun: candidatePronoun,
      tense,
      ...objectiveFields(
        "formChoice", undefined,
        rotateChoices(
          form,
          TOP30_TENSES.flatMap((item) => conjugate(verb, item))
            .filter((item) => item !== form && item !== verb.infinitive),
          attempts + 17,
        ),
        form,
      ),
      ...specificExplanationFor(verb, candidatePronoun, tense, form),
      highlightForm: form,
      id: `retry-generated-${verb.id}-${candidatePronoun}-${tense}-${attempts + 1}`,
      attempts: attempts + 1,
    });
  }
  return null;
}

function comboMilestone(combo: number): Top30Special | null {
  if (combo <= 0 || combo % 3 !== 0) return null;
  if (combo >= 9) return "rainbow";
  if (combo >= 6) return "bomb";
  return "row";
}

/**
 * Shared correct/wrong answer effects: combo charge planting at 3/6/9,
 * growth only on correct, mood happy/thirsty. Returns session fields.
 */
function answerEffects(
  session: Top30MatchSession,
  known: boolean,
  answerCombo: number,
): Pick<Top30MatchSession, "board" | "growthCorrect" | "friendMood" | "comboCharge" | "comboChargeNotice"> {
  const milestone = known ? comboMilestone(answerCombo) : null;
  return {
    board: milestone
      ? plantSpecialOnBoard(session.board, milestone, session.seed + answerCombo * 131, session.targetKind)
      : session.board,
    growthCorrect: session.growthCorrect + (known ? 1 : 0),
    friendMood: known ? "happy" : "thirsty",
    comboCharge: milestone ?? session.comboCharge,
    // Notice persists until a wrong answer so the UI can show the plant
    // even when the milestone happened mid-queue.
    comboChargeNotice: milestone
      ? `combo-${answerCombo}-${milestone}`
      : known ? session.comboChargeNotice : null,
  };
}

/** Check a tapped/built teaching answer immediately. */
export function top30AnswerTeach(
  state: Top30MethodState,
  selected: string,
  now = Date.now(),
): Top30MethodState {
  const session = state.matchSession;
  const step = top30CurrentTeachStep(state);
  if (!session || !step || session.teachFeedback || !step.correctChoice) return state;
  if (!step.choices?.length && !step.tiles?.length) return state;
  const known = top30IsObjectiveCorrect(step, selected);
  const xpEarned = known ? 5 : 0;
  let teachQueue = session.teachQueue;
  let returnsLater = false;
  if (!known) {
    const used = new Set([
      ...teachQueue.map((item) => item.phraseId),
      ...session.missions.map((item) => item.phraseId),
    ].filter(Boolean) as string[]);
    const phrase = freshRetryPhrase(step.verbId, used, step.attempts + 3);
    const verb = verbById[step.verbId];
    if (verb) {
      let retry: Top30TeachStep | null = null;
      if (phrase) {
        retry = objectiveTeachStep(
          "flip", verb, "formChoice", phrase, blankPhraseWithMarker(phrase),
          formChoices(verb, phrase, session.seed + step.attempts * 131 + 11), phrase.form, session.seed + step.attempts,
        );
        retry.attempts = step.attempts + 1;
      } else {
        retry = generatedRetryStep(
          verb, step.pronoun ?? "nous", step.tense ?? "present", step.attempts,
          new Set(teachQueue.flatMap((item) => [item.promptFr, item.answerFr])),
        );
      }
      if (retry) {
        const insertAt = Math.min(
          teachQueue.length,
          Math.max(session.teachIndex + 1, session.teachIndex + 3),
        );
        teachQueue = [...teachQueue.slice(0, insertAt), retry, ...teachQueue.slice(insertAt)];
        returnsLater = true;
      }
    }
  }
  const evidence = applyObjectiveEvidence(
    evidenceFor(state, step.verbId), step, known, now, session.kind === "review",
  );
  const answerCombo = known ? session.answerCombo + 1 : 0;
  const effects = answerEffects(session, known, answerCombo);
  // Boss festival: correct scenario replies light lanterns (max 10), a
  // wrong reply dims one and the retry relights it. Halfway, a festival
  // rush plants two specials and a gift on the board, once.
  let board = effects.board;
  let festivalLights = session.festivalLights;
  let festivalRushDone = session.festivalRushDone;
  let eventKind = session.eventKind;
  let eventMovesLeft = session.eventMovesLeft;
  let bonusPos = session.bonusPos;
  let comboChargeNotice = effects.comboChargeNotice;
  if (session.kind === "boss") {
    festivalLights = known
      ? Math.min(10, festivalLights + 1)
      : Math.max(0, festivalLights - 1);
    if (known && festivalLights >= 5 && !festivalRushDone) {
      festivalRushDone = true;
      board = plantSpecialOnBoard(board, "row", session.seed + 501, session.targetKind);
      board = plantSpecialOnBoard(board, "bomb", session.seed + 502, session.targetKind);
      const gift = plantEventTile(board, "gift", session.seed + 503);
      if (gift) {
        board = gift.board;
        bonusPos = gift.pos;
        eventKind = "gift";
        eventMovesLeft = 6;
      }
      comboChargeNotice = comboChargeNotice ?? "festival-rush";
    }
  }
  let nextState: Top30MethodState = touchStreak({
    ...state,
    evidence: { ...state.evidence, [step.verbId]: evidence },
    totalXp: state.totalXp + xpEarned,
    reviewVerbIds: known
      ? state.reviewVerbIds
      : [...new Set([...state.reviewVerbIds, step.verbId])],
    matchSession: {
      ...session,
      ...effects,
      board,
      comboChargeNotice,
      festivalLights,
      festivalRushDone,
      eventKind,
      eventMovesLeft,
      bonusPos,
      teachQueue,
      builtTileIndexes: [],
      answerCombo,
      bestAnswerCombo: Math.max(session.bestAnswerCombo, answerCombo),
      xpEarned: session.xpEarned + xpEarned,
      teachFeedback: {
        known,
        selected,
        correctChoice: step.correctChoice,
        xpEarned,
        returnsLater,
      },
    },
  }, now);
  if (known && (step.drill === "dialogueReply" || step.drill === "scenarioReply")) {
    nextState = applyDailyProgress(nextState, "dialogue", 1, now);
  }
  if (known && session.kind === "review") {
    nextState = applyDailyProgress(nextState, "watering", 1, now);
  }
  return nextState;
}

/** Advance after feedback, or directly from anchor/pattern/boardTeaser screens. */
export function top30AdvanceTeach(
  state: Top30MethodState,
  now = Date.now(),
): Top30MethodState {
  const session = state.matchSession;
  const step = top30CurrentTeachStep(state);
  if (!session || !step) return state;
  const needsAnswer = Boolean(step.choices?.length || step.tiles?.length);
  if (needsAnswer && !session.teachFeedback) return state;
  const teachIndex = session.teachIndex + 1;
  const finished = teachIndex >= session.teachQueue.length;
  return touchStreak({
    ...state,
    matchSession: {
      ...session,
      teachIndex,
      builtTileIndexes: [],
      teachFeedback: null,
      phase: finished ? "board" : "intro",
    },
  }, now);
}

export function top30RestartMatch(state: Top30MethodState, seed = Date.now()): Top30MethodState {
  const session = state.matchSession;
  if (!session) return state;
  const node = top30LevelNode(session.nodeId);
  const difficulty = session.kind === "verb"
    ? (node?.levelNumber ?? 1) - 1
    : session.kind === "boss" ? (node?.groupIndex ?? 0) * 5 + 5 : 10;
  return {
    ...state,
    matchSession: makeMatchSession(session.nodeId, session.kind, session.verbIds, difficulty, seed, state),
  };
}

export function top30ExitMatch(state: Top30MethodState): Top30MethodState {
  if (!state.matchSession) return state;
  return { ...state, matchSession: null };
}
export function top30SetBuiltTiles(state: Top30MethodState, indexes: number[]): Top30MethodState {
  const session = state.matchSession;
  if (!session) return state;
  const clean = [...new Set(indexes.filter((i) => Number.isInteger(i) && i >= 0 && i < 16))];
  return { ...state, matchSession: { ...session, builtTileIndexes: clean } };
}
export function top30SetSelectedPos(state: Top30MethodState, pos: Top30Pos | null): Top30MethodState {
  const session = state.matchSession;
  if (!session) return state;
  const clean = pos && pos.row >= 0 && pos.row < TOP30_BOARD_ROWS && pos.col >= 0 && pos.col < TOP30_BOARD_COLS
    ? { row: Math.floor(pos.row), col: Math.floor(pos.col) } : null;
  return { ...state, matchSession: { ...session, selectedPos: clean } };
}

export function top30CollectedTarget(session: Top30MatchSession): number {
  return session.collected[session.targetKind] ?? 0;
}

export function top30BoardGoalMet(session: Top30MatchSession): boolean {
  return top30CollectedTarget(session) >= session.targetCount && session.score >= session.targetScore;
}

export function top30MissionsMet(session: Top30MatchSession): boolean {
  return session.missionsDone >= session.missionsTarget;
}

export interface Top30StarThresholds {
  one: number;
  two: number;
  three: number;
}

/** Score thresholds for 1/2/3 stars, scaled to the level's move budget. */
export function top30StarThresholds(session: Top30MatchSession): Top30StarThresholds {
  return {
    one: session.targetScore,
    two: session.targetScore + session.movesTotal * 45,
    three: session.targetScore + session.movesTotal * 85,
  };
}

/** Near-win: one goal left, or within a couple of moves of finishing. */
export function top30NearWin(session: Top30MatchSession): boolean {
  if (session.phase !== "board" && session.phase !== "mission") return false;
  const goalsLeft = (top30CollectedTarget(session) >= session.targetCount ? 0 : 1)
    + (session.score >= session.targetScore ? 0 : 1)
    + (top30MissionsMet(session) ? 0 : 1);
  return goalsLeft === 1 && session.movesLeft <= 4;
}

function starsForMatch(session: Top30MatchSession): number {
  const thresholds = top30StarThresholds(session);
  let points = 0;
  if (session.score >= thresholds.three) points += 2;
  else if (session.score >= thresholds.two) points += 1;
  if (session.missionWrong === 0) points += 1;
  else if (session.missionWrong <= 2) points += 0.5;
  if (session.movesLeft >= 6) points += 1;
  else if (session.movesLeft >= 2) points += 0.5;
  if (points >= 3) return 3;
  if (points >= 1.5) return 2;
  return 1;
}

function settleMatchPhase(state: Top30MethodState, session: Top30MatchSession): Top30MethodState {
  if (session.phase === "won" || session.phase === "lost" || session.phase === "intro") {
    return { ...state, matchSession: session };
  }
  if (top30BoardGoalMet(session) && top30MissionsMet(session)) {
    // Win ends immediately; leftover moves become bonus cascades paying
    // bonus score and coins.
    const bonusCascadeMoves = Math.max(0, session.movesLeft);
    const bonusScore = bonusCascadeMoves * 25;
    const bonusCoins = bonusCascadeMoves * 2;
    const replayDone = session.replayGoalDone || replayGoalMet(session);
    const replayCoins = replayDone && session.replayGoal ? 20 : 0;
    const wonSession: Top30MatchSession = {
      ...session,
      score: session.score + bonusScore,
      bonusCascadeMoves,
      replayGoalDone: replayDone,
      friendMood: "win",
      missionRewardPending: false,
    };
    const stars = starsForMatch(wonSession);
    const node = top30LevelNode(session.nodeId);
    const levelStars = node
      ? { ...state.levelStars, [node.id]: Math.max(stars, state.levelStars[node.id] ?? 0) }
      : state.levelStars;
    const unlockedNode = node
      ? Math.max(state.unlockedNode, Math.min(TOP30_LEVEL_NODES.length - 1, node.nodeIndex + 1))
      : state.unlockedNode;
    const completedGroups = node?.kind === "boss"
      ? [...new Set([...state.completedGroups, node.groupIndex])].sort((a, b) => a - b)
      : state.completedGroups;
    // Collection card = completed level (retroactive too), not mastery.
    const harvestedVerbIds = [...new Set([...state.harvestedVerbIds, ...session.verbIds])];
    // Wrong answers never clear review: a session with misses keeps its
    // verbs due for a later-day mixed review.
    const reviewVerbIds = session.missionWrong > 0
      ? [...new Set([...state.reviewVerbIds, ...session.verbIds])]
      : state.reviewVerbIds.filter((id) => !session.verbIds.includes(id));
    return {
      ...state,
      coins: state.coins + session.pendingBoardCoins + bonusCoins + replayCoins,
      totalXp: state.totalXp + session.pendingBoardXp,
      levelStars,
      unlockedNode,
      completedGroups,
      harvestedVerbIds,
      reviewVerbIds,
      matchSession: {
        ...wonSession, phase: "won", starsEarned: stars, hintMove: null,
        chestChoices: session.chestChoices.length
          ? session.chestChoices
          : makeChestChoices(session.seed, stars),
        chestRevealed: session.chestRevealed,
        coinsEarned: session.coinsEarned + session.pendingBoardCoins + bonusCoins + replayCoins,
        xpEarned: session.xpEarned + session.pendingBoardXp,
        pendingBoardCoins: 0, pendingBoardXp: 0,
      },
    };
  }
  if (session.movesLeft <= 0 && session.phase === "board") {
    return { ...state, matchSession: { ...session, phase: "lost", hintMove: null } };
  }
  return { ...state, matchSession: session };
}


interface BoardResolveApplied {
  session: Top30MatchSession;
  bonusEarned: boolean;
  reviewVerbIds: string[];
  createdSpecialCount: number;
}

/**
 * Apply a board resolve to a session: collected/score, phrase-tile and
 * event-tile effects, replanting, mole expiry, goal-weighted refills are
 * already inside the resolve. Caller sets base movesLeft first.
 */
function applyBoardResolve(
  state: Top30MethodState,
  session: Top30MatchSession,
  resolve: Top30ResolveResult,
  options: { moveSpent: boolean; scoreCoins: boolean },
): BoardResolveApplied {
  const collected = { ...session.collected };
  for (const [kind, count] of Object.entries(resolve.clearedByKind)) {
    const tileKind = kind as Top30TileKind;
    collected[tileKind] = (collected[tileKind] ?? 0) + (count ?? 0);
  }
  const cleared = resolve.steps.flatMap((step) => step.cleared);
  const phraseCleared = cleared.filter((item) => item.phraseForm && item.phraseFr);
  const eventsCleared = cleared.filter((item) => item.event);
  let coins = options.scoreCoins
    ? Math.floor(resolve.score / 100) + (resolve.maxCombo >= 3 ? 5 : 0)
    : 0;
  let bonusEarned = false;
  let movesLeft = session.movesLeft;
  let reviewVerbIds = state.reviewVerbIds;
  let lastPhraseBonus = session.lastPhraseBonus;
  let friendMood = session.friendMood;
  if (phraseCleared.length) {
    const phraseCoins = phraseCleared.length * 12;
    coins += phraseCoins;
    const last = phraseCleared[phraseCleared.length - 1];
    lastPhraseBonus = {
      form: last.phraseForm as string,
      phrase: last.phraseFr as string,
      coins: phraseCoins,
    };
    friendMood = "happy";
  }
  for (const item of eventsCleared) {
    if (item.event === "gift") {
      coins += 15;
      movesLeft += 1;
      bonusEarned = true;
    } else if (item.event === "bee") {
      coins += 10;
    } else if (item.event === "mole") {
      coins += 20;
    } else if (item.event === "rain") {
      // Rain waters one review verb away.
      if (reviewVerbIds.length) reviewVerbIds = reviewVerbIds.slice(1);
      friendMood = "happy";
    }
  }
  let board = resolve.board;
  let rngState = resolve.rngState;
  if (!top30FindValidMove(board)) {
    const shuffledBoard = top30ShuffleBoard(board, rngState + 31, session.kindCount);
    board = shuffledBoard.board;
    rngState = shuffledBoard.rngState;
  }
  // Replant a phrase tile so the daily phrase keeps returning.
  if (phraseCleared.length) {
    const verbId = session.verbIds[session.movesPlayed % session.verbIds.length];
    const pronouns: Top30PronounId[] = ["je", "tu", "nous", "vous", "ilsElles", "ilElleOn"];
    const phrase = pickPhrase(
      verbId,
      pronouns[session.movesPlayed % pronouns.length],
      "present",
      session.seed + session.movesPlayed * 37,
    );
    board = plantPhraseTile(board, phrase, session.targetKind, session.seed + session.movesPlayed * 41);
  }
  let eventKind = session.eventKind;
  let eventMovesLeft = session.eventMovesLeft;
  let bonusPos = session.bonusPos;
  let comboChargeNotice = session.comboChargeNotice;
  const findEventPos = (): Top30Pos | null => {
    for (let row = 0; row < board.length; row += 1) {
      for (let col = 0; col < board[row].length; col += 1) {
        if (board[row][col].event) return { row, col };
      }
    }
    return null;
  };
  const plantNextEvent = (salt: number) => {
    const nextKind = eventKindForSeed(session.seed, session.movesPlayed + salt);
    const planted = plantEventTile(board, nextKind, session.seed + session.movesPlayed * 53 + salt);
    if (planted) {
      board = planted.board;
      bonusPos = planted.pos;
      eventKind = nextKind;
      eventMovesLeft = 6;
    }
  };
  if (eventsCleared.length && !findEventPos()) {
    plantNextEvent(1);
  } else if (options.moveSpent) {
    eventMovesLeft -= 1;
    if (eventMovesLeft <= 0) {
      if (eventKind === "mole") {
        // The mole escapes and steals a move.
        movesLeft = Math.max(0, movesLeft - 1);
        comboChargeNotice = "mole-stole-move";
        friendMood = "worried";
      }
      // Remove the expired event tile payload, then plant the next event.
      board = board.map((line) => line.map((tile) => {
        if (!tile.event) return tile;
        const rest = { ...tile };
        delete rest.event;
        return rest;
      }));
      plantNextEvent(2);
    }
  }
  const eventPos = findEventPos();
  if (eventPos) bonusPos = eventPos;
  const nextSession: Top30MatchSession = {
    ...session,
    board,
    collected,
    score: session.score + resolve.score + phraseCleared.length * 50,
    movesLeft,
    combo: resolve.maxCombo,
    bestCombo: Math.max(session.bestCombo, resolve.maxCombo),
    bonusPos,
    eventKind,
    eventMovesLeft,
    lastPhraseBonus,
    friendMood,
    comboChargeNotice,
    pendingBoardCoins: session.pendingBoardCoins + coins,
    pendingBoardXp: session.pendingBoardXp
      + (options.scoreCoins ? Math.floor(resolve.score / 50) : 0),
    nextTileId: resolve.nextTileId,
    rngState,
    hintMove: null,
  };
  nextSession.replayGoalDone = session.replayGoalDone || replayGoalMet(nextSession);
  return {
    session: nextSession,
    bonusEarned,
    reviewVerbIds,
    createdSpecialCount: resolve.steps.reduce(
      (sum, step) => sum + step.createdSpecials.length, 0,
    ),
  };
}

export interface Top30MoveOutcome {
  state: Top30MethodState;
  valid: boolean;
  swappedBoard: Top30Tile[][] | null;
  steps: Top30CascadeStep[];
  missionTriggered: boolean;
  shuffledForNoMoves: boolean;
  bonusEarned: boolean;
}

/** Play one swap. The returned steps drive the pop/cascade animation. */
export function top30PlaySwap(
  state: Top30MethodState,
  a: Top30Pos,
  b: Top30Pos,
  now = Date.now(),
): Top30MoveOutcome {
  const session = state.matchSession;
  const idle: Top30MoveOutcome = {
    state, valid: false, swappedBoard: null, steps: [],
    missionTriggered: false, shuffledForNoMoves: false, bonusEarned: false,
  };
  if (!session || session.phase !== "board" || session.movesLeft <= 0) return idle;
  const outcome = top30AttemptSwap(session.board, a, b, {
    seed: session.rngState + session.movesPlayed * 7919,
    kindCount: session.kindCount,
    nextTileId: session.nextTileId,
    targetKind: session.targetKind,
  });
  if (!outcome.valid || !outcome.resolve) {
    return { ...idle, swappedBoard: outcome.swappedBoard };
  }
  const resolve = outcome.resolve;
  const shuffledForNoMoves = !top30FindValidMove(resolve.board);
  const applied = applyBoardResolve(
    state,
    { ...session, movesLeft: session.movesLeft - 1, movesPlayed: session.movesPlayed + 1 },
    resolve,
    { moveSpent: true, scoreCoins: true },
  );
  const movesSinceMission = session.movesSinceMission + 1;
  const missionTriggered = !top30MissionsMet(applied.session) && movesSinceMission >= 2
    && !(top30BoardGoalMet(applied.session) && top30MissionsMet(applied.session));
  const nextSession: Top30MatchSession = {
    ...applied.session,
    movesSinceMission: missionTriggered ? 0 : movesSinceMission,
    phase: missionTriggered ? "mission" : "board",
    missionFeedback: null,
    undoSnapshot: {
      board: session.board,
      movesLeft: session.movesLeft,
      score: session.score,
      collected: session.collected,
      combo: session.combo,
      nextTileId: session.nextTileId,
      rngState: session.rngState,
      eventKind: session.eventKind,
      eventMovesLeft: session.eventMovesLeft,
      bonusPos: session.bonusPos,
    },
  };
  let nextState = settleMatchPhase(touchStreak({
    ...state,
    reviewVerbIds: applied.reviewVerbIds,
    bestSunnyStreak: Math.max(state.bestSunnyStreak, resolve.maxCombo),
  }, now), nextSession);
  if (applied.createdSpecialCount > 0) {
    nextState = applyDailyProgress(nextState, "match4", applied.createdSpecialCount, now);
  }
  const settled = nextState.matchSession;
  return {
    state: nextState,
    valid: true,
    swappedBoard: outcome.swappedBoard,
    steps: resolve.steps,
    missionTriggered: missionTriggered && settled?.phase === "mission",
    shuffledForNoMoves,
    bonusEarned: applied.bonusEarned,
  };
}

export function top30CurrentMission(state: Top30MethodState): Top30Mission | null {
  const session = state.matchSession;
  if (!session || session.phase !== "mission") return null;
  return session.missions[session.missionIndex] ?? null;
}

/** Check a tapped/built board mission immediately. */
export function top30AnswerMission(
  state: Top30MethodState,
  selected: string,
  now = Date.now(),
): Top30MethodState {
  const session = state.matchSession;
  const mission = top30CurrentMission(state);
  if (!session || !mission || session.missionFeedback || !mission.correctChoice) return state;
  const known = top30IsObjectiveCorrect(mission, selected);
  const coinsEarned = known ? 6 : 0;
  const xpEarned = known ? 15 : 0;
  let missions = session.missions;
  let returnsLater = false;
  if (!known) {
    const used = new Set([
      ...missions.map((item) => item.phraseId),
      ...session.teachQueue.map((item) => item.phraseId),
    ].filter(Boolean) as string[]);
    const phrase = freshRetryPhrase(mission.verbId, used, mission.attempts + 4);
    const verb = verbById[mission.verbId];
    if (!phrase && verb) {
      const generated = generatedRetryStep(
        verb, mission.pronoun ?? "nous", mission.tense ?? "present", mission.attempts,
        new Set(missions.flatMap((item) => [item.promptFr, item.answerFr])),
      );
      if (generated) {
        const retry: Top30Mission = {
          id: `mission-${generated.id}`,
          kind: "form",
          verbId: mission.verbId,
          pronoun: generated.pronoun,
          tense: generated.tense,
          promptFr: generated.promptFr,
          answerFr: generated.answerFr,
          attempts: generated.attempts,
          drill: generated.drill,
          choices: generated.choices,
          correctChoice: generated.correctChoice,
          explanationDarija: generated.explanationDarija,
          explanationEnglish: generated.explanationEnglish,
          explanationFrancais: generated.explanationFrancais,
        };
        const insertAt = session.missionIndex + 1;
        missions = [...missions.slice(0, insertAt), retry, ...missions.slice(insertAt)];
        returnsLater = true;
      }
    } else if (phrase && verb) {
      const retry: Top30Mission = {
        id: `mission-retry-${phrase.id}-${mission.attempts + 1}`,
        kind: "form",
        verbId: mission.verbId,
        pronoun: phrase.pronoun,
        tense: phrase.tense,
        promptFr: blankPhraseWithMarker(phrase),
        answerFr: phrase.fr,
        attempts: mission.attempts + 1,
        ...objectiveFields(
          "formChoice", phrase,
          formChoices(verb, phrase, session.seed + mission.attempts * 131 + 13), phrase.form,
        ),
      };
      const insertAt = session.missionIndex + 1;
      missions = [...missions.slice(0, insertAt), retry, ...missions.slice(insertAt)];
      returnsLater = true;
    }
  }
  const evidence = applyObjectiveEvidence(
    evidenceFor(state, mission.verbId), mission, known, now, session.kind === "review",
  );
  const answerCombo = known ? session.answerCombo + 1 : 0;
  const effects = answerEffects(session, known, answerCombo);
  let nextState: Top30MethodState = touchStreak({
    ...state,
    evidence: { ...state.evidence, [mission.verbId]: evidence },
    reviewVerbIds: known
      ? state.reviewVerbIds
      : [...new Set([...state.reviewVerbIds, mission.verbId])],
    coins: state.coins + coinsEarned,
    totalXp: state.totalXp + xpEarned,
    matchSession: {
      ...session,
      ...effects,
      missions,
      builtTileIndexes: [],
      answerCombo,
      bestAnswerCombo: Math.max(session.bestAnswerCombo, answerCombo),
      missionsDone: session.missionsDone + (known ? 1 : 0),
      missionWrong: session.missionWrong + (known ? 0 : 1),
      // Correct missions wait for a reward choice; no auto-return.
      missionRewardPending: known,
      coinsEarned: session.coinsEarned + coinsEarned,
      xpEarned: session.xpEarned + xpEarned,
      missionFeedback: {
        known,
        coinsEarned,
        xpEarned,
        bonusMove: false,
        returnsLater,
        selected,
        correctChoice: mission.correctChoice,
      },
    },
  }, now);
  if (known && (mission.drill === "dialogueReply" || mission.drill === "scenarioReply")) {
    nextState = applyDailyProgress(nextState, "dialogue", 1, now);
  }
  if (known && session.kind === "review") {
    nextState = applyDailyProgress(nextState, "watering", 1, now);
  }
  return nextState;
}

export type Top30MissionReward = "special" | "row" | "move";

/**
 * Pick the reward for a correct mission: plant a striped tile, clear the
 * best goal row (counted like a normal clear), or gain a move. Clears the
 * pending flag/feedback, advances numbering, returns to the board and
 * settles an immediate win when every goal is complete.
 */
export function top30ChooseMissionReward(
  state: Top30MethodState,
  reward: Top30MissionReward,
  now = Date.now(),
): Top30MethodState {
  const session = state.matchSession;
  if (!session || session.phase !== "mission" || !session.missionRewardPending) return state;
  if (!session.missionFeedback?.known) return state;
  let nextSession: Top30MatchSession = {
    ...session,
    missionIndex: session.missionIndex + 1,
    missionFeedback: null,
    missionRewardPending: false,
    builtTileIndexes: [],
    phase: "board",
  };
  let reviewVerbIds = state.reviewVerbIds;
  let createdSpecialCount = 0;
  if (reward === "special") {
    nextSession = {
      ...nextSession,
      board: plantSpecialOnBoard(
        nextSession.board, "row", session.seed + session.missionsDone * 211, session.targetKind,
      ),
      comboCharge: "row",
      comboChargeNotice: "mission-reward-special",
    };
  } else if (reward === "move") {
    nextSession = {
      ...nextSession,
      movesLeft: nextSession.movesLeft + 1,
      comboChargeNotice: "mission-reward-move",
    };
  } else {
    // Clear the row holding the most goal-crop tiles.
    let bestRow = 0;
    let bestCount = -1;
    nextSession.board.forEach((line, row) => {
      const count = line.filter((tile) => tile.kind === session.targetKind).length;
      if (count > bestCount) { bestCount = count; bestRow = row; }
    });
    const forced = nextSession.board[bestRow].map((_, col) => ({ row: bestRow, col }));
    const resolve = top30ResolveBoard(nextSession.board, {
      seed: session.rngState + 909,
      kindCount: session.kindCount,
      nextTileId: session.nextTileId,
      forcedClears: forced,
      targetKind: session.targetKind,
    });
    const applied = applyBoardResolve(state, nextSession, resolve, {
      moveSpent: false,
      scoreCoins: true,
    });
    nextSession = {
      ...applied.session,
      phase: "board",
      comboChargeNotice: "mission-reward-row",
    };
    reviewVerbIds = applied.reviewVerbIds;
    createdSpecialCount = applied.createdSpecialCount;
  }
  if (top30BoardGoalMet(nextSession) && !top30MissionsMet(nextSession)
    && nextSession.movesLeft <= 0) {
    nextSession.movesLeft = 2;
  }
  let nextState = settleMatchPhase(
    touchStreak({ ...state, reviewVerbIds }, now),
    nextSession,
  );
  if (createdSpecialCount > 0) {
    nextState = applyDailyProgress(nextState, "match4", createdSpecialCount, now);
  }
  return nextState;
}

/** Leave the mission card and return to the board (or settle win/lose). */
export function top30ContinueAfterMission(state: Top30MethodState): Top30MethodState {
  const session = state.matchSession;
  if (!session || session.phase !== "mission" || !session.missionFeedback) return state;
  // Correct mission: the player chooses a reward first (no auto-return).
  if (session.missionRewardPending) return state;
  // Wrong: fresh-phrase retry is next, board does not resume until correct.
  if (!session.missionFeedback.known) {
    return {
      ...state,
      matchSession: {
        ...session,
        missionIndex: Math.min(session.missions.length - 1, session.missionIndex + 1),
        missionFeedback: null,
        builtTileIndexes: [],
        phase: "mission",
      },
    };
  }
  const nextSession: Top30MatchSession = {
    ...session,
    missionIndex: session.missionIndex + 1,
    missionFeedback: null,
    builtTileIndexes: [],
    phase: "board",
  };
  // Board goal met but missions remain: keep playing missions with bonus moves.
  if (top30BoardGoalMet(nextSession) && !top30MissionsMet(nextSession) && nextSession.movesLeft <= 0) {
    nextSession.movesLeft = 2;
  }
  return settleMatchPhase(state, nextSession);
}

/* ---------------- power-ups, chest, shop, continue ---------------- */

export function top30UseUndo(state: Top30MethodState): Top30MethodState {
  const session = state.matchSession;
  if (!session || session.phase !== "board" || !session.undoSnapshot) return state;
  if (state.powerups.undo <= 0) return state;
  const snap = session.undoSnapshot;
  return {
    ...state,
    powerups: { ...state.powerups, undo: state.powerups.undo - 1 },
    matchSession: {
      ...session,
      board: snap.board,
      movesLeft: snap.movesLeft,
      score: snap.score,
      collected: snap.collected,
      combo: snap.combo,
      nextTileId: snap.nextTileId,
      rngState: snap.rngState,
      movesPlayed: Math.max(0, session.movesPlayed - 1),
      eventKind: snap.eventKind ?? session.eventKind,
      eventMovesLeft: snap.eventMovesLeft ?? session.eventMovesLeft,
      bonusPos: snap.bonusPos ?? session.bonusPos,
      undoSnapshot: null,
      hintMove: null,
    },
  };
}

export function top30UseHint(state: Top30MethodState): Top30MethodState {
  const session = state.matchSession;
  if (!session || session.phase !== "board" || state.powerups.hint <= 0) return state;
  const move = top30FindValidMove(session.board);
  if (!move) return state;
  return {
    ...state,
    powerups: { ...state.powerups, hint: state.powerups.hint - 1 },
    matchSession: { ...session, hintMove: move },
  };
}

export function top30UseShuffle(state: Top30MethodState): Top30MethodState {
  const session = state.matchSession;
  if (!session || session.phase !== "board" || state.powerups.shuffle <= 0) return state;
  const shuffledBoard = top30ShuffleBoard(session.board, session.rngState + 101, session.kindCount);
  return {
    ...state,
    powerups: { ...state.powerups, shuffle: state.powerups.shuffle - 1 },
    matchSession: {
      ...session,
      board: shuffledBoard.board,
      rngState: shuffledBoard.rngState,
      hintMove: null,
      undoSnapshot: null,
    },
  };
}

export interface Top30BlastOutcome {
  state: Top30MethodState;
  steps: Top30CascadeStep[];
  bonusEarned: boolean;
}

/** Star blast: clear a 3x3 patch, cascades follow, no move spent. */
export function top30UseBlast(state: Top30MethodState, pos: Top30Pos): Top30BlastOutcome {
  const session = state.matchSession;
  if (!session || session.phase !== "board" || state.powerups.blast <= 0) {
    return { state, steps: [], bonusEarned: false };
  }
  const forced = specialClearPositions(session.board, pos, "bomb");
  const resolve = top30ResolveBoard(session.board, {
    seed: session.rngState + 555,
    kindCount: session.kindCount,
    nextTileId: session.nextTileId,
    forcedClears: forced,
    targetKind: session.targetKind,
  });
  const applied = applyBoardResolve(state, session, resolve, {
    moveSpent: false,
    scoreCoins: false,
  });
  const nextSession: Top30MatchSession = {
    ...applied.session,
    undoSnapshot: null,
  };
  let nextState = settleMatchPhase({
    ...state,
    reviewVerbIds: applied.reviewVerbIds,
    powerups: { ...state.powerups, blast: state.powerups.blast - 1 },
  }, nextSession);
  if (applied.createdSpecialCount > 0) {
    nextState = applyDailyProgress(nextState, "match4", applied.createdSpecialCount, Date.now());
  }
  return {
    state: nextState,
    steps: resolve.steps,
    bonusEarned: applied.bonusEarned,
  };
}

/** Claim the win chest once: coins plus a power-up. */
export function top30ClaimChestChoice(
  state: Top30MethodState,
  index: number,
): Top30MethodState {
  const session = state.matchSession;
  if (!session || session.phase !== "won" || session.chestClaimed) return state;
  const choices = session.chestChoices.length
    ? session.chestChoices
    : makeChestChoices(session.seed, session.starsEarned);
  const safeIndex = Math.min(choices.length - 1, Math.max(0, Math.floor(index) || 0));
  const chosen = choices[safeIndex];
  const chestRevealed = [...new Set([...session.chestRevealed, safeIndex])];
  // Anti-farm: chest only on first clear or a new star milestone per node.
  // The slot still reveals, but pays nothing on a replayed star level.
  if ((state.chestClaimedStars[session.nodeId] ?? 0) >= session.starsEarned) {
    return {
      ...state,
      matchSession: { ...session, chestChoices: choices, chestRevealed, chestClaimed: true },
    };
  }
  return {
    ...state,
    coins: state.coins + chosen.coins,
    chestClaimedStars: { ...state.chestClaimedStars, [session.nodeId]: session.starsEarned },
    powerups: chosen.powerup
      ? { ...state.powerups, [chosen.powerup]: state.powerups[chosen.powerup] + 1 }
      : state.powerups,
    matchSession: {
      ...session,
      chestChoices: choices,
      chestRevealed,
      chestClaimed: true,
      coinsEarned: session.coinsEarned + chosen.coins,
    },
  };
}

/** Compat wrapper: claim the first chest choice. */
export function top30ClaimChest(state: Top30MethodState): Top30MethodState {
  return top30ClaimChestChoice(state, 0);
}

export const TOP30_CONTINUE_MOVES = 5;
export const TOP30_CONTINUE_PRICE = 50;

/** After losing, buy five more moves once per attempt. */
export function top30ContinueWithCoins(state: Top30MethodState): Top30MethodState {
  const session = state.matchSession;
  if (!session || session.phase !== "lost" || session.continuedWithCoins) return state;
  if (state.coins < TOP30_CONTINUE_PRICE) return state;
  return {
    ...state,
    coins: state.coins - TOP30_CONTINUE_PRICE,
    matchSession: {
      ...session,
      phase: "board",
      movesLeft: TOP30_CONTINUE_MOVES,
      continuedWithCoins: true,
    },
  };
}

export function top30BuyPowerup(state: Top30MethodState, id: Top30PowerupId): Top30MethodState {
  const price = TOP30_POWERUP_PRICES[id];
  if (state.coins < price) return state;
  return {
    ...state,
    coins: state.coins - price,
    powerups: { ...state.powerups, [id]: state.powerups[id] + 1 },
  };
}

/** Next node after a win, for the "next level" button. */
export function top30NextNodeId(state: Top30MethodState): string | null {
  const session = state.matchSession;
  if (!session) return null;
  const node = top30LevelNode(session.nodeId);
  if (!node) return null;
  const next = TOP30_LEVEL_NODES[node.nodeIndex + 1];
  return next && next.nodeIndex <= state.unlockedNode ? next.id : null;
}
