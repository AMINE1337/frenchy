/**
 * Labo des méthodes — learning-science theories turned into playable modes.
 * Explanations are honest and simple: these are well-known ideas from
 * learning research, presented as tools to try, not magic promises.
 */

export type LabModeId =
  | "srs"
  | "interleaving"
  | "sprint"
  | "mnemonic"
  | "feynman"
  | "errorhunt"
  | "diary"
  | "weakspot"
  | "notebook"
  | "calibration"
  | "pareto"
  | "stories-i1"
  | "focus"
  | "plan";

export interface Theory {
  id: string;
  emoji: string;
  nameFr: string;
  ideaDarija: string;
  ideaEn: string;
  howDarija: string;
  howEn: string;
  mode: LabModeId;
}

export const theories: Theory[] = [
  {
    id: "spacing", emoji: "📅", nameFr: "Répétition espacée (Spacing Effect)", mode: "srs",
    ideaDarija: "Lmémoire kat9wa melli katraje3 lkelma f lwa9t li ghadi tnsaha fih, machi kolchi f nhar wa7ed.",
    ideaEn: "Memory gets stronger when you review a word just as you are about to forget it, not all in one day.",
    howDarija: "Hna: kol kelma 3ndha date dyal moraja3a (10 d9aye9 → 1 → 3 → 7 → 14 → 30 nhar). Rje3 melli twelli 'due'.",
    howEn: "Here: every word has a review date (10 min → 1 → 3 → 7 → 14 → 30 days). Come back when words are due.",
  },
  {
    id: "retrieval", emoji: "🧠", nameFr: "Retrieval Practice (rappel actif)", mode: "sprint",
    ideaDarija: "Melli kat7awel ttdekker bla ma tchouf ljawb, hadak l'effort howa li kaykhelli lkelma tbe9a.",
    ideaEn: "Trying to recall without seeing the answer — that effort is what makes the word stick.",
    howDarija: "Hna: Sprint 60 secondes, kteb lkelma mn rassek bla options w bla indices.",
    howEn: "Here: 60-second Sprint, type the word from your head with no options or hints.",
  },
  {
    id: "interleaving", emoji: "🔀", nameFr: "Interleaving (mélange des skills)", mode: "interleaving",
    ideaDarija: "Melli katkhallat anwa3 dyal as2ila, demaghek kayt3allem ykhtar l'outil s7i7, machi ghir y3awed nafs l7aja.",
    ideaEn: "Mixing question types teaches your brain to choose the right tool, not just repeat one thing.",
    howDarija: "Hna: session mkhalta — vocabulaire, grammaire, oral, conjugaison, chunks — walo jouj b nafs type mora ba3dhom.",
    howEn: "Here: a mixed session — vocabulary, grammar, oral, conjugation, chunks — never the same type twice in a row.",
  },
  {
    id: "dual-coding", emoji: "🖼️", nameFr: "Dual Coding (soura + kelma)", mode: "mnemonic",
    ideaDarija: "Kelma + soura f demaghek = jouj tri9an bach ttdekkerha, machi tri9 wa7da.",
    ideaEn: "A word plus an image gives your memory two roads back to it, not one.",
    howDarija: "Hna: khtar emoji l kol kelma s3iba w zid phrase sgira dyalek. Ghadi trje3 lik bhal indice.",
    howEn: "Here: pick an emoji for each hard word and add your own mini-phrase. It comes back as your hint.",
  },
  {
    id: "mnemonic", emoji: "🪝", nameFr: "Keyword Mnemonic (kelma-mifta7)", mode: "mnemonic",
    ideaDarija: "Rbet lkelma lfrançaise b kelma kat3refha w soura ghriba — lghrib kayt7fed b zerba.",
    ideaEn: "Link the French word to a word you know and a strange image — strange things are memorable.",
    howDarija: "Hna: kteb mnemonic dyalek b Darija/EN/FR, bhal: 'la gare = garé, train kaytsenna'.",
    howEn: "Here: write your own mnemonic in Darija/EN/FR, like 'la gare = cars parked, train waiting'.",
  },
  {
    id: "feynman", emoji: "👨‍🏫", nameFr: "Technique Feynman (3allem bach tfhem)", mode: "feynman",
    ideaDarija: "Ila ma 9dertch tcher7 lfikra b kalemat bsat, rak ba9i ma fhemtich b sah.",
    ideaEn: "If you can't explain an idea in simple words, you don't fully understand it yet.",
    howDarija: "Hna: cher7 concept dyal grammaire b kalemat dyalek, w ghadi n9albo 3la les idées lmohemma.",
    howEn: "Here: explain a grammar concept in your own words; we check for the key ideas.",
  },
  {
    id: "noticing", emoji: "🔍", nameFr: "Noticing Hypothesis (l'observation)", mode: "errorhunt",
    ideaDarija: "Kat3allem melli katla7ed lfar9 bin chnou katgoul w chnou kaygoulou les natifs.",
    ideaEn: "You learn when you notice the gap between what you say and what natives say.",
    howDarija: "Hna: Chasse aux erreurs — l9a lkelma lghalta f ljomla w se77e7ha.",
    howEn: "Here: Error Hunt — find the wrong word in the sentence and fix it.",
  },
  {
    id: "output", emoji: "✍️", nameFr: "Output Hypothesis (l'production)", mode: "diary",
    ideaDarija: "L9raya bo7dha ma kafyach: khassek tkteb w tehder bach tchouf chnou na9sek b dabt.",
    ideaEn: "Reading alone is not enough: you must write and speak to discover exactly what you're missing.",
    howDarija: "Hna: Journal dyal kol nhar — kteb 3-5 phrases, w ghadi n7esbo structure, temps w connecteurs.",
    howEn: "Here: a daily journal — write 3–5 sentences; we check structure, tenses and connectors.",
  },
  {
    id: "input-i1", emoji: "📈", nameFr: "Input i+1 (Krashen)", mode: "stories-i1",
    ideaDarija: "A7sen niveau l ta3allom: tfhem presque kolchi, w ghir chwiya jdid (i+1). S3ib bzaf = kat7bes, sahal bzaf = walo jdid.",
    ideaEn: "The sweet spot: you understand almost everything, with just a little new (i+1). Too hard stops you, too easy teaches nothing.",
    howDarija: "Hna: kan7esbo % dyal kalemat kat3ref f kol histoire w kan9oulou lik achmen wa7da Parfait i+1 lik daba.",
    howEn: "Here: we estimate % of known words per story and label which one is Perfect i+1 for you now.",
  },
  {
    id: "deliberate", emoji: "🎯", nameFr: "Deliberate Practice (tadrib mrakkez)", mode: "weakspot",
    ideaDarija: "Tadrib 3la no9at da3f dyalek b dabt, b feedback sari3, a7sen mn t3awed dakchi li kat3ref deja.",
    ideaEn: "Practising exactly your weak points, with fast feedback, beats repeating what you already know.",
    howDarija: "Hna: Weak-Spot Trainer kaykhdem 3la categories w kalemat li katghlat fihom, w Notebook kayjme3 aghlatek.",
    howEn: "Here: the Weak-Spot Trainer targets categories and words you miss; the Notebook collects your mistakes.",
  },
  {
    id: "desirable", emoji: "🏋️", nameFr: "Desirable Difficulties (s3ouba mofida)", mode: "sprint",
    ideaDarija: "Chwiya dyal s3ouba (bla options, b wa9t) kaykhelli ta3allom ydoum, hata ila ban s3ib daba.",
    ideaEn: "A bit of difficulty (no options, time pressure) makes learning last, even if it feels harder now.",
    howDarija: "Hna: Sprint w calibration bla indices — s3ib daba, sahal ghadda.",
    howEn: "Here: Sprint and calibration without hints — hard now, easy tomorrow.",
  },
  {
    id: "metacognition", emoji: "🪞", nameFr: "Métacognition (ta9yim rassek)", mode: "calibration",
    ideaDarija: "T3ref chnou kat3ref w chnou ma kat3refch — w akhtar haja: melli katkon 'sûr' w katghlat.",
    ideaEn: "Knowing what you know and what you don't — the danger zone is being sure and wrong.",
    howDarija: "Hna: 9bel kol jawb goul Sûr wla Pas sûr, w chouf calibration dyalek f lakher.",
    howEn: "Here: before each answer say Sure or Not sure, then see your calibration at the end.",
  },
  {
    id: "pareto", emoji: "🏆", nameFr: "Pareto 80/20 (l'aham lawel)", mode: "pareto",
    ideaDarija: "Chwiya dyal kalemat w af3al kaytsta3mlou f aghlab lmohadatat. Bda bihom lawlin.",
    ideaEn: "A small set of words and verbs appears in most conversations. Master those first.",
    howDarija: "Hna: Top 100 kalemat + Top 20 af3al, b checklist w quiz mrakkez ghir 3lihom.",
    howEn: "Here: Top 100 words + Top 20 verbs, with a mastery checklist and focused quiz.",
  },
  {
    id: "chunking", emoji: "🧱", nameFr: "Chunking (phrases jahza)", mode: "interleaving",
    ideaDarija: "Demaghek kay7fed phrases kamlin bhal bloc wa7ed a7sen mn kelma b kelma.",
    ideaEn: "Your brain stores whole phrases as one block better than word by word.",
    howDarija: "Hna: chunks f phrasebook w f session mkhalta — 7fed 'je voudrais…' kamla.",
    howEn: "Here: chunks in the phrasebook and mixed session — learn 'je voudrais…' as a whole.",
  },
  {
    id: "tbl", emoji: "🛠️", nameFr: "Task-Based Learning (mohimma ha9i9iya)", mode: "focus",
    ideaDarija: "Kat3allem lougha melli katsta3melha bach tsali mohimma ha9i9iya: appel, rendez-vous, courses.",
    ideaEn: "You learn a language by using it to finish a real task: a call, an appointment, shopping.",
    howDarija: "Hna: Focus session b blocks (révision → jdid → mohadata) + missions dyal lhayat lha9i9iya.",
    howEn: "Here: a focus session with blocks (review → new → conversation) plus real-life missions.",
  },
  {
    id: "sdt", emoji: "🔥", nameFr: "Motivation (Self-Determination)", mode: "plan",
    ideaDarija: "Katb9a motivé melli 3ndek ikhtiyar, kat7ess b taqaddom, w 3ndek hadaf wadeh dyalek nta.",
    ideaEn: "Motivation lasts when you have choice, feel progress, and own a clear goal.",
    howDarija: "Hna: plan dyal simana 3la 7sab wa9tek w hadafek (DELF / khedma / mohadata), w XP kaywerrik taqaddom.",
    howEn: "Here: a weekly plan built from your time and goal (DELF / work / conversation), XP shows progress.",
  },
];

