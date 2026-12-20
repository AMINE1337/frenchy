/**
 * Apprendre à lire — visual French decoding course.
 * No audio: Amine reads aloud himself; the app shows grapheme chunks,
 * silent letters, nasal groups, liaisons and simple respelling aids.
 */

export interface ReadingLocalized {
  darija: string;
  english: string;
  francais: string;
}

export const loc = (darija: string, english: string, francais: string): ReadingLocalized => ({
  darija,
  english,
  francais,
});

export type SoundCategory = "voyelles" | "nasales" | "semi-voyelles" | "consonnes" | "regles";

export interface SoundSpelling {
  spelling: string;
  examples: string[];
  note?: ReadingLocalized;
}

export interface ReadingSound {
  id: string;
  ipa: string;
  label: string;
  category: SoundCategory;
  respelling: ReadingLocalized;
  mouth: ReadingLocalized;
  attention: ReadingLocalized;
  spellings: SoundSpelling[];
  singleSpelling?: boolean;
}

const sp = (spelling: string, examples: string, note?: ReadingLocalized): SoundSpelling => ({
  spelling,
  examples: examples.split("|"),
  note,
});

const sound = (
  id: string,
  ipa: string,
  label: string,
  category: SoundCategory,
  respelling: ReadingLocalized,
  mouth: ReadingLocalized,
  attention: ReadingLocalized,
  spellings: SoundSpelling[],
  singleSpelling = false,
): ReadingSound => ({ id, ipa, label, category, respelling, mouth, attention, spellings, singleSpelling });

const simpleConsonant = (
  id: string,
  ipa: string,
  label: string,
  darija: string,
  english: string,
  francais: string,
  spellings: SoundSpelling[],
  single = false,
) =>
  sound(
    id,
    ipa,
    label,
    "consonnes",
    loc(`9rib l «${darija}» f darija`, `close to “${english}”`, `proche de « ${francais} »`),
    loc(
      "Ssout 9rib l darija. Rakez 3la lharf li kayban, w ma tzidch voyelle f lakher.",
      "This sound is close to Darija/English. Focus on the visible letter and do not add a final vowel.",
      "Ce son est simple. Regarde la lettre et n'ajoute pas de voyelle à la fin.",
    ),
    loc(
      "Lharf f lakher dyal lkelma y9der ykon skat. Chouf les lettres muettes f unité 9.",
      "A final consonant can be silent. See silent letters in unit 9.",
      "À la fin d'un mot, la consonne peut être muette. Voir l'unité 9.",
    ),
    spellings,
    single,
  );

