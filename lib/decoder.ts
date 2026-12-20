/**
 * Universal French reading decoder (no audio).
 *
 * Given any French word, split it into grapheme chunks, give the IPA,
 * a simple respelling, orthographic syllables, and a short rule explanation
 * per chunk in Darija (Arabizi) / English / français facile.
 *
 * Normalization contract (important for the UI and the tests):
 * - `decodeWord(input).word` is the NORMALIZED word: lowercased, with
 *   apostrophes (' ' `), hyphens, spaces and punctuation REMOVED.
 *   Accents and œ/æ/ç are kept (they carry sound information).
 * - Chunk texts concatenate exactly to that normalized word.
 * - Chunk IPA concatenates exactly to `ipa` (silent chunks have ipa "").
 * - Syllables concatenate exactly to the normalized word.
 * - `decodePhrase` splits elided clitics (l'école -> "l'" + "école"),
 *   so each PhraseWord decodes cleanly; `raw` keeps the original token.
 *
 * Honesty: French spelling is mostly regular but not fully. This is a
 * rule engine + a curated exception dictionary, not a full lexicon.
 * Confidence says how much to trust the result:
 *   "sure"      regular rules only
 *   "probable"  a heuristic decided (-er, -ent lists, x, final -ai…)
 *   "exception" word is in DECODER_EXCEPTIONS (learn it as-is)
 *   "ambiguous" context-free spelling has 2 real pronunciations
 *               (plus, est, tous, président noun/verb, unknown -ent…)
 * Known weak spots: unaccented input (ecole for école), schwa deletion
 * variability (samedi-type words), loanwords not in the dictionary,
 * proper names, and -ent/-er words outside the known lists.
 */

export interface DecodedChunk {
  text: string;
  ipa: string;
  silent: boolean;
  nasal: boolean;
  rule: { darija: string; english: string; francais: string };
}
export type DecoderConfidence = "sure" | "probable" | "exception" | "ambiguous";
export interface WordDecode {
  word: string;
  chunks: DecodedChunk[];
  syllables: string[];
  ipa: string;
  respelling: string;
  confidence: DecoderConfidence;
  alternatives?: { ipa: string; note: { darija: string; english: string; francais: string } }[];
  exceptionNote?: { darija: string; english: string; francais: string };
}
export interface PhraseWord {
  raw: string;
  decode: WordDecode;
  liaisonAfter?: {
    sound: string;
    kind: "obligatory" | "optional" | "forbidden";
    note: { darija: string; english: string; francais: string };
  };
}
export interface PhraseDecode {
  words: PhraseWord[];
  breathGroups: string[];
}

type Note = { darija: string; english: string; francais: string };
const note = (darija: string, english: string, francais: string): Note => ({ darija, english, francais });

/* ------------------------------------------------------------------ */
/* Chunk rule explanations                                             */
/* ------------------------------------------------------------------ */

const RULES: Record<string, Note> = {
  eau: note("eau kaytnata9 [o] dima", "eau is always [o]", "eau fait toujours [o]"),
  au: note("au kaytnata9 [o]", "au is [o]", "au fait [o]"),
  ou: note("ou kaytnata9 [u], bhal 'ou' f Darija", "ou is [u], like 'oo' in 'food'", "ou fait [u]"),
  ouGlide: note("ou 9bel voyelle kaywelli [w]", "ou before a vowel becomes [w]", "ou devant une voyelle devient [w]"),
  oi: note("oi kaytnata9 [wa]", "oi is [wa]", "oi fait [wa]"),
  oin: note("oin kaytnata9 [wɛ̃], nasal", "oin is [wɛ̃], a nasal sound", "oin fait [wɛ̃], un son nasal"),
  ai: note("ai kaytnata9 [ɛ], bhal 'è'", "ai is [ɛ], like 'e' in 'bed'", "ai fait [ɛ], comme è"),
  ei: note("ei kaytnata9 [ɛ], bhal 'è'", "ei is [ɛ], like 'e' in 'bed'", "ei fait [ɛ], comme è"),
  euOpen: note("eu kaytnata9 [ø], fom mdawwar", "eu is [ø] here (rounded lips)", "eu fait [ø] ici (lèvres rondes)"),
  euClosed: note("eu kaytnata9 [œ], fom mdawwar w m7loul chwiya", "eu is [œ] here (rounded, more open)", "eu fait [œ] ici (lèvres rondes, plus ouvert)"),
  oeu: note("œu kaytnata9 [œ] wla [ø], fom mdawwar", "œu is [œ] or [ø] (rounded lips)", "œu fait [œ] ou [ø] (lèvres rondes)"),
  ui: note("ui kaytnata9 [ɥi], bda b 'u' w kammel b 'i' b sor3a", "ui is [ɥi]: start with 'u' [y], slide to 'i'", "ui fait [ɥi] : commence par u, glisse vers i"),
  ill: note("ill kaytnata9 [j], bhal 'y' f 'yallah'", "ill is [j], like 'y' in 'yes'", "ill fait [j], comme y dans « yoga »"),
  ille: note("ille kaytnata9 [ij]", "ille is [ij]", "ille fait [ij]"),
  ail: note("ail kaytnata9 [aj]", "ail is [aj]", "ail fait [aj]"),
  eil: note("eil kaytnata9 [ɛj]", "eil is [ɛj]", "eil fait [ɛj]"),
  aille: note("aille kaytnata9 [aj]", "aille is [aj]", "aille fait [aj]"),
  eille: note("eille kaytnata9 [ɛj]", "eille is [ɛj]", "eille fait [ɛj]"),
  euille: note("euille kaytnata9 [œj]", "euille is [œj]", "euille fait [œj]"),
  ouille: note("ouille kaytnata9 [uj]", "ouille is [uj]", "ouille fait [uj]"),
  gn: note("gn kaytnata9 [ɲ], bhal 'ny' f 'Espanya'", "gn is [ɲ], like 'ny' in 'canyon'", "gn fait [ɲ]"),
  ch: note("ch kaytnata9 [ʃ], bhal 'ch' f 'chams'", "ch is [ʃ], like 'sh' in 'she'", "ch fait [ʃ]"),
  sch: note("sch kaytnata9 [ʃ]", "sch is [ʃ]", "sch fait [ʃ]"),
  ph: note("ph kaytnata9 [f]", "ph is [f]", "ph fait [f]"),
  th: note("th kaytnata9 [t] ghir", "th is just [t]", "th fait simplement [t]"),
  rh: note("rh kaytnata9 [ʁ], l h ma kaytsma3ch", "rh is [ʁ], the h is silent", "rh fait [ʁ], le h est muet"),
  qu: note("qu kaytnata9 [k], l u ma kaytsma3ch", "qu is [k], the u is silent", "qu fait [k], le u est muet"),
  gu: note("gu 9bel e/i kaytnata9 [ɡ], l u ma kaytsma3ch", "gu before e/i is [ɡ], the u is silent", "gu devant e/i fait [ɡ], le u est muet"),
  scSoft: note("sc 9bel e/i kaytnata9 [s]", "sc before e/i is [s]", "sc devant e/i fait [s]"),
  scHard: note("sc kaytnata9 [sk]", "sc is [sk] here", "sc fait [sk] ici"),
  ccSoft: note("cc 9bel e/i kaytnata9 [ks]", "cc before e/i is [ks]", "cc devant e/i fait [ks]"),
  ccHard: note("cc kaytnata9 [k] wa7da", "cc is a single [k]", "cc fait un seul [k]"),
  ge: note("ge 9bel a/o kaytnata9 [ʒ], l e ghir bach yb9a ssout rtab", "ge before a/o is [ʒ]; the e only keeps it soft", "ge devant a/o fait [ʒ] ; le e garde le son doux"),
  tion: note("tion kaytnata9 [sjɔ̃]", "tion is [sjɔ̃]", "tion fait [sjɔ̃]"),
  ien: note("ien kaytnata9 [jɛ̃], nasal", "ien is [jɛ̃], a nasal sound", "ien fait [jɛ̃], un son nasal"),
  nasalAn: note("an/en nasal [ɑ̃]: ssout kaykhrj mn nif, ma t9oulch n", "an/en is nasal [ɑ̃]: sound through the nose, don't say the n", "an/en est nasal [ɑ̃] : le son sort par le nez, on ne dit pas le n"),
  nasalOn: note("on/om nasal [ɔ̃]: ssout kaykhrj mn nif, ma t9oulch n", "on/om is nasal [ɔ̃]: sound through the nose, don't say the n", "on/om est nasal [ɔ̃] : le son sort par le nez, on ne dit pas le n"),
  nasalIn: note("in/im/ain/ein nasal [ɛ̃]: ssout kaykhrj mn nif, ma t9oulch n", "in/im/ain/ein is nasal [ɛ̃]: through the nose, don't say the n", "in/im/ain/ein est nasal [ɛ̃] : par le nez, on ne dit pas le n"),
  nasalUn: note("un/um nasal [œ̃]: fom mdawwar, ssout mn nif", "un/um is nasal [œ̃]: rounded lips, through the nose", "un/um est nasal [œ̃] : lèvres rondes, par le nez"),
  denasal: note("hna n/m kaytnata9, machi nasal, 7it morah voyelle wla n/m okhra", "here the n/m IS pronounced, not nasal: a vowel or double n/m follows", "ici on prononce le n/m, pas de nasal : une voyelle ou un double n/m suit"),
  cSoft: note("c 9bel e/i/y kaytnata9 [s]", "c before e/i/y is [s]", "c devant e/i/y fait [s]"),
  cHard: note("c kaytnata9 [k]", "c is [k] here", "c fait [k] ici"),
  cedilla: note("ç kaytnata9 [s] dima", "ç is always [s]", "ç fait toujours [s]"),
  gSoft: note("g 9bel e/i/y kaytnata9 [ʒ], bhal 'j' f 'jamal'", "g before e/i/y is [ʒ], like 's' in 'measure'", "g devant e/i/y fait [ʒ]"),
  gHard: note("g kaytnata9 [ɡ]", "g is [ɡ] here", "g fait [ɡ] ici"),
  sZ: note("s bin joj voyelles kaytnata9 [z]", "s between two vowels is [z]", "s entre deux voyelles fait [z]"),
  ss: note("ss kaytnata9 [s] dima, machi [z]", "ss is always [s], never [z]", "ss fait toujours [s], jamais [z]"),
  tiSj: note("ti 9bel voyelle kaytnata9 [sj] (nation)", "ti before a vowel is [sj] (nation)", "ti devant une voyelle fait [sj] (nation)"),
  tiTj: note("ti hna kaytnata9 [tj] wla [ti], machi [sj] (partie, amitié)", "ti here is [tj]/[ti], not [sj] (partie, amitié)", "ti ici fait [tj]/[ti], pas [sj] (partie, amitié)"),
  finalSilent: note("consonne f lakher ma katnata9ch (ghaliban)", "a final consonant is usually silent", "une consonne finale est muette en général"),
  careful: note("CaReFuL: c/r/f/l f lakher kaytnata9o ghaliban", "CaReFuL: final c/r/f/l are usually pronounced", "CaReFuL : c/r/f/l à la fin se prononcent en général"),
  eMute: note("e f lakher ma kaytnata9ch", "final e is silent", "le e final est muet"),
  eSchwa: note("e kaytnata9 [ə], ssout khfif bzaf", "e is [ə], a very light sound", "e fait [ə], un son très léger"),
  eOpen: note("e kaytnata9 [ɛ], bhal 'è'", "e is [ɛ] here, like è", "e fait [ɛ] ici, comme è"),
  eClosed: note("e kaytnata9 [e], bhal 'é'", "e is [e] here, like é", "e fait [e] ici, comme é"),
  eSilentMid: note("e hna ma kaytnata9ch (kaytsra9 f lklam)", "this e is dropped in speech", "ce e ne se prononce pas ici"),
  erE: note("-er f lakher kaytnata9 [e], r ma kaytsma3ch (infinitif)", "final -er is [e], the r is silent (infinitive)", "-er final fait [e], le r est muet (infinitif)"),
  erEr: note("-er hna kaytnata9 [ɛʁ], r kaytsma3 (ism/sifa mn liste)", "-er here is [ɛʁ], the r is heard (noun/adjective from the list)", "-er ici fait [ɛʁ], on entend le r (nom/adjectif de la liste)"),
  ez: note("-ez f lakher kaytnata9 [e]", "final -ez is [e]", "-ez final fait [e]"),
  aiFinal: note("-ai f lakher kaytnata9 [e] ghaliban (futur)", "final -ai is usually [e] (future tense)", "-ai final fait [e] en général (futur)"),
  entSilent: note("-ent dyal verbe (ils/elles) ma kaytnata9ch", "verb -ent (ils/elles) is silent", "-ent du verbe (ils/elles) est muet"),
  entNasal: note("-ent hna kaytnata9 [ɑ̃] (ism/adverbe)", "-ent here is [ɑ̃] (noun/adverb)", "-ent ici fait [ɑ̃] (nom/adverbe)"),
  ement: note("-ement/-amment kaytnata9 [mɑ̃] wla [amɑ̃]", "-ement/-amment is [mɑ̃] or [amɑ̃]", "-ement/-amment fait [mɑ̃] ou [amɑ̃]"),
  xKs: note("x kaytnata9 [ks] hna", "x is [ks] here", "x fait [ks] ici"),
  xGz: note("x bin voyelles kaytnata9 [ɡz]", "x between vowels is [ɡz]", "x entre voyelles fait [ɡz]"),
  xSilent: note("x f lakher ma kaytnata9ch ghaliban", "final x is usually silent", "x final est muet en général"),
  hMuet: note("h ma kaytnata9ch (h muet), liaison w l'élision momkinin", "h is silent (h muet); liaison/elision are possible", "h est muet ; liaison et élision sont possibles"),
  hAspire: note("h aspiré: ma kaytnata9ch walakin kaymna3 liaison w l'élision", "h aspiré: silent, but it blocks liaison and elision", "h aspiré : muet, mais il bloque la liaison et l'élision"),
  doubleCons: note("consonne mdoubla katnata9 marra wa7da", "a double consonant is pronounced once", "une consonne double se prononce une fois"),
  glideI: note("i 9bel voyelle kaywelli [j], bhal 'y'", "i before a vowel becomes [j], like 'y'", "i devant une voyelle devient [j]"),
  glideU: note("u 9bel voyelle kaywelli [ɥ], bda b 'u' w glisse", "u before a vowel becomes [ɥ]", "u devant une voyelle devient [ɥ]"),
  oy: note("oy 9bel voyelle kaytnata9 [waj]", "oy before a vowel is [waj]", "oy devant une voyelle fait [waj]"),
  ay: note("ay 9bel voyelle kaytnata9 [ɛj]", "ay before a vowel is [ɛj]", "ay devant une voyelle fait [ɛj]"),
  uy: note("uy 9bel voyelle kaytnata9 [ɥij]", "uy before a vowel is [ɥij]", "uy devant une voyelle fait [ɥij]"),
  vowelA: note("a kaytnata9 [a]", "a is [a]", "a fait [a]"),
  vowelEacute: note("é kaytnata9 [e] dima", "é is always [e]", "é fait toujours [e]"),
  vowelEgrave: note("è/ê kaytnata9 [ɛ] dima", "è/ê is always [ɛ]", "è/ê fait toujours [ɛ]"),
  vowelI: note("i kaytnata9 [i]", "i is [i]", "i fait [i]"),
  vowelO: note("o kaytnata9 [o] hna", "o is [o] here", "o fait [o] ici"),
  vowelOopen: note("o kaytnata9 [ɔ] hna, m7loul chwiya", "o is [ɔ] here, more open", "o fait [ɔ] ici, plus ouvert"),
  vowelU: note("u kaytnata9 [y]: 9oul 'i' b fom mdawwar bhal 'ou'", "u is [y]: say 'i' with rounded lips", "u fait [y] : dis i avec les lèvres rondes"),
  vowelY: note("y kaytnata9 [i] hna", "y is [i] here", "y fait [i] ici"),
  exceptionChunk: note("exception: t3allem had lkelma kima hiya", "exception: learn this word as it is", "exception : apprends ce mot comme il est"),
};

