// Adjective Master data — 100+ common French adjectives with full agreement.
// No audio anywhere in this feature (by design, like the rest of the app).

export type AdjectivePlacement = "avant" | "apres" | "les-deux";

export type AdjectiveGroupId =
  | "taille-forme"
  | "age-beaute"
  | "couleurs"
  | "caractere"
  | "sentiments"
  | "qualite"
  | "quantite"
  | "nationalites"
  | "meteo"
  | "nourriture"
  | "vie-travail";

export interface AdjectiveGroup {
  id: AdjectiveGroupId;
  titleFr: string;
  emoji: string;
  darija: string;
  english: string;
  francais: string;
}

export const adjectiveGroups: AdjectiveGroup[] = [
  { id: "taille-forme", titleFr: "Taille et forme", emoji: "📏", darija: "L7ajm w chkel", english: "Size & shape", francais: "Grand, petit, rond…" },
  { id: "age-beaute", titleFr: "Âge et beauté", emoji: "✨", darija: "L3omr w ljamal", english: "Age & beauty", francais: "Jeune, beau, nouveau…" },
  { id: "couleurs", titleFr: "Couleurs", emoji: "🎨", darija: "Lalwan", english: "Colours", francais: "Rouge, bleu, vert…" },
  { id: "caractere", titleFr: "Caractère", emoji: "😊", darija: "Chakhsiya", english: "Character", francais: "Gentil, calme, drôle…" },
  { id: "sentiments", titleFr: "Sentiments et état", emoji: "💛", darija: "Lmach3ir w l7ala", english: "Feelings & state", francais: "Content, triste, fatigué…" },
  { id: "qualite", titleFr: "Qualité", emoji: "⭐", darija: "Ljawda", english: "Quality", francais: "Bon, mauvais, propre…" },
  { id: "quantite", titleFr: "Quantité et ordre", emoji: "🔢", darija: "Lkamiya w tartib", english: "Quantity & order", francais: "Tout, autre, premier…" },
  { id: "nationalites", titleFr: "Nationalités", emoji: "🌍", darija: "Jinsiyat", english: "Nationalities", francais: "Français, marocain…" },
  { id: "meteo", titleFr: "Météo", emoji: "🌦️", darija: "Tta9s", english: "Weather", francais: "Chaud, froid, ensoleillé…" },
  { id: "nourriture", titleFr: "Nourriture", emoji: "🍽️", darija: "Lmakla", english: "Food", francais: "Délicieux, sucré, salé…" },
  { id: "vie-travail", titleFr: "Vie et travail", emoji: "💼", darija: "L7ayat w lkhedma", english: "Life & work", francais: "Facile, urgent, prêt…" },
];

export interface Adjective {
  id: string;
  masc: string;
  fem: string;
  mascPlural: string;
  femPlural: string;
  /** special masculine singular before a vowel/h muet: bel, nouvel, vieil */
  mascBeforeVowel?: string;
  placement: AdjectivePlacement;
  group: AdjectiveGroupId;
  darija: string;
  english: string;
  /** simple-French definition (français facile) */
  francais: string;
  oppositeId?: string;
  /** full phrase with a noun, correct agreement + placement */
  example: string;
  nounExample: { noun: string; gender: "m" | "f" };
  emoji: string;
  note?: { darija: string; english: string; francais: string };
}

const GROUP_EMOJI: Record<AdjectiveGroupId, string> = {
  "taille-forme": "📏",
  "age-beaute": "✨",
  couleurs: "🎨",
  caractere: "😊",
  sentiments: "💛",
  qualite: "⭐",
  quantite: "🔢",
  nationalites: "🌍",
  meteo: "🌦️",
  nourriture: "🍽️",
  "vie-travail": "💼",
};