export const readingSounds: ReadingSound[] = [
  sound("i", "[i]", "i / y", "voyelles",
    loc("bhal «i» f «sidi»", "like “ee” in “see”", "comme le i de « midi »"),
    loc("Chfayfek mbessmin chouia, lsanek l9oddam. Ssout 9sir w wadeh.", "Smile slightly, tongue forward. The sound is short and clear.", "Souris un peu. La langue est devant. Le son est court et clair."),
    loc("Ma tkhallatch [i] m3a [y] dyal u: si ≠ su.", "Do not mix [i] with [y] in u: si ≠ su.", "Ne confonds pas [i] et [y] : si ≠ su."),
    [sp("i", "midi|ami|livre|merci"), sp("y", "stylo|pays|cycle|type")]),
  sound("y", "[y]", "u", "voyelles",
    loc("chfayf dyal ou + gol i", "lips for “oo”, say “ee”", "les lèvres de ou, puis dis i"),
    loc("Dewwer chfayfek bhal ou, walakin lsanek w ssout bhal i. Hada ssout jdid 3la darija.", "Round your lips as for ou, but keep your tongue and voice as for i. This is new for Darija speakers.", "Arrondis les lèvres comme pour ou, mais dis i avec la langue."),
    loc("⚠️ u ≠ ou: tu [ty] machi tout [tu]; rue ≠ roue.", "⚠️ u ≠ ou: tu [ty] is not tout [tu]; rue ≠ roue.", "⚠️ u ≠ ou : tu [ty] n'est pas tout [tu] ; rue ≠ roue."),
    [sp("u", "tu|rue|lune|musique")], true),
  sound("u-ou", "[u]", "ou", "voyelles",
    loc("bhal «ou» / و", "like “oo” in “food”", "comme le ou de « nous »"),
    loc("Chfayfek mdewwrin w lsanek llor. Ssout 3ami9 w 9sir.", "Round your lips and pull the tongue back. Deep, short sound.", "Arrondis les lèvres. La langue va derrière."),
    loc("Ou dima [u], machi [y]. Tout, nous, vous b nafs ssout.", "Ou is always [u], not [y]. Tout, nous, vous share it.", "Ou fait toujours [u], pas [y]."),
    [sp("ou", "nous|tout|jour|rouge")], true),
  sound("e", "[e]", "é / er / ez", "voyelles",
    loc("é msdoud, bhal akhir «café»", "closed “ay”, without a glide", "le é fermé de « café »"),
    loc("Fomek maftouh ghir chouia, lsanek l9oddam. Ma tmeddch ssout.", "Mouth only slightly open, tongue forward. Do not glide.", "La bouche est presque fermée. Le son est court."),
    loc("É [e] msdoud; è [ɛ] maftouh kter: été ≠ était.", "É [e] is closed; è [ɛ] is more open: été ≠ était.", "É [e] est fermé ; è [ɛ] est plus ouvert."),
    [
      sp("é", "café|été|école|préféré"),
      sp("er", "parler|manger|travailler|regarder", loc("er f lakher dyal infinitif = [e].", "Final infinitive -er = [e].", "À la fin d'un infinitif, -er = [e].")),
      sp("ez", "vous parlez|vous mangez|vous venez|vous savez"),
      sp("ai", "je sais|j'ai|je parlerai|j'irai", loc("ai y9der ykon [e], khososan futur -ai w je sais/j'ai.", "Ai can be [e], especially future -ai and je sais/j'ai.", "Ai peut faire [e], surtout au futur en -ai.")),
      sp("et", "et|et toi|et vous|et après", loc("Ghir lkelma «et» = [e]. Poulet/ticket b [ɛ].", "Only the word “et” = [e]. Poulet/ticket have [ɛ].", "Le mot « et » = [e]. Poulet et ticket ont [ɛ].")),
    ]),
  sound("eps", "[ɛ]", "è / ê / ai / ei", "voyelles",
    loc("è maftouh, bhal «e» f «bed»", "open “e” in “bed”", "le è ouvert de « très »"),
    loc("Hel fomek kter mn é, lsanek nazel chouia.", "Open your mouth more than for é; tongue lower.", "Ouvre plus la bouche que pour é."),
    loc("Ai/ei bzaf dyal lmerat [ɛ]: maison, neige. Walakin futur -ai [e].", "Ai/ei are often [ɛ]: maison, neige. But future -ai is [e].", "Ai/ei font souvent [ɛ]. Mais le futur en -ai fait [e]."),
    [
      sp("è", "très|père|mère|après"),
      sp("ê", "forêt|fête|tête|être"),
      sp("ai", "maison|mais|français|lait"),
      sp("ei", "neige|seize|peine|reine"),
      sp("et", "poulet|ticket|ballet|jouet"),
      sp("e", "mer|sel|avec|belle", loc("E 9bel consonne msdouda y9der ykon [ɛ].", "E before a closed consonant can be [ɛ].", "E devant une consonne fermée peut faire [ɛ].")),
    ]),
  sound("a", "[a]", "a / à", "voyelles",
    loc("bhal «a» f «salam»", "like “a” in “father”, shorter", "comme le a de « papa »"),
    loc("Hel fomek, lsanek nazel w merta7.", "Open mouth, relaxed low tongue.", "Bouche ouverte, langue basse et détendue."),
    loc("A w à nafs ssout; l'accent kayghayyer lma3na, machi ssout.", "A and à sound the same; the accent changes meaning, not sound.", "A et à ont le même son. L'accent change le sens."),
    [sp("a", "papa|table|chat|gare"), sp("à", "à|là|déjà|voilà")]),
  sound("o", "[o]", "o / au / eau / ô", "voyelles",
    loc("o msdoud b chfayf mdewwrin", "closed rounded “o”", "le o fermé de « mot »"),
    loc("Dewwer chfayfek, ssout 9sir w msdoud, khososan f lakher dyal lkelma.", "Round your lips; short closed sound, especially at word end.", "Arrondis les lèvres. Le son est fermé, surtout à la fin."),
    loc("⚠️ Beau, faux, mot, château kollhom [o] wakha lktaba mkhtalfa.", "⚠️ Beau, faux, mot, château all have [o] despite different spellings.", "⚠️ Beau, faux, mot et château ont le même son [o]."),
    [
      sp("o", "mot|métro|photo|vélo"),
      sp("au", "faux|chaud|aussi|restaurant"),
      sp("eau", "beau|château|bateau|bureau"),
      sp("ô", "hôtel|côte|rôle|tôt"),
    ]),
  sound("open-o", "[ɔ]", "o ouvert", "voyelles",
    loc("o maftouh 9bel consonne", "open “o” in “hot”", "le o ouvert de « porte »"),
    loc("Chfayfek mdewwrin walakin fomek maftouh kter mn [o].", "Lips rounded but mouth more open than [o].", "Lèvres arrondies, bouche plus ouverte que pour [o]."),
    loc("O f lakher = [o] (mot); o 9bel consonne msdouda = [ɔ] (porte).", "Final o = [o] (mot); o before a closed consonant = [ɔ] (porte).", "O final = [o]. O devant une consonne fermée = [ɔ]."),
    [sp("o", "porte|pomme|école|robe")], true),
  sound("eu-closed", "[ø]", "eu / œu fermé", "voyelles",
    loc("chfayf ou + gol é", "lips for “oo”, say closed “ay”", "les lèvres de ou, puis dis é"),
    loc("Dewwer chfayfek bhal ou, lsanek bhal é. Ssout msdoud.", "Round lips as for ou, tongue as for é. Closed sound.", "Lèvres de ou, langue de é. Son fermé."),
    loc("Deux/feu/bleu [ø]; peur/fleur [œ] maftouh kter.", "Deux/feu/bleu [ø]; peur/fleur [œ] more open.", "Deux, feu, bleu : [ø]. Peur, fleur : [œ]."),
    [sp("eu", "deux|feu|bleu|peu"), sp("œu", "nœud|vœu|œufs|bœufs", loc("Œufs/bœufs: f sghar kaytnta9 [ø], w f plural [ø] bla f.", "Œuf/bœuf have [f] singular; œufs/bœufs lose it.", "Œuf et bœuf ont [f]. Au pluriel, on ne dit pas le f."))]),
  sound("eu-open", "[œ]", "eu / œu ouvert", "voyelles",
    loc("chfayf ou + gol è", "lips for “oo”, say open “e”", "les lèvres de ou, puis dis è"),
    loc("Dewwer chfayfek, hel fomek kter mn deux.", "Round lips, open mouth more than in deux.", "Lèvres arrondies, bouche plus ouverte que dans deux."),
    loc("Eu 9bel r wla consonne msdouda kaykon [œ]: peur, jeune, fleur.", "Eu before r or a closed consonant is [œ]: peur, jeune, fleur.", "Eu devant r ou une consonne fermée fait [œ]."),
    [sp("eu", "peur|fleur|jeune|seul"), sp("œu", "cœur|sœur|œuf|manœuvre")]),
  sound("schwa", "[ə]", "e faible", "voyelles",
    loc("e khfif, 9rib l «eu» 9sir", "weak “uh”", "le e faible de « je »"),
    loc("Ssout khfif w 9sir, bzaf dyal lmerat kaytih f l'oral: je sais → chais.", "Very short weak sound; often drops in speech: je sais → chais.", "Son très court. À l'oral, il tombe souvent."),
    loc("E f lakher dyal lkelma skat: table, porte. E f lwast y9der ykon [ə].", "Final e is silent: table, porte. Internal e can be [ə].", "Le e final est muet. Le e au milieu peut faire [ə]."),
    [sp("e", "je|le|de|petit")], true),

  sound("nasal-an", "[ɑ̃]", "an / en / am / em", "nasales",
    loc("a + lhawa mn nif, bla n", "open “a” through the nose, no n", "a nasal, sans dire n"),
    loc("Hel fomek bhal a, khalli lhawa ykhrj mn nifek. Ma tssedch b lsanek bhal n.", "Open like a and let air through the nose. Do not close with the tongue for n.", "Bouche ouverte comme pour a. L'air passe aussi par le nez. Ne dis pas n."),
    loc("⚠️ An/en/am/em nafs ssout. Ila jat voyelle ba3d n/m, nasal kaymchi: enfant ≠ ennemi.", "⚠️ An/en/am/em share one sound. A following vowel removes nasality.", "⚠️ An, en, am, em : même son. Une voyelle après enlève le son nasal."),
    [sp("an", "enfant|manger|dimanche|français"), sp("en", "enfant|ensemble|moment|vent"), sp("am", "chambre|lampe|ambulance|tambour"), sp("em", "temps|membre|ensemble|novembre")]),
  sound("nasal-on", "[ɔ̃]", "on / om", "nasales",
    loc("o mdewwer + lhawa mn nif", "rounded “o” through the nose", "o nasal, sans dire n"),
    loc("Dewwer chfayfek bhal o, w zid lhawa mn nif. Bla n kattsma3.", "Round lips as for o, add nasal airflow. No audible n.", "Lèvres arrondies comme pour o. L'air passe par le nez."),
    loc("⚠️ On ≠ an: bon [bɔ̃] machi ban; pont ≠ pan.", "⚠️ On ≠ an: bon is not ban; pont ≠ pan.", "⚠️ On n'est pas an : bon n'est pas ban."),
    [sp("on", "bon|maison|pont|salon"), sp("om", "nom|pompe|nombre|tomber")]),
  sound("nasal-in", "[ɛ̃]", "in / ain / ein / im", "nasales",
    loc("è + lhawa mn nif, bla n", "open “e” through the nose", "è nasal, sans dire n"),
    loc("Chfayfek ma mdewwrinch, bhal è, w lhawa mn nif.", "Unrounded lips like è, air through the nose.", "Lèvres non arrondies, comme è. L'air passe par le nez."),
    loc("⚠️ Pain, vin, main, plein kollhom nafs ssout. Ma tgolch n f lakher.", "⚠️ Pain, vin, main, plein share the sound. Do not say final n.", "⚠️ Pain, vin, main, plein : même son, sans n final."),
    [
      sp("in", "vin|matin|cousin|jardin"),
      sp("ain", "pain|main|demain|train"),
      sp("ein", "plein|frein|peinture|teint"),
      sp("im", "important|impossible|timbre|simple"),
      sp("ym", "thym|gym|symbole|olympique"),
      sp("yn", "synthèse|synonyme|lynx|syntaxe"),
    ]),
  sound("nasal-un", "[œ̃]", "un / um", "nasales",
    loc("eu + lhawa mn nif", "eu through the nose", "eu nasal"),
    loc("Dewwer chfayfek bhal eu, zid lhawa mn nif. F Paris kay9reb l in.", "Round lips as for eu, add nasal air. In Paris it is close to in.", "Lèvres de eu, air par le nez. À Paris, il est proche de in."),
    loc("Un/lundi/brun b [œ̃]. Ila goltiha bhal in, nnas ghadi yfahmouk.", "Un/lundi/brun have [œ̃]. Saying it like in is understood.", "Un, lundi, brun ont [œ̃]. Comme in, on te comprend."),
    [sp("un", "un|lundi|brun|chacun"), sp("um", "parfum|humble|lumbago|hum")]),

  sound("wa", "[wa]", "oi", "semi-voyelles",
    loc("«wa» bhal f «walo»", "“wah”", "comme « wa » dans « moi »"),
    loc("Bda b ou 9sir, w kammel b a maftouh: o-i kaywelliw wa.", "Start with a short ou glide, then open a: oi becomes wa.", "Commence par ou très court, puis ouvre sur a."),
    loc("Oi machi o+i mfar9in: moi [mwa], trois [tʁwa].", "Oi is not separate o+i: moi [mwa], trois [tʁwa].", "Oi n'est pas o + i séparés : moi, trois."),
    [sp("oi", "moi|trois|voiture|soir")], true),
  sound("oin", "[wɛ̃]", "oin", "semi-voyelles",
    loc("wa + in nasal", "“wah” + nasal in", "wa + in nasal"),
    loc("Gol wa 9sir, men ba3d in nasal bla n.", "Short wa, then nasal in with no n.", "Wa court, puis in nasal sans n."),
    loc("Coin, loin, point, besoin kollhom [wɛ̃].", "Coin, loin, point, besoin all have [wɛ̃].", "Coin, loin, point, besoin ont [wɛ̃]."),
    [sp("oin", "coin|loin|point|besoin")], true),
  sound("j", "[j]", "ill / ail / eil / ien / ion", "semi-voyelles",
    loc("«y» f «yallah»", "“y” in “yes”", "comme le y de « yeux »"),
    loc("Lsanek l9oddam w 9rib l s9af lfom, ssout kayzle9 bhal y.", "Tongue high and forward; glide like y.", "Langue haute et devant. Le son glisse comme y."),
    loc("⚠️ Ill bzaf dyal lmerat [j]: fille, famille. Walakin ville/mille [il] exception.", "⚠️ Ill is usually [j]: fille, famille. But ville/mille are [il].", "⚠️ Ill fait souvent [j]. Mais ville et mille font [il]."),
    [
      sp("ill", "fille|famille|billet|papillon"),
      sp("ail", "travail|détail|portail|éventail"),
      sp("eil", "soleil|conseil|réveil|appareil"),
      sp("ien", "chien|bien|rien|combien"),
      sp("ion", "lion|avion|question|réunion"),
      sp("y", "yeux|yaourt|yoga|voyage"),
    ]),
  sound("ui", "[ɥi]", "ui", "semi-voyelles",
    loc("u 9sir + i", "short French u + ee", "u très court + i"),
    loc("Bda b chfayf u, w zle9 b zerba l i: nuit, huit, suis.", "Start with u lips and glide quickly to i: nuit, huit, suis.", "Lèvres de u, puis glisse vite vers i."),
    loc("Ui machi ou+i: nuit [nɥi] machi «noui».", "Ui is not ou+i: nuit is not “noui”.", "Ui n'est pas ou + i."),
    [sp("ui", "nuit|huit|suis|cuisine"), sp("u", "luire|nuage|tuer|situé")]),

  sound("sh", "[ʃ]", "ch / sch", "consonnes",
    loc("bhal «ch» f «chams»", "“sh” in “she”", "comme le ch de « chat »"),
    loc("Chfayfek m9admin chouia, lhawa kaykhrj b friction.", "Lips slightly forward, air with friction.", "Lèvres un peu devant, air avec friction."),
    loc("Ch bzaf dyal lmerat [ʃ], walakin chaos/chorale/technique [k].", "Ch is usually [ʃ], but chaos/chorale/technique have [k].", "Ch fait souvent [ʃ]. Chaos, chorale, technique font [k]."),
    [sp("ch", "chat|chaud|marché|dimanche"), sp("sch", "schéma|schiste|schizophrène|schuss")]),
  sound("zh", "[ʒ]", "j / g doux", "consonnes",
    loc("bhal «j» f «jour»", "“zh” in “measure”", "comme le j de « jour »"),
    loc("Bhal ch walakin ssout kayhtazz f hnajrek: jjj.", "Like ch but voiced: the throat vibrates.", "Comme ch, mais la gorge vibre."),
    loc("G 9bel e/i/y = [ʒ]: girafe, manger. G 9bel a/o/u = [g]: gare.", "G before e/i/y = [ʒ]; before a/o/u = [g].", "G devant e, i, y = [ʒ]. Devant a, o, u = [g]."),
    [sp("j", "jour|je|jamais|déjà"), sp("g", "girafe|manger|fromage|rouge")]),
  sound("gn", "[ɲ]", "gn", "consonnes",
    loc("n + y mkhalltin", "“ny” in “canyon”", "comme le gn de « montagne »"),
    loc("Wassat lsanek kay9iss s9af lfom, ssout bhal n+y f wa9t wahed.", "Middle of tongue touches palate; n+y together.", "Le milieu de la langue touche le palais."),
    loc("Gn machi g+n mfar9in: montagne, ligne, gagner.", "Gn is not separate g+n: montagne, ligne, gagner.", "Gn n'est pas g + n séparés."),
    [sp("gn", "montagne|ligne|gagner|champignon")], true),
  sound("f", "[f]", "f / ph", "consonnes",
    loc("bhal f", "“f” in “fish”", "comme le f de « café »"),
    loc("Snanek lfo9 3la chafa tahtaniya, nfekh lhawa.", "Upper teeth on lower lip, blow air.", "Dents du haut sur la lèvre du bas."),
    loc("Ph dima [f]: pharmacie, téléphone, photo.", "Ph is always [f]: pharmacie, téléphone, photo.", "Ph fait toujours [f]."),
    [sp("f", "café|famille|fête|fromage"), sp("ph", "pharmacie|téléphone|photo|phrase")]),
  sound("k", "[k]", "c dur / qu / k / ch", "consonnes",
    loc("bhal k", "“k” in “key”", "comme le c de « café »"),
    loc("Llor dyal lsanek kayssed lhawa w kaytla9 b zerba.", "Back of tongue blocks then releases air.", "Le fond de la langue bloque puis libère l'air."),
    loc("C 9bel a/o/u wla consonne = [k]. Qu bzaf dyal lmerat [k], u skat.", "C before a/o/u/consonant = [k]. Qu is usually [k], u silent.", "C devant a, o, u = [k]. Qu fait souvent [k]."),
    [sp("c", "café|car|école|avec"), sp("qu", "qui|quoi|question|quand"), sp("k", "kiwi|kilo|kimono|kayak"), sp("ch", "chaos|chorale|technique|orchestre")]),
  sound("s", "[s]", "s / ss / c doux / ç / tion", "consonnes",
    loc("bhal s", "“s” in “see”", "comme le s de « soleil »"),
    loc("Lsanek 9rib l snanek, lhawa kayssaffar.", "Tongue near teeth, hissing air.", "Langue près des dents, air qui siffle."),
    loc("⚠️ S bin jouj voyelles = [z] (maison). Ss = [s] (poisson).", "⚠️ S between vowels = [z] (maison). Ss = [s] (poisson).", "⚠️ S entre deux voyelles = [z]. Ss = [s]."),
    [
      sp("s", "soleil|salut|sac|soupe"),
      sp("ss", "poisson|aussi|classe|dessus"),
      sp("c", "ciel|merci|cinéma|place"),
      sp("ç", "garçon|français|leçon|ça"),
      sp("tion", "nation|attention|solution|question"),
    ]),
  sound("z", "[z]", "z / s entre voyelles", "consonnes",
    loc("s b vibration", "“z” in “zoo”", "comme le z de « zéro »"),
    loc("Bhal s walakin hnajrek kayhtazzou: zzz.", "Like s but voiced.", "Comme s, mais la gorge vibre."),
    loc("Maison, poison, cousin, chaise: s bin voyelles = [z].", "Maison, poison, cousin, chaise: s between vowels = [z].", "Maison, poison, cousin, chaise : s entre voyelles = [z]."),
    [sp("z", "zéro|zoo|zone|zigzag"), sp("s", "maison|poison|cousin|chaise")]),
  sound("g", "[g]", "g dur / gu", "consonnes",
    loc("bhal g f «gare»", "“g” in “go”", "comme le g de « gare »"),
    loc("Bhal k walakin b vibration f hnajrek.", "Like k but voiced.", "Comme k, mais la gorge vibre."),
    loc("Gu 9bel e/i: u skat bach g yb9a [g]: guitare, guerre.", "Gu before e/i: u is silent so g stays [g].", "Gu devant e/i : le u est muet et g reste [g]."),
    [sp("g", "gare|gâteau|grand|gomme"), sp("gu", "guitare|guerre|guide|longue")]),
  simpleConsonant("p", "[p]", "p", "p", "p", "p", [sp("p", "papa|pain|porte|petit")], true),
  simpleConsonant("b", "[b]", "b", "b", "b", "b", [sp("b", "bon|bateau|bureau|table")], true),
  simpleConsonant("t", "[t]", "t / th", "t", "t", "t", [sp("t", "table|train|petit|téléphone"), sp("th", "thé|théâtre|thème|thym")]),
  simpleConsonant("d", "[d]", "d", "d", "d", "d", [sp("d", "deux|dimanche|dîner|droit")], true),
  simpleConsonant("m", "[m]", "m / mm", "m", "m", "m", [sp("m", "maison|merci|manger|métro"), sp("mm", "femme|pomme|comme|commencer")]),
  simpleConsonant("n", "[n]", "n / nn", "n", "n", "n", [sp("n", "nous|nuit|nom|nouveau"), sp("nn", "bonne|personne|donner|année")]),
  simpleConsonant("l", "[l]", "l / ll", "l", "l", "l", [sp("l", "lait|lune|école|soleil"), sp("ll", "ville|mille|belle|aller")]),
  sound("r", "[ʁ]", "r français", "consonnes",
    loc("r mn lhal9, machi mdawwar", "throaty French r", "le r de « rue »"),
    loc("Llor dyal lsanek 9rib l hal9ek, lhawa kayhtazz chouia. Ma tdawwarsh lsanek bhal darija.", "Back of tongue near throat, slight friction. Do not trill like Darija r.", "Le fond de la langue est près de la gorge. Ne roule pas le r."),
    loc("R f lakher y9der ykon skat f -er infinitif: parler [paʁle].", "Final r can be silent in infinitive -er: parler.", "Le r final peut être muet dans parler."),
    [sp("r", "rue|rouge|merci|gare"), sp("rr", "arriver|terre|derrière|courrier")]),
  simpleConsonant("v", "[v]", "v / w", "v", "v", "v", [sp("v", "vous|vin|voiture|venir"), sp("w", "wagon|week-end|kiwi|wifi")]),

  sound("rule-c", "c → [k] / [s]", "Règle du c", "regles",
    loc("chouf lharf li ba3d c", "look at the letter after c", "regarde la lettre après c"),
    loc("C + a/o/u/consonne = [k]. C + e/i/y = [s]. Ç = [s].", "C + a/o/u/consonant = [k]. C + e/i/y = [s]. Ç = [s].", "C + a, o, u = [k]. C + e, i, y = [s]. Ç = [s]."),
    loc("Car [kaʁ] ≠ ciel [sjɛl]; café ≠ cinéma.", "Car ≠ ciel; café ≠ cinéma.", "Car n'est pas ciel ; café n'est pas cinéma."),
    [sp("ca", "car|café|carte|camion"), sp("co", "école|côté|comme|couper"), sp("ce", "place|centre|ce|douce"), sp("ci", "cinéma|ciel|citron|merci")]),
  sound("rule-g", "g → [g] / [ʒ]", "Règle du g", "regles",
    loc("chouf lharf li ba3d g", "look at the letter after g", "regarde la lettre après g"),
    loc("G + a/o/u = [g]. G + e/i/y = [ʒ]. Gu + e/i = [g], u skat.", "G + a/o/u = [g]. G + e/i/y = [ʒ]. Gu + e/i = [g].", "G + a, o, u = [g]. G + e, i, y = [ʒ]. Gu + e/i = [g]."),
    loc("Gare [gaʁ] ≠ girafe [ʒiʁaf]; guitare b [g].", "Gare ≠ girafe; guitare has [g].", "Gare n'est pas girafe ; guitare a [g]."),
    [sp("ga", "gare|gâteau|garçon|gagner"), sp("go", "gomme|gorge|goût|gorille"), sp("ge", "manger|rouge|fromage|voyage"), sp("gi", "girafe|gilet|gigot|magie"), sp("gu", "guitare|guerre|guide|longue")]),
  sound("rule-final", "fin muette", "Lettres finales muettes", "regles",
    loc("e/s/x/t/d/p f lakher skatine bzaf", "final e/s/x/t/d/p often silent", "e, s, x, t, d, p finaux souvent muets"),
    loc("Ma tnta9ch lharf lakher ila kan e/s/x/t/d/p, illa exceptions. C/R/F/L kaytnta9ou bzaf: CaReFuL.", "Do not pronounce final e/s/x/t/d/p, with exceptions. C/R/F/L often sound: CaReFuL.", "Ne dis pas e, s, x, t, d, p à la fin, sauf exceptions. C, R, F, L se disent souvent."),
    loc("Petit [pəti] walakin petite [pətit]; grand ≠ grande.", "Petit vs petite; grand vs grande.", "Petit n'est pas petite ; grand n'est pas grande."),
    [sp("t", "petit|chat|part|nuit"), sp("d", "grand|chaud|froid|pied"), sp("s", "vous|nous|les|amis"), sp("x", "deux|prix|voix|dix"), sp("e", "table|porte|rouge|parle")]),
  sound("rule-h", "h muet / aspiré", "Le h", "regles",
    loc("h ma kaytsma3ch, walakin kaybadal liaison", "h is silent but affects liaison", "h est muet mais change la liaison"),
    loc("H muet: l'homme, les‿hôtels. H aspiré: le héros, les héros bla liaison.", "Mute h: l'homme, les‿hôtels. Aspirated h: le héros, no liaison.", "H muet : l'homme. H aspiré : le héros, sans liaison."),
    loc("H aspiré ma kaytsma3ch, ghir kaymna3 elision w liaison.", "Aspirated h is not heard; it blocks elision/liaison.", "Le h aspiré ne s'entend pas. Il bloque la liaison."),
    [sp("h", "homme|hôtel|heure|histoire"), sp("h", "héros|haricot|honte|hasard")]),
  sound("rule-ent", "-ent", "La fin -ent", "regles",
    loc("verbe ils = skat; adverbe = [ɑ̃]", "verb ils silent; adverb [ɑ̃]", "verbe : muet ; adverbe : [ɑ̃]"),
    loc("Ils parlent [paʁl]: ent skat. Lentement [lɑ̃tmɑ̃]: ent nasal.", "Ils parlent: -ent silent. Lentement: -ent nasal.", "Ils parlent : -ent muet. Lentement : -ent nasal."),
    loc("Chouf wach lkelma verbe m3a ils wla adverbe/nom.", "Check if it is an ils verb or an adverb/noun.", "Regarde si c'est un verbe avec ils ou un adverbe."),
    [sp("ent", "ils parlent|ils mangent|ils viennent|ils travaillent"), sp("ent", "lentement|vraiment|moment|argent")]),
  sound("rule-er", "-er", "La fin -er", "regles",
    loc("infinitif [e]; mer/hiver [ɛʁ]", "infinitive [e]; mer/hiver [ɛʁ]", "infinitif [e] ; mer, hiver [ɛʁ]"),
    loc("Parler/manger = [e], r skat. Mer, hiver, cher, hier = [ɛʁ].", "Parler/manger = [e], silent r. Mer/hiver/cher/hier = [ɛʁ].", "Parler, manger : [e]. Mer, hiver, cher, hier : [ɛʁ]."),
    loc("Ma tgolch «parlèr» w ma tgolch «mé» l mer.", "Do not say “parlèr” or “mé” for mer.", "Ne dis pas « parlèr », ni « mé » pour mer."),
    [sp("er", "parler|manger|travailler|regarder"), sp("er", "mer|hiver|cher|hier")]),
  sound("rule-x", "x → [ks]/[gz]/[s]/muet", "La lettre x", "regles",
    loc("x 3ndo bzaf dyal aswat", "x has several sounds", "x a plusieurs sons"),
    loc("Taxi [ks], examen [gz], six/dix [s] bohdhom, deux/prix x skat.", "Taxi [ks], examen [gz], six/dix [s] alone, deux/prix silent x.", "Taxi [ks], examen [gz], six/dix [s], deux/prix x muet."),
    loc("X f liaison y9der ywali [z]: deux‿enfants.", "X in liaison can become [z]: deux‿enfants.", "En liaison, x peut faire [z]."),
    [sp("x", "taxi|texte|exact|maximum"), sp("x", "examen|exemple|exercice|exister"), sp("x", "six|dix|soixante|deux")]),
  sound("rule-w", "w → [w]/[v]", "La lettre w", "regles",
    loc("w f kalemat ajnabiya", "w in loanwords", "w dans les mots étrangers"),
    loc("Week-end/wifi/wagon b [w] bzaf; kiwi [kiwi]. Chi kalemat b [v] bhal wagon f chi nnas.", "Week-end/wifi/wagon often [w]; kiwi [kiwi]. Some words vary.", "Week-end, wifi, wagon : souvent [w]."),
    loc("W machi harf français asli; chouf lkelma kamla.", "W is not a native French letter; learn word by word.", "W n'est pas une lettre française d'origine."),
    [sp("w", "week-end|wifi|wagon|kiwi")], true),
];

