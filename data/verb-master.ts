import type { Tense } from "../lib/types";
import { PERSONS } from "./verbs";

/**
 * Verb Master — "Les verbes en 4 temps".
 *
 * 130+ essential verbs stored compactly; a generator derives the full
 * conjugation (présent / passé composé / futur simple / imparfait) from
 * family patterns plus explicit overrides for irregular verbs.
 *
 * Forms are always je / tu / il-elle / nous / vous / ils-elles, without the
 * subject pronoun (reflexive pronouns ARE included: "me lève", "me suis levé").
 * Passé composé agreement follows data/verbs.ts: masculine default, plural
 * participle (+s) for nous/ils with auxiliary être.
 */

export { PERSONS };
export type { Tense };

export type VerbFamilyId =
  | "er"
  | "er-changements"
  | "ir-finir"
  | "ir-partir"
  | "re"
  | "irreguliers"
  | "reflechis"
  | "etre-auxiliaire";

export type VerbForms = [string, string, string, string, string, string];
export type Auxiliary = "avoir" | "être";
/** Conjugation pattern, when the family alone does not imply it (maison d'être, réfléchis…). */
export type VerbPattern = "er" | "irFinir" | "irPartir" | "re";

export interface MasterVerb {
  id: string;
  infinitive: string;
  family: VerbFamilyId;
  auxiliary: Auxiliary;
  participle: string;
  /** Irregular futur stem, e.g. "ser" for être, "enverr" for envoyer. */
  futurStem?: string;
  /** Full présent override (base forms, no reflexive pronoun) for irregular / stem-change verbs. */
  presentForms?: VerbForms;
  pattern?: VerbPattern;
  reflexive: boolean;
  /** Infinitive without se/s' — the part that conjugates. */
  baseInfinitive: string;
  darija: string;
  english: string;
  /** Simple-French definition (français facile). */
  francais: string;
  /** Short complement that works in Hier/Aujourd'hui/Demain trio sentences ("" = none). */
  complement: string;
}

interface VerbExtra {
  futurStem?: string;
  presentForms?: VerbForms;
  pattern?: VerbPattern;
}