function slug(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function plural(form: string): string {
  return /[sxz]$/.test(form) ? form : `${form}s`;
}

interface AdjOpts {
  id?: string;
  mp?: string;
  fp?: string;
  beforeVowel?: string;
  emoji?: string;
  note?: [string, string, string];
}

/**
 * Compact tuple helper. Order:
 * masc, fem, placement, group, darija, english, francais (simple FR),
 * oppositeId ("" = none), example phrase, example noun, noun gender, opts?
 * Plurals are derived (+s, invariable after s/x/z) unless overridden in opts.
 */
function a(
  masc: string,
  fem: string,
  placement: AdjectivePlacement,
  group: AdjectiveGroupId,
  darija: string,
  english: string,
  francais: string,
  oppositeId: string,
  example: string,
  noun: string,
  gender: "m" | "f",
  opts: AdjOpts = {},
): Adjective {
  return {
    id: opts.id ?? slug(masc),
    masc,
    fem,
    mascPlural: opts.mp ?? plural(masc),
    femPlural: opts.fp ?? plural(fem),
    mascBeforeVowel: opts.beforeVowel,
    placement,
    group,
    darija,
    english,
    francais,
    oppositeId: oppositeId || undefined,
    example,
    nounExample: { noun, gender },
    emoji: opts.emoji ?? GROUP_EMOJI[group],
    note: opts.note ? { darija: opts.note[0], english: opts.note[1], francais: opts.note[2] } : undefined,
  };
}

export const adjectives: Adjective[] = [
  // ---------- taille et forme ----------
  a("grand", "grande", "avant", "taille-forme", "kbir / twil", "big / tall", "pas petit, de grande taille", "petit", "une grande maison", "maison", "f", { emoji: "🏠" }),
  a("petit", "petite", "avant", "taille-forme", "sghir", "small / short", "pas grand, de petite taille", "grand", "un petit chien", "chien", "m", { emoji: "🐶" }),
  a("long", "longue", "les-deux", "taille-forme", "twil", "long", "qui dure ou qui va loin", "court", "un long voyage", "voyage", "m", { emoji: "🧳" }),
  a("court", "courte", "les-deux", "taille-forme", "9sir", "short", "pas long", "long", "une jupe courte", "jupe", "f", { emoji: "👗" }),
  a("haut", "haute", "avant", "taille-forme", "3ali", "high / tall", "qui va vers le ciel", "bas", "un haut bâtiment", "bâtiment", "m", { emoji: "🏢" }),
  a("bas", "basse", "les-deux", "taille-forme", "wati / 9sir", "low", "pas haut, près du sol", "haut", "une table basse", "table", "f", { emoji: "🪑" }),
  a("large", "large", "les-deux", "taille-forme", "wase3 / 3rid", "wide", "avec beaucoup de place sur les côtés", "etroit", "une rue large", "rue", "f", { emoji: "🛣️" }),
  a("étroit", "étroite", "apres", "taille-forme", "dayye9", "narrow", "pas large, petit sur les côtés", "large", "un couloir étroit", "couloir", "m", { emoji: "🚪" }),
  a("épais", "épaisse", "apres", "taille-forme", "ghlid", "thick", "avec beaucoup de matière", "mince", "un livre épais", "livre", "m", { emoji: "📚" }),
  a("mince", "mince", "apres", "taille-forme", "r9i9 / d3if", "thin / slim", "pas épais, pas gros", "epais", "une fille mince", "fille", "f", { emoji: "🧍‍♀️" }),
  a("rond", "ronde", "apres", "taille-forme", "mdawwer", "round", "comme un cercle ou une balle", "carre", "une table ronde", "table", "f", { emoji: "⭕" }),
  a("carré", "carrée", "apres", "taille-forme", "mrabba3", "square", "avec quatre côtés égaux", "rond", "une boîte carrée", "boîte", "f", { emoji: "⬛" }),
  a("gros", "grosse", "avant", "taille-forme", "ghlid / kbir", "fat / big", "très grand et épais", "mince", "un gros chat", "chat", "m", { emoji: "🐱" }),
  a("fin", "fine", "les-deux", "taille-forme", "r9i9", "thin / fine", "très mince et léger", "epais", "une tranche fine", "tranche", "f", { emoji: "🍞" }),
  a("profond", "profonde", "apres", "taille-forme", "3mi9", "deep", "qui va loin vers le bas", "", "une piscine profonde", "piscine", "f", { emoji: "🏊" }),
  a("lourd", "lourde", "apres", "taille-forme", "t9il", "heavy", "difficile à porter", "leger", "un sac lourd", "sac", "m", { emoji: "🎒" }),
  a("léger", "légère", "apres", "taille-forme", "khfif", "light (not heavy)", "facile à porter, pas lourd", "lourd", "une valise légère", "valise", "f", { emoji: "🧳" }),

  // ---------- âge et beauté ----------
  a("jeune", "jeune", "avant", "age-beaute", "chab / sghir f l3omr", "young", "qui a peu d'années", "vieux", "une jeune femme", "femme", "f", { emoji: "🧑" }),
  a("vieux", "vieille", "avant", "age-beaute", "9dim / kbir f l3omr", "old", "qui a beaucoup d'années", "jeune", "un vieil homme", "homme", "m", {
    emoji: "👴",
    beforeVowel: "vieil",
    fp: "vieilles",
    note: ["9bel voyelle: vieil homme (machi vieux homme)", "before a vowel: vieil homme (not vieux homme)", "devant une voyelle : vieil homme (pas vieux homme)"],
  }),
  a("beau", "belle", "avant", "age-beaute", "zwin", "beautiful / handsome", "agréable à regarder", "laid", "une belle ville", "ville", "f", {
    emoji: "🌆",
    mp: "beaux",
    beforeVowel: "bel",
    note: ["9bel voyelle: bel appartement", "before a vowel: bel appartement", "devant une voyelle : bel appartement"],
  }),
  a("nouveau", "nouvelle", "avant", "age-beaute", "jdid", "new", "qui vient d'arriver, pas ancien", "ancien", "un nouvel appartement", "appartement", "m", {
    emoji: "🏠",
    mp: "nouveaux",
    beforeVowel: "nouvel",
    note: ["9bel voyelle: nouvel appartement", "before a vowel: nouvel appartement", "devant une voyelle : nouvel appartement"],
  }),
  a("joli", "jolie", "avant", "age-beaute", "zwin / 7lou", "pretty", "beau, agréable à regarder", "laid", "une jolie robe", "robe", "f", { emoji: "👗" }),
  a("laid", "laide", "apres", "age-beaute", "khayeb / machi zwin", "ugly", "pas beau", "beau", "un chien laid", "chien", "m", { emoji: "🐶" }),
  a("élégant", "élégante", "apres", "age-beaute", "ani9", "elegant", "beau et avec du style", "", "une femme élégante", "femme", "f", { emoji: "👠" }),
  a("charmant", "charmante", "les-deux", "age-beaute", "latif w zwin", "charming", "très agréable, on l'aime vite", "", "un village charmant", "village", "m", { emoji: "🏡" }),
  a("mignon", "mignonne", "les-deux", "age-beaute", "kyout / zwin bzaf", "cute", "petit et très joli", "", "un bébé mignon", "bébé", "m", { emoji: "👶" }),
  a("fort", "forte", "apres", "age-beaute", "9wi", "strong", "avec beaucoup de force", "faible", "un homme fort", "homme", "m", { emoji: "💪" }),
  a("faible", "faible", "apres", "age-beaute", "d3if", "weak", "sans force", "fort", "une voix faible", "voix", "f", { emoji: "🔉" }),
  a("âgé", "âgée", "apres", "age-beaute", "kbir f sin", "elderly", "vieux, avec beaucoup d'années (poli)", "jeune", "une personne âgée", "personne", "f", { emoji: "👵" }),
  a("récent", "récente", "apres", "age-beaute", "jdid / 9rib", "recent", "qui s'est passé il y a peu de temps", "ancien", "une photo récente", "photo", "f", { emoji: "📸" }),

  // ---------- couleurs ----------
  a("rouge", "rouge", "apres", "couleurs", "7mer", "red", "la couleur du sang et des tomates", "", "une voiture rouge", "voiture", "f", { emoji: "🔴" }),
  a("bleu", "bleue", "apres", "couleurs", "zre9", "blue", "la couleur du ciel et de la mer", "", "un ciel bleu", "ciel", "m", { emoji: "🔵" }),
  a("vert", "verte", "apres", "couleurs", "khder", "green", "la couleur de l'herbe", "", "une pomme verte", "pomme", "f", { emoji: "🟢" }),
  a("jaune", "jaune", "apres", "couleurs", "sfer", "yellow", "la couleur du soleil et du citron", "", "une banane jaune", "banane", "f", { emoji: "🟡" }),
  a("noir", "noire", "apres", "couleurs", "k7el", "black", "la couleur de la nuit", "blanc", "un chat noir", "chat", "m", { emoji: "⚫" }),
  a("blanc", "blanche", "apres", "couleurs", "byed", "white", "la couleur de la neige", "noir", "une chemise blanche", "chemise", "f", { emoji: "⚪" }),
  a("gris", "grise", "apres", "couleurs", "rmadi", "grey", "entre le noir et le blanc", "", "un pantalon gris", "pantalon", "m", { emoji: "🩶" }),
  a("rose", "rose", "apres", "couleurs", "wardi", "pink", "rouge clair, comme une rose", "", "une fleur rose", "fleur", "f", { emoji: "🌸" }),
  a("orange", "orange", "apres", "couleurs", "bortou9ali", "orange", "la couleur de l'orange, le fruit", "", "un sac orange", "sac", "m", {
    emoji: "🟠",
    mp: "orange",
    fp: "orange",
    note: ["orange ma kaytbdelch: des sacs orange", "orange never changes: des sacs orange", "orange ne change jamais : des sacs orange"],
  }),
  a("marron", "marron", "apres", "couleurs", "bonni", "brown", "la couleur du chocolat", "", "des yeux marron", "yeux", "m", {
    emoji: "🟤",
    mp: "marron",
    fp: "marron",
    note: ["marron ma kaytbdelch: des chaussures marron", "marron never changes: des chaussures marron", "marron ne change jamais : des chaussures marron"],
  }),
  a("violet", "violette", "apres", "couleurs", "banafsaji", "purple", "entre le bleu et le rouge", "", "une jupe violette", "jupe", "f", { emoji: "🟣" }),
  a("blond", "blonde", "apres", "couleurs", "ach9ar", "blond", "des cheveux jaunes clairs", "brun", "une fille blonde", "fille", "f", { emoji: "👱‍♀️" }),
  a("brun", "brune", "apres", "couleurs", "asmar (cha3r)", "brown-haired / dark-haired", "des cheveux marron foncé", "blond", "un garçon brun", "garçon", "m", { emoji: "👦" }),
  a("doré", "dorée", "apres", "couleurs", "dahabi", "golden", "de la couleur de l'or", "", "une montre dorée", "montre", "f", { emoji: "⌚" }),

  // ---------- caractère ----------
  a("gentil", "gentille", "les-deux", "caractere", "latif / tayeb", "kind / nice", "agréable et bon avec les gens", "mechant", "une fille gentille", "fille", "f", { emoji: "🥰" }),
  a("méchant", "méchante", "les-deux", "caractere", "9bi7 / charir", "mean / naughty", "pas gentil, il fait du mal", "gentil", "un chien méchant", "chien", "m", { emoji: "😠" }),
  a("sympa", "sympa", "apres", "caractere", "zwin f ta3amol / latif", "nice / friendly", "agréable, on aime être avec lui", "mechant", "un voisin sympa", "voisin", "m", {
    emoji: "🤝",
    mp: "sympa",
    fp: "sympa",
    note: ["sympa ma kaytbdelch f l'oral: des gens sympa", "sympa doesn't change in everyday speech: des gens sympa", "sympa ne change pas dans la langue de tous les jours : des gens sympa"],
  }),
  a("drôle", "drôle", "les-deux", "caractere", "kayda77ek", "funny", "qui fait rire", "serieux", "une histoire drôle", "histoire", "f", { emoji: "😂" }),
  a("sérieux", "sérieuse", "apres", "caractere", "jiddi", "serious", "qui ne rit pas beaucoup, qui travaille bien", "drole", "une élève sérieuse", "élève", "f", { emoji: "🧐" }),
  a("calme", "calme", "apres", "caractere", "hadi", "calm / quiet", "tranquille, sans bruit ni stress", "nerveux", "un quartier calme", "quartier", "m", { emoji: "😌" }),
  a("timide", "timide", "apres", "caractere", "7achmani", "shy", "qui a peur de parler aux gens", "", "un garçon timide", "garçon", "m", { emoji: "🙈" }),
  a("courageux", "courageuse", "apres", "caractere", "choja3", "brave", "qui n'a pas peur du danger", "timide", "une femme courageuse", "femme", "f", { emoji: "🦁" }),
  a("patient", "patiente", "apres", "caractere", "sabour", "patient", "qui peut attendre sans colère", "", "un client patient", "client", "m", { emoji: "⏳" }),
  a("généreux", "généreuse", "apres", "caractere", "karim", "generous", "qui donne facilement aux autres", "egoiste", "une personne généreuse", "personne", "f", { emoji: "🎁" }),
  a("égoïste", "égoïste", "apres", "caractere", "anani", "selfish", "qui pense seulement à lui", "genereux", "un homme égoïste", "homme", "m", { emoji: "🪞" }),
  a("honnête", "honnête", "les-deux", "caractere", "sadi9 / amin", "honest", "qui dit la vérité et ne vole pas", "", "un vendeur honnête", "vendeur", "m", { emoji: "🤲" }),
  a("poli", "polie", "apres", "caractere", "mo2addab", "polite", "qui dit merci, s'il vous plaît…", "impoli", "une cliente polie", "cliente", "f", { emoji: "🙏" }),
  a("impoli", "impolie", "apres", "caractere", "9lil ladab", "rude / impolite", "qui ne dit pas merci, pas gentil", "poli", "un chauffeur impoli", "chauffeur", "m", { emoji: "😤" }),
  a("intelligent", "intelligente", "apres", "caractere", "daki", "intelligent / smart", "qui comprend vite", "bete", "une fille intelligente", "fille", "f", { emoji: "🧠" }),
  a("bête", "bête", "apres", "caractere", "ghabi (kelma khfifa, machi insult kbira)", "silly / stupid (mild word)", "pas intelligent — mot léger, pas une grosse insulte", "intelligent", "une erreur bête", "erreur", "f", {
    emoji: "🤪",
    note: ["bête kelma khfifa: une erreur bête = ghalta sgira", "bête is mild: une erreur bête = a silly mistake", "bête est un mot léger : une erreur bête = une petite erreur"],
  }),
  a("travailleur", "travailleuse", "apres", "caractere", "kaykhdem bzaf", "hard-working", "qui travaille beaucoup et bien", "paresseux", "une étudiante travailleuse", "étudiante", "f", { emoji: "💪" }),
  a("paresseux", "paresseuse", "apres", "caractere", "kasoul", "lazy", "qui ne veut pas travailler", "travailleur", "un chat paresseux", "chat", "m", { emoji: "🦥" }),
  a("curieux", "curieuse", "apres", "caractere", "fodouli / kaybghi y3ref", "curious", "qui veut tout savoir", "", "un enfant curieux", "enfant", "m", { emoji: "🔍" }),
  a("prudent", "prudente", "apres", "caractere", "7ader / kayntabeh", "careful / cautious", "qui fait attention au danger", "", "une conductrice prudente", "conductrice", "f", { emoji: "⚠️" }),

  // ---------- sentiments et état ----------
  a("content", "contente", "apres", "sentiments", "far7an", "happy / pleased", "heureux, avec le sourire", "triste", "une cliente contente", "cliente", "f", { emoji: "😄" }),
  a("triste", "triste", "apres", "sentiments", "7zin", "sad", "pas content, il veut pleurer", "content", "un film triste", "film", "m", { emoji: "😢" }),
  a("fatigué", "fatiguée", "apres", "sentiments", "3ayyan", "tired", "sans énergie, il veut dormir", "", "une mère fatiguée", "mère", "f", { emoji: "😴" }),
  a("heureux", "heureuse", "apres", "sentiments", "sa3id / far7an bzaf", "happy", "très content, la vie est belle", "malheureux", "une famille heureuse", "famille", "f", { emoji: "🌈" }),
  a("malheureux", "malheureuse", "apres", "sentiments", "ta3is / 7zin bzaf", "unhappy", "très triste, la vie est difficile", "heureux", "un homme malheureux", "homme", "m", { emoji: "🌧️" }),
  a("fâché", "fâchée", "apres", "sentiments", "m9alla9 / ghadban", "angry / upset", "en colère contre quelqu'un", "calme", "une voisine fâchée", "voisine", "f", { emoji: "😡" }),
  a("inquiet", "inquiète", "apres", "sentiments", "9al9an / khayef", "worried", "qui a peur d'un problème", "calme", "un père inquiet", "père", "m", { emoji: "😟" }),
  a("stressé", "stressée", "apres", "sentiments", "mstressé / mtwatter", "stressed", "avec trop de pression dans la tête", "detendu", "une étudiante stressée", "étudiante", "f", { emoji: "😖" }),
  a("fier", "fière", "apres", "sentiments", "fakhour", "proud", "content de lui ou de sa famille", "", "une maman fière", "maman", "f", { emoji: "🏆" }),
  a("surpris", "surprise", "apres", "sentiments", "mtfaja2", "surprised", "qui ne s'attendait pas à ça", "", "un client surpris", "client", "m", { emoji: "😮" }),
  a("amoureux", "amoureuse", "apres", "sentiments", "3ache9 / kaybghi", "in love", "qui aime très fort une personne", "", "une fille amoureuse", "fille", "f", { emoji: "❤️" }),
  a("malade", "malade", "apres", "sentiments", "mrid", "sick / ill", "pas en bonne santé", "", "un enfant malade", "enfant", "m", { emoji: "🤒" }),
  a("nerveux", "nerveuse", "apres", "sentiments", "m3assab / mtwatter", "nervous", "stressé, il ne tient pas en place", "calme", "un candidat nerveux", "candidat", "m", { emoji: "😬" }),
  a("détendu", "détendue", "apres", "sentiments", "merta7", "relaxed", "calme, sans stress", "stresse", "une ambiance détendue", "ambiance", "f", { emoji: "🧘" }),

  // ---------- qualité ----------
  a("bon", "bonne", "avant", "qualite", "mzyan", "good", "de bonne qualité, agréable", "mauvais", "un bon restaurant", "restaurant", "m", { emoji: "👍" }),
  a("mauvais", "mauvaise", "avant", "qualite", "khayeb", "bad", "de mauvaise qualité, pas bon", "bon", "une mauvaise note", "note", "f", { emoji: "👎" }),
  a("meilleur", "meilleure", "avant", "qualite", "a7sen", "better / best", "plus bon que les autres", "pire", "la meilleure solution", "solution", "f", {
    emoji: "🥇",
    note: ["meilleur = plus bon. Ma kangolouch plus bon!", "meilleur = better. Never say plus bon!", "meilleur = plus bon. On ne dit jamais plus bon !"],
  }),
  a("pire", "pire", "avant", "qualite", "aswa2 / akhyab", "worse / worst", "plus mauvais que les autres", "meilleur", "le pire jour", "jour", "m", { emoji: "📉" }),
  a("vrai", "vraie", "avant", "qualite", "7a9i9i / s7i7", "true / real", "qui est réel, pas faux", "faux", "un vrai ami", "ami", "m", { emoji: "✅" }),
  a("faux", "fausse", "avant", "qualite", "ghalat / mzawwar", "false / fake", "pas vrai, pas réel", "vrai", "une fausse information", "information", "f", { emoji: "❌" }),
  a("propre", "propre", "les-deux", "qualite", "n9i (ba3d) / dyali (9bel)", "clean (after) / own (before)", "sans saleté — avant le nom : à moi", "sale", "une chambre propre", "chambre", "f", {
    emoji: "🧼",
    note: ["ma chambre propre = n9iya. ma propre chambre = dyali ana", "ma chambre propre = clean. ma propre chambre = my own", "ma chambre propre = sans saleté. ma propre chambre = à moi"],
  }),
  a("sale", "sale", "apres", "qualite", "mwassakh", "dirty", "pas propre, avec de la saleté", "propre", "des mains sales", "mains", "f", { emoji: "🧤" }),
  a("plein", "pleine", "apres", "qualite", "3amer / m3ammar", "full", "rempli jusqu'en haut", "vide", "un bus plein", "bus", "m", { emoji: "🚌" }),
  a("vide", "vide", "apres", "qualite", "khawi / faregh", "empty", "avec rien dedans", "plein", "une bouteille vide", "bouteille", "f", { emoji: "🫙" }),
  a("ouvert", "ouverte", "apres", "qualite", "ma7loul / maftou7", "open", "on peut entrer ou utiliser", "ferme", "une porte ouverte", "porte", "f", { emoji: "🚪" }),
  a("fermé", "fermée", "apres", "qualite", "msdoud / mghlo9", "closed", "on ne peut pas entrer", "ouvert", "un magasin fermé", "magasin", "m", { emoji: "🔒" }),
  a("gratuit", "gratuite", "apres", "qualite", "b lash / majjani", "free (no money)", "on ne paie pas d'argent", "cher", "une entrée gratuite", "entrée", "f", { emoji: "🎟️" }),
  a("cher", "chère", "apres", "qualite", "ghali", "expensive", "qui coûte beaucoup d'argent", "gratuit", "une montre chère", "montre", "f", {
    emoji: "💸",
    note: ["l3aks dyal cher: pas cher (machi gratuit)", "opposite of cher: pas cher (not gratuit)", "le contraire de cher : pas cher (pas gratuit)"],
  }),
  a("ancien", "ancienne", "les-deux", "qualite", "9dim (ba3d) / sabi9 (9bel)", "old (after) / former (before)", "vieux — avant le nom : d'avant, ex-", "nouveau", "une maison ancienne", "maison", "f", {
    emoji: "🏚️",
    note: ["mon ancien collègue = collègue dyal 9bel. une maison ancienne = dar 9dima", "mon ancien collègue = former colleague. une maison ancienne = old house", "mon ancien collègue = collègue d'avant. une maison ancienne = vieille maison"],
  }),
  a("moderne", "moderne", "apres", "qualite", "3asri / jdid", "modern", "d'aujourd'hui, avec la nouvelle technologie", "ancien", "un appartement moderne", "appartement", "m", { emoji: "🏙️" }),

  // ---------- quantité et ordre ----------
  a("tout", "toute", "avant", "quantite", "kol / kamel", "all / whole", "la totalité, sans exception", "", "toute la journée", "journée", "f", {
    emoji: "🌍",
    mp: "tous",
    note: ["tous les jours (jam3 moudakkar), toutes les nuits", "tous les jours (masc. plural), toutes les nuits", "tous les jours (masculin pluriel), toutes les nuits"],
  }),
  a("autre", "autre", "avant", "quantite", "akher / okhra", "other", "différent, pas celui-ci", "meme", "une autre question", "question", "f", { emoji: "🔄" }),
  a("même", "même", "avant", "quantite", "nafs", "same", "pareil, identique", "autre", "le même jour", "jour", "m", { emoji: "🟰" }),
  a("premier", "première", "avant", "quantite", "lawwal", "first", "numéro un, avant tous les autres", "dernier", "la première fois", "fois", "f", { emoji: "🥇" }),
  a("dernier", "dernière", "avant", "quantite", "lakher", "last", "après tous les autres", "premier", "le dernier train", "train", "m", { emoji: "🚆" }),
  a("prochain", "prochaine", "les-deux", "quantite", "jay / 9adim", "next", "qui vient après celui-ci", "dernier", "la semaine prochaine", "semaine", "f", {
    emoji: "⏭️",
    note: ["le prochain train (9bel) mais la semaine prochaine (ba3d)", "le prochain train (before) but la semaine prochaine (after)", "le prochain train (avant) mais la semaine prochaine (après)"],
  }),
  a("seul", "seule", "les-deux", "quantite", "wa7dou (ba3d) / lwa7id (9bel)", "alone (after) / only (before)", "sans personne — avant le nom : le seul, unique", "", "une femme seule", "femme", "f", {
    emoji: "🧍",
    note: ["un enfant seul = bo7dou. un seul enfant = ghir wa7ed", "un enfant seul = alone. un seul enfant = only one", "un enfant seul = sans personne. un seul enfant = un uniquement"],
  }),
  a("différent", "différente", "les-deux", "quantite", "mkhtalef", "different", "pas pareil, pas le même", "meme", "une culture différente", "culture", "f", { emoji: "🎭" }),
  a("certain", "certaine", "avant", "quantite", "ba3d / mo3ayyan", "certain / some", "un en particulier, pas tous", "", "un certain jour", "jour", "m", { emoji: "📌" }),

  // ---------- nationalités ----------
  a("français", "française", "apres", "nationalites", "fransawi", "French", "de la France", "", "un passeport français", "passeport", "m", { emoji: "🇫🇷" }),
  a("marocain", "marocaine", "apres", "nationalites", "maghribi", "Moroccan", "du Maroc", "", "une cuisine marocaine", "cuisine", "f", { emoji: "🇲🇦" }),
  a("algérien", "algérienne", "apres", "nationalites", "jazairi", "Algerian", "de l'Algérie", "", "un ami algérien", "ami", "m", { emoji: "🇩🇿" }),
  a("tunisien", "tunisienne", "apres", "nationalites", "tounsi", "Tunisian", "de la Tunisie", "", "une amie tunisienne", "amie", "f", { emoji: "🇹🇳" }),
  a("espagnol", "espagnole", "apres", "nationalites", "sbanyouli", "Spanish", "de l'Espagne", "", "une ville espagnole", "ville", "f", { emoji: "🇪🇸" }),
  a("italien", "italienne", "apres", "nationalites", "talyani", "Italian", "de l'Italie", "", "un restaurant italien", "restaurant", "m", { emoji: "🇮🇹" }),
  a("anglais", "anglaise", "apres", "nationalites", "inglizi", "English", "de l'Angleterre", "", "une chanson anglaise", "chanson", "f", { emoji: "🇬🇧" }),
  a("allemand", "allemande", "apres", "nationalites", "almani", "German", "de l'Allemagne", "", "une voiture allemande", "voiture", "f", { emoji: "🇩🇪" }),
  a("belge", "belge", "apres", "nationalites", "beljiki", "Belgian", "de la Belgique", "", "un chocolat belge", "chocolat", "m", { emoji: "🇧🇪" }),
  a("suisse", "suisse", "apres", "nationalites", "swisri", "Swiss", "de la Suisse", "", "une montre suisse", "montre", "f", { emoji: "🇨🇭" }),
  a("canadien", "canadienne", "apres", "nationalites", "kanadi", "Canadian", "du Canada", "", "un hiver canadien", "hiver", "m", { emoji: "🇨🇦" }),
  a("américain", "américaine", "apres", "nationalites", "mirikani", "American", "des États-Unis", "", "un film américain", "film", "m", { emoji: "🇺🇸" }),
  a("européen", "européenne", "apres", "nationalites", "oroppi", "European", "de l'Europe", "", "une ville européenne", "ville", "f", { emoji: "🇪🇺" }),
  a("arabe", "arabe", "apres", "nationalites", "3arabi", "Arab / Arabic", "des pays arabes ou de la langue arabe", "", "la langue arabe", "langue", "f", { emoji: "🕌" }),

  // ---------- météo ----------
  a("chaud", "chaude", "apres", "meteo", "skhoun", "hot / warm", "avec beaucoup de chaleur", "froid", "un café chaud", "café", "m", { emoji: "☕" }),
  a("froid", "froide", "apres", "meteo", "bared", "cold", "avec peu de chaleur, comme la glace", "chaud", "une nuit froide", "nuit", "f", { emoji: "🥶" }),
  a("frais", "fraîche", "apres", "meteo", "bared chwiya / tari", "cool / fresh", "un peu froid, agréable", "chaud", "une boisson fraîche", "boisson", "f", { emoji: "🧊" }),
  a("sec", "sèche", "apres", "meteo", "nachef", "dry", "sans eau", "humide", "un climat sec", "climat", "m", { emoji: "🏜️" }),
  a("humide", "humide", "apres", "meteo", "mratteb / fih lma", "humid / damp", "avec beaucoup d'eau dans l'air", "sec", "un air humide", "air", "m", { emoji: "💧" }),
  a("ensoleillé", "ensoleillée", "apres", "meteo", "mchammas", "sunny", "avec beaucoup de soleil", "nuageux", "une journée ensoleillée", "journée", "f", { emoji: "☀️" }),
  a("nuageux", "nuageuse", "apres", "meteo", "mghayyam", "cloudy", "avec des nuages dans le ciel", "ensoleille", "un ciel nuageux", "ciel", "m", { emoji: "☁️" }),
  a("pluvieux", "pluvieuse", "apres", "meteo", "mmatar / fih chta", "rainy", "avec beaucoup de pluie", "ensoleille", "une semaine pluvieuse", "semaine", "f", { emoji: "🌧️" }),
  a("venteux", "venteuse", "apres", "meteo", "fih rri7", "windy", "avec beaucoup de vent", "calme", "une journée venteuse", "journée", "f", { emoji: "💨" }),
  a("glacial", "glaciale", "apres", "meteo", "bared bzaf bzaf", "freezing / icy", "très très froid, comme la glace", "chaud", "un vent glacial", "vent", "m", { mp: "glaciaux", emoji: "🧊" }),
  a("doux", "douce", "apres", "meteo", "latif / 7lou (tta9s)", "mild / soft", "ni chaud ni froid, agréable", "glacial", "une soirée douce", "soirée", "f", { emoji: "🌤️" }),

  // ---------- nourriture ----------
  a("délicieux", "délicieuse", "apres", "nourriture", "bnin bzaf", "delicious", "très bon à manger", "", "une soupe délicieuse", "soupe", "f", { emoji: "🍲" }),
  a("sucré", "sucrée", "apres", "nourriture", "7lou", "sweet", "avec du sucre, comme un gâteau", "sale-gout", "un thé sucré", "thé", "m", {
    emoji: "🍰",
    note: ["Attention: salé (makla) ≠ sale (mwassakh)! L'accent kayghayyer lma3na", "Careful: salé (food) ≠ sale (dirty)! The accent changes the meaning", "Attention : salé (nourriture) ≠ sale (pas propre) ! L'accent change le sens"],
  }),
  a("salé", "salée", "apres", "nourriture", "male7", "salty / savoury", "avec du sel", "sucre", "une crêpe salée", "crêpe", "f", { id: "sale-gout", emoji: "🧂" }),
  a("amer", "amère", "apres", "nourriture", "morr", "bitter", "comme un café sans sucre", "sucre", "un café amer", "café", "m", { emoji: "☕" }),
  a("acide", "acide", "apres", "nourriture", "7amed", "sour / acidic", "comme un citron", "sucre", "un citron acide", "citron", "m", { emoji: "🍋" }),
  a("épicé", "épicée", "apres", "nourriture", "7ar / fih tawabil", "spicy", "avec du piment, ça brûle la bouche", "doux", "une sauce épicée", "sauce", "f", { emoji: "🌶️" }),
  a("mûr", "mûre", "apres", "nourriture", "tayeb / nadej", "ripe", "prêt à manger, pour un fruit", "", "une banane mûre", "banane", "f", { emoji: "🍌" }),
  a("cru", "crue", "apres", "nourriture", "khder / machi tayeb", "raw", "pas cuit, pas passé au feu", "cuit", "des légumes crus", "légumes", "m", { emoji: "🥕" }),
  a("cuit", "cuite", "apres", "nourriture", "tayeb (b nnar)", "cooked", "passé au feu, prêt à manger", "cru", "une viande cuite", "viande", "f", { emoji: "🍖" }),
  a("savoureux", "savoureuse", "apres", "nourriture", "bnin / fih madha9", "tasty / flavourful", "avec beaucoup de goût", "fade", "un plat savoureux", "plat", "m", { emoji: "😋" }),
  a("fade", "fade", "apres", "nourriture", "bassel / bla madha9", "bland", "sans goût, sans sel", "savoureux", "une soupe fade", "soupe", "f", { emoji: "🥣" }),

  // ---------- vie et travail ----------
  a("facile", "facile", "apres", "vie-travail", "sahla", "easy", "pas difficile à faire", "difficile", "un exercice facile", "exercice", "m", { emoji: "🪶" }),
  a("difficile", "difficile", "apres", "vie-travail", "s3iba", "difficult / hard", "pas facile à faire", "facile", "une question difficile", "question", "f", { emoji: "🧩" }),
  a("important", "importante", "apres", "vie-travail", "mohem", "important", "qui compte beaucoup", "", "une réunion importante", "réunion", "f", { emoji: "❗" }),
  a("possible", "possible", "apres", "vie-travail", "momkin", "possible", "on peut le faire", "impossible", "une solution possible", "solution", "f", { emoji: "✅" }),
  a("impossible", "impossible", "apres", "vie-travail", "mosta7il", "impossible", "on ne peut pas le faire", "possible", "une mission impossible", "mission", "f", { emoji: "🚫" }),
  a("prêt", "prête", "apres", "vie-travail", "wajed / mosta3id", "ready", "préparé, on peut commencer", "", "une valise prête", "valise", "f", { emoji: "🎒" }),
  a("occupé", "occupée", "apres", "vie-travail", "mchghoul", "busy", "avec beaucoup de travail, pas libre", "libre", "une journée occupée", "journée", "f", { emoji: "📅" }),
  a("libre", "libre", "apres", "vie-travail", "7orr / khawi (wa9t)", "free / available", "sans travail, on peut le prendre", "occupe", "une place libre", "place", "f", { emoji: "🪑" }),
  a("disponible", "disponible", "apres", "vie-travail", "motawaffir / mawjoud", "available", "libre, on peut l'avoir maintenant", "occupe", "un appartement disponible", "appartement", "m", { emoji: "🔑" }),
  a("urgent", "urgente", "apres", "vie-travail", "mosta3jal", "urgent", "à faire tout de suite, sans attendre", "", "un message urgent", "message", "m", { emoji: "🚨" }),
  a("nécessaire", "nécessaire", "apres", "vie-travail", "darouri / lazem", "necessary", "on en a besoin, c'est obligé", "inutile", "un document nécessaire", "document", "m", { emoji: "📄" }),
  a("utile", "utile", "apres", "vie-travail", "mofid / kaynfa3", "useful", "qui aide, qui sert à quelque chose", "inutile", "une application utile", "application", "f", { emoji: "🛠️" }),
  a("inutile", "inutile", "apres", "vie-travail", "ma kaynfa3ch", "useless", "qui ne sert à rien", "utile", "un objet inutile", "objet", "m", { emoji: "🗑️" }),
  a("dangereux", "dangereuse", "apres", "vie-travail", "khatir", "dangerous", "qui peut faire mal", "sur", "une route dangereuse", "route", "f", { emoji: "☠️" }),
  a("sûr", "sûre", "apres", "vie-travail", "amen / mt2akked", "safe / sure", "sans danger — ou certain à 100%", "dangereux", "un quartier sûr", "quartier", "m", { emoji: "🛡️" }),
  a("probable", "probable", "apres", "vie-travail", "mo7tamal / ghaleban", "likely / probable", "presque certain, ça va sûrement arriver", "", "une pluie probable", "pluie", "f", { emoji: "🌦️" }),
  a("capable", "capable", "apres", "vie-travail", "9ader", "capable / able", "qui peut faire quelque chose", "", "une équipe capable", "équipe", "f", { emoji: "💪" }),
  a("responsable", "responsable", "apres", "vie-travail", "mas2oul", "responsible", "qui fait son travail sérieusement", "", "un employé responsable", "employé", "m", { emoji: "🧑‍💼" }),
  a("ponctuel", "ponctuelle", "apres", "vie-travail", "kayji f lwa9t", "punctual", "qui arrive toujours à l'heure", "", "une collègue ponctuelle", "collègue", "f", { emoji: "⏰" }),
  a("absent", "absente", "apres", "vie-travail", "ghayeb", "absent", "qui n'est pas là", "present", "une élève absente", "élève", "f", { emoji: "🚪" }),
  a("présent", "présente", "apres", "vie-travail", "7ader / mawjoud", "present", "qui est là", "absent", "un étudiant présent", "étudiant", "m", { emoji: "🙋" }),
  a("rapide", "rapide", "apres", "vie-travail", "sari3 / zarbane", "fast / quick", "qui va vite", "lent", "un train rapide", "train", "m", { emoji: "🚄" }),
  a("lent", "lente", "apres", "vie-travail", "bati2 / t9il f sor3a", "slow", "qui va doucement, pas vite", "rapide", "une connexion lente", "connexion", "f", { emoji: "🐌" }),
];

export interface AdjectiveRule {
  id: string;
  titleFr: string;
  emoji: string;
  darija: string;
  english: string;
  francais: string;
  examples: string[];
}

export const adjectiveRules: AdjectiveRule[] = [
  {
    id: "accord-e",
    titleFr: "Féminin : + e",
    emoji: "➕",
    darija: "L'adjectif kaytba3 l'ism: m3a féminin zid -e. grand → grande, petit → petite.",
    english: "The adjective matches the noun: add -e for feminine. grand → grande, petit → petite.",
    francais: "L'adjectif va avec le nom : au féminin, on ajoute -e. grand → grande, petit → petite.",
    examples: ["un grand appartement → une grande maison", "un petit chien → une petite chienne"],
  },
  {
    id: "accord-s",
    titleFr: "Pluriel : + s",
    emoji: "👥",
    darija: "F pluriel zid -s l masculin w féminin: grands, grandes. Ila salat b -s wla -x, ma tzid walo: français, heureux.",
    english: "Plural adds -s to both genders: grands, grandes. If it already ends in -s or -x, add nothing: français, heureux.",
    francais: "Au pluriel, on ajoute -s : grands, grandes. Si le mot finit déjà par -s ou -x, on n'ajoute rien : français, heureux.",
    examples: ["des livres intéressants", "des maisons grandes", "des films français"],
  },
  {
    id: "deja-e",
    titleFr: "Déjà -e : pas de changement",
    emoji: "🟰",
    darija: "Ila l'adjectif kayssali b -e, féminin b7al masculin: jeune, rouge, facile, calme.",
    english: "If the adjective already ends in -e, masculine = feminine: jeune, rouge, facile, calme.",
    francais: "Si l'adjectif finit déjà par -e, masculin = féminin : jeune, rouge, facile, calme.",
    examples: ["un jeune homme / une jeune femme", "un sac rouge / une voiture rouge"],
  },
  {
    id: "eux-euse",
    titleFr: "-eux → -euse",
    emoji: "🔀",
    darija: "L'adjectifs li kayssaliw b -eux kaywelliw -euse f féminin: heureux → heureuse, courageux → courageuse.",
    english: "Adjectives ending in -eux become -euse in the feminine: heureux → heureuse, courageux → courageuse.",
    francais: "Les adjectifs en -eux deviennent -euse au féminin : heureux → heureuse, courageux → courageuse.",
    examples: ["il est heureux → elle est heureuse", "un homme courageux → une femme courageuse"],
  },
  {
    id: "if-ive",
    titleFr: "-if → -ive",
    emoji: "🔀",
    darija: "-if kaywelli -ive: actif → active, sportif → sportive, positif → positive.",
    english: "-if becomes -ive: actif → active, sportif → sportive, positif → positive.",
    francais: "-if devient -ive : actif → active, sportif → sportive, positif → positive.",
    examples: ["un garçon sportif → une fille sportive", "un résultat positif → une réponse positive"],
  },
  {
    id: "er-ere",
    titleFr: "-er → -ère",
    emoji: "🔀",
    darija: "-er kaywelli -ère: premier → première, dernier → dernière, léger → légère, cher → chère.",
    english: "-er becomes -ère: premier → première, dernier → dernière, léger → légère, cher → chère.",
    francais: "-er devient -ère : premier → première, dernier → dernière, léger → légère, cher → chère.",
    examples: ["le premier jour → la première fois", "un sac léger → une valise légère"],
  },
  {
    id: "double-consonne",
    titleFr: "Double consonne : bon → bonne",
    emoji: "✌️",
    darija: "Chi adjectifs kayda3fou l7arf lakher 9bel -e: bon → bonne, gros → grosse, gentil → gentille, violet → violette.",
    english: "Some adjectives double the last consonant before -e: bon → bonne, gros → grosse, gentil → gentille, violet → violette.",
    francais: "Certains adjectifs doublent la dernière consonne avant -e : bon → bonne, gros → grosse, gentil → gentille, violet → violette.",
    examples: ["un bon café → une bonne soupe", "un gros chat → une grosse voiture"],
  },
  {
    id: "c-che-que",
    titleFr: "-c → -che / -que",
    emoji: "🔀",
    darija: "blanc → blanche, sec → sèche, frais → fraîche. W public → publique. Hadou kayt7afdou!",
    english: "blanc → blanche, sec → sèche, frais → fraîche. And public → publique. Learn these by heart!",
    francais: "blanc → blanche, sec → sèche, frais → fraîche. Et public → publique. À apprendre par cœur !",
    examples: ["un mur blanc → une chemise blanche", "un climat sec → une saison sèche"],
  },
  {
    id: "invariables",
    titleFr: "Invariables : orange, marron, sympa",
    emoji: "🧊",
    darija: "Chi kalemat ma kaytbdelouch abadan: orange, marron (lalwan dyal fruits/choses) w sympa f l'oral. des sacs orange, des gens sympa.",
    english: "Some words never change: orange, marron (colours from things) and sympa in everyday speech. des sacs orange, des gens sympa.",
    francais: "Certains mots ne changent jamais : orange, marron (couleurs de choses) et sympa dans la langue de tous les jours. des sacs orange, des gens sympa.",
    examples: ["une voiture orange / des voitures orange", "des chaussures marron", "des voisins sympa"],
  },
  {
    id: "bel-nouvel-vieil",
    titleFr: "beau / nouveau / vieux + voyelle",
    emoji: "👑",
    darija: "9bel voyelle wla h, masculin kaytbdel: beau → bel appartement, nouveau → nouvel appartement, vieux → vieil homme. Féminin: belle, nouvelle, vieille.",
    english: "Before a vowel or h, the masculine changes: beau → bel appartement, nouveau → nouvel appartement, vieux → vieil homme. Feminine: belle, nouvelle, vieille.",
    francais: "Devant une voyelle ou un h, le masculin change : beau → bel appartement, nouveau → nouvel appartement, vieux → vieil homme. Féminin : belle, nouvelle, vieille.",
    examples: ["un bel appartement", "un nouvel ami", "un vieil homme / une vieille femme"],
  },
  {
    id: "place-avant",
    titleFr: "Avant le nom : petit, grand, bon…",
    emoji: "⬅️",
    darija: "Adjectifs 9sar w msta3mlin bzaf kayjiw 9bel l'ism: petit, grand, bon, mauvais, beau, joli, jeune, vieux, nouveau, autre, même, premier, dernier.",
    english: "Short, very common adjectives go before the noun: petit, grand, bon, mauvais, beau, joli, jeune, vieux, nouveau, autre, même, premier, dernier.",
    francais: "Les adjectifs courts et très utilisés vont avant le nom : petit, grand, bon, mauvais, beau, joli, jeune, vieux, nouveau, autre, même, premier, dernier.",
    examples: ["une grande maison", "un bon restaurant", "la première fois"],
  },
  {
    id: "place-apres",
    titleFr: "Après le nom : couleurs, nationalités…",
    emoji: "➡️",
    darija: "Lalwan, jinsiyat, chkel w aghlab l'adjectifs kayjiw ba3d l'ism: une voiture rouge, un ami marocain, une table ronde, un exercice facile.",
    english: "Colours, nationalities, shapes and most adjectives go after the noun: une voiture rouge, un ami marocain, une table ronde, un exercice facile.",
    francais: "Les couleurs, les nationalités, les formes et la plupart des adjectifs vont après le nom : une voiture rouge, un ami marocain, une table ronde, un exercice facile.",
    examples: ["une voiture rouge", "un ami marocain", "un exercice facile"],
  },
  {
    id: "comparatif",
    titleFr: "Comparatif : plus / moins / aussi… que",
    emoji: "⚖️",
    darija: "Bach t9aren: plus + adjectif + que (kter), moins + adjectif + que (9al), aussi + adjectif + que (b7al b7al). Paris est plus grand que Lyon.",
    english: "To compare: plus + adjective + que (more), moins + adjective + que (less), aussi + adjective + que (as… as). Paris est plus grand que Lyon.",
    francais: "Pour comparer : plus + adjectif + que, moins + adjectif + que, aussi + adjectif + que. Paris est plus grand que Lyon.",
    examples: ["Ce livre est plus intéressant que l'autre.", "Elle est aussi grande que son frère."],
  },
  {
    id: "superlatif",
    titleFr: "Superlatif : le plus / le moins",
    emoji: "🏆",
    darija: "L'a7sen wla l'aswa2 f groupe: le/la/les plus + adjectif, le/la/les moins + adjectif. C'est la plus grande ville. L'article kaytba3 l'ism!",
    english: "The most/least in a group: le/la/les plus + adjective, le/la/les moins + adjective. C'est la plus grande ville. The article matches the noun!",
    francais: "Le maximum dans un groupe : le/la/les plus + adjectif, le/la/les moins + adjectif. C'est la plus grande ville. L'article va avec le nom !",
    examples: ["C'est le plus grand parc de la ville.", "C'est la moins chère des trois."],
  },
  {
    id: "irreguliers",
    titleFr: "Irréguliers : meilleur, pire, mieux",
    emoji: "🌟",
    darija: "bon → meilleur (machi plus bon!), mauvais → pire. W mieux howa adverbe m3a les verbes: il travaille mieux. Attention: meilleur m3a l'ism, mieux m3a lverbe.",
    english: "bon → meilleur (never plus bon!), mauvais → pire. And mieux is an adverb used with verbs: il travaille mieux. Careful: meilleur with nouns, mieux with verbs.",
    francais: "bon → meilleur (jamais plus bon !), mauvais → pire. Et mieux est un adverbe avec les verbes : il travaille mieux. Attention : meilleur avec le nom, mieux avec le verbe.",
    examples: ["C'est le meilleur restaurant.", "Aujourd'hui, je vais mieux."],
  },
];

export interface ComparativeItem {
  id: string;
  /** sentence with ___ blank */
  prompt: string;
  answer: string;
  options: string[];
  adjectiveId?: string;
  darija: string;
  english: string;
  francais: string;
}

export const comparativeItems: ComparativeItem[] = [
  {
    id: "comp-plus-grand",
    prompt: "Paris est ___ grand que Lyon. (+)",
    answer: "plus",
    options: ["plus", "moins", "aussi", "très"],
    adjectiveId: "grand",
    darija: "plus + adjectif + que = kter men",
    english: "plus + adjective + que = more … than",
    francais: "plus + adjectif + que : Paris est plus grand que Lyon.",
  },
  {
    id: "comp-moins-cher",
    prompt: "Ce téléphone est ___ cher que l'autre. (−)",
    answer: "moins",
    options: ["moins", "plus", "aussi", "le plus"],
    adjectiveId: "cher",
    darija: "moins + adjectif + que = 9al men",
    english: "moins + adjective + que = less … than",
    francais: "moins + adjectif + que : moins cher que l'autre.",
  },
  {
    id: "comp-aussi-grande",
    prompt: "Elle est ___ grande que son frère. (=)",
    answer: "aussi",
    options: ["aussi", "plus", "moins", "très"],
    adjectiveId: "grand",
    darija: "aussi + adjectif + que = b7al b7al",
    english: "aussi + adjective + que = as … as",
    francais: "aussi + adjectif + que : elle est aussi grande que lui.",
  },
  {
    id: "comp-le-plus-grand",
    prompt: "C'est ___ grand parc de la ville. 🏆",
    answer: "le plus",
    options: ["le plus", "la plus", "plus", "les plus"],
    adjectiveId: "grand",
    darija: "superlatif masculin: le plus + adjectif",
    english: "masculine superlative: le plus + adjective",
    francais: "Superlatif masculin : le plus grand parc.",
  },
  {
    id: "comp-la-plus-belle",
    prompt: "C'est ___ belle ville de la région. 🏆",
    answer: "la plus",
    options: ["la plus", "le plus", "plus", "les plus"],
    adjectiveId: "beau",
    darija: "ville féminin, donc la plus. L'article kaytba3 l'ism!",
    english: "ville is feminine, so la plus. The article matches the noun!",
    francais: "Ville est féminin : la plus belle ville.",
  },
  {
    id: "comp-les-plus-cheres",
    prompt: "Ce sont ___ chères des chaussures. 🏆",
    answer: "les plus",
    options: ["les plus", "le plus", "la plus", "plus"],
    adjectiveId: "cher",
    darija: "pluriel: les plus + chères (féminin pluriel)",
    english: "plural: les plus + chères (feminine plural)",
    francais: "Pluriel : les plus chères.",
  },
  {
    id: "comp-meilleur",
    prompt: "Ce restaurant est ___ que l'autre. (bon +)",
    answer: "meilleur",
    options: ["meilleur", "plus bon", "mieux", "le bon"],
    adjectiveId: "meilleur",
    darija: "bon → meilleur. Ma kangolouch plus bon abadan!",
    english: "bon → meilleur. Never say plus bon!",
    francais: "bon → meilleur. On ne dit jamais plus bon !",
  },
  {
    id: "comp-meilleure",
    prompt: "C'est la ___ solution. (bon 🏆)",
    answer: "meilleure",
    options: ["meilleure", "meilleur", "plus bonne", "mieux"],
    adjectiveId: "meilleur",
    darija: "solution féminin: la meilleure",
    english: "solution is feminine: la meilleure",
    francais: "Solution est féminin : la meilleure solution.",
  },
  {
    id: "comp-pire",
    prompt: "Aujourd'hui, c'est ___ qu'hier. (mauvais +)",
    answer: "pire",
    options: ["pire", "plus mauvais", "mieux", "le mauvais"],
    adjectiveId: "pire",
    darija: "mauvais → pire (aswa2)",
    english: "mauvais → pire (worse)",
    francais: "mauvais → pire : c'est pire qu'hier.",
  },
  {
    id: "comp-mieux",
    prompt: "Après le repos, je vais ___. 💪",
    answer: "mieux",
    options: ["mieux", "meilleur", "plus bon", "le mieux bon"],
    darija: "mieux m3a les verbes: je vais mieux, il travaille mieux",
    english: "mieux goes with verbs: je vais mieux, il travaille mieux",
    francais: "Mieux va avec les verbes : je vais mieux.",
  },
  {
    id: "comp-plus-facile",
    prompt: "Cet exercice est ___ facile que l'autre. (+)",
    answer: "plus",
    options: ["plus", "moins", "aussi", "très"],
    adjectiveId: "facile",
    darija: "plus facile que = sahla kter men",
    english: "plus facile que = easier than",
    francais: "plus facile que l'autre.",
  },
  {
    id: "comp-moins-fatiguee",
    prompt: "Elle est ___ fatiguée qu'hier. (−)",
    answer: "moins",
    options: ["moins", "plus", "aussi", "le moins"],
    adjectiveId: "fatigue",
    darija: "moins fatiguée = 3ayyana 9al. W fatiguée b -e hit féminin!",
    english: "moins fatiguée = less tired. And fatiguée has -e because feminine!",
    francais: "moins fatiguée qu'hier — avec -e au féminin.",
  },
  {
    id: "comp-le-moins-cher",
    prompt: "C'est le ___ cher des trois téléphones. 🏆(−)",
    answer: "moins",
    options: ["moins", "plus", "aussi", "très"],
    adjectiveId: "cher",
    darija: "le moins cher = l'ar5as wa7ed f groupe",
    english: "le moins cher = the cheapest one in the group",
    francais: "le moins cher des trois : le plus petit prix.",
  },
  {
    id: "comp-aussi-rapide",
    prompt: "Ce train est ___ rapide que l'autre. (=)",
    answer: "aussi",
    options: ["aussi", "plus", "moins", "le plus"],
    adjectiveId: "rapide",
    darija: "aussi rapide que = nafs sor3a",
    english: "aussi rapide que = as fast as",
    francais: "aussi rapide que l'autre : même vitesse.",
  },
  {
    id: "comp-plus-jeune",
    prompt: "Mon frère est ___ jeune que moi. (+)",
    answer: "plus",
    options: ["plus", "moins", "aussi", "très"],
    adjectiveId: "jeune",
    darija: "plus jeune que = sghir 3liya f l3omr",
    english: "plus jeune que = younger than",
    francais: "plus jeune que moi.",
  },
  {
    id: "comp-la-moins-chere",
    prompt: "C'est la ___ chère des trois robes. 🏆(−)",
    answer: "moins",
    options: ["moins", "plus", "aussi", "très"],
    adjectiveId: "cher",
    darija: "la moins chère: robe féminin, donc la + moins + chère",
    english: "la moins chère: robe is feminine, so la + moins + chère",
    francais: "la moins chère des trois robes.",
  },
];

export const adjectiveById: Record<string, Adjective> = Object.fromEntries(
  adjectives.map((adj) => [adj.id, adj]),
);