export const soundById: Record<string, ReadingSound> = Object.fromEntries(readingSounds.map((s) => [s.id, s]));

export interface HomophoneForm {
  word: string;
  meaning: ReadingLocalized;
}
export interface HomophoneGroup {
  id: string;
  ipa: string;
  forms: HomophoneForm[];
  note: ReadingLocalized;
}

const H = (id: string, ipa: string, forms: string, note: ReadingLocalized): HomophoneGroup => ({
  id,
  ipa,
  forms: forms.split(";").map((part) => {
    const [word, darija, english, francais] = part.split("|");
    return { word, meaning: loc(darija, english, francais) };
  }),
  note,
});

export const homophoneGroups: HomophoneGroup[] = [
  H("verre-vert-vers", "[vɛʁ]", "verre|kass|glass|pour boire;vert|khdar|green|couleur;vers|jihat / l|towards / around|direction ou heure", loc("Nafs ssout, lma3na kayban mn ljomla.", "Same sound; meaning comes from the sentence.", "Même son. Le sens vient de la phrase.")),
  H("mer-mere-maire", "[mɛʁ]", "mer|bhar|sea|grande eau salée;mère|omm|mother|maman;maire|ra2is baladiya|mayor|chef de la ville", loc("Mer/mère/maire kollhom [mɛʁ].", "All three sound [mɛʁ].", "Les trois mots ont le même son.")),
  H("son-sont", "[sɔ̃]", "son|dyalo (m)|his/her/its|à lui/à elle;sont|houma (être)|are|ils/elles sont", loc("Son + nom; sont = verbe être m3a ils/elles.", "Son + noun; sont = être with ils/elles.", "Son + nom ; sont = être avec ils/elles.")),
  H("a-a", "[a]", "a|3ndo / hiya 3ndha (avoir)|has|il/elle a;à|l / f / 3nd|to / at / in|direction ou lieu", loc("Ila t9der tgol avait, hiya a bla accent.", "If you can say avait, it is a without accent.", "Si on peut dire avait, c'est a sans accent.")),
  H("et-est", "[e] / [ɛ]", "et|w|and|avec, plus;est|howa/hiya (être)|is|il/elle est", loc("Et [e], est [ɛ]. 9ribin walakin machi nafs ssout b dabt.", "Et [e], est [ɛ]: close, not exactly identical.", "Et [e], est [ɛ] : proches, pas identiques.")),
  H("on-ont", "[ɔ̃]", "on|hnaya / nnas|we / people|nous, les gens;ont|3ndhom|have|ils/elles ont", loc("On sujet; ont verbe avoir m3a ils/elles.", "On is subject; ont is avoir with ils/elles.", "On est sujet ; ont est avoir avec ils/elles.")),
  H("ce-se", "[sə]", "ce|hada|this|ce livre;se|rasso (réfléchi)|himself/herself|il se lève", loc("Ce 9bel nom; se 9bel verbe réfléchi.", "Ce before noun; se before reflexive verb.", "Ce devant un nom ; se devant un verbe réfléchi.")),
  H("ou-ou", "[u]", "ou|wla|or|choix;où|fin|where|lieu", loc("Accent kayfarra9 lma3na, ssout nafsso.", "Accent separates meaning, same sound.", "L'accent sépare le sens, même son.")),
  H("la-la", "[la]", "la|article / -ha|the / her|article féminin;là|temma|there|à cet endroit", loc("La bla accent article/pronom; là b accent makan.", "La without accent article/pronoun; là place.", "La sans accent ; là pour un lieu.")),
  H("peu-peut", "[pø]", "peu|9lil|little / few|pas beaucoup;peut|y9der|can|il/elle peut", loc("Peu quantité; peut verbe pouvoir.", "Peu quantity; peut verb pouvoir.", "Peu = quantité ; peut = pouvoir.")),
  H("fois-foie", "[fwa]", "fois|marra|time (once)|une fois;foie|kabid|liver|organe du corps", loc("Fois f lhisab w lwa9t; foie f ljism.", "Fois for times; foie body organ.", "Fois pour compter ; foie dans le corps.")),
  H("pain-pin", "[pɛ̃]", "pain|khoubz|bread|à manger;pin|sanawbar|pine tree|arbre", loc("Pain w pin nafs ssout nasal.", "Same nasal sound.", "Même son nasal.")),
  H("main-maintenant", "[mɛ̃]", "main|yed|hand|partie du corps;maintenant|daba|now|à ce moment", loc("Main bohdha [mɛ̃]; maintenant atwal [mɛ̃t(ə)nɑ̃].", "Main alone [mɛ̃]; maintenant longer.", "Main seul ; maintenant est plus long.")),
  H("mes-mais", "[mɛ]", "mes|dyawli|my (plural)|mes livres;mais|walakin|but|opposition", loc("Mes possessif; mais connecteur.", "Mes possessive; mais connector.", "Mes = possession ; mais = opposition.")),
  H("ses-ces", "[se]", "ses|dyawlo|his/her (plural)|ses livres;ces|hado|these/those|ces livres", loc("Ses dyalo; ces kaychawer.", "Ses possession; ces pointing.", "Ses = possession ; ces = montrer.")),
  H("sa-ca", "[sa]", "sa|dyalha/dyalo (f)|his/her|sa maison;ça|hada|that/it|cette chose", loc("Sa + nom féminin; ça pronom.", "Sa + feminine noun; ça pronoun.", "Sa + nom féminin ; ça = cette chose.")),
  H("dans-dent", "[dɑ̃]", "dans|f / west|in|dans la maison;dent|senna|tooth|dans la bouche", loc("Dans préposition; dent f lfom.", "Dans preposition; dent in mouth.", "Dans = lieu ; dent = bouche.")),
  H("sans-sang-cent", "[sɑ̃]", "sans|bla|without|pas avec;sang|dem|blood|dans le corps;cent|mya|hundred|100", loc("Tlat kalemat, ssout wahed nasal.", "Three words, one nasal sound.", "Trois mots, un seul son nasal.")),
  H("temps-tant", "[tɑ̃]", "temps|wa9t / jaw|time / weather|heure ou météo;tant|bzaf / 9add|so much|quantité", loc("Temps p w s skatine.", "Temps has silent p and s.", "Dans temps, p et s sont muets.")),
  H("cours-court", "[kuʁ]", "cours|ders / jri|class / run|leçon ou course;court|9sir|short|pas long", loc("Cours s skata; court t skata.", "Silent s/t endings.", "S et t finaux muets.")),
  H("prix-pris", "[pʁi]", "prix|taman|price|combien ça coûte;pris|khad / mchghoul|taken / busy|participe de prendre", loc("Prix x skat; pris s skat.", "Silent x/s.", "X et s muets.")),
  H("voix-voie", "[vwa]", "voix|sout|voice|quand on parle;voie|tri9 / sikka|way / track|chemin", loc("Voix dyal lhudra; voie dyal tri9.", "Voice vs way/track.", "Voix pour parler ; voie pour le chemin.")),
  H("poisson-poison", "[pwasɔ̃] / [pwazɔ̃]", "poisson|houta|fish|animal dans l'eau;poison|samm|poison|dangereux", loc("⚠️ Machi homophones b dabt: ss = [s], s bin voyelles = [z].", "⚠️ Not exact homophones: ss=[s], s between vowels=[z].", "⚠️ Pas identiques : ss = [s], s entre voyelles = [z].")),
  H("dessus-dessous", "[dəsy] / [dəsu]", "dessus|fo9|above / on top|en haut;dessous|taht|below / under|en bas", loc("U [y] f dessus, ou [u] f dessous.", "U [y] vs ou [u].", "U [y] contre ou [u].")),
  H("tu-tout", "[ty] / [tu]", "tu|nta/nti|you|personne;tout|kolchi|all / everything|toute la chose", loc("Tu b u [y]; tout b ou [u].", "Tu with [y], tout with [u].", "Tu avec [y], tout avec [u].")),
  H("rue-roue", "[ʁy] / [ʁu]", "rue|zan9a|street|dans la ville;roue|3ajala|wheel|de voiture/vélo", loc("Rue u, roue ou.", "Rue u, roue ou.", "Rue avec u, roue avec ou.")),
  H("vent-vin", "[vɑ̃] / [vɛ̃]", "vent|rrih|wind|air qui bouge;vin|vin|wine|boisson", loc("An nasal maftouh; in nasal b chfayf ma mdewwrinch.", "An open nasal; in unrounded nasal.", "An ouvert ; in non arrondi.")),
  H("beau-bon", "[bo] / [bɔ̃]", "beau|zwin|beautiful|joli;bon|mzyan / ladid|good|bien, délicieux", loc("Beau [o] bla nasal; bon [ɔ̃] nasal.", "Beau oral [o]; bon nasal [ɔ̃].", "Beau sans nasal ; bon avec nasal.")),
  H("nom-non", "[nɔ̃]", "nom|ism|name|comment tu t'appelles;non|la|no|réponse négative", loc("Nom w non nafs ssout.", "Same sound.", "Même son.")),
  H("mur-mure", "[myʁ]", "mur|hit|wall|dans la maison;mûr|tayeb / nadej|ripe / mature|prêt à manger", loc("Accent circonflexe kayfarra9 lktaba.", "Circumflex separates spelling.", "L'accent circonflexe sépare l'écriture.")),
  H("sur-sur", "[syʁ]", "sur|fo9|on|sur la table;sûr|mt2akked|sure|certain", loc("Sur makan; sûr ya9in.", "Sur place; sûr certain.", "Sur = lieu ; sûr = certain.")),
  H("du-du", "[dy]", "du|mn / dyal (article)|of the / some|du pain;dû|wajib / dayn|due / owed|on doit payer", loc("Dû b accent f participe dyal devoir.", "Dû with accent from devoir.", "Dû avec accent vient de devoir.")),
];

export interface MinimalPair {
  id: string;
  a: string;
  b: string;
  focus: string;
  meaningA: ReadingLocalized;
  meaningB: ReadingLocalized;
  why: ReadingLocalized;
}

const MP = (a: string, b: string, focus: string, ma: string, mb: string, why: ReadingLocalized): MinimalPair => {
  const [ad, ae, af] = ma.split("|");
  const [bd, be, bf] = mb.split("|");
  return {
    id: `${a}-${b}`.toLowerCase().replace(/[^a-zà-ÿ0-9]+/gi, "-"),
    a,
    b,
    focus,
    meaningA: loc(ad, ae, af),
    meaningB: loc(bd, be, bf),
    why,
  };
};

export const minimalPairs: MinimalPair[] = [
  MP("dessus", "dessous", "u / ou", "fo9|above|en haut", "taht|below|en bas", loc("U [y] ≠ ou [u].", "U [y] ≠ ou [u].", "U [y] n'est pas ou [u].")),
  MP("poisson", "poison", "ss / s", "houta|fish|animal dans l'eau", "samm|poison|dangereux", loc("Ss [s], s bin voyelles [z].", "Ss [s], s between vowels [z].", "Ss [s], s entre voyelles [z].")),
  MP("tu", "tout", "u / ou", "nta|you|personne", "kolchi|all|toute la chose", loc("Tu [ty], tout [tu].", "Tu [ty], tout [tu].", "Tu [ty], tout [tu].")),
  MP("rue", "roue", "u / ou", "zan9a|street|dans la ville", "3ajala|wheel|de voiture", loc("Rue [ʁy], roue [ʁu].", "Rue [ʁy], roue [ʁu].", "Rue [ʁy], roue [ʁu].")),
  MP("vent", "vin", "an / in", "rrih|wind|air qui bouge", "vin|wine|boisson", loc("An [ɑ̃] ≠ in [ɛ̃].", "An [ɑ̃] ≠ in [ɛ̃].", "An [ɑ̃] n'est pas in [ɛ̃].")),
  MP("beau", "bon", "o / on", "zwin|beautiful|joli", "mzyan|good|bien", loc("Beau bla nasal, bon nasal.", "Beau oral, bon nasal.", "Beau sans nasal, bon nasal.")),
  MP("pain", "pin", "ain / in", "khoubz|bread|à manger", "sanawbar|pine|arbre", loc("Nafs ssout, ktaba mkhtalfa.", "Same sound, different spelling.", "Même son, écriture différente.")),
  MP("mer", "mère", "er / ère", "bhar|sea|grande eau", "omm|mother|maman", loc("Nafs ssout [mɛʁ].", "Same sound [mɛʁ].", "Même son [mɛʁ].")),
  MP("été", "était", "é / ai", "sayf / kan|summer / was| saison ou être", "kan|was|il était", loc("É [e] msdoud, ai f était [ɛ].", "É [e] closed, ai in était [ɛ].", "É [e] fermé, ai de était [ɛ].")),
  MP("deux", "peur", "eu fermé / ouvert", "jouj|two|2", "khouf|fear|sentiment", loc("Deux [ø], peur [œ].", "Deux [ø], peur [œ].", "Deux [ø], peur [œ].")),
  MP("mot", "porte", "o fermé / ouvert", "kelma|word|mot", "bab|door|entrée", loc("Mot [o], porte [ɔ].", "Mot [o], porte [ɔ].", "Mot [o], porte [ɔ].")),
  MP("maison", "poisson", "s / ss", "dar|house|chez soi", "houta|fish|animal", loc("S bin voyelles [z], ss [s].", "S between vowels [z], ss [s].", "S entre voyelles [z], ss [s].")),
  MP("gare", "girafe", "g dur / doux", "mahatta|station|train", "zirafa|giraffe|animal", loc("G+a [g], g+i [ʒ].", "G+a [g], g+i [ʒ].", "G+a [g], g+i [ʒ].")),
  MP("car", "ciel", "c dur / doux", "hit / kar|because / coach|raison ou bus", "sma|sky|en haut", loc("C+a [k], c+i [s].", "C+a [k], c+i [s].", "C+a [k], c+i [s].")),
  MP("chat", "chaos", "ch [ʃ] / [k]", "9att|cat|animal", "fawda|chaos|désordre", loc("Chat [ʃa], chaos [kao].", "Chat [ʃa], chaos [kao].", "Chat [ʃa], chaos [kao].")),
  MP("fille", "ville", "ill [j] / [il]", "bent|girl|enfant féminin", "mdina|city|grande commune", loc("Fille [fij], ville [vil] exception.", "Fille [fij], ville [vil] exception.", "Fille [fij], ville [vil] exception.")),
  MP("parler", "hiver", "-er [e] / [ɛʁ]", "yhder|to speak|dire des mots", "chta|winter|saison froide", loc("Infinitif -er [e], hiver [ɛʁ].", "Infinitive -er [e], hiver [ɛʁ].", "Infinitif -er [e], hiver [ɛʁ].")),
  MP("ils parlent", "lentement", "-ent muet / nasal", "kayhedro|they speak|ils disent", "b chwiya|slowly|pas vite", loc("-Ent verbe skat, adverbe nasal.", "Verb -ent silent, adverb nasal.", "-Ent verbe muet, adverbe nasal.")),
  MP("bon", "bonne", "on / onn", "mzyan (m)|good (m)|bien", "mzyana (f)|good (f)|bien", loc("Bon nasal, bonne n kattsma3.", "Bon nasal, bonne audible n.", "Bon nasal, bonne avec n.")),
  MP("cousin", "cousine", "in / ine", "weld l3amm|male cousin|famille", "bent l3amm|female cousin|famille", loc("Cousin nasal, cousine n wadhha.", "Cousin nasal, cousine clear n.", "Cousin nasal, cousine avec n.")),
];