function slug(infinitive: string): string {
  return infinitive
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/['’]/g, "-")
    .replace(/\s+/g, "-");
}

function baseOf(infinitive: string): string {
  if (infinitive.startsWith("se ")) return infinitive.slice(3);
  if (infinitive.startsWith("s'")) return infinitive.slice(2);
  return infinitive;
}

/** Compact tuple builder: infinitive, family, auxiliary, participle, darija, english, français facile, complement, extra. */
function V(
  infinitive: string,
  family: VerbFamilyId,
  auxiliary: Auxiliary,
  participle: string,
  darija: string,
  english: string,
  francais: string,
  complement: string,
  extra: VerbExtra = {},
): MasterVerb {
  const baseInfinitive = baseOf(infinitive);
  return {
    id: slug(infinitive),
    infinitive,
    family,
    auxiliary,
    participle,
    futurStem: extra.futurStem,
    presentForms: extra.presentForms,
    pattern: extra.pattern,
    reflexive: baseInfinitive !== infinitive,
    baseInfinitive,
    darija,
    english,
    francais,
    complement,
  };
}

export const masterVerbs: MasterVerb[] = [
  /* ---------------- -ER réguliers (avoir) ---------------- */
  V("parler", "er", "avoir", "parlé", "hder", "to speak, to talk", "dire des mots, discuter avec quelqu'un", "français"),
  V("écouter", "er", "avoir", "écouté", "sma3 b intibah", "to listen", "entendre avec attention", "la musique"),
  V("regarder", "er", "avoir", "regardé", "chouf", "to watch, to look at", "voir avec les yeux", "la télévision"),
  V("travailler", "er", "avoir", "travaillé", "khdem", "to work", "faire un travail pour gagner de l'argent", "au restaurant"),
  V("habiter", "er", "avoir", "habité", "sken", "to live (in a place)", "vivre dans un lieu, une ville", "à Paris"),
  V("aimer", "er", "avoir", "aimé", "bgha / hbb", "to like, to love", "trouver bien, avoir de l'amour pour", "le café"),
  V("chercher", "er", "avoir", "cherché", "9elleb 3la", "to look for", "essayer de trouver quelque chose", "un travail"),
  V("donner", "er", "avoir", "donné", "3ta", "to give", "mettre quelque chose dans la main de quelqu'un", "un cadeau"),
  V("étudier", "er", "avoir", "étudié", "9ra / t3allem", "to study", "apprendre avec un livre ou un cours", "le français"),
  V("préparer", "er", "avoir", "préparé", "wajjed", "to prepare", "faire quelque chose avant, organiser", "le repas"),
  V("cuisiner", "er", "avoir", "cuisiné", "tayyeb", "to cook", "faire à manger", "un tajine"),
  V("livrer", "er", "avoir", "livré", "wassal", "to deliver", "apporter quelque chose chez quelqu'un", "une commande"),
  V("réparer", "er", "avoir", "réparé", "salla7", "to repair", "remettre en bon état", "mon vélo"),
  V("imprimer", "er", "avoir", "imprimé", "tba3", "to print", "mettre un document sur papier", "mon CV"),
  V("scanner", "er", "avoir", "scanné", "scanne / dakhel l'ordinateur", "to scan", "mettre un papier dans l'ordinateur", "mes documents"),
  V("économiser", "er", "avoir", "économisé", "jma3 lflos", "to save money", "garder de l'argent pour plus tard", "de l'argent"),
  V("dépenser", "er", "avoir", "dépensé", "sraf", "to spend", "utiliser de l'argent pour acheter", "trop d'argent"),
  V("emprunter", "er", "avoir", "emprunté", "tsallef", "to borrow", "prendre de l'argent et le rendre plus tard", "de l'argent"),
  V("rembourser", "er", "avoir", "remboursé", "rja3 lflos", "to pay back", "rendre l'argent emprunté", "mon ami"),
  V("louer", "er", "avoir", "loué", "kri", "to rent", "payer chaque mois pour un appartement", "un appartement"),
  V("signer", "er", "avoir", "signé", "signa", "to sign", "écrire son nom sur un papier officiel", "le contrat"),
  V("aider", "er", "avoir", "aidé", "3awen", "to help", "faire quelque chose pour quelqu'un", "mon ami"),
  V("demander", "er", "avoir", "demandé", "talab / sawwel", "to ask", "poser une question, vouloir savoir", "de l'aide"),
  V("trouver", "er", "avoir", "trouvé", "l9a", "to find", "voir quelque chose qu'on cherche", "un travail"),
  V("penser", "er", "avoir", "pensé", "fakkar", "to think", "avoir des idées dans la tête", "à ma famille"),
  V("jouer", "er", "avoir", "joué", "l3ab", "to play", "faire un jeu, s'amuser", "au football"),
  V("visiter", "er", "avoir", "visité", "zar", "to visit", "aller voir un lieu", "Paris"),
  V("inviter", "er", "avoir", "invité", "3rad 3la", "to invite", "demander à quelqu'un de venir", "mes amis"),
  V("rencontrer", "er", "avoir", "rencontré", "tla9a m3a", "to meet", "voir une personne, souvent la première fois", "un ami"),
  V("expliquer", "er", "avoir", "expliqué", "fassar", "to explain", "dire clairement pour faire comprendre", "le problème"),
  V("montrer", "er", "avoir", "montré", "warri", "to show", "faire voir quelque chose", "mon CV"),
  V("porter", "er", "avoir", "porté", "labs / hazz", "to wear, to carry", "avoir sur soi, tenir dans les bras", "un manteau"),
  V("gagner", "er", "avoir", "gagné", "rba7", "to earn, to win", "recevoir de l'argent, être le premier", "de l'argent"),
  V("téléphoner", "er", "avoir", "téléphoné", "3ayyet b téléphone", "to phone", "appeler avec un téléphone", "à ma mère"),
  V("marcher", "er", "avoir", "marché", "tmacha", "to walk", "aller à pied", "dans la rue"),
  V("nager", "er", "avoir", "nagé", "3oum", "to swim", "avancer dans l'eau", "à la piscine"),
  V("danser", "er", "avoir", "dansé", "chta7", "to dance", "bouger avec la musique", ""),
  V("chanter", "er", "avoir", "chanté", "ghanna", "to sing", "faire de la musique avec la voix", "une chanson"),
  V("oublier", "er", "avoir", "oublié", "nsa", "to forget", "ne plus se souvenir", "mes clés"),

  /* ---------------- -ER avec changements ---------------- */
  V("manger", "er-changements", "avoir", "mangé", "kla", "to eat", "mettre de la nourriture dans la bouche", "une pizza"),
  V("commencer", "er-changements", "avoir", "commencé", "bda", "to start, to begin", "faire le début de quelque chose", "le travail"),
  V("changer", "er-changements", "avoir", "changé", "baddel", "to change", "remplacer par autre chose, devenir différent", "de travail"),
  V("voyager", "er-changements", "avoir", "voyagé", "safr", "to travel", "aller loin, dans un autre lieu", "en train"),
  V("déménager", "er-changements", "avoir", "déménagé", "r7al / baddel dar", "to move house", "changer d'appartement ou de maison", "dans un nouvel appartement"),
  V("appeler", "er-changements", "avoir", "appelé", "3ayyet", "to call", "téléphoner, demander de venir", "le recruteur", {
    futurStem: "appeller",
    presentForms: ["appelle", "appelles", "appelle", "appelons", "appelez", "appellent"],
  }),
  V("acheter", "er-changements", "avoir", "acheté", "chra", "to buy", "donner de l'argent pour avoir quelque chose", "des courses", {
    futurStem: "achèter",
    presentForms: ["achète", "achètes", "achète", "achetons", "achetez", "achètent"],
  }),
  V("préférer", "er-changements", "avoir", "préféré", "faddel", "to prefer", "aimer plus une chose qu'une autre", "le thé", {
    presentForms: ["préfère", "préfères", "préfère", "préférons", "préférez", "préfèrent"],
  }),
  V("répéter", "er-changements", "avoir", "répété", "3awed", "to repeat", "dire encore une fois", "la phrase", {
    presentForms: ["répète", "répètes", "répète", "répétons", "répétez", "répètent"],
  }),
  V("payer", "er-changements", "avoir", "payé", "khallas", "to pay", "donner de l'argent pour quelque chose", "le loyer", {
    futurStem: "paier",
    presentForms: ["paie", "paies", "paie", "payons", "payez", "paient"],
  }),
  V("essayer", "er-changements", "avoir", "essayé", "jarrab", "to try", "tester, faire un effort pour réussir", "une nouvelle méthode", {
    futurStem: "essaier",
    presentForms: ["essaie", "essaies", "essaie", "essayons", "essayez", "essaient"],
  }),
  V("envoyer", "er-changements", "avoir", "envoyé", "sift", "to send", "faire partir quelque chose vers quelqu'un", "mon CV", {
    futurStem: "enverr",
    presentForms: ["envoie", "envoies", "envoie", "envoyons", "envoyez", "envoient"],
  }),
  V("nettoyer", "er-changements", "avoir", "nettoyé", "naddaf", "to clean", "enlever la saleté", "la cuisine", {
    futurStem: "nettoier",
    presentForms: ["nettoie", "nettoies", "nettoie", "nettoyons", "nettoyez", "nettoient"],
  }),
  V("jeter", "er-changements", "avoir", "jeté", "la7 / rmi", "to throw (away)", "mettre à la poubelle, lancer loin", "les poubelles", {
    futurStem: "jetter",
    presentForms: ["jette", "jettes", "jette", "jetons", "jetez", "jettent"],
  }),

  /* ---------------- -IR type finir ---------------- */
  V("finir", "ir-finir", "avoir", "fini", "kammel / sala", "to finish", "arriver à la fin de quelque chose", "le travail"),
  V("choisir", "ir-finir", "avoir", "choisi", "khtar", "to choose", "prendre une chose parmi plusieurs", "un plat"),
  V("remplir", "ir-finir", "avoir", "rempli", "3ammer", "to fill in", "mettre des informations dans un papier", "le formulaire"),
  V("réussir", "ir-finir", "avoir", "réussi", "nja7", "to succeed", "faire bien, avoir un bon résultat", "l'examen"),
  V("réfléchir", "ir-finir", "avoir", "réfléchi", "fakkar mzyan", "to think carefully", "penser longtemps avant de décider", "à mon avenir"),
  V("grandir", "ir-finir", "avoir", "grandi", "kbar", "to grow up", "devenir plus grand", ""),
  V("applaudir", "ir-finir", "avoir", "applaudi", "saffaq", "to applaud", "taper dans les mains pour dire bravo", "l'artiste"),
  V("obéir", "ir-finir", "avoir", "obéi", "sma3 lklam", "to obey", "faire ce qu'une personne demande", "à mon chef"),
  V("maigrir", "ir-finir", "avoir", "maigri", "d3af / n9as lwazn", "to lose weight", "devenir plus mince", ""),
  V("vieillir", "ir-finir", "avoir", "vieilli", "kbar f l3mor", "to grow old", "devenir plus vieux", ""),

  /* ---------------- -IR type partir ---------------- */
  V("dormir", "ir-partir", "avoir", "dormi", "n3es", "to sleep", "se reposer la nuit, les yeux fermés", "8 heures"),
  V("servir", "ir-partir", "avoir", "servi", "qaddem / khdem", "to serve", "apporter à manger ou à boire aux clients", "les clients"),
  V("sentir", "ir-partir", "avoir", "senti", "chamm / hass", "to smell, to feel", "recevoir une odeur, avoir une sensation", "bon"),
  V("mentir", "ir-partir", "avoir", "menti", "kdab", "to lie", "dire quelque chose qui n'est pas vrai", ""),
  V("courir", "ir-partir", "avoir", "couru", "jra", "to run", "aller très vite à pied", "dans le parc", {
    futurStem: "courr",
    presentForms: ["cours", "cours", "court", "courons", "courez", "courent"],
  }),
  V("fuir", "ir-partir", "avoir", "fui", "hrab", "to flee", "partir vite pour éviter un danger", "le danger", {
    presentForms: ["fuis", "fuis", "fuit", "fuyons", "fuyez", "fuient"],
  }),

  /* ---------------- -RE type attendre ---------------- */
  V("attendre", "re", "avoir", "attendu", "tsanna", "to wait", "rester jusqu'à l'arrivée de quelqu'un", "le bus"),
  V("répondre", "re", "avoir", "répondu", "jawb", "to answer", "dire quelque chose après une question", "au recruteur"),
  V("vendre", "re", "avoir", "vendu", "ba3", "to sell", "donner une chose contre de l'argent", "ma voiture"),
  V("perdre", "re", "avoir", "perdu", "dayya3 / khsar", "to lose", "ne plus avoir quelque chose", "mes clés"),
  V("entendre", "re", "avoir", "entendu", "sma3", "to hear", "recevoir un son avec les oreilles", "un bruit"),
  V("rendre", "re", "avoir", "rendu", "rja3 (chi haja)", "to give back", "donner à nouveau à la personne", "le livre"),
  V("défendre", "re", "avoir", "défendu", "dafa3 3la", "to defend", "protéger, dire pourquoi c'est bien", "mon idée"),
  V("dépendre", "re", "avoir", "dépendu", "kayt3alla9 b", "to depend", "être lié à quelque chose", "de mon travail"),

  /* ---------------- Irréguliers (les stars) ---------------- */
  V("être", "irreguliers", "avoir", "été", "koun (ana, nta…)", "to be", "exister, se trouver dans un état", "à la maison", {
    futurStem: "ser",
    presentForms: ["suis", "es", "est", "sommes", "êtes", "sont"],
  }),
  V("avoir", "irreguliers", "avoir", "eu", "3ndi (l'milk)", "to have", "posséder quelque chose", "un rendez-vous", {
    futurStem: "aur",
    presentForms: ["ai", "as", "a", "avons", "avez", "ont"],
  }),
  V("faire", "irreguliers", "avoir", "fait", "dar / swwb", "to do, to make", "réaliser une action, fabriquer", "les courses", {
    futurStem: "fer",
    presentForms: ["fais", "fais", "fait", "faisons", "faites", "font"],
  }),
  V("pouvoir", "irreguliers", "avoir", "pu", "9der", "can, to be able to", "avoir la possibilité de faire", "travailler", {
    futurStem: "pourr",
    presentForms: ["peux", "peux", "peut", "pouvons", "pouvez", "peuvent"],
  }),
  V("vouloir", "irreguliers", "avoir", "voulu", "bgha", "to want", "désirer quelque chose", "un café", {
    futurStem: "voudr",
    presentForms: ["veux", "veux", "veut", "voulons", "voulez", "veulent"],
  }),
  V("devoir", "irreguliers", "avoir", "dû", "khassni / wajib", "must, to have to", "être obligé de faire", "travailler", {
    futurStem: "devr",
    presentForms: ["dois", "dois", "doit", "devons", "devez", "doivent"],
  }),
  V("savoir", "irreguliers", "avoir", "su", "3ref (ma3louma)", "to know (a fact)", "avoir une information dans la tête", "la réponse", {
    futurStem: "saur",
    presentForms: ["sais", "sais", "sait", "savons", "savez", "savent"],
  }),
  V("connaître", "irreguliers", "avoir", "connu", "3ref (blasa / bnadem)", "to know (a person/place)", "avoir déjà vu une personne ou un lieu", "Paris", {
    futurStem: "connaîtr",
    presentForms: ["connais", "connais", "connaît", "connaissons", "connaissez", "connaissent"],
  }),
  V("prendre", "irreguliers", "avoir", "pris", "khed / khda", "to take", "mettre dans la main, utiliser un transport", "le métro", {
    presentForms: ["prends", "prends", "prend", "prenons", "prenez", "prennent"],
  }),
  V("apprendre", "irreguliers", "avoir", "appris", "t3allem", "to learn", "mettre de nouvelles choses dans la tête", "le français", {
    presentForms: ["apprends", "apprends", "apprend", "apprenons", "apprenez", "apprennent"],
  }),
  V("comprendre", "irreguliers", "avoir", "compris", "fhem", "to understand", "savoir le sens de quelque chose", "la question", {
    presentForms: ["comprends", "comprends", "comprend", "comprenons", "comprenez", "comprennent"],
  }),
  V("mettre", "irreguliers", "avoir", "mis", "hatt / dar (f blasa)", "to put", "poser quelque chose dans un lieu", "la table", {
    presentForms: ["mets", "mets", "met", "mettons", "mettez", "mettent"],
  }),
  V("dire", "irreguliers", "avoir", "dit", "gal", "to say, to tell", "parler, donner une information", "la vérité", {
    presentForms: ["dis", "dis", "dit", "disons", "dites", "disent"],
  }),
  V("voir", "irreguliers", "avoir", "vu", "chaf", "to see", "recevoir une image avec les yeux", "un film", {
    futurStem: "verr",
    presentForms: ["vois", "vois", "voit", "voyons", "voyez", "voient"],
  }),
  V("écrire", "irreguliers", "avoir", "écrit", "kteb", "to write", "mettre des mots sur papier ou écran", "un e-mail", {
    presentForms: ["écris", "écris", "écrit", "écrivons", "écrivez", "écrivent"],
  }),
  V("lire", "irreguliers", "avoir", "lu", "9ra (ktab)", "to read", "regarder des mots et comprendre", "un livre", {
    presentForms: ["lis", "lis", "lit", "lisons", "lisez", "lisent"],
  }),
  V("boire", "irreguliers", "avoir", "bu", "chreb", "to drink", "mettre un liquide dans la bouche", "un café", {
    presentForms: ["bois", "bois", "boit", "buvons", "buvez", "boivent"],
  }),
  V("recevoir", "irreguliers", "avoir", "reçu", "twassel b / jaah", "to receive", "avoir quelque chose qu'on nous envoie", "un e-mail", {
    futurStem: "recevr",
    presentForms: ["reçois", "reçois", "reçoit", "recevons", "recevez", "reçoivent"],
  }),
  V("tenir", "irreguliers", "avoir", "tenu", "chadd", "to hold", "garder dans la main", "la porte", {
    futurStem: "tiendr",
    presentForms: ["tiens", "tiens", "tient", "tenons", "tenez", "tiennent"],
  }),
  V("suivre", "irreguliers", "avoir", "suivi", "tba3", "to follow", "aller derrière quelqu'un, faire un cours", "un cours", {
    presentForms: ["suis", "suis", "suit", "suivons", "suivez", "suivent"],
  }),
  V("vivre", "irreguliers", "avoir", "vécu", "3ach", "to live", "exister, passer sa vie", "à Paris", {
    presentForms: ["vis", "vis", "vit", "vivons", "vivez", "vivent"],
  }),
  V("rire", "irreguliers", "avoir", "ri", "dha7k", "to laugh", "montrer qu'on est content ou amusé", "", {
    presentForms: ["ris", "ris", "rit", "rions", "riez", "rient"],
  }),
  V("conduire", "irreguliers", "avoir", "conduit", "soug", "to drive", "faire avancer une voiture", "la voiture", {
    presentForms: ["conduis", "conduis", "conduit", "conduisons", "conduisez", "conduisent"],
  }),
  V("ouvrir", "irreguliers", "avoir", "ouvert", "hel / fteh", "to open", "enlever ce qui ferme, laisser entrer", "la porte", {
    presentForms: ["ouvre", "ouvres", "ouvre", "ouvrons", "ouvrez", "ouvrent"],
  }),
  V("offrir", "irreguliers", "avoir", "offert", "hda / 3ta cadeau", "to offer, to give as a gift", "donner quelque chose gratuitement", "un cadeau", {
    presentForms: ["offre", "offres", "offre", "offrons", "offrez", "offrent"],
  }),

  /* ---------------- Réfléchis (être + me/te/se) ---------------- */
  V("se lever", "reflechis", "être", "levé", "fa9 / nad men lfraach", "to get up", "sortir du lit le matin", "à 7h", {
    futurStem: "lèver",
    presentForms: ["lève", "lèves", "lève", "levons", "levez", "lèvent"],
  }),
  V("se coucher", "reflechis", "être", "couché", "n3es / dkhel l frach", "to go to bed", "aller dans le lit pour dormir", "à 23h", { pattern: "er" }),
  V("se doucher", "reflechis", "être", "douché", "dawch", "to shower", "se laver sous l'eau", "", { pattern: "er" }),
  V("s'habiller", "reflechis", "être", "habillé", "labs", "to get dressed", "mettre ses vêtements", "vite", { pattern: "er" }),
  V("se promener", "reflechis", "être", "promené", "tmacha / tjawwal", "to go for a walk", "marcher pour le plaisir", "dans le parc", {
    futurStem: "promèner",
    presentForms: ["promène", "promènes", "promène", "promenons", "promenez", "promènent"],
  }),
  V("se réveiller", "reflechis", "être", "réveillé", "fa9", "to wake up", "ouvrir les yeux après le sommeil", "à 6h", { pattern: "er" }),
  V("se laver", "reflechis", "être", "lavé", "ghsal", "to wash (oneself)", "nettoyer son corps avec de l'eau", "les mains", { pattern: "er" }),
  V("se préparer", "reflechis", "être", "préparé", "wajjed rassou", "to get ready", "être prêt avant de partir", "pour le travail", { pattern: "er" }),
  V("se dépêcher", "reflechis", "être", "dépêché", "zrab", "to hurry", "aller vite, ne pas perdre de temps", "", { pattern: "er" }),
  V("s'appeler", "reflechis", "être", "appelé", "smiyti… (l'ism)", "to be called", "avoir comme nom", "", {
    futurStem: "appeller",
    presentForms: ["appelle", "appelles", "appelle", "appelons", "appelez", "appellent"],
  }),
  V("se reposer", "reflechis", "être", "reposé", "rta7", "to rest", "ne rien faire pour reprendre des forces", "", { pattern: "er" }),
  V("se souvenir", "reflechis", "être", "souvenu", "tfakkar", "to remember", "garder une chose dans la mémoire", "de mon enfance", {
    futurStem: "souviendr",
    presentForms: ["souviens", "souviens", "souvient", "souvenons", "souvenez", "souviennent"],
  }),

  /* ---------------- Maison d'être (auxiliaire être) ---------------- */
  V("aller", "etre-auxiliaire", "être", "allé", "mcha", "to go", "se déplacer vers un lieu", "au travail", {
    futurStem: "ir",
    presentForms: ["vais", "vas", "va", "allons", "allez", "vont"],
  }),
  V("venir", "etre-auxiliaire", "être", "venu", "ja", "to come", "arriver vers la personne qui parle", "ici", {
    futurStem: "viendr",
    presentForms: ["viens", "viens", "vient", "venons", "venez", "viennent"],
  }),
  V("arriver", "etre-auxiliaire", "être", "arrivé", "wsal", "to arrive", "être enfin au lieu voulu", "à la maison", { pattern: "er" }),
  V("partir", "etre-auxiliaire", "être", "parti", "mcha / ghader", "to leave", "quitter un lieu", "en voyage", { pattern: "irPartir" }),
  V("entrer", "etre-auxiliaire", "être", "entré", "dkhel", "to enter, to go in", "aller à l'intérieur", "dans la maison", { pattern: "er" }),
  V("sortir", "etre-auxiliaire", "être", "sorti", "khrej", "to go out", "aller à l'extérieur", "avec des amis", { pattern: "irPartir" }),
  V("monter", "etre-auxiliaire", "être", "monté", "tla3", "to go up, to climb", "aller plus haut", "au premier étage", { pattern: "er" }),
  V("descendre", "etre-auxiliaire", "être", "descendu", "nzel / hbat", "to go down", "aller plus bas", "dans la rue", { pattern: "re" }),
  V("rester", "etre-auxiliaire", "être", "resté", "b9a", "to stay", "ne pas partir, continuer au même lieu", "à la maison", { pattern: "er" }),
  V("tomber", "etre-auxiliaire", "être", "tombé", "ta7", "to fall", "aller vite vers le sol", "par terre", { pattern: "er" }),
  V("retourner", "etre-auxiliaire", "être", "retourné", "rja3", "to return, to go back", "aller encore au lieu d'avant", "chez moi", { pattern: "er" }),
  V("rentrer", "etre-auxiliaire", "être", "rentré", "rja3 l dar", "to go home, to come back in", "retourner à la maison", "à la maison", { pattern: "er" }),
  V("passer", "etre-auxiliaire", "être", "passé", "daz", "to pass, to go by", "traverser un lieu sans rester", "devant la boulangerie", { pattern: "er" }),
  V("revenir", "etre-auxiliaire", "être", "revenu", "rja3 (ja marra khra)", "to come back", "venir encore une fois", "à Paris", {
    futurStem: "reviendr",
    presentForms: ["reviens", "reviens", "revient", "revenons", "revenez", "reviennent"],
  }),
  V("devenir", "etre-auxiliaire", "être", "devenu", "wlla", "to become", "commencer à être différent", "chef", {
    futurStem: "deviendr",
    presentForms: ["deviens", "deviens", "devient", "devenons", "devenez", "deviennent"],
  }),
  V("mourir", "etre-auxiliaire", "être", "mort", "mat", "to die", "la fin de la vie", "", {
    futurStem: "mourr",
    presentForms: ["meurs", "meurs", "meurt", "mourons", "mourez", "meurent"],
  }),
  V("naître", "etre-auxiliaire", "être", "né", "tzad", "to be born", "le début de la vie, arriver au monde", "à Casablanca", {
    futurStem: "naîtr",
    presentForms: ["nais", "nais", "naît", "naissons", "naissez", "naissent"],
  }),
];

export const verbById: Record<string, MasterVerb> = Object.fromEntries(masterVerbs.map((v) => [v.id, v]));

/* ---------------- conjugation generator ---------------- */

const AVOIR_PRESENT: VerbForms = ["ai", "as", "a", "avons", "avez", "ont"];
const ETRE_PRESENT: VerbForms = ["suis", "es", "est", "sommes", "êtes", "sont"];
const FUTUR_ENDINGS = ["ai", "as", "a", "ons", "ez", "ont"] as const;
const IMPARFAIT_ENDINGS = ["ais", "ais", "ait", "ions", "iez", "aient"] as const;
const REFLEXIVE_PRONOUNS = ["me", "te", "se", "nous", "vous", "se"] as const;

function patternOf(verb: MasterVerb): VerbPattern {
  if (verb.pattern) return verb.pattern;
  switch (verb.family) {
    case "ir-finir":
      return "irFinir";
    case "ir-partir":
      return "irPartir";
    case "re":
      return "re";
    default:
      return "er";
  }
}

/** Base présent forms (no reflexive pronoun) from the family pattern. */
function regularPresent(verb: MasterVerb): VerbForms {
  const inf = verb.baseInfinitive;
  const pattern = patternOf(verb);
  if (pattern === "irFinir") {
    const stem = inf.slice(0, -2);
    return [`${stem}is`, `${stem}is`, `${stem}it`, `${stem}issons`, `${stem}issez`, `${stem}issent`];
  }
  if (pattern === "irPartir") {
    const singular = inf.slice(0, -3); // partir -> par-, dormir -> dor-
    const plural = inf.slice(0, -2); // part-, dorm-
    return [`${singular}s`, `${singular}s`, `${singular}t`, `${plural}ons`, `${plural}ez`, `${plural}ent`];
  }
  if (pattern === "re") {
    const stem = inf.slice(0, -2);
    return [`${stem}s`, `${stem}s`, stem, `${stem}ons`, `${stem}ez`, `${stem}ent`];
  }
  // -ER, with nous spelling: manger -> nous mangeons, commencer -> nous commençons
  const stem = inf.slice(0, -2);
  let nousStem = stem;
  if (stem.endsWith("g")) nousStem = `${stem}e`;
  else if (stem.endsWith("c")) nousStem = `${stem.slice(0, -1)}ç`;
  return [`${stem}e`, `${stem}es`, `${stem}e`, `${nousStem}ons`, `${stem}ez`, `${stem}ent`];
}

function basePresent(verb: MasterVerb): VerbForms {
  return verb.presentForms ?? regularPresent(verb);
}

const VOWEL_START = /^[aeiouyhàâäéèêëîïôöùûü]/i; // h muet included (habiter, s'habiller…)

/** "me" + "habille" -> "m'habille"; "me" + "lève" -> "me lève". */
function withReflexive(personIndex: number, form: string): string {
  const pronoun = REFLEXIVE_PRONOUNS[personIndex];
  if (pronoun.length === 2 && VOWEL_START.test(form)) return `${pronoun[0]}'${form}`;
  return `${pronoun} ${form}`;
}

function futurStemOf(verb: MasterVerb): string {
  if (verb.futurStem) return verb.futurStem;
  const inf = verb.baseInfinitive;
  return inf.endsWith("re") ? inf.slice(0, -1) : inf;
}

function participleFor(verb: MasterVerb, personIndex: number): string {
  // être agreement (masculine default): plural +s for nous / ils-elles.
  if (verb.auxiliary === "être" && (personIndex === 3 || personIndex === 5) && !/[sx]$/.test(verb.participle)) {
    return `${verb.participle}s`;
  }
  return verb.participle;
}

/**
 * Conjugate a verb in one tense. Returns 6 forms (je→ils/elles) without the
 * subject pronoun; reflexive pronouns are included.
 * e.g. conjugate(seLever, "passeCompose")[0] === "me suis levé"
 */
export function conjugate(verb: MasterVerb, tense: Tense): VerbForms {
  const present = basePresent(verb);
  let forms: VerbForms;
  if (tense === "present") {
    forms = present;
  } else if (tense === "futurSimple") {
    const stem = futurStemOf(verb);
    forms = FUTUR_ENDINGS.map((ending) => `${stem}${ending}`) as VerbForms;
  } else if (tense === "passeCompose") {
    const aux = verb.auxiliary === "être" ? ETRE_PRESENT : AVOIR_PRESENT;
    forms = aux.map((a, i) => `${a} ${participleFor(verb, i)}`) as VerbForms;
  } else {
    // imparfait: stem from nous présent (être is the exception: ét-)
    const stem = verb.baseInfinitive === "être" ? "ét" : present[3].replace(/ons$/, "");
    forms = IMPARFAIT_ENDINGS.map((ending) => {
      let s = stem;
      if (ending.startsWith("i")) {
        if (s.endsWith("ge")) s = s.slice(0, -1); // mangeons -> nous mangions
        else if (s.endsWith("ç")) s = `${s.slice(0, -1)}c`; // commençons -> nous commencions
      }
      return `${s}${ending}`;
    }) as VerbForms;
  }
  if (!verb.reflexive) return forms;
  return forms.map((form, i) => withReflexive(i, form)) as VerbForms;
}

/** All four tenses at once. */
export function conjugateAll(verb: MasterVerb): Record<Tense, VerbForms> {
  return {
    present: conjugate(verb, "present"),
    passeCompose: conjugate(verb, "passeCompose"),
    futurSimple: conjugate(verb, "futurSimple"),
    imparfait: conjugate(verb, "imparfait"),
  };
}

/* ---------------- B1/B2 tenses: conditionnel + subjonctif ---------------- */
export type ExtendedTense = Tense | "conditionnel" | "subjonctif";
export const EXTENDED_TENSE_LABELS: Record<ExtendedTense, { fr: string; darija: string; english: string; level: string }> = {
  present: { fr: "Présent", darija: "Daba", english: "Present", level: "A1" },
  passeCompose: { fr: "Passé composé", darija: "Hier, tsala", english: "Past (finished)", level: "A1" },
  futurSimple: { fr: "Futur simple", darija: "Demain", english: "Future", level: "A1" },
  imparfait: { fr: "Imparfait", darija: "Kent kan… / habitude", english: "Past habits/background", level: "A1→A2" },
  conditionnel: { fr: "Conditionnel", darija: "Ila… / b politesse (je voudrais)", english: "Conditional (would)", level: "B1" },
  subjonctif: { fr: "Subjonctif", darija: "Il faut que… / bghit que…", english: "Subjunctive (il faut que…)", level: "B2" },
};

/** Full subjonctif overrides for truly irregular verbs (base forms, no reflexive). */
const SUBJ_OVERRIDES: Record<string, VerbForms> = {
  "être": ["sois", "sois", "soit", "soyons", "soyez", "soient"],
  "avoir": ["aie", "aies", "ait", "ayons", "ayez", "aient"],
  "aller": ["aille", "ailles", "aille", "allions", "alliez", "aillent"],
  "faire": ["fasse", "fasses", "fasse", "fassions", "fassiez", "fassent"],
  "pouvoir": ["puisse", "puisses", "puisse", "puissions", "puissiez", "puissent"],
  "vouloir": ["veuille", "veuilles", "veuille", "voulions", "vouliez", "veuillent"],
  "savoir": ["sache", "saches", "sache", "sachions", "sachiez", "sachent"],
  "falloir": ["faille", "failles", "faille", "faillions", "failliez", "faillent"],
  "pleuvoir": ["pleuve", "pleuves", "pleuve", "pleuvions", "pleuviez", "pleuvent"],
  "valoir": ["vaille", "vailles", "vaille", "valions", "valiez", "vaillent"],
};

function subjonctifForms(verb: MasterVerb): VerbForms {
  const override = SUBJ_OVERRIDES[verb.baseInfinitive];
  if (override) return override;
  const present = basePresent(verb);
  // stem from ils/elles présent minus -ent (ils parlent -> parl-, ils finissent -> finiss-)
  const stem = present[5].replace(/ent$/, "");
  // nous/vous from imparfait stem (nous présent minus -ons), with spelling fixes
  let nousStem = verb.baseInfinitive === "être" ? "soy" : present[3].replace(/ons$/, "");
  if (nousStem.endsWith("ge")) nousStem = nousStem.slice(0, -1);
  else if (nousStem.endsWith("ç")) nousStem = `${nousStem.slice(0, -1)}c`;
  return [`${stem}e`, `${stem}es`, `${stem}e`, `${nousStem}ions`, `${nousStem}iez`, `${stem}ent`];
}

/** Conjugate in any of the 6 tenses (4 core + conditionnel B1 + subjonctif B2). */
export function conjugateExtended(verb: MasterVerb, tense: ExtendedTense): VerbForms {
  if (tense !== "conditionnel" && tense !== "subjonctif") return conjugate(verb, tense);
  let forms: VerbForms;
  if (tense === "conditionnel") {
    const stem = futurStemOf(verb);
    forms = IMPARFAIT_ENDINGS.map((ending) => `${stem}${ending}`) as VerbForms;
  } else {
    forms = subjonctifForms(verb);
  }
  if (!verb.reflexive) return forms;
  return forms.map((form, i) => withReflexive(i, form)) as VerbForms;
}

/** Which parts of this verb must be learned by heart (for highlighting). */
export function irregularParts(verb: MasterVerb): { present: boolean; participle: boolean; futurStem: boolean } {
  const inf = verb.baseInfinitive;
  const regularParticiple = inf.endsWith("er")
    ? `${inf.slice(0, -2)}é`
    : inf.endsWith("ir")
      ? `${inf.slice(0, -2)}i`
      : inf.endsWith("re")
        ? `${inf.slice(0, -2)}u`
        : "";
  return {
    present: !!verb.presentForms,
    participle: verb.participle !== regularParticiple,
    futurStem: !!verb.futurStem,
  };
}

export function isIrregular(verb: MasterVerb): boolean {
  const p = irregularParts(verb);
  return p.present || p.participle || p.futurStem;
}

/* ---------------- trio sentences ---------------- */

const SUBJECTS = ["je", "tu", "il", "nous", "vous", "ils"] as const;

/** "je" + "ai parlé" -> "j'ai parlé"; "je" + "me suis levé" -> "je me suis levé". */
export function withSubject(personIndex: number, form: string): string {
  const subject = SUBJECTS[personIndex];
  if (subject === "je" && VOWEL_START.test(form)) return `j'${form}`;
  return `${subject} ${form}`;
}

/** One full sentence: subject + form + complement, e.g. "je me suis levé à 7h". */
export function sentenceFor(verb: MasterVerb, tense: Tense, personIndex = 0): string {
  const form = conjugate(verb, tense)[personIndex];
  const core = withSubject(personIndex, form);
  return verb.complement ? `${core} ${verb.complement}` : core;
}

export interface TrioSentence {
  tense: Tense;
  marker: string; // Avant / Hier / Aujourd'hui / Demain
  sentence: string; // full sentence with marker and final period
}

/**
 * The 4 core tenses for one person (default je; pass 1 for tu, 3 for nous):
 * Avant, chaque jour, je mangeais… / Hier, j'ai mangé… / Aujourd'hui, je mange… / Demain, je mangerai…
 * Imparfait = background/habit in the past; passé composé = finished action.
 */
export function trioSentences(verb: MasterVerb, personIndex = 0): TrioSentence[] {
  const rows: { tense: Tense; marker: string }[] = [
    { tense: "imparfait", marker: "Avant, chaque jour" },
    { tense: "passeCompose", marker: "Hier" },
    { tense: "present", marker: "Aujourd'hui" },
    { tense: "futurSimple", marker: "Demain" },
  ];
  return rows.map(({ tense, marker }) => ({
    tense,
    marker,
    sentence: `${marker}, ${sentenceFor(verb, tense, personIndex)}.`,
  }));
}

/** Alias emphasising the person argument (tu = 1, nous = 3). */
export const trioForPerson = trioSentences;

/* ---------------- families ---------------- */

export interface FamilyPatternRow {
  person: string;
  present: string;
  passeCompose: string;
  futurSimple: string;
  imparfait: string;
}

export interface VerbFamily {
  id: VerbFamilyId;
  titleFr: string;
  emoji: string;
  color: string;
  exampleVerbId: string;
  patternDarija: string;
  patternEnglish: string;
  patternFrancais: string;
  trickDarija: string;
  trickEnglish: string;
  trickFrancais: string;
  /** 4-tense table of the example verb (je/tu/il/nous/vous/ils). */
  pattern: FamilyPatternRow[];
}

type RawFamily = Omit<VerbFamily, "pattern">;

const RAW_FAMILIES: RawFamily[] = [
  {
    id: "er",
    titleFr: "Les verbes en -ER",
    emoji: "🟢",
    color: "#178A4C",
    exampleVerbId: "parler",
    patternDarija: "Présent: -e, -es, -e, -ons, -ez, -ent. Passé composé: avoir + participe en -é (j'ai parlé). Futur: infinitif + -ai, -as, -a, -ons, -ez, -ont (je parlerai).",
    patternEnglish: "Present: -e, -es, -e, -ons, -ez, -ent. Passé composé: avoir + participle in -é (j'ai parlé). Future: infinitive + -ai, -as, -a, -ons, -ez, -ont (je parlerai).",
    patternFrancais: "Présent : -e, -es, -e, -ons, -ez, -ent. Passé composé : avoir + participe en -é (j'ai parlé). Futur : infinitif + -ai, -as, -a, -ons, -ez, -ont (je parlerai).",
    trickDarija: "Akbar famille w ashal wa7da! Ila 3refti parler, 3refti 100 verbe. Ghir beddel lbedya, lkhwatim dayman nafs-hom.",
    trickEnglish: "The biggest and easiest family! If you know parler, you know 100 verbs. Only the beginning changes — the endings never do.",
    trickFrancais: "La famille la plus grande et la plus facile ! Si tu connais parler, tu connais 100 verbes. Seul le début change, les fins sont toujours les mêmes.",
  },
  {
    id: "er-changements",
    titleFr: "-ER avec changements",
    emoji: "🦎",
    color: "#12809A",
    exampleVerbId: "appeler",
    patternDarija: "Bhal -ER, walakin lbedya katbeddel: appeler → j'appelle (double l), acheter → j'achète (è), payer → je paie (y→i). Manger/commencer: nous mangeons, nous commençons (e w ç bach nb9aw n9raw g w c bhal lbedya). Futur kaytbeddel hta houwa: j'appellerai, j'achèterai, j'enverrai (envoyer irrégulier!).",
    patternEnglish: "Like -ER, but the stem changes: appeler → j'appelle (double l), acheter → j'achète (è), payer → je paie (y→i). Manger/commencer keep their sound with nous: nous mangeons, nous commençons. The future stem changes too: j'appellerai, j'achèterai, j'enverrai (envoyer is irregular!).",
    patternFrancais: "Comme les -ER, mais le début change : appeler → j'appelle (double l), acheter → j'achète (è), payer → je paie (y→i). Manger/commencer gardent le même son avec nous : nous mangeons, nous commençons. Le futur change aussi : j'appellerai, j'achèterai, j'enverrai (envoyer est irrégulier !).",
    trickDarija: "Lbedya katbeddel ghir m3a je/tu/il/ils (lbotte: je, tu, il, ils). Nous w vous kayb9aw bhal l'infinitif: nous appelons, nous achetons. Fekker f « botte » 🥾!",
    trickEnglish: "The stem changes only for je/tu/il/ils — the 'boot' shape 🥾. Nous and vous stay like the infinitive: nous appelons, nous achetons.",
    trickFrancais: "Le début change seulement pour je/tu/il/ils : c'est la forme d'une botte 🥾. Nous et vous restent comme l'infinitif : nous appelons, nous achetons.",
  },
  {
    id: "ir-finir",
    titleFr: "-IR type finir",
    emoji: "🔵",
    color: "#4361EE",
    exampleVerbId: "finir",
    patternDarija: "Présent: -is, -is, -it, -issons, -issez, -issent (l « -iss- » howa l3alama!). Passé composé: avoir + -i (j'ai fini). Futur: infinitif + khwatim (je finirai).",
    patternEnglish: "Present: -is, -is, -it, -issons, -issez, -issent (the '-iss-' is the sign!). Passé composé: avoir + -i (j'ai fini). Future: infinitive + endings (je finirai).",
    patternFrancais: "Présent : -is, -is, -it, -issons, -issez, -issent (le « -iss- » est le signe !). Passé composé : avoir + -i (j'ai fini). Futur : infinitif + fins (je finirai).",
    trickDarija: "Sma3ti « -iss- » m3a nous? Hadak finir-type: nous finissons, nous choisissons. Ma kaynach -iss-? Rah machi men had famille (dormir → nous dormons).",
    trickEnglish: "Hear '-iss-' with nous? That's the finir type: nous finissons, nous choisissons. No -iss-? Different family (dormir → nous dormons).",
    trickFrancais: "Tu entends « -iss- » avec nous ? C'est le type finir : nous finissons, nous choisissons. Pas de -iss- ? Autre famille (dormir → nous dormons).",
  },
  {
    id: "ir-partir",
    titleFr: "-IR type partir",
    emoji: "🟣",
    color: "#7C5CBF",
    exampleVerbId: "dormir",
    patternDarija: "Présent: l7arf l'akhir dyal lbedya kayti7 m3a je/tu/il: je dors, tu sers, il sent — walakin nous dormons, vous servez. Passé composé: avoir + -i (j'ai dormi), courir → couru. Futur: infinitif + khwatim, courir → je courrai.",
    patternEnglish: "Present: the last stem letter drops for je/tu/il: je dors, tu sers, il sent — but nous dormons, vous servez. Passé composé: avoir + -i (j'ai dormi), courir → couru. Future: infinitive + endings, courir → je courrai.",
    patternFrancais: "Présent : la dernière lettre du début tombe pour je/tu/il : je dors, tu sers, il sent — mais nous dormons, vous servez. Passé composé : avoir + -i (j'ai dormi), courir → couru. Futur : infinitif + fins, courir → je courrai.",
    trickDarija: "Fekker: « je dors » 9sira, « nous dormons » twila. Lbedya l9sira l je/tu/il, w lkamla l nous/vous/ils.",
    trickEnglish: "Think short/long: 'je dors' is short, 'nous dormons' is long. Short stem for je/tu/il, full stem for nous/vous/ils.",
    trickFrancais: "Pense court/long : « je dors » est court, « nous dormons » est long. Début court pour je/tu/il, début complet pour nous/vous/ils.",
  },
  {
    id: "re",
    titleFr: "-RE type attendre",
    emoji: "🟠",
    color: "#C75B12",
    exampleVerbId: "attendre",
    patternDarija: "Présent: -s, -s, (walo!), -ons, -ez, -ent: j'attends, tu attends, il attend. Passé composé: avoir + -u (j'ai attendu). Futur: n7aydou l « e » w nzidou lkhwatim: j'attendrai.",
    patternEnglish: "Present: -s, -s, (nothing!), -ons, -ez, -ent: j'attends, tu attends, il attend. Passé composé: avoir + -u (j'ai attendu). Future: drop the final -e, add endings: j'attendrai.",
    patternFrancais: "Présent : -s, -s, (rien !), -ons, -ez, -ent : j'attends, tu attends, il attend. Passé composé : avoir + -u (j'ai attendu). Futur : on enlève le « e » final et on ajoute les fins : j'attendrai.",
    trickDarija: "Il/elle ma 3ndo walo f lakher: il attend, il répond, il vend. W lparticipe dayman -u: attendu, répondu, vendu, perdu.",
    trickEnglish: "Il/elle gets NOTHING at the end: il attend, il répond, il vend. And the participle is always -u: attendu, répondu, vendu, perdu.",
    trickFrancais: "Il/elle n'a RIEN à la fin : il attend, il répond, il vend. Et le participe est toujours en -u : attendu, répondu, vendu, perdu.",
  },
  {
    id: "irreguliers",
    titleFr: "Les irréguliers ⭐",
    emoji: "⭐",
    color: "#C2187A",
    exampleVerbId: "faire",
    patternDarija: "Ma kaynch 9a3ida wa7da: kol verbe 3ndo 3 ajza2 khasshom yt7afdou: présent (je fais), participe (fait), racine dyal futur (je ferai). Lkhwatim dyal futur w passé composé kayb9aw nafs-hom!",
    patternEnglish: "No single rule: each verb has 3 parts to memorise — present (je fais), participle (fait), future stem (je ferai). The future endings and passé composé structure stay the same!",
    patternFrancais: "Pas de règle unique : chaque verbe a 3 parties à apprendre — le présent (je fais), le participe (fait), le début du futur (je ferai). Les fins du futur et le passé composé restent les mêmes !",
    trickDarija: "T3allemhom b « 3 ajza2 »: faire = je fais / j'ai fait / je ferai. Golhom b ssout 3 marrat, w ghadi yb9aw. Hado homa akter verbes kaytsta3mlou!",
    trickEnglish: "Learn them as a trio of 3 parts: faire = je fais / j'ai fait / je ferai. Say the trio out loud 3 times and it sticks. These are the most-used verbs of all!",
    trickFrancais: "Apprends-les en 3 parties : faire = je fais / j'ai fait / je ferai. Dis les 3 à voix haute 3 fois, et ça reste. Ce sont les verbes les plus utilisés !",
  },
  {
    id: "reflechis",
    titleFr: "Les verbes réfléchis",
    emoji: "🪞",
    color: "#0F766E",
    exampleVerbId: "se-lever",
    patternDarija: "Dayman kayn pronom 9bel lverbe: je me lève, tu te lèves, il se lève, nous nous levons, vous vous levez, ils se lèvent. Passé composé dayman b être: je me suis levé. 9bel voyelle: je m'habille, tu t'es levé.",
    patternEnglish: "Always a pronoun before the verb: je me lève, tu te lèves, il se lève, nous nous levons, vous vous levez, ils se lèvent. Passé composé always uses être: je me suis levé. Before a vowel: je m'habille, tu t'es levé.",
    patternFrancais: "Toujours un petit mot avant le verbe : je me lève, tu te lèves, il se lève, nous nous levons, vous vous levez, ils se lèvent. Passé composé toujours avec être : je me suis levé. Devant une voyelle : je m'habille, tu t'es levé.",
    trickDarija: "L'action katrja3 3la rassk bhal lmr aya 🪞: ana kanfaya9 rassi = je me lève. W passé composé dayman être, bla ma tfakkar!",
    trickEnglish: "The action bounces back on yourself, like a mirror 🪞: I wake MYSELF = je me lève. And the passé composé is always être — no thinking needed!",
    trickFrancais: "L'action revient sur toi, comme un miroir 🪞 : je réveille MOI-MÊME = je me lève. Et le passé composé est toujours avec être, sans réfléchir !",
  },
  {
    id: "etre-auxiliaire",
    titleFr: "La maison d'être 🏠",
    emoji: "🏠",
    color: "#E63946",
    exampleVerbId: "aller",
    patternDarija: "Had les verbes dyal l7araka w lbedya/lnihaya kaykhdou être f passé composé: je suis allé, je suis venu, je suis parti… Lparticipe kaytbeddel m3a nous/ils: nous sommes allés. (Monter/descendre/passer/sortir m3a objet kaykhdou avoir: j'ai passé un bon week-end.)",
    patternEnglish: "These movement and beginning/end verbs take être in the passé composé: je suis allé, je suis venu, je suis parti… The participle agrees with nous/ils: nous sommes allés. (Monter/descendre/passer/sortir with a direct object take avoir: j'ai passé un bon week-end.)",
    patternFrancais: "Ces verbes de mouvement et de début/fin prennent être au passé composé : je suis allé, je suis venu, je suis parti… Le participe change avec nous/ils : nous sommes allés. (Monter/descendre/passer/sortir avec un objet prennent avoir : j'ai passé un bon week-end.)",
    trickDarija: "Tkhayyal dar 🏠: kadkhel (entrer), katkhrej (sortir), katla3 (monter), katnzel (descendre), katb9a (rester), katouled (naître) w katmout (mourir) fiha. Kolhom b être!",
    trickEnglish: "Picture a house 🏠: you enter (entrer), leave (sortir), go up (monter), go down (descendre), stay (rester), are born (naître) and die (mourir) in it. All with être!",
    trickFrancais: "Imagine une maison 🏠 : tu entres (entrer), tu sors (sortir), tu montes (monter), tu descends (descendre), tu restes (rester), tu nais (naître) et tu meurs (mourir) dedans. Tous avec être !",
  },
];

export const verbFamilies: VerbFamily[] = RAW_FAMILIES.map((family) => {
  const example = verbById[family.exampleVerbId];
  const present = conjugate(example, "present");
  const passeCompose = conjugate(example, "passeCompose");
  const futurSimple = conjugate(example, "futurSimple");
  return {
    ...family,
    pattern: PERSONS.map((person, i) => ({
      person,
      present: present[i],
      passeCompose: passeCompose[i],
      futurSimple: futurSimple[i],
      imparfait: conjugate(example, "imparfait")[i],
    })),
  };
});

export const familyById: Record<VerbFamilyId, VerbFamily> = Object.fromEntries(
  verbFamilies.map((f) => [f.id, f]),
) as Record<VerbFamilyId, VerbFamily>;

export function verbsInFamily(familyId: VerbFamilyId): MasterVerb[] {
  return masterVerbs.filter((v) => v.family === familyId);
}

/* ---------------- conversation prompts ---------------- */

export interface ConversationPrompt {
  id: string;
  questionFr: string;
  darija: string;
  english: string;
  /** Simple-French explanation of the question. */
  francais: string;
  targetTense: Tense;
  /** Suggested verb ids from masterVerbs. */
  verbIds: string[];
  /** Keyword groups: every group should match (any alternative inside a group). Accent/apostrophe tolerant. */
  keywords: string[][];
  modelAnswer: string;
  hintDarija: string;
  hintEnglish: string;
  hintFrancais: string;
}

export const conversationPrompts: ConversationPrompt[] = [
  {
    id: "hier-fait",
    questionFr: "Qu'est-ce que tu as fait hier ?",
    darija: "Chno derti lbar7?",
    english: "What did you do yesterday?",
    francais: "Raconte ta journée d'hier, au passé composé.",
    targetTense: "passeCompose",
    verbIds: ["travailler", "aller", "faire", "rester"],
    keywords: [["hier"], ["j'ai", "je suis"], ["travaillé", "allé", "fait", "resté", "mangé", "dormi", "cherché"]],
    modelAnswer: "Hier, j'ai travaillé au restaurant et je suis rentré à la maison à 22h.",
    hintDarija: "Bda b « Hier, j'ai… » wla « Hier, je suis… »",
    hintEnglish: "Start with 'Hier, j'ai…' or 'Hier, je suis…'",
    hintFrancais: "Commence par « Hier, j'ai… » ou « Hier, je suis… »",
  },
  {
    id: "aujourdhui-fais",
    questionFr: "Qu'est-ce que tu fais aujourd'hui ?",
    darija: "Chno katdir lyoum?",
    english: "What are you doing today?",
    francais: "Raconte ta journée d'aujourd'hui, au présent.",
    targetTense: "present",
    verbIds: ["travailler", "chercher", "etudier", "preparer"],
    keywords: [["aujourd'hui", "aujourdhui"], ["je"], ["travaille", "cherche", "étudie", "prépare", "reste", "vais"]],
    modelAnswer: "Aujourd'hui, je cherche un travail et j'étudie le français.",
    hintDarija: "Bda b « Aujourd'hui, je… » b présent",
    hintEnglish: "Start with 'Aujourd'hui, je…' in the present",
    hintFrancais: "Commence par « Aujourd'hui, je… » au présent",
  },
  {
    id: "demain-feras",
    questionFr: "Qu'est-ce que tu feras demain ?",
    darija: "Chno ghadi tdir ghadda? (b futur simple)",
    english: "What will you do tomorrow?",
    francais: "Raconte demain, au futur simple : je ferai, j'irai…",
    targetTense: "futurSimple",
    verbIds: ["aller", "travailler", "appeler", "envoyer"],
    keywords: [["demain"], ["je", "j'"], ["irai", "travaillerai", "appellerai", "enverrai", "ferai", "resterai", "chercherai"]],
    modelAnswer: "Demain, j'irai au travail et j'appellerai le recruteur.",
    hintDarija: "Bda b « Demain, je… » w khwatim -ai",
    hintEnglish: "Start with 'Demain, je…' and an -ai ending",
    hintFrancais: "Commence par « Demain, je… » avec une fin en -ai",
  },
  {
    id: "cv-envoye",
    questionFr: "Tu as envoyé ton CV ?",
    darija: "Sifetti CV dyalek?",
    english: "Have you sent your CV?",
    francais: "Réponds au passé composé : j'ai envoyé… / je n'ai pas encore envoyé…",
    targetTense: "passeCompose",
    verbIds: ["envoyer", "imprimer", "preparer"],
    keywords: [["j'ai", "je n'ai pas", "pas encore"], ["envoyé", "imprimé", "préparé"], ["cv"]],
    modelAnswer: "Oui, j'ai envoyé mon CV hier. J'attends la réponse du recruteur.",
    hintDarija: "« Oui, j'ai envoyé mon CV… »",
    hintEnglish: "'Oui, j'ai envoyé mon CV…'",
    hintFrancais: "« Oui, j'ai envoyé mon CV… »",
  },
  {
    id: "travail-hier",
    questionFr: "Tu as travaillé hier ? Raconte !",
    darija: "Khdemti lbar7? 3awed liya!",
    english: "Did you work yesterday? Tell me about it!",
    francais: "Raconte ton travail d'hier, au passé composé.",
    targetTense: "passeCompose",
    verbIds: ["travailler", "servir", "nettoyer", "preparer"],
    keywords: [["hier"], ["j'ai"], ["travaillé", "servi", "nettoyé", "préparé", "cuisiné"]],
    modelAnswer: "Hier, j'ai travaillé au restaurant. J'ai servi les clients et j'ai nettoyé la cuisine.",
    hintDarija: "« Hier, j'ai travaillé… J'ai servi… »",
    hintEnglish: "'Hier, j'ai travaillé… J'ai servi…'",
    hintFrancais: "« Hier, j'ai travaillé… J'ai servi… »",
  },
  {
    id: "travail-demain",
    questionFr: "Tu travailleras demain ?",
    darija: "Ghadi tkhdem ghadda?",
    english: "Will you work tomorrow?",
    francais: "Réponds au futur simple : je travaillerai… / je ne travaillerai pas…",
    targetTense: "futurSimple",
    verbIds: ["travailler", "rester", "aller"],
    keywords: [["demain"], ["je", "j'"], ["travaillerai", "resterai", "irai", "ne travaillerai pas"]],
    modelAnswer: "Oui, demain je travaillerai au restaurant de 9h à 17h.",
    hintDarija: "« Demain, je travaillerai… »",
    hintEnglish: "'Demain, je travaillerai…'",
    hintFrancais: "« Demain, je travaillerai… »",
  },
  {
    id: "heure-lever",
    questionFr: "À quelle heure tu te lèves le matin ?",
    darija: "F ay sa3a katfi9 f sba7?",
    english: "What time do you get up in the morning?",
    francais: "Réponds au présent avec se lever : je me lève à…",
    targetTense: "present",
    verbIds: ["se-lever", "se-reveiller", "se-doucher"],
    keywords: [["je me"], ["lève", "réveille"], ["à", "h"]],
    modelAnswer: "Je me lève à 7h. Je me douche et je me prépare pour le travail.",
    hintDarija: "« Je me lève à 7h » — ma tnsach « me »!",
    hintEnglish: "'Je me lève à 7h' — don't forget 'me'!",
    hintFrancais: "« Je me lève à 7h » — n'oublie pas « me » !",
  },
  {
    id: "weekend-passe",
    questionFr: "Qu'est-ce que tu as fait ce week-end ?",
    darija: "Chno derti f had lweek-end?",
    english: "What did you do this weekend?",
    francais: "Raconte ton week-end au passé composé : je suis allé…, j'ai vu…",
    targetTense: "passeCompose",
    verbIds: ["aller", "sortir", "voir", "rester"],
    keywords: [["week-end", "weekend"], ["je suis", "j'ai"], ["allé", "sorti", "vu", "resté", "mangé", "rencontré"]],
    modelAnswer: "Ce week-end, je suis allé au parc avec des amis et j'ai mangé une pizza.",
    hintDarija: "« Ce week-end, je suis allé… »",
    hintEnglish: "'Ce week-end, je suis allé…'",
    hintFrancais: "« Ce week-end, je suis allé… »",
  },
  {
    id: "courses-demain",
    questionFr: "Qu'est-ce que tu achèteras demain ?",
    darija: "Chno ghadi tchri ghadda?",
    english: "What will you buy tomorrow?",
    francais: "Réponds au futur : j'achèterai… (attention : acheter → j'achèterai)",
    targetTense: "futurSimple",
    verbIds: ["acheter", "aller", "payer"],
    keywords: [["demain"], ["j'achèterai", "je achèterai", "j'irai"], ["courses", "pain", "lait", "fruits", "légumes", "café"]],
    modelAnswer: "Demain, j'achèterai des courses : du pain, du lait et des fruits.",
    hintDarija: "« Demain, j'achèterai… » b è!",
    hintEnglish: "'Demain, j'achèterai…' with è!",
    hintFrancais: "« Demain, j'achèterai… » avec è !",
  },
  {
    id: "recruteur-appele",
    questionFr: "Tu as appelé le recruteur ?",
    darija: "3ayyetti l recruteur?",
    english: "Have you called the recruiter?",
    francais: "Réponds au passé composé : j'ai appelé… / j'appellerai demain.",
    targetTense: "passeCompose",
    verbIds: ["appeler", "telephoner", "repondre"],
    keywords: [["j'ai", "je n'ai pas", "pas encore", "j'appellerai"], ["appelé", "téléphoné", "appellerai"], ["recruteur", "agence"]],
    modelAnswer: "Oui, j'ai appelé le recruteur hier. Il m'a dit d'envoyer mon CV.",
    hintDarija: "« Oui, j'ai appelé le recruteur… »",
    hintEnglish: "'Oui, j'ai appelé le recruteur…'",
    hintFrancais: "« Oui, j'ai appelé le recruteur… »",
  },
  {
    id: "loyer-paye",
    questionFr: "Tu as payé le loyer ce mois-ci ?",
    darija: "Khallesti lkera had chhar?",
    english: "Have you paid the rent this month?",
    francais: "Réponds au passé composé : j'ai payé… / je paierai demain.",
    targetTense: "passeCompose",
    verbIds: ["payer", "louer", "economiser"],
    keywords: [["j'ai", "je n'ai pas", "je paierai", "pas encore"], ["payé", "paierai"], ["loyer"]],
    modelAnswer: "Oui, j'ai payé le loyer hier. C'est cher, mais j'économise de l'argent.",
    hintDarija: "« Oui, j'ai payé le loyer… »",
    hintEnglish: "'Oui, j'ai payé le loyer…'",
    hintFrancais: "« Oui, j'ai payé le loyer… »",
  },
  {
    id: "repas-prepare",
    questionFr: "Qu'est-ce que tu prépares à manger aujourd'hui ?",
    darija: "Chno katwajjed l lmakla lyoum?",
    english: "What are you cooking today?",
    francais: "Réponds au présent : je prépare…, je cuisine…",
    targetTense: "present",
    verbIds: ["preparer", "cuisiner", "manger"],
    keywords: [["aujourd'hui", "aujourdhui", "je"], ["prépare", "cuisine", "mange"], ["tajine", "pizza", "pâtes", "riz", "soupe", "salade", "repas"]],
    modelAnswer: "Aujourd'hui, je prépare un tajine. Je cuisine pour mes amis.",
    hintDarija: "« Aujourd'hui, je prépare… »",
    hintEnglish: "'Aujourd'hui, je prépare…'",
    hintFrancais: "« Aujourd'hui, je prépare… »",
  },
  {
    id: "voyage-futur",
    questionFr: "Où est-ce que tu iras en vacances ?",
    darija: "Fin ghadi tmchi f l3otla?",
    english: "Where will you go on holiday?",
    francais: "Réponds au futur : j'irai… (aller → j'irai, irrégulier !)",
    targetTense: "futurSimple",
    verbIds: ["aller", "voyager", "visiter"],
    keywords: [["j'irai", "je irai", "je voyagerai", "je visiterai"], ["maroc", "paris", "casablanca", "mer", "montagne", "famille", "vacances"]],
    modelAnswer: "J'irai au Maroc voir ma famille. Je voyagerai en avion.",
    hintDarija: "« J'irai… » — aller f futur hiya ir-!",
    hintEnglish: "'J'irai…' — aller in the future is ir-!",
    hintFrancais: "« J'irai… » — aller au futur, c'est ir- !",
  },
  {
    id: "francais-apprendre",
    questionFr: "Comment tu apprends le français ?",
    darija: "Kifach katt3allem lfrançais?",
    english: "How are you learning French?",
    francais: "Réponds au présent : j'apprends…, j'étudie…, je parle…",
    targetTense: "present",
    verbIds: ["apprendre", "etudier", "parler", "ecouter"],
    keywords: [["j'apprends", "je apprends", "j'étudie", "je parle"], ["français"], ["chaque jour", "tous les jours", "application", "cours", "amis", "travail"]],
    modelAnswer: "J'apprends le français chaque jour. J'étudie les verbes et je parle avec mes amis au travail.",
    hintDarija: "« J'apprends le français chaque jour »",
    hintEnglish: "'J'apprends le français chaque jour'",
    hintFrancais: "« J'apprends le français chaque jour »",
  },
  {
    id: "demenager-futur",
    questionFr: "Tu déménageras bientôt ?",
    darija: "Ghadi tr7al 9rib?",
    english: "Will you move house soon?",
    francais: "Réponds au futur : je déménagerai… / je resterai ici.",
    targetTense: "futurSimple",
    verbIds: ["demenager", "louer", "rester"],
    keywords: [["je", "j'"], ["déménagerai", "resterai", "louerai"], ["appartement", "ici", "bientôt", "mois", "paris"]],
    modelAnswer: "Oui, je déménagerai le mois prochain. Je louerai un appartement plus grand.",
    hintDarija: "« Je déménagerai… » wla « Je resterai ici »",
    hintEnglish: "'Je déménagerai…' or 'Je resterai ici'",
    hintFrancais: "« Je déménagerai… » ou « Je resterai ici »",
  },
];

/* ---------------- Top 30 most-used verbs ----------------
 * Approximate frequency ranking for everyday spoken French (être/avoir/
 * aller/faire… dominate every frequency list), slightly re-ordered toward
 * a job-seeker's daily life (travailler, payer, chercher, arriver…). It is a learning
 * order, not a corpus-exact ranking. */

export const TOP30_VERB_IDS = [
  "etre", "avoir", "aller", "faire", "pouvoir",
  "vouloir", "devoir", "venir", "prendre", "mettre",
  "dire", "voir", "savoir", "connaitre", "parler",
  "manger", "travailler", "habiter", "aimer", "regarder",
  "ecouter", "acheter", "payer", "chercher", "trouver",
  "demander", "donner", "partir", "sortir", "arriver",
] as const;

export const top30Verbs: MasterVerb[] = TOP30_VERB_IDS.map((id) => verbById[id]).filter(Boolean);

/** 5 verbs per day × 6 days. dayIndex is 0-based; wraps for review weeks. */
export function top30DaySet(dayIndex: number): MasterVerb[] {
  const day = ((dayIndex % 6) + 6) % 6;
  return top30Verbs.slice(day * 5, day * 5 + 5);
}