function genericRule(text: string, ipa: string): Note {
  if (!ipa) return RULES.finalSilent;
  return note(
    `${text} kaytnata9 [${ipa}]`,
    `${text} is pronounced [${ipa}]`,
    `${text} se prononce [${ipa}]`,
  );
}

/* ------------------------------------------------------------------ */
/* Word lists for heuristics                                           */
/* ------------------------------------------------------------------ */

/** h aspiré: silent h that blocks liaison/elision (subset, common words). */
const H_ASPIRE = new Set([
  "héros", "haricot", "haricots", "honte", "hasard", "haut", "haute", "hauts", "hautes",
  "hache", "haine", "hall", "hamster", "handicap", "hangar", "hâte", "hérisson",
  "hibou", "hockey", "homard", "houle", "hurler", "huit", "hollande", "hongrie",
  "hamburger", "harpe", "hêtre", "huitième", "hargne", "harnais",
  "herse", "heurter", "hideux", "hisser", "hocher", "hollande", "homard", "honteux",
  "hoquet", "hors", "hotte", "houblon", "houille", "housse", "hublot", "huée",
  "huer", "huit", "humer", "hurlement", "hutte",
]);
/** Words that block liaison like h aspiré even without h. */
const LIAISON_BLOCKERS = new Set(["huit", "onze", "oui", "yacht", "yaourt", "yaourts", "yoga", "yogourt"]);

/** -er pronounced [ɛʁ] (nouns/adjectives), not infinitive [e]. */
const ER_PRONOUNCED = new Set([
  "mer", "fer", "ver", "cher", "amer", "fier", "hier", "hiver", "enfer", "cancer",
  "super", "éther", "enfer", "cater", "hamster", "leader", "poster", "scooter",
]);

/** -ent pronounced [ɑ̃]: nouns / adjectives / adverbs. */
const ENT_PRONOUNCED = new Set([
  "présent", "absent", "urgent", "patient", "client", "différent", "excellent",
  "fréquent", "récent", "accident", "document", "instrument", "sentiment",
  "vraiment", "souvent", "comment", "moment", "vent", "dent", "argent", "parent",
  "cent", "lent", "évident", "prudent", "innocent", "violent", "président",
  "content", "couvent", "ferment", "résident", "négligent", "excellent",
  "compétent", "permanent", "important", "intéressant", "amusant", "surprenant",
  "étonnant", "passionnant", "fatigant", "suffisant", "brillant", "charmant",
  "élégant", "géant", "enfant", "devant", "pendant", "suivant", "courant",
  "vivant", "sachant", "pouvant", "voulant", "complètement", "précisément",
  "récemment", "décemment", "suffisamment", "abondamment", "couramment",
  "prudemment", "évidemment", "fréquemment", "patiemment", "sciemment",
  "notamment", "constamment", "brillamment", "lentement", "doucement",
  "seulement", "également", "normalement", "probablement", "simplement",
  "heureusement", "sérieusement", "finalement", "totalement", "gouvernement",
  "appartement", "sentiment", "document", "instrument", "moment", "comment",
  "souvent", "vraiment", "argent", "parent", "présent", "absent", "urgent",
  "patient", "client", "différent", "excellent", "fréquent", "récent",
  "accident", "vent", "dent", "cent", "lent", "évident", "prudent",
  "innocent", "violent", "compétent", "permanent", "négligent", "résident",
  "président", "content", "couvent", "ferment",
]);

/** -ent silent: common ils/elles verb forms. */
const ENT_SILENT = new Set([
  "parlent", "mangent", "aiment", "travaillent", "regardent", "écoutent",
  "jouent", "chantent", "dansent", "arrivent", "habitent", "pensent",
  "trouvent", "demandent", "cherchent", "commencent", "finissent",
  "choisissent", "dorment", "partent", "sortent", "viennent", "prennent",
  "disent", "peuvent", "veulent", "savent", "voient", "croient", "doivent",
  "reçoivent", "ouvrent", "offrent", "souffrent", "couvrent", "découvrent",
  "écrivent", "lisent", "mettent", "battent", "permettent", "appellent",
  "jettent", "achètent", "préfèrent", "espèrent", "répètent", "complètent",
  "possèdent", "cèdent", "lèvent", "mènent", "amènent", "promènent",
  "voyagent", "marchent", "courent", "forment", "nomment", "attendent",
  "entendent", "répondent", "perdent", "vendent", "rendent", "descendent",
  "défendent", "prétendent", "suspendent", "confondent", "répandent",
  "étendent", "tendent", "fondent", "mordent", "tordent",
  "apprennent", "comprennent", "deviennent", "reviennent", "tiennent",
  "contiennent", "maintiennent", "soutiennent", "obtiennent", "retiennent",
  "interviennent", "conviennent", "parviennent", "surviennent", "appartiennent",
]);

/** Truly ambiguous -ent: noun/adjective [ɑ̃] vs verb ils/elles silent. */
const AMBIGUOUS_ENT: Record<string, string> = {
  "président": "pʁezid",
  "content": "kɔ̃t",
  "couvent": "kuv",
  "ferment": "fɛʁm",
  "résident": "ʁezid",
  "négligent": "neɡliʒ",
  "excellent": "ɛksɛl",
};

/* ------------------------------------------------------------------ */
/* Exception dictionary (>=150 irregular words)                        */
/* Raw form: word: [ipa, "chunk:ipa|chunk:ipa", "syl-la-bles", code]   */
/* ipa "" after the colon = silent chunk.                              */
/* ------------------------------------------------------------------ */

type ExceptionCode =
  | "vowel" | "silent" | "loan" | "chK" | "ill" | "finalPronounced"
  | "finalSilent" | "nasalIrreg" | "function" | "number" | "glide"
  | "xIrreg" | "consonant" | "denasal";

const EXCEPTION_NOTES: Record<ExceptionCode, (w: string, ipa: string) => Note> = {
  vowel: (w, ipa) => note(
    `«${w}» exception: lvoyelle ma katba3ch l9a3ida, t3allemha [${ipa}] kima hiya`,
    `"${w}" is an exception: the vowel breaks the usual rule, learn it as [${ipa}]`,
    `« ${w} » est une exception : la voyelle ne suit pas la règle, apprends [${ipa}]`),
  silent: (w, ipa) => note(
    `«${w}» exception: kayn 7orof ma kaytnata9ouch b tari9a ghariba, t3allemha [${ipa}]`,
    `"${w}" is an exception: some letters are silent in an unexpected way, learn it as [${ipa}]`,
    `« ${w} » est une exception : des lettres sont muettes de façon inattendue, apprends [${ipa}]`),
  loan: (w, ipa) => note(
    `«${w}» kelma jaya mn lougha okhra (anglais/ghaliban), katnata9 [${ipa}]`,
    `"${w}" is a loanword (usually from English), pronounced [${ipa}]`,
    `« ${w} » est un mot emprunté (souvent à l'anglais), prononcé [${ipa}]`),
  chK: (w, ipa) => note(
    `«${w}» exception: ch kaytnata9 [k] hna, machi [ʃ] — [${ipa}]`,
    `"${w}" is an exception: ch is [k] here, not [ʃ] — [${ipa}]`,
    `« ${w} » est une exception : ch fait [k] ici, pas [ʃ] — [${ipa}]`),
  ill: (w, ipa) => note(
    `«${w}» exception: ill kaytnata9 [il] hna, machi [j] — [${ipa}]`,
    `"${w}" is an exception: ill is [il] here, not [j] — [${ipa}]`,
    `« ${w} » est une exception : ill fait [il] ici, pas [j] — [${ipa}]`),
  finalPronounced: (w, ipa) => note(
    `«${w}» exception: l7arf l akher kaytnata9, 3aks l9a3ida — [${ipa}]`,
    `"${w}" is an exception: the final letter IS pronounced, against the usual rule — [${ipa}]`,
    `« ${w} » est une exception : la lettre finale se prononce, contre la règle habituelle — [${ipa}]`),
  finalSilent: (w, ipa) => note(
    `«${w}» exception: l7arf l akher ma kaytnata9ch, wakha CaReFuL — [${ipa}]`,
    `"${w}" is an exception: the final letter is silent, despite CaReFuL — [${ipa}]`,
    `« ${w} » est une exception : la lettre finale est muette, malgré CaReFuL — [${ipa}]`),
  nasalIrreg: (w, ipa) => note(
    `«${w}» exception: ssout nasal gharib hna — [${ipa}]`,
    `"${w}" is an exception: the nasal sound is irregular here — [${ipa}]`,
    `« ${w} » est une exception : le son nasal est irrégulier ici — [${ipa}]`),
  function: (w, ipa) => note(
    `«${w}» kelma sgira katsta3mel bzaf, t3allemha [${ipa}]`,
    `"${w}" is a very common little word, learn it as [${ipa}]`,
    `« ${w} » est un petit mot très fréquent, apprends [${ipa}]`),
  number: (w, ipa) => note(
    `«${w}» ra9m exception, t3allemha [${ipa}]`,
    `"${w}" is an irregular number word, learn it as [${ipa}]`,
    `« ${w} » est un nombre irrégulier, apprends [${ipa}]`),
  glide: (w, ipa) => note(
    `«${w}» exception: ssout kayglisse b tari9a khassa — [${ipa}]`,
    `"${w}" is an exception: the glide works in a special way — [${ipa}]`,
    `« ${w} » est une exception : le glissement est spécial — [${ipa}]`),
  xIrreg: (w, ipa) => note(
    `«${w}» exception: x ma kaytnata9ch kima l9a3ida — [${ipa}]`,
    `"${w}" is an exception: x doesn't follow the usual rule — [${ipa}]`,
    `« ${w} » est une exception : x ne suit pas la règle habituelle — [${ipa}]`),
  consonant: (w, ipa) => note(
    `«${w}» exception: consonant ma katba3ch l9a3ida — [${ipa}]`,
    `"${w}" is an exception: a consonant breaks the usual rule — [${ipa}]`,
    `« ${w} » est une exception : une consonne ne suit pas la règle — [${ipa}]`),
  denasal: (w, ipa) => note(
    `«${w}» exception: ma kaynch nasal hna, n/m kaytnata9 — [${ipa}]`,
    `"${w}" is an exception: no nasal here, the n/m is pronounced — [${ipa}]`,
    `« ${w} » est une exception : pas de nasal ici, on prononce le n/m — [${ipa}]`),
};

