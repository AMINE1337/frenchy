import type { GrammarQuestion } from "../lib/types";

/**
 * Pronunciation guides — written only, no audio.
 * Mouth/tongue tips written for a Moroccan (Darija) speaker.
 * Read-aloud sentences are split into rhythm groups for chunked practice:
 * read one chunk, pause, then link chunks together. ‿ marks a liaison.
 */
export interface PronunciationExample {
  fr: string;
  noteDarija: string;
  noteEn: string;
}

export interface PronunciationPair {
  a: string;
  b: string;
  darija: string;
  english: string;
}

export interface PronunciationLesson {
  id: string;
  titleFr: string;
  titleDarija: string;
  titleEn: string;
  emoji: string;
  introDarija: string;
  introEn: string;
  tipsDarija: string[];
  tipsEn: string[];
  examples: PronunciationExample[];
  pairs?: PronunciationPair[];
  questions: GrammarQuestion[];
}

export interface ReadAloudSentence {
  id: string;
  chunks: string[];
  liaisonMarks: string;
  silentNoteDarija: string;
  silentNoteEn: string;
  darija: string;
  english: string;
}

export const pronunciationLessons: PronunciationLesson[] = [
  {
    id: "nasales-an-on",
    titleFr: "Les voyelles nasales : an/en & on",
    titleDarija: "Voyelles nasales an/en w on: ssout kaykhrj mn nifek",
    titleEn: "Nasal vowels: an/en & on",
    emoji: "👃",
    introDarija:
      "F lfrancais, an/en w on huma voyelles nasales: lhawa kaykhrj mn lfom w mn nif f nafs lwa9t, w l n ma kattsma3ch bhal consonante. F darija ma 3ndnach had ssout, donc khassek ttderreb 3lih.",
    introEn:
      "In French, an/en and on are nasal vowels: air comes out of the mouth and nose at the same time, and the n is not heard as a consonant. Darija has no such sound, so it needs practice.",
    tipsDarija: [
      "an/en: hel fomek mzyan bhal ila ghadi tgol «a», w khalli chouia d lhawa ykhrj mn nifek. Ma tssedch lsanek 3la s9af lfom bhal n dyal darija.",
      "on: dewwer chfayfek bhal ila ghadi tgol «o», w zid nafs lnasalisation. On a9rab l «o» mn an.",
      "Test: sed nifek b sba3ek w gol «bon». Ila tbdel ssout bzaf, rak ghadi f tri9 sahha (nasal).",
      "⚠️ Ila ja ba3d n voyelle f nafs lkelma, ssout kaywelli 3adi: bon (nasal) walakin bonne (n kattsma3).",
    ],
    tipsEn: [
      "an/en: open your mouth as if to say “a”, and let some air escape through your nose. Don't press your tongue to the roof of your mouth like a Darija n.",
      "on: round your lips as if to say “o”, with the same nasal airflow. On is closer to “o” than an.",
      "Test: pinch your nose and say “bon”. If the sound changes a lot, you are on the right (nasal) track.",
      "⚠️ If a vowel follows the n inside the word, the sound becomes oral: bon (nasal) but bonne (the n is heard).",
    ],
    examples: [
      { fr: "enfant, manger, dimanche", noteDarija: "en/an nasal: ma tgolch «en-fant» b n wadhha.", noteEn: "Nasal en/an: don't say “en-fant” with a clear n." },
      { fr: "bon, bonjour, maison", noteDarija: "on b chfayf mdewwrin.", noteEn: "On with rounded lips." },
      { fr: "Je mange du pain le dimanche.", noteDarija: "mange, pain, dimanche: tlatat nasales f jomla wa7da.", noteEn: "Mange, pain, dimanche: three nasals in one sentence." },
      { fr: "Mon nom est Amine.", noteDarija: "mon w nom b on nasal.", noteEn: "Mon and nom with nasal on." },
    ],
    pairs: [
      { a: "bon", b: "bonne", darija: "bon nasal bla n, bonne b n kattsma3.", english: "Bon is nasal with no n sound, bonne has an audible n." },
      { a: "vent (rrih)", b: "vont (ghadi ymchiw)", darija: "vent b an, vont b on: chfayf mdewwrin kter f vont.", english: "Vent has an, vont has on: rounder lips for vont." },
    ],
    questions: [
      {
        q: "F «bonjour», kifach katnta9 «on» ? / How is “on” pronounced in “bonjour”?",
        options: ["bhal o + n wadhha / like o + a clear n", "voyelle nasale, bla n kattsma3 / a nasal vowel, no audible n", "bhal ou / like ou"],
        answer: 1,
        whyDarija: "On voyelle nasale: lhawa mn nif, w n ma kattsma3ch.",
        whyEn: "On is a nasal vowel: air through the nose, no audible n.",
      },
      {
        q: "Anahi kelma fiha ssout an/en nasal ? / Which word has the nasal an/en sound?",
        options: ["enfant", "bonne", "ami"],
        answer: 0,
        whyDarija: "Enfant fiha en nasal. Bonne n dyalha kattsma3, ami ma fiha nasal.",
        whyEn: "Enfant has nasal en. In bonne the n is heard, ami has no nasal.",
      },
      {
        q: "«Bonne» vs «bon»: chnou lfar9 ? / What is the difference?",
        options: ["Ma kayn far9 / no difference", "Bonne fiha n kattsma3, bon nasal / bonne has an audible n, bon is nasal", "Bon atwal / bon is longer"],
        answer: 1,
        whyDarija: "Melli katji voyelle ba3d n (bonne), n kattsma3 w ssout kaywelli 3adi.",
        whyEn: "When a vowel follows the n (bonne), the n is heard and the vowel is oral.",
      },
      {
        q: "Bach tnta9 «on» mzyan, chnou tdir b chfayfek ? / For a good “on”, what do your lips do?",
        options: ["Kaytdewwrou bhal o / they round like o", "Kaythellou bhal a / they open like a", "Kaytbessmou bhal i / they smile like i"],
        answer: 0,
        whyDarija: "On b chfayf mdewwrin bhal o, zid 3liha nasalisation.",
        whyEn: "On uses rounded lips like o, plus nasalisation.",
      },
    ],
  },
  {
    id: "nasales-in-un",
    titleFr: "Les voyelles nasales : in/ain & un",
    titleDarija: "In/ain w un: nasales dyal pain, vin, lundi",
    titleEn: "Nasal vowels: in/ain & un",
    emoji: "🍞",
    introDarija:
      "In, ain, ein w ym kaynta9ou b nafs ssout nasal: pain, vin, main, lundi. Un 3ndo ssout nasal akhor (lundi, un), walakin f Paris bzaf dyal nnas kaynta9ouh bhal in — ma tkhafch ila khlatihom.",
    introEn:
      "In, ain, ein and ym are pronounced with the same nasal sound: pain, vin, main, lundi. Un has a different nasal sound, but in Paris many people pronounce it like in — don't worry if you merge them.",
    tipsDarija: [
      "In/ain: bda b ssout «è» (bhal f très), w zid lhawa mn nif. Chfayfek ma mdewwrinch, bhal ila katbessem chouia.",
      "Un: bda b ssout «eu» (deux), w zid nasalisation. Ila s3ib, golha bhal in — lfransawiyin ghadi yfahmouk.",
      "⚠️ Pain machi «pan» w machi «pine»: ssout wahed nasal, bla n kattsma3.",
      "Melli katji voyelle ba3d n, n kattsma3: pain (nasal) walakin pleine (n wadhha)... w hta: un ami, n kattsma3 f liaison.",
    ],
    tipsEn: [
      "In/ain: start from the “è” sound (as in très) and add air through the nose. Lips unrounded, almost smiling.",
      "Un: start from the “eu” sound (deux) and add nasalisation. If it's hard, say it like in — French speakers will understand you.",
      "⚠️ Pain is neither “pan” nor “pine”: one nasal sound, no audible n.",
      "When a vowel follows the n, the n is heard: pain (nasal) but pleine (clear n)… and in liaison: un ami.",
    ],
    examples: [
      { fr: "pain, main, demain, magasin", noteDarija: "ain/in nasal f lakher dyal lkelma.", noteEn: "Nasal ain/in at the end of the word." },
      { fr: "vin, matin, cousin, jardin", noteDarija: "in nasal: vin machi «vine».", noteEn: "Nasal in: vin is not “vine”." },
      { fr: "un, lundi, chacun", noteDarija: "un nasal, 9rib l in f Paris.", noteEn: "Nasal un, close to in in Paris." },
      { fr: "Demain matin, je vais au magasin.", noteDarija: "demain, matin, magasin: in kayt3awed.", noteEn: "Demain, matin, magasin: the in sound repeats." },
    ],
    pairs: [
      { a: "pain (khoubz)", b: "pan (??)", darija: "Pain nasal bla n; «pan» b n wadhha ghalta.", english: "Pain is nasal with no n; “pan” with a clear n is wrong." },
      { a: "vin (vin)", b: "vent (rrih)", darija: "Vin b in (chfayf ma mdewwrinch), vent b an (fom maftouh kter).", english: "Vin has in (unrounded lips), vent has an (more open mouth)." },
    ],
    questions: [
      {
        q: "«Pain», «main», «demain»: chnou 3ndhom mchtarak ? / What do they share?",
        options: ["Ssout in/ain nasal / the nasal in/ain sound", "N kattsma3 f lakher / an audible final n", "Ssout oi / the oi sound"],
        answer: 0,
        whyDarija: "Pain, main, demain kollhom b ssout ain/in nasal.",
        whyEn: "Pain, main, demain all have the nasal ain/in sound.",
      },
      {
        q: "Kifach katnta9 «un» f «un café» ? / How is “un” pronounced in “un café”?",
        options: ["bhal «oun» / like “oon”", "voyelle nasale, 9riba l in / a nasal vowel, close to in", "bhal «ane» / like “ane”"],
        answer: 1,
        whyDarija: "Un voyelle nasale; f Paris kat9reb bzaf l in.",
        whyEn: "Un is a nasal vowel; in Paris it is very close to in.",
      },
      {
        q: "Anahi kelma fiha in nasal ? / Which word has nasal in?",
        options: ["cousine", "cousin", "cuisine"],
        answer: 1,
        whyDarija: "Cousin kaytsala b in nasal. Cousine w cuisine n dyalhom kattsma3.",
        whyEn: "Cousin ends in nasal in. In cousine and cuisine the n is heard.",
      },
      {
        q: "Bach tnta9 in, chfayfek... / To pronounce in, your lips are…",
        options: ["mdewwrin bhal ou / rounded like ou", "ma mdewwrinch, 9rab l i/è / unrounded, close to i/è", "msdoudin / closed"],
        answer: 1,
        whyDarija: "In b chfayf ma mdewwrinch, bhal è + nasalisation.",
        whyEn: "In has unrounded lips, like è plus nasalisation.",
      },
    ],
  },
  {
    id: "lettres-muettes",
    titleFr: "Les lettres muettes",
    titleDarija: "Lettres muettes: horof maktoubin walakin ma kaytnta9ouch",
    titleEn: "Silent letters",
    emoji: "🤫",
    introDarija:
      "F lfrancais, bzaf dyal lhorof f lakher dyal lkelma ma kaytnta9ouch: e, s, x, t, d, p... «Vous parlez» kaytsma3 ghir «parlé». Ila 3refti had l9a3ida, l9raya ghadi twelli sahla bzaf.",
    introEn:
      "In French, many final letters are not pronounced: e, s, x, t, d, p… “Vous parlez” sounds like “parlé”. Knowing this rule makes reading much easier.",
    tipsDarija: [
      "E f lakher: presque dima skata: table, porte, je parle — ma tgolch «parleu».",
      "S/X f lakher: skatine: les amis, deux, vous — illa f liaison (les‿amis, s katwelli z).",
      "T/D/P f lakher: skatine bzaf dyal lmerat: petit, grand, trop, beaucoup.",
      "⚠️ Walakin C, R, F, L f lakher kaytnta9ou bzaf dyal lmerat (9a3idat CaReFuL): sac, avec, chef, hôtel, merci (r f lwast).",
      "Exceptions mohimma: bus, fils (kaytnta9 «fiss»), plus (f «plus de» kaytnta9 «pluss» bzaf dyal lmerat).",
    ],
    tipsEn: [
      "Final e: almost always silent: table, porte, je parle — don't say “parleu”.",
      "Final s/x: silent: les amis, deux, vous — except in liaison (les‿amis, the s becomes z).",
      "Final t/d/p: usually silent: petit, grand, trop, beaucoup.",
      "⚠️ But final C, R, F, L are often pronounced (the CaReFuL rule): sac, avec, chef, hôtel.",
      "Important exceptions: bus, fils (pronounced “fiss”), plus (often “pluss” in “plus de”).",
    ],
    examples: [
      { fr: "petit, grand, chaud, froid", noteDarija: "t w d f lakher skatine.", noteEn: "Final t and d are silent." },
      { fr: "vous, nous, les, des, deux, prix", noteDarija: "s w x f lakher skatine (bla liaison).", noteEn: "Final s and x are silent (without liaison)." },
      { fr: "table, porte, rouge, je mange", noteDarija: "e f lakher skata.", noteEn: "Final e is silent." },
      { fr: "sac, chef, hôtel, avec", noteDarija: "c, f, l kaytnta9ou: CaReFuL.", noteEn: "C, f, l are pronounced: CaReFuL." },
    ],
    pairs: [
      { a: "petit (sghir, m)", b: "petite (sghira, f)", darija: "Petit t skata, petite t kattsma3 hit ba3dha e.", english: "In petit the t is silent, in petite it is heard because of the e." },
      { a: "grand (kbir, m)", b: "grande (kbira, f)", darija: "Grand d skata, grande d kattsma3.", english: "In grand the d is silent, in grande it is heard." },
    ],
    questions: [
      {
        q: "F «petit», chnou kaytnta9 f lakher ? / In “petit”, what is heard at the end?",
        options: ["t wadhha / a clear t", "ghir «ti», t skata / just “ti”, the t is silent", "«tite» / “tite”"],
        answer: 1,
        whyDarija: "T f lakher dyal petit skata: kaytsma3 «peti».",
        whyEn: "The final t of petit is silent: it sounds like “peti”.",
      },
      {
        q: "Anahi kelma lharf lakher dyalha kaytnta9 ? / In which word is the final letter pronounced?",
        options: ["vous", "sac", "trop"],
        answer: 1,
        whyDarija: "Sac b c kaytnta9 (CaReFuL). Vous w trop s/p skatine.",
        whyEn: "Sac pronounces its c (CaReFuL). In vous and trop, s/p are silent.",
      },
      {
        q: "«Les amis» bla liaison, s dyal les... / Without liaison, the s of les is…",
        options: ["kattsma3 bhal s / heard as s", "skata, w f liaison katwelli z / silent, and becomes z in liaison", "katwelli t / becomes t"],
        answer: 1,
        whyDarija: "S f lakher skata, walakin f liaison les‿amis katwelli z.",
        whyEn: "Final s is silent, but in liaison les‿amis it becomes z.",
      },
      {
        q: "«Grande» vs «grand»: chnou lfar9 f nno9t ? / What is the pronunciation difference?",
        options: ["Grande d kattsma3 / in grande the d is heard", "Ma kayn far9 / no difference", "Grand atwal / grand is longer"],
        answer: 0,
        whyDarija: "E f lakher dyal grande katkhalli d ttsma3.",
        whyEn: "The final e in grande makes the d audible.",
      },
    ],
  },
  {
    id: "liaisons",
    titleFr: "Les liaisons",
    titleDarija: "Liaisons: melli lharf skat kaywelli kaytsma3",
    titleEn: "Liaisons (linking sounds)",
    emoji: "🔗",
    introDarija:
      "Liaison hiya melli kelma kattsala b harf skat (s, x, n, t) w lkelma li ba3dha katbda b voyelle: lharf kaywelli kaytsma3 w kayrbet joj kelmat: les‿amis (s → z). Bzaf dyal liaisons darouriya, w bzaf okhra mamnou3a.",
    introEn:
      "A liaison is when a word ending in a silent letter (s, x, n, t) meets a word starting with a vowel: the letter becomes audible and links the two words: les‿amis (s → z). Some liaisons are obligatory, others are forbidden.",
    tipsDarija: [
      "Darouriya: article + nom (les‿amis, un‿ami, des‿enfants), pronom + verbe (nous‿avons, vous‿êtes, ils‿ont), adjectif + nom (petit‿enfant, deux‿enfants, très‿important).",
      "S/X kaywelliw z: les‿amis, deux‿enfants. N katba9a n: un‿ami. T katwelli t: petit‿enfant.",
      "⚠️ Mamnou3a: ba3d et (et‿elle ❌ → et elle), qbel h aspiré (les héros, bla liaison), ba3d nom singulier (un enfant‿intelligent ❌).",
      "Ma tkhafch: ila nsiti liaison darouriya, ghadi yfahmouk; walakin ila derti liaison mamnou3a, katban ghariba kter.",
    ],
    tipsEn: [
      "Obligatory: article + noun (les‿amis, un‿ami, des‿enfants), pronoun + verb (nous‿avons, vous‿êtes, ils‿ont), adjective + noun (petit‿enfant, deux‿enfants, très‿important).",
      "S/X become z: les‿amis, deux‿enfants. N stays n: un‿ami. T stays t: petit‿enfant.",
      "⚠️ Forbidden: after et (et‿elle ❌ → et elle), before aspirate h (les héros, no liaison), after a singular noun (un enfant‿intelligent ❌).",
      "Don't worry: forgetting an obligatory liaison is fine; making a forbidden one sounds stranger.",
    ],
    examples: [
      { fr: "les‿amis, des‿enfants, un‿ami", noteDarija: "article + nom: liaison darouriya.", noteEn: "Article + noun: obligatory liaison." },
      { fr: "nous‿avons, vous‿êtes, ils‿ont", noteDarija: "pronom + verbe: liaison darouriya.", noteEn: "Pronoun + verb: obligatory liaison." },
      { fr: "très‿important, deux‿enfants, petit‿enfant", noteDarija: "adjectif/nombre + nom.", noteEn: "Adjective/number + noun." },
      { fr: "et elle, les héros, un enfant intelligent", noteDarija: "bla liaison: mamnou3a hna.", noteEn: "No liaison: forbidden here." },
    ],
    pairs: [
      { a: "les‿amis", b: "les héros", darija: "Amis b voyelle: liaison. Héros b h aspiré: bla liaison.", english: "Amis starts with a vowel: liaison. Héros has aspirate h: no liaison." },
      { a: "nous‿avons", b: "nous parlons", darija: "Avons b voyelle: liaison. Parlons b consonante: ma kayn liaison.", english: "Avons starts with a vowel: liaison. Parlons with a consonant: no liaison." },
    ],
    questions: [
      {
        q: "Kifach katnta9 «les amis» ? / How do you pronounce “les amis”?",
        options: ["les amis bla liaison / no liaison", "les‿amis, s katwelli z / les‿amis, s becomes z", "les tamis / les tamis"],
        answer: 1,
        whyDarija: "Article + nom b voyelle: liaison darouriya, s → z.",
        whyEn: "Article + noun starting with a vowel: obligatory liaison, s → z.",
      },
      {
        q: "Anahi liaison mamnou3a ? / Which liaison is forbidden?",
        options: ["nous‿avons", "un‿ami", "et‿elle"],
        answer: 2,
        whyDarija: "Ba3d et, liaison mamnou3a dima: et elle.",
        whyEn: "After et, liaison is always forbidden: et elle.",
      },
      {
        q: "«Deux enfants»: x katwelli... / In “deux enfants”, the x becomes…",
        options: ["z", "ks", "skata / silent"],
        answer: 0,
        whyDarija: "X f liaison katwelli z: deux‿enfants.",
        whyEn: "X in liaison becomes z: deux‿enfants.",
      },
      {
        q: "«Les héros»: liaison wla la ? / Liaison or not?",
        options: ["Ah, darouriya / yes, obligatory", "La, h aspiré kaymna3ha / no, aspirate h blocks it", "Ghir f lktaba / only in writing"],
        answer: 1,
        whyDarija: "Héros b h aspiré: les héros bla liaison.",
        whyEn: "Héros has aspirate h: les héros with no liaison.",
      },
    ],
  },
  {
    id: "ou-vs-u",
    titleFr: "Ou vs u",
    titleDarija: "Ou vs u: tout machi bhal tu!",
    titleEn: "Ou vs u",
    emoji: "👄",
    introDarija:
      "Ou howa ssout dyal darija f «souk, koul»: chfayf mdewwrin w lsan l lor. U ssout jdid 3lik: lsanek bhal ila katgol «i», walakin chfayfek mdewwrin bhal ou. Tu w tout, rue w roue: lfar9 kaybadlel lma3na.",
    introEn:
      "Ou is the Darija sound in “souk, koul”: rounded lips, tongue back. U is new for you: your tongue says “i” while your lips round like ou. Tu vs tout, rue vs roue: the difference changes the meaning.",
    tipsDarija: [
      "Ou: dewwer chfayfek w khalli lsanek l lor, bhal «ou» dyal darija: tout, nous, rouge.",
      "U: gol «i» b lsanek (lsan l qoddam), w b nafs lwa9t dewwer chfayfek bhal ou, bla ma tbdel lsanek: tu, rue, salut.",
      "Tderreb b miroir: chfayfek kaytdewwrou, walakin ssout kayba9a 9rib l i.",
      "⚠️ Dessus (fo9) vs dessous (teht): u vs ou kaybadlel lma3na kamel!",
    ],
    tipsEn: [
      "Ou: round your lips and keep your tongue back, like Darija “ou”: tout, nous, rouge.",
      "U: say “i” with your tongue (tongue forward) while rounding your lips like ou, without moving the tongue: tu, rue, salut.",
      "Practise with a mirror: lips round, but the sound stays close to i.",
      "⚠️ Dessus (on top) vs dessous (underneath): u vs ou changes the whole meaning!",
    ],
    examples: [
      { fr: "tout, nous, vous, rouge, jour", noteDarija: "ou bhal darija: sahla 3lik.", noteEn: "Ou like in Darija: easy for you." },
      { fr: "tu, rue, salut, musique, bureau", noteDarija: "u: lsan dyal i + chfayf dyal ou.", noteEn: "U: tongue of i + lips of ou." },
      { fr: "Tu vas où ? — Je vais dans la rue.", noteDarija: "tu (u) w où/rue: tderreb 3la lfar9.", noteEn: "Tu (u) and où/rue: practise the contrast." },
    ],
    pairs: [
      { a: "tu (nta)", b: "tout (kolchi)", darija: "Tu b u, tout b ou.", english: "Tu has u, tout has ou." },
      { a: "rue (zan9a)", b: "roue (roda)", darija: "Rue b u, roue b ou.", english: "Rue has u, roue has ou." },
      { a: "dessus (fo9)", b: "dessous (teht)", darija: "Dessus b u = fo9, dessous b ou = teht. Hadar!", english: "Dessus with u = on top, dessous with ou = underneath. Careful!" },
    ],
    questions: [
      {
        q: "Bach tnta9 «u» dyal tu, lsanek kaykoun... / For the u in tu, your tongue is…",
        options: ["l lor bhal ou / back like ou", "l qoddam bhal i, w chfayf mdewwrin / forward like i, lips rounded", "3la snanek / on your teeth"],
        answer: 1,
        whyDarija: "U = lsan dyal i + chfayf dyal ou.",
        whyEn: "U = tongue of i + lips of ou.",
      },
      {
        q: "Anahi kelma fiha ou ? / Which word has ou?",
        options: ["rue", "rouge", "tu"],
        answer: 1,
        whyDarija: "Rouge b ou. Rue w tu b u.",
        whyEn: "Rouge has ou. Rue and tu have u.",
      },
      {
        q: "«Dessus» kay3ni... / “Dessus” means…",
        options: ["teht / underneath", "fo9 / on top", "jnb / beside"],
        answer: 1,
        whyDarija: "Dessus (u) = fo9, dessous (ou) = teht.",
        whyEn: "Dessus (u) = on top, dessous (ou) = underneath.",
      },
      {
        q: "Ssout ou kaychbeh l darija f... / The ou sound resembles Darija in…",
        options: ["«souk» w «koul»", "«bab»", "«dar»"],
        answer: 0,
        whyDarija: "Ou howa nafs ssout dyal souk/koul f darija.",
        whyEn: "Ou is the same sound as in Darija souk/koul.",
      },
    ],
  },
  {
    id: "eu-e-accents",
    titleFr: "Eu, é & è",
    titleDarija: "Eu w é/è: deux, thé, très",
    titleEn: "Eu, é & è",
    emoji: "☕",
    introDarija:
      "Eu 3ndo joj aswat: deux, bleu (fom msdoud chouia) w neuf, sœur (fom maftouh kter). É howa ssout msdoud w 9sir (thé, café), w è maftouh kter (très, père). Lfar9 sghir walakin kaytsma3.",
    introEn:
      "Eu has two sounds: deux, bleu (mouth fairly closed) and neuf, sœur (mouth more open). É is a closed, short sound (thé, café), è is more open (très, père). The difference is small but audible.",
    tipsDarija: [
      "Eu msdoud (deux, bleu, peu): gol «é» b lsanek, w dewwer chfayfek. Bhal u walakin lsan a9al l qoddam.",
      "Eu maftouh (neuf, sœur, jeune): gol «è» w dewwer chfayfek, fom maftouh kter.",
      "É (thé, café, été): fom maftouh ghir chouia, ssout 9sir w wadeh, bhal «é» bla ma ttawwel.",
      "È (très, père, mère, français): hel fomek kter mn é, bhal «è» maftouha.",
      "⚠️ É f lakher dyal participe (mangé, allé) kaytnta9 é msdoud, machi è.",
    ],
    tipsEn: [
      "Closed eu (deux, bleu, peu): say “é” with your tongue and round your lips. Like u but with the tongue less forward.",
      "Open eu (neuf, sœur, jeune): say “è” and round your lips, mouth more open.",
      "É (thé, café, été): mouth only slightly open, short clear sound, like a clipped “é”.",
      "È (très, père, mère, français): open your mouth more than for é, an open “è”.",
      "⚠️ Final é in participles (mangé, allé) is closed é, not è.",
    ],
    examples: [
      { fr: "deux, bleu, peu, jeudi", noteDarija: "eu msdoud: chfayf mdewwrin, fom msdoud chouia.", noteEn: "Closed eu: rounded lips, mouth fairly closed." },
      { fr: "neuf, sœur, jeune, heure", noteDarija: "eu maftouh: fom maftouh kter.", noteEn: "Open eu: mouth more open." },
      { fr: "thé, café, été, mangé", noteDarija: "é msdoud w 9sir.", noteEn: "Closed, short é." },
      { fr: "très, père, mère, français", noteDarija: "è maftouh kter mn é.", noteEn: "È more open than é." },
    ],
    pairs: [
      { a: "thé (atay)", b: "très (bzaf)", darija: "Thé b é msdoud, très b è maftouh.", english: "Thé has closed é, très has open è." },
      { a: "deux (joj)", b: "neuf (ts3oud)", darija: "Deux eu msdoud, neuf eu maftouh.", english: "Deux has closed eu, neuf has open eu." },
    ],
    questions: [
      {
        q: "«Thé» vs «très»: chnou lfar9 ? / What is the difference?",
        options: ["Thé é msdoud, très è maftouh / thé closed é, très open è", "Ma kayn far9 / no difference", "Très atwal / très is longer"],
        answer: 0,
        whyDarija: "É msdoud w 9sir, è maftouh kter.",
        whyEn: "É is closed and short, è is more open.",
      },
      {
        q: "Anahi kelma fiha eu maftouh ? / Which word has open eu?",
        options: ["deux", "bleu", "sœur"],
        answer: 2,
        whyDarija: "Sœur b eu maftouh. Deux w bleu b eu msdoud.",
        whyEn: "Sœur has open eu. Deux and bleu have closed eu.",
      },
      {
        q: "«Mangé» kaytsala b ssout... / “Mangé” ends with the sound…",
        options: ["è maftouh / open è", "é msdoud / closed é", "e skata / silent e"],
        answer: 1,
        whyDarija: "Participe b -é kaytnta9 é msdoud: mangé.",
        whyEn: "Participles in -é are pronounced with closed é: mangé.",
      },
      {
        q: "Bach tnta9 eu, chfayfek... / To pronounce eu, your lips are…",
        options: ["mdewwrin / rounded", "mbessmin bhal i / smiling like i", "msdoudin / closed"],
        answer: 0,
        whyDarija: "Eu dima b chfayf mdewwrin, bhal ou/u.",
        whyEn: "Eu always has rounded lips, like ou/u.",
      },
    ],
  },
  {
    id: "oi-ill",
    titleFr: "Oi & ill",
    titleDarija: "Oi (wa) w ill (y): moi, trois, fille, famille",
    titleEn: "Oi & ill",
    emoji: "👧",
    introDarija:
      "Oi kaytnta9 «wa» dima: moi, toi, trois, boire — bhal «wa» dyal darija f «wahad». Ill kaytnta9 bhal «y»: fille, famille, travail (ail tani). Joj 9awa3id sahlin w kayt3awdou bzaf.",
    introEn:
      "Oi is always pronounced “wa”: moi, toi, trois, boire — like the “wa” in Darija “wahad”. Ill sounds like “y”: fille, famille, travail (ail too). Two easy, very frequent rules.",
    tipsDarija: [
      "Oi = wa: bda b chfayf mdewwrin (w), w hel fomek l a: moi = «mwa», trois = «trwa».",
      "Ill ba3d voyelle = y: fille («fiy»), famille, bouteille. Lsanek kay9is s9af lfom b khiffa.",
      "Ail/eil/œil tani b y: travail, soleil, œil.",
      "⚠️ Exceptions: ville, mille, tranquille kaytnta9ou b «il» 3adi, machi y.",
    ],
    tipsEn: [
      "Oi = wa: start with rounded lips (w) and open to a: moi = “mwa”, trois = “trwa”.",
      "Ill after a vowel = y: fille (“fiy”), famille, bouteille. Your tongue touches the roof of the mouth lightly.",
      "Ail/eil/œil also give y: travail, soleil, œil.",
      "⚠️ Exceptions: ville, mille, tranquille are pronounced with a normal “il”, not y.",
    ],
    examples: [
      { fr: "moi, toi, trois, boire, soir", noteDarija: "oi = wa dima.", noteEn: "Oi = wa, always." },
      { fr: "fille, famille, bouteille, grenouille", noteDarija: "ill = y.", noteEn: "Ill = y." },
      { fr: "travail, soleil, œil", noteDarija: "ail/eil/œil = y tani.", noteEn: "Ail/eil/œil = y too." },
      { fr: "ville, mille, tranquille", noteDarija: "exceptions: il 3adi.", noteEn: "Exceptions: normal il." },
    ],
    pairs: [
      { a: "moi (ana)", b: "«moy» ❌", darija: "Moi katnta9 «mwa», machi «moy».", english: "Moi is pronounced “mwa”, not “moy”." },
      { a: "fille (bent)", b: "ville (mdina)", darija: "Fille b y, ville b il 3adi (exception).", english: "Fille has y, ville has normal il (exception)." },
    ],
    questions: [
      {
        q: "Kifach katnta9 «trois» ? / How is “trois” pronounced?",
        options: ["«tro-iss»", "«trwa»", "«troy»"],
        answer: 1,
        whyDarija: "Oi = wa: trois = «trwa», w s skata.",
        whyEn: "Oi = wa: trois = “trwa”, with silent s.",
      },
      {
        q: "«Famille» kaytsala b ssout... / “Famille” ends with the sound…",
        options: ["«ille» b l wadhha / clear l", "«iy» b y / y", "«é»"],
        answer: 1,
        whyDarija: "Ill ba3d voyelle = y: famille = «famiy».",
        whyEn: "Ill after a vowel = y: famille = “famiy”.",
      },
      {
        q: "Anahi kelma exception l ill = y ? / Which word is an exception to ill = y?",
        options: ["fille", "bouteille", "ville"],
        answer: 2,
        whyDarija: "Ville kaytnta9 b il 3adi, machi y.",
        whyEn: "Ville is pronounced with normal il, not y.",
      },
      {
        q: "«Boire» kaytnta9... / “Boire” is pronounced…",
        options: ["«bo-ir»", "«bwar»", "«boyre»"],
        answer: 1,
        whyDarija: "Oi = wa: boire = «bwar».",
        whyEn: "Oi = wa: boire = “bwar”.",
      },
    ],
  },
  {
    id: "gn-r",
    titleFr: "Gn & le r français",
    titleDarija: "Gn w r lfransawi: montagne, rouge, merci",
    titleEn: "Gn & the French r",
    emoji: "🏔️",
    introDarija:
      "Gn ssout wahed: n w y mkhalltin, lsanek msattah 3la s9af lfom: montagne, gagner. R lfransawi kaykhrj mn lhal9 l lor, machi bhal r dyal darija li kaytdreb b lsan. Ma tkhafch: ila golti r dyal darija, ghadi yfahmouk, walakin tderreb 3la r lfransawi kaykhalli nno9t dyalek a9rab.",
    introEn:
      "Gn is a single sound: n and y blended, tongue flat against the roof of the mouth: montagne, gagner. The French r comes from the back of the throat, unlike the Darija r tapped with the tongue. Don't worry: a Darija r will be understood, but practising the French r brings your pronunciation closer.",
    tipsDarija: [
      "Gn: hatt lsanek msattah 3la s9af lfom, w gol n w y f nafs lwa9t: montagne, ligne, gagner, campagne.",
      "R français: khalli lsanek l te7t w l qoddam, w kharrej ssout mn lhal9 l lor, bhal ila katghrgher b khiffa bla ma.",
      "Bda b kelmat b r f lakher wla lwast: merci, Paris, rouge, frère. R khfifa, ma tzidch 3liha.",
      "⚠️ Ma t9ellebch r l «gh» 9wiya: r lfransawi ar9a9 mn gh dyal darija.",
    ],
    tipsEn: [
      "Gn: press your tongue flat against the roof of your mouth and say n and y at the same time: montagne, ligne, gagner, campagne.",
      "French r: keep your tongue low and forward, and produce the sound at the back of the throat, like a gentle gargle without water.",
      "Start with words with r in the middle or end: merci, Paris, rouge, frère. Keep it light, don't force it.",
      "⚠️ Don't turn r into a strong “gh”: the French r is softer than Darija gh.",
    ],
    examples: [
      { fr: "montagne, campagne, ligne, gagner", noteDarija: "gn = n+y mkhalltin.", noteEn: "Gn = n+y blended." },
      { fr: "rouge, rue, frère, merci", noteDarija: "r mn lhal9, khfifa.", noteEn: "R from the throat, light." },
      { fr: "Paris, bonjour, au revoir", noteDarija: "r f lwast w lakher: tderreb bla ma tzid.", noteEn: "R in the middle and at the end: practise without forcing." },
    ],
    pairs: [
      { a: "ligne (khatt)", b: "«lig-ne» ❌", darija: "Ligne ssout wahed gn, machi g + n mfarr9in.", english: "Ligne has one gn sound, not separate g + n." },
      { a: "rouge (hmar)", b: "«rrouge» b r darija", darija: "R lfransawi mn lhal9 w khfif, machi mdroub b lsan.", english: "The French r is from the throat and light, not tapped with the tongue." },
    ],
    questions: [
      {
        q: "«Montagne»: gn kaytnta9... / In “montagne”, gn is pronounced…",
        options: ["g + n mfarr9in / separate g + n", "ssout wahed n+y mkhalltin / one blended n+y sound", "n ghir / just n"],
        answer: 1,
        whyDarija: "Gn ssout wahed: lsan msattah 3la s9af lfom.",
        whyEn: "Gn is one sound: tongue flat on the roof of the mouth.",
      },
      {
        q: "R lfransawi kaykhrj mn... / The French r comes from…",
        options: ["ras lsan / the tip of the tongue", "lhal9 l lor / the back of the throat", "chfayf / the lips"],
        answer: 1,
        whyDarija: "R français mn lhal9, machi bhal r darija li b lsan.",
        whyEn: "The French r is from the throat, unlike the Darija tongue r.",
      },
      {
        q: "Anahi kelma fiha gn ? / Which word has gn?",
        options: ["gagner", "garage", "gâteau"],
        answer: 0,
        whyDarija: "Gagner fiha gn. Garage w gâteau b g 3adiya.",
        whyEn: "Gagner has gn. Garage and gâteau have a normal g.",
      },
      {
        q: "Ila golti r dyal darija f «merci», chnou ghadi yw9e3 ? / If you use a Darija r in “merci”, what happens?",
        options: ["Ma ghadi yfahmoukch / you won't be understood", "Ghadi yfahmouk, walakin r lfransawi a9rab / you'll be understood, but the French r is closer", "Lkelma katbeddel lma3na / the word changes meaning"],
        answer: 1,
        whyDarija: "R darija mfhoma, walakin tderreb 3la r lhal9 kayhassen nno9t.",
        whyEn: "A Darija r is understood, but practising the throat r improves pronunciation.",
      },
    ],
  },
  {
    id: "e-caduc-enchainement",
    titleFr: "Le e muet & l'enchaînement",
    titleDarija: "E muet kayti7 w l'enchaînement: je te le dis → j'te l'dis",
    titleEn: "Silent e & linking (enchaînement)",
    emoji: "🌊",
    introDarija:
      "F français oral, e sghir (e caduc) kayti7 bzaf: je te le dis kaywelli j'te l'dis, je ne sais pas → chais pas. W l'enchaînement: consonante dyal akhir kelma katlassa9 m3a voyelle dyal kelma jaya: il habite‿à Paris, elle est‿ici. Hada howa sirr ssout lfransawi lha9i9i!",
    introEn:
      "In spoken French, the little e (e caduc) often drops: je te le dis becomes j'te l'dis, je ne sais pas → chais pas. And enchaînement: a final consonant links into the next vowel: il habite‿à Paris, elle est‿ici. This is the secret of real French sound!",
    tipsDarija: [
      "E caduc kayti7 bin joj consonantes wla f akhir kelma: p'tit (petit), sam'di (samedi), j'vais (je vais). Ma tkhafch ila ti7, hadchi 3adi f oral.",
      "Ma y9derch yti7 ila ghadi ykhal9 groupe s3ib: «je te le dis» → j'te l'dis s7i7, walakin khalli e wahed 3la l'a9al bach ma ytsaddch lfom.",
      "Enchaînement consonantique: consonante li kattsma3 dima (bhal t dyal habite, l dyal elle) katmchi l kelma jaya ila bdat b voyelle: elle‿est, il‿a, avec‿elle.",
      "⚠️ Far9 bin liaison w enchaînement: liaison consonante skata katfi9 (les‿amis, s→z), enchaînement consonante deja kattsma3 w ghir katlassa9 (elle‿est).",
    ],
    tipsEn: [
      "The e caduc drops between consonants or at the end of a word: p'tit (petit), sam'di (samedi), j'vais (je vais). Don't worry when it drops, it's normal in speech.",
      "It can't drop if that creates an impossible cluster: “je te le dis” → j'te l'dis works, but keep at least one e so your mouth doesn't get stuck.",
      "Enchaînement: a consonant that is always heard (like the t of habite, the l of elle) moves into the next word if it starts with a vowel: elle‿est, il‿a, avec‿elle.",
      "⚠️ Liaison vs enchaînement: in a liaison a silent consonant wakes up (les‿amis, s→z); in enchaînement the consonant is already heard and just links across (elle‿est).",
    ],
    examples: [
      { fr: "je te le dis → j'te l'dis", noteDarija: "Joj e tay7in, lma3na kayba9a howa howa.", noteEn: "Two e's drop, the meaning stays the same." },
      { fr: "je ne sais pas → chais pas", noteDarija: "Ne kayti7 w je + sais kaywelliw «chais». Oral ha9i9i!", noteEn: "Ne drops and je + sais becomes “chais”. Real spoken French!" },
      { fr: "elle‿est ici, il‿habite‿à Paris", noteDarija: "Enchaînement: l w t kaylass9ou m3a voyelle jaya.", noteEn: "Enchaînement: l and t link into the next vowel." },
      { fr: "un p'tit café, sam'di matin", noteDarija: "E dyal petit w samedi tay7a f oral.", noteEn: "The e of petit and samedi drops in speech." },
    ],
    pairs: [
      { a: "je vais (ktaba / written)", b: "j'vais (oral / spoken)", darija: "E dyal je tay7a qbel consonante v.", english: "The e of je drops before the consonant v." },
      { a: "les‿amis (liaison)", b: "elle‿est (enchaînement)", darija: "Liaison: s skata katfi9 bhal z. Enchaînement: l deja kattsma3.", english: "Liaison: silent s wakes up as z. Enchaînement: l is already heard." },
    ],
    questions: [
      {
        q: "«Je te le dis» f oral kaywelli... / In speech, “je te le dis” becomes…",
        options: ["j'te l'dis", "je-te-le-dis b kol e", "te je dis le"],
        answer: 0,
        whyDarija: "E caduc kayti7: j'te l'dis. Hadchi 3adi f oral.",
        whyEn: "The e caduc drops: j'te l'dis. This is normal in speech.",
      },
      {
        q: "«Chais pas» kat3ni... / “Chais pas” means…",
        options: ["je ne sais pas", "je sais tout", "tu sais pas"],
        answer: 0,
        whyDarija: "Je ne sais pas → chais pas: ne ti7 w je+sais twellaw chais.",
        whyEn: "Je ne sais pas → chais pas: ne drops and je+sais becomes chais.",
      },
      {
        q: "F «elle‿est», chnou w9e3 ? / In “elle‿est”, what happens?",
        options: ["Liaison: consonante skata fa9et / a silent consonant wakes up", "Enchaînement: l katlassa9 m3a voyelle / l links into the next vowel", "E caduc tzad / an e is added"],
        answer: 1,
        whyDarija: "L dyal elle deja kattsma3, ghir katlassa9 m3a est: enchaînement.",
        whyEn: "The l of elle is already heard, it just links into est: enchaînement.",
      },
      {
        q: "Anahi phrase fiha liaison, machi enchaînement ? / Which has a liaison, not enchaînement?",
        options: ["les‿amis", "elle‿est", "avec‿elle"],
        answer: 0,
        whyDarija: "Les‿amis: s skata katfi9 bhal z, hadi liaison. Lakhrin enchaînement.",
        whyEn: "Les‿amis: silent s wakes up as z, that's a liaison. The others are enchaînement.",
      },
    ],
  },
  {
    id: "intonation-questions",
    titleFr: "L'intonation : questions & exclamations",
    titleDarija: "Intonation: ssout kaytla3 ↗ f soual w kaynzel ↘ f jawab",
    titleEn: "Intonation: questions & exclamations",
    emoji: "🎵",
    introDarija:
      "F lfrancais, ssout dyalek kaygol wach phrase soual wla jawab: ssout kaytla3 f lakher ↗ = soual (Tu viens ? ↗), kaynzel ↘ = jawab wla affirmation (Je viens. ↘). B intonation wa7dha t9der tdir soual bla ma tbeddel lkelmat!",
    introEn:
      "In French, your voice says whether a sentence is a question or a statement: voice rises at the end ↗ = question (Tu viens ? ↗), voice falls ↘ = statement (Je viens. ↘). With intonation alone you can ask a question without changing the words!",
    tipsDarija: [
      "Soual b intonation: phrase 3adiya + ssout kaytla3 f lakher: Tu viens ? ↗ / C'est combien ? ↗ / Il est là ? ↗ — tari9a l'akthar f oral.",
      "Est-ce que: ssout kaytla3 chwiya wla kayba9a mosta9im: Est-ce que tu viens ? ↗ — soual wadeh w sahal l A1.",
      "Inversion (viens-tu ?) rasmiya w ktabiya kter: ssout kaynzel f lakher ↘ bhal affirmation, hit soual bayn b lkelmat.",
      "Exclamation: ssout kaytla3 w kaynzel b 9ouwa: C'est super ! ↗↘ / Quelle belle journée ! — l'émotion f ssout, machi ghir lkelmat.",
    ],
    tipsEn: [
      "Intonation question: normal sentence + voice rises at the end: Tu viens ? ↗ / C'est combien ? ↗ / Il est là ? ↗ — the most common way in speech.",
      "Est-ce que: voice rises a little or stays level: Est-ce que tu viens ? ↗ — a clear, easy question for A1.",
      "Inversion (viens-tu ?) is more formal and written: voice falls at the end ↘ like a statement, because the words already show it's a question.",
      "Exclamation: voice rises then falls with energy: C'est super ! ↗↘ / Quelle belle journée ! — the emotion is in the voice, not just the words.",
    ],
    examples: [
      { fr: "Tu viens demain ? ↗", noteDarija: "Soual b intonation: ssout kaytla3 f lakher.", noteEn: "Intonation question: voice rises at the end." },
      { fr: "Je viens demain. ↘", noteDarija: "Affirmation: ssout kaynzel f lakher.", noteEn: "Statement: voice falls at the end." },
      { fr: "Est-ce que tu parles français ? ↗", noteDarija: "Est-ce que + intonation montante khfifa.", noteEn: "Est-ce que + a light rising intonation." },
      { fr: "C'est magnifique ! ↗↘", noteDarija: "Exclamation: ssout kaytla3 w kaynzel b 9ouwa.", noteEn: "Exclamation: voice rises and falls with energy." },
    ],
    pairs: [
      { a: "Il est là. ↘ (jawab / statement)", b: "Il est là ? ↗ (soual / question)", darija: "Nafs lkelmat, ghir ssout kaybeddel lma3na.", english: "Same words, only the voice changes the meaning." },
      { a: "Tu viens ? ↗ (oral, sahal)", b: "Viens-tu ? ↘ (rasmi, ktabi)", darija: "Intonation l oral kol nhar, inversion l ktaba rasmiya.", english: "Intonation for everyday speech, inversion for formal writing." },
    ],
    questions: [
      {
        q: "«Tu viens ?» soual b intonation: ssout f lakher... / In “Tu viens ?”, the voice at the end…",
        options: ["kaytla3 ↗ / rises ↗", "kaynzel ↘ / falls ↘", "kayba9a skhat / stays silent"],
        answer: 0,
        whyDarija: "Soual b intonation: ssout kaytla3 f lakher ↗.",
        whyEn: "Intonation question: the voice rises at the end ↗.",
      },
      {
        q: "«Je viens demain.» affirmation: ssout... / In a statement, the voice…",
        options: ["kaytla3 ↗ / rises ↗", "kaynzel ↘ / falls ↘", "kaytbaddel l kelma / changes the word"],
        answer: 1,
        whyDarija: "Affirmation: ssout kaynzel f lakher ↘.",
        whyEn: "Statement: the voice falls at the end ↘.",
      },
      {
        q: "Anahi tari9a dyal soual rasmiya w ktabiya kter ? / Which question form is more formal and written?",
        options: ["Tu viens ? ↗", "Est-ce que tu viens ?", "Viens-tu ?"],
        answer: 2,
        whyDarija: "Inversion (viens-tu ?) rasmiya. Intonation w est-ce que l oral.",
        whyEn: "Inversion (viens-tu ?) is formal. Intonation and est-ce que are for speech.",
      },
      {
        q: "«C'est super !» exclamation: ssout... / In an exclamation, the voice…",
        options: ["kaytla3 w kaynzel b 9ouwa ↗↘ / rises and falls with energy ↗↘", "kaynzel b chwiya ghir / only falls slowly", "ma kaytsma3ch / is not heard"],
        answer: 0,
        whyDarija: "Exclamation fiha émotion: ssout kaytla3 w kaynzel b 9ouwa ↗↘.",
        whyEn: "Exclamations carry emotion: the voice rises and falls with energy ↗↘.",
      },
    ],
  },
];