/* ---------------- error hunt ---------------- */

export interface ErrorHuntItem {
  id: string;
  /** sentence tokens; exactly one token is wrong */
  tokens: string[];
  wrongIndex: number;
  correction: string;
  options: string[];
  kind: "accord" | "auxiliaire" | "article" | "negation" | "conjugaison" | "preposition";
  whyDarija: string;
  whyEn: string;
}

export const errorHunt: ErrorHuntItem[] = [
  { id: "eh01", tokens: ["Je", "suis", "allé", "à le", "marché", "hier."], wrongIndex: 3, correction: "au", options: ["au", "à la", "dans"], kind: "preposition", whyDarija: "à + le = au, dima. Ma kaynach 'à le'.", whyEn: "à + le always becomes au. 'à le' doesn't exist." },
  { id: "eh02", tokens: ["Elle", "est", "fatigué", "aujourd'hui."], wrongIndex: 2, correction: "fatiguée", options: ["fatiguée", "fatigués", "fatigue"], kind: "accord", whyDarija: "Elle = féminin, donc fatiguée b e f lakher.", whyEn: "Elle is feminine, so fatiguée with an e." },
  { id: "eh03", tokens: ["Hier,", "je", "ai", "mangé", "une", "pizza."], wrongIndex: 2, correction: "j'ai", options: ["j'ai", "je suis", "j'aie"], kind: "auxiliaire", whyDarija: "Manger kaykhod avoir: j'ai mangé.", whyEn: "Manger takes avoir: j'ai mangé." },
  { id: "eh04", tokens: ["Nous", "sommes", "allé", "à", "Paris."], wrongIndex: 2, correction: "allés", options: ["allés", "allé", "aller"], kind: "accord", whyDarija: "Nous = pluriel, donc allés b s.", whyEn: "Nous is plural, so allés with s." },
  { id: "eh05", tokens: ["Je", "ne", "sais", "pas rien."], wrongIndex: 3, correction: "rien.", options: ["rien.", "pas.", "jamais."], kind: "negation", whyDarija: "ne…rien kafya bo7dha, ma tzidch pas.", whyEn: "ne…rien is complete alone, don't add pas." },
  { id: "eh06", tokens: ["Tu", "parle", "français", "très", "bien."], wrongIndex: 1, correction: "parles", options: ["parles", "parlent", "parler"], kind: "conjugaison", whyDarija: "Tu kaykhod s: tu parles.", whyEn: "Tu takes s: tu parles." },
  { id: "eh07", tokens: ["Je", "vais", "à", "la école", "demain."], wrongIndex: 3, correction: "l'école", options: ["l'école", "la école", "une école"], kind: "article", whyDarija: "9bel voyelle: la → l'. L'école.", whyEn: "Before a vowel: la → l'. L'école." },
  { id: "eh08", tokens: ["Ils", "est", "contents."], wrongIndex: 1, correction: "sont", options: ["sont", "est", "es"], kind: "conjugaison", whyDarija: "Ils = pluriel: ils sont.", whyEn: "Ils is plural: ils sont." },
  { id: "eh09", tokens: ["Elle", "a", "allée", "au", "travail."], wrongIndex: 1, correction: "est", options: ["est", "a", "ai"], kind: "auxiliaire", whyDarija: "Aller kaykhod être: elle est allée.", whyEn: "Aller takes être: elle est allée." },
  { id: "eh10", tokens: ["Je habite", "à", "Paris."], wrongIndex: 0, correction: "J'habite", options: ["J'habite", "Je habite", "J'habites"], kind: "conjugaison", whyDarija: "Je + voyelle = j'. J'habite.", whyEn: "Je before a vowel = j'. J'habite." },
  { id: "eh11", tokens: ["Le", "maison", "est", "grande."], wrongIndex: 0, correction: "La", options: ["La", "Le", "Les"], kind: "article", whyDarija: "Maison féminin: la maison.", whyEn: "Maison is feminine: la maison." },
  { id: "eh12", tokens: ["Nous", "avons", "partir", "hier", "soir."], wrongIndex: 1, correction: "sommes", options: ["sommes", "avons", "êtes"], kind: "auxiliaire", whyDarija: "Partir kaykhod être: nous sommes partis.", whyEn: "Partir takes être: nous sommes partis." },
  { id: "eh13", tokens: ["Vous", "parlez", "avec", "moi", "hier?"], wrongIndex: 2, correction: "avez parlé", options: ["avez parlé", "parlez", "parlerez"], kind: "conjugaison", whyDarija: "Hier = passé composé: vous avez parlé.", whyEn: "Hier = passé composé: vous avez parlé." },
  { id: "eh14", tokens: ["Je", "ne", "veux", "du", "café."], wrongIndex: 3, correction: "pas de", options: ["pas de", "du", "de le"], kind: "negation", whyDarija: "M3a négation: pas de café (du → de).", whyEn: "With negation: pas de café (du → de)." },
  { id: "eh15", tokens: ["Les", "enfants", "joue", "dans", "le", "parc."], wrongIndex: 2, correction: "jouent", options: ["jouent", "joue", "jouons"], kind: "conjugaison", whyDarija: "Les enfants = ils: ils jouent.", whyEn: "Les enfants = ils: ils jouent." },
  { id: "eh16", tokens: ["Elle", "est", "plus", "grand", "que", "moi."], wrongIndex: 3, correction: "grande", options: ["grande", "grand", "grands"], kind: "accord", whyDarija: "Elle féminin: plus grande.", whyEn: "Elle feminine: plus grande." },
  { id: "eh17", tokens: ["Je", "vais", "chez", "la docteur", "demain."], wrongIndex: 3, correction: "le médecin", options: ["le médecin", "la docteur", "un docteur"], kind: "article", whyDarija: "Médecin masculin w b français 'médecin', machi 'docteur' b anglais.", whyEn: "Médecin is masculine; 'docteur' is the English word." },
  { id: "eh18", tokens: ["Tu", "as", "venu", "chez", "moi?"], wrongIndex: 1, correction: "es", options: ["es", "as", "est"], kind: "auxiliaire", whyDarija: "Venir kaykhod être: tu es venu.", whyEn: "Venir takes être: tu es venu." },
  { id: "eh19", tokens: ["Je", "mange", "des", "pomme", "tous", "les", "jours."], wrongIndex: 3, correction: "pommes", options: ["pommes", "pomme", "pommé"], kind: "accord", whyDarija: "Des = pluriel: des pommes b s.", whyEn: "Des = plural: des pommes with s." },
  { id: "eh20", tokens: ["Il", "faut", "que", "je", "pars", "maintenant."], wrongIndex: 3, correction: "parte", options: ["parte", "pars", "partir"], kind: "conjugaison", whyDarija: "Il faut que + subjonctif: que je parte (A2, ghir la7edha).", whyEn: "Il faut que + subjunctive: que je parte (A2, just notice it)." },
  { id: "eh21", tokens: ["Je", "suis", "né", "en", "1998", "à Maroc."], wrongIndex: 5, correction: "arrivés", options: ["arrivés", "arrivé", "arriver"], kind: "accord", whyDarija: "Mes amis pluriel: arrivés b s.", whyEn: "Mes amis plural: arrivés with s." },
  { id: "eh22", tokens: ["Je", "suis", "né", "en", "1998", "à", "Maroc."], wrongIndex: 5, correction: "au Maroc", options: ["au Maroc", "à Maroc", "en Maroc"], kind: "preposition", whyDarija: "Le Maroc masculin: au Maroc. La France → en France.", whyEn: "Le Maroc is masculine: au Maroc. La France → en France." },
  { id: "eh23", tokens: ["Elle", "ne a", "pas", "de", "voiture."], wrongIndex: 1, correction: "n'a", options: ["n'a", "ne a", "n'as"], kind: "negation", whyDarija: "Ne + voyelle = n'. Elle n'a pas.", whyEn: "Ne before vowel = n'. Elle n'a pas." },
  { id: "eh24", tokens: ["Vous", "êtes", "prêt,", "madame?"], wrongIndex: 2, correction: "prête", options: ["prête", "prêt", "prêtes"], kind: "accord", whyDarija: "Madame féminin: vous êtes prête.", whyEn: "Madame feminine: vous êtes prête." },
  { id: "eh25", tokens: ["Je", "prend", "le", "bus", "tous", "les", "jours."], wrongIndex: 1, correction: "prends", options: ["prends", "prend", "prennent"], kind: "conjugaison", whyDarija: "Je prends b s f lakher.", whyEn: "Je prends with s at the end." },
  { id: "eh26", tokens: ["Nous", "allons", "à les", "magasins."], wrongIndex: 2, correction: "aux", options: ["aux", "à les", "des"], kind: "preposition", whyDarija: "à + les = aux magasins.", whyEn: "à + les = aux magasins." },
  { id: "eh27", tokens: ["Il", "a", "tombé", "dans", "la", "rue."], wrongIndex: 1, correction: "est", options: ["est", "a", "ai"], kind: "auxiliaire", whyDarija: "Tomber kaykhod être: il est tombé.", whyEn: "Tomber takes être: il est tombé." },
  { id: "eh28", tokens: ["La", "train", "arrive", "à", "huit", "heures."], wrongIndex: 0, correction: "Le", options: ["Le", "La", "Les"], kind: "article", whyDarija: "Train masculin: le train.", whyEn: "Train masculine: le train." },
  { id: "eh29", tokens: ["Je", "suis", "en", "train", "de", "mange."], wrongIndex: 4, correction: "manger", options: ["manger", "mange", "mangé"], kind: "conjugaison", whyDarija: "En train de + infinitif: de manger.", whyEn: "En train de + infinitive: de manger." },
  { id: "eh30", tokens: ["Tu", "peux", "me aider,", "s'il", "te", "plaît?"], wrongIndex: 2, correction: "bleus", options: ["bleus", "bleu", "bleue"], kind: "accord", whyDarija: "Les yeux pluriel: bleus b s.", whyEn: "Les yeux plural: bleus with s." },
  { id: "eh31", tokens: ["Je", "vais", "au", "travail", "à bus."], wrongIndex: 4, correction: "m'aider", options: ["m'aider", "me aider", "m'aides"], kind: "conjugaison", whyDarija: "Me + voyelle = m'. M'aider.", whyEn: "Me before vowel = m'. M'aider." },
  { id: "eh32", tokens: ["Je", "vais", "au", "travail", "à", "bus."], wrongIndex: 4, correction: "en bus", options: ["en bus", "à bus", "dans bus"], kind: "preposition", whyDarija: "Transport b en: en bus, en train. À pied ghir b rejlik.", whyEn: "Transport uses en: en bus. À pied only on foot." },
  { id: "eh33", tokens: ["Je", "comprends pas", "cette", "phrase."], wrongIndex: 1, correction: "un", options: ["un", "une", "des"], kind: "article", whyDarija: "Film masculin: un film.", whyEn: "Film masculine: un film." },
  { id: "eh34", tokens: ["Je", "comprends", "pas", "cette", "phrase."], wrongIndex: 1, correction: "ne comprends pas", options: ["ne comprends pas", "comprends pas", "ne pas comprends"], kind: "negation", whyDarija: "F l'écrit w formel: je ne comprends pas. Oralement 'je comprends pas' kaytsme3, walakin t3allem s7i7a lawel.", whyEn: "In writing/formal: je ne comprends pas. Orally you'll hear 'je comprends pas', learn the full form first." },
  { id: "eh35", tokens: ["Ils", "ont", "allés", "au", "cinéma."], wrongIndex: 1, correction: "sont", options: ["sont", "ont", "est"], kind: "auxiliaire", whyDarija: "Aller b être: ils sont allés.", whyEn: "Aller with être: ils sont allés." },
  { id: "eh36", tokens: ["Ma", "sœur", "est", "plus", "jeunne", "que", "moi."], wrongIndex: 4, correction: "jeune", options: ["jeune", "jeunne", "jeunes"], kind: "accord", whyDarija: "Jeune b n wa7da, w ma katbdelch m3a féminin.", whyEn: "Jeune with one n, same for feminine." },
];