const RAW_EXCEPTIONS: Record<string, [string, string, string, ExceptionCode]> = {
  // very common irregulars
  "femme": ["fam", "f:f|e:a|mm:m|e:", "fem-me", "vowel"],
  "femmes": ["fam", "f:f|e:a|mm:m|es:", "femmes", "vowel"],
  "monsieur": ["məsjø", "m:m|on:ə|s:s|i:j|eu:ø|r:", "mon-sieur", "vowel"],
  "messieurs": ["mesjø", "m:m|e:e|ss:s|i:j|eu:ø|r:|s:", "mes-sieurs", "vowel"],
  "mademoiselle": ["madmwazɛl", "m:m|a:a|d:d|e:|m:m|oi:wa|s:z|e:ɛ|ll:l|e:", "ma-de-moi-selle", "silent"],
  "oignon": ["ɔɲɔ̃", "oi:ɔ|gn:ɲ|on:ɔ̃", "oi-gnon", "vowel"],
  "œil": ["œj", "œ:œ|il:j", "œil", "glide"],
  "oeil": ["œj", "oe:œ|il:j", "oeil", "glide"],
  "yeux": ["jø", "y:j|eu:ø|x:", "yeux", "glide"],
  "œufs": ["ø", "œu:ø|fs:", "œufs", "silent"],
  "oeufs": ["ø", "oeu:ø|fs:", "oeufs", "silent"],
  "bœufs": ["bø", "b:b|œu:ø|fs:", "bœufs", "silent"],
  "boeufs": ["bø", "b:b|oeu:ø|fs:", "boeufs", "silent"],
  "août": ["u", "a:|oû:u|t:", "août", "silent"],
  "aout": ["u", "a:|ou:u|t:", "aout", "silent"],
  "aujourdhui": ["oʒuʁdɥi", "au:o|j:ʒ|ou:u|r:ʁ|d:d|h:|ui:ɥi", "au-jourd-hui", "silent"],
  "quelquun": ["kɛlkœ̃", "qu:k|e:ɛ|l:l|qu:k|un:œ̃", "quel-quun", "silent"],
  "saoul": ["su", "s:s|aou:u|l:", "saoul", "silent"],
  "soul": ["sol", "s:s|ou:o|l:l", "soul", "loan"],
  // function words
  "est": ["ɛ", "e:ɛ|st:", "est", "function"],
  "plus": ["plys", "p:p|l:l|u:y|s:s", "plus", "function"],
  "tous": ["tus", "t:t|ou:u|s:s", "tous", "function"],
  "les": ["le", "l:l|es:e", "les", "function"],
  "des": ["de", "d:d|es:e", "des", "function"],
  "mes": ["me", "m:m|es:e", "mes", "function"],
  "tes": ["te", "t:t|es:e", "tes", "function"],
  "ses": ["se", "s:s|es:e", "ses", "function"],
  "ces": ["se", "c:s|es:e", "ces", "function"],
  "le": ["lə", "l:l|e:ə", "le", "function"],
  "de": ["də", "d:d|e:ə", "de", "function"],
  "ce": ["sə", "c:s|e:ə", "ce", "function"],
  "je": ["ʒə", "j:ʒ|e:ə", "je", "function"],
  "me": ["mə", "m:m|e:ə", "me", "function"],
  "te": ["tə", "t:t|e:ə", "te", "function"],
  "se": ["sə", "s:s|e:ə", "se", "function"],
  "ne": ["nə", "n:n|e:ə", "ne", "function"],
  "que": ["kə", "qu:k|e:ə", "que", "function"],
  "re": ["ʁə", "r:ʁ|e:ə", "re", "function"],
  "chez": ["ʃe", "ch:ʃ|ez:e", "chez", "function"],
  "et": ["e", "e:e|t:", "et", "function"],
  "es": ["ɛ", "e:ɛ|s:", "es", "function"],
  "y": ["i", "y:i", "y", "function"],
  "onze": ["ɔ̃z", "on:ɔ̃|z:z|e:", "onze", "number"],
  // numbers
  "six": ["sis", "s:s|i:i|x:s", "six", "number"],
  "dix": ["dis", "d:d|i:i|x:s", "dix", "number"],
  "huit": ["ɥit", "h:|ui:ɥi|t:t", "huit", "number"],
  "sept": ["sɛt", "s:s|e:ɛ|pt:t", "sept", "number"],
  "vingt": ["vɛ̃", "v:v|in:ɛ̃|gt:", "vingt", "number"],
  "second": ["səɡɔ̃", "s:s|e:ə|c:ɡ|on:ɔ̃|d:", "se-cond", "consonant"],
  "deuxième": ["døzjɛm", "d:d|eu:ø|x:z|i:j|è:ɛ|m:m|e:", "deu-xiè-me", "xIrreg"],
  "sixième": ["sizjɛm", "s:s|i:i|x:z|i:j|è:ɛ|m:m|e:", "si-xiè-me", "xIrreg"],
  "dixième": ["dizjɛm", "d:d|i:i|x:z|i:j|è:ɛ|m:m|e:", "di-xiè-me", "xIrreg"],
  "soixante": ["swasɑ̃t", "s:s|oi:wa|x:s|an:ɑ̃|t:t|e:", "soi-xan-te", "xIrreg"],
  // ill pronounced [il]
  "mille": ["mil", "m:m|i:i|ll:l|e:", "mille", "ill"],
  "ville": ["vil", "v:v|i:i|ll:l|e:", "ville", "ill"],
  "tranquille": ["tʁɑ̃kil", "t:t|r:ʁ|an:ɑ̃|qu:k|i:i|ll:l|e:", "tran-quille", "ill"],
  "village": ["vilaʒ", "v:v|i:i|ll:l|a:a|g:ʒ|e:", "vil-lage", "ill"],
  "million": ["miljɔ̃", "m:m|i:i|l:l|li:j|on:ɔ̃", "mil-lion", "ill"],
  "milliard": ["miljaʁ", "m:m|i:i|ll:l|i:j|ar:aʁ|d:", "mil-liard", "ill"],
  "millier": ["milje", "m:m|i:i|ll:l|i:j|er:e", "mil-lier", "ill"],
  "illustrer": ["ilystʁe", "i:i|ll:l|u:y|s:s|t:t|r:ʁ|er:e", "il-lus-trer", "ill"],
  "illusion": ["ilyzjɔ̃", "i:i|ll:l|u:y|s:z|i:j|on:ɔ̃", "il-lu-sion", "ill"],
  "illégal": ["ileɡal", "i:i|ll:l|é:e|g:ɡ|a:a|l:l", "il-lé-gal", "ill"],
  "illisible": ["ilizibl", "i:i|ll:l|i:i|s:z|i:i|bl:bl|e:", "il-li-sible", "ill"],
  "osciller": ["ɔsile", "o:ɔ|sc:s|i:i|ll:l|er:e", "os-cil-ler", "ill"],
  "distiller": ["distile", "d:d|i:i|s:s|t:t|i:i|ll:l|er:e", "dis-til-ler", "ill"],
  // final letter pronounced against the rule
  "fils": ["fis", "f:f|i:i|l:|s:s", "fils", "finalPronounced"],
  "gaz": ["ɡaz", "g:ɡ|a:a|z:z", "gaz", "finalPronounced"],
  "bus": ["bys", "b:b|u:y|s:s", "bus", "finalPronounced"],
  "ours": ["uʁs", "ou:u|r:ʁ|s:s", "ours", "finalPronounced"],
  "os": ["ɔs", "o:ɔ|s:s", "os", "finalPronounced"],
  "mars": ["maʁs", "m:m|a:a|r:ʁ|s:s", "mars", "finalPronounced"],
  "sens": ["sɑ̃s", "s:s|en:ɑ̃|s:s", "sens", "finalPronounced"],
  "maïs": ["mais", "m:m|a:a|ï:i|s:s", "ma-ïs", "finalPronounced"],
  "cap": ["kap", "c:k|a:a|p:p", "cap", "finalPronounced"],
  "stop": ["stɔp", "s:s|t:t|o:ɔ|p:p", "stop", "loan"],
  "clip": ["klip", "c:k|l:l|i:i|p:p", "clip", "loan"],
  "sud": ["syd", "s:s|u:y|d:d", "sud", "finalPronounced"],
  "net": ["nɛt", "n:n|e:ɛ|t:t", "net", "finalPronounced"],
  "brut": ["bʁyt", "b:b|r:ʁ|u:y|t:t", "brut", "finalPronounced"],
  "chut": ["ʃyt", "ch:ʃ|u:y|t:t", "chut", "finalPronounced"],
  "ouest": ["wɛst", "ou:w|e:ɛ|s:s|t:t", "ouest", "finalPronounced"],
  "test": ["tɛst", "t:t|e:ɛ|s:s|t:t", "test", "loan"],
  "index": ["ɛ̃dɛks", "in:ɛ̃|d:d|e:ɛ|x:ks", "in-dex", "xIrreg"],
  "thorax": ["tɔʁaks", "t:t|h:|o:ɔ|r:ʁ|a:a|x:ks", "tho-rax", "xIrreg"],
  "sphinx": ["sfɛ̃ks", "s:s|ph:f|in:ɛ̃|x:ks", "sphinx", "xIrreg"],
  "lynx": ["lɛ̃ks", "l:l|yn:ɛ̃|x:ks", "lynx", "xIrreg"],
  "bruxelles": ["bʁysɛl", "b:b|r:ʁ|u:y|x:s|e:ɛ|ll:l|es:", "bru-xelles", "xIrreg"],
  "auxerre": ["osɛʁ", "au:o|x:s|e:ɛ|rr:ʁ|e:", "au-xerre", "xIrreg"],
  "xavier": ["ɡzavje", "x:ɡz|a:a|v:v|i:j|er:e", "xa-vier", "xIrreg"],
  // final CaReFuL letter silent
  "porc": ["pɔʁ", "p:p|o:ɔ|r:ʁ|c:", "porc", "finalSilent"],
  "tabac": ["taba", "t:t|a:a|b:b|a:a|c:", "ta-bac", "finalSilent"],
  "estomac": ["ɛstɔma", "e:ɛ|s:s|t:t|o:ɔ|m:m|a:a|c:", "es-to-mac", "finalSilent"],
  "caoutchouc": ["kautʃu", "c:k|a:a|ou:u|t:|ch:tʃ|ou:u|c:", "ca-out-chouc", "finalSilent"],
  "cerf": ["sɛʁ", "c:s|e:ɛ|r:ʁ|f:", "cerf", "finalSilent"],
  "nerf": ["nɛʁ", "n:n|e:ɛ|r:ʁ|f:", "nerf", "finalSilent"],
  "clef": ["kle", "c:k|l:l|e:e|f:", "clef", "finalSilent"],
  "outil": ["uti", "ou:u|t:t|i:i|l:", "ou-til", "finalSilent"],
  "gentil": ["ʒɑ̃ti", "g:ʒ|en:ɑ̃|t:t|i:i|l:", "gen-til", "finalSilent"],
  "fusil": ["fyzi", "f:f|u:y|s:z|i:i|l:", "fu-sil", "finalSilent"],
  "sourcil": ["suʁsi", "s:s|ou:u|r:ʁ|c:s|i:i|l:", "sour-cil", "finalSilent"],
  "persil": ["pɛʁsi", "p:p|e:ɛ|r:ʁ|s:s|i:i|l:", "per-sil", "finalSilent"],
  "avril": ["avʁi", "a:a|v:v|r:ʁ|i:i|l:", "a-vril", "finalSilent"],
  "nombril": ["nɔ̃bʁi", "n:n|om:ɔ̃|b:b|r:ʁ|i:i|l:", "nom-bril", "finalSilent"],
  "baril": ["baʁi", "b:b|a:a|r:ʁ|i:i|l:", "ba-ril", "finalSilent"],
  "chenil": ["ʃəni", "ch:ʃ|e:ə|n:n|i:i|l:", "che-nil", "finalSilent"],
  "grésil": ["ɡʁezi", "g:ɡ|r:ʁ|é:e|s:z|i:i|l:", "gré-sil", "finalSilent"],
  "pouls": ["pu", "p:p|ou:u|ls:", "pouls", "silent"],
  "blanc": ["blɑ̃", "b:b|l:l|an:ɑ̃|c:", "blanc", "finalSilent"],
  "franc": ["fʁɑ̃", "f:f|r:ʁ|an:ɑ̃|c:", "franc", "finalSilent"],
  "tronc": ["tʁɔ̃", "t:t|r:ʁ|on:ɔ̃|c:", "tronc", "finalSilent"],
  "jonc": ["ʒɔ̃", "j:ʒ|on:ɔ̃|c:", "jonc", "finalSilent"],
  "donc": ["dɔ̃k", "d:d|on:ɔ̃|c:k", "donc", "finalPronounced"],
  "croc": ["kʁo", "c:k|r:ʁ|o:o|c:", "croc", "finalSilent"],
  "accroc": ["akʁo", "a:a|cc:k|r:ʁ|o:o|c:", "ac-croc", "finalSilent"],
  "escroc": ["ɛskʁo", "e:ɛ|s:s|c:k|r:ʁ|o:o|c:", "es-croc", "finalSilent"],
  "plomb": ["plɔ̃", "p:p|l:l|om:ɔ̃|b:", "plomb", "silent"],
  "aplomb": ["aplɔ̃", "a:a|p:p|l:l|om:ɔ̃|b:", "a-plomb", "silent"],
  // silent internal letters / -ct, -pt clusters
  "aspect": ["aspɛ", "a:a|s:s|p:p|e:ɛ|ct:", "as-pect", "silent"],
  "respect": ["ʁɛspɛ", "r:ʁ|e:ɛ|s:s|p:p|e:ɛ|ct:", "res-pect", "silent"],
  "suspect": ["syspɛ", "s:s|u:y|s:s|p:p|e:ɛ|ct:", "sus-pect", "silent"],
  "instinct": ["ɛ̃stɛ̃", "in:ɛ̃|s:s|t:t|in:ɛ̃|ct:", "ins-tinct", "silent"],
  "distinct": ["distɛ̃", "d:d|i:i|s:s|t:t|in:ɛ̃|ct:", "dis-tinct", "silent"],
  "succinct": ["syksɛ̃", "s:s|u:y|cc:ks|in:ɛ̃|ct:", "suc-cinct", "silent"],
  "exact": ["ɛɡza", "e:ɛ|x:ɡz|a:a|ct:", "ex-act", "silent"],
  "automne": ["otɔn", "au:o|t:t|o:ɔ|mn:n|e:", "au-tomne", "silent"],
  "condamner": ["kɔ̃dane", "c:k|on:ɔ̃|d:d|a:a|mn:n|er:e", "con-dam-ner", "silent"],
  "baptême": ["batɛm", "b:b|a:a|p:|t:t|ê:ɛ|m:m|e:", "bap-tême", "silent"],
  "compte": ["kɔ̃t", "c:k|om:ɔ̃|p:|t:t|e:", "compte", "silent"],
  "doigt": ["dwa", "d:d|oi:wa|gt:", "doigt", "silent"],
  "sculpture": ["skyltyʁ", "s:s|c:k|u:y|l:l|p:|t:t|u:y|r:ʁ|e:", "sculp-ture", "silent"],
  "sculpteur": ["skyltœʁ", "s:s|c:k|u:y|l:l|p:|t:t|eu:œ|r:ʁ", "sculp-teur", "silent"],
  "dompter": ["dɔ̃te", "d:d|om:ɔ̃|p:|t:t|er:e", "domp-ter", "silent"],
  "prompt": ["pʁɔ̃", "p:p|r:ʁ|om:ɔ̃|pt:", "prompt", "silent"],
  "exempt": ["ɛɡzɑ̃", "e:ɛ|x:ɡz|em:ɑ̃|pt:", "ex-empt", "silent"],
  "temps": ["tɑ̃", "t:t|em:ɑ̃|ps:", "temps", "silent"],
  "corps": ["kɔʁ", "c:k|or:ɔʁ|ps:", "corps", "silent"],
  "poids": ["pwa", "p:p|oi:wa|ds:", "poids", "silent"],
  // ch = [k]
  "chaos": ["kao", "ch:k|a:a|o:o|s:", "cha-os", "chK"],
  "chorale": ["kɔʁal", "ch:k|o:ɔ|r:ʁ|a:a|l:l|e:", "cho-rale", "chK"],
  "choral": ["kɔʁal", "ch:k|o:ɔ|r:ʁ|a:a|l:l", "cho-ral", "chK"],
  "orchestre": ["ɔʁkɛstʁ", "or:ɔʁ|ch:k|e:ɛ|s:s|t:t|r:ʁ|e:", "or-ches-tre", "chK"],
  "technique": ["tɛknik", "t:t|e:ɛ|ch:k|n:n|i:i|qu:k|e:", "tech-nique", "chK"],
  "écho": ["eko", "é:e|ch:k|o:o", "é-cho", "chK"],
  "chœur": ["kœʁ", "ch:k|œu:œ|r:ʁ", "chœur", "chK"],
  "chrétien": ["kʁetjɛ̃", "ch:k|r:ʁ|é:e|t:t|i:j|en:ɛ̃", "chré-tien", "chK"],
  "psychologie": ["psikɔlɔʒi", "p:p|s:s|y:i|ch:k|o:ɔ|l:l|o:ɔ|g:ʒ|i:i|e:", "psy-cho-lo-gie", "chK"],
  "chrome": ["kʁom", "ch:k|r:ʁ|o:o|m:m|e:", "chrome", "chK"],
  "archaïque": ["aʁkaik", "a:a|r:ʁ|ch:k|a:a|ï:i|qu:k|e:", "ar-cha-ïque", "chK"],
  "choléra": ["kɔleʁa", "ch:k|o:ɔ|l:l|é:e|r:ʁ|a:a", "cho-lé-ra", "chK"],
  "orchidée": ["ɔʁkide", "or:ɔʁ|ch:k|i:i|d:d|ée:e", "or-chi-dée", "chK"],
  "anachronisme": ["anakʁɔnism", "a:a|n:n|a:a|ch:k|r:ʁ|o:ɔ|n:n|i:i|s:s|m:m|e:", "a-na-chro-nisme", "chK"],
  // irregular vowels / nasals / schwa
  "solennel": ["sɔlanɛl", "s:s|o:ɔ|l:l|e:a|nn:n|e:ɛ|l:l", "so-len-nel", "vowel"],
  "emmener": ["ɑ̃mne", "e:ɑ̃|mm:m|e:|n:n|er:e", "em-me-ner", "nasalIrreg"],
  "ennui": ["ɑ̃nɥi", "e:ɑ̃|nn:n|ui:ɥi", "en-nui", "nasalIrreg"],
  "ennuyeux": ["ɑ̃nɥijø", "e:ɑ̃|nn:n|u:ɥ|y:ij|eu:ø|x:", "en-nu-yeux", "nasalIrreg"],
  "ennuyer": ["ɑ̃nɥije", "e:ɑ̃|nn:n|u:ɥ|y:ij|er:e", "en-nu-yer", "nasalIrreg"],
  "examen": ["ɛɡzamɛ̃", "e:ɛ|x:ɡz|a:a|m:m|en:ɛ̃", "ex-a-men", "nasalIrreg"],
  "agenda": ["aʒɛ̃da", "a:a|g:ʒ|en:ɛ̃|d:d|a:a", "a-gen-da", "nasalIrreg"],
  "bonheur": ["bɔnœʁ", "b:b|on:ɔn|h:|eu:œ|r:ʁ", "bon-heur", "denasal"],
  "inhumain": ["inymɛ̃", "in:in|h:|u:y|m:m|ain:ɛ̃", "in-hu-main", "denasal"],
  "dessus": ["dəsy", "d:d|e:ə|ss:s|u:y|s:", "des-sus", "vowel"],
  "dessous": ["dəsu", "d:d|e:ə|ss:s|ou:u|s:", "des-sous", "vowel"],
  "ressembler": ["ʁəsɑ̃ble", "r:ʁ|e:ə|ss:s|em:ɑ̃|bl:bl|er:e", "res-sem-bler", "vowel"],
  "samedi": ["samdi", "s:s|a:a|m:m|e:|d:d|i:i", "sa-me-di", "silent"],
  "médecin": ["medsɛ̃", "m:m|é:e|d:d|e:|c:s|in:ɛ̃", "mé-de-cin", "silent"],
  "médecine": ["medsin", "m:m|é:e|d:d|e:|c:s|i:i|n:n|e:", "mé-de-cine", "silent"],
  "acheter": ["aʃte", "a:a|ch:ʃ|e:|t:t|er:e", "a-che-ter", "silent"],
  "appeler": ["aple", "a:a|pp:p|e:|l:l|er:e", "ap-pe-ler", "silent"],
  "album": ["albɔm", "a:a|l:l|b:b|u:ɔ|m:m", "al-bum", "loan"],
  "islam": ["islam", "i:i|s:s|l:l|a:a|m:m", "is-lam", "loan"],
  "maximum": ["maksimɔm", "m:m|a:a|x:ks|i:i|m:m|u:ɔ|m:m", "ma-xi-mum", "loan"],
  "minimum": ["minimɔm", "m:m|i:i|n:n|i:i|m:m|u:ɔ|m:m", "mi-ni-mum", "loan"],
  // glide / ay-oy-uy / ï ë
  "aiguille": ["eɡɥij", "ai:e|g:ɡ|ui:ɥi|ll:j|e:", "ai-guille", "glide"],
  "aigu": ["eɡy", "ai:e|gu:ɡy", "ai-gu", "glide"],
  "aiguë": ["eɡy", "ai:e|g:ɡ|u:y|ë:", "ai-guë", "glide"],
  "ambiguïté": ["ɑ̃biɡɥite", "am:ɑ̃|b:b|i:i|g:ɡ|u:ɥ|ï:i|t:t|é:e", "am-bi-guï-té", "glide"],
  "linguistique": ["lɛ̃ɡɥistik", "l:l|in:ɛ̃|gu:ɡɥ|i:i|s:s|t:t|i:i|qu:k|e:", "lin-guis-tique", "glide"],
  "pays": ["pei", "p:p|ay:ei|s:", "pays", "glide"],
  "paysage": ["peizaʒ", "p:p|ay:ei|s:z|a:a|g:ʒ|e:", "pay-sage", "glide"],
  "payer": ["peje", "p:p|ay:ej|er:e", "pay-er", "glide"],
  "essayer": ["eseje", "e:e|ss:s|ay:ej|er:e", "es-say-er", "glide"],
  "balayer": ["baleje", "b:b|a:a|l:l|ay:ej|er:e", "ba-lay-er", "glide"],
  "aboyer": ["abwaje", "a:a|b:b|oy:waj|er:e", "a-boy-er", "glide"],
  "appuyer": ["apɥije", "a:a|pp:p|uy:ɥij|er:e", "ap-puy-er", "glide"],
  "naïf": ["naif", "n:n|a:a|ï:i|f:f", "na-ïf", "vowel"],
  "haïr": ["aiʁ", "h:|a:a|ï:i|r:ʁ", "ha-ïr", "vowel"],
  "noël": ["nɔɛl", "n:n|o:ɔ|ë:ɛ|l:l", "no-ël", "vowel"],
  "canoë": ["kanoe", "c:k|a:a|n:n|o:o|ë:e", "ca-no-ë", "vowel"],
  "coïncidence": ["kɔɛ̃sidɑ̃s", "c:k|o:ɔ|ïn:ɛ̃|c:s|i:i|d:d|en:ɑ̃|c:s|e:", "co-ïn-ci-dence", "nasalIrreg"],
  "héroïne": ["eʁɔin", "h:|é:e|r:ʁ|o:ɔ|ï:i|n:n|e:", "hé-ro-ïne", "vowel"],
  "cuiller": ["kɥijɛʁ", "c:k|ui:ɥi|ll:j|er:ɛʁ", "cuil-ler", "glide"],
  "cuillère": ["kɥijɛʁ", "c:k|ui:ɥi|ll:j|è:ɛ|r:ʁ|e:", "cuil-lère", "glide"],
  "juillet": ["ʒɥijɛ", "j:ʒ|ui:ɥi|ll:j|e:ɛ|t:", "juil-let", "glide"],
  // final -ai pronounced [ɛ]
  "balai": ["balɛ", "b:b|a:a|l:l|ai:ɛ", "ba-lai", "vowel"],
  "délai": ["delɛ", "d:d|é:e|l:l|ai:ɛ", "dé-lai", "vowel"],
  "essai": ["esɛ", "e:e|ss:s|ai:ɛ", "es-sai", "vowel"],
  "quai": ["kɛ", "qu:k|ai:ɛ", "quai", "vowel"],
  "mai": ["mɛ", "m:m|ai:ɛ", "mai", "vowel"],
  "vrai": ["vʁɛ", "v:v|r:ʁ|ai:ɛ", "vrai", "vowel"],
  "gai": ["ɡe", "g:ɡ|ai:e", "gai", "vowel"],
  // consonant irregulars
  "diagnostic": ["djaɡnɔstik", "d:d|i:j|a:a|g:ɡ|n:n|o:ɔ|s:s|t:t|i:i|c:k", "di-a-gnos-tic", "consonant"],
  "stagnant": ["staɡnɑ̃", "s:s|t:t|a:a|g:ɡ|n:n|an:ɑ̃|t:", "sta-gnant", "consonant"],
  "suggérer": ["syɡʒeʁe", "s:s|u:y|gg:ɡʒ|é:e|r:ʁ|er:e", "sug-gé-rer", "consonant"],
  "transit": ["tʁɑ̃zit", "t:t|r:ʁ|an:ɑ̃|s:z|i:i|t:t", "tran-sit", "consonant"],
  "yacht": ["jot", "y:j|a:o|ch:|t:t", "yacht", "loan"],
  // loanwords
  "weekend": ["wikɛnd", "w:w|ee:i|k:k|e:ɛ|n:n|d:d", "week-end", "loan"],
  "football": ["futbol", "f:f|oo:u|t:t|b:b|all:ol", "foot-ball", "loan"],
  "basket": ["baskɛt", "b:b|a:a|s:s|k:k|e:ɛ|t:t", "bas-ket", "loan"],
  "tennis": ["tenis", "t:t|e:e|nn:n|i:i|s:s", "ten-nis", "loan"],
  "sandwich": ["sɑ̃dwitʃ", "s:s|an:ɑ̃|d:d|w:w|i:i|ch:tʃ", "sand-wich", "loan"],
  "hamburger": ["ɑ̃buʁɡœʁ", "h:|am:ɑ̃|b:b|u:u|r:ʁ|g:ɡ|e:œ|r:ʁ", "ham-bur-ger", "loan"],
  "pizza": ["pidza", "p:p|i:i|zz:dz|a:a", "piz-za", "loan"],
  "spaghetti": ["spaɡeti", "s:s|p:p|a:a|gh:ɡ|e:e|tt:t|i:i", "spa-ghet-ti", "loan"],
  "parking": ["paʁkiŋ", "p:p|a:a|r:ʁ|k:k|i:i|ng:ŋ", "par-king", "loan"],
  "shopping": ["ʃɔpiŋ", "sh:ʃ|o:ɔ|pp:p|i:i|ng:ŋ", "shop-ping", "loan"],
  "jogging": ["dʒɔɡiŋ", "j:dʒ|o:ɔ|gg:ɡ|i:i|ng:ŋ", "jog-ging", "loan"],
  "camping": ["kɑ̃piŋ", "c:k|am:ɑ̃|p:p|i:i|ng:ŋ", "cam-ping", "loan"],
  "meeting": ["mitiŋ", "m:m|ee:i|t:t|i:i|ng:ŋ", "mee-ting", "loan"],
  "leader": ["lidœʁ", "l:l|ea:i|d:d|e:œ|r:ʁ", "lea-der", "loan"],
  "steak": ["stɛk", "s:s|t:t|ea:ɛ|k:k", "steak", "loan"],
  "toast": ["tost", "t:t|oa:o|s:s|t:t", "toast", "loan"],
  "club": ["klœb", "c:k|l:l|u:œ|b:b", "club", "loan"],
  "pub": ["pœb", "p:p|u:œ|b:b", "pub", "loan"],
  "jazz": ["dʒaz", "j:dʒ|a:a|zz:z", "jazz", "loan"],
  "rock": ["ʁɔk", "r:ʁ|o:ɔ|ck:k", "rock", "loan"],
  "rap": ["ʁap", "r:ʁ|a:a|p:p", "rap", "loan"],
  "show": ["ʃo", "sh:ʃ|ow:o", "show", "loan"],
  "clown": ["klun", "c:k|l:l|ow:u|n:n", "clown", "loan"],
  "cowboy": ["kobɔj", "c:k|ow:o|b:b|oy:ɔj", "cow-boy", "loan"],
  "chewinggum": ["ʃwiŋɡɔm", "ch:ʃ|ew:w|i:i|ng:ŋ|g:ɡ|u:ɔ|m:m", "chew-ing-gum", "loan"],
  "tshirt": ["tiʃœʁt", "t:ti|sh:ʃ|ir:œʁ|t:t", "t-shirt", "loan"],
  "jean": ["dʒin", "j:dʒ|ea:i|n:n", "jean", "loan"],
  "short": ["ʃɔʁt", "sh:ʃ|o:ɔ|r:ʁ|t:t", "short", "loan"],
  "sweat": ["swɛt", "s:s|w:w|ea:ɛ|t:t", "sweat", "loan"],
  "brunch": ["bʁœntʃ", "b:b|r:ʁ|u:œ|n:n|ch:tʃ", "brunch", "loan"],
  "lunch": ["lœntʃ", "l:l|u:œ|n:n|ch:tʃ", "lunch", "loan"],
  "coach": ["kotʃ", "c:k|oa:o|ch:tʃ", "coach", "loan"],
  "match": ["matʃ", "m:m|a:a|t:|ch:tʃ", "match", "loan"],
  "maillot": ["majo", "m:m|ai:a|ll:j|o:o|t:", "mail-lot", "glide"],
  "caillou": ["kaju", "c:k|ai:a|ll:j|ou:u", "cail-lou", "glide"],
  "aquarium": ["akwaʁjɔm", "a:a|qu:kw|a:a|r:ʁ|i:j|um:ɔm", "a-qua-rium", "loan"],
  "but": ["byt", "b:b|u:y|t:t", "but", "finalPronounced"],
  "verrai": ["vɛʁe", "v:v|e:ɛ|rr:ʁ|ai:e", "ver-rai", "vowel"],
  "client": ["klijɑ̃", "c:k|l:l|i:ij|en:ɑ̃|t:", "cli-ent", "glide"],
  "bourgeon": ["buʒɔ̃", "b:b|ou:u|r:|ge:ʒ|on:ɔ̃", "bour-geon", "silent"],
  "restaurant": ["ʁɛstɔʁɑ̃", "r:ʁ|e:ɛ|s:s|t:t|au:ɔ|r:ʁ|an:ɑ̃|t:", "res-tau-rant", "vowel"],
  "situation": ["sityasjɔ̃", "s:s|i:i|t:t|u:y|a:a|ti:sj|on:ɔ̃", "si-tu-a-tion", "glide"],
  "excellent": ["ɛkselɑ̃", "e:ɛ|xc:ks|e:e|ll:l|ent:ɑ̃", "ex-cell-ent", "vowel"],
  "pied": ["pje", "p:p|i:j|e:e|d:", "pied", "vowel"],
  "grosse": ["ɡʁos", "g:ɡ|r:ʁ|o:o|ss:s|e:", "grosse", "vowel"],
  "yaourt": ["jauʁt", "y:j|a:a|ou:u|r:ʁ|t:t", "ya-ourt", "loan"],
  "yoga": ["joɡa", "y:j|o:o|g:ɡ|a:a", "yo-ga", "loan"],
  "où": ["u", "où:u", "où", "function"],
  "rendezvous": ["ʁɑ̃devu", "r:ʁ|en:ɑ̃|d:d|ez:e|v:v|ou:u|s:", "ren-dez-vous", "silent"],
  "étudient": ["etydjɑ̃", "é:e|t:t|u:y|d:d|ient:jɑ̃", "é-tu-dient", "nasalIrreg"],
  "copient": ["kɔpjɑ̃", "c:k|o:ɔ|p:p|ient:jɑ̃", "co-pient", "nasalIrreg"],
  "oublient": ["ublijɑ̃", "ou:u|bl:bli|ient:jɑ̃", "ou-blient", "nasalIrreg"],
  "associent": ["asɔsjɑ̃", "a:a|ss:s|o:ɔ|c:s|ient:jɑ̃", "as-so-cient", "nasalIrreg"],
  "rient": ["ʁi", "r:ʁ|i:i|ent:", "rient", "silent"],
  "sourient": ["suʁi", "s:s|ou:u|r:ʁ|i:i|ent:", "sou-rient", "silent"],
  "longtemps": ["lɔ̃tɑ̃", "l:l|on:ɔ̃|g:|t:t|em:ɑ̃|ps:", "long-temps", "silent"],
  "bientôt": ["bjɛ̃to", "b:b|ien:jɛ̃|t:t|ô:o|t:", "bien-tôt", "nasalIrreg"],
  "néanmoins": ["neɑ̃mwɛ̃", "n:n|é:e|an:ɑ̃|m:m|oin:wɛ̃|s:", "né-an-moins", "nasalIrreg"],
  "crient": ["kʁijɑ̃", "c:k|r:ʁ|ient:ijɑ̃", "crient", "nasalIrreg"],
  "prient": ["pʁijɑ̃", "p:p|r:ʁ|ient:ijɑ̃", "prient", "nasalIrreg"],
};

