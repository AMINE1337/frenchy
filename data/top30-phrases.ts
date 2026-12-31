import type { Tense } from "./verb-master";

/**
 * Daily-life phrase bank for the Top 30 verbs game (v2: 360 phrases).
 * Twelve useful phrases per verb: things a newcomer in France actually says
 * or hears at home, at work, in transport, shopping, at a restaurant or
 * hotel, delivering, at the bank/admin, with friends and on the phone.
 * Rows 1-8 are the core set (six present pronouns, one past, one future;
 * consumers index them, so their order is stable). Rows 9-12 are the
 * transfer set, in this order: the missing past tense (whichever of
 * passé composé / imparfait the core lacks), a negation, a polite or
 * question form, and a spoken chunk (je vais / on peut / il faut /
 * je veux bien …) built on the verb.
 * Every non-present row carries an explicit time marker (hier / avant /
 * demain / pendant / après …) so tense drills are never ambiguous.
 * French stays untouched; Darija (Arabic script) sits underneath and the
 * English gloss stays small. `form` is the exact verb chunk inside `fr`,
 * used to blank/highlight it in objective drills; for chunk rows it is
 * often the infinitive after the chunk frame (je vais + infinitive).
 * Metadata (`register`, `speechAct`, `frequency`, `difficulty`, `chunk`,
 * `sayOrHear`, `kind`) is derived in `bank()` from the phrase itself,
 * with per-row overrides where a rule would misread the situation.
 */

export type Top30PhraseContext =
  | "home" | "work" | "transport" | "shopping" | "restaurant"
  | "hotel" | "delivery" | "bank" | "friends" | "phone";

export type Top30PhrasePronoun = "je" | "tu" | "ilElleOn" | "nous" | "vous" | "ilsElles";

/** Core rows 1-8 per verb; transfer rows 9-12 (missing past, negation, polite/question, chunk). */
export type Top30PhraseKind = "core" | "transfer";
/** spoken = everyday oral French, neutral = plain statement, polite = vous / softened request. */
export type Top30PhraseRegister = "spoken" | "neutral" | "polite";
export type Top30PhraseSpeechAct = "statement" | "question" | "request" | "offer" | "instruction";
/** How often a newcomer meets this phrase in daily life. */
export type Top30PhraseFrequency = "high" | "medium";
export type Top30PhraseDifficulty = "A1" | "A2";
/** Whether the learner mainly says it, mainly hears it, or both. */
export type Top30PhraseSayOrHear = "say" | "hear" | "both";

export interface Top30Phrase {
  id: string;
  verbId: string;
  fr: string;
  form: string;
  darija: string;
  english: string;
  context: Top30PhraseContext;
  pronoun: Top30PhrasePronoun;
  tense: Tense;
  kind: Top30PhraseKind;
  register: Top30PhraseRegister;
  speechAct: Top30PhraseSpeechAct;
  frequency: Top30PhraseFrequency;
  difficulty: Top30PhraseDifficulty;
  /**
   * Exact reusable spoken chunk inside `fr`: a frame where one exists
   * ("je vais", "on peut", "s'il vous plaît"…), otherwise the subject +
   * verb block ("je ne suis pas", "nous disons", "j'ai été").
   */
  chunk: string;
  sayOrHear: Top30PhraseSayOrHear;
}

export const TOP30_PHRASE_CONTEXT_LABELS: Record<
  Top30PhraseContext,
  { darija: string; english: string; francais: string; icon: string }
> = {
  home: { darija: "في الدار", english: "At home", francais: "À la maison", icon: "🏠" },
  work: { darija: "في الخدمة", english: "At work", francais: "Au travail", icon: "💼" },
  transport: { darija: "في النقل", english: "Transport", francais: "Transport", icon: "🚆" },
  shopping: { darija: "في السوق", english: "Shopping", francais: "Courses", icon: "🛒" },
  restaurant: { darija: "في المطعم", english: "Restaurant", francais: "Restaurant", icon: "🍽️" },
  hotel: { darija: "في الفندق", english: "Hotel", francais: "Hôtel", icon: "🏨" },
  delivery: { darija: "في التوصيل", english: "Delivery", francais: "Livraison", icon: "📦" },
  bank: { darija: "البنك والإدارة", english: "Bank & admin", francais: "Banque et administration", icon: "🏦" },
  friends: { darija: "مع الأصدقاء", english: "With friends", francais: "Avec les amis", icon: "🤝" },
  phone: { darija: "في الهاتف", english: "On the phone", francais: "Au téléphone", icon: "📞" },
};

type PhraseMetadata = Pick<
  Top30Phrase,
  "register" | "speechAct" | "frequency" | "difficulty" | "chunk" | "sayOrHear"
>;

type PhraseTuple = [
  fr: string,
  form: string,
  darija: string,
  english: string,
  context: Top30PhraseContext,
  pronoun: Top30PhrasePronoun,
  tense: Tense,
  /** Only where the derivation rules below would misread the phrase. */
  overrides?: Partial<PhraseMetadata>,
];

/** Spoken chunks worth memorising as one block, most useful first. */
const CHUNK_PATTERNS: RegExp[] = [
  /je voudrais/i,
  /je vais/i,
  /il faut/i,
  /on peut/i,
  /je veux bien/i,
  /je dois y aller/i,
  /est-ce que/i,
  /s'il vous plaît/i,
  /s'il te plaît/i,
  /coup de main/i,
  /en retard/i,
  /en avance/i,
  /rendez-vous/i,
  /menu du jour/i,
  /temps partiel/i,
  /par carte/i,
  /en espèces/i,
  /de mon mieux/i,
  /par cœur/i,
  /d'accord/i,
];

const SPOKEN_CHUNKS = new Set([
  "je vais", "il faut", "on peut", "je veux bien", "je dois y aller",
]);