export const readAloudSentences: ReadAloudSentence[] = [
  {
    id: "ra-01",
    chunks: ["Bonjour", "je m'appelle Amine", "et j'habite à Paris"],
    liaisonMarks: "Bonjour, je m'appelle Amine et j'habite à Paris.",
    silentNoteDarija: "E dyal appelle/habite skata; t dyal habite kattsma3 dima (enchaînement m3a à).",
    silentNoteEn: "The e in appelle/habite is silent; the t of habite is always heard (linking into à).",
    darija: "Salam, smiti Amine w saken f Paris.",
    english: "Hello, my name is Amine and I live in Paris.",
  },
  {
    id: "ra-02",
    chunks: ["Je cherche du travail", "dans un restaurant"],
    liaisonMarks: "Je cherche du travail dans‿un restaurant.",
    silentNoteDarija: "E dyal cherche skata; dans‿un b liaison n; t dyal restaurant skata w an nasal.",
    silentNoteEn: "The e in cherche is silent; liaison in dans‿un; restaurant has silent t and nasal an.",
    darija: "Kan9elleb 3la khedma f restaurant.",
    english: "I'm looking for work in a restaurant.",
  },
  {
    id: "ra-03",
    chunks: ["Les enfants", "vont à l'école", "le matin"],
    liaisonMarks: "Les‿enfants vont‿à l'école le matin.",
    silentNoteDarija: "Les‿enfants s → z; vont‿à t kattsma3; in dyal matin nasal.",
    silentNoteEn: "Les‿enfants s → z; the t in vont‿à is heard; matin has nasal in.",
    darija: "Lwlad kaymchiw l l'école f ssbah.",
    english: "The children go to school in the morning.",
  },
  {
    id: "ra-04",
    chunks: ["Je voudrais", "un kilo de pommes", "s'il vous plaît"],
    liaisonMarks: "Je voudrais‿un kilo de pommes, s'il vous plaît.",
    silentNoteDarija: "Voudrais‿un liaison ikhtiyariya (s → z); s dyal pommes skata; plaît t skata.",
    silentNoteEn: "Voudrais‿un is an optional liaison (s → z); final s of pommes silent; plaît has silent t.",
    darija: "Bghit kilo d tffah, 3afak.",
    english: "I would like a kilo of apples, please.",
  },
  {
    id: "ra-05",
    chunks: ["Nous avons", "un rendez-vous", "demain matin"],
    liaisonMarks: "Nous‿avons‿un rendez-vous demain matin.",
    silentNoteDarija: "Nous‿avons liaison darouriya, avons‿un ikhtiyariya (s → z); rendez-vous s skata.",
    silentNoteEn: "Nous‿avons is obligatory, avons‿un optional (s → z); rendez-vous has silent s.",
    darija: "3ndna rendez-vous ghdda f ssbah.",
    english: "We have an appointment tomorrow morning.",
  },
  {
    id: "ra-06",
    chunks: ["Elle est arrivée", "en retard", "hier soir"],
    liaisonMarks: "Elle est‿arrivée en retard hier soir.",
    silentNoteDarija: "Est‿arrivée t kattsma3; d dyal retard skata; oi dyal soir = wa.",
    silentNoteEn: "The t in est‿arrivée is heard; retard has silent d; oi in soir = wa.",
    darija: "Hiya wslat m3atla lbarh f llil.",
    english: "She arrived late last night.",
  },
  {
    id: "ra-07",
    chunks: ["Tu peux répéter", "plus lentement", "s'il te plaît"],
    liaisonMarks: "Tu peux répéter plus lentement, s'il te plaît.",
    silentNoteDarija: "X dyal peux w s dyal plus skatine (bla liaison qbel consonante); ent dyal lentement nasal.",
    silentNoteEn: "The x of peux and s of plus are silent (no liaison before a consonant); lentement has nasal ent.",
    darija: "Wach ymken t3awed b chwiya, 3afak?",
    english: "Can you repeat more slowly, please?",
  },
  {
    id: "ra-08",
    chunks: ["Je me lève", "à six heures", "tous les jours"],
    liaisonMarks: "Je me lève à six‿heures tous les jours.",
    silentNoteDarija: "Six‿heures x → z; s dyal tous/les/jours skatine bla liaison.",
    silentNoteEn: "Six‿heures x → z; final s of tous/les/jours silent with no liaison.",
    darija: "Kanfi9 m3a stta kol nhar.",
    english: "I get up at six o'clock every day.",
  },
  {
    id: "ra-09",
    chunks: ["C'est un petit appartement", "près de la gare"],
    liaisonMarks: "C'est‿un petit‿appartement près de la gare.",
    silentNoteDarija: "C'est‿un w petit‿appartement: t kattsma3 f liaison; s dyal près skata.",
    silentNoteEn: "C'est‿un and petit‿appartement: t is heard in liaison; près has silent s.",
    darija: "Hada appartement sghir 9rib mn la gare.",
    english: "It's a small apartment near the station.",
  },
  {
    id: "ra-10",
    chunks: ["J'ai envoyé mon CV", "à trois entreprises"],
    liaisonMarks: "J'ai envoyé mon CV à trois‿entreprises.",
    silentNoteDarija: "Trois‿entreprises s → z, oi = wa; s dyal entreprises skata.",
    silentNoteEn: "Trois‿entreprises s → z, oi = wa; final s of entreprises silent.",
    darija: "Siftt CV dyali l tlatat charikat.",
    english: "I sent my CV to three companies.",
  },
  {
    id: "ra-11",
    chunks: ["Vous êtes libre", "demain après-midi"],
    liaisonMarks: "Vous‿êtes libre demain après-midi ?",
    silentNoteDarija: "Vous‿êtes s → z; e dyal libre skata; ain dyal demain nasal.",
    silentNoteEn: "Vous‿êtes s → z; libre has silent e; demain has nasal ain.",
    darija: "Wach nta khawi ghdda f l3chiya?",
    english: "Are you free tomorrow afternoon?",
  },
  {
    id: "ra-12",
    chunks: ["On va au marché", "acheter du pain", "et des légumes"],
    liaisonMarks: "On va au marché acheter du pain et des légumes.",
    silentNoteDarija: "Bla liaison ba3d et; pain in nasal; s dyal légumes skata.",
    silentNoteEn: "No liaison after et; pain has nasal in; légumes has silent s.",
    darija: "Ghadi nmchiw l souk nchriw lkhoubz w lkhodra.",
    english: "We're going to the market to buy bread and vegetables.",
  },
  {
    id: "ra-13",
    chunks: ["Merci beaucoup", "pour votre aide"],
    liaisonMarks: "Merci beaucoup pour votre aide.",
    silentNoteDarija: "P dyal beaucoup skata; e dyal votre/aide skata.",
    silentNoteEn: "The p of beaucoup is silent; votre/aide have silent e.",
    darija: "Choukran bzaf 3la lmousa3ada dyalek.",
    english: "Thank you very much for your help.",
  },
  {
    id: "ra-14",
    chunks: ["Il fait froid", "mais il y a du soleil"],
    liaisonMarks: "Il fait froid, mais‿il y a du soleil.",
    silentNoteDarija: "T dyal fait w d dyal froid skatine; mais‿il liaison ikhtiyariya (s → z); eil dyal soleil = y.",
    silentNoteEn: "Fait and froid have silent final letters; mais‿il is an optional liaison (s → z); soleil ends in y sound.",
    darija: "Lbard, walakin kayn chams.",
    english: "It's cold, but it's sunny.",
  },
  {
    id: "ra-15",
    chunks: ["Je te le dis", "demain matin", "sans problème"],
    liaisonMarks: "J'te l'dis demain matin, sans problème.",
    silentNoteDarija: "E caduc dyal je/te/le tay7in f oral: j'te l'dis; ain dyal demain/matin nasal; s dyal sans skata qbel consonante.",
    silentNoteEn: "The e caduc of je/te/le drops in speech: j'te l'dis; demain/matin have nasal ain; sans has silent s before a consonant.",
    darija: "Ghadi ngoulha lik ghdda f ssbah, bla mochkil.",
    english: "I'll tell you tomorrow morning, no problem.",
  },
  {
    id: "ra-16",
    chunks: ["Tu viens avec nous", "ce week-end"],
    liaisonMarks: "Tu viens‿avec nous ce week-end ? ↗",
    silentNoteDarija: "Viens‿avec liaison s → z; soual b intonation montante ↗ f lakher; d dyal week-end kattsma3.",
    silentNoteEn: "Viens‿avec liaison s → z; question with rising intonation ↗ at the end; the d of week-end is heard.",
    darija: "Wach ghadi tji m3ana had week-end ?",
    english: "Are you coming with us this weekend?",
  },
];