export const DECODER_EXCEPTIONS: Record<
  string,
  { ipa: string; chunks: [string, string][]; syllables: string[]; note: Note }
> = Object.fromEntries(
  Object.entries(RAW_EXCEPTIONS).map(([word, [ipa, chunkSpec, syllableSpec, code]]) => [
    word,
    {
      ipa,
      chunks: chunkSpec.split("|").map((part) => {
        const idx = part.indexOf(":");
        return [part.slice(0, idx), part.slice(idx + 1)] as [string, string];
      }),
      syllables: syllableSpec.split("-"),
      note: EXCEPTION_NOTES[code](word, ipa),
    },
  ]),
);

/** Practice pool for reading mode: varied graphemes, everyday words. */
export const DECODER_PRACTICE_WORDS: string[] = [...new Set([
  "bateau", "maison", "grenouille", "beaucoup", "travail", "soleil", "bouteille",
  "montagne", "chocolat", "fromage", "voiture", "oiseau", "poisson", "famille",
  "fille", "vanille", "oreille", "feuille", "citrouille", "bataille", "taille",
  "conseil", "appareil", "sommeil", "réveil", "détail", "portail", "champagne",
  "campagne", "gagner", "poignée", "signature", "cuisine", "magasin", "cousin",
  "voisin", "saison", "raison", "poison", "plaisir", "désir", "musique",
  "visiter", "rose", "chose", "poser", "école", "hôtel", "hôpital", "forêt",
  "fête", "tête", "côté", "rôle", "drôle", "contrôle", "pâté", "château",
  "gâteau", "âge", "pâte", "île", "dîner", "goûter", "sûr", "mûr", "août",
  "femme", "monsieur", "oignon", "ville", "mille", "tranquille", "fils",
  "œil", "yeux", "outil", "gentil", "fusil", "second", "examen", "chaos",
  "chorale", "aspect", "respect", "vingt", "cerf", "nerf", "œufs", "bœufs",
  "gaz", "bus", "ours", "porc", "tabac", "estomac", "automne", "compte",
  "doigt", "clef", "sept", "huit", "six", "dix", "cinq", "neuf", "deux",
  "trois", "quatre", "douze", "seize", "soixante", "cent", "mille", "million",
  "enfant", "restaurant", "étudiant", "important", "intéressant", "amusant",
  "surprenant", "étonnant", "passionnant", "fatigant", "suffisant", "brillant",
  "charmant", "élégant", "géant", "devant", "pendant", "suivant", "courant",
  "vivant", "bonjour", "toujours", "amour", "retour", "détour", "séjour",
  "noir", "soir", "voir", "pouvoir", "devoir", "recevoir", "espoir", "miroir",
  "couloir", "trottoir", "nation", "patient", "démocratie", "patience",
  "initial", "question", "gestion", "partie", "sortie", "garantie", "amitié",
  "métier", "pitié", "moitié", "attention", "situation", "information",
  "éducation", "préparation", "conversation", "président", "présent", "absent",
  "urgent", "client", "différent", "excellent", "fréquent", "récent",
  "accident", "gouvernement", "appartement", "document", "instrument",
  "sentiment", "lentement", "doucement", "vraiment", "seulement", "également",
  "normalement", "probablement", "évidemment", "prudemment", "souvent",
  "comment", "moment", "argent", "parent", "parlent", "mangent", "aiment",
  "travaillent", "regardent", "écoutent", "jouent", "chantent", "dansent",
  "arrivent", "habitent", "pensent", "trouvent", "demandent", "cherchent",
  "commencent", "finissent", "choisissent", "dorment", "partent", "sortent",
  "viennent", "prennent", "disent", "peuvent", "veulent", "savent", "voient",
  "bonne", "année", "ennemi", "pomme", "femme", "semaine", "plaine", "fine",
  "lune", "brune", "une", "bon", "nom", "pain", "main", "demain", "plein",
  "peinture", "ceinture", "vin", "matin", "important", "impossible", "image",
  "brun", "lundi", "parfum", "coin", "loin", "point", "moins", "joindre",
  "bien", "chien", "vient", "tient", "ancien", "musicien", "parisien",
  "italien", "mer", "hiver", "fer", "enfer", "cher", "amer", "fier", "hier",
  "cancer", "super", "parler", "manger", "regarder", "travailler", "écouter",
  "jouer", "aimer", "habiter", "penser", "trouver", "demander", "chercher",
  "commencer", "premier", "dernier", "cahier", "papier", "escalier",
  "infirmier", "boulanger", "étranger", "léger", "danger", "passager",
  "parlez", "allez", "venez", "assez", "nez", "chez", "parlerai", "vrai",
  "mai", "balai", "délai", "essai", "quai", "chat", "petit", "nuit", "fruit",
  "lait", "mot", "trop", "coup", "grand", "pied", "nid", "froid", "chaud",
  "long", "sang", "bourg", "plomb", "sac", "lac", "sec", "avec", "public",
  "choc", "bloc", "chef", "neuf", "actif", "sportif", "sel", "sol", "mal",
  "cheval", "texte", "excuse", "exprès", "expliquer", "extérieur", "exercice",
  "exemple", "exister", "exiger", "deuxième", "sixième", "dixième", "paix",
  "voix", "croix", "noix", "prix", "riz", "souris", "tapis", "pays", "paysage",
  "moyen", "voyage", "essayer", "payer", "balayer", "aboyer", "essuyer",
  "appuyer", "nettoyer", "employer", "envoyer", "crayon", "rayon", "citoyen",
  "lycéen", "européen", "science", "conscience", "expérience", "existence",
  "assistance", "résistance", "distance", "importance", "naissance",
  "connaissance", "puissance", "souffrance", "espérance", "ignorance",
  "tolérance", "différence", "préférence", "référence", "conférence",
  "défense", "réponse", "annonce", "avance", "présence", "absence", "urgence",
  "héros", "haricot", "honte", "hasard", "haut", "hache", "haine", "hôtel",
  "hôpital", "histoire", "homme", "heure", "heureux", "hiver", "habiter",
  "petit", "semaine", "cheval", "demain", "repas", "regard", "lever", "venir",
  "fenêtre", "chemise", "brebis", "retour", "devant", "secret", "degré",
  "regret", "merci", "belle", "terre", "lettre", "espace", "rester", "espoir",
  "effort", "dessin", "descendre", "essentiel", "effet", "effacer", "samedi",
  "médecin", "acheter", "appeler", "jeter", "mener", "peser", "semer",
  "porte", "pomme", "homme", "nord", "fort", "orange", "tomate", "avocat",
  "photo", "moto", "piano", "radio", "vidéo", "nouveau", "cadeau", "vélo",
  "repos", "gros", "dos", "bleu", "feu", "jeu", "peu", "deux", "fleur",
  "peur", "seul", "jeune", "peuple", "meuble", "jeudi", "europe", "sœur",
  "cœur", "vœu", "nœud", "œuvre", "manœuvre", "lumière", "rivière", "manière",
  "prière", "carrière", "derrière", "première", "dernière", "étrangère",
  "avion", "lion", "pied", "client", "oublier", "plier", "crier", "trier",
  "prier", "lier", "nier", "étudier", "copier", "associer", "nuit", "fruit",
  "huile", "cuire", "suivre", "suis", "depuis", "juin", "tuer", "situer",
  "continuer", "saluer", "évaluer", "rue", "vue", "venue", "stylo", "rythme",
  "yaourt", "yoga", "yeux", "accident", "succès", "accès", "vaccin",
  "occident", "accord", "suggérer", "mangeable", "bourgeon", "pigeon",
  "guerre", "guitare", "guide", "quand", "qui", "que", "quoi", "qualité",
  "quantité", "question", "science", "scène", "scandale", "schéma", "théâtre",
  "rhume", "photo", "pharmacie", "téléphone", "montagne", "champagne",
  "accompagner", "compagne", "diagnostic", "stagnant", "transit", "album",
  "islam", "maximum", "minimum", "weekend", "football", "basket", "tennis",
  "sandwich", "hamburger", "pizza", "spaghetti", "parking", "shopping",
  "jogging", "camping", "meeting", "leader", "steak", "toast", "club", "pub",
  "jazz", "rock", "rap", "show", "clown", "cowboy", "jean", "short", "sweat",
  "brunch", "lunch", "coach", "match", "solennel", "emmener", "ennui",
  "ennuyeux", "condamner", "baptême", "sculpture", "sculpteur", "dompter",
  "prompt", "exempt", "temps", "corps", "poids", "aiguille", "aigu",
  "ambiguïté", "linguistique", "maïs", "naïf", "haïr", "noël", "canoë",
  "coïncidence", "héroïne", "cuiller", "cuillère", "juillet", "osciller",
  "distiller", "illustrer", "illusion", "illégal", "illisible", "village",
  "million", "milliard", "millier", "tranquille",
])];