export interface TrickyWord {
  id: string;
  word: string;
  ipa: string;
  chunks: string[];
  syllables: string[];
  silentChunks: number[];
  meaning: ReadingLocalized;
  why: ReadingLocalized;
}

const slug = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const P = (
  word: string,
  ipa: string,
  chunks: string,
  syllables: string,
  silent: string,
  meaning: string,
  why: string,
): TrickyWord => {
  const [md, me, mf] = meaning.split("|");
  const [wd, we, wf] = why.split("|");
  return {
    id: slug(word),
    word,
    ipa,
    chunks: chunks.split("·"),
    syllables: syllables.split("-"),
    silentChunks: silent ? silent.split(",").map(Number) : [],
    meaning: loc(md, me, mf),
    why: loc(wd, we, wf),
  };
};

export const trickyWords: TrickyWord[] = [
  P("est", "[ɛ] / [ɛst]", "e·s·t", "est", "1,2", "howa / char9|is / east|être ou direction", "Est verbe = [ɛ], st skatine. Est direction = [ɛst].|Verb est [ɛ]; east [ɛst].|Verbe [ɛ] ; direction [ɛst]."),
  P("plus", "[ply] / [plys]", "p·l·u·s", "plus", "3", "kter / ma b9ach|more / no longer|quantité ou négation", "Plus de = [plys] bzaf; ne...plus = [ply], s skata.|Plus de often [plys]; ne...plus [ply].|Plus de souvent [plys] ; ne...plus [ply]."),
  P("tous", "[tu] / [tus]", "t·ou·s", "tous", "2", "kollhom|all|tout le monde", "Tous + nom = [tu]; tous bohdha pronom = [tus].|Tous + noun [tu]; pronoun alone [tus].|Tous + nom [tu] ; pronom seul [tus]."),
  P("fils", "[fis]", "f·i·l·s", "fils", "2", "weld|son|enfant masculin", "L skata, s kattsma3: [fis].|L silent, s heard.|L muet, s entendu."),
  P("ville", "[vil]", "v·i·ll·e", "ville", "3", "mdina|city|grande commune", "Ill hna [il], machi [j]. Exception.|Ill is [il], not [j].|Ill fait [il], pas [j]."),
  P("mille", "[mil]", "m·i·ll·e", "mille", "3", "alf|thousand|1000", "Mille b [il], exception bhal ville.|Mille [il], exception.|Mille [il], exception."),
  P("oignon", "[ɔɲɔ̃]", "oi·gn·on", "oi-gnon", "", "basla|onion|légume", "Oi hna [ɔ], gn [ɲ], on nasal.|Oi is [ɔ] here.|Oi fait [ɔ] ici."),
  P("femme", "[fam]", "f·e·mm·e", "femme", "3", "mra|woman|personne adulte", "E kaytnta9 [a] f femme.|E sounds [a].|E se dit [a]."),
  P("monsieur", "[məsjø]", "mon·si·eur", "mon-sieur", "", "sayyed|sir / mister|homme poli", "Ktaba 9dima: [məsjø], machi mon-si-eur.|Old spelling: [məsjø].|Écriture ancienne : [məsjø]."),
  P("second", "[səɡɔ̃]", "se·c·on·d", "se-cond", "3", "tani|second|après le premier", "C hna [g], d skata.|C is [g], d silent.|C fait [g], d muet."),
  P("examen", "[ɛɡzamɛ̃]", "e·x·a·m·en", "ex-a-men", "", "imtihan|exam|test", "X bin voyelles = [gz], en nasal [ɛ̃].|X = [gz], en nasal.|X = [gz], en nasal."),
  P("août", "[u] / [ut]", "aoû·t", "août", "1", "ghucht|August|mois 8", "Août kaytsma3 [u], t skata bzaf dyal lmerat.|Usually [u], silent t.|Souvent [u], t muet."),
  P("sept", "[sɛt]", "s·e·p·t", "sept", "2", "seb3a|seven|7", "P skata, t kattsma3.|P silent, t heard.|P muet, t entendu."),
  P("dix", "[dis] / [di] / [diz]", "d·i·x", "dix", "", "3achra|ten|10", "Dix bohdha [dis], dix livres [di], dix ans [diz].|Alone [dis], before consonant [di], liaison [diz].|Seul [dis], devant consonne [di], liaison [diz]."),
  P("six", "[sis] / [si] / [siz]", "s·i·x", "six", "", "setta|six|6", "Six bohdha [sis], six livres [si], six ans [siz].|Same pattern as dix.|Comme dix."),
  P("parlent", "[paʁl]", "par·l·ent", "parlent", "2", "kayhedro|they speak|ils disent", "-Ent dyal verbe ils skat.|Verb -ent silent.|-Ent du verbe muet."),
  P("lentement", "[lɑ̃tmɑ̃]", "len·te·ment", "len-te-ment", "", "b chwiya|slowly|pas vite", "-Ent dyal adverbe nasal [ɑ̃].|Adverb -ent nasal.|-Ent de l'adverbe nasal."),
  P("parler", "[paʁle]", "par·l·er", "par-ler", "", "yhder|to speak|dire", "Infinitif -er = [e], r skat.|Infinitive -er [e].|Infinitif -er [e]."),
  P("hiver", "[ivɛʁ]", "hi·v·er", "hi-ver", "", "chta|winter|saison froide", "H skat, -er = [ɛʁ].|Silent h, -er [ɛʁ].|H muet, -er [ɛʁ]."),
  P("chat", "[ʃa]", "ch·a·t", "chat", "2", "9att|cat|animal", "Ch [ʃ], t skat.|Ch [ʃ], silent t.|Ch [ʃ], t muet."),
  P("chaos", "[kao]", "ch·a·o·s", "cha-os", "3", "fawda|chaos|désordre", "Ch [k], s skat.|Ch [k], silent s.|Ch [k], s muet."),
  P("maison", "[mɛzɔ̃]", "mai·s·on", "mai-son", "", "dar|house|chez soi", "Ai [ɛ], s bin voyelles [z], on nasal.|Ai [ɛ], s [z], on nasal.|Ai [ɛ], s [z], on nasal."),
  P("poisson", "[pwasɔ̃]", "poi·ss·on", "pois-son", "", "houta|fish|animal", "Oi [wa], ss [s], on nasal.|Oi [wa], ss [s].|Oi [wa], ss [s]."),
  P("gare", "[ɡaʁ]", "g·a·r·e", "gare", "3", "mahatta|station|train", "G+a = [g], e skata.|G+a [g], silent e.|G+a [g], e muet."),
  P("girafe", "[ʒiʁaf]", "g·i·r·a·f·e", "gi-rafe", "5", "zirafa|giraffe|animal", "G+i = [ʒ].|G+i [ʒ].|G+i [ʒ]."),
  P("car", "[kaʁ]", "c·a·r", "car", "", "hit|because|raison", "C+a = [k], r kattsma3.|C+a [k], r heard.|C+a [k], r entendu."),
  P("ciel", "[sjɛl]", "c·i·e·l", "ciel", "", "sma|sky|en haut", "C+i = [s].|C+i [s].|C+i [s]."),
  P("deux", "[dø]", "d·eu·x", "deux", "2", "jouj|two|2", "Eu msdoud [ø], x skat.|Closed eu, silent x.|Eu fermé, x muet."),
  P("peur", "[pœʁ]", "p·eu·r", "peur", "", "khouf|fear|sentiment", "Eu 9bel r maftouh [œ].|Eu before r open.|Eu devant r ouvert."),
  P("mot", "[mo]", "m·o·t", "mot", "2", "kelma|word|mot", "O f lakher [o], t skat.|Final o [o], silent t.|O final [o], t muet."),
  P("porte", "[pɔʁt]", "p·o·r·t·e", "porte", "4", "bab|door|entrée", "O 9bel r+t maftouh [ɔ].|Open o before closed syllable.|O ouvert."),
  P("sais", "[sɛ]", "s·ai·s", "sais", "2", "kan3ref|I know|je sais", "Je sais ai [ɛ] 3nd bzaf, w s skata. Chi nnas [se].|Often [ɛ], silent s.|Souvent [ɛ], s muet."),
  P("beaucoup", "[boku]", "b·eau·c·ou·p", "beau-coup", "4", "bzaf|a lot|beaucoup", "Eau [o], p skat.|Eau [o], silent p.|Eau [o], p muet."),
  P("aujourd'hui", "[oʒuʁdɥi]", "au·jour·d'·hui", "au-jour-d'hui", "", "lyoum|today|ce jour", "Au [o], j [ʒ], ui [ɥi].|Au [o], j [ʒ], ui [ɥi].|Au [o], j [ʒ], ui [ɥi]."),
  P("œil", "[œj]", "œ·i·l", "œil", "", "3in|eye|pour voir", "Œil [œj], l kattsma3 bhal y.|Œil [œj].|Œil [œj]."),
  P("yeux", "[jø]", "y·eu·x", "yeux", "2", "3inin|eyes|pour voir", "Y [j], eu [ø], x skat.|Y [j], eu [ø], silent x.|Y [j], eu [ø], x muet."),
  P("travail", "[tʁavaj]", "tra·v·ail", "tra-vail", "", "khedma|work|emploi", "Ail f lakher = [aj].|Final ail [aj].|Ail final [aj]."),
  P("soleil", "[sɔlɛj]", "so·l·eil", "so-leil", "", "chams|sun|dans le ciel", "Eil = [ɛj].|Eil [ɛj].|Eil [ɛj]."),
  P("famille", "[famij]", "fa·m·ill·e", "fa-mille", "3", "3a2ila|family|parents et enfants", "Ill [ij] hna.|Ill [ij].|Ill [ij]."),
  P("fille", "[fij]", "f·ill·e", "fille", "2", "bent|girl|enfant", "Ill [ij], e skata.|Ill [ij], silent e.|Ill [ij], e muet."),
  P("pays", "[pei]", "p·ay·s", "pays", "2", "blad|country|nation", "Ay = [ei], s skat.|Ay [ei], silent s.|Ay [ei], s muet."),
  P("thym", "[tɛ̃]", "th·ym", "thym", "", "za3tar|thyme|herbe", "Th [t], ym nasal [ɛ̃].|Th [t], ym nasal.|Th [t], ym nasal."),
  P("parfum", "[paʁfœ̃]", "par·f·um", "par-fum", "", "3itr|perfume|bonne odeur", "Um nasal [œ̃].|Um nasal.|Um nasal."),
  P("album", "[albɔm]", "al·b·um", "al-bum", "", "album|album|livre de photos", "Um hna [ɔm], m kattsma3. Exception.|Um [ɔm] here.|Um [ɔm] ici."),
  P("aiguille", "[eɡɥij]", "ai·gu·ill·e", "ai-guille", "3", "ibra|needle|pour coudre", "Ai [e], gu [g], ill [ij].|Ai [e], gu [g], ill [ij].|Ai [e], gu [g], ill [ij]."),
  P("tranquille", "[tʁɑ̃kil]", "tran·qu·ill·e", "tran-quille", "3", "hadi|calm|calme", "An nasal, qu [k], ill [il] exception.|Nasal an, qu [k], ill [il].|An nasal, qu [k], ill [il]."),
  P("outil", "[uti]", "ou·t·il", "ou-til", "2", "ada|tool|pour travailler", "L f lakher skat f outil.|Final l silent.|L final muet."),
  P("gentil", "[ʒɑ̃ti]", "gen·t·il", "gen-til", "2", "latif|kind|gentil", "En nasal, l skat.|Nasal en, silent l.|En nasal, l muet."),
  P("fusil", "[fyzi]", "fu·s·il", "fu-sil", "2", "bondo9iya|rifle|arme", "S bin voyelles [z], l skat.|S [z], silent l.|S [z], l muet."),
  P("persil", "[pɛʁsi]", "per·s·il", "per-sil", "2", "ma3dnous|parsley|herbe", "L skat f persil.|Silent l.|L muet."),
  P("sourcil", "[suʁsi]", "sour·c·il", "sour-cil", "2", "hajeb|eyebrow|au-dessus de l'œil", "C w l skatine bzaf dyal lmerat.|C and l often silent.|C et l souvent muets."),
  P("aspect", "[aspɛ]", "a·s·p·e·c·t", "as-pect", "4,5", "manzar|aspect|apparence", "C w t f lakher skatine.|Final c/t silent.|C et t finaux muets."),
  P("respect", "[ʁɛspɛ]", "res·p·e·c·t", "res-pect", "3,4", "ihtiram|respect|respect", "C w t skatine.|C/t silent.|C et t muets."),
  P("instinct", "[ɛ̃stɛ̃]", "in·s·t·in·c·t", "ins-tinct", "4,5", "ghariza|instinct|sentiment naturel", "In nasal jouj, ct skatine.|Two nasal in, silent ct.|Deux in nasaux, ct muets."),
  P("vingt", "[vɛ̃]", "v·in·g·t", "vingt", "2,3", "3chrin|twenty|20", "In nasal, gt skatine bohdha.|Nasal in, silent gt alone.|In nasal, gt muets seul."),
  P("cinq", "[sɛ̃k]", "c·in·q", "cinq", "", "khamsa|five|5", "In nasal, q [k] kattsma3 bohdha.|Nasal in, q [k] alone.|In nasal, q [k] seul."),
  P("huit", "[ɥit]", "h·ui·t", "huit", "", "tmenya|eight|8", "H skat, ui [ɥi], t kattsma3 bohdha.|Silent h, t heard alone.|H muet, t entendu seul."),
  P("neuf", "[nœf] / [nœv]", "n·eu·f", "neuf", "", "tes3a / jdid|nine / new|9 ou nouveau", "Neuf ans [nœv] b liaison, neuf bohdha [nœf].|Neuf ans [nœv].|Neuf ans [nœv]."),
  P("cerf", "[sɛʁ]", "c·er·f", "cerf", "2", "ghazal|deer|animal", "F skat f cerf.|Silent f.|F muet."),
  P("nerf", "[nɛʁ]", "n·er·f", "nerf", "2", "3asab|nerve|dans le corps", "F skat f nerf.|Silent f.|F muet."),
  P("œufs", "[ø]", "œu·f·s", "œufs", "1,2", "bayd (plural)|eggs|plusieurs œufs", "F w s skatine f plural.|Silent f/s plural.|F et s muets au pluriel."),
  P("bœufs", "[bø]", "b·œu·f·s", "bœufs", "2,3", "bghal / tiran|oxen|animaux", "F w s skatine f plural.|Silent f/s plural.|F et s muets au pluriel."),
  P("riz", "[ʁi]", "r·i·z", "riz", "2", "rozz|rice|à manger", "Z skat.|Silent z.|Z muet."),
  P("gaz", "[ɡaz]", "g·a·z", "gaz", "", "ghaz|gas|gaz", "Z kattsma3 f gaz, exception.|Z heard.|Z entendu."),
  P("bus", "[bys]", "b·u·s", "bus", "", "bus|bus|transport", "S kattsma3 f bus.|S heard.|S entendu."),
  P("ours", "[uʁs]", "ou·r·s", "ours", "", "dubb|bear|animal", "S kattsma3 f ours.|S heard.|S entendu."),
  P("mars", "[maʁs]", "m·a·r·s", "mars", "", "mars|March|mois 3", "S kattsma3 f mars.|S heard.|S entendu."),
  P("sens", "[sɑ̃s]", "s·en·s", "sens", "", "ma3na / itijah|meaning / direction|sens", "En nasal, s lakher kattsma3.|Nasal en, final s heard.|En nasal, s final entendu."),
  P("ouest", "[wɛst]", "ou·e·s·t", "ouest", "", "gharb|west|direction", "Ou+e = [wɛ], st kaytsma3ou.|Ou+e [wɛ], st heard.|Ou+e [wɛ], st entendus."),
  P("sud", "[syd]", "s·u·d", "sud", "", "janoub|south|direction", "D kattsma3 f sud.|D heard.|D entendu."),
  P("nord", "[nɔʁ]", "n·o·r·d", "nord", "3", "chamal|north|direction", "D skata f nord.|Silent d.|D muet."),
  P("cap", "[kap]", "c·a·p", "cap", "", "ras / itijah|cape / direction|pointe de terre", "P kattsma3 f cap.|P heard.|P entendu."),
  P("net", "[nɛt]", "n·e·t", "net", "", "n9i / wadeh|clean / clear|propre, clair", "T kattsma3 f net.|T heard.|T entendu."),
  P("brut", "[bʁyt]", "b·r·u·t", "brut", "", "kham|raw|pas transformé", "T kattsma3 f brut.|T heard.|T entendu."),
  P("choc", "[ʃɔk]", "ch·o·c", "choc", "", "sadma|shock|choc", "C kattsma3 f choc.|C heard.|C entendu."),
  P("porc", "[pɔʁ]", "p·o·r·c", "porc", "3", "hallouf|pork / pig|animal ou viande", "C skat f porc.|Silent c.|C muet."),
  P("tabac", "[taba]", "ta·b·a·c", "ta-bac", "3", "tabgh|tobacco|tabac", "C skat f tabac.|Silent c.|C muet."),
  P("estomac", "[ɛstoma]", "es·to·m·a·c", "es-to-mac", "4", "ma3ida|stomach|ventre", "C skat f estomac.|Silent c.|C muet."),
  P("caoutchouc", "[kautʃu]", "ca·ou·t·ch·ou·c", "ca-ou-tchouc", "5", "matat|rubber|matière élastique", "Tch [tʃ], c lakher skat.|Tch [tʃ], silent final c.|Tch [tʃ], c final muet."),
  P("soulier", "[sulje]", "sou·li·er", "sou-lier", "", "sabbatt|shoe|chaussure", "Ier = [je], r skat.|Ier [je], silent r.|Ier [je], r muet."),
  P("hier", "[jɛʁ]", "hi·er", "hier", "", "lbareh|yesterday|jour avant", "Hier [jɛʁ], r kattsma3.|Hier [jɛʁ].|Hier [jɛʁ]."),
  P("cher", "[ʃɛʁ]", "ch·er", "cher", "", "ghali|expensive|prix élevé", "Cher [ʃɛʁ], machi [ʃe].|Cher [ʃɛʁ].|Cher [ʃɛʁ]."),
  P("agenda", "[aʒɑ̃da]", "a·gen·da", "a-gen-da", "", "agenda|diary / agenda|pour les rendez-vous", "G+e [ʒ], en nasal.|G+e [ʒ], nasal en.|G+e [ʒ], en nasal."),
  P("gym", "[ʒim]", "g·ym", "gym", "", "sport|gym|sport", "G+y [ʒ], ym machi nasal hna.|G+y [ʒ], ym oral here.|G+y [ʒ], ym oral ici."),
];