/** Subject + verb block around `form`, e.g. "je ne suis pas", "j'ai été". */
function subjectChunk(fr: string, form: string): string {
  const at = fr.indexOf(form);
  if (at < 0) return form;
  const before = fr.slice(0, at).trimEnd();
  const lastWord = before.split(/\s+/).pop()?.replace(/^[«"(\s]+|[.,;:!?]+$/g, "") ?? "";
  const after = fr.slice(at + form.length).match(/^\s+(pas|plus)\b/)?.[0] ?? "";
  if (!lastWord || /^(hier|avant|demain|comment)$/i.test(lastWord)) return `${form}${after}`;
  return lastWord.endsWith("'") ? `${lastWord}${form}${after}` : `${lastWord} ${form}${after}`;
}

function phraseMetadata(
  fr: string,
  form: string,
  pronoun: Top30PhrasePronoun,
  tense: Tense,
): PhraseMetadata {
  const chunk = CHUNK_PATTERNS.map((pattern) => fr.match(pattern)?.[0])
    .find((match) => match !== undefined) ?? subjectChunk(fr, form);

  const speechAct: Top30PhraseSpeechAct =
    /est-ce que je peux|je voudrais|excusez-moi, je|(vous|tu) (pouvez|peux|pourriez)\b[^?]*\?/i.test(fr)
      ? "request"
      : /^(tu veux|vous voulez que je)\b/i.test(fr)
        ? "offer"
        : /^il faut\b|\b(tu dois|vous devez)\b|vous mettez\b[^.]*\bavant\b/i.test(fr)
          ? "instruction"
          : fr.trimEnd().endsWith("?")
            ? "question"
            : "statement";

  const register: Top30PhraseRegister =
    pronoun === "vous" || /s'il vous plaît|excusez-moi|je voudrais/i.test(fr)
      ? "polite"
      : pronoun === "tu" || SPOKEN_CHUNKS.has(chunk.toLowerCase()) || /\bça\b/i.test(fr)
        ? "spoken"
        : "neutral";

  const frequency: Top30PhraseFrequency =
    tense === "present" || tense === "passeCompose" ? "high" : "medium";

  const difficulty: Top30PhraseDifficulty =
    tense === "imparfait" ||
    tense === "futurSimple" ||
    /\b(ne|n')\b[^.?!]*\b(plus|jamais|rien|personne)\b/i.test(fr) ||
    fr.split(/\s+/).length > 10
      ? "A2"
      : "A1";

  const sayOrHear: Top30PhraseSayOrHear =
    speechAct === "request"
      ? pronoun === "vous"
        ? "both"
        : "say"
      : speechAct === "instruction" || speechAct === "offer"
        ? "hear"
        : pronoun === "je" || pronoun === "nous"
          ? "say"
          : "both";

  return { register, speechAct, frequency, difficulty, chunk, sayOrHear };
}

function bank(verbId: string, rows: PhraseTuple[]): Top30Phrase[] {
  return rows.map(([fr, form, darija, english, context, pronoun, tense, overrides], i) => ({
    id: `${verbId}-phrase-${i + 1}`,
    verbId,
    fr,
    form,
    darija,
    english,
    context,
    pronoun,
    tense,
    kind: i < 8 ? "core" : "transfer",
    ...phraseMetadata(fr, form, pronoun, tense),
    ...overrides,
  }));
}

export const TOP30_PHRASES: Top30Phrase[] = [
  ...bank("etre", [
    ["Je suis prêt pour l'entretien.", "suis", "أنا واجد للمقابلة.", "I am ready for the interview.", "work", "je", "present"],
    ["Tu es libre ce soir ?", "es", "واش نتا خاوي هاد الليلة؟", "Are you free tonight?", "friends", "tu", "present"],
    ["Elle est à la maison avec les enfants.", "est", "هي في الدار مع الدراري.", "She is at home with the children.", "home", "ilElleOn", "present"],
    ["Nous sommes en retard pour le train.", "sommes", "حنا معطلين على القطار.", "We are late for the train.", "transport", "nous", "present"],
    ["Vous êtes le responsable ?", "êtes", "واش نتا هو المسؤول؟", "Are you the manager?", "work", "vous", "present"],
    ["Ils sont contents, le repas est prêt.", "sont", "هوما فرحانين، الماكلة واجدة.", "They are happy; the meal is ready.", "restaurant", "ilsElles", "present"],
    ["Hier, j'ai été malade toute la journée.", "ai été", "البارح كنت مريض النهار كامل.", "Yesterday I was sick all day.", "home", "je", "passeCompose"],
    ["Demain, nous serons à l'agence à huit heures.", "serons", "غدا غادي نكونو في الوكالة مع الثمانية.", "Tomorrow we will be at the agency at eight.", "work", "nous", "futurSimple"],
    ["Avant, j'étais toujours en retard.", "étais", "قبل كنت ديما معطل.", "Before, I was always late.", "work", "je", "imparfait"],
    ["Je ne suis pas libre ce soir.", "suis", "أنا ماشي خاوي هاد الليلة.", "I am not free tonight.", "friends", "je", "present"],
    ["Est-ce que la chambre est prête, s'il vous plaît ?", "est", "واش الغرفة واجدة عافاك؟", "Is the room ready, please?", "hotel", "ilElleOn", "present"],
    ["Je vais être en retard de cinq minutes.", "être", "غادي نتعطل بخمسة دقايق.", "I am going to be five minutes late.", "transport", "je", "present"],
  ]),
  ...bank("avoir", [
    ["J'ai un rendez-vous à la banque.", "ai", "عندي موعد في البنك.", "I have an appointment at the bank.", "bank", "je", "present"],
    ["Tu as ton badge ?", "as", "واش عندك البادج ديالك؟", "Do you have your badge?", "work", "tu", "present"],
    ["Il a une question pour vous.", "a", "عندو سؤال ليك.", "He has a question for you.", "phone", "ilElleOn", "present"],
    ["Nous avons une pause à midi.", "avons", "عندنا استراحة في الظهر.", "We have a break at noon.", "work", "nous", "present"],
    ["Vous avez une pièce d'identité ?", "avez", "واش عندك بطاقة تعريف؟", "Do you have an ID?", "bank", "vous", "present"],
    ["Elles ont les clés de la chambre.", "ont", "عندهم مفاتيح الغرفة.", "They have the room keys.", "hotel", "ilsElles", "present"],
    ["Avant, nous avions un petit appartement.", "avions", "قبل كان عندنا شقة صغيرة.", "Before, we had a small flat.", "home", "nous", "imparfait"],
    ["Demain, vous aurez le planning complet.", "aurez", "غدا غادي يكون عندكم البرنامج كامل.", "Tomorrow you will have the full schedule.", "work", "vous", "futurSimple"],
    ["Hier, j'ai eu un rendez-vous à l'agence.", "ai eu", "البارح كان عندي موعد في الوكالة.", "Yesterday I had an appointment at the agency.", "bank", "je", "passeCompose"],
    ["Je n'ai pas de carte de transport.", "ai", "ما عنديش بطاقة النقل.", "I do not have a transport card.", "transport", "je", "present"],
    ["Est-ce que vous avez une place libre, s'il vous plaît ?", "avez", "واش عندكم بلاصة خاوية عافاك؟", "Do you have a free table, please?", "restaurant", "vous", "present"],
    ["Je vais avoir besoin d'aide demain.", "avoir", "غادي نحتاج المساعدة غدا.", "I am going to need help tomorrow.", "work", "je", "present"],
  ]),
  ...bank("aller", [
    ["Je vais au travail en RER.", "vais", "كنمشي للخدمة بالقطار.", "I go to work by RER.", "transport", "je", "present"],
    ["Tu vas au marché avec moi ?", "vas", "غادي تمشي معايا للسوق؟", "Are you going to the market with me?", "shopping", "tu", "present"],
    ["Elle va à la pharmacie.", "va", "هي غادية للصيدلية.", "She is going to the pharmacy.", "shopping", "ilElleOn", "present"],
    ["Nous allons livrer les colis.", "allons", "غادي نوصلو الطرود.", "We are going to deliver the parcels.", "delivery", "nous", "present"],
    ["Vous allez à quelle gare ?", "allez", "لأي محطة غادي؟", "Which station are you going to?", "transport", "vous", "present"],
    ["Ils vont au restaurant ce soir.", "vont", "غادي يمشيو للمطعم هاد الليلة.", "They are going to the restaurant tonight.", "restaurant", "ilsElles", "present"],
    ["Hier, je suis allé chez le médecin.", "suis allé", "البارح مشيت عند الطبيب.", "Yesterday I went to the doctor.", "home", "je", "passeCompose"],
    ["Demain, nous irons à l'entretien ensemble.", "irons", "غدا غادي نمشيو للمقابلة بجوج.", "Tomorrow we will go to the interview together.", "work", "nous", "futurSimple"],
    ["Avant, j'allais au travail à pied.", "allais", "قبل كنت كنمشي للخدمة على رجليا.", "Before, I used to walk to work.", "transport", "je", "imparfait"],
    ["Je ne vais pas au marché aujourd'hui.", "vais", "ما غاديش نمشي للسوق اليوم.", "I am not going to the market today.", "shopping", "je", "present"],
    ["Est-ce que ce bus va à la gare, s'il vous plaît ?", "va", "واش هاد الحافلة كتمشي للمحطة عافاك؟", "Does this bus go to the station, please?", "transport", "ilElleOn", "present"],
    ["Je vais aller chez mon ami à pied.", "aller", "غادي نمشي عند صديقي على رجليا.", "I am going to go to my friend's place on foot.", "friends", "je", "present"],
  ]),
  ...bank("faire", [
    ["Je fais de mon mieux chaque jour.", "fais", "كندير جهدي كل نهار.", "I do my best every day.", "work", "je", "present"],
    ["Tu fais quoi ce week-end ?", "fais", "شنو غادي تدير في آخر الأسبوع؟", "What are you doing this weekend?", "friends", "tu", "present"],
    ["On fait une pause de dix minutes.", "fait", "كناخدو استراحة ديال عشرة دقايق.", "We are taking a ten-minute break.", "work", "ilElleOn", "present"],
    ["Nous faisons les chambres le matin.", "faisons", "كنصاوبو الغرف في الصباح.", "We do the rooms in the morning.", "hotel", "nous", "present"],
    ["Vous faites la livraison aujourd'hui ?", "faites", "واش غادي توصلو اليوم؟", "Are you doing the delivery today?", "delivery", "vous", "present"],
    ["Ils font la vaisselle après le service.", "font", "كيغسلو الماعن بعد الخدمة.", "They do the dishes after the shift.", "restaurant", "ilsElles", "present"],
    ["Hier, j'ai fait les courses au marché.", "ai fait", "البارح تقديت من السوق.", "Yesterday I did the shopping at the market.", "shopping", "je", "passeCompose"],
    ["Demain, vous ferez l'inventaire.", "ferez", "غدا غادي تديرو الجرد.", "Tomorrow you will do the inventory.", "work", "vous", "futurSimple"],
    ["Avant, je faisais la vaisselle chaque soir.", "faisais", "قبل كنت كنغسل الماعن كل ليلة.", "Before, I used to do the dishes every evening.", "home", "je", "imparfait"],
    ["Je ne fais pas les courses le dimanche.", "fais", "ما كنتقداش نهار الأحد.", "I do not do the shopping on Sundays.", "shopping", "je", "present"],
    ["Est-ce que vous faites la livraison le samedi ?", "faites", "واش كتوصلو نهار السبت؟", "Do you deliver on Saturdays?", "delivery", "vous", "present"],
    ["Je vais faire les courses après le travail.", "faire", "غادي نتقدى بعد الخدمة.", "I am going to do the shopping after work.", "shopping", "je", "present"],
  ]),
  ...bank("pouvoir", [
    ["Je peux commencer demain matin.", "peux", "نقدر نبدا غدا في الصباح.", "I can start tomorrow morning.", "work", "je", "present"],
    ["Tu peux m'aider, s'il te plaît ?", "peux", "تقدر تعاوني عافاك؟", "Can you help me, please?", "friends", "tu", "present"],
    ["Elle peut travailler le week-end.", "peut", "هي تقدر تخدم في آخر الأسبوع.", "She can work on weekends.", "work", "ilElleOn", "present"],
    ["Nous pouvons livrer avant midi.", "pouvons", "نقدرو نوصلو قبل الظهر.", "We can deliver before noon.", "delivery", "nous", "present"],
    ["Vous pouvez répéter, s'il vous plaît ?", "pouvez", "تقدر تعاود عافاك؟", "Can you repeat, please?", "phone", "vous", "present"],
    ["Ils peuvent payer par carte.", "peuvent", "يقدرو يخلصو بالبطاقة.", "They can pay by card.", "shopping", "ilsElles", "present"],
    ["Avant, je pouvais marcher une heure.", "pouvais", "قبل كنت نقدر نمشي ساعة.", "Before, I could walk for an hour.", "transport", "je", "imparfait"],
    ["Demain, nous pourrons signer le contrat.", "pourrons", "غدا غادي نقدرو نوقعو العقد.", "Tomorrow we will be able to sign the contract.", "bank", "nous", "futurSimple"],
    ["Hier, j'ai pu finir le travail en avance.", "ai pu", "البارح قدرت نكمل الخدمة قبل الوقت.", "Yesterday I managed to finish work early.", "work", "je", "passeCompose"],
    ["Je ne peux pas travailler ce dimanche.", "peux", "ما نقدرش نخدم هاد الأحد.", "I cannot work this Sunday.", "work", "je", "present"],
    ["Est-ce que je peux payer par carte, s'il vous plaît ?", "peux", "واش نقدر نخلص بالبطاقة عافاك؟", "Can I pay by card, please?", "shopping", "je", "present"],
    ["On peut commencer maintenant ?", "peut", "نقدرو نبداو دابا؟", "Can we start now?", "work", "ilElleOn", "present"],
  ]),
  ...bank("vouloir", [
    ["Je veux un travail stable.", "veux", "بغيت خدمة ثابتة.", "I want a stable job.", "work", "je", "present"],
    ["Tu veux un café ?", "veux", "بغيتي قهوة؟", "Do you want a coffee?", "friends", "tu", "present"],
    ["Il veut une chambre calme.", "veut", "بغا غرفة هادئة.", "He wants a quiet room.", "hotel", "ilElleOn", "present"],
    ["Nous voulons le menu du jour.", "voulons", "بغينا قائمة اليوم.", "We want today's menu.", "restaurant", "nous", "present"],
    ["Vous voulez payer par carte ?", "voulez", "بغيتي تخلص بالبطاقة؟", "Do you want to pay by card?", "shopping", "vous", "present", { sayOrHear: "hear" }],
    ["Elles veulent des heures en plus.", "veulent", "بغاو ساعات زيادة.", "They want extra hours.", "work", "ilsElles", "present"],
    ["Hier, j'ai voulu appeler l'agence, mais elle était fermée.", "ai voulu", "البارح بغيت نعيط للوكالة، ولكن كانت مسدودة.", "Yesterday I wanted to call the agency, but it was closed.", "phone", "je", "passeCompose"],
    ["Demain, vous voudrez sûrement manger au restaurant.", "voudrez", "غدا أكيد غادي تبغي تاكل في المطعم.", "Tomorrow, you will surely want to eat at a restaurant.", "restaurant", "vous", "futurSimple"],
    ["Avant, je voulais travailler dans un hôtel.", "voulais", "قبل كنت بغيت نخدم في فندق.", "Before, I wanted to work in a hotel.", "hotel", "je", "imparfait"],
    ["Je ne veux pas de sucre dans mon café.", "veux", "ما بغيتش السكر في القهوة ديالي.", "I do not want sugar in my coffee.", "restaurant", "je", "present"],
    ["Vous voulez que je vous aide ?", "voulez", "بغيتي نعاونك؟", "Would you like me to help you?", "work", "vous", "present", { sayOrHear: "say" }],
    ["Je veux bien un café, merci.", "veux", "أييه بغيت قهوة، شكراً.", "Yes, I would like a coffee, thank you.", "friends", "je", "present"],
  ]),
  ...bank("devoir", [
    ["Je dois partir tôt demain.", "dois", "خاصني نخرج بكري غدا.", "I must leave early tomorrow.", "transport", "je", "present"],
    ["Tu dois signer le contrat.", "dois", "خاصك توقع العقد.", "You must sign the contract.", "work", "tu", "present"],
    ["Elle doit appeler le client.", "doit", "خاصها تعيط للزبون.", "She must call the customer.", "phone", "ilElleOn", "present"],
    ["Nous devons finir avant midi.", "devons", "خاصنا نكملو قبل الظهر.", "We must finish before noon.", "work", "nous", "present"],
    ["Vous devez montrer votre passeport.", "devez", "خاصك توري جواز السفر ديالك.", "You must show your passport.", "bank", "vous", "present"],
    ["Ils doivent porter des gants.", "doivent", "خاصهم يلبسو القفازات.", "They must wear gloves.", "restaurant", "ilsElles", "present"],
    ["Avant, je devais prendre deux bus.", "devais", "قبل كان خاصني ناخد جوج حافلات.", "Before, I had to take two buses.", "transport", "je", "imparfait"],
    ["Demain, nous devrons arriver en avance.", "devrons", "غدا غادي خاصنا نوصلو قبل الوقت.", "Tomorrow we will have to arrive early.", "work", "nous", "futurSimple"],
    ["Hier, j'ai dû partir plus tôt.", "ai dû", "البارح كان خاصني نمشي بكري.", "Yesterday I had to leave earlier.", "work", "je", "passeCompose"],
    ["Je ne dois pas oublier mon badge.", "dois", "ما خاصنيش ننسى البادج ديالي.", "I must not forget my badge.", "work", "je", "present"],
    ["Est-ce que je dois signer ici, s'il vous plaît ?", "dois", "واش خاصني نوقع هنا عافاك؟", "Do I have to sign here, please?", "bank", "je", "present"],
    ["Je dois y aller maintenant.", "dois", "خاصني نمشي دابا.", "I have to go now.", "friends", "je", "present"],
  ]),
  ...bank("venir", [
    ["Je viens pour mon rendez-vous.", "viens", "جاي على قبل الموعد ديالي.", "I am here for my appointment.", "bank", "je", "present"],
    ["Tu viens chez moi ce soir ?", "viens", "غادي تجي عندي هاد الليلة؟", "Are you coming to my place tonight?", "friends", "tu", "present"],
    ["Le client vient à la réception.", "vient", "الزبون جاي للاستقبال.", "The customer is coming to reception.", "hotel", "ilElleOn", "present"],
    ["Nous venons pour l'entretien.", "venons", "جايين على قبل المقابلة.", "We are coming for the interview.", "work", "nous", "present"],
    ["Vous venez de quelle ville ?", "venez", "من أي مدينة جيتي؟", "Which city do you come from?", "friends", "vous", "present"],
    ["Ils viennent livrer les cartons.", "viennent", "جايين يوصلو الصناديق.", "They are coming to deliver the boxes.", "delivery", "ilsElles", "present"],
    ["Hier, elle est venue avec son CV.", "est venue", "البارح جات بالسيرة الذاتية ديالها.", "Yesterday she came with her CV.", "work", "ilElleOn", "passeCompose"],
    ["Demain, je viendrai à huit heures.", "viendrai", "غدا غادي نجي مع الثمانية.", "Tomorrow I will come at eight.", "work", "je", "futurSimple"],
    ["Avant, je venais ici chaque semaine.", "venais", "قبل كنت كنجي هنا كل سيمانة.", "Before, I used to come here every week.", "shopping", "je", "imparfait"],
    ["Je ne viens pas demain, je travaille.", "viens", "ما غاديش نجي غدا، خدام.", "I am not coming tomorrow; I am working.", "work", "je", "present"],
    ["Est-ce que vous venez avec vos documents ?", "venez", "واش غادي تجي بالوثائق ديالك؟", "Are you coming with your documents?", "bank", "vous", "present"],
    ["Je vais venir avec un ami demain.", "venir", "غادي نجي مع صديق غدا.", "I am going to come with a friend tomorrow.", "friends", "je", "present"],
  ]),
  ...bank("prendre", [
    ["Je prends le RER pour aller travailler.", "prends", "كناخد القطار باش نمشي نخدم.", "I take the RER to go to work.", "transport", "je", "present"],
    ["Tu prends un café avec nous ?", "prends", "غادي تاخد قهوة معانا؟", "Are you having a coffee with us?", "friends", "tu", "present", { speechAct: "offer", sayOrHear: "both" }],
    ["Elle prend le menu du jour.", "prend", "هي كتاخد قائمة اليوم.", "She is having today's menu.", "restaurant", "ilElleOn", "present"],
    ["Nous prenons les colis à l'entrepôt.", "prenons", "كناخدو الطرود من المستودع.", "We pick up the parcels at the warehouse.", "delivery", "nous", "present"],
    ["Vous prenez la carte ou les espèces ?", "prenez", "كتاخدو البطاقة ولا الفلوس؟", "Do you take card or cash?", "shopping", "vous", "present", { sayOrHear: "hear" }],
    ["Ils prennent une pause à midi.", "prennent", "كياخدو استراحة في الظهر.", "They take a break at noon.", "work", "ilsElles", "present"],
    ["Hier, j'ai pris le bus à sept heures.", "ai pris", "البارح خديت الحافلة مع السبعة.", "Yesterday I took the bus at seven.", "transport", "je", "passeCompose"],
    ["Demain, nous prendrons le train de six heures.", "prendrons", "غدا غادي ناخدو قطار الستة.", "Tomorrow we will take the six o'clock train.", "transport", "nous", "futurSimple"],
    ["Avant, je prenais le bus chaque matin.", "prenais", "قبل كنت كناخد الحافلة كل صباح.", "Before, I used to take the bus every morning.", "transport", "je", "imparfait"],
    ["Je ne prends pas le train le dimanche.", "prends", "ما كناخدش القطار نهار الأحد.", "I do not take the train on Sundays.", "transport", "je", "present"],
    ["Est-ce que vous prenez la carte bancaire ?", "prenez", "واش كتقبلو البطاقة البنكية؟", "Do you take bank cards?", "shopping", "vous", "present"],
    ["Je vais prendre le RER ce soir.", "prendre", "غادي ناخد القطار هاد الليلة.", "I am going to take the RER tonight.", "transport", "je", "present"],
  ]),
  ...bank("mettre", [
    ["Je mets mes documents dans mon sac.", "mets", "كنحط الوثائق ديالي في الشنطة.", "I put my documents in my bag.", "home", "je", "present"],
    ["Tu mets la table, s'il te plaît ?", "mets", "تقدر تحط الطبلة عافاك؟", "Can you set the table, please?", "home", "tu", "present"],
    ["Elle met les assiettes sur la table.", "met", "هي كتحط الصحون على الطبلة.", "She puts the plates on the table.", "restaurant", "ilElleOn", "present"],
    ["Nous mettons les cartons près de la porte.", "mettons", "كنحطو الصناديق حدا الباب.", "We put the boxes near the door.", "delivery", "nous", "present"],
    ["Vous mettez le badge avant d'entrer.", "mettez", "كتلبس البادج قبل ما تدخل.", "You put on the badge before entering.", "work", "vous", "present"],
    ["Ils mettent les serviettes dans la chambre.", "mettent", "كيحطو الفوط في الغرفة.", "They put the towels in the room.", "hotel", "ilsElles", "present"],
    ["Avant, je mettais les serviettes dans chaque chambre.", "mettais", "قبل كنت كنحط الفوط في كل غرفة.", "Before, I used to put towels in every room.", "hotel", "je", "imparfait"],
    ["Demain, nous mettrons les produits en rayon.", "mettrons", "غدا غادي نحطو المنتجات في الرف.", "Tomorrow we will put the products on the shelf.", "shopping", "nous", "futurSimple"],
    ["Hier, j'ai mis les documents dans le dossier.", "ai mis", "البارح حطيت الوثائق في الملف.", "Yesterday I put the documents in the folder.", "bank", "je", "passeCompose"],
    ["Je ne mets pas de sel dans la soupe.", "mets", "ما كنديرش الملح في الشوربة.", "I do not put salt in the soup.", "home", "je", "present"],
    ["Vous mettez les serviettes où, s'il vous plaît ?", "mettez", "فين كتحطو الفوط عافاك؟", "Where do you put the towels, please?", "hotel", "vous", "present"],
    ["Je vais mettre la table.", "mettre", "غادي نحط الطبلة.", "I am going to set the table.", "home", "je", "present"],
  ]),

  ...bank("dire", [
    ["Je dis bonjour au responsable.", "dis", "كنقول السلام للمسؤول.", "I say hello to the manager.", "work", "je", "present"],
    ["Tu dis quoi au client ?", "dis", "شنو كتقول للزبون؟", "What do you say to the customer?", "restaurant", "tu", "present"],
    ["Elle dit son nom à la réception.", "dit", "هي كتقول سميتها في الاستقبال.", "She says her name at reception.", "hotel", "ilElleOn", "present"],
    ["Nous disons bonjour aux clients.", "disons", "كنقولو السلام للزبناء.", "We say hello to the customers.", "restaurant", "nous", "present"],
    ["Vous dites votre nom à la réception, s'il vous plaît ?", "dites", "كتقول سميتك في الاستقبال عافاك؟", "Can you say your name at reception, please?", "hotel", "vous", "present", { sayOrHear: "hear" }],
    ["Ils disent merci après le repas.", "disent", "كيقولو شكراً بعد الماكلة.", "They say thank you after the meal.", "restaurant", "ilsElles", "present"],
    ["Hier, j'ai dit mon nom au gardien.", "ai dit", "البارح قلت سميتي للحارس.", "Yesterday I told the guard my name.", "work", "je", "passeCompose"],
    ["Demain, nous dirons bonjour à la nouvelle équipe.", "dirons", "غدا غادي نقولو السلام للفريق الجديد.", "Tomorrow we will say hello to the new team.", "work", "nous", "futurSimple"],
    ["Avant, je disais bonjour à tout le monde.", "disais", "قبل كنت كنقول السلام لكلشي.", "Before, I used to say hello to everyone.", "work", "je", "imparfait"],
    ["Je ne dis pas mon mot de passe.", "dis", "ما كنقولش كلمة السر ديالي.", "I do not say my password.", "bank", "je", "present"],
    ["Comment vous dites ça en français, s'il vous plaît ?", "dites", "كيفاش كتقولو هادي بالفرنسية عافاك؟", "How do you say that in French, please?", "friends", "vous", "present"],
    ["On peut dire ça comme ça ?", "dire", "نقدرو نقولو هادي هكذا؟", "Can we say it like that?", "friends", "ilElleOn", "present"],
  ]),
  ...bank("voir", [
    ["Je vois les horaires sur le mur.", "vois", "كنشوف الأوقات على الحيط.", "I see the schedule on the wall.", "work", "je", "present"],
    ["Tu vois la gare d'ici ?", "vois", "واش كتشوف المحطة من هنا؟", "Can you see the station from here?", "transport", "tu", "present"],
    ["Elle voit le prix sur l'étiquette.", "voit", "هي كتشوف الثمن على الملصق.", "She sees the price on the label.", "shopping", "ilElleOn", "present"],
    ["Nous voyons le client à la porte.", "voyons", "كنشوفو الزبون عند الباب.", "We see the customer at the door.", "delivery", "nous", "present"],
    ["Vous voyez le numéro de chambre ?", "voyez", "واش كتشوف رقم الغرفة؟", "Can you see the room number?", "hotel", "vous", "present"],
    ["Ils voient le train arriver.", "voient", "كيشوفو القطار كيوصل.", "They see the train arriving.", "transport", "ilsElles", "present"],
    ["Avant, quand je travaillais à l'hôtel, je voyais les clients chaque jour.", "voyais", "ملي كنت خدام في الفندق، كنت كنشوف الزبناء كل نهار.", "When I worked at the hotel, I saw customers every day.", "hotel", "je", "imparfait"],
    ["Demain, vous verrez le nouveau planning.", "verrez", "غدا غادي تشوفو البرنامج الجديد.", "Tomorrow you will see the new schedule.", "work", "vous", "futurSimple"],
    ["Hier, j'ai vu le responsable à l'agence.", "ai vu", "البارح شفت المسؤول في الوكالة.", "Yesterday I saw the manager at the agency.", "work", "je", "passeCompose"],
    ["Je ne vois pas le numéro de la chambre.", "vois", "ما كنشوفش رقم الغرفة.", "I cannot see the room number.", "hotel", "je", "present"],
    ["Est-ce que je peux voir la chambre, s'il vous plaît ?", "voir", "واش نقدر نشوف الغرفة عافاك؟", "Can I see the room, please?", "hotel", "je", "present"],
    ["Je vais voir le médecin demain.", "voir", "غادي نشوف الطبيب غدا.", "I am going to see the doctor tomorrow.", "home", "je", "present"],
  ]),
  ...bank("savoir", [
    ["Je sais préparer les commandes.", "sais", "كنعرف نحضر الطلبات.", "I know how to prepare orders.", "work", "je", "present"],
    ["Tu sais où est la gare ?", "sais", "واش كتعرف فين المحطة؟", "Do you know where the station is?", "transport", "tu", "present"],
    ["Elle sait parler trois langues.", "sait", "هي كتعرف تهضر بثلاث لغات.", "She can speak three languages.", "friends", "ilElleOn", "present"],
    ["Nous savons laisser la cuisine propre.", "savons", "كنعرفو نخليو الكوزينة نظيفة.", "We know how to leave the kitchen clean.", "restaurant", "nous", "present"],
    ["Vous savez utiliser cette machine ?", "savez", "واش كتعرف تستعمل هاد الآلة؟", "Do you know how to use this machine?", "work", "vous", "present"],
    ["Ils savent où sont les produits frais.", "savent", "كيعرفو فين المنتجات الطرية.", "They know where the fresh products are.", "shopping", "ilsElles", "present"],
    ["Hier, j'ai su la réponse après l'appel.", "ai su", "البارح عرفت الجواب بعد المكالمة.", "Yesterday I found out the answer after the call.", "phone", "je", "passeCompose"],
    ["Demain, nous saurons le résultat.", "saurons", "غدا غادي نعرفو النتيجة.", "Tomorrow we will know the result.", "bank", "nous", "futurSimple"],
    ["Avant, je savais le numéro par cœur.", "savais", "قبل كنت حافظ الرقم عن ظهر قلب.", "Before, I knew the number by heart.", "phone", "je", "imparfait"],
    ["Je ne sais pas où est la sortie.", "sais", "ما عرفتش فين المخرج.", "I do not know where the exit is.", "transport", "je", "present"],
    ["Est-ce que vous savez où sont les toilettes, s'il vous plaît ?", "savez", "واش عارف فين الحمامات عافاك؟", "Do you know where the toilets are, please?", "restaurant", "vous", "present"],
    ["On peut savoir les horaires à la réception ?", "savoir", "نقدرو نعرفو الأوقات في الاستقبال؟", "Can we find out the hours at reception?", "hotel", "ilElleOn", "present"],
  ]),
  ...bank("connaitre", [
    ["Je connais ce quartier.", "connais", "كنعرف هاد الحي.", "I know this neighbourhood.", "home", "je", "present"],
    ["Tu connais le responsable ?", "connais", "واش كتعرف المسؤول؟", "Do you know the manager?", "work", "tu", "present"],
    ["Elle connaît le chemin de la gare.", "connaît", "هي كتعرف طريق المحطة.", "She knows the way to the station.", "transport", "ilElleOn", "present"],
    ["Nous connaissons un bon restaurant ici.", "connaissons", "كنعرفو مطعم مزيان هنا.", "We know a good restaurant here.", "restaurant", "nous", "present"],
    ["Vous connaissez cette adresse ?", "connaissez", "واش كتعرف هاد العنوان؟", "Do you know this address?", "delivery", "vous", "present"],
    ["Ils connaissent les clients fidèles.", "connaissent", "كيعرفو الزبناء الدائمين.", "They know the regular customers.", "shopping", "ilsElles", "present"],
    ["Avant, je connaissais seulement deux rues.", "connaissais", "قبل كنت كنعرف غير جوج زناقي.", "Before, I only knew two streets.", "home", "je", "imparfait"],
    ["Demain, vous connaîtrez la nouvelle équipe.", "connaîtrez", "غدا غادي تعرفو الفريق الجديد.", "Tomorrow you will meet the new team.", "work", "vous", "futurSimple"],
    ["Hier, j'ai connu mon nouveau collègue.", "ai connu", "البارح تعرفت على الزميل الجديد ديالي.", "Yesterday I met my new colleague.", "work", "je", "passeCompose"],
    ["Je ne connais pas cette adresse.", "connais", "ما كنعرفش هاد العنوان.", "I do not know this address.", "delivery", "je", "present"],
    ["Est-ce que vous connaissez un bon médecin ici ?", "connaissez", "واش كتعرف طبيب مزيان هنا؟", "Do you know a good doctor here?", "home", "vous", "present"],
    ["Il faut connaître les consignes de sécurité.", "connaître", "خاص تعرف تعليمات السلامة.", "You must know the safety instructions.", "work", "ilElleOn", "present"],
  ]),
  ...bank("parler", [
    ["Je parle lentement, mais je comprends.", "parle", "كنهضر بشوية، ولكن كنفهم.", "I speak slowly, but I understand.", "friends", "je", "present"],
    ["Tu parles français avec les clients ?", "parles", "واش كتهضر بالفرنسية مع الزبناء؟", "Do you speak French with customers?", "restaurant", "tu", "present"],
    ["Elle parle au téléphone avec l'agence.", "parle", "هي كتهضر في الهاتف مع الوكالة.", "She is talking on the phone with the agency.", "phone", "ilElleOn", "present"],
    ["Nous parlons avec le responsable.", "parlons", "كنهضرو مع المسؤول.", "We are talking with the manager.", "work", "nous", "present"],
    ["Pardon, vous parlez trop vite pour moi.", "parlez", "سمح ليا، كتهضر بسرعة بزاف عليا.", "Sorry, you speak too fast for me.", "bank", "vous", "present"],
    ["Ils parlent de leur travail.", "parlent", "كيهضرو على الخدمة ديالهم.", "They talk about their work.", "friends", "ilsElles", "present"],
    ["Hier, j'ai parlé avec le recruteur.", "ai parlé", "البارح هضرت مع مسؤول التوظيف.", "Yesterday I spoke with the recruiter.", "work", "je", "passeCompose"],
    ["Demain, nous parlerons du contrat.", "parlerons", "غدا غادي نهضرو على العقد.", "Tomorrow we will talk about the contract.", "bank", "nous", "futurSimple"],
    ["Avant, je parlais seulement un peu français.", "parlais", "قبل كنت كنهضر غير شوية بالفرنسية.", "Before, I only spoke a little French.", "friends", "je", "imparfait"],
    ["Je ne parle pas encore très bien français.", "parle", "باقي ما كنهضرش بالفرنسية مزيان.", "I do not speak French very well yet.", "friends", "je", "present"],
    ["Est-ce que vous pouvez parler plus lentement, s'il vous plaît ?", "parler", "واش تقدر تهضر بشوية عافاك؟", "Can you speak more slowly, please?", "phone", "vous", "present"],
    ["Je vais parler au responsable demain.", "parler", "غادي نهضر مع المسؤول غدا.", "I am going to talk to the manager tomorrow.", "work", "je", "present"],
  ]),
  ...bank("manger", [
    ["Je mange avant le service.", "mange", "كناكل قبل الخدمة.", "I eat before the shift.", "restaurant", "je", "present"],
    ["Tu manges à la maison ce soir ?", "manges", "غادي تاكل في الدار هاد الليلة؟", "Are you eating at home tonight?", "home", "tu", "present"],
    ["Elle mange un sandwich dans le train.", "mange", "هي كتاكل سندويتش في القطار.", "She is eating a sandwich on the train.", "transport", "ilElleOn", "present"],
    ["Nous mangeons à la cantine.", "mangeons", "كناكلو في المطعم ديال الخدمة.", "We eat in the canteen.", "work", "nous", "present"],
    ["Vous mangez ici ou à emporter ?", "mangez", "غادي تاكل هنا ولا تاخدها معاك؟", "Are you eating here or taking away?", "restaurant", "vous", "present", { sayOrHear: "hear" }],
    ["Ils mangent avec leurs amis.", "mangent", "كياكلو مع الأصدقاء ديالهم.", "They eat with their friends.", "friends", "ilsElles", "present"],
    ["Hier, nous avons mangé après les livraisons.", "avons mangé", "البارح كلينا بعد التوصيلات.", "Yesterday we ate after the deliveries.", "delivery", "nous", "passeCompose"],
    ["Demain, vous mangerez à l'hôtel.", "mangerez", "غدا غادي تاكلو في الفندق.", "Tomorrow you will eat at the hotel.", "hotel", "vous", "futurSimple"],
    ["Avant, je mangeais à la maison chaque soir.", "mangeais", "قبل كنت كناكل في الدار كل ليلة.", "Before, I used to eat at home every evening.", "home", "je", "imparfait"],
    ["Je ne mange pas de porc.", "mange", "ما كناكلش لحم الخنزير.", "I do not eat pork.", "restaurant", "je", "present"],
    ["Est-ce que je peux manger ici, s'il vous plaît ?", "manger", "واش نقدر ناكل هنا عافاك؟", "Can I eat here, please?", "restaurant", "je", "present"],
    ["Je vais manger après le service.", "manger", "غادي ناكل بعد الخدمة.", "I am going to eat after the shift.", "restaurant", "je", "present"],
  ]),
  ...bank("travailler", [
    ["Je travaille en plonge et en aide-cuisine.", "travaille", "كنخدم في غسل الماعن ومساعدة الكوزينة.", "I work washing dishes and helping in the kitchen.", "restaurant", "je", "present"],
    ["Tu travailles le week-end ?", "travailles", "واش كتخدم في آخر الأسبوع؟", "Do you work on weekends?", "work", "tu", "present"],
    ["Elle travaille de nuit à l'hôtel.", "travaille", "هي كتخدم في الليل في الفندق.", "She works nights at the hotel.", "hotel", "ilElleOn", "present"],
    ["Nous travaillons en équipe.", "travaillons", "كنخدمو كفريق.", "We work as a team.", "work", "nous", "present"],
    ["Vous travaillez dans quel quartier ?", "travaillez", "في أي حي كتخدم؟", "Which neighbourhood do you work in?", "friends", "vous", "present"],
    ["Ils travaillent dans un entrepôt.", "travaillent", "كيخدمو في مستودع.", "They work in a warehouse.", "delivery", "ilsElles", "present"],
    ["Avant, je travaillais dans une pâtisserie.", "travaillais", "قبل كنت كنخدم في محل حلويات.", "Before, I worked in a pastry shop.", "work", "je", "imparfait"],
    ["Demain, nous travaillerons jusqu'à vingt-deux heures.", "travaillerons", "غدا غادي نخدمو حتى العشرة ديال الليل.", "Tomorrow we will work until ten p.m.", "work", "nous", "futurSimple"],
    ["Hier, j'ai travaillé jusqu'à minuit.", "ai travaillé", "البارح خدمت حتى نص الليل.", "Yesterday I worked until midnight.", "work", "je", "passeCompose"],
    ["Je ne travaille pas le dimanche.", "travaille", "ما كنخدمش نهار الأحد.", "I do not work on Sundays.", "work", "je", "present"],
    ["Vous travaillez ici depuis longtemps ?", "travaillez", "واش خدام هنا من زمان؟", "Have you worked here for a long time?", "work", "vous", "present"],
    ["Je vais travailler de nuit ce week-end.", "travailler", "غادي نخدم في الليل هاد آخر الأسبوع.", "I am going to work nights this weekend.", "hotel", "je", "present"],
  ]),
  ...bank("habiter", [
    ["J'habite près de la gare.", "habite", "كنسكن حدا المحطة.", "I live near the station.", "home", "je", "present"],
    ["Tu habites avec qui ?", "habites", "مع من ساكن؟", "Who do you live with?", "friends", "tu", "present"],
    ["Elle habite au troisième étage.", "habite", "هي ساكنة في الطابق الثالث.", "She lives on the third floor.", "home", "ilElleOn", "present"],
    ["Nous habitons dans le même quartier.", "habitons", "ساكنين في نفس الحي.", "We live in the same neighbourhood.", "home", "nous", "present"],
    ["Vous habitez loin du travail ?", "habitez", "واش ساكن بعيد على الخدمة؟", "Do you live far from work?", "work", "vous", "present"],
    ["Ils habitent à côté du marché.", "habitent", "ساكنين حدا السوق.", "They live next to the market.", "shopping", "ilsElles", "present"],
    ["Avant, j'habitais chez un ami.", "habitais", "قبل كنت ساكن عند صديق.", "Before, I lived at a friend's place.", "home", "je", "imparfait"],
    ["L'année prochaine, nous habiterons plus près du travail.", "habiterons", "العام الجاي غادي نسكنو قريب من الخدمة.", "Next year, we will live closer to work.", "home", "nous", "futurSimple"],
    ["Pendant deux ans, j'ai habité dans ce quartier.", "ai habité", "سكنت عامين في هاد الحي.", "For two years, I lived in this neighbourhood.", "home", "je", "passeCompose"],
    ["Je n'habite pas loin de la gare.", "habite", "ما ساكنش بعيد على المحطة.", "I do not live far from the station.", "home", "je", "present"],
    ["Est-ce que vous habitez près d'ici ?", "habitez", "واش ساكن حدا هنا؟", "Do you live near here?", "home", "vous", "present"],
    ["Je vais habiter près du travail.", "habiter", "غادي نسكن حدا الخدمة.", "I am going to live near work.", "home", "je", "present"],
  ]),
  ...bank("aimer", [
    ["J'aime le contact avec les clients.", "aime", "كيعجبني التعامل مع الزبناء.", "I like dealing with customers.", "work", "je", "present"],
    ["Tu aimes le café sans sucre ?", "aimes", "واش كيعجبك القهوة بلا سكر؟", "Do you like coffee without sugar?", "friends", "tu", "present"],
    ["Elle aime travailler le matin.", "aime", "كيعجبها تخدم في الصباح.", "She likes working in the morning.", "work", "ilElleOn", "present"],
    ["Nous aimons ce quartier calme.", "aimons", "كيعجبنا هاد الحي الهادئ.", "We like this quiet neighbourhood.", "home", "nous", "present"],
    ["Vous aimez la chambre avec vue ?", "aimez", "واش كتعجبك الغرفة اللي فيها منظر؟", "Do you like the room with a view?", "hotel", "vous", "present"],
    ["Ils aiment manger ensemble.", "aiment", "كيعجبهم ياكلو مجموعين.", "They like eating together.", "restaurant", "ilsElles", "present"],
    ["Hier, j'ai aimé le repas de la cantine.", "ai aimé", "البارح عجبني ماكلة المطعم ديال الخدمة.", "Yesterday I liked the canteen meal.", "work", "je", "passeCompose"],
    ["Après la visite, vous aimerez sûrement ce quartier calme.", "aimerez", "بعد الزيارة، أكيد غادي يعجبك هاد الحي الهادئ.", "After the visit, you will surely like this quiet neighbourhood.", "home", "vous", "futurSimple"],
    ["Avant, j'aimais travailler le matin.", "aimais", "قبل كان كيعجبني نخدم في الصباح.", "Before, I liked working in the morning.", "work", "je", "imparfait"],
    ["Je n'aime pas le café trop sucré.", "aime", "ما كيعجبنيش القهوة حلوة بزاف.", "I do not like coffee that is too sweet.", "restaurant", "je", "present"],
    ["Est-ce que vous aimez ce quartier ?", "aimez", "واش كيعجبك هاد الحي؟", "Do you like this neighbourhood?", "home", "vous", "present"],
    ["Il faut aimer le contact avec les clients.", "aimer", "خاص يعجبك التعامل مع الزبناء.", "You need to like dealing with customers.", "work", "ilElleOn", "present"],
  ]),
  ...bank("regarder", [
    ["Je regarde l'heure avant de partir.", "regarde", "كنشوف الوقت قبل ما نخرج.", "I check the time before leaving.", "transport", "je", "present"],
    ["Tu regardes le prix avant d'acheter ?", "regardes", "واش كتشوف الثمن قبل ما تشري؟", "Do you check the price before buying?", "shopping", "tu", "present"],
    ["Elle regarde les réservations.", "regarde", "هي كتشوف الحجوزات.", "She is checking the bookings.", "hotel", "ilElleOn", "present"],
    ["Nous regardons le planning ensemble.", "regardons", "كنشوفو البرنامج بجوج.", "We look at the schedule together.", "work", "nous", "present"],
    ["Vous regardez le menu ?", "regardez", "واش كتشوف القائمة؟", "Are you looking at the menu?", "restaurant", "vous", "present"],
    ["Ils regardent l'adresse du client.", "regardent", "كيشوفو عنوان الزبون.", "They check the customer's address.", "delivery", "ilsElles", "present"],
    ["Avant, je regardais les offres d'emploi chaque soir.", "regardais", "قبل كنت كنشوف عروض الخدمة كل ليلة.", "Before, I used to look at job offers every evening.", "phone", "je", "imparfait"],
    ["Demain, nous regarderons le contrat ensemble.", "regarderons", "غدا غادي نشوفو العقد بجوج.", "Tomorrow we will look at the contract together.", "bank", "nous", "futurSimple"],
    ["Hier, j'ai regardé les offres d'emploi.", "ai regardé", "البارح شفت عروض الخدمة.", "Yesterday I looked at job offers.", "phone", "je", "passeCompose"],
    ["Je ne regarde pas la télévision le soir.", "regarde", "ما كنشوفش التلفزة في الليل.", "I do not watch television in the evening.", "home", "je", "present"],
    ["Est-ce que je peux regarder le menu, s'il vous plaît ?", "regarder", "واش نقدر نشوف القائمة عافاك؟", "Can I look at the menu, please?", "restaurant", "je", "present"],
    ["Je vais regarder le planning ce soir.", "regarder", "غادي نشوف البرنامج هاد الليلة.", "I am going to check the schedule tonight.", "work", "je", "present"],
  ]),
  ...bank("ecouter", [
    ["J'écoute les consignes du responsable.", "écoute", "كنسمع تعليمات المسؤول.", "I listen to the manager's instructions.", "work", "je", "present"],
    ["Tu écoutes le message vocal ?", "écoutes", "واش كتسمع الرسالة الصوتية؟", "Are you listening to the voice message?", "phone", "tu", "present"],
    ["Elle écoute le client sans lui couper la parole.", "écoute", "هي كتسمع الزبون بلا ما تقاطعو.", "She listens to the customer without interrupting him.", "restaurant", "ilElleOn", "present"],
    ["Nous écoutons l'annonce dans le train.", "écoutons", "كنسمعو الإعلان في القطار.", "We listen to the announcement on the train.", "transport", "nous", "present"],
    ["Vous écoutez la radio le matin ?", "écoutez", "واش كتسمع الراديو في الصباح؟", "Do you listen to the radio in the morning?", "home", "vous", "present"],
    ["Ils écoutent les conseils de l'agence.", "écoutent", "كيسمعو نصائح الوكالة.", "They listen to the agency's advice.", "bank", "ilsElles", "present"],
    ["Hier, j'ai écouté le recruteur jusqu'à la fin.", "ai écouté", "البارح سمعت مسؤول التوظيف حتى النهاية.", "Yesterday I listened to the recruiter to the end.", "work", "je", "passeCompose"],
    ["Demain, nous écouterons les nouvelles consignes.", "écouterons", "غدا غادي نسمعو التعليمات الجديدة.", "Tomorrow we will listen to the new instructions.", "work", "nous", "futurSimple"],
    ["Avant, j'écoutais les consignes sans comprendre.", "écoutais", "قبل كنت كنسمع التعليمات بلا ما نفهم.", "Before, I listened to the instructions without understanding.", "work", "je", "imparfait"],
    ["Je n'écoute pas de musique au travail.", "écoute", "ما كنسمعش الموسيقى في الخدمة.", "I do not listen to music at work.", "work", "je", "present"],
    ["Vous pouvez écouter mon message, s'il vous plaît ?", "écouter", "تقدر تسمع الرسالة ديالي عافاك؟", "Can you listen to my message, please?", "phone", "vous", "present"],
    ["Je vais écouter le message ce soir.", "écouter", "غادي نسمع الرسالة هاد الليلة.", "I am going to listen to the message tonight.", "phone", "je", "present"],
  ]),
  ...bank("acheter", [
    ["J'achète un ticket pour le train.", "achète", "كنشري تذكرة للقطار.", "I buy a train ticket.", "transport", "je", "present"],
    ["Tu achètes le pain ce soir ?", "achètes", "غادي تشري الخبز هاد الليلة؟", "Are you buying bread tonight?", "shopping", "tu", "present"],
    ["Elle achète des légumes au marché.", "achète", "هي كتشري الخضرة من السوق.", "She buys vegetables at the market.", "shopping", "ilElleOn", "present"],
    ["Nous achetons les produits pour la cuisine.", "achetons", "كنشريو المنتجات للكوزينة.", "We buy products for the kitchen.", "restaurant", "nous", "present"],
    ["Vous achetez le pain où, d'habitude ?", "achetez", "فين كتشري الخبز عادة؟", "Where do you usually buy bread?", "shopping", "vous", "present"],
    ["Ils achètent des gants pour le travail.", "achètent", "كيشريو قفازات للخدمة.", "They buy gloves for work.", "work", "ilsElles", "present"],
    ["Hier, j'ai acheté un nouveau sac.", "ai acheté", "البارح شريت شنطة جديدة.", "Yesterday I bought a new bag.", "shopping", "je", "passeCompose"],
    ["Demain, nous achèterons les légumes ensemble.", "achèterons", "غدا غادي نشريو الخضرة بجوج.", "Tomorrow we will buy the vegetables together.", "shopping", "nous", "futurSimple"],
    ["Avant, j'achetais le pain chaque matin.", "achetais", "قبل كنت كنشري الخبز كل صباح.", "Before, I used to buy bread every morning.", "shopping", "je", "imparfait"],
    ["Je n'achète pas de viande au marché.", "achète", "ما كنشريش اللحم من السوق.", "I do not buy meat at the market.", "shopping", "je", "present"],
    ["Est-ce que je peux acheter un ticket ici ?", "acheter", "واش نقدر نشري تذكرة هنا؟", "Can I buy a ticket here?", "transport", "je", "present"],
    ["Je vais acheter du pain ce soir.", "acheter", "غادي نشري الخبز هاد الليلة.", "I am going to buy bread tonight.", "shopping", "je", "present"],
  ]),
  ...bank("payer", [
    ["Je paie le loyer chaque mois.", "paie", "كنخلص الكراء كل شهر.", "I pay the rent every month.", "home", "je", "present"],
    ["Tu paies par carte ?", "paies", "واش غادي تخلص بالبطاقة؟", "Are you paying by card?", "shopping", "tu", "present"],
    ["Elle paie l'addition au restaurant.", "paie", "هي كتخلص الحساب في المطعم.", "She pays the bill at the restaurant.", "restaurant", "ilElleOn", "present"],
    ["Nous payons le transport avec le pass.", "payons", "كنخلصو النقل بالبطاقة الشهرية.", "We pay for transport with the pass.", "transport", "nous", "present"],
    ["Vous payez à la réception ?", "payez", "واش كتخلص في الاستقبال؟", "Do you pay at reception?", "hotel", "vous", "present"],
    ["Ils paient le loyer à la fin du mois.", "paient", "كيخلصو الكراء في آخر الشهر.", "They pay the rent at the end of the month.", "home", "ilsElles", "present"],
    ["Avant, je payais tout en espèces.", "payais", "قبل كنت كنخلص كلشي بالفلوس.", "Before, I paid for everything in cash.", "bank", "je", "imparfait"],
    ["Demain, vous paierez la facture.", "paierez", "غدا غادي تخلصو الفاتورة.", "Tomorrow you will pay the bill.", "bank", "vous", "futurSimple"],
    ["Hier, j'ai payé le loyer par virement.", "ai payé", "البارح خلصت الكراء بالتحويل.", "Yesterday I paid the rent by bank transfer.", "bank", "je", "passeCompose"],
    ["Je ne paie jamais en espèces.", "paie", "ما كنخلص حتى مرة بالفلوس.", "I never pay in cash.", "shopping", "je", "present"],
    ["Vous payez comment, par carte ou en espèces ?", "payez", "كيفاش غادي تخلص، بالبطاقة ولا بالفلوس؟", "How are you paying, by card or in cash?", "shopping", "vous", "present", { sayOrHear: "hear" }],
    ["Je vais payer l'addition.", "payer", "غادي نخلص الحساب.", "I am going to pay the bill.", "restaurant", "je", "present"],
  ]),
  ...bank("chercher", [
    ["Je cherche un travail à temps partiel.", "cherche", "كنقلب على خدمة بدوام جزئي.", "I am looking for a part-time job.", "work", "je", "present"],
    ["Tu cherches tes clés ?", "cherches", "واش كتقلب على المفاتيح ديالك؟", "Are you looking for your keys?", "home", "tu", "present"],
    ["Elle cherche l'adresse du client.", "cherche", "هي كتقلب على عنوان الزبون.", "She is looking for the customer's address.", "delivery", "ilElleOn", "present"],
    ["Nous cherchons une chambre libre.", "cherchons", "كنقلبو على غرفة خاوية.", "We are looking for a free room.", "hotel", "nous", "present"],
    ["Vous cherchez quel produit ?", "cherchez", "على أي منتج كتقلب؟", "Which product are you looking for?", "shopping", "vous", "present"],
    ["Ils cherchent la sortie de la gare.", "cherchent", "كيقلبو على مخرج المحطة.", "They are looking for the station exit.", "transport", "ilsElles", "present"],
    ["Hier, j'ai cherché des offres toute la soirée.", "ai cherché", "البارح قلبت على عروض الليلة كاملة.", "Yesterday I looked for job offers all evening.", "phone", "je", "passeCompose"],
    ["Demain, nous chercherons un appartement plus grand.", "chercherons", "غدا غادي نقلبو على شقة أكبر.", "Tomorrow we will look for a bigger flat.", "home", "nous", "futurSimple"],
    ["Avant, je cherchais un travail chaque jour.", "cherchais", "قبل كنت كنقلب على خدمة كل نهار.", "Before, I looked for a job every day.", "work", "je", "imparfait"],
    ["Je ne cherche plus de travail, j'ai un contrat.", "cherche", "ما بقيتش كنقلب على خدمة، عندي عقد.", "I am not looking for work anymore; I have a contract.", "work", "je", "present"],
    ["Excusez-moi, je cherche la sortie.", "cherche", "سمح ليا، كنقلب على المخرج.", "Excuse me, I am looking for the exit.", "transport", "je", "present"],
    ["Je vais chercher du pain pour ce soir.", "chercher", "غادي نمشي نجيب الخبز لهاد الليلة.", "I am going to get some bread for tonight.", "shopping", "je", "present"],
  ]),
  ...bank("trouver", [
    ["Je trouve des offres près de chez moi.", "trouve", "كنلقى عروض حدا الدار.", "I find job offers near my home.", "work", "je", "present"],
    ["Tu trouves le travail difficile ?", "trouves", "واش كتلقى الخدمة صعيبة؟", "Do you find the work difficult?", "work", "tu", "present"],
    ["Elle trouve le prix trop cher.", "trouve", "هي كتلقى الثمن غالي بزاف.", "She finds the price too expensive.", "shopping", "ilElleOn", "present"],
    ["Nous trouvons toujours une place près de la gare.", "trouvons", "ديما كنلقاو بلاصة حدا المحطة.", "We always find a spot near the station.", "transport", "nous", "present"],
    ["Vous trouvez la chambre propre ?", "trouvez", "واش كتبان ليك الغرفة نظيفة؟", "Do you find the room clean?", "hotel", "vous", "present"],
    ["Ils trouvent un bon restaurant ici.", "trouvent", "كيلقاو مطعم مزيان هنا.", "They find a good restaurant here.", "restaurant", "ilsElles", "present"],
    ["Hier, j'ai trouvé une offre intéressante.", "ai trouvé", "البارح لقيت عرض مهم.", "Yesterday I found an interesting job offer.", "work", "je", "passeCompose"],
    ["Demain, nous trouverons une solution.", "trouverons", "غدا غادي نلقاو حل.", "Tomorrow we will find a solution.", "friends", "nous", "futurSimple"],
    ["Avant, je trouvais le français très difficile.", "trouvais", "قبل كنت كنلقى الفرنسية صعيبة بزاف.", "Before, I found French very difficult.", "friends", "je", "imparfait"],
    ["Je ne trouve pas mon badge.", "trouve", "ما لقيتش البادج ديالي.", "I cannot find my badge.", "work", "je", "present"],
    ["Vous trouvez ce quartier calme ?", "trouvez", "واش كيبان ليك هاد الحي هادئ؟", "Do you find this neighbourhood quiet?", "home", "vous", "present"],
    ["On peut trouver une pharmacie ici ?", "trouver", "نقدرو نلقاو صيدلية هنا؟", "Can we find a pharmacy here?", "shopping", "ilElleOn", "present"],
  ]),
  ...bank("demander", [
    ["Je demande les horaires au responsable.", "demande", "كنسول المسؤول على الأوقات.", "I ask the manager about the hours.", "work", "je", "present"],
    ["Tu demandes l'addition ?", "demandes", "واش غادي تطلب الحساب؟", "Are you asking for the bill?", "restaurant", "tu", "present"],
    ["Elle demande une serviette propre.", "demande", "هي كتطلب فوطة نظيفة.", "She asks for a clean towel.", "hotel", "ilElleOn", "present"],
    ["Nous demandons le chemin de la gare.", "demandons", "كنسولو على طريق المحطة.", "We ask the way to the station.", "transport", "nous", "present"],
    ["Vous demandez le prix avant d'acheter ?", "demandez", "واش كتسول على الثمن قبل ما تشري؟", "Do you ask the price before buying?", "shopping", "vous", "present"],
    ["Ils demandent une pause après les livraisons.", "demandent", "كيطلبو استراحة بعد التوصيلات.", "They ask for a break after the deliveries.", "delivery", "ilsElles", "present"],
    ["Hier, j'ai demandé un rendez-vous à la banque.", "ai demandé", "البارح طلبت موعد في البنك.", "Yesterday I asked for an appointment at the bank.", "bank", "je", "passeCompose"],
    ["Demain, nous demanderons plus d'heures.", "demanderons", "غدا غادي نطلبو ساعات أكثر.", "Tomorrow we will ask for more hours.", "work", "nous", "futurSimple"],
    ["Avant, je demandais toujours de l'aide.", "demandais", "قبل كنت ديما كنطلب المساعدة.", "Before, I always asked for help.", "work", "je", "imparfait"],
    ["Je ne demande pas d'argent à mes amis.", "demande", "ما كنطلبش الفلوس من الأصدقاء ديالي.", "I do not ask my friends for money.", "friends", "je", "present"],
    ["Est-ce que je peux demander un renseignement, s'il vous plaît ?", "demander", "واش نقدر نطلب معلومة عافاك؟", "Can I ask for some information, please?", "transport", "je", "present"],
    ["Il faut demander l'autorisation avant de partir.", "demander", "خاص تطلب الإذن قبل ما تمشي.", "You must ask for permission before leaving.", "work", "ilElleOn", "present"],
  ]),
  ...bank("donner", [
    ["Je donne mon numéro à l'agence.", "donne", "كنعطي الرقم ديالي للوكالة.", "I give my number to the agency.", "phone", "je", "present"],
    ["Tu donnes le colis au client ?", "donnes", "واش غادي تعطي الطرد للزبون؟", "Are you giving the parcel to the customer?", "delivery", "tu", "present"],
    ["Elle donne la clé à la réception.", "donne", "هي كتعطي المفتاح للاستقبال.", "She gives the key to reception.", "hotel", "ilElleOn", "present"],
    ["Nous donnons le menu aux clients.", "donnons", "كنعطيو القائمة للزبناء.", "We give the menu to the customers.", "restaurant", "nous", "present"],
    ["Vous donnez votre adresse exacte ?", "donnez", "تقدر تعطي العنوان ديالك بالضبط؟", "Can you give your exact address?", "bank", "vous", "present"],
    ["Ils donnent un reçu après le paiement.", "donnent", "كيعطيو وصل بعد الخلاص.", "They give a receipt after payment.", "shopping", "ilsElles", "present"],
    ["Avant, je donnais mon CV en main propre.", "donnais", "قبل كنت كنعطي السيرة الذاتية باليد.", "Before, I used to hand in my CV in person.", "work", "je", "imparfait"],
    ["Demain, je donnerai le colis au client.", "donnerai", "غدا غادي نعطي الطرد للزبون.", "Tomorrow I will give the parcel to the customer.", "delivery", "je", "futurSimple"],
    ["Hier, j'ai donné mon CV au responsable.", "ai donné", "البارح عطيت السيرة الذاتية ديالي للمسؤول.", "Yesterday I gave my CV to the manager.", "work", "je", "passeCompose"],
    ["Je ne donne pas mon numéro à tout le monde.", "donne", "ما كنعطيش الرقم ديالي لكلشي.", "I do not give my number to everyone.", "phone", "je", "present"],
    ["Vous pouvez me donner un reçu, s'il vous plaît ?", "donner", "تقدر تعطيني وصل عافاك؟", "Can you give me a receipt, please?", "shopping", "vous", "present"],
    ["On peut donner un coup de main ?", "donner", "نقدرو نعاونو؟", "Can we lend a hand?", "work", "ilElleOn", "present"],
  ]),
  ...bank("partir", [
    ["Je pars de la maison à sept heures.", "pars", "كنخرج من الدار مع السبعة.", "I leave home at seven.", "home", "je", "present"],
    ["Tu pars après le service ?", "pars", "واش غادي تمشي بعد الخدمة؟", "Are you leaving after the shift?", "work", "tu", "present"],
    ["Le train part dans cinq minutes.", "part", "القطار غادي يمشي بعد خمسة دقايق.", "The train leaves in five minutes.", "transport", "ilElleOn", "present"],
    ["Nous partons livrer les commandes.", "partons", "غادي نمشيو نوصلو الطلبات.", "We are leaving to deliver the orders.", "delivery", "nous", "present"],
    ["Vous partez à quelle heure demain ?", "partez", "مع أي ساعة غادي تمشي غدا؟", "What time are you leaving tomorrow?", "friends", "vous", "present"],
    ["Ils partent de l'hôtel à midi.", "partent", "كيخرجو من الفندق في الظهر.", "They leave the hotel at noon.", "hotel", "ilsElles", "present"],
    ["Hier, je suis parti tôt du travail.", "suis parti", "البارح خرجت بكري من الخدمة.", "Yesterday I left work early.", "work", "je", "passeCompose"],
    ["Demain, nous partirons avant les embouteillages.", "partirons", "غدا غادي نمشيو قبل الازدحام.", "Tomorrow we will leave before the traffic.", "transport", "nous", "futurSimple"],
    ["Avant, je partais de la maison à six heures.", "partais", "قبل كنت كنخرج من الدار مع الستة.", "Before, I used to leave home at six.", "home", "je", "imparfait"],
    ["Je ne pars pas avant la fin du service.", "pars", "ما غاديش نمشي قبل نهاية الخدمة.", "I am not leaving before the end of the shift.", "work", "je", "present"],
    ["Est-ce que le train part à huit heures ?", "part", "واش القطار غادي يمشي مع الثمانية؟", "Does the train leave at eight?", "transport", "ilElleOn", "present"],
    ["Je vais partir dans cinq minutes.", "partir", "غادي نمشي بعد خمسة دقايق.", "I am going to leave in five minutes.", "work", "je", "present"],
  ]),
  ...bank("sortir", [
    ["Je sors du train à la gare.", "sors", "كنخرج من القطار في المحطة.", "I get off the train at the station.", "transport", "je", "present"],
    ["Tu sors avec nous ce soir ?", "sors", "واش غادي تخرج معانا هاد الليلة؟", "Are you going out with us tonight?", "friends", "tu", "present"],
    ["Elle sort les poubelles après le service.", "sort", "هي كتخرج الزبل بعد الخدمة.", "She takes out the rubbish after the shift.", "restaurant", "ilElleOn", "present"],
    ["Nous sortons par la porte de service.", "sortons", "كنخرجو من باب الخدمة.", "We go out through the service door.", "hotel", "nous", "present"],
    ["Vous sortez à quelle station ?", "sortez", "في أي محطة غادي تنزل؟", "Which station are you getting off at?", "transport", "vous", "present"],
    ["Ils sortent les cartons de l'entrepôt.", "sortent", "كيخرجو الصناديق من المستودع.", "They take the boxes out of the warehouse.", "delivery", "ilsElles", "present"],
    ["Avant, je sortais chaque vendredi soir.", "sortais", "قبل كنت كنخرج كل جمعة في الليل.", "Before, I used to go out every Friday night.", "friends", "je", "imparfait"],
    ["Demain, nous sortirons après le travail.", "sortirons", "غدا غادي نخرجو بعد الخدمة.", "Tomorrow we will go out after work.", "friends", "nous", "futurSimple"],
    ["Hier, je suis sorti avec des amis.", "suis sorti", "البارح خرجت مع الأصدقاء.", "Yesterday I went out with friends.", "friends", "je", "passeCompose"],
    ["Je ne sors pas ce soir, je suis fatigué.", "sors", "ما غاديش نخرج هاد الليلة، أنا عيان.", "I am not going out tonight; I am tired.", "friends", "je", "present"],
    ["Est-ce que vous sortez à la prochaine station ?", "sortez", "واش غادي تنزل في المحطة الجاية؟", "Are you getting off at the next station?", "transport", "vous", "present"],
    ["Je vais sortir les poubelles.", "sortir", "غادي نخرج الزبل.", "I am going to take out the rubbish.", "restaurant", "je", "present"],
  ]),
  ...bank("arriver", [
    ["J'arrive au travail en avance.", "arrive", "كنوصل للخدمة قبل الوقت.", "I arrive at work early.", "work", "je", "present"],
    ["Tu arrives à quelle heure ?", "arrives", "مع أي ساعة غادي توصل؟", "What time are you arriving?", "phone", "tu", "present"],
    ["Le colis arrive demain matin.", "arrive", "الطرد غادي يوصل غدا في الصباح.", "The parcel arrives tomorrow morning.", "delivery", "ilElleOn", "present"],
    ["Nous arrivons à la gare dans dix minutes.", "arrivons", "غادي نوصلو للمحطة بعد عشرة دقايق.", "We arrive at the station in ten minutes.", "transport", "nous", "present"],
    ["Vous arrivez à l'hôtel ce soir ?", "arrivez", "واش غادي توصل للفندق هاد الليلة؟", "Are you arriving at the hotel tonight?", "hotel", "vous", "present"],
    ["Ils arrivent avec les documents.", "arrivent", "كيوصلو بالوثائق.", "They arrive with the documents.", "bank", "ilsElles", "present"],
    ["Hier, je suis arrivé en retard à cause du train.", "suis arrivé", "البارح وصلت معطل بسبب القطار.", "Yesterday I arrived late because of the train.", "transport", "je", "passeCompose"],
    ["Demain, nous arriverons à huit heures.", "arriverons", "غدا غادي نوصلو مع الثمانية.", "Tomorrow we will arrive at eight.", "work", "nous", "futurSimple"],
    ["Avant, j'arrivais toujours en avance.", "arrivais", "قبل كنت ديما كنوصل قبل الوقت.", "Before, I always arrived early.", "work", "je", "imparfait"],
    ["Le train n'arrive pas à l'heure.", "arrive", "القطار ما كيوصلش في الوقت.", "The train does not arrive on time.", "transport", "ilElleOn", "present"],
    ["Est-ce que vous arrivez demain matin ?", "arrivez", "واش غادي توصل غدا في الصباح؟", "Are you arriving tomorrow morning?", "hotel", "vous", "present"],
    ["Je vais arriver dans dix minutes.", "arriver", "غادي نوصل بعد عشرة دقايق.", "I am going to arrive in ten minutes.", "transport", "je", "present"],
  ]),
];

export const TOP30_PHRASES_BY_VERB: Record<string, Top30Phrase[]> = Object.fromEntries(
  [...new Set(TOP30_PHRASES.map((phrase) => phrase.verbId))].map((verbId) => [
    verbId,
    TOP30_PHRASES.filter((phrase) => phrase.verbId === verbId),
  ]),
);

export function top30PhrasesForVerb(verbId: string): Top30Phrase[] {
  return TOP30_PHRASES_BY_VERB[verbId] ?? [];
}