/* ------------------------------------------------------------------ */
/* Normalization, respelling, syllables                                */
/* ------------------------------------------------------------------ */

export function normalizeDecoderWord(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .replace(/['\-\s.,!?;:«»()[\]"]/g, "");
}

const VOWEL_LETTERS = "aeiouyàâäéèêëîïôöùûüÿœæ";
const isVowelLetter = (ch: string | undefined): boolean =>
  ch !== undefined && VOWEL_LETTERS.includes(ch);
const isConsonantLetter = (ch: string | undefined): boolean =>
  ch !== undefined && /[bcdfghjklmnpqrstvwxzç]/.test(ch);

/** Simple readable respelling from IPA: ou, an~, on~, in~, ch, j, gn, eu… */
function ipaToRespelling(ipa: string): string {
  let out = "";
  for (let i = 0; i < ipa.length; i++) {
    const two = ipa.slice(i, i + 2);
    if (two === "tʃ") { out += "tch"; i++; continue; }
    if (two === "dʒ") { out += "dj"; i++; continue; }
    const ch = ipa[i];
    const nasal = ipa[i + 1] === "̃";
    if (nasal) {
      out += ch === "ɑ" ? "an~" : ch === "ɔ" ? "on~" : ch === "ɛ" ? "in~" : ch === "œ" ? "un~" : ch + "~";
      i++;
      continue;
    }
    switch (ch) {
      case "ʃ": out += "ch"; break;
      case "ʒ": out += "j"; break;
      case "ɲ": out += "gn"; break;
      case "ŋ": out += "ng"; break;
      case "ɥ": out += "u"; break;
      case "y": out += "u"; break;
      case "ø": case "œ": out += "eu"; break;
      case "ə": out += "e"; break;
      case "ɛ": out += "è"; break;
      case "e": out += "é"; break;
      case "ɑ": out += "a"; break;
      case "ɔ": case "o": out += "o"; break;
      case "u": out += "ou"; break;
      case "j": out += "y"; break;
      case "ɡ": out += "g"; break;
      case "ʁ": out += "r"; break;
      default: out += ch;
    }
  }
  return out;
}

interface InternalChunk extends DecodedChunk {
  nucleus: boolean;
}
const hasNucleus = (ipa: string): boolean => /[aeɛiɔouyøœəɑ]/.test(ipa);

function makeChunk(text: string, ipa: string, ruleKey?: string, nasal = false): InternalChunk {
  return {
    text,
    ipa,
    silent: ipa === "",
    nasal,
    rule: ruleKey ? RULES[ruleKey] : genericRule(text, ipa),
    nucleus: hasNucleus(ipa),
  };
}

/**
 * Orthographic syllables from chunks: onset consonants go with the
 * following vowel (ba-teau, tra-vail), a nasal chunk stays whole,
 * silent finals attach to the last syllable, and a double consonant
 * between vowels splits (an-née, pois-son).
 */
function syllabify(word: string, chunks: InternalChunk[]): { syllables: string[]; syllableIpas: string[] } {
  const nuclei = chunks.map((c, i) => (c.nucleus ? i : -1)).filter((i) => i >= 0);
  if (nuclei.length === 0) return { syllables: [word], syllableIpas: [chunks.map((c) => c.ipa).join("")] };

  // pieces may split a double-consonant chunk across a boundary
  type Piece = { text: string; ipa: string; chunkIndex: number };
  const pieces: Piece[] = chunks.map((c, i) => ({ text: c.text, ipa: c.ipa, chunkIndex: i }));
  const boundaryPieceIndex: number[] = []; // piece index where each new syllable starts

  for (let k = 0; k < nuclei.length - 1; k++) {
    const a = nuclei[k];
    const b = nuclei[k + 1];
    const between = chunks.slice(a + 1, b);
    let onsetChunk = b; // first chunk of next syllable
    if (between.length === 1) {
      const only = between[0];
      if (only.text.length === 2 && only.text[0] === only.text[1] && isConsonantLetter(only.text[0])) {
        // split double consonant: first letter coda, second onset
        const idx = pieces.findIndex((p) => p.chunkIndex === a + 1);
        pieces.splice(
          idx,
          1,
          { text: only.text[0], ipa: "", chunkIndex: a + 1 },
          { text: only.text[1], ipa: only.ipa, chunkIndex: a + 1 },
        );
        boundaryPieceIndex.push(idx + 1);
        continue;
      }
      onsetChunk = a + 1;
    } else if (between.length >= 2) {
      const last = between[between.length - 1];
      const prev = between[between.length - 2];
      const glideOnset = ["j", "w", "ɥ"].includes(last.ipa);
      const liquidCluster =
        ["p", "b", "t", "d", "k", "ɡ", "f", "v"].includes(prev.ipa) &&
        ["ʁ", "l"].includes(last.ipa);
      onsetChunk = glideOnset || liquidCluster ? b - 2 : b - 1;
    }
    const idx = pieces.findIndex((p) => p.chunkIndex === onsetChunk);
    boundaryPieceIndex.push(idx);
  }

  const syllables: string[] = [];
  const syllableIpas: string[] = [];
  let start = 0;
  for (const boundary of [...boundaryPieceIndex, pieces.length]) {
    const slice = pieces.slice(start, boundary);
    syllables.push(slice.map((p) => p.text).join(""));
    syllableIpas.push(slice.map((p) => p.ipa).join(""));
    start = boundary;
  }
  return { syllables, syllableIpas };
}

function respellingFromSyllables(syllableIpas: string[]): string {
  return syllableIpas.map(ipaToRespelling).filter(Boolean).join("-");
}

/* ------------------------------------------------------------------ */
/* Rule engine                                                         */
/* ------------------------------------------------------------------ */

interface ParseResult {
  chunks: InternalChunk[];
  heuristic: boolean;
  ambiguousEntAlt?: string; // alternative IPA when -ent is ambiguous
}

function entDecision(word: string): { mode: "silent" | "nasal"; ambiguous: boolean } {
  if (word in AMBIGUOUS_ENT) return { mode: "nasal", ambiguous: true };
  if (ENT_SILENT.has(word)) return { mode: "silent", ambiguous: false };
  if (ENT_PRONOUNCED.has(word)) return { mode: "nasal", ambiguous: false };
  if (/(aient|issent|ellent|ettent|èvent|ènent|èrent|oient)$/.test(word))
    return { mode: "silent", ambiguous: false };
  if (word.endsWith("ment")) return { mode: "nasal", ambiguous: false }; // bâtiment, logement
  const before = word[word.length - 4];
  if (isVowelLetter(before)) return { mode: "silent", ambiguous: false }; // jouent, créent
  // Unknown -ent is genuinely ambiguous without context.
  const nasalPrimary = /(ment|dent|gent|sent|tent|vent|cent|lent)$/.test(word);
  return { mode: nasalPrimary ? "nasal" : "silent", ambiguous: true };
}

const OBSTRUENT_LIQUID = new Set(["cl", "bl", "pl", "gl", "fl", "cr", "br", "pr", "tr", "dr", "gr", "fr", "vr"]);

function parseWord(w: string): ParseResult {
  const chunks: InternalChunk[] = [];
  let heuristic = false;
  let ambiguousEntAlt: string | undefined;
  let i = 0;
  const push = (text: string, ipa: string, ruleKey?: string, nasal = false) => {
    chunks.push(makeChunk(text, ipa, ruleKey, nasal));
    i += text.length;
  };

  while (i < w.length) {
    const rest = w.slice(i);
    const c = w[i];
    const next = w[i + 1];
    const prev = w[i - 1];

    /* ---- endings ---- */
    if (rest === "emment" || rest === "amment") {
      heuristic = true;
      push(rest, "amɑ̃", "ement", true);
      break;
    }
    if (rest === "ement" && i > 0) {
      heuristic = true;
      const clusterBefore =
        isConsonantLetter(prev) && isConsonantLetter(w[i - 2]) && !"nm".includes(w[i - 2]);
      push(rest, clusterBefore ? "əmɑ̃" : "mɑ̃", "ement", true);
      break;
    }
    if (rest === "ent" && i > 0) {
      heuristic = true;
      const d = entDecision(w);
      if (d.mode === "nasal") push(rest, "ɑ̃", "entNasal", true);
      else push(rest, "", "entSilent");
      if (d.ambiguous) {
        const soFar = chunks.map((ch) => ch.ipa).join("");
        ambiguousEntAlt =
          AMBIGUOUS_ENT[w] ?? (d.mode === "nasal" ? soFar.replace(/ɑ̃$/, "") : soFar + "ɑ̃");
      }
      break;
    }
    if (rest === "er" && i > 0) {
      heuristic = true;
      if (ER_PRONOUNCED.has(w)) push(rest, "ɛʁ", "erEr");
      else push(rest, "e", "erE");
      break;
    }
    if (rest === "ez" && i > 0) {
      push(rest, "e", "ez");
      break;
    }
    if (rest === "ai" && i > 0) {
      heuristic = true;
      push(rest, "e", "aiFinal");
      break;
    }

    /* ---- glide groups: -aille/-eille/-euille/-ouille/-ille ---- */
    if (rest.startsWith("ouille") && (rest.length === 6 || rest === "ouilles")) { push("ouille", "uj", "ouille"); continue; }
    if (rest.startsWith("euille") && (rest.length === 6 || rest === "euilles")) { push("euille", "œj", "euille"); continue; }
    if (rest.startsWith("eille") && (rest.length === 5 || rest === "eilles")) { push("eille", "ɛj", "eille"); continue; }
    if (rest.startsWith("aille") && (rest.length === 5 || rest === "ailles")) { push("aille", "aj", "aille"); continue; }
    if (rest.startsWith("ille") && (rest.length === 4 || rest === "illes")) {
      push("ille", "ij", "ille"); continue;
    }
    if (rest.startsWith("ouill") && isVowelLetter(w[i + 4])) { push("ouill", "uj", "ouille"); continue; }
    if (rest.startsWith("euill") && isVowelLetter(w[i + 4])) { push("euill", "œj", "euille"); continue; }
    if (rest.startsWith("eill") && isVowelLetter(w[i + 4])) { push("eill", "ej", "eille"); continue; } // conseiller, veiller
    if (rest.startsWith("aill") && isVowelLetter(w[i + 4])) { push("aill", "aj", "aille"); continue; }
    if (
      (rest.startsWith("ouil") || rest.startsWith("euil") || rest.startsWith("eil") || rest.startsWith("ail")) &&
      (rest.length === (rest[1] === "u" ? 4 : 3) || /^[ouil|euil|eil|ail]s$/.test(rest) || rest.endsWith("s") && rest.length <= 5)
    ) {
      const g = rest.startsWith("ouil") ? "ouil" : rest.startsWith("euil") ? "euil" : rest.startsWith("eil") ? "eil" : "ail";
      if (rest === g || rest === g + "s") {
        const ipa = g === "ouil" ? "uj" : g === "euil" ? "œj" : g === "eil" ? "ɛj" : "aj";
        push(g, ipa, g === "ail" ? "ail" : g === "eil" ? "eil" : g === "euil" ? "euille" : "ouille");
        continue;
      }
    }

    /* ---- long vowel graphemes ---- */
    if (rest.startsWith("eau")) { push("eau", "o", "eau"); continue; }
    if (rest.startsWith("oeu") || rest.startsWith("œu")) {
      const g = rest.startsWith("oeu") ? "oeu" : "œu";
      const after = w[i + g.length];
      const after2 = w[i + g.length + 1];
      const closed =
        after !== undefined &&
        isConsonantLetter(after) &&
        (after2 === undefined
          ? "rflc".includes(after)
          : isVowelLetter(after2) || (isConsonantLetter(after2) && (w[i + g.length + 2] === "e" || w[i + g.length + 2] === undefined)));
      push(g, closed ? "œ" : "ø", "oeu");
      continue;
    }
    if (rest.startsWith("ouin") && !isVowelLetter(w[i + 4])) { push("ouin", "wɛ̃", "oin", true); continue; }
    if (rest.startsWith("oin") && !isVowelLetter(w[i + 3])) { push("oin", "wɛ̃", "oin", true); continue; }
    if (rest.startsWith("uin") && (rest.length === 3 || rest === "uins")) {
      push("uin", "ɥɛ̃", "ui", true); continue;
    }
    if (
      rest.startsWith("ien") &&
      (rest === "ien" || rest === "iens" || rest === "ient") &&
      !OBSTRUENT_LIQUID.has(w.slice(i - 2, i))
    ) {
      push("ien", "jɛ̃", "ien", true);
      continue;
    }
    if (rest.startsWith("tion") && prev !== "s") { push("tion", "sjɔ̃", "tion", true); continue; }
    if (
      (rest.startsWith("ain") || rest.startsWith("ein")) &&
      !isVowelLetter(w[i + 3]) &&
      w[i + 3] !== "n"
    ) {
      push(rest.slice(0, 3), "ɛ̃", "nasalIn", true);
      continue;
    }

    /* ---- nasal digraphs (denasalized before vowel / double n-m) ---- */
    const nasal2 = rest.slice(0, 2);
    const NASAL_IPA: Record<string, [string, string]> = {
      an: ["ɑ̃", "nasalAn"], en: ["ɑ̃", "nasalAn"], am: ["ɑ̃", "nasalAn"], em: ["ɑ̃", "nasalAn"],
      on: ["ɔ̃", "nasalOn"], om: ["ɔ̃", "nasalOn"],
      in: ["ɛ̃", "nasalIn"], im: ["ɛ̃", "nasalIn"], yn: ["ɛ̃", "nasalIn"], ym: ["ɛ̃", "nasalIn"],
      un: ["œ̃", "nasalUn"], um: ["œ̃", "nasalUn"],
    };
    if (nasal2 in NASAL_IPA) {
      const after = w[i + 2];
      const after2 = w[i + 3];
      const doubleNasal = after === "n" || after === "m";
      const beforeVowel = isVowelLetter(after);
      const beforeHvowel = after === "h" && isVowelLetter(after2);
      if (!beforeVowel && !doubleNasal && !beforeHvowel) {
        const [baseIpa, ruleKey] = NASAL_IPA[nasal2];
        const ipa = nasal2 === "en" && (prev === "é" || prev === "y") ? "ɛ̃" : baseIpa;
        push(nasal2, ipa, ruleKey, true);
        continue;
      }
      // otherwise fall through: oral vowel + pronounced n/m (bonne, année…)
    }

    /* ---- ay / oy / uy before a vowel ---- */
    if ((rest.startsWith("ay") || rest.startsWith("oy") || rest.startsWith("uy")) && isVowelLetter(w[i + 2])) {
      const g = rest.slice(0, 2);
      push(g, g === "ay" ? "ɛj" : g === "oy" ? "waj" : "ɥij", g);
      continue;
    }

    /* ---- consonant digraphs ---- */
    if (rest.startsWith("sch")) { push("sch", "ʃ", "sch"); continue; }
    if (rest.startsWith("ch")) { push("ch", "ʃ", "ch"); continue; }
    if (rest.startsWith("ph")) { push("ph", "f", "ph"); continue; }
    if (rest.startsWith("th")) { push("th", "t", "th"); continue; }
    if (rest.startsWith("rh")) { push("rh", "ʁ", "rh"); continue; }
    if (rest.startsWith("gn")) { push("gn", "ɲ", "gn"); continue; }
    if (rest.startsWith("qu")) { push("qu", "k", "qu"); continue; }
    if (rest.startsWith("gu") && next !== undefined && "eiyéèê".includes(w[i + 2] ?? " ")) {
      push("gu", "ɡ", "gu"); continue;
    }
    if (rest.startsWith("sc")) {
      const soft = "eiyéèê".includes(w[i + 2] ?? " ");
      push("sc", soft ? "s" : "sk", soft ? "scSoft" : "scHard");
      continue;
    }
    if (rest.startsWith("cc")) {
      const soft = "eiyéèê".includes(w[i + 2] ?? " ");
      push("cc", soft ? "ks" : "k", soft ? "ccSoft" : "ccHard");
      continue;
    }
    if (rest.startsWith("gg")) { push("gg", "ɡ", "doubleCons"); continue; }
    if (rest.startsWith("ge") && "aouàâô".includes(w[i + 2] ?? " ")) {
      push("ge", "ʒ", "ge"); continue;
    }
    if (rest.startsWith("xc") && "eiyéèê".includes(w[i + 2] ?? " ")) {
      heuristic = true;
      push("xc", "ks", "xKs"); continue;
    }
    if (rest.startsWith("ss")) { push("ss", "s", "ss"); continue; }
    if (rest.startsWith("ll") && prev === "i" && isVowelLetter(w[i + 2])) {
      push("ll", "j", "ill"); continue;
    }
    if (
      next === c && isConsonantLetter(c) &&
      "bcdfgklmnpqrtvzx".includes(c)
    ) {
      const single: Record<string, string> = {
        b: "b", c: "k", d: "d", f: "f", g: "ɡ", k: "k", l: "l", m: "m",
        n: "n", p: "p", q: "k", r: "ʁ", t: "t", v: "v", z: "z", x: "ks",
      };
      const ruleKey = (c === "n" || c === "m") && isVowelLetter(prev) ? "denasal" : "doubleCons";
      push(rest.slice(0, 2), single[c], ruleKey);
      continue;
    }

    /* ---- vowel digraphs ---- */
    if (rest.startsWith("oû")) { push("oû", "u", "ou"); continue; }
    if (rest.startsWith("ou")) {
      const beforeSilentEnt = w.slice(i + 2).startsWith("ent") && i + 5 === w.length;
      if (beforeSilentEnt) { push("ou", "u", "ou"); continue; } // jouent, louent
      if (isVowelLetter(w[i + 2])) push("ou", "w", "ouGlide");
      else push("ou", "u", "ou");
      continue;
    }
    if (rest.startsWith("oi")) { push("oi", "wa", "oi"); continue; }
    if (rest.startsWith("ui")) { push("ui", "ɥi", "ui"); continue; }
    if (rest.startsWith("aî")) { push("aî", "ɛ", "ai"); continue; }
    if (rest.startsWith("ai")) {
      if (/^ai(ss|m|d)er$/.test(rest)) push("ai", "e", "ai"); // aimer, aider, laisser
      else push("ai", "ɛ", "ai");
      continue;
    }
    if (rest.startsWith("ei")) { push("ei", "ɛ", "ei"); continue; }
    if (rest.startsWith("au")) { push("au", "o", "au"); continue; }
    if (rest.startsWith("eu")) {
      const after = w[i + 2];
      const after2 = w[i + 3];
      let closed = false;
      if (after !== undefined && isConsonantLetter(after)) {
        if (after2 === undefined) closed = "rflc".includes(after);
        else if (after2 === "e" && w[i + 4] !== "u") closed = true; // jeune, seulement, peuvent (not heureux)
        else if (isConsonantLetter(after2)) closed = true; // peuple, meuble
      }
      push("eu", closed ? "œ" : "ø", closed ? "euClosed" : "euOpen");
      continue;
    }

    /* ---- ti + vowel ---- */
    if (c === "t" && next === "i" && isVowelLetter(w[i + 2])) {
      const afterI = w[i + 2];
      if (["tient", "contient", "soutien", "maintien", "entretien", "détient", "retient", "obtient"].includes(w)) {
        push("t", "t", "tiTj"); // tient, soutien: ien chunk follows
      } else if (afterI === "e" && i + 3 === w.length && isVowelLetter(prev)) {
        push("ti", "si", "tiSj"); // démocratie, diplomatie
      } else if (afterI === "e" && w[i + 3] === "l") {
        push("ti", "sj", "tiSj"); // essentiel, potentiel
      } else if (afterI === "é" || w.slice(i + 2) === "er") {
        push("t", "t", "tiTj"); // amitié, métier: i glides next
      } else if (isConsonantLetter(prev)) {
        if (afterI === "e" && i + 3 === w.length) push("ti", "ti", "tiTj"); // partie
        else push("t", "t", "tiTj"); // question, gestion
      } else {
        push("ti", "sj", "tiSj"); // nation, patient, initial
      }
      continue;
    }

    /* ---- single letters ---- */
    const isFinal = i === w.length - 1;
    const beforeFinalS = next === "s" && i + 2 === w.length;

    if ("aàä".includes(c)) { push(c, "a", "vowelA"); continue; }
    if (c === "â") { push(c, "ɑ", "vowelA"); continue; }
    if (c === "é") { push(c, "e", "vowelEacute"); continue; }
    if ("èêë".includes(c)) {
      if (c === "è" && rest === "èrent") push(c, "e", "vowelEacute");
      else push(c, "ɛ", "vowelEgrave");
      continue;
    }
    if (c === "æ") { push(c, "e", "vowelEacute"); continue; }
    if (c === "œ") { push(c, "œ", "oeu"); continue; }
    if (c === "ç") { push(c, "s", "cedilla"); continue; }

    if (c === "e") {
      if (isFinal || beforeFinalS) { push(c, "", "eMute"); continue; }
      if (next === "x") { push(c, "ɛ", "eOpen"); continue; }
      const cluster = w.slice(i + 1, i + 3);
      const afterCluster = w[i + 3];
      if (
        (cluster === "ss" || cluster === "ff" || (cluster === "sc" && afterCluster === "e")) &&
        isVowelLetter(afterCluster) &&
        !(afterCluster === "e" && i + 4 === w.length)
      ) {
        push(c, "e", "eClosed"); continue; // dessin, descendre, effort
      }
      if (
        prev !== undefined && w[i - 2] === prev && isConsonantLetter(prev) &&
        isConsonantLetter(next) && isVowelLetter(w[i + 2])
      ) {
        push(c, "", "eSilentMid"); continue; // ennemi (2nd e)
      }
      if (isConsonantLetter(next) && isConsonantLetter(w[i + 2])) {
        if (OBSTRUENT_LIQUID.has(cluster) && isVowelLetter(w[i + 3])) {
          push(c, "ə", "eSchwa"); // secret, degré
        } else {
          push(c, "ɛ", "eOpen"); // merci, belle, espace
        }
        continue;
      }
      if (isConsonantLetter(next) && isVowelLetter(w[i + 2])) {
        push(c, "ə", "eSchwa"); continue; // petit, semaine, cheval
      }
      if (isConsonantLetter(next)) { push(c, "ɛ", "eOpen"); continue; } // avec, sec, poulet
      push(c, "e", "eClosed");
      continue;
    }

    if ("iîï".includes(c)) {
      const muteE = next === "e" && (i + 2 === w.length || (w[i + 2] === "s" && i + 3 === w.length));
      if (c === "i" && isVowelLetter(next) && !muteE && OBSTRUENT_LIQUID.has(w.slice(i - 2, i)) && "eéè".includes(next)) {
        push(c, "ij", "glideI"); // oublier, plier, prière
      } else if (c === "i" && isVowelLetter(next) && !muteE && !OBSTRUENT_LIQUID.has(w.slice(i - 2, i))) {
        push(c, "j", "glideI");
      } else {
        push(c, "i", "vowelI");
      }
      continue;
    }
    if (c === "o" || c === "ô") {
      if (c === "ô" || isFinal) { push(c, "o", "vowelO"); continue; }
      if (isConsonantLetter(next) && i + 2 === w.length && "tdsxzpgb".includes(next)) {
        push(c, "o", "vowelO"); continue; // mot, trop, dos, gros
      }
      if ((next === "s" || next === "z") && isVowelLetter(w[i + 2])) {
        push(c, "o", "vowelO"); continue; // rose, chose, poser
      }
      push(c, "ɔ", "vowelOopen"); // porte, pomme, école
      continue;
    }
    if ("uùûü".includes(c)) {
      const muteE = next === "e" && (i + 2 === w.length || (w[i + 2] === "s" && i + 3 === w.length));
      if (c === "u" && isVowelLetter(next) && !muteE) push(c, "ɥ", "glideU");
      else push(c, "y", "vowelU");
      continue;
    }
    if (c === "y" || c === "ÿ") {
      if (isVowelLetter(next)) push(c, "j", "glideI");
      else push(c, "i", "vowelY");
      continue;
    }

    if (c === "h") {
      push(c, "", H_ASPIRE.has(w) ? "hAspire" : "hMuet");
      continue;
    }
    if (c === "c") {
      if (next !== undefined && "eiyéèê".includes(next)) push(c, "s", "cSoft");
      else if (isFinal || beforeFinalS) push(c, "k", "careful");
      else push(c, "k", "cHard");
      continue;
    }
    if (c === "g") {
      if (next !== undefined && "eiyéèê".includes(next)) push(c, "ʒ", "gSoft");
      else if (isFinal || beforeFinalS) push(c, "", "finalSilent");
      else push(c, "ɡ", "gHard");
      continue;
    }
    if (c === "s") {
      if (isFinal) push(c, "", "finalSilent");
      else if (isVowelLetter(prev) && isVowelLetter(next)) push(c, "z", "sZ");
      else push(c, "s");
      continue;
    }
    if (c === "t") {
      if (isFinal || beforeFinalS) push(c, "", "finalSilent");
      else push(c, "t");
      continue;
    }
    if (c === "x") {
      heuristic = true;
      if (isFinal) push(c, "", "xSilent");
      else if (isVowelLetter(prev) && isVowelLetter(next)) push(c, "ɡz", "xGz");
      else if (i === 0 && isVowelLetter(next)) push(c, "ɡz", "xGz");
      else push(c, "ks", "xKs");
      continue;
    }
    if (c === "f" || c === "l" || c === "r") {
      const ipa = c === "f" ? "f" : c === "l" ? "l" : "ʁ";
      if (isFinal || beforeFinalS) push(c, ipa, "careful");
      else push(c, ipa);
      continue;
    }
    if ("bdpz".includes(c)) {
      const ipa =
        c === "b" ? (next !== undefined && "stkç".includes(next) ? "p" : "b")
        : c === "d" ? "d" : c === "p" ? "p" : "z";
      if (isFinal || beforeFinalS) push(c, "", "finalSilent");
      else push(c, ipa);
      continue;
    }
    if (c === "j") { push(c, "ʒ", "gSoft"); continue; }
    if (c === "q") { push(c, "k", "qu"); continue; }
    if (c === "n" || c === "m") {
      const denasal = isVowelLetter(prev) && (isVowelLetter(next) || next === c);
      push(c, c, denasal ? "denasal" : undefined);
      continue;
    }
    // v, k, w and anything else: pronounce as itself-ish
    push(c, c === "v" ? "v" : c === "k" ? "k" : c === "w" ? "w" : c);
  }

  return { chunks, heuristic, ambiguousEntAlt };
}

/* ------------------------------------------------------------------ */
/* decodeWord                                                          */
/* ------------------------------------------------------------------ */

const ALTERNATIVES: Record<string, { ipa: string; ambiguous: boolean; note: Note }> = {
  "plus": {
    ipa: "ply", ambiguous: true,
    note: note("9bel consonant, «plus» kaytnata9 [ply] (plus grand); bo7do wla f maths [plys]",
      "before a consonant, 'plus' is [ply] (plus grand); alone or in maths, [plys]",
      "devant une consonne, « plus » fait [ply] (plus grand) ; seul ou en maths, [plys]"),
  },
  "est": {
    ipa: "ɛst", ambiguous: true,
    note: note("ila «est» hiya jihat char9, katnata9 [ɛst]; ila verbe être, [ɛ]",
      "if 'est' means east, it is [ɛst]; as the verb être, [ɛ]",
      "si « est » veut dire l'est (direction), [ɛst] ; le verbe être fait [ɛ]"),
  },
  "tous": {
    ipa: "tu", ambiguous: true,
    note: note("9bel ism, «tous» kaytnata9 [tu] (tous les jours); bo7do [tus]",
      "before a noun, 'tous' is [tu] (tous les jours); alone, [tus]",
      "devant un nom, « tous » fait [tu] (tous les jours) ; seul, [tus]"),
  },
  "six": {
    ipa: "si", ambiguous: true,
    note: note("9bel ism b consonant, «six» kaytnata9 [si] (six livres); bo7do [sis]",
      "before a noun starting with a consonant, 'six' is [si] (six livres); alone, [sis]",
      "devant un nom qui commence par une consonne, « six » fait [si] (six livres) ; seul, [sis]"),
  },
  "dix": {
    ipa: "di", ambiguous: true,
    note: note("9bel ism b consonant, «dix» kaytnata9 [di] (dix livres); bo7do [dis]",
      "before a noun starting with a consonant, 'dix' is [di] (dix livres); alone, [dis]",
      "devant un nom qui commence par une consonne, « dix » fait [di] (dix livres) ; seul, [dis]"),
  },
  "huit": {
    ipa: "ɥi", ambiguous: true,
    note: note("9bel ism b consonant, «huit» kaytnata9 [ɥi] (huit livres); bo7do [ɥit]",
      "before a noun starting with a consonant, 'huit' is [ɥi] (huit livres); alone, [ɥit]",
      "devant un nom qui commence par une consonne, « huit » fait [ɥi] (huit livres) ; seul, [ɥit]"),
  },
  "vingt": {
    ipa: "vɛ̃t", ambiguous: true,
    note: note("f «vingt-deux, vingt-trois…» t kaytnata9: [vɛ̃t]",
      "in 'vingt-deux, vingt-trois…' the t is pronounced: [vɛ̃t]",
      "dans « vingt-deux, vingt-trois… » on prononce le t : [vɛ̃t]"),
  },
  "neuf": {
    ipa: "nœv", ambiguous: false,
    note: note("9bel ism b voyelle, «neuf» kaytnata9 [nœv] (neuf ans)",
      "before a noun starting with a vowel, 'neuf' is [nœv] (neuf ans)",
      "devant un nom qui commence par une voyelle, « neuf » fait [nœv] (neuf ans)"),
  },
  "août": {
    ipa: "ut", ambiguous: false,
    note: note("«août» kaytnata9 [u] wla [ut], bjojhom s7a7",
      "'août' is pronounced [u] or [ut], both are correct",
      "« août » se prononce [u] ou [ut], les deux sont corrects"),
  },
  "excellent": {
    ipa: "ɛksɛl", ambiguous: true,
    note: note("ila «excellent» verbe (ils excellent), -ent ma kaytnata9ch: [ɛksɛl]",
      "as a verb (ils excellent), -ent is silent: [ɛksɛl]",
      "comme verbe (ils excellent), -ent est muet : [ɛksɛl]"),
  },
  "aout": {
    ipa: "ut", ambiguous: false,
    note: note("«août» kaytnata9 [u] wla [ut], bjojhom s7a7",
      "'août' is pronounced [u] or [ut], both are correct",
      "« août » se prononce [u] ou [ut], les deux sont corrects"),
  },
};

export function decodeWord(input: string): WordDecode {
  const word = normalizeDecoderWord(input);
  if (!word) {
    return { word, chunks: [], syllables: [], ipa: "", respelling: "", confidence: "sure" };
  }

  const exception = DECODER_EXCEPTIONS[word];
  let chunks: InternalChunk[];
  let syllables: string[];
  let syllableIpas: string[];
  let confidence: DecoderConfidence;
  let alternatives: WordDecode["alternatives"];
  let exceptionNote: Note | undefined;

  if (exception) {
    chunks = exception.chunks.map(([text, ipa]) =>
      makeChunk(text, ipa, ipa === "" ? "finalSilent" : "exceptionChunk", /[ɑɔɛœ]̃/.test(ipa)),
    );
    syllables = exception.syllables;
    // assign chunk IPA to syllables by consuming chunk text
    syllableIpas = [];
    let ci = 0;
    for (const syl of syllables) {
      let remaining = syl;
      let ipa = "";
      while (remaining.length > 0 && ci < chunks.length) {
        const chunk = chunks[ci];
        if (remaining.startsWith(chunk.text)) {
          ipa += chunk.ipa;
          remaining = remaining.slice(chunk.text.length);
          ci++;
        } else {
          // chunk crosses the syllable boundary: give its sound here
          ipa += chunk.ipa;
          remaining = "";
          ci++;
        }
      }
      syllableIpas.push(ipa);
    }
    confidence = "exception";
    exceptionNote = exception.note;
  } else {
    const parsed = parseWord(word);
    chunks = parsed.chunks;
    const syl = syllabify(word, chunks);
    syllables = syl.syllables;
    syllableIpas = syl.syllableIpas;
    confidence = parsed.heuristic ? "probable" : "sure";
    if (parsed.ambiguousEntAlt) {
      confidence = "ambiguous";
      alternatives = [
        {
          ipa: parsed.ambiguousEntAlt,
          note: note(
            "bla contexte, -ent y9der ykoun verbe (ils/elles, ma kaytnata9ch) wla ism/sifa ([ɑ̃])",
            "without context, -ent can be a verb form (ils/elles, silent) or a noun/adjective ([ɑ̃])",
            "sans contexte, -ent peut être un verbe (ils/elles, muet) ou un nom/adjectif ([ɑ̃])"),
        },
      ];
    }
  }

  const alt = ALTERNATIVES[word];
  if (alt) {
    alternatives = [{ ipa: alt.ipa, note: alt.note }, ...(alternatives ?? [])];
    if (alt.ambiguous) confidence = "ambiguous";
  }

  const ipa = chunks.map((c) => c.ipa).join("");
  return {
    word,
    chunks: chunks.map(({ text, ipa: ci, silent, nasal, rule }) => ({
      text, ipa: ci, silent, nasal, rule,
    })),
    syllables,
    ipa,
    respelling: respellingFromSyllables(syllableIpas),
    confidence,
    ...(alternatives ? { alternatives } : {}),
    ...(exceptionNote ? { exceptionNote } : {}),
  };
}

/* ------------------------------------------------------------------ */
/* decodePhrase: liaison + breath groups                               */
/* ------------------------------------------------------------------ */

const LIAISON_OBLIGATORY = new Set([
  "les", "des", "mes", "tes", "ses", "nos", "vos", "aux", "ces", "un",
  "deux", "trois", "six", "dix", "mon", "ton", "son", "quelques", "beaux",
  "nouveaux", "vieux", "nous", "vous", "ils", "elles", "on", "est", "sont",
  "êtes", "en", "dans", "chez", "sans", "sous", "très", "grand", "petit",
  "bon", "mauvais", "premier", "dernier", "gros", "long", "nouveau", "beau",
  "faux", "neuf", "aucun", "chaque",
]);
const LIAISON_OPTIONAL = new Set([
  "pas", "plus", "moins", "toujours", "jamais", "après", "avant", "pendant",
  "souvent", "vais", "suis", "peux", "veux", "dois", "sais", "connais",
  "viens", "tiens", "prends", "mets", "dis", "fais", "trop", "beaucoup",
  "bien", "rien", "être", "aller", "avoir", "faire", "dire", "voir",
  "pouvoir", "vouloir", "devoir", "savoir", "venir", "tenir", "prendre",
]);

/** Singular nouns ending in silent s/x/z: no liaison (les héros aussi ✗). */
const LIAISON_FORBIDDEN_SINGULAR = new Set([
  "héros", "repos", "pays", "temps", "corps", "poids", "choix", "voix",
  "paix", "croix", "noix", "prix", "riz", "souris", "tapis", "permis", "avis",
]);

function liaisonSound(word: string): string | undefined {
  const last = word[word.length - 1];
  if ("sxz".includes(last)) return "z";
  if ("td".includes(last)) return "t";
  if (last === "n") return "n";
  if (last === "p") return "p";
  if (last === "g") return "k";
  if (last === "f") return "v";
  if (last === "r") return "ʁ";
  return undefined;
}

function startsWithVowelSound(word: string): boolean {
  if (!word) return false;
  if (word === "yeux" || word === "œil" || word === "oeil") return true;
  const first = word[0];
  if (first === "h") return !H_ASPIRE.has(word) && isVowelLetter(word[1]);
  if (first === "y") return false; // yaourt, yoga: consonant glide
  return isVowelLetter(first);
}

function liaisonBetween(
  current: PhraseWord,
  nextWord: string,
): PhraseWord["liaisonAfter"] {
  const cur = current.decode.word;
  const sound = liaisonSound(cur);
  if (!sound || !nextWord) return undefined;

  const blocked = H_ASPIRE.has(nextWord) || LIAISON_BLOCKERS.has(nextWord);
  const nextVowel = startsWithVowelSound(nextWord);
  if (!nextVowel && !blocked) return undefined;

  // Is there a potential liaison consonant? (silent final letter, -er,
  // nasal -n words like mon/bon/un, chez/très, neuf -> [v])
  const lastChunk = current.decode.chunks[current.decode.chunks.length - 1];
  const potential =
    LIAISON_OBLIGATORY.has(cur) ||
    LIAISON_OPTIONAL.has(cur) ||
    (lastChunk !== undefined && (lastChunk.silent || lastChunk.nasal)) ||
    cur.endsWith("er") ||
    cur === "neuf";
  if (!potential) return undefined; // final consonant already pronounced (bus, chef…)

  let kind: "obligatory" | "optional" | "forbidden";
  if (cur === "et" || blocked || LIAISON_FORBIDDEN_SINGULAR.has(cur)) kind = "forbidden";
  else if (LIAISON_OBLIGATORY.has(cur)) kind = "obligatory";
  else if (LIAISON_OPTIONAL.has(cur)) kind = "optional";
  else if (cur.endsWith("er")) kind = "optional";
  else if (current.decode.chunks.some((ch) => ch.text === "ent" && ch.silent)) kind = "optional";
  else if (cur.endsWith("s")) kind = "optional"; // plural-looking -s
  else kind = "forbidden"; // singular noun/adjective generally: le chat‿arrive ✗

  const notes: Record<typeof kind, Note> = {
    obligatory: note(
      `liaison wajib: 9oul [${sound}] bin lkelmat (bhal les‿enfants)`,
      `obligatory liaison: pronounce [${sound}] between the words (les‿enfants)`,
      `liaison obligatoire : prononce [${sound}] entre les mots (les‿enfants)`),
    optional: note(
      `liaison momkina: y9der t9oul [${sound}] wla la, bjojhom s7a7`,
      `optional liaison: you may pronounce [${sound}] or not, both are fine`,
      `liaison facultative : tu peux prononcer [${sound}] ou non, les deux sont corrects`),
    forbidden: note(
      `liaison mamnou3a hna: ma t9oulch [${sound}] (et, h aspiré, wla ism singulier)`,
      `forbidden liaison here: do not pronounce [${sound}] (et, h aspiré, or a singular noun)`,
      `liaison interdite ici : ne prononce pas [${sound}] (et, h aspiré, ou nom singulier)`),
  };
  return { sound, kind, note: notes[kind] };
}

const ELISION_PREFIXES = new Set([
  "l", "d", "j", "n", "s", "t", "m", "c", "qu", "jusqu", "lorsqu",
  "puisqu", "quoiqu", "presqu", "quelqu",
]);
const WHOLE_APOSTROPHE_WORDS = new Set(["aujourd'hui", "aujourd’hui"]);

export function decodePhrase(input: string): PhraseDecode {
  const trimmed = input.trim();
  if (!trimmed) return { words: [], breathGroups: [] };

  // breath groups: split on punctuation first
  const segments = trimmed
    .split(/[,;:!?…]+|\.(?=\s|$)/)
    .map((s) => s.trim())
    .filter(Boolean);
  const breathGroups: string[] = [];
  for (const segment of segments) {
    const segWords = segment.split(/\s+/).filter(Boolean);
    if (segWords.length <= 7) {
      breathGroups.push(segment);
    } else {
      // split long segments before conjunctions / relative pronouns
      let group: string[] = [];
      for (const w of segWords) {
        const bare = normalizeDecoderWord(w);
        if (
          group.length >= 3 &&
          ["et", "mais", "ou", "qui", "que", "parce", "quand", "si", "alors", "donc"].includes(bare)
        ) {
          breathGroups.push(group.join(" "));
          group = [w];
        } else {
          group.push(w);
        }
      }
      if (group.length) breathGroups.push(group.join(" "));
    }
  }

  const tokens = trimmed
    .replace(/[«»()[\]"]/g, " ")
    .split(/\s+/)
    .map((t) => t.replace(/^[.,!?;:…]+|[.,!?;:…]+$/g, ""))
    .filter(Boolean);

  const words: PhraseWord[] = [];
  for (const token of tokens) {
    const lower = token.toLowerCase();
    if (WHOLE_APOSTROPHE_WORDS.has(lower)) {
      words.push({ raw: token, decode: decodeWord(token) });
      continue;
    }
    const apostrophe = token.search(/['’]/);
    if (apostrophe > 0) {
      const prefix = normalizeDecoderWord(token.slice(0, apostrophe));
      const rest = token.slice(apostrophe + 1);
      if (ELISION_PREFIXES.has(prefix) && rest) {
        words.push({ raw: token.slice(0, apostrophe + 1), decode: decodeWord(prefix) });
        words.push({ raw: rest, decode: decodeWord(rest) });
        continue;
      }
    }
    words.push({ raw: token, decode: decodeWord(token) });
  }

  for (let idx = 0; idx < words.length - 1; idx++) {
    const liaison = liaisonBetween(words[idx], words[idx + 1].decode.word);
    if (liaison) words[idx].liaisonAfter = liaison;
  }

  return { words, breathGroups: breathGroups.length ? breathGroups : [trimmed] };
}