export interface DecodedWord {
  id: string;
  word: string;
  chunks: string[];
  syllables: string[];
  silentChunks: number[];
  nasalChunks: number[];
  level: 1 | 2 | 3;
  meaning: ReadingLocalized;
}

const D = (
  word: string,
  chunks: string,
  syllables: string,
  silent: string,
  nasal: string,
  level: 1 | 2 | 3,
  meaning: string,
): DecodedWord => {
  const [md, me, mf] = meaning.split("|");
  return {
    id: slug(word),
    word,
    chunks: chunks.split("·"),
    syllables: syllables.split("-"),
    silentChunks: silent ? silent.split(",").map(Number) : [],
    nasalChunks: nasal ? nasal.split(",").map(Number) : [],
    level,
    meaning: loc(md, me, mf),
  };
};

export const decodedWords: DecodedWord[] = [
  D("ami", "a·m·i", "a-mi", "", "", 1, "sadi9|friend|personne qu'on aime bien"),
  D("chat", "ch·a·t", "chat", "2", "", 1, "9att|cat|petit animal"),
  D("table", "t·a·bl·e", "ta-ble", "3", "", 1, "tabla|table|meuble pour manger"),
  D("porte", "p·o·r·t·e", "porte", "4", "", 1, "bab|door|entrée"),
  D("rouge", "r·ou·g·e", "rouge", "3", "", 1, "hmar|red|couleur"),
  D("bleu", "bl·eu", "bleu", "", "", 1, "zra9|blue|couleur du ciel"),
  D("pain", "p·ain", "pain", "", "1", 1, "khoubz|bread|à manger"),
  D("lait", "l·ai·t", "lait", "2", "", 1, "hlib|milk|boisson blanche"),
  D("riz", "r·i·z", "riz", "2", "", 1, "rozz|rice|à manger"),
  D("sac", "s·a·c", "sac", "", "", 1, "sac|bag|pour porter"),
  D("bus", "b·u·s", "bus", "", "", 1, "bus|bus|transport"),
  D("école", "é·c·o·l·e", "é-cole", "4", "", 1, "madrasa|school|pour apprendre"),
  D("café", "c·a·f·é", "ca-fé", "", "", 1, "9ahwa|coffee|boisson chaude"),
  D("thé", "th·é", "thé", "", "", 1, "atay|tea|boisson chaude"),
  D("livre", "l·i·vr·e", "li-vre", "3", "", 1, "kitab|book|pour lire"),
  D("gare", "g·a·r·e", "gare", "3", "", 1, "mahatta|station|pour les trains"),
  D("rue", "r·u·e", "rue", "2", "", 1, "zan9a|street|dans la ville"),
  D("lune", "l·u·n·e", "lune", "3", "", 1, "9amar|moon|dans le ciel la nuit"),
  D("jour", "j·ou·r", "jour", "", "", 1, "nhar|day|quand il fait clair"),
  D("nuit", "n·ui·t", "nuit", "", "", 1, "lil|night|quand il fait noir"),
  D("soir", "s·oi·r", "soir", "", "", 1, "3chiya|evening|fin du jour"),
  D("matin", "m·a·t·in", "ma-tin", "", "3", 1, "sbah|morning|début du jour"),
  D("main", "m·ain", "main", "", "1", 1, "yed|hand|partie du corps"),
  D("vin", "v·in", "vin", "", "1", 1, "vin|wine|boisson"),
  D("vent", "v·en·t", "vent", "2", "1", 1, "rrih|wind|air qui bouge"),
  D("bon", "b·on", "bon", "", "1", 1, "mzyan|good|bien"),
  D("beau", "b·eau", "beau", "", "", 1, "zwin|beautiful|joli"),
  D("faux", "f·au·x", "faux", "2", "", 1, "ghalat|false|pas vrai"),
  D("mot", "m·o·t", "mot", "2", "", 1, "kelma|word|mot"),
  D("château", "ch·â·t·eau", "châ-teau", "", "", 2, "9asr|castle|grande maison ancienne"),
  D("bateau", "b·a·t·eau", "ba-teau", "", "", 1, "babour|boat|sur l'eau"),
  D("bureau", "b·u·r·eau", "bu-reau", "", "", 1, "maktab|office / desk|pour travailler"),
  D("maison", "mai·s·on", "mai-son", "", "2", 1, "dar|house|chez soi"),
  D("poisson", "poi·ss·on", "pois-son", "", "2", 1, "houta|fish|animal dans l'eau"),
  D("soleil", "so·l·eil", "so-leil", "", "", 1, "chams|sun|dans le ciel"),
  D("travail", "tra·v·ail", "tra-vail", "", "", 1, "khedma|work|emploi"),
  D("famille", "fa·m·ill·e", "fa-mille", "3", "", 1, "3a2ila|family|parents et enfants"),
  D("fille", "f·ill·e", "fille", "2", "", 1, "bent|girl|enfant"),
  D("ville", "v·i·ll·e", "ville", "3", "", 1, "mdina|city|grande commune"),
  D("montagne", "m·on·ta·gn·e", "mon-ta-gne", "4", "1", 2, "jbal|mountain|très haute terre"),
  D("ligne", "l·i·gn·e", "ligne", "3", "", 1, "khatt|line|ligne"),
  D("pharmacie", "ph·ar·ma·c·ie", "phar-ma-cie", "", "", 2, "pharmacie|pharmacy|pour les médicaments"),
  D("téléphone", "té·lé·ph·o·n·e", "té-lé-phone", "5", "", 1, "tilifoun|phone|pour appeler"),
  D("photo", "ph·o·t·o", "pho-to", "", "", 1, "taswira|photo|image"),
  D("garçon", "g·ar·ç·on", "gar-çon", "", "3", 1, "weld|boy|enfant"),
  D("français", "fr·an·ç·ai·s", "fran-çais", "4", "1", 1, "français|French|langue"),
  D("leçon", "l·e·ç·on", "le-çon", "", "3", 1, "ders|lesson|leçon"),
  D("question", "qu·e·s·tion", "ques-tion", "", "3", 1, "soual|question|question"),
  D("qui", "qu·i", "qui", "", "", 1, "chkoun|who|personne"),
  D("quoi", "qu·oi", "quoi", "", "", 1, "chnou|what|chose"),
  D("quand", "qu·an·d", "quand", "2", "1", 1, "imta|when|moment"),
  D("girafe", "g·i·r·a·f·e", "gi-rafe", "5", "", 1, "zirafa|giraffe|animal"),
  D("manger", "m·an·g·er", "man-ger", "", "1", 1, "yakol|to eat|mettre dans la bouche"),
  D("fromage", "fr·o·m·a·g·e", "fro-mage", "5", "", 1, "fromage|cheese|à manger"),
  D("voyage", "v·oy·a·g·e", "voy-age", "4", "", 1, "safar|trip|voyage"),
  D("guitare", "gu·i·t·a·r·e", "gui-tare", "5", "", 1, "guitara|guitar|instrument"),
  D("guerre", "gu·e·rr·e", "guerre", "3", "", 2, "harb|war|guerre"),
  D("guide", "gu·i·d·e", "guide", "3", "", 1, "dalil|guide|personne ou livre"),
  D("longue", "l·on·gu·e", "longue", "3", "1", 1, "twila|long (f)|pas courte"),
  D("enfant", "en·f·an·t", "en-fant", "3", "0,2", 1, "weld/bent|child|petite personne"),
  D("dimanche", "di·m·an·ch·e", "di-manche", "4", "2", 1, "lhad|Sunday|jour"),
  D("chambre", "ch·am·br·e", "cham-bre", "3", "1", 1, "bit|room / bedroom|pièce"),
  D("lampe", "l·am·p·e", "lampe", "3", "1", 1, "misbah|lamp|pour la lumière"),
  D("temps", "t·em·p·s", "temps", "2,3", "1", 1, "wa9t|time|heure ou météo"),
  D("membre", "m·em·br·e", "mem-bre", "3", "1", 2, "3odw|member|personne du groupe"),
  D("pompe", "p·om·p·e", "pompe", "3", "1", 2, "pompe|pump|machine"),
  D("nombre", "n·om·br·e", "nom-bre", "3", "1", 1, "3adad|number|nombre"),
  D("tomber", "t·om·b·er", "tom-ber", "", "1", 1, "ytih|to fall|tomber"),
  D("demain", "de·m·ain", "de-main", "", "2", 1, "ghadda|tomorrow|jour après"),
  D("train", "tr·ain", "train", "", "1", 1, "train|train|transport"),
  D("plein", "pl·ein", "plein", "", "1", 1, "3amer|full|plein"),
  D("important", "im·por·t·an·t", "im-por-tant", "4", "0,3", 2, "mohimm|important|important"),
  D("timbre", "t·im·br·e", "tim-bre", "3", "1", 2, "tanbre|stamp|pour lettre"),
  D("lundi", "l·un·di", "lun-di", "", "1", 1, "tnin|Monday|jour"),
  D("chacun", "ch·a·c·un", "cha-cun", "", "3", 2, "koul wahed|each one|chaque personne"),
  D("parfum", "par·f·um", "par-fum", "", "2", 1, "3itr|perfume|bonne odeur"),
  D("moi", "m·oi", "moi", "", "", 1, "ana|me|moi"),
  D("trois", "tr·oi·s", "trois", "2", "", 1, "tlata|three|3"),
  D("voiture", "v·oi·tu·r·e", "voi-ture", "4", "", 1, "tomobil|car|voiture"),
  D("coin", "c·oin", "coin", "", "1", 1, "rokn|corner|coin"),
  D("loin", "l·oin", "loin", "", "1", 1, "b3id|far|loin"),
  D("point", "p·oin·t", "point", "2", "1", 1, "no9ta|point|point"),
  D("besoin", "be·s·oin", "be-soin", "", "2", 1, "haja|need|besoin"),
  D("chien", "ch·ien", "chien", "", "", 1, "kalb|dog|animal"),
  D("bien", "b·ien", "bien", "", "", 1, "mzyan|well / good|bien"),
  D("lion", "l·ion", "lion", "", "", 1, "asad|lion|animal"),
  D("avion", "a·v·ion", "a-vion", "", "", 1, "tayyara|plane|avion"),
  D("huit", "h·ui·t", "huit", "", "", 1, "tmenya|eight|8"),
  D("suis", "s·ui·s", "suis", "2", "", 1, "ana (être)|I am|je suis"),
  D("cuisine", "c·ui·si·n·e", "cui-sine", "4", "", 1, "kouzina|kitchen|pour cuisiner"),
  D("marché", "m·ar·ch·é", "mar-ché", "", "", 1, "sou9|market|pour acheter"),
  D("chaud", "ch·au·d", "chaud", "2", "", 1, "skhoun|hot|chaud"),
  D("jamais", "j·a·m·ai·s", "ja-mais", "4", "", 1, "abadan|never|jamais"),
  D("déjà", "dé·j·à", "dé-jà", "", "", 1, "deja|already|déjà"),
  D("gagner", "g·a·gn·er", "ga-gner", "", "", 1, "yrbah|to win / earn|gagner"),
  D("champignon", "ch·am·pi·gn·on", "cham-pi-gnon", "", "1,4", 2, "fatar|mushroom|à manger"),
  D("merci", "m·er·c·i", "mer-ci", "", "", 1, "choukran|thank you|merci"),
  D("cinéma", "c·i·né·m·a", "ci-né-ma", "", "", 1, "sinima|cinema|pour les films"),
  D("place", "pl·a·c·e", "place", "3", "", 1, "blasa|place / seat|place"),
  D("ça", "ç·a", "ça", "", "", 1, "hada|that|ça"),
  D("attention", "a·tt·en·tion", "at-ten-tion", "", "2,3", 2, "intibah|attention|attention"),
  D("solution", "so·lu·tion", "so-lu-tion", "", "2", 2, "hal|solution|solution"),
  D("zéro", "zé·r·o", "zé-ro", "", "", 1, "sifr|zero|0"),
  D("zoo", "z·oo", "zoo", "", "", 1, "hadikat hayawanat|zoo|animaux"),
  D("cousin", "cou·s·in", "cou-sin", "", "2", 1, "weld l3amm|cousin|famille"),
  D("chaise", "ch·ai·s·e", "chaise", "3", "", 1, "koursi|chair|pour s'asseoir"),
  D("papa", "pa·pa", "pa-pa", "", "", 1, "baba|dad|père"),
  D("petit", "pe·t·i·t", "pe-tit", "3", "", 1, "sghir|small|petit"),
  D("grand", "gr·an·d", "grand", "2", "1", 1, "kbir|big / tall|grand"),
  D("froid", "fr·oi·d", "froid", "2", "", 1, "bard|cold|froid"),
  D("les", "l·e·s", "les", "2", "", 1, "les|the (plural)|article pluriel"),
  D("deux", "d·eu·x", "deux", "2", "", 1, "jouj|two|2"),
  D("prix", "pr·i·x", "prix", "2", "", 1, "taman|price|prix"),
  D("voix", "v·oi·x", "voix", "2", "", 1, "sout|voice|voix"),
  D("hôtel", "hô·t·e·l", "hô-tel", "", "", 1, "fondo9|hotel|hôtel"),
  D("heure", "h·eu·r·e", "heure", "3", "", 1, "sa3a|hour / time|heure"),
  D("histoire", "h·i·s·toi·r·e", "his-toire", "5", "", 2, "histoire|story / history|histoire"),
  D("héros", "hé·r·o·s", "hé-ros", "3", "", 2, "batal|hero|héros"),
  D("haricot", "ha·ri·c·o·t", "ha-ri-cot", "4", "", 2, "loubya|bean|haricot"),
  D("lentement", "len·te·ment", "len-te-ment", "", "0,2", 2, "b chwiya|slowly|lentement"),
  D("vraiment", "vrai·ment", "vrai-ment", "", "1", 1, "b sah|really|vraiment"),
  D("moment", "mo·ment", "mo-ment", "", "1", 1, "lahda|moment|moment"),
  D("argent", "ar·gent", "ar-gent", "", "1", 1, "flouss|money / silver|argent"),
  D("hiver", "hi·v·er", "hi-ver", "", "", 1, "chta|winter|hiver"),
  D("cher", "ch·er", "cher", "", "", 1, "ghali|expensive|cher"),
  D("hier", "hi·er", "hier", "", "", 1, "lbareh|yesterday|hier"),
  D("examen", "e·x·a·m·en", "ex-a-men", "", "4", 2, "imtihan|exam|examen"),
  D("exemple", "e·x·em·pl·e", "ex-em-ple", "4", "2", 2, "mital|example|exemple"),
  D("taxi", "ta·x·i", "ta-xi", "", "", 1, "taxi|taxi|taxi"),
  D("texte", "t·e·x·t·e", "texte", "4", "", 1, "nass|text|texte"),
  D("week-end", "week·-·end", "week-end", "", "", 2, "week-end|weekend|samedi et dimanche"),
  D("wifi", "wi·fi", "wi-fi", "", "", 1, "wifi|wifi|internet"),
  D("wagon", "wa·g·on", "wa-gon", "", "2", 2, "wagon|wagon / carriage|wagon"),
  D("kiwi", "ki·wi", "ki-wi", "", "", 1, "kiwi|kiwi|fruit"),
  D("restaurant", "res·tau·r·an·t", "res-tau-rant", "4", "3", 2, "restaurant|restaurant|pour manger"),
  D("appartement", "a·ppa·r·te·ment", "ap-par-te-ment", "", "4", 2, "appartement|apartment|appartement"),
  D("boulangerie", "bou·lan·g·e·rie", "bou-lan-ge-rie", "", "1", 2, "boulangerie|bakery|pour le pain"),
  D("croissant", "croi·ss·an·t", "crois-sant", "3", "2", 2, "croissant|croissant|à manger"),
  D("rendez-vous", "ren·dez·-·vous", "ren-dez-vous", "", "0", 2, "rendez-vous|appointment|rendez-vous"),
  D("ordinateur", "or·di·na·teur", "or-di-na-teur", "", "", 2, "ordinateur|computer|ordinateur"),
  D("internet", "in·ter·net", "in-ter-net", "", "0", 2, "internet|internet|internet"),
  D("message", "me·ss·a·g·e", "mes-sage", "4", "", 1, "message|message|message"),
  D("adresse", "a·dre·ss·e", "a-dresse", "3", "", 1, "3onwan|address|adresse"),
  D("frère", "fr·è·r·e", "frère", "3", "", 1, "khou|brother|frère"),
  D("sœur", "s·œu·r", "sœur", "", "", 1, "okht|sister|sœur"),
  D("mère", "m·è·r·e", "mère", "3", "", 1, "omm|mother|mère"),
  D("père", "p·è·r·e", "père", "3", "", 1, "abb|father|père"),
  D("université", "u·ni·ver·si·té", "u-ni-ver-si-té", "", "", 2, "jami3a|university|université"),
  D("bibliothèque", "bi·blio·thè·qu·e", "bi-blio-thèque", "4", "", 3, "maktaba|library|bibliothèque"),
  D("supermarché", "su·per·mar·ch·é", "su-per-mar-ché", "", "", 2, "supermarché|supermarket|supermarché"),
  D("hôpital", "hô·pi·tal", "hô-pi-tal", "", "", 2, "sbitar|hospital|hôpital"),
  D("médecin", "mé·de·c·in", "mé-de-cin", "", "3", 2, "tbib|doctor|médecin"),
  D("infirmier", "in·fir·mier", "in-fir-mier", "", "0", 2, "momarrid|nurse|infirmier"),
  D("pompier", "pom·pier", "pom-pier", "", "0", 2, "pompier|firefighter|pompier"),
  D("policier", "po·li·cier", "po-li-cier", "", "", 2, "boulissi|police officer|policier"),
  D("chauffeur", "chau·ffeur", "chauf-feur", "", "", 2, "chauffeur|driver|chauffeur"),
  D("vendeur", "ven·deur", "ven-deur", "", "0", 2, "ba2i3|seller|vendeur"),
  D("client", "cli·en·t", "cli-ent", "2", "1", 2, "client|client / customer|client"),
  D("patron", "pa·tr·on", "pa-tron", "", "2", 2, "patron|boss|patron"),
  D("collègue", "co·llè·gu·e", "col-lègue", "3", "", 2, "collègue|colleague|collègue"),
  D("réunion", "ré·u·nion", "ré-u-nion", "", "2", 2, "ijtema3|meeting|réunion"),
  D("entretien", "en·tre·tien", "en-tre-tien", "", "0", 2, "entretien|interview|entretien"),
  D("salaire", "sa·lai·r·e", "sa-laire", "3", "", 2, "salaire|salary|salaire"),
  D("contrat", "con·tra·t", "con-trat", "2", "0", 2, "contrat|contract|contrat"),
  D("loyer", "lo·yer", "lo-yer", "", "", 2, "kra|rent|loyer"),
  D("quittance", "qui·ttan·c·e", "quit-tance", "3", "1", 3, "quittance|rent receipt|quittance"),
  D("virement", "vi·re·ment", "vi-re-ment", "", "2", 2, "virement|bank transfer|virement"),
  D("compte", "com·p·t·e", "compte", "1,3", "0", 2, "compte|account|compte"),
  D("banque", "ban·qu·e", "banque", "2", "0", 1, "banka|bank|banque"),
  D("carte", "car·t·e", "carte", "2", "", 1, "carte|card / map|carte"),
  D("billet", "bi·ll·e·t", "bil-let", "3", "", 1, "billet|ticket / banknote|billet"),
  D("monnaie", "mo·nnai·e", "mon-naie", "2", "", 2, "sarf|change / currency|monnaie"),
  D("ticket", "ti·ck·e·t", "ti-cket", "3", "", 1, "ticket|ticket|ticket"),
  D("métro", "mé·tr·o", "mé-tro", "", "", 1, "métro|metro|métro"),
  D("station", "sta·tion", "sta-tion", "", "1", 1, "station|station|station"),
  D("direction", "di·rec·tion", "di-rec-tion", "", "2", 2, "itijah|direction|direction"),
  D("valise", "va·li·s·e", "va-lise", "3", "", 1, "valise|suitcase|valise"),
  D("passeport", "pa·sse·por·t", "passe-port", "3", "", 2, "passeport|passport|passeport"),
];