/* ---------------- Feynman teach-back ---------------- */

export interface FeynmanConcept {
  id: string;
  emoji: string;
  titleFr: string;
  promptDarija: string;
  promptEn: string;
  /** each group = one key idea; any synonym inside counts (accent-tolerant) */
  keyIdeas: { labelDarija: string; labelEn: string; anyOf: string[] }[];
  modelDarija: string;
  modelEn: string;
}

export const feynmanConcepts: FeynmanConcept[] = [
  {
    id: "passe-compose", emoji: "⏪", titleFr: "Le passé composé",
    promptDarija: "Cher7 passé composé bhal ila kat3allem sahbek: imta kansta3mlouh w kifach kaytsayeb?",
    promptEn: "Explain passé composé like teaching a friend: when do we use it and how is it built?",
    keyIdeas: [
      { labelDarija: "action salat f lmadhi (hier…)", labelEn: "finished past action", anyOf: ["hier", "passe", "madhi", "salat", "finished", "past", "avant"] },
      { labelDarija: "avoir wla être + participe passé", labelEn: "avoir/être + past participle", anyOf: ["avoir", "etre", "participe", "auxiliaire"] },
      { labelDarija: "exemple: j'ai mangé / je suis allé", labelEn: "an example", anyOf: ["j'ai", "je suis", "mange", "alle", "parti"] },
    ],
    modelDarija: "Passé composé l action li salat: avoir/être f présent + participe passé. J'ai mangé, je suis allé. Aller/venir/partir kaykhodou être w kaytwa9fou m3a sujet.",
    modelEn: "Passé composé is for finished actions: avoir/être in present + past participle. J'ai mangé, je suis allé. Aller/venir/partir take être and agree with the subject.",
  },
  {
    id: "avoir-etre", emoji: "⚖️", titleFr: "Avoir ou être ?",
    promptDarija: "Kifach kat3ref wach lverbe kaykhod avoir wla être f passé composé?",
    promptEn: "How do you know if a verb takes avoir or être in passé composé?",
    keyIdeas: [
      { labelDarija: "aghlab les verbes b avoir", labelEn: "most verbs take avoir", anyOf: ["avoir", "aghlab", "most", "majorite"] },
      { labelDarija: "verbes dyal mouvement/état b être (aller, venir, partir…)", labelEn: "movement verbs take être", anyOf: ["aller", "venir", "partir", "mouvement", "arriver", "rester"] },
      { labelDarija: "m3a être, l'accord m3a sujet (allée, allés)", labelEn: "être agrees with subject", anyOf: ["accord", "allee", "alles", "feminin", "pluriel", "agree"] },
    ],
    modelDarija: "Aghlab les verbes b avoir (j'ai mangé). Verbes dyal mouvement wla changement d'état (aller, venir, partir, arriver, rester, tomber…) w les réfléchis b être, w participe kaytwa9ef m3a sujet: elle est allée, ils sont allés.",
    modelEn: "Most verbs take avoir (j'ai mangé). Movement/change verbs (aller, venir, partir, arriver, rester, tomber…) and reflexives take être, and the participle agrees: elle est allée, ils sont allés.",
  },
  {
    id: "articles", emoji: "🏷️", titleFr: "Les articles (le/la/un/une/du)",
    promptDarija: "Cher7 lfar9 bin le/la w un/une w du/de la, b exemples.",
    promptEn: "Explain the difference between le/la, un/une and du/de la, with examples.",
    keyIdeas: [
      { labelDarija: "le/la = haja m3roufa/m7addada", labelEn: "le/la = known/specific thing", anyOf: ["le ", "la ", "m3roufa", "known", "specific", "definit"] },
      { labelDarija: "un/une = haja jdida/wahda", labelEn: "un/une = new/one thing", anyOf: ["un ", "une ", "jdida", "new", "indefinit"] },
      { labelDarija: "du/de la = chwiya mn haja (quantité)", labelEn: "du/de la = some quantity", anyOf: ["du ", "de la", "quantite", "chwiya", "some", "partitif"] },
    ],
    modelDarija: "Le/la l haja m3roufa (le café dyali), un/une l haja jdida (un café, s'il vous plaît), du/de la l quantité ma m7addadach (du pain, de la salade). M3a négation: pas de pain.",
    modelEn: "Le/la for known things (le café), un/une for new/one (un café), du/de la for unspecified quantity (du pain, de la salade). With negation: pas de pain.",
  },
  {
    id: "negation", emoji: "🚫", titleFr: "La négation (ne…pas)",
    promptDarija: "Kifach katsayeb phrase négative? w chnou kaytbdel m3a rien/jamais?",
    promptEn: "How do you make a negative sentence? What changes with rien/jamais?",
    keyIdeas: [
      { labelDarija: "ne + verbe + pas", labelEn: "ne + verb + pas", anyOf: ["ne", "pas", "verbe"] },
      { labelDarija: "exemple: je ne sais pas", labelEn: "example", anyOf: ["je ne", "sais pas", "veux pas", "comprends pas"] },
      { labelDarija: "ne…rien / ne…jamais bla pas", labelEn: "rien/jamais replace pas", anyOf: ["rien", "jamais"] },
    ],
    modelDarija: "Ne 9bel lverbe w pas morah: je ne sais pas. Rien/jamais kaykhodou blaset pas: je ne sais rien, je ne fume jamais. Oralement 'ne' kayti7 bzaf: je sais pas.",
    modelEn: "Ne before the verb, pas after: je ne sais pas. Rien/jamais replace pas: je ne sais rien, je ne fume jamais. Orally ne often drops: je sais pas.",
  },
  {
    id: "futur", emoji: "🔮", titleFr: "Le futur (proche et simple)",
    promptDarija: "Cher7 jouj futurs: je vais + infinitif w je ferai. Imta kol wa7ed?",
    promptEn: "Explain the two futures: je vais + infinitive and je ferai. When each?",
    keyIdeas: [
      { labelDarija: "aller + infinitif = futur proche", labelEn: "aller + infinitive = near future", anyOf: ["vais", "aller", "infinitif", "proche"] },
      { labelDarija: "futur simple b -ai/-as/-a (je ferai)", labelEn: "futur simple endings", anyOf: ["ferai", "-ai", "simple", "demain", "irai"] },
      { labelDarija: "exemple b demain", labelEn: "example with demain", anyOf: ["demain", "je vais", "je ferai", "j'irai"] },
    ],
    modelDarija: "Futur proche = aller + infinitif (je vais travailler demain), sahal w kaytsta3mel bzaf f l'oral. Futur simple = infinitif + -ai/-as/-a/-ons/-ez/-ont (je travaillerai, j'irai), aktar formel/écrit.",
    modelEn: "Futur proche = aller + infinitive (je vais travailler demain), easy and very oral. Futur simple = infinitive + -ai/-as/-a/-ons/-ez/-ont (je travaillerai, j'irai), more formal/written.",
  },
  {
    id: "imparfait", emoji: "🌫️", titleFr: "L'imparfait",
    promptDarija: "Imta kansta3mlou imparfait w imta passé composé? 3ti exemple.",
    promptEn: "When do we use imparfait vs passé composé? Give an example.",
    keyIdeas: [
      { labelDarija: "habitude/description f lmadhi", labelEn: "past habit/description", anyOf: ["habitude", "description", "toujours", "souvent", "etait", "habit"] },
      { labelDarija: "passé composé = action salat wa7da", labelEn: "PC = one finished action", anyOf: ["passe compose", "salat", "finished", "soudain"] },
      { labelDarija: "exemple: il pleuvait / j'ai pris…", labelEn: "example", anyOf: ["pleuvait", "j'ai", "etais", "faisais"] },
    ],
    modelDarija: "Imparfait l l'arrière-plan: habitude w description (quand j'étais petit, il pleuvait). Passé composé l action li w9e3at w salat (soudain, j'ai couru).",
    modelEn: "Imparfait is the background: habits and descriptions (quand j'étais petit, il pleuvait). Passé composé is the event that happened and finished (soudain, j'ai couru).",
  },
  {
    id: "present-er", emoji: "🔄", titleFr: "Le présent des verbes en -er",
    promptDarija: "Kifach katconjugi verbe b -er f présent? 3ti exemple kamel.",
    promptEn: "How do you conjugate an -er verb in the present? Give a full example.",
    keyIdeas: [
      { labelDarija: "7iyed -er w zid -e/-es/-e/-ons/-ez/-ent", labelEn: "drop -er, add endings", anyOf: ["-e", "-ons", "-ez", "-ent", "parle", "parlons"] },
      { labelDarija: "je/tu/il… pronouns", labelEn: "pronouns", anyOf: ["je", "tu", "nous", "vous", "ils"] },
      { labelDarija: "exemple: je parle, nous parlons", labelEn: "example", anyOf: ["parle", "mange", "travaille", "habite"] },
    ],
    modelDarija: "7iyed -er w zid: je -e, tu -es, il -e, nous -ons, vous -ez, ils -ent. Je parle, tu parles, nous parlons, ils parlent (ent ma kaytnata9ch).",
    modelEn: "Drop -er and add: je -e, tu -es, il -e, nous -ons, vous -ez, ils -ent. Je parle, tu parles, nous parlons, ils parlent (ent is silent).",
  },
  {
    id: "questions", emoji: "❓", titleFr: "Poser des questions",
    promptDarija: "Cher7 3 tari9at bach tsawwel question b français.",
    promptEn: "Explain 3 ways to ask a question in French.",
    keyIdeas: [
      { labelDarija: "intonation: tu viens ?", labelEn: "intonation", anyOf: ["intonation", "tu viens", "sout", "voice"] },
      { labelDarija: "est-ce que", labelEn: "est-ce que", anyOf: ["est-ce que", "est ce que"] },
      { labelDarija: "mots interrogatifs: où/quand/pourquoi/comment/combien", labelEn: "question words", anyOf: ["pourquoi", "comment", "combien", "quand", "ou "] },
    ],
    modelDarija: "1) Intonation: tu viens ? 2) Est-ce que: est-ce que tu viens ? 3) Mot interrogatif: où vas-tu ? / tu vas où ? (oral). Inversion (viens-tu ?) formel aktar.",
    modelEn: "1) Intonation: tu viens ? 2) Est-ce que: est-ce que tu viens ? 3) Question word: où vas-tu ? / tu vas où ? (oral). Inversion (viens-tu ?) is more formal.",
  },
  {
    id: "possessifs", emoji: "👉", titleFr: "Mon / ma / mes",
    promptDarija: "Imta kangoulou mon, ma w mes? W chnou l'erreur li kaydirha bzaf dyal nas?",
    promptEn: "When do we say mon, ma, mes? What's the common mistake?",
    keyIdeas: [
      { labelDarija: "mon + masculin, ma + féminin, mes + pluriel", labelEn: "mon masc, ma fem, mes plural", anyOf: ["mon", "ma", "mes", "masculin", "feminin", "pluriel"] },
      { labelDarija: "kaytab3 l'objet machi lmalik (sa voiture = dyalo wla dyalha)", labelEn: "agrees with the object, not owner", anyOf: ["objet", "voiture", "malik", "owner", "sa "] },
      { labelDarija: "mon amie (9bel voyelle)", labelEn: "mon amie before vowel", anyOf: ["mon amie", "voyelle", "vowel"] },
    ],
    modelDarija: "Mon masculin (mon frère), ma féminin (ma sœur), mes pluriel (mes amis). Kaytab3 l'objet, machi lmalik: sa voiture t9der tkoun dyalo wla dyalha. 9bel voyelle: mon amie.",
    modelEn: "Mon masculine (mon frère), ma feminine (ma sœur), mes plural (mes amis). It agrees with the object, not the owner: sa voiture can be his or hers. Before a vowel: mon amie.",
  },
  {
    id: "prepositions-lieu", emoji: "📍", titleFr: "À / au / aux / chez / en",
    promptDarija: "Cher7 à, au, aux, chez, en b exemples mn hayatak.",
    promptEn: "Explain à, au, aux, chez, en with examples from your life.",
    keyIdeas: [
      { labelDarija: "à + ville, au + masculin (au marché), aux + pluriel", labelEn: "à city, au masc, aux plural", anyOf: ["au ", "aux", "paris", "marche"] },
      { labelDarija: "chez + personne (chez moi, chez le médecin)", labelEn: "chez + person", anyOf: ["chez"] },
      { labelDarija: "en + pays féminin/transport (en France, en bus)", labelEn: "en + country/transport", anyOf: ["en france", "en bus", "en train", "en "] },
    ],
    modelDarija: "À Paris (ville), au marché (à+le), aux magasins (à+les), chez moi / chez le médecin (personne), en France (pays féminin), en bus (transport). Au Maroc hit le Maroc masculin.",
    modelEn: "À Paris (city), au marché (à+le), aux magasins (à+les), chez moi / chez le médecin (person), en France (feminine country), en bus (transport). Au Maroc because le Maroc is masculine.",
  },
];

/* ---------------- output diary ---------------- */

export interface DiaryPrompt {
  id: string;
  emoji: string;
  fr: string;
  darija: string;
  en: string;
  tense: "passe" | "present" | "futur" | "mixte";
}

export const diaryPrompts: DiaryPrompt[] = [
  { id: "hier", emoji: "⏪", fr: "Qu'est-ce que tu as fait hier ?", darija: "Chnou derti lbare7? Kteb b passé composé.", en: "What did you do yesterday? Use passé composé.", tense: "passe" },
  { id: "aujourdhui", emoji: "☀️", fr: "Décris ta journée aujourd'hui.", darija: "Wsef nharek lyawm mn sba7 l lil.", en: "Describe your day today, morning to night.", tense: "present" },
  { id: "demain", emoji: "🔮", fr: "Qu'est-ce que tu vas faire demain ?", darija: "Chnou ghadi tdir ghadda? Sta3mel futur.", en: "What will you do tomorrow? Use the future.", tense: "futur" },
  { id: "travail", emoji: "💼", fr: "Parle de ton travail ou du travail que tu cherches.", darija: "Hder 3la khedmtek wla lkhedma li kat9alleb 3liha.", en: "Talk about your job or the job you're looking for.", tense: "present" },
  { id: "amis", emoji: "👥", fr: "Parle de tes amis à Paris.", darija: "Hder 3la shabek f Paris, chnou katdirou m3a ba3dkom.", en: "Talk about your friends in Paris, what you do together.", tense: "present" },
  { id: "paris", emoji: "🗼", fr: "Qu'est-ce que tu aimes à Paris ? Et qu'est-ce qui est difficile ?", darija: "Chnou kay3jbek f Paris? w chnou s3ib?", en: "What do you like in Paris? What is difficult?", tense: "present" },
  { id: "weekend", emoji: "🎉", fr: "Raconte ton dernier week-end.", darija: "3awed akhir weekend dyalek.", en: "Tell about your last weekend.", tense: "passe" },
  { id: "famille", emoji: "👨‍👩‍👧", fr: "Présente ta famille.", darija: "9addem 3a2iltek: chkoun, fin, chnou kaydiou.", en: "Introduce your family: who, where, what they do.", tense: "present" },
  { id: "maison", emoji: "🏠", fr: "Décris ton logement.", darija: "Wsef skanek: appartement, chambre, quartier…", en: "Describe your home: flat, room, neighbourhood…", tense: "present" },
  { id: "courses", emoji: "🛒", fr: "Raconte tes dernières courses au marché.", darija: "3awed akhir courses dyalek f sou9.", en: "Tell about your last shopping at the market.", tense: "passe" },
  { id: "reve", emoji: "💭", fr: "Quel est ton rêve pour l'année prochaine ?", darija: "Chnou 7olm dyalek l l3am jay?", en: "What is your dream for next year?", tense: "futur" },
  { id: "francais", emoji: "🇫🇷", fr: "Pourquoi tu apprends le français ? Qu'est-ce qui est facile/difficile ?", darija: "3lach kat3allem français? chnou sahal w chnou s3ib?", en: "Why are you learning French? What's easy/hard?", tense: "present" },
  { id: "meteo", emoji: "🌦️", fr: "Quel temps fait-il aujourd'hui ? Qu'est-ce que tu portes ?", darija: "Kifach ljaw lyawm? chnou labs?", en: "What's the weather today? What are you wearing?", tense: "present" },
  { id: "enfance", emoji: "🧒", fr: "Quand tu étais petit, qu'est-ce que tu faisais ?", darija: "Melli knti sghir, chnou knti katdir? Sta3mel imparfait.", en: "When you were little, what did you do? Use imparfait.", tense: "passe" },
  { id: "semaine-prochaine", emoji: "📅", fr: "Quels sont tes plans pour la semaine prochaine ?", darija: "Chnou plans dyalek l simana jaya?", en: "What are your plans for next week?", tense: "futur" },
  { id: "quatre-temps", emoji: "🕐", fr: "Avant, hier, aujourd'hui, demain : quatre phrases, quatre temps.", darija: "Avant, lbare7, lyawm, ghadda: 4 phrases, 4 temps.", en: "Before, yesterday, today, tomorrow: four sentences, four tenses.", tense: "mixte" },
];