export const decodedById: Record<string, DecodedWord> = Object.fromEntries(decodedWords.map((w) => [w.id, w]));
export const decodedByWord: Record<string, DecodedWord> = Object.fromEntries(
  decodedWords.map((w) => [w.word.toLowerCase(), w]),
);

export type ReadingExercise =
  | { id: string; kind: "choose-sound"; prompt: ReadingLocalized; word: string; highlight: string; options: string[]; answer: string; why: ReadingLocalized }
  | { id: string; kind: "sort-sound"; prompt: ReadingLocalized; soundId: string; words: string[]; correctWords: string[]; why: ReadingLocalized }
  | { id: string; kind: "tap-silent"; prompt: ReadingLocalized; wordId: string; word: string; chunks: string[]; silentChunks: number[]; why: ReadingLocalized }
  | { id: string; kind: "syllable"; prompt: ReadingLocalized; word: string; options: string[]; answer: string; why: ReadingLocalized }
  | { id: string; kind: "homophone"; prompt: ReadingLocalized; groupId: string; sentence: string; options: string[]; answer: string; why: ReadingLocalized }
  | { id: string; kind: "meaning"; prompt: ReadingLocalized; word: string; options: ReadingLocalized[]; answerIndex: number; why: ReadingLocalized }
  | { id: string; kind: "spelling"; prompt: ReadingLocalized; promptWord: string; options: string[]; answer: string; why: ReadingLocalized }
  | { id: string; kind: "odd-one"; prompt: ReadingLocalized; words: string[]; answer: string; why: ReadingLocalized };

export interface ReadingUnit {
  id: string;
  titleFr: string;
  title: ReadingLocalized;
  emoji: string;
  color: string;
  intro: ReadingLocalized;
  soundIds: string[];
  wordIds: string[];
  homophoneIds: string[];
  notes: ReadingLocalized[];
  exercises: ReadingExercise[];
}

const rotate = <T,>(arr: T[], seed: number): T[] => {
  if (!arr.length) return arr;
  const n = ((seed % arr.length) + arr.length) % arr.length;
  return [...arr.slice(n), ...arr.slice(0, n)];
};

const unique = (arr: string[]) => [...new Set(arr)];