/* ---------------- Pareto 80/20 ---------------- */

/** Top 100 essential words — every entry must exist in the vocabulary data. */
export const paretoWords: string[] = [
  "bonjour", "merci", "s'il vous plaît", "au revoir", "pardon", "excusez-moi",
  "oui", "non", "d'accord", "ça va ?",
  "je m'appelle", "le nom", "le pays", "la ville", "l'adresse",
  "le numéro de téléphone", "la profession", "marocain", "français", "la langue",
  "un", "deux", "trois", "dix", "vingt", "cent",
  "aujourd'hui", "demain", "hier", "maintenant",
  "le père", "la mère", "le frère", "la sœur", "l'ami", "les gens",
  "le pain", "l'eau", "le café", "le thé", "le poulet", "la viande", "le poisson", "le fromage",
  "commander", "l'addition", "la faim", "la soif",
  "la maison", "l'appartement", "la chambre", "la clé", "le téléphone",
  "la rue", "la gare", "le marché", "le magasin", "la banque",
  "à gauche", "à droite", "tout droit", "près de", "loin de",
  "le train", "le bus", "le métro", "la voiture", "le billet",
  "le voyage", "l'hôtel", "arriver", "le retard",
  "l'argent", "le prix", "cher", "pas cher", "payer", "acheter", "combien", "la carte bancaire",
  "le travail", "le rendez-vous", "le CV", "l'entretien", "apprendre",
  "malade", "fatigué", "le médecin", "j'ai mal à la tête",
  "être", "avoir", "aller", "faire", "pouvoir", "vouloir",
  "venir", "manger", "parler", "prendre", "comprendre",
];

/** Top 20 verbs — must exist in verbConjugations. */
export const paretoVerbs: string[] = [
  "être", "avoir", "aller", "faire", "pouvoir", "vouloir", "devoir", "savoir",
  "venir", "dire", "voir", "prendre", "mettre", "partir", "arriver",
  "parler", "manger", "travailler", "habiter", "comprendre",
];

export const mnemonicEmojis = [
  "🦊", "🍞", "☕", "🚂", "🏠", "💶", "📞", "🗝️", "🌧️", "🔥",
  "🐴", "🍎", "✈️", "🛒", "💼", "❤️", "⏰", "🎓", "🏥", "🗼",
  "🐟", "🧀", "🚪", "🌙", "⭐", "🎵", "⚽", "📚", "💧", "🌳",
];