function buildUnitExercises(
  unitId: string,
  soundIds: string[],
  wordIds: string[],
  homophoneIds: string[],
): ReadingExercise[] {
  const exercises: ReadingExercise[] = [];
  const sounds = soundIds.map((id) => soundById[id]).filter(Boolean);
  const words = wordIds.map((id) => decodedById[id]).filter(Boolean);

  sounds.slice(0, 3).forEach((s, i) => {
    const spelling = s.spellings[i % s.spellings.length];
    const word = spelling.examples[i % spelling.examples.length];
    const options = unique([s.ipa, ...sounds.filter((x) => x.id !== s.id).map((x) => x.ipa), "[a]", "[i]", "[u]"]).slice(0, 4);
    exercises.push({
      id: `${unitId}-sound-${i}`,
      kind: "choose-sound",
      prompt: loc("Chnou ssout dyal lharf lmlawwan?", "What sound do the highlighted letters make?", "Quel son font les lettres en couleur ?"),
      word,
      highlight: spelling.spelling,
      options: rotate(options, i + 1),
      answer: s.ipa,
      why: s.attention,
    });
  });

  const sortSound =
    sounds.find((s) => s.category !== "regles" && s.spellings.flatMap((x) => x.examples).length >= 4) ?? sounds[0];
  if (sortSound) {
    const isSilentRule = sortSound.id === "rule-final";
    const correctWords = isSilentRule
      ? ["petit", "grand", "vous", "deux"]
      : unique(sortSound.spellings.flatMap((x) => x.examples)).slice(0, 4);
    const distractors = isSilentRule
      ? ["sac", "chef", "hôtel", "avec"]
      : unique(
          sounds.filter((s) => s.id !== sortSound.id).flatMap((s) => s.spellings.flatMap((x) => x.examples)),
        ).filter((w) => !correctWords.includes(w)).slice(0, 4);
    exercises.push({
      id: `${unitId}-sort`,
      kind: "sort-sound",
      prompt: loc(
        isSilentRule ? "9iss lkalemat li lharf lakher dyalhom skat." : `9iss koll lkalemat li fihom ssout ${sortSound.ipa}.`,
        isSilentRule ? "Tap every word with a silent final letter." : `Tap every word with the sound ${sortSound.ipa}.`,
        isSilentRule ? "Touche les mots avec une lettre finale muette." : `Touche tous les mots avec le son ${sortSound.ipa}.`,
      ),
      soundId: sortSound.id,
      words: rotate([...correctWords, ...distractors], 3),
      correctWords,
      why: sortSound.attention,
    });
    const odd = distractors[0] ?? "chat";
    exercises.push({
      id: `${unitId}-odd`,
      kind: "odd-one",
      prompt: loc("Anahi kelma ma fiha-ch nafs ssout?", "Which word does not have the same sound?", "Quel mot n'a pas le même son ?"),
      words: rotate([...correctWords.slice(0, 3), odd], 2),
      answer: odd,
      why: sortSound.attention,
    });
  }

  const silentWords = words.filter((w) => w.silentChunks.length > 0);
  (silentWords.length ? silentWords : decodedWords.filter((w) => w.silentChunks.length > 0)).slice(0, 2).forEach((w, i) => {
    exercises.push({
      id: `${unitId}-silent-${i}`,
      kind: "tap-silent",
      prompt: loc("9iss lhorof li ma kaytnta9ouch.", "Tap the silent letter chunks.", "Touche les lettres muettes."),
      wordId: w.id,
      word: w.word,
      chunks: w.chunks,
      silentChunks: w.silentChunks,
      why: loc(
        `F «${w.word}», lhorof lmskatin huma: ${w.silentChunks.map((idx) => w.chunks[idx]).join(", ")}.`,
        `In “${w.word}”, the silent chunks are: ${w.silentChunks.map((idx) => w.chunks[idx]).join(", ")}.`,
        `Dans « ${w.word} », les lettres muettes sont : ${w.silentChunks.map((idx) => w.chunks[idx]).join(", ")}.`,
      ),
    });
  });

  const syllableWord = words.find((w) => w.syllables.length >= 2) ?? decodedWords[10];
  const correctSyllables = syllableWord.syllables.join("-");
  exercises.push({
    id: `${unitId}-syllable`,
    kind: "syllable",
    prompt: loc("Kifach kat9ssem lkelma l syllabes?", "How do you split the word into syllables?", "Comment couper le mot en syllabes ?"),
    word: syllableWord.word,
    options: rotate(unique([correctSyllables, syllableWord.word, syllableWord.chunks.join("-"), [...syllableWord.syllables].reverse().join("-")]), 1),
    answer: correctSyllables,
    why: loc(
      "Stress dima 3la syllabe lakhra f français.",
      "Stress is on the last syllable in French.",
      "L'accent est sur la dernière syllabe en français.",
    ),
  });

  const spellingWord =
    words.find((w) => w.chunks.some((c) => sounds.some((s) => s.spellings.some((x) => x.spelling === c)))) ?? words[0];
  if (spellingWord) {
    const chunk = spellingWord.chunks.find((c) => sounds.some((s) => s.spellings.some((x) => x.spelling === c))) ?? spellingWord.chunks[0];
    const owner = sounds.find((s) => s.spellings.some((x) => x.spelling === chunk));
    const options = unique([
      chunk,
      ...(owner?.spellings.map((x) => x.spelling) ?? []),
      ...sounds.flatMap((s) => s.spellings.map((x) => x.spelling)),
    ]).slice(0, 4);
    exercises.push({
      id: `${unitId}-spelling`,
      kind: "spelling",
      prompt: loc("Kammel lkelma b lktaba sahha.", "Complete the word with the correct spelling.", "Complète le mot avec la bonne écriture."),
      promptWord: spellingWord.chunks.map((c) => (c === chunk ? "___" : c)).join(""),
      options: rotate(options, 2),
      answer: chunk,
      why: owner?.attention ?? spellingWord.meaning,
    });
  }

  const meaningWord = words[0] ?? decodedWords[0];
  const meaningOptions = rotate(
    [meaningWord, ...decodedWords.filter((w) => w.id !== meaningWord.id).slice(0, 3)].map((w) => w.meaning),
    1,
  );
  exercises.push({
    id: `${unitId}-meaning`,
    kind: "meaning",
    prompt: loc("Chnou kat3ni had lkelma?", "What does this word mean?", "Que veut dire ce mot ?"),
    word: meaningWord.word,
    options: meaningOptions,
    answerIndex: meaningOptions.indexOf(meaningWord.meaning),
    why: meaningWord.meaning,
  });

  const homo = homophoneIds.map((id) => homophoneGroups.find((h) => h.id === id)).filter(Boolean)[0];
  if (homo) {
    const target = homo.forms[0];
    exercises.push({
      id: `${unitId}-homophone`,
      kind: "homophone",
      prompt: loc("Khtar lkelma sahha l had lma3na.", "Choose the correct word for this meaning.", "Choisis le bon mot pour ce sens."),
      groupId: homo.id,
      sentence: target.meaning.francais,
      options: rotate(homo.forms.map((f) => f.word), 1),
      answer: target.word,
      why: homo.note,
    });
  } else {
    const fallback = homophoneGroups[0];
    exercises.push({
      id: `${unitId}-homophone`,
      kind: "homophone",
      prompt: loc("Khtar lkelma sahha l had lma3na.", "Choose the correct word for this meaning.", "Choisis le bon mot pour ce sens."),
      groupId: fallback.id,
      sentence: fallback.forms[0].meaning.francais,
      options: rotate(fallback.forms.map((f) => f.word), 1),
      answer: fallback.forms[0].word,
      why: fallback.note,
    });
  }

  return exercises;
}

const unit = (
  id: string,
  titleFr: string,
  title: ReadingLocalized,
  emoji: string,
  color: string,
  intro: ReadingLocalized,
  soundIds: string[],
  wordIds: string[],
  homophoneIds: string[],
  notes: ReadingLocalized[],
): ReadingUnit => ({
  id,
  titleFr,
  title,
  emoji,
  color,
  intro,
  soundIds,
  wordIds,
  homophoneIds,
  notes,
  exercises: buildUnitExercises(id, soundIds, wordIds, homophoneIds),
});

export const readingUnits: ReadingUnit[] = [
  unit("u1-lettres", "Lettres & sons simples", loc("Horof w aswat sahlin", "Letters & simple sounds", "Lettres et sons simples"), "🔤", "#178A4C",
    loc("Bda b aswat wadhhin: i, a, p, b, t, d, m, n, l. 9ra chunk b chunk.", "Start with clear sounds: i, a, p, b, t, d, m, n, l. Read chunk by chunk.", "Commence par les sons clairs. Lis morceau par morceau."),
    ["i", "a", "p", "b", "t", "d", "m", "n", "l"],
    ["ami", "chat", "table", "porte", "sac", "bus", "cafe", "the", "livre", "gare", "papa"],
    ["la-la"],
    [loc("Ma t9rach harf b harf dima: chouf groupes bhal ch, ou, ai.", "Do not always read letter by letter: look for groups like ch, ou, ai.", "Ne lis pas toujours lettre par lettre. Cherche les groupes.")]),
  unit("u2-ou-u-eu", "Ou, u, eu", loc("Ou, u, eu: chfayf mdewwrin", "Ou, u, eu: rounded lips", "Ou, u, eu : lèvres arrondies"), "👄", "#C62F3B",
    loc("U w eu jdad 3la darija: chfayf ou + ssout i/é/è.", "U and eu are new: ou lips + i/é/è voice.", "U et eu sont nouveaux : lèvres de ou, voix de i/é/è."),
    ["u", "u-ou", "eu-closed", "eu-open"],
    ["rue", "lune", "bleu", "deux", "peur", "jour", "nuit", "rouge", "bureau", "soeur", "heure"],
    ["tu-tout", "rue-roue", "dessus-dessous"],
    [loc("Tu ≠ tout, rue ≠ roue, dessus ≠ dessous.", "Tu ≠ tout, rue ≠ roue, dessus ≠ dessous.", "Tu n'est pas tout. Rue n'est pas roue.")]),
  unit("u3-e-ai-ei", "É, è, ai, ei", loc("É msdoud, è maftouh", "Closed é, open è", "É fermé, è ouvert"), "🎵", "#9A7200",
    loc("É [e] msdoud, è/ai/ei [ɛ] maftouh. Futur -ai [e].", "É [e] closed, è/ai/ei [ɛ] open. Future -ai [e].", "É fermé, è/ai/ei ouverts. Futur -ai fermé."),
    ["e", "eps", "schwa"],
    ["cafe", "the", "ecole", "mere", "pere", "frere", "lait", "chaise", "maison", "merci", "cinema", "place"],
    ["et-est", "mes-mais"],
    [loc("Je sais/j'ai w futur -ai y9drou ykounou [e].", "Je sais/j'ai and future -ai can be [e].", "Je sais, j'ai et le futur en -ai peuvent faire [e].")]),
  unit("u4-o-au-eau", "O, au, eau", loc("Tlat ktabat, ssout wahed [o]", "Three spellings, one [o] sound", "Trois écritures, un son [o]"), "🌊", "#12809A",
    loc("Mot, beau, faux, château: kollhom [o]. O 9bel consonne msdouda [ɔ].", "Mot, beau, faux, château: all [o]. O before closed consonant [ɔ].", "Mot, beau, faux, château : [o]. Porte : [ɔ]."),
    ["o", "open-o", "wa"],
    ["beau", "faux", "mot", "chateau", "bateau", "bureau", "porte", "ecole", "photo", "zoo", "metro", "voiture", "trois", "moi"],
    ["beau-bon"],
    [loc("Eau dima [o]: beau, bateau, bureau, château.", "Eau is always [o].", "Eau fait toujours [o].")]),
  unit("u5-nasales", "Les nasales", loc("An, on, in, un: lhawa mn nif", "An, on, in, un: air through the nose", "An, on, in, un : air par le nez"), "👃", "#8338EC",
    loc("An/en, on, in/ain, un: arba3 aswat nasales, bla n/m kattsma3.", "An/en, on, in/ain, un: four nasal sounds, no audible n/m.", "Quatre sons nasaux, sans n ou m entendu."),
    ["nasal-an", "nasal-on", "nasal-in", "nasal-un"],
    ["pain", "main", "vin", "vent", "bon", "enfant", "dimanche", "chambre", "temps", "demain", "train", "plein", "lundi", "parfum", "maison", "poisson"],
    ["pain-pin", "vent-vin", "son-sont", "on-ont", "dans-dent"],
    [loc("Ila jat voyelle ba3d n/m, nasal kaymchi: bon → bonne.", "A vowel after n/m removes nasality: bon → bonne.", "Une voyelle après n/m enlève le nasal.")]),
  unit("u6-oi-oin-ui", "Oi, oin, ui", loc("Oi = wa, oin = wa+in, ui = u+i", "Oi = wa, oin = wa+in, ui = u+i", "Oi, oin, ui"), "🛝", "#C75B12",
    loc("Oi kayzle9 l wa, oin kayzid nasal, ui kayzle9 mn u l i.", "Oi glides to wa, oin adds nasal, ui glides u to i.", "Oi glisse vers wa. Ui glisse de u vers i."),
    ["wa", "oin", "ui", "j"],
    ["moi", "trois", "voiture", "coin", "loin", "point", "besoin", "nuit", "huit", "suis", "cuisine", "chien", "bien", "lion", "avion"],
    ["voix-voie", "fois-foie"],
    [loc("Moi [mwa], coin [kwɛ̃], nuit [nɥi].", "Moi [mwa], coin [kwɛ̃], nuit [nɥi].", "Moi, coin, nuit : trois glissements différents.")]),
  unit("u7-ill-gn-ch-j", "Ill, gn, ch, j", loc("Ill, gn, ch, j", "Ill, gn, ch, j", "Ill, gn, ch, j"), "🧩", "#047857",
    loc("Ill [j], gn [ɲ], ch [ʃ], j/g doux [ʒ]. Ville/mille exceptions.", "Ill [j], gn [ɲ], ch [ʃ], j/soft g [ʒ]. Ville/mille exceptions.", "Ill, gn, ch, j. Ville et mille sont des exceptions."),
    ["j", "gn", "sh", "zh"],
    ["fille", "famille", "ville", "soleil", "travail", "montagne", "ligne", "champignon", "marche", "chaud", "jamais", "deja", "gagner"],
    ["verre-vert-vers"],
    [loc("Fille [fij] walakin ville [vil].", "Fille [fij] but ville [vil].", "Fille [fij], mais ville [vil].")]),
  unit("u8-c-g-s", "Règles c, g, s", loc("C, g, s: chouf lharf li ba3d", "C, g, s: look at the next letter", "C, g, s : regarde la lettre suivante"), "⚖️", "#118AB2",
    loc("C/g kaytbeddlou 3la hsab a/o/u wla e/i/y. S bin voyelles [z].", "C/g change by next vowel. S between vowels [z].", "C et g changent selon la voyelle. S entre voyelles fait [z]."),
    ["rule-c", "rule-g", "k", "s", "z", "f"],
    ["cafe", "cinema", "place", "garcon", "francais", "question", "girafe", "manger", "guitare", "guerre", "guide", "maison", "poisson", "cousin", "chaise"],
    ["ce-se", "sa-ca", "poisson-poison"],
    [loc("Car/ciel, gare/girafe, maison/poisson.", "Car/ciel, gare/girafe, maison/poisson.", "Car/ciel, gare/girafe, maison/poisson.")]),
  unit("u9-muettes", "Lettres muettes", loc("Horof maktoubin, ma kaytsma3ouch", "Written letters you do not hear", "Lettres écrites, sons absents"), "🤫", "#6A4C93",
    loc("E/s/x/t/d/p f lakher skatine bzaf. -Ent verbe skat, -er infinitif [e].", "Final e/s/x/t/d/p often silent. Verb -ent silent, infinitive -er [e].", "E, s, x, t, d, p finaux souvent muets."),
    ["rule-final", "rule-h", "rule-ent", "rule-er"],
    ["petit", "grand", "froid", "les", "deux", "prix", "voix", "chat", "porte", "table", "hotel", "heure", "histoire", "heros", "haricot", "lentement", "hiver", "cher", "hier"],
    ["cours-court", "prix-pris", "temps-tant"],
    [loc("CaReFuL: c/r/f/l f lakher kaytnta9ou bzaf.", "CaReFuL: final c/r/f/l often pronounced.", "CaReFuL : c, r, f, l finaux se disent souvent.")]),
  unit("u10-liaisons", "Liaisons", loc("Liaisons w enchaînement", "Liaisons and linking", "Liaisons et enchaînement"), "🔗", "#0F766E",
    loc("Les‿amis, vous‿avez, deux‿enfants, un‿ami: lharf lakher kaytsma3 9bel voyelle.", "Les‿amis, vous‿avez, deux‿enfants, un‿ami: final letter sounds before vowel.", "Les‿amis, vous‿avez, deux‿enfants : la dernière lettre se dit."),
    ["rule-final", "rule-h", "s", "z", "nasal-un"],
    ["les", "deux", "prix", "voix", "hotel", "heure", "histoire", "enfant", "important", "examen", "exemple", "attention", "solution", "station", "direction"],
    ["on-ont"],
    [
      loc("Liaison wajibba: les/des/un + nom, nous/vous/ils + verbe, deux/trois + nom.", "Required liaison: article/pronoun/number + vowel word.", "Liaison obligatoire après les, des, un, nous, vous, deux."),
      loc("Ma dirch liaison ba3d et: pain et / ami, machi pain et‿ami.", "No liaison after et.", "Pas de liaison après et."),
      loc("Enchaînement: il a → i-la, elle est → è-lè. Ssout kaykammel bla wa9fa.", "Linking: il a → i-la. Sound continues.", "Enchaînement : il a se dit i-la."),
    ]),
  unit("u11-pieges", "Mots pièges & homophones", loc("Kalemat kaykhad3ou w homophones", "Tricky words & homophones", "Mots pièges et homophones"), "🪤", "#D90429",
    loc("Nafs ssout ktaba mkhtalfa, w nafs lktaba aswat mkhtalfa.", "Same sound different spelling; same spelling different sounds.", "Même son, écritures différentes. Même écriture, sons différents."),
    ["e", "eps", "o", "nasal-in", "rule-x", "rule-w"],
    ["pain", "main", "beau", "bon", "maison", "poisson", "rue", "lune", "deux", "peur", "mot", "porte"],
    ["verre-vert-vers", "mer-mere-maire", "a-a", "ou-ou", "peu-peut", "sans-sang-cent"],
    [loc("Est, plus, tous, fils, femme, monsieur, oignon: 7fedhom bhal kalemat kamlin.", "Est, plus, tous, fils, femme, monsieur, oignon: learn whole.", "Est, plus, tous, fils, femme, monsieur, oignon : à apprendre en entier.")]),
  unit("u12-phrases", "Lire des phrases", loc("9ra jomal b groupes de souffle", "Read sentences in breath groups", "Lire des phrases par groupes"), "📖", "#C2187A",
    loc("9ssem ljomla l groupes, wa9ef 3la virgule, w stress 3la akhir syllabe dyal groupe.", "Split sentences into groups, pause at commas, stress group end.", "Coupe la phrase en groupes. Pause à la virgule."),
    ["schwa", "wa", "nasal-an", "nasal-on", "j"],
    ["restaurant", "appartement", "boulangerie", "croissant", "rendez-vous", "ordinateur", "message", "adresse", "reunion", "entretien", "virement", "compte", "banque"],
    ["a-a", "et-est", "ce-se"],
    [loc("Exemple: Demain matin / je vais / au marché / avec Khaoula.", "Example: Demain matin / je vais / au marché / avec Khaoula.", "Exemple : Demain matin / je vais / au marché / avec Khaoula.")]),
];

export const readingUnitById: Record<string, ReadingUnit> = Object.fromEntries(readingUnits.map((u) => [u.id, u]));

export interface ReadingPassage {
  id: string;
  titleFr: string;
  title: ReadingLocalized;
  emoji: string;
  level: 1 | 2 | 3;
  body: string;
  markedBody: string;
  question: string;
  options: string[];
  answer: string;
  why: ReadingLocalized;
  glossary: { word: string; meaning: ReadingLocalized }[];
}

const passage = (
  id: string,
  titleFr: string,
  title: ReadingLocalized,
  emoji: string,
  level: 1 | 2 | 3,
  body: string,
  markedBody: string,
  question: string,
  options: string[],
  answer: string,
  why: ReadingLocalized,
  glossary: { word: string; meaning: ReadingLocalized }[] = [],
): ReadingPassage => ({ id, titleFr, title, emoji, level, body, markedBody, question, options, answer, why, glossary });

export const readingPassages: ReadingPassage[] = [
  passage("syllabes", "Syllabes et mots", loc("Syllabes w kalemat", "Syllables and words", "Syllabes et mots"), "🔤", 1,
    "ba be bi bo bu. pa pe pi po pu. ma me mi mo mu. chat pain beau rue nuit maison poisson soleil travail famille.",
    "ba / be / bi / bo / bu. pa / pe / pi / po / pu. ma / me / mi / mo / mu. chat / pain / beau / rue / nuit / mai-son / pois-son / so-leil / tra-vail / fa-mille.",
    "Quel mot a le son [wa] ?", ["chat", "poisson", "pain", "rue"], "poisson",
    loc("Poisson fih oi = [wa].", "Poisson has oi = [wa].", "Poisson a oi = [wa].")),
  passage("presentation", "Je me présente", loc("Kan9addem rassi", "Introducing myself", "Je me présente"), "🙋", 1,
    "Bonjour, je m'appelle Amine. J'habite à Paris. Je cherche un travail. Je parle un peu français. Je lis tous les jours.",
    "Bonjour / je m'appelle Amine. J'habite / à Paris. Je cherche / un travail. Je parle / un peu français. Je lis / tous les jours.",
    "Où habite Amine ?", ["À Paris", "Au marché", "À la banque", "Dans le train"], "À Paris",
    loc("Ljomla katgol: J'habite à Paris.", "The sentence says: J'habite à Paris.", "La phrase dit : J'habite à Paris.")),
  passage("marche", "Au marché", loc("F sou9", "At the market", "Au marché"), "🧺", 1,
    "Le matin, je vais au marché. Je veux du pain, des fruits et du fromage. Le vendeur est gentil. Je paie avec ma carte.",
    "Le matin / je vais‿au marché. Je veux / du pain / des fruits / et du fromage. Le vendeur / est gentil. Je paie / avec ma carte.",
    "Qu'est-ce qu'Amine veut ?", ["Du pain, des fruits et du fromage", "Un billet de train", "Un appartement", "Un téléphone"], "Du pain, des fruits et du fromage",
    loc("Pain, fruits, fromage huma li bgha.", "Bread, fruit and cheese are what he wants.", "Il veut du pain, des fruits et du fromage.")),
  passage("rer", "Dans le RER", loc("F RER", "In the RER train", "Dans le RER"), "🚆", 1,
    "Je prends le RER à huit heures. Le train est plein. Je regarde les stations. Je descends à la gare. Je marche vite parce que je suis en retard.",
    "Je prends / le RER / à huit‿heures. Le train / est plein. Je regarde / les stations. Je descends / à la gare. Je marche vite / parce que je suis‿en retard.",
    "Pourquoi marche-t-il vite ?", ["Parce qu'il est en retard", "Parce qu'il a faim", "Parce qu'il pleut", "Parce qu'il cherche Khaoula"], "Parce qu'il est en retard",
    loc("Parce que je suis en retard.", "Because he is late.", "Parce qu'il est en retard.")),
  passage("cv", "Mon CV", loc("CV dyali", "My CV", "Mon CV"), "📄", 2,
    "Hier, j'ai envoyé mon CV à une agence. Aujourd'hui, je lis mes messages. Demain, je vais téléphoner au recruteur. Je veux un travail dans un restaurant ou un hôtel.",
    "Hier / j'ai envoyé / mon CV / à une‿agence. Aujourd'hui / je lis / mes messages. Demain / je vais téléphoner / au recruteur. Je veux un travail / dans un restaurant / ou un‿hôtel.",
    "À qui a-t-il envoyé son CV ?", ["À une agence", "À la banque", "À Khaoula", "Au vendeur"], "À une agence",
    loc("Envoyé mon CV à une agence.", "Sent his CV to an agency.", "Il a envoyé son CV à une agence.")),
  passage("travail-restaurant", "Au travail", loc("F lkhedma", "At work", "Au travail"), "🍽️", 2,
    "Je travaille dans un restaurant. Je nettoie les tables, je porte les assiettes et j'aide le chef. Le soir, je suis fatigué mais content. Mes collègues sont gentils.",
    "Je travaille / dans un restaurant. Je nettoie / les tables / je porte / les‿assiettes / et j'aide le chef. Le soir / je suis fatigué / mais content. Mes collègues / sont gentils.",
    "Comment est-il le soir ?", ["Fatigué mais content", "En retard", "Malade", "En colère"], "Fatigué mais content",
    loc("Fatigué mais content.", "Tired but happy.", "Fatigué mais content.")),
  passage("banque", "À la banque", loc("F lbanka", "At the bank", "À la banque"), "🏦", 2,
    "Bonjour, j'ai un problème avec mon compte. Le virement est bloqué. Je ne comprends pas. Pouvez-vous m'aider, s'il vous plaît ? Voici ma carte et mon passeport.",
    "Bonjour / j'ai un problème / avec mon compte. Le virement / est bloqué. Je ne comprends pas. Pouvez-vous m'aider / s'il vous plaît ? Voici ma carte / et mon passeport.",
    "Quel est le problème ?", ["Le virement est bloqué", "Le train est plein", "Le loyer est cher", "Le pain est froid"], "Le virement est bloqué",
    loc("Le virement est bloqué.", "The transfer is blocked.", "Le virement est bloqué.")),
  passage("logement", "Mon logement", loc("Sakan dyali", "My housing", "Mon logement"), "🏠", 2,
    "Mon appartement est petit mais propre. La cuisine est claire. Le loyer est cher. Hier, il y avait une fuite d'eau. J'ai appelé le propriétaire. Il va venir demain matin.",
    "Mon‿appartement / est petit / mais propre. La cuisine / est claire. Le loyer / est cher. Hier / il y avait / une fuite d'eau. J'ai appelé / le propriétaire. Il va venir / demain matin.",
    "Pourquoi a-t-il appelé le propriétaire ?", ["Il y avait une fuite d'eau", "Il veut un café", "Il cherche un travail", "Il a perdu son ticket"], "Il y avait une fuite d'eau",
    loc("Fuite d'eau f dar.", "A water leak at home.", "Il y avait une fuite d'eau.")),
  passage("association", "À l'association", loc("F l'association", "At the food-aid association", "À l'association"), "🤝", 2,
    "Bonjour, je viens pour l'aide alimentaire. C'est ma première fois chez Linkee. Je ne sais pas comment ça marche. La bénévole sourit et m'explique doucement. Je reçois du pain, des légumes et du lait.",
    "Bonjour / je viens / pour l'aide‿alimentaire. C'est ma première fois / chez Linkee. Je ne sais pas / comment ça marche. La bénévole sourit / et m'explique doucement. Je reçois / du pain / des légumes / et du lait.",
    "Qu'est-ce qu'il reçoit ?", ["Du pain, des légumes et du lait", "Un contrat", "Une carte de transport", "Un nouveau téléphone"], "Du pain, des légumes et du lait",
    loc("Pain, légumes, lait.", "Bread, vegetables and milk.", "Du pain, des légumes et du lait.")),
  passage("amis-paris", "Les amis à Paris", loc("Shab f Paris", "Friends in Paris", "Les amis à Paris"), "🌆", 2,
    "Samedi soir, je sors avec Khaoula et deux amis. On marche près de la Seine. On rit beaucoup. Khaoula raconte une histoire drôle. On boit un thé et on rentre tard, mais on est heureux.",
    "Samedi soir / je sors / avec Khaoula / et deux‿amis. On marche / près de la Seine. On rit beaucoup. Khaoula raconte / une histoire drôle. On boit un thé / et on rentre tard / mais on est‿heureux.",
    "Avec qui sort-il ?", ["Khaoula et deux amis", "Le recruteur", "Le propriétaire", "Le médecin"], "Khaoula et deux amis",
    loc("Khaoula w jouj shab.", "Khaoula and two friends.", "Khaoula et deux amis.")),
  passage("entretien", "L'entretien", loc("Entretien dyal lkhedma", "The job interview", "L'entretien"), "💼", 3,
    "Le recruteur me demande mon expérience. Je réponds lentement mais clairement. J'ai travaillé dans un hôtel et dans un restaurant. Je suis sérieux, ponctuel et je veux apprendre. À la fin, il sourit et me dit : on vous rappelle demain.",
    "Le recruteur / me demande / mon‿expérience. Je réponds lentement / mais clairement. J'ai travaillé / dans un‿hôtel / et dans un restaurant. Je suis sérieux / ponctuel / et je veux apprendre. À la fin / il sourit / et me dit : on vous rappelle demain.",
    "Quelles qualités donne-t-il ?", ["Sérieux et ponctuel", "Fatigué et en retard", "Timide et malade", "Riche et célèbre"], "Sérieux et ponctuel",
    loc("Sérieux, ponctuel, bgha yt3allem.", "Serious, punctual, wants to learn.", "Sérieux, ponctuel, il veut apprendre.")),
  passage("khaoula", "L'aventure avec Khaoula", loc("Moghamara m3a Khaoula", "The adventure with Khaoula", "L'aventure avec Khaoula"), "🍿", 3,
    "Un dimanche, Khaoula m'appelle : Amine, viens vite, j'ai une surprise ! Je cours à la station, mais je prends le mauvais train. Je descends loin de chez elle. Elle rit au téléphone et vient me chercher. Finalement, on mange des crêpes près d'un beau château. Quelle journée !",
    "Un dimanche / Khaoula m'appelle : Amine / viens vite / j'ai une surprise ! Je cours / à la station / mais je prends / le mauvais train. Je descends / loin de chez elle. Elle rit / au téléphone / et vient me chercher. Finalement / on mange / des crêpes / près d'un beau château. Quelle journée !",
    "Quel problème a Amine ?", ["Il prend le mauvais train", "Il perd son passeport", "Il oublie son CV", "Il ne trouve pas la banque"], "Il prend le mauvais train",
    loc("Khad train ghalat.", "He takes the wrong train.", "Il prend le mauvais train.")),
];

/** Fallback grapheme splitter for words outside the curated decode list. */
export function graphemeChunks(word: string): string[] {
  const lower = word.toLowerCase();
  const multi = [
    "eau", "aille", "eille", "ouille", "ain", "ein", "oin", "ien", "ion", "ill", "ail", "eil",
    "an", "en", "am", "em", "on", "om", "in", "im", "un", "um", "oi", "ui", "ou", "eu", "au",
    "ai", "ei", "ch", "gn", "ph", "qu", "gu", "ss", "er", "ez", "ent",
  ];
  const chunks: string[] = [];
  let i = 0;
  while (i < lower.length) {
    const found = multi.find((m) => lower.startsWith(m, i));
    if (found) {
      chunks.push(word.slice(i, i + found.length));
      i += found.length;
    } else {
      chunks.push(word[i]);
      i += 1;
    }
  }
  return chunks;
}

export function fallbackDecode(word: string): DecodedWord {
  const clean = word.replace(/^[«"'(]+|[»"'),.!?;:]+$/g, "");
  const known = decodedByWord[clean.toLowerCase()];
  if (known) return known;
  const tricky = trickyWords.find((t) => t.word.toLowerCase() === clean.toLowerCase());
  if (tricky) {
    return {
      id: tricky.id,
      word: tricky.word,
      chunks: tricky.chunks,
      syllables: tricky.syllables,
      silentChunks: tricky.silentChunks,
      nasalChunks: tricky.chunks
        .map((c, idx) => (/^(an|en|am|em|on|om|in|ain|ein|im|un|um|oin)$/i.test(c) ? idx : -1))
        .filter((idx) => idx >= 0),
      level: 2,
      meaning: tricky.meaning,
    };
  }
  const chunks = graphemeChunks(clean);
  const silentChunks = chunks
    .map((c, idx) => (idx === chunks.length - 1 && /^(e|s|x|t|d|p)$/i.test(c) && clean.length > 2 ? idx : -1))
    .filter((idx) => idx >= 0);
  const nasalChunks = chunks
    .map((c, idx) => (/^(an|en|am|em|on|om|in|ain|ein|im|un|um|oin)$/i.test(c) ? idx : -1))
    .filter((idx) => idx >= 0);
  return {
    id: slug(clean),
    word: clean,
    chunks,
    syllables: chunks,
    silentChunks,
    nasalChunks,
    level: 2,
    meaning: loc("9iss lkalemat lmjawra bach tfhem ljomla.", "Use the sentence around it to guess.", "Utilise la phrase autour pour comprendre."),
  };
}

export const readingCounts = {
  sounds: readingSounds.length,
  spellings: readingSounds.reduce((n, s) => n + s.spellings.length, 0),
  spellingExamples: readingSounds.reduce((n, s) => n + s.spellings.reduce((m, x) => m + x.examples.length, 0), 0),
  homophones: homophoneGroups.length,
  tricky: trickyWords.length,
  decoded: decodedWords.length,
  units: readingUnits.length,
  exercises: readingUnits.reduce((n, u) => n + u.exercises.length, 0),
  passages: readingPassages.length,
  minimalPairs: minimalPairs.length,
};
